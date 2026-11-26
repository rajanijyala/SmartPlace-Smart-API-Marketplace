import { Link } from 'react-router-dom';
import { Layers, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-white">SmartPlace</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Centralized Smart API Marketplace for discovering, comparing, securing, and monitoring
              APIs with weighted recommendations and a unified API gateway.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-blue-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sample APIs run against SmartPlace&apos;s simulated demo gateway
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/marketplace" className="hover:text-white">
                  Explore Marketplace
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="hover:text-white">
                  Smart Recommendations
                </Link>
              </li>
              <li>
                <Link to="/saved-apis" className="hover:text-white">
                  Saved APIs
                </Link>
              </li>
              <li>
                <Link to="/keys" className="hover:text-white">
                  API Key Management
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Analytics Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/register" className="hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Developer Login
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="hover:text-white">
                  Preferences
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Smart API Marketplace (SmartPlace). First-Half MVP.</p>
          <p>Built with React, Express, MongoDB &amp; JWT Security.</p>
        </div>
      </div>
    </footer>
  );
}
