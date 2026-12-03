import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Building2,
  Loader2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { PageTransition } from '../components/common/MotionPrimitives';

export function Register() {
  const { signUp } = useAuth();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'customer';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(initialRole);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const data = await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
      });

      if (data?.session) {
        setSuccessMsg('Account created and signed in! Redirecting...');
      } else {
        setSuccessMsg(
          'Registration successful! Please check your email inbox to verify your account before logging in.'
        );
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageTransition>
      <div className="flex min-h-[84vh] items-center justify-center bg-brand-soft px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-card-hover">
          <div className="text-center">
            <BrandLogo variant="light" linkTo="/" className="justify-center" />
            <h1 className="mt-5 text-2xl font-extrabold text-navy">Create Your HOMILIFE Account</h1>
            <p className="mt-1.5 text-sm text-slate-text">
              Join as a guest to book verified stays, or as a property owner to list your space.
            </p>
          </div>

          {/* Account Role Selector */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                role === 'customer'
                  ? 'border-brand-primary bg-brand-soft text-brand-primary ring-2 ring-brand-light/30'
                  : 'border-slate-200 bg-white text-navy hover:bg-surface-gray'
              }`}
            >
              <User className="h-5 w-5" />
              <span className="mt-1.5 text-sm font-bold">Customer</span>
              <span className="text-[11px] text-slate-text">Book &amp; compare stays</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('owner')}
              className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                role === 'owner'
                  ? 'border-brand-primary bg-brand-soft text-brand-primary ring-2 ring-brand-light/30'
                  : 'border-slate-200 bg-white text-navy hover:bg-surface-gray'
              }`}
            >
              <Building2 className="h-5 w-5" />
              <span className="mt-1.5 text-sm font-bold">Property Owner</span>
              <span className="text-[11px] text-slate-text">List &amp; manage rooms</span>
            </button>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {successMsg ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-2 text-base font-bold text-emerald-900">Registration Complete</h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">{successMsg}</p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-bold text-white"
              >
                Proceed to Login
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Budi Santoso"
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812 3456 7890"
                      className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-10 pr-4 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                  </div>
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
                    Creating Account...
                  </>
                ) : (
                  <>
                    Sign Up as {role === 'owner' ? 'Property Owner' : 'Customer'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-text">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-primary hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
