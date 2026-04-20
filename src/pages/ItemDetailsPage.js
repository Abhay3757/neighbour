import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getItemById } from '../services/itemService';
import { createBooking } from '../services/bookingService';
import { getUserReviews } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  HiOutlineLocationMarker, HiOutlineTag, HiOutlineCurrencyRupee,
  HiOutlineCalendar, HiOutlineUser, HiOutlinePencil, HiChevronLeft,
} from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const imgUrl = (url) => (!url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`);

const today = () => new Date().toISOString().split('T')[0];

const ItemDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item,        setItem]        = useState(null);
  const [reviews,     setReviews]     = useState([]);
  const [activeImg,   setActiveImg]   = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [bookingForm, setBookingForm] = useState({ startDate: today(), endDate: '', message: '' });
  const [booking,     setBooking]     = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [itemRes, reviewRes] = await Promise.all([
          getItemById(id),
          getUserReviews(id).catch(() => ({ data: [] })),
        ]);
        setItem(itemRes.data);
        setReviews(reviewRes.data || []);
      } catch {
        toast.error('Item not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!bookingForm.endDate) { toast.error('Please select a return date'); return; }
    setBooking(true);
    try {
      await createBooking({
        itemId: id,
        startDate: bookingForm.startDate,
        endDate:   bookingForm.endDate,
        message:   bookingForm.message,
      });
      toast.success('Booking request sent!');
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (!item) return null;

  const isOwner = user?._id === item.owner?._id;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 transition-colors">
        <HiChevronLeft /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: images + details */}
        <div className="lg:col-span-3 space-y-5">
          {/* Image gallery */}
          <div className="card overflow-hidden">
            <div className="h-72 sm:h-96 bg-gray-100">
              {item.images?.length > 0 ? (
                <img
                  src={imgUrl(item.images[activeImg]?.url)}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl opacity-20">📦</div>
              )}
            </div>
            {item.images?.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {item.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${i === activeImg ? 'border-primary-500' : 'border-transparent'}`}
                  >
                    <img src={imgUrl(img.url)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Item info */}
          <div className="card p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <span className={`badge text-xs mb-2 ${item.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                  {item.availability ? 'Available' : 'Currently Unavailable'}
                </span>
                <h1 className="text-2xl font-bold text-gray-900">{item.name}</h1>
              </div>
              {isOwner && (
                <Link to={`/edit-item/${item._id}`} className="btn-secondary flex items-center gap-1.5 text-sm py-1.5">
                  <HiOutlinePencil /> Edit
                </Link>
              )}
            </div>

            <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <HiOutlineTag className="text-primary-500" />
                <span>{item.category}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <HiOutlineCurrencyRupee className="text-primary-500" />
                <span>{item.depositAmount > 0 ? `₹${item.depositAmount} deposit` : 'No deposit'}</span>
              </div>
              {item.location?.address && (
                <div className="flex items-center gap-2 text-sm text-gray-600 col-span-2">
                  <HiOutlineLocationMarker className="text-primary-500" />
                  <span>{item.location.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Owner card */}
          <div className="card p-5 flex items-center gap-4">
            <Link to={`/profile/${item.owner?._id}`} className="shrink-0">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-lg font-bold">
                {item.owner?.name?.[0]?.toUpperCase()}
              </div>
            </Link>
            <div className="min-w-0">
              <Link to={`/profile/${item.owner?._id}`} className="font-semibold text-gray-900 hover:text-primary-700 transition-colors">
                {item.owner?.name}
              </Link>
              <div className="flex items-center gap-2 mt-0.5">
                <StarRating rating={item.owner?.rating} size="text-sm" showValue />
                <span className="text-xs text-gray-400">({item.owner?.numReviews} reviews)</span>
              </div>
              {item.owner?.bio && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.owner.bio}</p>}
            </div>
          </div>
        </div>

        {/* Right: booking panel */}
        <div className="lg:col-span-2">
          <div className="card p-6 sticky top-24">
            {isOwner ? (
              <div className="text-center py-4">
                <HiOutlineUser className="text-3xl text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">This is your listing</p>
                <Link to={`/edit-item/${item._id}`} className="btn-primary block mt-4 text-sm text-center">
                  Edit Listing
                </Link>
              </div>
            ) : !item.availability ? (
              <div className="text-center py-4">
                <p className="text-2xl mb-2">😔</p>
                <p className="text-sm font-medium text-gray-700">Currently unavailable</p>
                <p className="text-xs text-gray-400 mt-1">Check back later</p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                <h3 className="font-semibold text-gray-900">Request to Borrow</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    <span className="flex items-center gap-1"><HiOutlineCalendar />Start date</span>
                  </label>
                  <input
                    type="date"
                    min={today()}
                    value={bookingForm.startDate}
                    onChange={(e) => setBookingForm((p) => ({ ...p, startDate: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    <span className="flex items-center gap-1"><HiOutlineCalendar />Return date</span>
                  </label>
                  <input
                    type="date"
                    min={bookingForm.startDate || today()}
                    value={bookingForm.endDate}
                    onChange={(e) => setBookingForm((p) => ({ ...p, endDate: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Message (optional)</label>
                  <textarea
                    rows={3}
                    placeholder="Introduce yourself and why you need this item…"
                    value={bookingForm.message}
                    onChange={(e) => setBookingForm((p) => ({ ...p, message: e.target.value }))}
                    className="input-field resize-none"
                  />
                </div>
                {!user ? (
                  <Link to="/login" className="btn-primary block text-center text-sm">
                    Login to Request
                  </Link>
                ) : (
                  <button type="submit" disabled={booking} className="btn-primary w-full py-2.5">
                    {booking ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Sending…
                      </span>
                    ) : 'Send Request'}
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Reviews for {item.owner?.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div key={r._id} className="card p-4 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold">
                    {r.reviewer?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.reviewer?.name}</p>
                    <StarRating rating={r.rating} size="text-sm" />
                  </div>
                  <span className="ml-auto text-xs text-gray-400">
                    {format(new Date(r.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>
                {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetailsPage;
