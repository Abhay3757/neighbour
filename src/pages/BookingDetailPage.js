import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBookingById, updateBookingStatus } from '../services/bookingService';
import { getMessages, sendMessage } from '../services/messageService';
import { createReview } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  HiOutlineCalendar, HiOutlinePaperAirplane,
  HiOutlineStar, HiChevronLeft, HiOutlineArrowRight,
} from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const imgUrl = (url) => (!url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`);

const STATUS_STYLES = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  rejected:  'bg-red-100 text-red-600',
  returned:  'bg-gray-100 text-gray-600',
  cancelled: 'bg-gray-100 text-gray-500',
};

const BookingDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [booking,   setBooking]   = useState(null);
  const [messages,  setMessages]  = useState([]);
  const [msgText,   setMsgText]   = useState('');
  const [sending,   setSending]   = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [showReview, setShowReview] = useState(false);
  const [review,    setReview]    = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const msgEndRef = useRef(null);

  const loadBooking = async () => {
    try {
      const [bookingRes, msgRes] = await Promise.all([
        getBookingById(id),
        getMessages(id).catch(() => ({ data: [] })),
      ]);
      setBooking(bookingRes.data);
      setMessages(msgRes.data);
    } catch {
      toast.error('Booking not found');
      navigate('/my-bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBooking(); }, [id]); // eslint-disable-line
  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleStatusChange = async (status) => {
    try {
      const { data } = await updateBookingStatus(id, status);
      setBooking(data);
      toast.success(`Booking ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setSending(true);
    try {
      const { data } = await sendMessage({ bookingId: id, content: msgText.trim() });
      setMessages((prev) => [...prev, data]);
      setMsgText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await createReview({ bookingId: id, rating: review.rating, comment: review.comment });
      toast.success('Review submitted!');
      setShowReview(false);
      loadBooking();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent" />
    </div>
  );

  if (!booking) return null;

  const isOwner    = booking.owner?._id === user?._id;
  const isBorrower = booking.borrower?._id === user?._id;
  const canReview  = booking.status === 'returned'
    && ((isBorrower && !booking.borrowerReviewed) || (isOwner && !booking.lenderReviewed));

  const itemCover = booking.item?.images?.[0]?.url ? imgUrl(booking.item.images[0].url) : null;

  const fmt = (d) => { try { return format(new Date(d), 'MMM d, yyyy'); } catch { return '—'; } };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 transition-colors">
        <HiChevronLeft /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: booking details */}
        <div className="lg:col-span-3 space-y-5">
          {/* Item + status */}
          <div className="card p-5">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                {itemCover
                  ? <img src={itemCover} alt={booking.item?.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">📦</div>}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/items/${booking.item?._id}`} className="font-semibold text-gray-900 hover:text-primary-700 transition-colors">
                  {booking.item?.name}
                </Link>
                <span className={`badge text-xs mt-1 block w-fit ${STATUS_STYLES[booking.status]}`}>
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                  <HiOutlineCalendar />
                  <span>{fmt(booking.startDate)}</span>
                  <HiOutlineArrowRight className="text-gray-300 text-xs" />
                  <span>{fmt(booking.endDate)}</span>
                </div>
              </div>
            </div>

            {booking.message && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600 italic">
                "{booking.message}"
              </div>
            )}
          </div>

          {/* Participants */}
          <div className="card p-5 grid grid-cols-2 gap-4">
            {[
              { label: 'Borrower', person: booking.borrower },
              { label: 'Lender',   person: booking.owner   },
            ].map(({ label, person }) => (
              <div key={label}>
                <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">{label}</p>
                <Link to={`/profile/${person?._id}`} className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold shrink-0">
                    {person?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-700 transition-colors">{person?.name}</p>
                    <StarRating rating={person?.rating} size="text-xs" />
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {/* Owner actions */}
          {isOwner && booking.status === 'pending' && (
            <div className="card p-4 flex gap-3">
              <button onClick={() => handleStatusChange('approved')} className="btn-primary flex-1 py-2 text-sm">✓ Approve</button>
              <button onClick={() => handleStatusChange('rejected')} className="btn-danger flex-1 py-2 text-sm">✗ Reject</button>
            </div>
          )}
          {isOwner && booking.status === 'approved' && (
            <button onClick={() => handleStatusChange('returned')} className="btn-primary w-full py-2.5 text-sm">
              Mark as Returned
            </button>
          )}
          {isBorrower && booking.status === 'pending' && (
            <button onClick={() => handleStatusChange('cancelled')} className="btn-secondary w-full py-2.5 text-sm text-red-600 border-red-200 hover:bg-red-50">
              Cancel Request
            </button>
          )}

          {/* Leave a review */}
          {canReview && !showReview && (
            <button onClick={() => setShowReview(true)} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-2.5">
              <HiOutlineStar /> Leave a Review
            </button>
          )}

          {showReview && (
            <form onSubmit={handleReviewSubmit} className="card p-5 space-y-4">
              <h3 className="font-semibold text-gray-900">Leave a Review</h3>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((star) => (
                    <button key={star} type="button" onClick={() => setReview((p) => ({ ...p, rating: star }))}
                      className={`text-2xl transition-transform hover:scale-110 ${star <= review.rating ? 'text-amber-400' : 'text-gray-200'}`}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Comment (optional)</label>
                <textarea rows={3} value={review.comment}
                  onChange={(e) => setReview((p) => ({ ...p, comment: e.target.value }))}
                  placeholder="Share your experience…" className="input-field resize-none" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowReview(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submittingReview} className="btn-primary flex-1">
                  {submittingReview ? 'Submitting…' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: messages */}
        <div className="lg:col-span-2">
          <div className="card flex flex-col h-[500px]">
            <div className="px-4 py-3 border-b border-gray-100 font-semibold text-sm text-gray-800">
              💬 Messages
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-xs text-gray-400 text-center pt-6">No messages yet. Say hi!</p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender?._id === user?._id;
                  return (
                    <div key={msg._id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                        isMine ? 'bg-primary-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
                      }`}>
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 px-1">
                        {msg.sender?.name} · {format(new Date(msg.createdAt), 'h:mm a')}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={msgEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="border-t border-gray-100 p-3 flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Type a message…"
                className="input-field flex-1 text-sm py-2"
                disabled={sending}
              />
              <button type="submit" disabled={sending || !msgText.trim()} className="btn-primary px-3 py-2">
                <HiOutlinePaperAirplane className="rotate-90" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailPage;
