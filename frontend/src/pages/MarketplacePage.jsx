import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Flame, Star, ChevronLeft, ChevronRight, X } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import ApiCard from '../components/ApiCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiCatalogService } from '../services/smartplaceService';

const CATEGORIES = [
  'All',
  'Weather',
  'Payment',
  'Maps',
  'Artificial Intelligence',
  'Authentication',
  'News',
  'Finance',
  'Communication',
  'Education',
  'Social Media',
];

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearch, setAppliedSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'popular');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [apis, setApis] = useState([]);
  const [featuredApis, setFeaturedApis] = useState([]);
  const [popularApis, setPopularApis] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiCatalogService
      .list({
        search: appliedSearch,
        category: selectedCategory,
        sort: sortBy,
        page,
        limit: 9,
      })
      .then((data) => {
        if (!active) return;
        setApis(data.apis || []);
        setFeaturedApis(data.featuredApis || []);
        setPopularApis(data.popularApis || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load APIs right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedSearch, selectedCategory, sortBy, page]);

  const syncUrlParams = (next) => {
    const params = new URLSearchParams();
    if (next.search) params.set('search', next.search);
    if (next.category && next.category !== 'All') params.set('category', next.category);
    if (next.sort && next.sort !== 'popular') params.set('sort', next.sort);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
    syncUrlParams({
      search: searchInput.trim(),
      category: selectedCategory,
      sort: sortBy,
      page: 1,
    });
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
    syncUrlParams({ search: appliedSearch, category: cat, sort: sortBy, page: 1 });
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    setPage(1);
    syncUrlParams({ search: appliedSearch, category: selectedCategory, sort: nextSort, page: 1 });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setSelectedCategory('All');
    setSortBy('popular');
    setPage(1);
    setSearchParams({});
  };

  const showHighlights = !appliedSearch && selectedCategory === 'All' && page === 1;

  return (
    <PublicLayout>
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-gradient-to-r from-slate-950 via-blue-950 to-blue-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">API Marketplace</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100/90 sm:text-base">
            Explore, search, and compare demonstration APIs across 10 developer categories. View
            endpoints, generate API keys, and test live calls via the SmartPlace Gateway.
          </p>

          {/* Search & Sort Controls */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 flex flex-col gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-md md:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search APIs by name, provider, category, or tag..."
                className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-white px-3 py-2 text-slate-700 sm:flex-initial">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-blue-700" />
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  aria-label="Sort APIs"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Recently Added</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Category Filter Pills */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-900 bg-blue-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                {category}
              </button>
            );
          })}

          {(appliedSearch || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Featured & Popular Strip on initial view */}
        {showHighlights && !loading && (featuredApis.length > 0 || popularApis.length > 0) && (
          <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-blue-950">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                Featured Picks
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {featuredApis.slice(0, 2).map((item) => (
                  <Link
                    key={item._id}
                    to={`/apis/${item._id}`}
                    className="rounded-xl border border-blue-100 bg-white p-3.5 transition-shadow hover:shadow-sm"
                  >
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.category}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Flame className="h-4 w-4 text-orange-500" />
                Popular Right Now
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {popularApis.slice(0, 2).map((item) => (
                  <Link
                    key={item._id}
                    to={`/apis/${item._id}`}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 transition-shadow hover:shadow-sm"
                  >
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {(item.popularity || 0).toLocaleString()} hits • {item.rating.toFixed(1)}★
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Catalog Results */}
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{apis.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.total}</span> APIs
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            {appliedSearch ? ` matching "${appliedSearch}"` : ''}
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Searching SmartPlace catalog..." />
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
            {error}
          </div>
        ) : apis.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h3 className="text-lg font-bold text-slate-900">No APIs match your filters</h3>
            <p className="mt-1 text-sm text-slate-600">
              Try a different keyword or reset your category filter.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-xl bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Show All APIs
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {apis.map((api) => (
                <ApiCard key={api._id} api={api} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    const nextPage = page - 1;
                    setPage(nextPage);
                    syncUrlParams({
                      search: appliedSearch,
                      category: selectedCategory,
                      sort: sortBy,
                      page: nextPage,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>

                <span className="px-4 text-sm font-semibold text-slate-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    syncUrlParams({
                      search: appliedSearch,
                      category: selectedCategory,
                      sort: sortBy,
                      page: nextPage,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
