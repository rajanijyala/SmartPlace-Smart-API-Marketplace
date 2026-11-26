import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkMinus, Compass, AlertCircle, RefreshCw } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ApiCard from '../components/ApiCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/smartplaceService';

export default function SavedApisPage() {
  const { showToast, refreshAuth } = useAuth();
  const [savedApis, setSavedApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState('');

  const loadSavedApis = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userService.getProfile();
      const items = (data.user?.savedApis || []).filter(Boolean);
      setSavedApis(items);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your saved APIs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedApis();
  }, [loadSavedApis]);

  const handleRemove = async (apiId) => {
    setRemovingId(apiId);
    try {
      const res = await userService.toggleSavedApi(apiId);
      setSavedApis((prev) => prev.filter((item) => String(item._id) !== String(apiId)));
      await refreshAuth();
      showToast(res.message || 'Removed from saved APIs.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove bookmark.', 'error');
    } finally {
      setRemovingId('');
    }
  };

  return (
    <DashboardLayout
      title="Saved APIs"
      subtitle="Quickly revisit and manage the APIs you have bookmarked from the SmartPlace catalog."
    >
      {loading ? (
        <LoadingSpinner label="Loading your saved APIs..." />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-red-900">{error}</p>
          <button
            type="button"
            onClick={loadSavedApis}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
        </div>
      ) : savedApis.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">No saved APIs yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Bookmark APIs from any API details page to keep your favorite integrations organized here.
          </p>
          <Link
            to="/marketplace"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <Compass className="h-4 w-4" />
            Explore APIs
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <p className="text-sm text-slate-600">
              You have <span className="font-bold text-slate-900">{savedApis.length}</span> saved{' '}
              {savedApis.length === 1 ? 'API' : 'APIs'}
            </p>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
            >
              <Compass className="h-3.5 w-3.5" />
              Discover more APIs
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedApis.map((api) => (
              <div key={api._id} className="flex h-full flex-col gap-2.5">
                <div className="flex-1">
                  <ApiCard api={api} />
                </div>
                <button
                  type="button"
                  disabled={removingId === api._id}
                  onClick={() => handleRemove(api._id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 shadow-xs transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <BookmarkMinus className="h-3.5 w-3.5" />
                  {removingId === api._id ? 'Removing...' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
