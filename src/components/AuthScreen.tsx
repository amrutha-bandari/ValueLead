import React, { useState } from 'react';
import { register, login, demoLogin } from '../services/auth';
import type { VLUser } from '../services/auth';

interface AuthScreenProps {
  onAuthenticated: (user: VLUser) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const result = await register(name, email, password);
        if (result.success) {
          onAuthenticated(result.user);
        } else {
          setError(result.error);
        }
      } else {
        const result = await login(email, password);
        if (result.success) {
          onAuthenticated(result.user);
        } else {
          setError(result.error);
        }
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await demoLogin();
      onAuthenticated(user);
    } catch {
      setError('Failed to create demo account.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  };

  return (
    <div className="auth-screen">
      {/* Animated background elements */}
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />
      <div className="auth-bg-orb auth-bg-orb-3" />

      <div className="auth-card">
        {/* Logo & Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <h1 className="gradient-text text-3xl font-bold tracking-tight">ValueLead</h1>
          <p className="mt-1 text-sm text-surface-400">Enterprise Lead Management Platform</p>
        </div>

        {/* Tab Toggle */}
        <div className="mb-6 flex rounded-xl bg-surface-900 p-1 border border-surface-800">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              mode === 'login'
                ? 'bg-brand-600 text-white shadow-lg'
                : 'text-surface-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              mode === 'register'
                ? 'bg-brand-600 text-white shadow-lg'
                : 'text-surface-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-4 rounded-xl p-3"
            style={{ background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.25)' }}
          >
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p className="text-sm font-medium text-rose-300">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs font-semibold text-surface-300">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                className="vl-input"
                placeholder="John Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus={mode === 'register'}
                disabled={loading}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-surface-300">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="vl-input"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus={mode === 'login'}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs font-semibold text-surface-300">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="vl-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="vl-btn vl-btn-primary w-full justify-center py-3 text-sm"
          >
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {mode === 'login' ? (
                    <>
                      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                      <polyline points="10 17 15 12 10 7" />
                      <line x1="15" y1="12" x2="3" y2="12" />
                    </>
                  ) : (
                    <>
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="8.5" cy="7" r="4" />
                      <line x1="20" y1="8" x2="20" y2="14" />
                      <line x1="23" y1="11" x2="17" y2="11" />
                    </>
                  )}
                </svg>
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-surface-700" />
          <span className="text-xs text-surface-500">or</span>
          <div className="h-px flex-1 bg-surface-700" />
        </div>

        {/* Demo Login */}
        <button
          onClick={handleDemoLogin}
          disabled={loading}
          className="vl-btn w-full justify-center py-2.5 text-sm"
          style={{
            background: 'linear-gradient(135deg, rgba(52,211,153,0.1), rgba(34,211,238,0.08))',
            border: '1px solid rgba(52,211,153,0.25)',
            color: '#6ee7b7',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
          <span>Instant Demo Access</span>
        </button>

        {/* Switch mode link */}
        <p className="mt-5 text-center text-xs text-surface-400">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button onClick={switchMode} className="font-semibold text-brand-400 hover:text-brand-300 transition">
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>

        {/* Footer */}
        <div className="mt-6 border-t border-surface-800 pt-4 text-center">
          <p className="text-[10px] text-surface-500">
            Secured with SHA-256 encryption · Data stored locally on your device
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
