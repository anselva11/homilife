import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  ChevronDown,
  User,
  LayoutDashboard,
  Building2,
  ShieldCheck,
  LogOut,
  PlusCircle,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const PRIMARY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore', to: '/explore' },
  { label: 'Hotels', to: '/explore?category=hotel' },
  { label: 'Kost', to: '/explore?category=kost' },
  { label: 'Houses', to: '/explore?category=house' },
  { label: 'Villas', to: '/explore?category=villa' },
];

export function Navbar() {
  const { isAuthenticated, profile, role, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isLinkActive = (to) => {
    if (to === '/') return location.pathname === '/';
    const [path, query] = to.split('?');
    if (!query) {
      return location.pathname === path && !location.search.includes('category=');
    }
    return location.pathname === path && location.search.includes(query);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const dashboardPath =
    role === 'admin'
      ? '/admin'
      : role === 'owner'
        ? '/owner-dashboard'
        : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <BrandLogo variant="light" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {PRIMARY_LINKS.map((item) => {
              const active = isLinkActive(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-soft text-brand-primary font-semibold'
                      : 'text-navy/80 hover:bg-surface-gray hover:text-navy'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/list-property"
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-primary/25 bg-brand-soft px-3.5 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary hover:bg-brand-tint"
          >
            <PlusCircle className="h-4 w-4" />
            List Your Property
          </Link>

          {!isAuthenticated ? (
            <>
              <NavLink
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-navy transition hover:bg-surface-gray"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
              >
                Sign Up
              </NavLink>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-sm font-semibold text-navy shadow-sm transition hover:border-brand-light"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-primary text-xs font-bold text-white">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                </span>
                <span className="max-w-[120px] truncate">
                  {profile?.full_name || 'My Account'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-text transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-card-hover"
                  >
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-navy">
                        {profile?.full_name || 'HOMILIFE Member'}
                      </p>
                      <p className="truncate text-xs text-slate-text">{profile?.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand-primary">
                        {role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to={dashboardPath}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy transition hover:bg-brand-soft hover:text-brand-primary"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {role === 'admin'
                          ? 'Admin Dashboard'
                          : role === 'owner'
                            ? 'Owner Dashboard'
                            : 'Customer Dashboard'}
                      </Link>

                      {role === 'owner' && (
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy transition hover:bg-brand-soft hover:text-brand-primary"
                        >
                          <User className="h-4 w-4" />
                          My Guest Bookings
                        </Link>
                      )}

                      <Link
                        to="/list-property"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy transition hover:bg-brand-soft hover:text-brand-primary"
                      >
                        <Building2 className="h-4 w-4" />
                        Register Property
                      </Link>

                      {role === 'admin' && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy transition hover:bg-brand-soft hover:text-brand-primary"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Moderation Queue
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-navy transition hover:bg-surface-gray lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {PRIMARY_LINKS.map((item) => {
                const active = isLinkActive(item.to);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? 'bg-brand-soft text-brand-primary'
                        : 'text-navy hover:bg-surface-gray'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                to="/list-property"
                className="mt-2 flex items-center gap-2 rounded-xl border border-brand-primary/30 bg-brand-soft px-3.5 py-2.5 text-sm font-semibold text-brand-primary"
              >
                <PlusCircle className="h-4 w-4" />
                List Your Property
              </Link>

              <div className="mt-3 border-t border-slate-100 pt-3">
                {!isAuthenticated ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      className="rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-navy"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-xl bg-brand-primary py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Sign Up
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Link
                      to={dashboardPath}
                      className="flex items-center gap-2 rounded-xl bg-surface-gray px-3.5 py-2.5 text-sm font-semibold text-navy"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand-primary" />
                      My Dashboard ({role})
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
