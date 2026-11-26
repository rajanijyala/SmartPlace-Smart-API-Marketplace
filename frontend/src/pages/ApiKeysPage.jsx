import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  Ban,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { apiCatalogService, apiKeyService } from '../services/smartplaceService';

export default function ApiKeysPage() {
  const { showToast } = useAuth();
  const [keys, setKeys] = useState([]);
  const [apis, setApis] = useState([]);
  const [selectedApiId, setSelectedApiId] = useState('');
  const [keyName, setKeyName] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmRevokeId, setConfirmRevokeId] = useState('');
  const [revokingId, setRevokingId] = useState('');

  const [newRawKey, setNewRawKey] = useState('');
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [keysData, catalogData] = await Promise.all([
        apiKeyService.list(),
        apiCatalogService.list({ limit: 50, sort: 'name' }),
      ]);
      setKeys(keysData.keys || []);
      const apiList = catalogData.apis || [];
      setApis(apiList);
      if (apiList.length > 0 && !selectedApiId) {
        setSelectedApiId(apiList[0]._id);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load API keys.';
      setLoadError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedApiId) {
      showToast('Please select an API first.', 'error');
      return;
    }

    setCreating(true);
    setNewRawKey('');
    try {
      const res = await apiKeyService.generate({
        apiId: selectedApiId,
        name: keyName.trim() || undefined,
      });
      setNewRawKey(res.rawKey);
      setKeys((prev) => [res.apiKey, ...prev]);
      setKeyName('');
      showToast('API key generated! Copy it now — it will not be shown again.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not generate API key.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id) => {
    setRevokingId(id);
    try {
      const res = await apiKeyService.revoke(id);
      setKeys((prev) => prev.map((k) => (k._id === id ? res.apiKey : k)));
      setConfirmRevokeId('');
      showToast('API key revoked. Gateway requests using it will now be rejected.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not revoke API key.', 'error');
    } finally {
      setRevokingId('');
    }
  };

  const handleCopy = async () => {
    if (!newRawKey) return;
    try {
      await navigator.clipboard.writeText(newRawKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast('API key copied to clipboard.');
    } catch {
      showToast('Clipboard access blocked. Please copy manually.', 'error');
    }
  };

  const filteredKeys = keys.filter((k) =>
    statusFilter === 'all' ? true : k.status === statusFilter
  );

  return (
    <DashboardLayout
      title="API Key Management"
      subtitle="Generate scoped API keys, copy new secrets once, and revoke compromised credentials."
    >
      <div className="space-y-8">
        {/* Generate Key Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <KeyRound className="h-5 w-5 text-blue-700" />
            Generate New API Key
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Keys are hashed with SHA-256 before storage. Full keys are displayed only once upon creation.
          </p>

          <form onSubmit={handleGenerate} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Select API
              </label>
              <select
                value={selectedApiId}
                onChange={(e) => setSelectedApiId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {apis.map((api) => (
                  <option key={api._id} value={api._id}>
                    {api.name} ({api.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Key Label (Optional)
              </label>
              <input
                type="text"
                maxLength={80}
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g. Portfolio App Dev Key"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={creating || apis.length === 0}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {creating ? 'Generating...' : 'Generate API Key'}
              </button>
            </div>
          </form>

          {/* One-Time Key Display */}
          {newRawKey && (
            <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-bold text-amber-950">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                    Save this key now — you will not be able to view it again after leaving this view
                  </p>
                  <code className="mt-2 block break-all rounded-xl border border-amber-200 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                    {newRawKey}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy API Key'}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Keys Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Your API Keys ({keys.length})</h2>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
              {['all', 'active', 'revoked'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                    statusFilter === tab
                      ? 'bg-white text-blue-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your API keys..." />
          ) : loadError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertCircle className="mx-auto mb-2 h-6 w-6 text-red-600" />
              <p className="text-sm font-semibold text-red-900">{loadError}</p>
              <button
                type="button"
                onClick={loadData}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </button>
            </div>
          ) : filteredKeys.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
              {keys.length === 0
                ? 'No API keys created yet. Select an API above and click "Generate API Key".'
                : `No ${statusFilter} API keys found.`}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Label &amp; Target API</th>
                    <th className="px-4 py-3 font-semibold">Masked Key</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Usage</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredKeys.map((key) => (
                    <tr key={key._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{key.name}</p>
                        {key.api && (
                          <Link
                            to={`/apis/${key.api._id}`}
                            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                          >
                            {key.api.name}
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                        {key.maskedKey}
                      </td>
                      <td className="px-4 py-3.5">
                        {key.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Revoked
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {key.usageCount || 0} calls
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {new Date(key.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {key.status === 'active' ? (
                          confirmRevokeId === key._id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={revokingId === key._id}
                                onClick={() => handleRevoke(key._id)}
                                className="rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                              >
                                {revokingId === key._id ? 'Revoking...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={revokingId === key._id}
                                onClick={() => setConfirmRevokeId('')}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRevokeId(key._id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Revoke
                            </button>
                          )
                        ) : (
                          <span className="text-xs text-slate-400">
                            Revoked{' '}
                            {key.revokedAt ? new Date(key.revokedAt).toLocaleDateString() : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
