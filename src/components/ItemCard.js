import { Link } from 'react-router-dom';
import { HiOutlineLocationMarker, HiOutlineTag, HiOutlineCurrencyRupee } from 'react-icons/hi';
import StarRating from './StarRating';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const imgUrl = (url) =>
  !url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`;

const CATEGORY_COLORS = {
  Tools:       'bg-orange-100 text-orange-700',
  Electronics: 'bg-blue-100 text-blue-700',
  Books:       'bg-purple-100 text-purple-700',
  Sports:      'bg-green-100 text-green-700',
  Kitchen:     'bg-red-100 text-red-700',
  Garden:      'bg-lime-100 text-lime-700',
  Furniture:   'bg-yellow-100 text-yellow-700',
  Clothing:    'bg-pink-100 text-pink-700',
  Other:       'bg-gray-100 text-gray-600',
};

const ItemCard = ({ item }) => {
  const coverUrl = item.images?.[0]?.url ? imgUrl(item.images[0].url) : null;

  return (
    <Link
      to={`/items/${item._id}`}
      className="card group flex flex-col hover:shadow-md transition-shadow duration-200"
    >
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-4xl opacity-40">📦</span>
          </div>
        )}

        {/* Availability badge */}
        <span
          className={`absolute top-2 right-2 badge font-semibold text-xs ${
            item.availability
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-600'
          }`}
        >
          {item.availability ? 'Available' : 'Unavailable'}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Category */}
        <span className={`badge self-start text-xs font-medium ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}`}>
          <HiOutlineTag className="mr-1" /> {item.category}
        </span>

        {/* Name */}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
          {item.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-gray-500 line-clamp-2 flex-1">{item.description}</p>

        {/* Footer row */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-50 mt-auto">
          {/* Owner */}
          {item.owner && (
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold shrink-0">
                {item.owner.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-xs text-gray-600 truncate">{item.owner.name}</span>
              <StarRating rating={item.owner.rating} size="text-xs" />
            </div>
          )}

          {/* Deposit */}
          <div className="flex items-center gap-0.5 text-xs font-medium text-gray-700 shrink-0">
            <HiOutlineCurrencyRupee />
            {item.depositAmount > 0 ? `₹${item.depositAmount} deposit` : 'Free'}
          </div>
        </div>

        {/* Location */}
        {item.location?.address && (
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <HiOutlineLocationMarker className="shrink-0" />
            <span className="truncate">{item.location.address}</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ItemCard;
