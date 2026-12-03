import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  CalendarCheck,
  Heart,
  Clock,
  Star,
  Settings,
  Loader2,
  Upload,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchCustomerBookings,
  fetchCustomerReviews,
  fetchFavorites,
  toggleFavorite,
  updateBookingStatus,
} from '../services/bookingsService';
import { fetchPropertiesByIds } from '../services/propertiesService';
import { uploadUserAvatar } from '../services/storageService';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { formatDate, formatIDR, getPrimaryPropertyImage } from '../utils/formatters';
import { StatusBadge } from '../components/common/StatusBadge';
import { PropertyCard } from '../components/property/PropertyCard';
import { SafeImage } from '../components/common/SafeImage';
import { PageTransition } from '../components/common/MotionPrimitives';

const TABS = [
  { id: 'bookings', label: 'My Bookings', icon: CalendarCheck },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'recent', label: 'Recently Viewed', icon: Clock },
  { id: 'reviews', label: 'My Reviews', icon: Star },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function CustomerDashboard() {
  const { user, profile, updateProfile, updatePassword } = useAuth();
  const { recentIds } = useRecentlyViewed();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile edit
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // Password change
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile]);

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [bookingsData, favsData, reviewsData, recentData] = await Promise.all([
        fetchCustomerBookings(user.id),
        fetchFavorites(user.id),
        fetchCustomerReviews(user.id),
        recentIds.length ? fetchPropertiesByIds(recentIds) : Promise.resolve([]),
      ]);
      setBookings(bookingsData);
      setFavorites(favsData);
      setReviews(reviewsData);
      setRecentlyViewed(recentData);
    } catch (err) {
      console.error('Failed loading customer dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, recentIds]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCancelBooking = async (bookingId) => {
    try {
      await updateBookingStatus(bookingId, { booking_status: 'cancelled' });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, booking_status: 'cancelled' } : b))
      );
    } catch (err) {
      console.error('Cancel booking error:', err);
    }
  };

  const handleRemoveFavorite = async (propertyId) => {
    if (!user?.id) return;
    try {
      await toggleFavorite(user.id, propertyId, true);
      setFavorites((prev) => prev.filter((f) => f.property_id !== propertyId));
    } catch (err) {
      console.error('Remove wishlist error:', err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err.message || 'Unable to update profile.');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    setAvatarBusy(true);
    setProfileMsg('');
    try {
      const url = await uploadUserAvatar(file, user.id);
      await updateProfile({ avatar_url: url });
      setProfileMsg('Profile picture updated!');
    } catch (err) {
      setProfileMsg(err.message || 'Avatar upload failed.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    if (newPassword.length < 8) {
      setPasswordMsg('Password must be at least 8 characters.');
      return;
    }
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setPasswordMsg('Password updated successfully.');
    } catch (err) {
      setPasswordMsg(err.message || 'Password update failed.');
    }
  };

  return (
    <PageTransition>
      <div className="bg-brand-soft py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary text-xl font-extrabold text-white">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || 'G'}
                </div>
              )}
              <div>
                <h1 className="text-xl font-extrabold text-navy sm:text-2xl">
                  Welcome, {profile?.full_name || 'Guest'}
                </h1>
                <p className="text-xs text-slate-text">{profile?.email}</p>
              </div>
            </div>
            <Link
              to="/explore"
              className="rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-hover"
            >
              Find Your Next Stay
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3">
              <div className="space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        active
                          ? 'bg-brand-primary text-white shadow-sm'
                          : 'text-navy hover:bg-brand-soft'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Panel */}
            <div className="lg:col-span-9">
              {loading ? (
                <div className="flex h-64 items-center justify-center rounded-2xl bg-white shadow-card">
                  <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
                </div>
              ) : (
                <>
                  {/* MY BOOKINGS */}
                  {activeTab === 'bookings' && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-extrabold text-navy">My Bookings</h2>
                      {bookings.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                          <p className="text-sm text-slate-text">
                            You have not made any accommodation bookings yet.
                          </p>
                          <Link
                            to="/explore"
                            className="mt-4 inline-block rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-bold text-white"
                          >
                            Browse Stays
                          </Link>
                        </div>
                      ) : (
                        bookings.map((booking) => (
                          <div
                            key={booking.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
                                <SafeImage
                                  src={getPrimaryPropertyImage(booking.property)}
                                  alt={booking.property?.property_name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <StatusBadge status={booking.booking_status} />
                                  <StatusBadge status={booking.payment_status} />
                                </div>
                                <Link
                                  to={`/properties/${booking.property_id}`}
                                  className="mt-1.5 block text-base font-bold text-navy hover:text-brand-primary"
                                >
                                  {booking.property?.property_name || 'Accommodation'}
                                </Link>
                                <p className="text-xs text-slate-text">
                                  {formatDate(booking.check_in)} &rarr;{' '}
                                  {formatDate(booking.check_out)} &bull; {booking.guest_count}{' '}
                                  guest(s)
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <span className="text-lg font-extrabold text-brand-primary">
                                {formatIDR(booking.total_price)}
                              </span>
                              {booking.booking_status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelBooking(booking.id)}
                                  className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                >
                                  Cancel Request
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* WISHLIST */}
                  {activeTab === 'wishlist' && (
                    <div>
                      <h2 className="mb-4 text-xl font-extrabold text-navy">Saved Wishlist</h2>
                      {favorites.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                          No saved properties in your wishlist yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                          {favorites
                            .filter((f) => f.property)
                            .map((fav) => (
                              <PropertyCard
                                key={fav.id}
                                property={fav.property}
                                isFavorited
                                onToggleFavorite={handleRemoveFavorite}
                              />
                            ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* RECENTLY VIEWED */}
                  {activeTab === 'recent' && (
                    <div>
                      <h2 className="mb-4 text-xl font-extrabold text-navy">Recently Viewed</h2>
                      {recentlyViewed.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                          Properties you view will appear here for easy comparison.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                          {recentlyViewed.map((prop) => (
                            <PropertyCard key={prop.id} property={prop} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* REVIEWS */}
                  {activeTab === 'reviews' && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-extrabold text-navy">My Reviews</h2>
                      {reviews.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                          You have not posted any property reviews yet.
                        </div>
                      ) : (
                        reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                          >
                            <div className="flex items-center justify-between">
                              <Link
                                to={`/properties/${rev.property_id}`}
                                className="text-base font-bold text-navy hover:text-brand-primary"
                              >
                                {rev.property?.property_name || 'Property'}
                              </Link>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-navy">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {rev.rating}/5
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-text">{rev.comment}</p>
                            <span className="mt-2 block text-[11px] text-slate-400">
                              {formatDate(rev.created_at)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* PROFILE */}
                  {activeTab === 'profile' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                      <h2 className="text-xl font-extrabold text-navy">Profile Information</h2>
                      <div className="mt-5 flex items-center gap-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-brand-primary/30 bg-brand-soft px-4 py-2 text-xs font-bold text-brand-primary hover:bg-brand-tint">
                          <Upload className="h-4 w-4" />
                          {avatarBusy ? 'Uploading...' : 'Upload Profile Photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <form onSubmit={handleSaveProfile} className="mt-6 space-y-4 max-w-lg">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
                          />
                        </div>
                        {profileMsg && (
                          <p className="text-xs font-semibold text-brand-primary">{profileMsg}</p>
                        )}
                        <button
                          type="submit"
                          className="rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
                        >
                          Save Profile
                        </button>
                      </form>
                    </div>
                  )}

                  {/* ACCOUNT SETTINGS */}
                  {activeTab === 'settings' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                      <h2 className="text-xl font-extrabold text-navy">Account Settings</h2>
                      <p className="mt-1 text-sm text-slate-text">
                        Update your password to keep your HOMILIFE account secure.
                      </p>
                      <form onSubmit={handlePasswordChange} className="mt-5 max-w-md space-y-4">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                            New Password
                          </label>
                          <input
                            type="password"
                            minLength={8}
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
                          />
                        </div>
                        {passwordMsg && (
                          <p className="text-xs font-semibold text-brand-primary">{passwordMsg}</p>
                        )}
                        <button
                          type="submit"
                          className="rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
                        >
                          Update Password
                        </button>
                      </form>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
