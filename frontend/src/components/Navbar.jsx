import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layers, Menu, X, LayoutDashboard, LogOut, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
    } else {
      const target = document.querySelector(hash);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600 text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Smart<span className="text-blue-700">Place</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Smart API Marketplace
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <Link
            to="/"
            className={`transition-colors hover:text-blue-700 ${
              location.pathname === '/' ? 'font-semibold text-blue-700' : ''
            }`}
          >
            Home
          </Link>
          <Link
            to="/marketplace"
            className={`transition-colors hover:text-blue-700 ${
              location.pathname.startsWith('/marketplace') || location.pathname.startsWith('/apis/')
                ? 'font-semibold text-blue-700'
                : ''
            }`}
          >
            Explore APIs
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink('#features')}
            className="cursor-pointer transition-colors hover:text-blue-700"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('#about')}
            className="cursor-pointer transition-colors hover:text-blue-700"
          >
            About
          </button>
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-blue-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-blue-700">
              Home
            </Link>
            <Link
              to="/marketplace"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 hover:text-blue-700"
            >
              Explore APIs
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#features')}
              className="py-1.5 text-left hover:text-blue-700"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className="py-1.5 text-left hover:text-blue-700"
            >
              About
            </button>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <UserCheck className="h-4 w-4 text-blue-600" />
                    Signed in as {user?.fullName}
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-blue-900 px-4 py-2.5 text-center font-semibold text-white"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-center font-medium text-slate-700"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center font-semibold text-slate-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-blue-900 px-4 py-2.5 text-center font-semibold text-white"
                  >
                    Create Free Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
