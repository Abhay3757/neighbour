import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markAllRead } from '../services/notificationService';
import {
  HiOutlineHome,
  HiOutlinePlusSm,
  HiOutlineClipboardList,
  HiOutlineCalendar,
  HiOutlineUser,
  HiOutlineBell,
  HiOutlineLogout,
  HiOutlineViewGrid,
  HiMenu,
  HiX,
} from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const avatar = (url) =>
  url ? (url.startsWith('http') ? url : `${API_BASE}${url}`) : null;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen]           = useState(false);
  const [notifOpen, setNotifOpen]         = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const notifRef = useRef(null);

  // Fetch unread count when user is logged in
  useEffect(() => {
    if (!user) return;
    getNotifications()
      .then(({ data }) => {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch(() => {});
  }, [user]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNotifOpen = async () => {
    setNotifOpen((o) => !o);
    if (!notifOpen && unreadCount > 0) {
      await markAllRead().catch(() => {});
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-50 text-primary-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-700">
            <span className="text-2xl">🏘️</span>
            <span>Neighbour</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <HiOutlineHome className="text-lg" /> Browse
            </NavLink>

            {user && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  <HiOutlineViewGrid className="text-lg" /> Dashboard
                </NavLink>
                <NavLink to="/my-listings" className={navLinkClass}>
                  <HiOutlineClipboardList className="text-lg" /> My Items
                </NavLink>
                <NavLink to="/my-bookings" className={navLinkClass}>
                  <HiOutlineCalendar className="text-lg" /> Bookings
                </NavLink>
                <NavLink to="/add-item" className={navLinkClass}>
                  <HiOutlinePlusSm className="text-lg" /> List Item
                </NavLink>
              </>
            )}
          </div>

          {/* Right side: auth actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* Notifications bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={handleNotifOpen}
                    className="relative p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Notifications"
                  >
                    <HiOutlineBell className="text-xl" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-semibold text-sm">Notifications</h3>
                        <span className="text-xs text-gray-400">{notifications.length} total</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-gray-500 text-center py-6">No notifications yet</p>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n._id}
                              className={`px-4 py-3 text-sm ${n.read ? 'text-gray-500' : 'text-gray-900 bg-primary-50'}`}
                            >
                              <p>{n.message}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Avatar / profile link */}
                <Link
                  to={`/profile/${user._id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {avatar(user.avatar) ? (
                    <img
                      src={avatar(user.avatar)}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <HiOutlineLogout className="text-lg" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login"    className="btn-secondary text-sm py-1.5 px-4">Login</Link>
                <Link to="/register" className="btn-primary  text-sm py-1.5 px-4">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <HiX className="text-xl" /> : <HiMenu className="text-xl" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4 space-y-1">
          <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
            <HiOutlineHome /> Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard"   className={navLinkClass} onClick={() => setMenuOpen(false)}><HiOutlineViewGrid /> Dashboard</NavLink>
              <NavLink to="/my-listings" className={navLinkClass} onClick={() => setMenuOpen(false)}><HiOutlineClipboardList /> My Items</NavLink>
              <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMenuOpen(false)}><HiOutlineCalendar /> Bookings</NavLink>
              <NavLink to="/add-item"    className={navLinkClass} onClick={() => setMenuOpen(false)}><HiOutlinePlusSm /> List Item</NavLink>
              <NavLink to={`/profile/${user._id}`} className={navLinkClass} onClick={() => setMenuOpen(false)}><HiOutlineUser /> Profile</NavLink>
              <button onClick={handleLogout} className="flex items-center gap-1.5 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                <HiOutlineLogout /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="block btn-secondary text-center mt-2" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="block btn-primary  text-center mt-2" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
