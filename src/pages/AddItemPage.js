import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createItem } from '../services/itemService';
import ItemForm from '../components/ItemForm';
import toast from 'react-hot-toast';
import { HiOutlinePlusSm } from 'react-icons/hi';

const AddItemPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await createItem(formData);
      toast.success('Item listed successfully!');
      navigate(`/items/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <HiOutlinePlusSm className="text-primary-600" /> List an Item
        </h1>
        <p className="text-sm text-gray-500 mt-1">Share an item with your neighbourhood</p>
      </div>
      <div className="card p-6">
        <ItemForm onSubmit={handleSubmit} loading={loading} submitLabel="List Item" />
      </div>
    </div>
  );
};

export default AddItemPage;
