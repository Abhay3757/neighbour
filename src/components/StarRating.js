import { HiStar } from 'react-icons/hi';

/**
 * StarRating — display-only star row.
 * @param {number}  rating   1–5 (decimals supported)
 * @param {number}  max      total stars (default 5)
 * @param {string}  size     tailwind text size class (default 'text-base')
 */
const StarRating = ({ rating = 0, max = 5, size = 'text-base', showValue = false }) => {
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const half   = !filled && i < rating;
        return (
          <HiStar
            key={i}
            className={
              filled
                ? 'text-amber-400'
                : half
                ? 'text-amber-300'
                : 'text-gray-200'
            }
          />
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm text-gray-500 font-medium">
          {Number(rating).toFixed(1)}
        </span>
      )}
    </span>
  );
};

export default StarRating;
