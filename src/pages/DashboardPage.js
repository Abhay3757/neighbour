import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyItems } from '../services/itemService';
import { getMyBookings } from '../services/bookingService';
import StarRating from '../components/StarRating';
import {
  HiOutlineClipboardList, HiOutlineCalendar, HiOutlinePlusSm,
  HiOutlineViewGrid, HiOutlineStar, HiOutlineClock,
} from 'react-icons/hi';

const StatCard = ({ icon, label, value, to, color = 'primary' }) => {
  const colorMap = { primary: 'bg-primary-50 text-primary-600', green: 'bg-green-50 text-green-600', amber: 'bg-amber-50 text-amber-600', purple: 'bg-purple-50 text-purple-600' };
  const Wrapper = to ? Link : 'div';
  return (
    <Wrapper to={to} className={`card p-5 flex items-center gap-4 ${to ? 'hover:shadow-md transition-shadow cursor-pointer' : ''}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colorMap[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </Wrapper>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [items,    setItems]    = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      getMyItems().catch(() => ({ data: [] })),
      getMyBookings({ role: 'lender' }).catch(() => ({ data: [] })),
    ]).then(([itemsRes, bookingsRes]) => {
      setItems(itemsRes.data);
      setBookings(bookingsRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const pendingRequests = bookings.filter((b) => b.status === 'pending').length;
  const activeBookings  = bookings.filter((b) => b.status === 'approved').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <HiOutlineViewGrid className="text-primary-600" /> Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name}!</p>
        </div>
        <Link to="/add-item" className="btn-primary flex items-center gap-2 text-sm">
          <HiOutlinePlusSm /> List an Item
        </Link>
      </div>

      {/* Stats grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<HiOutlineClipboardList />} label="My Listings"       value={items.length}    to="/my-listings" color="primary" />
          <StatCard icon={<HiOutlineClock />}         label="Pending Requests"  value={pendingRequests} to="/my-bookings" color="amber" />
          <StatCard icon={<HiOutlineCalendar />}      label="Active Bookings"   value={activeBookings}  to="/my-bookings" color="green" />
          <StatCard icon={<HiOutlineStar />}          label="Your Rating"       value={user?.rating ? user.rating.toFixed(1) : '—'} color="purple" />
        </div>
      )}

      {/* Rating + profile teaser */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile snapshot */}
        <div className="card p-6 flex items-center gap-5">
          <Link to={`/profile/${user?._id}`}>
            <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </Link>
          <div className="min-w-0">
            <h2 className="font-bold text-gray-900">{user?.name}</h2>
            <p className="text-sm text-gray-500 truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={user?.rating || 0} size="text-base" showValue />
              <span className="text-xs text-gray-400">({user?.numReviews || 0} reviews)</span>
            </div>
            {user?.location?.address && (
              <p className="text-xs text-gray-400 mt-1 truncate">📍 {user.location.address}</p>
            )}
          </div>
          <Link to={`/profile/${user?._id}`} className="ml-auto btn-secondary text-xs py-1.5 whitespace-nowrap">
            View Profile
          </Link>
        </div>

        {/* Quick links */}
        <div className="card p-6 space-y-3">
          <h3 className="font-semibold text-gray-900 text-sm">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'My Listings',  to: '/my-listings',  icon: '📦' },
              { label: 'My Bookings',  to: '/my-bookings',  icon: '📅' },
              { label: 'Browse Items', to: '/',             icon: '🔍' },
              { label: 'My Profile',   to: `/profile/${user?._id}`, icon: '👤' },
            ].map(({ label, to, icon }) => (
              <Link key={to} to={to}
                className="flex items-center gap-2 p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-colors text-sm font-medium text-gray-700">
                <span className="text-xl">{icon}</span> {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Pending requests alert */}
      {pendingRequests > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div>
              <p className="font-semibold text-amber-800">
                You have {pendingRequests} pending booking request{pendingRequests > 1 ? 's' : ''}
              </p>
              <p className="text-sm text-amber-600">Review and approve or reject them</p>
            </div>
          </div>
          <Link to="/my-bookings" className="btn-primary text-sm whitespace-nowrap bg-amber-600 hover:bg-amber-700">
            View Requests
          </Link>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
