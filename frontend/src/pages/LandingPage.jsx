import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Activity,
  KeyRound,
  Layers,
  Zap,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import ApiCard from '../components/ApiCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiCatalogService } from '../services/smartplaceService';

export default function LandingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [featuredApis, setFeaturedApis] = useState([]);
  const [totalApisCount, setTotalApisCount] = useState(16);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  useEffect(() => {
    let active = true;
    apiCatalogService
      .list({ featured: 'true', limit: 4 })
      .then((data) => {
        if (!active) return;
        setFeaturedApis(data.featuredApis?.length ? data.featuredApis : data.apis || []);
        if (data.pagination?.total) {
          setTotalApisCount(Math.max(data.pagination.total, 16));
        }
      })
      .catch(() => {
        // Gracefully show fallback empty state if backend is offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/marketplace?search=${encodeURIComponent(query)}` : '/marketplace');
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.28),_transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              Centralized API Discovery, Gateway Security &amp; Smart Recommendations
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover. Connect. Build with APIs.
            </h1>

            <p className="mt-6 text-base leading-relaxed text-blue-100/90 sm:text-lg">
              SmartPlace brings API discovery, interactive documentation, hashed API key management,
              personalized recommendations, and real-time gateway analytics into one cohesive developer
              workspace.
            </p>

            {/* Quick Search + CTAs */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white/10 p-2 backdrop-blur-md sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search weather, AI, payments, auth, maps..."
                  className="w-full rounded-xl bg-white px-10 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
              >
                <Search className="h-4 w-4" />
                Search APIs
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-950 shadow-sm transition-colors hover:bg-blue-50"
              >
                <Compass className="h-4 w-4 text-blue-700" />
                Explore Marketplace
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-400/40 bg-blue-900/40 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800/60"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Platform Statistics */}
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Demonstration APIs', value: `${totalApisCount}+` },
              { label: 'API Categories', value: '10' },
              { label: 'Key Security', value: 'SHA-256' },
              { label: 'Gateway Rate Limit', value: '60 req/m' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center backdrop-blur-sm"
              >
                <p className="text-2xl font-extrabold text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-blue-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured APIs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Curated Catalog
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Featured Marketplace APIs
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore top-rated demonstration APIs ready for instant key provisioning and gateway testing.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            View all APIs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured APIs..." />
        ) : featuredApis.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredApis.slice(0, 4).map((api) => (
              <ApiCard key={api._id} api={api} badgeText="Featured" />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Start the backend server and MongoDB to view the live featured API catalog.
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Developer Workflow
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              How SmartPlace Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Go from discovering an API to testing authenticated gateway requests in under two minutes.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Discover & Compare APIs',
                desc: 'Browse 10 categories with instant keyword search, ratings, documentation, and request/response previews.',
                icon: Compass,
              },
              {
                step: '02',
                title: 'Generate Hashed API Keys',
                desc: 'Provision scoped API keys with one click. Keys are displayed once and stored using SHA-256 hashing.',
                icon: KeyRound,
              },
              {
                step: '03',
                title: 'Call Gateway & Track Usage',
                desc: 'Send requests through the rate-limited SmartPlace Gateway and monitor request success in your dashboard.',
                icon: Activity,
              },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div
                key={step}
                className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-7 transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-black text-blue-200">{step}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Platform Capabilities
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Everything Required for Modern API Management
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Weighted Smart Recommendations',
              desc: 'Transparent scoring engine weighing Category Match (40%), Popularity (25%), Rating (20%), and User Activity (15%) with clear explanations.',
            },
            {
              icon: ShieldCheck,
              title: 'Secure API Gateway Layer',
              desc: 'Validates x-api-key headers, rejects invalid or revoked keys, enforces per-minute rate limits, and logs every call.',
            },
            {
              icon: KeyRound,
              title: 'One-Time Key Reveal & Revocation',
              desc: 'Keys are generated securely, displayed once upon creation, masked afterward, and can be revoked instantaneously.',
            },
            {
              icon: Activity,
              title: 'Usage Telemetry & Analytics',
              desc: 'Track total requests, success vs. failure counts, active keys, and 7-day request volume trends from your dashboard.',
            },
            {
              icon: Layers,
              title: 'Unified Interactive Docs',
              desc: 'Inspect endpoints, HTTP methods, query parameters, sample cURL snippets, and live demo responses in one place.',
            },
            {
              icon: Zap,
              title: 'JWT & Role-Protected Workspace',
              desc: 'Bcrypt password hashing, JWT session tokens, Helmet headers, CORS controls, and clean MVC separation.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why SmartPlace / About Section */}
      <section id="about" className="bg-blue-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Why SmartPlace
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Built for clarity, speed, and developer trust.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-blue-100/85 sm:text-base">
              Developers often waste hours jumping across fragmented portals, managing scattered API
              credentials, and guessing which services fit their stack. SmartPlace unifies discovery,
              key governance, and transparent recommendations in a clean SaaS workflow.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-blue-100">
              {[
                'Zero plaintext API keys stored in the database',
                'Clear separation between demonstration sandbox APIs and production architecture',
                'Modular recommendation service ready for future ML upgrades',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-blue-800 bg-slate-900/80 p-6 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              Example Gateway Request
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-blue-100">
{`curl -X GET \\
  "http://localhost:5000/api/gateway/v1/weather-pulse-forecast?city=Bengaluru" \\
  -H "x-api-key: sp_live_••••••••••••9f3c"

# Response (200 OK)
{
  "gateway": "SmartPlace API Gateway (Demo Sandbox)",
  "apiName": "WeatherPulse Forecast API",
  "data": {
    "city": "Bengaluru",
    "temperature": 24.6,
    "condition": "Partly Cloudy",
    "aqi": 48
  }
}`}
            </pre>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
