import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyItems, deleteItem } from '../services/itemService';
import toast from 'react-hot-toast';
import { HiOutlinePlusSm, HiOutlinePencil, HiOutlineTrash, HiOutlineEye } from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';
const imgUrl = (url) => (!url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`);

const MyListingsPage = () => {
  const [items,       setItems]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [deleting,    setDeleting]    = useState(null);
  const [confirmId,   setConfirmId]   = useState(null);

  useEffect(() => {
    getMyItems()
      .then(({ data }) => setItems(data))
      .catch(() => toast.error('Failed to load listings'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success('Item deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(null);
      setConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} item{items.length !== 1 ? 's' : ''} listed</p>
        </div>
        <Link to="/add-item" className="btn-primary flex items-center gap-2 text-sm">
          <HiOutlinePlusSm /> List New Item
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-20 animate-pulse bg-gray-100" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📦</p>
          <h3 className="text-lg font-semibold text-gray-700">No items listed yet</h3>
          <p className="text-sm text-gray-400 mt-1">Start sharing with your neighbourhood</p>
          <Link to="/add-item" className="mt-5 inline-block btn-primary text-sm">List your first item</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const cover = item.images?.[0]?.url ? imgUrl(item.images[0].url) : null;
            return (
              <div key={item._id} className="card flex items-center gap-4 p-4">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                  {cover
                    ? <img src={cover} alt={item.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl opacity-20">📦</div>}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{item.name}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400">{item.category}</span>
                    <span className={`badge text-xs ${item.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {item.availability ? 'Available' : 'Unavailable'}
                    </span>
                    {item.depositAmount > 0 && (
                      <span className="text-xs text-gray-400">${item.depositAmount} deposit</span>
                    )}
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Link to={`/items/${item._id}`} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="View">
                    <HiOutlineEye />
                  </Link>
                  <Link to={`/edit-item/${item._id}`} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit">
                    <HiOutlinePencil />
                  </Link>
                  <button
                    onClick={() => setConfirmId(item._id)}
                    disabled={deleting === item._id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <HiOutlineTrash />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm delete modal */}
      {confirmId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-gray-900">Delete this item?</h3>
            <p className="text-sm text-gray-500">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => handleDelete(confirmId)} disabled={!!deleting} className="btn-danger flex-1">
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyListingsPage;
