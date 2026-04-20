import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { HiOutlineCalendar, HiOutlineArrowRight } from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const imgUrl = (url) =>
  !url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`;

const STATUS_STYLES = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  rejected:  'bg-red-100 text-red-600',
  returned:  'bg-gray-100 text-gray-600',
  cancelled: 'bg-gray-100 text-gray-500',
};

const BookingCard = ({ booking, currentUserId, onStatusChange }) => {
  const item      = booking.item;
  const borrower  = booking.borrower;
  const owner     = booking.owner;
  const isOwner   = owner?._id === currentUserId || owner === currentUserId;

  const coverUrl = item?.images?.[0]?.url ? imgUrl(item.images[0].url) : null;

  const fmt = (d) => {
    try { return format(new Date(d), 'MMM d, yyyy'); }
    catch { return '—'; }
  };

  const canApprove  = isOwner && booking.status === 'pending';
  const canReject   = isOwner && booking.status === 'pending';
  const canReturn   = isOwner && booking.status === 'approved';
  const canCancel   = !isOwner && booking.status === 'pending';

  const actionBtn = (label, status, colorClass) => (
    <button
      onClick={(e) => { e.preventDefault(); onStatusChange?.(booking._id, status); }}
      className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${colorClass}`}
    >
      {label}
    </button>
  );

  return (
    <Link
      to={`/bookings/${booking._id}`}
      className="card flex flex-col sm:flex-row gap-4 p-4 hover:shadow-md transition-shadow"
    >
      {/* Item thumbnail */}
      <div className="w-full sm:w-24 h-24 rounded-lg overflow-hidden bg-gray-100 shrink-0">
        {coverUrl ? (
          <img src={coverUrl} alt={item?.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl opacity-30">📦</div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h3 className="font-semibold text-sm text-gray-900 truncate">{item?.name || 'Item'}</h3>
          <span className={`badge text-xs font-semibold ${STATUS_STYLES[booking.status] || 'bg-gray-100 text-gray-500'}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1.5">
          <HiOutlineCalendar />
          <span>{fmt(booking.startDate)}</span>
          <HiOutlineArrowRight className="text-gray-300" />
          <span>{fmt(booking.endDate)}</span>
        </div>

        {/* Who */}
        <p className="text-xs text-gray-400 mt-1">
          {isOwner
            ? `Requested by ${borrower?.name || 'borrower'}`
            : `Listed by ${owner?.name || 'owner'}`}
        </p>

        {/* Actions */}
        {(canApprove || canReject || canReturn || canCancel) && (
          <div className="flex items-center gap-2 mt-3" onClick={(e) => e.preventDefault()}>
            {canApprove && actionBtn('Approve', 'approved', 'border-green-300 text-green-700 hover:bg-green-50')}
            {canReject  && actionBtn('Reject',  'rejected', 'border-red-300 text-red-600 hover:bg-red-50')}
            {canReturn  && actionBtn('Mark Returned', 'returned', 'border-primary-300 text-primary-700 hover:bg-primary-50')}
            {canCancel  && actionBtn('Cancel', 'cancelled', 'border-gray-300 text-gray-600 hover:bg-gray-50')}
          </div>
        )}
      </div>
    </Link>
  );
};

export default BookingCard;
