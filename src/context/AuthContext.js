import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { login as loginApi, register as registerApi, getMe } from '../services/authService';

const AuthContext = createContext(null);

const STORAGE_KEY = 'neighbourUser';

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  // On mount, re-validate stored token against /me
  useEffect(() => {
    const storedUser = (() => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
      catch { return null; }
    })();

    if (!storedUser?.token) {
      setLoading(false);
      return;
    }

    getMe()
      .then(({ data }) => {
        const refreshed = { ...data, token: storedUser.token };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(refreshed));
        setUser(refreshed);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistUser = (userData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email, password) => {
    const { data } = await loginApi({ email, password });
    persistUser(data);
    return data;
  }, []);

  const register = useCallback(async (formData) => {
    const { data } = await registerApi(formData);
    persistUser(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedData) => {
    const merged = { ...user, ...updatedData };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    setUser(merged);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
