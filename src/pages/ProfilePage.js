import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getUserProfile } from '../services/authService';
import { getItems } from '../services/itemService';
import { getUserReviews } from '../services/reviewService';
import { updateProfile } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ItemCard from '../components/ItemCard';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { HiOutlinePencil, HiOutlineLocationMarker, HiCheck, HiX } from 'react-icons/hi';

const API_BASE = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const navigate = useNavigate();

  const [profile,   setProfile]   = useState(null);
  const [items,     setItems]     = useState([]);
  const [reviews,   setReviews]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [editing,   setEditing]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [editForm,  setEditForm]  = useState({ name: '', bio: '', address: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const isOwnProfile = currentUser?._id === id;

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [profileRes, reviewRes] = await Promise.all([
          getUserProfile(id),
          getUserReviews(id).catch(() => ({ data: [] })),
        ]);
        setProfile(profileRes.data);
        setReviews(reviewRes.data);
        setEditForm({
          name:    profileRes.data.name || '',
          bio:     profileRes.data.bio  || '',
          address: profileRes.data.location?.address || '',
        });

        const itemsRes = await getItems({ limit: 6 });
        setItems(itemsRes.data.items.filter((i) => i.owner?._id === id || i.owner === id));
      } catch {
        toast.error('Profile not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [id, navigate]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', editForm.name);
      fd.append('bio',  editForm.bio);
      fd.append('address', editForm.address);
      if (avatarFile) fd.append('avatar', avatarFile);

      const { data } = await updateProfile(fd);
      updateUser(data);
      setProfile(data);
      setEditing(false);
      setAvatarFile(null);
      setAvatarPreview(null);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setAvatarFile(null);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    setEditForm({ name: profile.name, bio: profile.bio || '', address: profile.location?.address || '' });
  };

  const avatarSrc = avatarPreview
    || (profile?.avatar ? (profile.avatar.startsWith('http') ? profile.avatar : `${API_BASE}${profile.avatar}`) : null);

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent" />
    </div>
  );

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile header */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-primary-100 border-4 border-white shadow">
              {avatarSrc
                ? <img src={avatarSrc} alt={profile.name} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-primary-700 text-3xl font-bold">{profile.name?.[0]?.toUpperCase()}</div>}
            </div>
            {editing && (
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer shadow">
                <HiOutlinePencil className="text-white text-sm" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            )}
          </div>

          {/* Info / edit */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <input value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field text-lg font-semibold" placeholder="Your name" />
                <textarea value={editForm.bio} onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
                  rows={2} maxLength={500} placeholder="Tell the neighbourhood about yourself…"
                  className="input-field resize-none text-sm" />
                <input value={editForm.address} onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                  className="input-field text-sm" placeholder="Your address / neighbourhood" />
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                {profile.bio && <p className="text-gray-600 text-sm mt-1">{profile.bio}</p>}
                {profile.location?.address && (
                  <p className="flex items-center gap-1 text-sm text-gray-400 mt-1">
                    <HiOutlineLocationMarker /> {profile.location.address}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2">
                  <StarRating rating={profile.rating} size="text-base" showValue />
                  <span className="text-sm text-gray-400">· {profile.numReviews} reviews</span>
                  <span className="text-sm text-gray-400">· Member since {format(new Date(profile.createdAt), 'MMM yyyy')}</span>
                </div>
              </>
            )}
          </div>

          {/* Edit controls */}
          {isOwnProfile && (
            <div className="shrink-0 flex gap-2">
              {editing ? (
                <>
                  <button onClick={cancelEdit} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"><HiX /></button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5">
                    {saving ? <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" /> : <HiCheck />}
                    Save
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-1.5 text-sm">
                  <HiOutlinePencil /> Edit Profile
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Items section */}
      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Listed Items</h2>
            <Link to="/" className="text-sm text-primary-600 hover:underline">Browse all</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.slice(0, 6).map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
        </div>
      )}

      {/* Reviews section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-3xl mb-2">⭐</p>
            <p className="text-gray-500 text-sm">No reviews yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div key={r._id} className="card p-4 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold">
                    {r.reviewer?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">{r.reviewer?.name}</p>
                    <StarRating rating={r.rating} size="text-sm" />
                  </div>
                  <span className="ml-auto text-xs text-gray-400 shrink-0">
                    {format(new Date(r.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>
                {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
                <p className="text-xs text-gray-400 capitalize">{r.type.replace('-', ' → ')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
