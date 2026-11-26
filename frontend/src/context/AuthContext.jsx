import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/smartplaceService';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('smartplace_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('smartplace_token'));
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem('smartplace_token')));
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem('smartplace_token', nextToken);
    localStorage.setItem('smartplace_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('smartplace_token');
    localStorage.removeItem('smartplace_user');
    setToken(null);
    setUser(null);
    showToast('Signed out of SmartPlace.');
  }, [showToast]);

  const refreshAuth = useCallback(async () => {
    const storedToken = localStorage.getItem('smartplace_token');
    if (!storedToken) {
      setInitializing(false);
      return;
    }
    try {
      const res = await authService.getMe();
      setUser(res.user);
      localStorage.setItem('smartplace_user', JSON.stringify(res.user));
    } catch {
      localStorage.removeItem('smartplace_token');
      localStorage.removeItem('smartplace_user');
      setToken(null);
      setUser(null);
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('smartplace_token');
      localStorage.removeItem('smartplace_user');
      setToken(null);
      setUser(null);
      showToast('Your session expired. Please log in again.', 'error');
    };

    window.addEventListener('smartplace:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('smartplace:unauthorized', handleUnauthorized);
  }, [showToast]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    persistAuth(res.token, res.user);
    showToast(`Welcome back, ${res.user.fullName}!`);
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    persistAuth(res.token, res.user);
    showToast('Account created! Welcome to SmartPlace.');
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        initializing,
        login,
        register,
        logout,
        refreshAuth,
        showToast,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
              toast.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-blue-200 bg-white text-slate-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            )}
            <p className="text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 rounded-md p-0.5 text-slate-400 hover:text-slate-700"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
