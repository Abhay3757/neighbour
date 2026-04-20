import { useState } from 'react';
import { HiOutlinePhotograph, HiX } from 'react-icons/hi';

const CATEGORIES = ['Tools','Electronics','Books','Sports','Kitchen','Garden','Furniture','Clothing','Other'];

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const imgUrl = (url) => (!url ? null : url.startsWith('http') ? url : `${API_BASE}${url}`);

const ItemForm = ({ initialData = {}, onSubmit, loading, submitLabel = 'Save' }) => {
  const [form, setForm] = useState({
    name:          initialData.name          || '',
    description:   initialData.description   || '',
    category:      initialData.category      || '',
    depositAmount: initialData.depositAmount  ?? 0,
    address:       initialData.location?.address || '',
    availability:  initialData.availability  ?? true,
  });
  const [newImages, setNewImages] = useState([]);
  const [previews,  setPreviews]  = useState([]);
  const existingImages = initialData.images || [];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + newImages.length + existingImages.length > 5) {
      alert('Maximum 5 images per listing');
      return;
    }
    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    setNewImages((prev) => [...prev, ...validFiles]);
    setPreviews((prev) => [
      ...prev,
      ...validFiles.map((f) => URL.createObjectURL(f)),
    ]);
    e.target.value = '';
  };

  const removeNewImage = (i) => {
    URL.revokeObjectURL(previews[i]);
    setNewImages((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev)  => prev.filter((_, idx) => idx !== i));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    newImages.forEach((f) => fd.append('images', f));
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Item name *</label>
        <input name="name" value={form.name} onChange={handleChange} required maxLength={100}
          placeholder="e.g. DeWalt Cordless Drill" className="input-field" />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
        <textarea name="description" value={form.description} onChange={handleChange}
          required rows={4} maxLength={1000} placeholder="Describe the item, condition, and any borrowing rules…"
          className="input-field resize-none" />
        <p className="text-xs text-gray-400 mt-1">{form.description.length}/1000</p>
      </div>

      {/* Category + deposit row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
          <select name="category" value={form.category} onChange={handleChange} required className="input-field">
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Security deposit (₹)</label>
          <input name="depositAmount" type="number" min={0} step={0.01}
            value={form.depositAmount} onChange={handleChange} className="input-field" />
        </div>
      </div>

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pickup location / address</label>
        <input name="address" value={form.address} onChange={handleChange}
          placeholder="e.g. 42 Elm Street, Springfield" className="input-field" />
      </div>

      {/* Availability */}
      <div className="flex items-center gap-3">
        <input id="availability" name="availability" type="checkbox"
          checked={form.availability} onChange={handleChange}
          className="w-4 h-4 accent-primary-600 rounded" />
        <label htmlFor="availability" className="text-sm font-medium text-gray-700">
          Available for borrowing
        </label>
      </div>

      {/* Images */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Photos <span className="text-gray-400 font-normal">(max 5)</span>
        </label>

        {/* Existing images (edit mode) */}
        {existingImages.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {existingImages.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                <img src={imgUrl(img.url)} alt="" className="w-full h-full object-cover" />
                <span className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-[10px] text-center py-0.5">Existing</span>
              </div>
            ))}
          </div>
        )}

        {/* New previews */}
        {previews.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {previews.map((src, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-primary-200">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeNewImage(i)}
                  className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                  <HiX className="text-[10px]" />
                </button>
              </div>
            ))}
          </div>
        )}

        {(existingImages.length + newImages.length) < 5 && (
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
            <HiOutlinePhotograph className="text-3xl text-gray-300 mb-1" />
            <span className="text-sm text-gray-400">Click to add photos</span>
            <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            Saving…
          </span>
        ) : submitLabel}
      </button>
    </form>
  );
};

export default ItemForm;
