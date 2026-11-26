import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  KeyRound,
  Activity,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ApiCard from '../components/ApiCard';
import { useAuth } from '../context/AuthContext';
import { analyticsService, recommendationService } from '../services/smartplaceService';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      analyticsService.getDashboard(),
      recommendationService.getPersonalized({ limit: 3 }),
    ])
      .then(([analyticsData, recData]) => {
        if (!active) return;
        setDashboard(analyticsData);
        setRecommendations(recData.recommendations || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load dashboard analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = dashboard?.stats || {
    totalApisAccessed: 0,
    activeApiKeys: 0,
    revokedApiKeys: 0,
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    successRate: 100,
  };

  const dailyUsage = dashboard?.dailyUsage || [];
  const maxDailyTotal = Math.max(...dailyUsage.map((d) => d.total), 1);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.fullName || 'Developer'}`}
      subtitle="Monitor your API keys, gateway telemetry, and personalized API recommendations."
    >
      {loading ? (
        <LoadingSpinner label="Loading your SmartPlace dashboard..." />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white shadow-sm">
            <div>
              <h2 className="text-lg font-bold">Ready to integrate a new API?</h2>
              <p className="mt-1 text-sm text-blue-100">
                Explore the catalog, generate a hashed API key, or inspect tailored recommendations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-950 hover:bg-blue-50"
              >
                <Compass className="h-4 w-4 text-blue-700" />
                Explore APIs
              </Link>
              <Link
                to="/keys"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                <KeyRound className="h-4 w-4" />
                Manage API Keys
              </Link>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-400/40 bg-blue-900/50 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-900"
              >
                <Sparkles className="h-4 w-4" />
                View Recommendations
              </Link>
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Total APIs Accessed',
                value: stats.totalApisAccessed,
                sub: 'Unique APIs explored or called',
                icon: Compass,
                accent: 'bg-blue-50 text-blue-700',
              },
              {
                label: 'Active API Keys',
                value: stats.activeApiKeys,
                sub: `${stats.revokedApiKeys} revoked`,
                icon: KeyRound,
                accent: 'bg-indigo-50 text-indigo-700',
              },
              {
                label: 'Total API Requests',
                value: stats.totalRequests,
                sub: `${stats.successRate}% success rate`,
                icon: Activity,
                accent: 'bg-sky-50 text-sky-700',
              },
              {
                label: 'Success / Failed',
                value: `${stats.successfulRequests} / ${stats.failedRequests}`,
                sub: 'Gateway request outcomes',
                icon: CheckCircle2,
                accent: 'bg-emerald-50 text-emerald-700',
              },
            ].map(({ label, value, sub, icon: Icon, accent }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{sub}</p>
              </div>
            ))}
          </div>

          {/* Usage Chart + Top APIs */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* 7-Day Request Bar Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <BarChart3 className="h-4 w-4 text-blue-700" />
                    7-Day API Gateway Usage
                  </h3>
                  <p className="text-xs text-slate-500">
                    Daily successful and failed gateway calls
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                    Success
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    Failed
                  </span>
                </div>
              </div>

              <div className="grid h-48 grid-cols-7 items-end gap-1.5 pt-4 sm:gap-3">
                {dailyUsage.map((day) => {
                  const totalHeightPct = day.total > 0 ? Math.max(14, (day.total / maxDailyTotal) * 100) : 4;
                  const successPct = day.total > 0 ? (day.success / day.total) * 100 : 100;

                  return (
                    <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">{day.total}</span>
                      <div className="flex w-full max-w-[44px] flex-1 items-end justify-center">
                        <div
                          style={{ height: `${totalHeightPct}%` }}
                          className="flex w-full flex-col justify-end overflow-hidden rounded-t-lg bg-slate-100 transition-all"
                          title={`${day.date}: ${day.success} success, ${day.failed} failed`}
                        >
                          {day.total > 0 ? (
                            <>
                              {day.failed > 0 && (
                                <div
                                  style={{ height: `${100 - successPct}%` }}
                                  className="w-full bg-red-400"
                                />
                              )}
                              <div
                                style={{ height: `${successPct}%` }}
                                className="w-full bg-blue-600"
                              />
                            </>
                          ) : (
                            <div className="h-1.5 w-full rounded bg-slate-200" />
                          )}
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-600">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Used APIs */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">Most Used APIs</h3>
              <p className="text-xs text-slate-500">Breakdown of your gateway traffic</p>

              {dashboard?.topApis?.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {dashboard.topApis.map((item) => (
                    <div
                      key={item.apiId}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/apis/${item.apiId}`}
                          className="text-sm font-bold text-slate-900 hover:text-blue-700"
                        >
                          {item.name}
                        </Link>
                        <span className="text-xs font-bold text-blue-700">
                          {item.requests} calls
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>{item.category}</span>
                        <span>~{item.avgLatencyMs || 0} ms avg</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  No gateway calls recorded yet. Open any API details page and test your key to see
                  live statistics.
                </div>
              )}
            </div>
          </div>

          {/* Recently Accessed APIs */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Clock className="h-5 w-5 text-blue-700" />
                Recently Accessed APIs
              </h2>
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                Explore more <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {dashboard?.recentlyAccessedApis?.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {dashboard.recentlyAccessedApis.slice(0, 3).map((api) => (
                  <ApiCard key={api._id} api={api} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
                You haven&apos;t inspected any APIs yet. Visit the{' '}
                <Link to="/marketplace" className="font-semibold text-blue-700 hover:underline">
                  API Marketplace
                </Link>{' '}
                to get started.
              </div>
            )}
          </section>

          {/* Recommended APIs */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Sparkles className="h-5 w-5 text-blue-700" />
                Recommended For You
              </h2>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                See all recommendations <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recommendations.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {recommendations.map((rec) => (
                  <ApiCard
                    key={rec.api._id}
                    api={rec.api}
                    badgeText={`${rec.score}% Match`}
                    reasonText={rec.reasons?.[0]}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Recent Gateway Request Logs */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-bold text-slate-900">Recent Gateway Request Logs</h2>
            {dashboard?.recentLogs?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">API</th>
                      <th className="px-4 py-2.5 font-semibold">Method</th>
                      <th className="px-4 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 font-semibold">Key</th>
                      <th className="px-4 py-2.5 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dashboard.recentLogs.map((log) => (
                      <tr key={log._id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {log.api?.name || 'Unknown API'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-blue-800">{log.method}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              log.success
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {log.success ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {log.statusCode}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {log.apiKey?.maskedKey || '—'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {new Date(log.requestedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No gateway requests yet. Test an API key in any API details page to populate logs.
              </p>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
