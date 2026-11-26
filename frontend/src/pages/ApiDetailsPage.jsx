import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  TrendingUp,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  Bookmark,
  Play,
  Building2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ApiCard from '../components/ApiCard';
import { useAuth } from '../context/AuthContext';
import {
  apiCatalogService,
  apiKeyService,
  gatewayTestService,
  recommendationService,
  userService,
} from '../services/smartplaceService';

export default function ApiDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, showToast, refreshAuth } = useAuth();

  const [api, setApi] = useState(null);
  const [similarApis, setSimilarApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Key generation state
  const [generating, setGenerating] = useState(false);
  const [generatedRawKey, setGeneratedRawKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  // Live gateway sandbox test state
  const [testApiKey, setTestApiKey] = useState('');
  const [testBody, setTestBody] = useState('{\n  "sample": true\n}');
  const [testingGateway, setTestingGateway] = useState(false);
  const [gatewayResult, setGatewayResult] = useState(null);

  const isSaved = Boolean(
    user?.savedApis?.some((savedItem) => String(savedItem?._id || savedItem) === String(api?._id))
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setGeneratedRawKey('');
    setGatewayResult(null);

    apiCatalogService
      .getById(id)
      .then(async (data) => {
        if (!active) return;
        setApi(data.api);
        if (data.api?.httpMethod === 'POST' || data.api?.httpMethod === 'PUT') {
          setTestBody('{\n  "sample": true,\n  "source": "SmartPlace Console"\n}');
        }
        try {
          const sim = await recommendationService.getSimilar(data.api._id);
          if (active) setSimilarApis(sim.similar || []);
        } catch {
          // Non-critical
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load API details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleGetApiAccess = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to generate an API key.', 'error');
      navigate('/login');
      return;
    }

    setGenerating(true);
    try {
      const res = await apiKeyService.generate({
        apiId: api._id,
        name: `${api.name} Key`,
      });
      setGeneratedRawKey(res.rawKey);
      setTestApiKey(res.rawKey);
      showToast('API key generated! Copy and store it securely — shown only once.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate API key.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await userService.toggleSavedApi(api._id);
      await refreshAuth();
      showToast(res.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update bookmark.', 'error');
    }
  };

  const handleCopy = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      showToast('Clipboard access blocked. Please copy manually.', 'error');
    }
  };

  const handleTestGateway = async (e) => {
    e.preventDefault();
    if (!testApiKey.trim()) {
      showToast('Enter an API key first to test the gateway.', 'error');
      return;
    }

    let parsedBody;
    if (api.httpMethod === 'POST' || api.httpMethod === 'PUT') {
      try {
        parsedBody = testBody.trim() ? JSON.parse(testBody) : {};
      } catch {
        showToast('Request body must be valid JSON.', 'error');
        return;
      }
    }

    setTestingGateway(true);
    try {
      const result = await gatewayTestService.callEndpoint({
        endpoint: api.exampleEndpoint,
        method: api.httpMethod || 'GET',
        apiKey: testApiKey.trim(),
        body: parsedBody,
      });
      setGatewayResult(result);
    } catch (err) {
      setGatewayResult({
        status: 500,
        data: { message: err.message },
      });
    } finally {
      setTestingGateway(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/marketplace"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading API documentation..." />
        ) : error || !api ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-800">
            {error || 'API not found.'}
          </div>
        ) : (
          <>
            {/* Top Overview Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div className="max-w-3xl">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">
                      {api.category}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {api.version}
                    </span>
                    {api.isSampleDemo && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        Demonstration Sandbox API
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{api.name}</h1>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      {api.provider}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {Number(api.rating).toFixed(1)} ({api.ratingCount} ratings)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      {(api.popularity || 0).toLocaleString()} popularity hits
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {api.description}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                  <button
                    type="button"
                    onClick={handleGetApiAccess}
                    disabled={generating}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {generating ? 'Generating Key...' : 'Get API Access'}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors ${
                      isSaved
                        ? 'border-blue-300 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-blue-700' : ''}`} />
                    {isSaved ? 'Saved' : 'Save API'}
                  </button>
                </div>
              </div>

              {/* One-Time Key Reveal Banner */}
              {generatedRawKey && (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                        <AlertTriangle className="h-4 w-4 text-emerald-700" />
                        Copy your new API key now — it will never be shown in full again
                      </p>
                      <code className="mt-2 block break-all rounded-lg bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-900 border border-emerald-200">
                        {generatedRawKey}
                      </code>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(generatedRawKey, setCopiedKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        {copiedKey ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copiedKey ? 'Copied' : 'Copy Key'}
                      </button>
                      <Link
                        to="/keys"
                        className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        Manage Keys
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Documentation & Interactive Testing Grid */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
              {/* Left 2 Columns: Features & Docs */}
              <div className="space-y-6 lg:col-span-2">
                {/* Features */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900">Key Features</h2>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(api.features || []).map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Endpoint & Documentation */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900">Documentation &amp; Endpoint</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {api.documentation?.summary || api.shortDescription}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <span className="rounded-lg bg-blue-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {api.httpMethod}
                    </span>
                    <code className="break-all font-mono text-xs text-slate-800 sm:text-sm">
                      {api.exampleEndpoint}
                    </code>
                  </div>

                  {/* Query Params Table */}
                  {api.documentation?.queryParams?.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-bold text-slate-800">Query Parameters</h3>
                      <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                          <thead className="bg-slate-50 text-slate-600">
                            <tr>
                              <th className="px-4 py-2.5 font-semibold">Parameter</th>
                              <th className="px-4 py-2.5 font-semibold">Type</th>
                              <th className="px-4 py-2.5 font-semibold">Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {api.documentation.queryParams.map((param) => (
                              <tr key={param.name}>
                                <td className="px-4 py-2.5 font-mono font-semibold text-blue-800">
                                  {param.name}
                                </td>
                                <td className="px-4 py-2.5 text-slate-500">{param.type}</td>
                                <td className="px-4 py-2.5 text-slate-700">{param.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Request Example */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-800">Request Example</h3>
                      <button
                        type="button"
                        onClick={() => handleCopy(api.requestExample, setCopiedCurl)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        {copiedCurl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedCurl ? 'Copied' : 'Copy cURL'}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-blue-100">
                      {api.requestExample}
                    </pre>
                  </div>

                  {/* Response Example */}
                  <div className="mt-6">
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Sample Response (200 OK)</h3>
                    <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-200">
                      {JSON.stringify(api.responseExample, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Right Column: Auth & Live Gateway Tester */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <ShieldCheck className="h-5 w-5 text-blue-700" />
                    Authentication &amp; Limits
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{api.authRequirements}</p>
                  <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-500">Auth Header</span>
                      <code className="font-mono font-semibold">
                        {api.documentation?.authHeader || 'x-api-key'}
                      </code>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-500">Rate Limit</span>
                      <span className="font-semibold">
                        {api.documentation?.rateLimitPerMinute || 60} requests / min
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Gateway Tester */}
                <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900">Test via SmartPlace Gateway</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Generate an API key above and test an authenticated request directly against the
                    backend gateway. Calls update your dashboard analytics in real time.
                  </p>

                  <form onSubmit={handleTestGateway} className="mt-4 space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Your API Key (x-api-key)
                      </label>
                      <input
                        type="text"
                        value={testApiKey}
                        onChange={(e) => setTestApiKey(e.target.value)}
                        placeholder="Paste sp_live_... key here"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    {(api.httpMethod === 'POST' || api.httpMethod === 'PUT') && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                          JSON Request Body
                        </label>
                        <textarea
                          rows={4}
                          value={testBody}
                          onChange={(e) => setTestBody(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={testingGateway}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {testingGateway ? 'Sending Request...' : `Send ${api.httpMethod} Request`}
                    </button>
                  </form>

                  {gatewayResult && (
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">Gateway Response</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            gatewayResult.status >= 200 && gatewayResult.status < 300
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          HTTP {gatewayResult.status}
                        </span>
                      </div>
                      <pre className="max-h-64 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] text-blue-100">
                        {JSON.stringify(gatewayResult.data, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Similar APIs */}
            {similarApis.length > 0 && (
              <section className="mt-12">
                <h2 className="mb-5 text-xl font-extrabold text-slate-900">Similar APIs</h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {similarApis.map((entry) => (
                    <ApiCard
                      key={entry.api._id}
                      api={entry.api}
                      reasonText={entry.reasons?.[0]}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
