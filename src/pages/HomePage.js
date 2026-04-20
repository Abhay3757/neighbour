import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getItems } from '../services/itemService';
import ItemCard from '../components/ItemCard';
import { HiOutlineSearch, HiOutlineAdjustments, HiOutlinePlusSm, HiX } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Tools','Electronics','Books','Sports','Kitchen','Garden','Furniture','Clothing','Other'];

const HomePage = () => {
  const { user } = useAuth();
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [pages,   setPages]   = useState(1);
  const [total,   setTotal]   = useState(0);

  const [keyword,   setKeyword]   = useState('');
  const [category,  setCategory]  = useState('');
  const [available, setAvailable] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const fetchItems = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      if (keyword)   params.keyword  = keyword;
      if (category)  params.category = category;
      if (available) params.available = available;
      const { data } = await getItems(params);
      setItems(data.items);
      setPages(data.pages);
      setTotal(data.total);
      setPage(p);
    } catch { /* handled by interceptor */ }
    finally { setLoading(false); }
  }, [keyword, category, available]);

  useEffect(() => { fetchItems(1); }, [fetchItems]);

  const handleSearch = (e) => { e.preventDefault(); fetchItems(1); };
  const clearFilters = () => { setKeyword(''); setCategory(''); setAvailable(''); };
  const hasFilter = keyword || category || available;

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary-700 to-primary-500 text-white px-8 py-10">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
            Borrow from your neighbours
          </h1>
          <p className="mt-2 text-primary-100 text-base">
            Find tools, cameras, books, and more — right in your neighbourhood.
          </p>
          {user ? (
            <Link to="/add-item" className="mt-5 inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors">
              <HiOutlinePlusSm className="text-lg" /> List an item
            </Link>
          ) : (
            <Link to="/register" className="mt-5 inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors">
              Join the community
            </Link>
          )}
        </div>
        <div className="absolute right-8 bottom-0 text-8xl opacity-20 select-none">🏘️</div>
      </div>

      {/* Search + filter bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
          <input
            type="text"
            placeholder="Search items…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterOpen((o) => !o)}
          className={`btn-secondary flex items-center gap-2 ${filterOpen ? 'bg-primary-50 border-primary-300 text-primary-700' : ''}`}
        >
          <HiOutlineAdjustments /> Filters
          {hasFilter && <span className="w-2 h-2 rounded-full bg-primary-500" />}
        </button>
        <button type="submit" className="btn-primary px-6">Search</button>
      </form>

      {/* Collapsible filters */}
      {filterOpen && (
        <div className="card p-4 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Availability</label>
            <select value={available} onChange={(e) => setAvailable(e.target.value)} className="input-field">
              <option value="">Any</option>
              <option value="true">Available now</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
          {hasFilter && (
            <button type="button" onClick={clearFilters} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors pb-0.5">
              <HiX /> Clear filters
            </button>
          )}
        </div>
      )}

      {/* Results header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {loading ? 'Searching…' : `${total} item${total !== 1 ? 's' : ''} found`}
        </p>
        {hasFilter && (
          <div className="flex items-center gap-2 flex-wrap">
            {keyword   && <span className="badge bg-primary-100 text-primary-700">{keyword}</span>}
            {category  && <span className="badge bg-primary-100 text-primary-700">{category}</span>}
            {available && <span className="badge bg-primary-100 text-primary-700">{available === 'true' ? 'Available' : 'Unavailable'}</span>}
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card h-64 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🔍</p>
          <h3 className="text-lg font-semibold text-gray-700">No items found</h3>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
          {hasFilter && <button onClick={clearFilters} className="mt-4 btn-secondary text-sm">Clear filters</button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => <ItemCard key={item._id} item={item} />)}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && !loading && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={page <= 1}
            onClick={() => fetchItems(page - 1)}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
          >← Prev</button>
          <span className="text-sm text-gray-600 px-3">Page {page} of {pages}</span>
          <button
            disabled={page >= pages}
            onClick={() => fetchItems(page + 1)}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
          >Next →</button>
        </div>
      )}
    </div>
  );
};

export default HomePage;
