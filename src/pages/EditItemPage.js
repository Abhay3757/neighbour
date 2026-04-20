import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getItemById, updateItem, deleteItem } from '../services/itemService';
import { useAuth } from '../context/AuthContext';
import ItemForm from '../components/ItemForm';
import toast from 'react-hot-toast';
import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

const EditItemPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item,      setItem]      = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [fetching,  setFetching]  = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    getItemById(id)
      .then(({ data }) => {
        if (data.owner?._id !== user?._id && data.owner !== user?._id) {
          toast.error('Not authorized');
          navigate('/my-listings');
          return;
        }
        setItem(data);
      })
      .catch(() => { toast.error('Item not found'); navigate('/my-listings'); })
      .finally(() => setFetching(false));
  }, [id, user, navigate]);

  const handleUpdate = async (formData) => {
    setLoading(true);
    try {
      await updateItem(id, formData);
      toast.success('Item updated!');
      navigate(`/items/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem(id);
      toast.success('Item deleted');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <HiOutlinePencil className="text-primary-600" /> Edit Listing
          </h1>
          <p className="text-sm text-gray-500 mt-1">{item.name}</p>
        </div>
        <button
          onClick={() => setShowConfirm(true)}
          className="btn-danger flex items-center gap-1.5 text-sm py-2"
        >
          <HiOutlineTrash /> Delete
        </button>
      </div>

      <div className="card p-6">
        <ItemForm initialData={item} onSubmit={handleUpdate} loading={loading} submitLabel="Save Changes" />
      </div>

      {/* Delete confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-gray-900">Delete this item?</h3>
            <p className="text-sm text-gray-500">This action cannot be undone. All associated bookings will remain in the system.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} className="btn-danger flex-1">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditItemPage;
