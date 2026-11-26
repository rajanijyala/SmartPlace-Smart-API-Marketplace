import { useEffect, useState } from 'react';
import { Sparkles, Flame, Clock, Sliders, Check, Info, AlertCircle, RefreshCw } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ApiCard from '../components/ApiCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { recommendationService, userService } from '../services/smartplaceService';

const ALL_CATEGORIES = [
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

export default function RecommendationsPage() {
  const { showToast } = useAuth();
  const [data, setData] = useState(null);
  const [preferredCategories, setPreferredCategories] = useState([]);
  const [tagsInput, setTagsInput] = useState('');
  const [useCase, setUseCase] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingPrefs, setSavingPrefs] = useState(false);

  const loadRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const [recRes, prefRes] = await Promise.all([
        recommendationService.getPersonalized({ limit: 6 }),
        userService.getPreferences(),
      ]);
      setData(recRes);
      const prefs = prefRes.preferences || {};
      setPreferredCategories(prefs.preferredCategories || []);
      setTagsInput((prefs.interestedTags || []).join(', '));
      setUseCase(prefs.useCase || '');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load recommendations.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const toggleCategory = (cat) => {
    setPreferredCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const interestedTags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await userService.updatePreferences({
        preferredCategories,
        interestedTags,
        useCase,
      });

      const refreshed = await recommendationService.getPersonalized({ limit: 6 });
      setData(refreshed);
      showToast('Preferences updated and recommendations recalculated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save preferences.', 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <DashboardLayout
      title="Smart Recommendations"
      subtitle="Transparent weighted recommendations tailored to your categories, activity, and preferences."
    >
      {loading ? (
        <LoadingSpinner label="Calculating personalized API scores..." />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-6 w-6 text-red-600" />
          <p className="text-sm font-semibold text-red-900">{error}</p>
          <button
            type="button"
            onClick={loadRecommendations}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Scoring Methodology Banner */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <div>
                  <h2 className="text-sm font-bold text-blue-950">
                    {data?.engineType || 'Rule-based weighted scoring engine'}
                  </h2>
                  <p className="mt-0.5 text-xs text-blue-900/80">
                    Scores combine Category Match (40%), Popularity (25%), Rating (20%), and User
                    Activity &amp; Preferences (15%).
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-blue-900">
                <span className="rounded-lg bg-white px-2.5 py-1 shadow-xs">Category 40%</span>
                <span className="rounded-lg bg-white px-2.5 py-1 shadow-xs">Popularity 25%</span>
                <span className="rounded-lg bg-white px-2.5 py-1 shadow-xs">Rating 20%</span>
                <span className="rounded-lg bg-white px-2.5 py-1 shadow-xs">Activity 15%</span>
              </div>
            </div>
          </div>

          {/* Preference Customizer */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Sliders className="h-4 w-4 text-blue-700" />
              Customize Your Preferences
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select categories and interest tags to immediately re-rank your personalized feed.
            </p>

            <form onSubmit={handleSavePreferences} className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                {ALL_CATEGORIES.map((cat) => {
                  const selected = preferredCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-blue-900 bg-blue-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Interest Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="ai, fintech, weather, otp"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Current Project Use Case
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                    placeholder="e.g. Fintech dashboard or AI assistant"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPrefs}
                className="rounded-xl bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {savingPrefs ? 'Updating Recommendations...' : 'Save Preferences & Refresh'}
              </button>
            </form>
          </section>

          {/* Personalized Recommendations */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Sparkles className="h-5 w-5 text-blue-700" />
              Personalized Recommendations
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(data?.recommendations || []).map((item) => (
                <ApiCard
                  key={item.api._id}
                  api={item.api}
                  badgeText={`${item.score}% Match`}
                  reasonText={item.reasons?.join(' • ')}
                />
              ))}
            </div>
          </section>

          {/* Category-Based Highlight */}
          {data?.categoryHighlight?.apis?.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-extrabold text-slate-900">
                Top Picks in {data.categoryHighlight.category}
              </h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {data.categoryHighlight.apis.map((api) => (
                  <ApiCard
                    key={api._id}
                    api={api}
                    reasonText={`Category highlight: ${data.categoryHighlight.category}`}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Popular APIs */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Flame className="h-5 w-5 text-orange-500" />
              Most Popular APIs
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {(data?.popularApis || []).map((api) => (
                <ApiCard
                  key={api._id}
                  api={api}
                  badgeText="Popular"
                  reasonText={`${(api.popularity || 0).toLocaleString()} total developer hits`}
                />
              ))}
            </div>
          </section>

          {/* Recently Added APIs */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Clock className="h-5 w-5 text-blue-700" />
              Recently Added APIs
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {(data?.recentlyAddedApis || []).map((api) => (
                <ApiCard
                  key={api._id}
                  api={api}
                  badgeText="New"
                  reasonText={`Added ${new Date(api.createdAt).toLocaleDateString()}`}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
