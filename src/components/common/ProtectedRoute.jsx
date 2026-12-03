import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role, loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-brand-soft">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
          <p className="text-sm font-medium text-slate-text">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (profile?.is_suspended) {
    return (
      <div className="mx-auto my-16 max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <h2 className="text-xl font-bold text-rose-800">Account Suspended</h2>
        <p className="mt-2 text-sm text-rose-700">
          Your HOMILIFE account has been suspended by an administrator. Please reach out to support for assistance.
        </p>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect safely to user's appropriate home/dashboard
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'owner') return <Navigate to="/owner-dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
