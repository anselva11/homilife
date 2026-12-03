import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, ArrowRight, Building2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PropertyForm } from '../components/forms/PropertyForm';
import { PageTransition } from '../components/common/MotionPrimitives';

export function ListProperty() {
  const { isAuthenticated, loading } = useAuth();
  const [submittedProperty, setSubmittedProperty] = useState(null);

  return (
    <PageTransition>
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-brand-soft py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand-primary">
            <Building2 className="h-3.5 w-3.5" />
            Property Partner Registration
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            List Your Property on HOMILIFE
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-text sm:text-base">
            Submit your kost, hotel, house, apartment, villa, or homestay. New submissions start
            with <span className="font-bold text-navy">PENDING REVIEW</span> status and go live
            once verified by a HOMILIFE administrator.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-brand-soft" />
        ) : !isAuthenticated ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card-hover sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-primary">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-navy">
              Sign In or Create an Owner Account First
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-text">
              To protect guests and property partners, every listing is linked to a verified
              HOMILIFE account. Register or log in to access the full property submission form.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/register?role=owner"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover"
              >
                Create Property Owner Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                state={{ from: { pathname: '/list-property' } }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-navy transition hover:bg-brand-soft"
              >
                Login to Existing Account
              </Link>
            </div>
          </div>
        ) : submittedProperty ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center sm:p-12">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h2 className="mt-4 text-2xl font-extrabold text-emerald-950">
              Property Submitted for Review!
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-emerald-800">
              <strong>{submittedProperty.property_name}</strong> has been saved to HOMILIFE with
              status{' '}
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                PENDING REVIEW
              </span>
              . Once approved by an administrator, it will become publicly visible across Explore
              and Homepage recommendations.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/owner-dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-hover"
              >
                Go to Owner Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setSubmittedProperty(null)}
                className="rounded-xl border border-emerald-300 bg-white px-6 py-3 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
              >
                Submit Another Property
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-brand-light/40 bg-brand-soft p-4 text-xs font-medium text-navy">
              <ShieldCheck className="h-5 w-5 shrink-0 text-brand-primary" />
              <span>
                All submitted properties are securely saved in Supabase and reviewed by HOMILIFE
                administrators before publication.
              </span>
            </div>
            <PropertyForm onSuccess={(prop) => setSubmittedProperty(prop)} />
          </div>
        )}
      </section>
    </PageTransition>
  );
}
