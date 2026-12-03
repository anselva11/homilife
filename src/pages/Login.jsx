import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { PageTransition } from '../components/common/MotionPrimitives';

export function Login() {
  const { signIn, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Forgot password toggle
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await signIn({ email: email.trim(), password });
      const role = data?.user?.user_metadata?.role;
      if (from && from !== '/login' && from !== '/register') {
        navigate(from, { replace: true });
      } else if (role === 'owner') {
        navigate('/owner-dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setResetSent(true);
    } catch (err) {
      setError(err.message || 'Unable to send password reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageTransition>
      <div className="flex min-h-[82vh] items-center justify-center bg-brand-soft px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-card-hover">
          <div className="text-center">
            <BrandLogo variant="light" linkTo="/" className="justify-center" />
            <h1 className="mt-5 text-2xl font-extrabold text-navy">
              {forgotMode ? 'Reset Your Password' : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-text">
              {forgotMode
                ? 'Enter your email address and we will send a secure reset link.'
                : 'Sign in to manage bookings, wishlists, or your listed properties.'}
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {resetSent && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Password reset email sent to <strong>{email}</strong>. Please check your inbox.
              </span>
            </div>
          )}

          {!forgotMode ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-text">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setError('');
                    }}
                    className="text-xs font-semibold text-brand-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Login
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                  Account Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 text-sm font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Password Reset Link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setResetSent(false);
                  setError('');
                }}
                className="w-full text-center text-xs font-semibold text-slate-text hover:text-navy"
              >
                Back to Login
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-text">
            New to HOMILIFE?{' '}
            <Link to="/register" className="font-bold text-brand-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
