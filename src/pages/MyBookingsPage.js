import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, updateBookingStatus } from '../services/bookingService';
import BookingCard from '../components/BookingCard';
import toast from 'react-hot-toast';
import { HiOutlineCalendar } from 'react-icons/hi';

const TABS = [
  { key: 'lender',   label: 'As Lender'   },
  { key: 'borrower', label: 'As Borrower'  },
];
const STATUS_FILTERS = ['all','pending','approved','returned','rejected','cancelled'];

const MyBookingsPage = () => {
  const { user } = useAuth();
  const [tab,      setTab]      = useState('lender');
  const [status,   setStatus]   = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getMyBookings({ role: tab });
      setBookings(data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      toast.success(`Booking ${newStatus}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const filtered = status === 'all' ? bookings : bookings.filter((b) => b.status === status);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <HiOutlineCalendar className="text-primary-600" /> My Bookings
        </h1>
        <p className="text-sm text-gray-500 mt-1">Manage your borrowing and lending activity</p>
      </div>

      {/* Role tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setStatus('all'); }}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              status === s
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="card h-28 animate-pulse bg-gray-100" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📅</p>
          <h3 className="text-lg font-semibold text-gray-700">No bookings found</h3>
          <p className="text-sm text-gray-400 mt-1">
            {tab === 'borrower' ? 'Browse items and send a request to get started' : 'Pending requests will appear here'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              currentUserId={user?._id}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
