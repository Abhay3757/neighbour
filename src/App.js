import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages — lazy imports keep the initial bundle lean
import { lazy, Suspense } from 'react';

const HomePage          = lazy(() => import('./pages/HomePage'));
const ItemDetailsPage   = lazy(() => import('./pages/ItemDetailsPage'));
const AddItemPage       = lazy(() => import('./pages/AddItemPage'));
const EditItemPage      = lazy(() => import('./pages/EditItemPage'));
const LoginPage         = lazy(() => import('./pages/LoginPage'));
const RegisterPage      = lazy(() => import('./pages/RegisterPage'));
const DashboardPage     = lazy(() => import('./pages/DashboardPage'));
const MyListingsPage    = lazy(() => import('./pages/MyListingsPage'));
const MyBookingsPage    = lazy(() => import('./pages/MyBookingsPage'));
const ProfilePage       = lazy(() => import('./pages/ProfilePage'));
const BookingDetailPage = lazy(() => import('./pages/BookingDetailPage'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent" />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public */}
                <Route path="/"              element={<HomePage />} />
                <Route path="/items/:id"     element={<ItemDetailsPage />} />
                <Route path="/login"         element={<LoginPage />} />
                <Route path="/register"      element={<RegisterPage />} />
                <Route path="/profile/:id"   element={<ProfilePage />} />

                {/* Protected */}
                <Route path="/dashboard"     element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/my-listings"   element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
                <Route path="/my-bookings"   element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
                <Route path="/add-item"      element={<ProtectedRoute><AddItemPage /></ProtectedRoute>} />
                <Route path="/edit-item/:id" element={<ProtectedRoute><EditItemPage /></ProtectedRoute>} />
                <Route path="/bookings/:id"  element={<ProtectedRoute><BookingDetailPage /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { borderRadius: '10px', background: '#1f2937', color: '#fff', fontSize: '14px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
