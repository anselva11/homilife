import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  CalendarCheck,
  MessageSquare,
  TrendingUp,
  Settings,
  Edit3,
  Trash2,
  Loader2,
  Check,
  X,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteProperty,
  fetchOwnerProperties,
  updateProperty,
} from '../services/propertiesService';
import {
  fetchOwnerBookings,
  fetchOwnerInquiries,
  replyToInquiry,
  updateBookingStatus,
} from '../services/bookingsService';
import {
  formatDate,
  formatIDR,
  formatRentalPeriod,
  getAverageRating,
  getPrimaryPropertyImage,
} from '../utils/formatters';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { PropertyForm } from '../components/forms/PropertyForm';
import { PageTransition } from '../components/common/MotionPrimitives';

const OWNER_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'properties', label: 'My Properties', icon: Building2 },
  { id: 'add', label: 'Add New Property', icon: PlusCircle },
  { id: 'bookings', label: 'Booking Requests', icon: CalendarCheck },
  { id: 'inquiries', label: 'Guest Inquiries', icon: MessageSquare },
  { id: 'performance', label: 'Listing Performance', icon: TrendingUp },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function OwnerDashboard() {
  const { user, profile, updateProfile, updatePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingProperty, setEditingProperty] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});

  // Settings state
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile]);

  const loadOwnerData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [propsData, bookingsData, inquiriesData] = await Promise.all([
        fetchOwnerProperties(user.id),
        fetchOwnerBookings(user.id),
        fetchOwnerInquiries(user.id),
      ]);
      setProperties(propsData);
      setBookings(bookingsData);
      setInquiries(inquiriesData);
    } catch (err) {
      console.error('Owner dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  const handleDeleteProperty = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property listing?')) return;
    try {
      await deleteProperty(propertyId);
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    } catch (err) {
      console.error('Delete property failed:', err);
    }
  };

  const handleToggleAvailability = async (prop) => {
    const next = prop.availability_status === 'available' ? 'unavailable' : 'available';
    try {
      await updateProperty(prop.id, { availability_status: next });
      setProperties((prev) =>
        prev.map((p) => (p.id === prop.id ? { ...p, availability_status: next } : p))
      );
    } catch (err) {
      console.error('Availability update failed:', err);
    }
  };

  const handleBookingDecision = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, { booking_status: status });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, booking_status: status } : b))
      );
    } catch (err) {
      console.error('Booking update failed:', err);
    }
  };

  const handleSendReply = async (inquiryId) => {
    const text = (replyDrafts[inquiryId] || '').trim();
    if (!text) return;
    try {
      const updated = await replyToInquiry(inquiryId, text);
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === inquiryId ? { ...inq, ...updated } : inq))
      );
    } catch (err) {
      console.error('Inquiry reply failed:', err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsMsg('');
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      if (newPassword.length >= 8) {
        await updatePassword(newPassword);
        setNewPassword('');
      }
      setSettingsMsg('Account settings saved.');
    } catch (err) {
      setSettingsMsg(err.message || 'Failed to update settings.');
    }
  };

  const approvedCount = properties.filter((p) => p.approval_status === 'APPROVED').length;
  const pendingCount = properties.filter((p) => p.approval_status === 'PENDING REVIEW').length;
  const pendingBookingsCount = bookings.filter((b) => b.booking_status === 'pending').length;

  return (
    <PageTransition>
      <div className="bg-brand-soft py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                Property Partner Portal
              </span>
              <h1 className="mt-1 text-2xl font-extrabold text-navy">
                {profile?.full_name || 'Owner'}&apos;s Dashboard
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingProperty(null);
                setActiveTab('add');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover"
            >
              <PlusCircle className="h-4 w-4" />
              Add New Property
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Sidebar */}
            <aside className="lg:col-span-3">
              <div className="space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
                {OWNER_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setEditingProperty(null);
                        setActiveTab(tab.id);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        active
                          ? 'bg-brand-primary text-white'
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

            {/* Content */}
            <div className="lg:col-span-9">
              {loading ? (
                <div className="flex h-64 items-center justify-center rounded-2xl bg-white shadow-card">
                  <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
                </div>
              ) : editingProperty ? (
                <div>
                  <h2 className="mb-4 text-xl font-extrabold text-navy">
                    Edit Property: {editingProperty.property_name}
                  </h2>
                  <PropertyForm
                    initialProperty={editingProperty}
                    onCancel={() => setEditingProperty(null)}
                    onSuccess={() => {
                      setEditingProperty(null);
                      loadOwnerData();
                      setActiveTab('properties');
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* OVERVIEW */}
                  {activeTab === 'overview' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <MetricCard label="Total Listings" value={properties.length} />
                        <MetricCard label="Approved Live" value={approvedCount} />
                        <MetricCard label="Pending Review" value={pendingCount} />
                        <MetricCard label="Pending Bookings" value={pendingBookingsCount} />
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                        <h2 className="text-lg font-extrabold text-navy">Recent Booking Requests</h2>
                        {bookings.length === 0 ? (
                          <p className="mt-3 text-sm text-slate-text">No booking requests yet.</p>
                        ) : (
                          <div className="mt-4 space-y-3">
                            {bookings.slice(0, 4).map((b) => (
                              <div
                                key={b.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-soft/60 p-3.5"
                              >
                                <div>
                                  <p className="text-sm font-bold text-navy">
                                    {b.property?.property_name}
                                  </p>
                                  <p className="text-xs text-slate-text">
                                    Guest: {b.customer?.full_name} &bull; {formatDate(b.check_in)}{' '}
                                    &rarr; {formatDate(b.check_out)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-bold text-brand-primary">
                                    {formatIDR(b.total_price)}
                                  </span>
                                  <StatusBadge status={b.booking_status} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* MY PROPERTIES */}
                  {activeTab === 'properties' && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-extrabold text-navy">
                        My Properties &amp; Status
                      </h2>
                      {properties.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                          <p className="text-sm text-slate-text">
                            You have not registered any properties yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('add')}
                            className="mt-4 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-bold text-white"
                          >
                            Register Your First Property
                          </button>
                        </div>
                      ) : (
                        properties.map((prop) => (
                          <div
                            key={prop.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
                                <SafeImage
                                  src={getPrimaryPropertyImage(prop)}
                                  alt={prop.property_name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <StatusBadge status={prop.approval_status} />
                                  <StatusBadge status={prop.availability_status} />
                                </div>
                                <h3 className="mt-1.5 text-base font-extrabold text-navy">
                                  {prop.property_name}
                                </h3>
                                <p className="text-xs text-slate-text">
                                  {prop.city}, {prop.province} &bull;{' '}
                                  <span className="font-bold text-brand-primary">
                                    {formatIDR(prop.price)} {formatRentalPeriod(prop.rental_period)}
                                  </span>
                                </p>
                                {prop.approval_status === 'REJECTED' && prop.rejection_reason && (
                                  <p className="mt-1 text-xs font-medium text-rose-600">
                                    Admin note: {prop.rejection_reason}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {prop.approval_status === 'APPROVED' && (
                                <Link
                                  to={`/properties/${prop.id}`}
                                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy hover:bg-brand-soft"
                                >
                                  View Live
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleAvailability(prop)}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy hover:bg-brand-soft"
                              >
                                {prop.availability_status === 'available'
                                  ? 'Mark Unavailable'
                                  : 'Mark Available'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProperty(prop)}
                                className="inline-flex items-center gap-1 rounded-xl bg-brand-soft px-3 py-2 text-xs font-bold text-brand-primary hover:bg-brand-tint"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProperty(prop.id)}
                                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* ADD PROPERTY */}
                  {activeTab === 'add' && (
                    <div>
                      <h2 className="mb-4 text-xl font-extrabold text-navy">
                        Register a New Property
                      </h2>
                      <PropertyForm
                        onSuccess={() => {
                          loadOwnerData();
                          setActiveTab('properties');
                        }}
                      />
                    </div>
                  )}

                  {/* BOOKING REQUESTS */}
                  {activeTab === 'bookings' && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-extrabold text-navy">Booking Requests</h2>
                      {bookings.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                          No booking requests received yet.
                        </div>
                      ) : (
                        bookings.map((b) => (
                          <div
                            key={b.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center"
                          >
                            <div>
                              <StatusBadge status={b.booking_status} />
                              <h3 className="mt-1.5 text-base font-bold text-navy">
                                {b.property?.property_name}
                              </h3>
                              <p className="text-xs text-slate-text">
                                Guest: <strong>{b.customer?.full_name}</strong> ({b.customer?.phone || b.customer?.email})
                              </p>
                              <p className="mt-0.5 text-xs text-slate-text">
                                {formatDate(b.check_in)} &rarr; {formatDate(b.check_out)} &bull;{' '}
                                {b.guest_count} guests &bull;{' '}
                                <span className="font-bold text-brand-primary">
                                  {formatIDR(b.total_price)}
                                </span>
                              </p>
                              {b.special_requests && (
                                <p className="mt-1.5 rounded-lg bg-brand-soft px-3 py-1.5 text-xs text-navy">
                                  Note: {b.special_requests}
                                </p>
                              )}
                            </div>

                            {b.booking_status === 'pending' && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleBookingDecision(b.id, 'confirmed')}
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBookingDecision(b.id, 'rejected')}
                                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Decline
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* GUEST INQUIRIES */}
                  {activeTab === 'inquiries' && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-extrabold text-navy">Guest Inquiries</h2>
                      {inquiries.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                          No guest inquiries yet.
                        </div>
                      ) : (
                        inquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-navy">
                                {inq.property?.property_name} — from {inq.customer?.full_name}
                              </span>
                              <StatusBadge status={inq.inquiry_status} />
                            </div>
                            <p className="mt-2 rounded-xl bg-brand-soft p-3 text-sm text-navy">
                              {inq.message}
                            </p>
                            {inq.owner_reply ? (
                              <p className="mt-2 text-xs text-emerald-700">
                                <strong>Your reply:</strong> {inq.owner_reply}
                              </p>
                            ) : (
                              <div className="mt-3 flex gap-2">
                                <input
                                  type="text"
                                  value={replyDrafts[inq.id] || ''}
                                  onChange={(e) =>
                                    setReplyDrafts((prev) => ({
                                      ...prev,
                                      [inq.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Write a reply to the guest..."
                                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy focus:border-brand-primary focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSendReply(inq.id)}
                                  className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white"
                                >
                                  Send Reply
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* LISTING PERFORMANCE */}
                  {activeTab === 'performance' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                      <h2 className="text-xl font-extrabold text-navy">Listing Performance</h2>
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-xs uppercase text-slate-text">
                            <tr>
                              <th className="py-3 pr-4">Property</th>
                              <th className="py-3 pr-4">Status</th>
                              <th className="py-3 pr-4">Bookings</th>
                              <th className="py-3 pr-4">Reviews</th>
                              <th className="py-3">Avg Rating</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {properties.map((prop) => {
                              const propBookings = bookings.filter(
                                (b) => b.property_id === prop.id
                              );
                              const avg = getAverageRating(prop.reviews);
                              return (
                                <tr key={prop.id}>
                                  <td className="py-3 pr-4 font-bold text-navy">
                                    {prop.property_name}
                                  </td>
                                  <td className="py-3 pr-4">
                                    <StatusBadge status={prop.approval_status} />
                                  </td>
                                  <td className="py-3 pr-4">{propBookings.length}</td>
                                  <td className="py-3 pr-4">{prop.reviews?.length || 0}</td>
                                  <td className="py-3">
                                    <span className="inline-flex items-center gap-1 font-bold">
                                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                      {avg || '—'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ACCOUNT SETTINGS */}
                  {activeTab === 'settings' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                      <h2 className="text-xl font-extrabold text-navy">Account Settings</h2>
                      <form onSubmit={handleSaveSettings} className="mt-5 max-w-md space-y-4">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy"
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
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                            New Password (Optional)
                          </label>
                          <input
                            type="password"
                            minLength={8}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Leave blank to keep current password"
                            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy"
                          />
                        </div>
                        {settingsMsg && (
                          <p className="text-xs font-semibold text-brand-primary">{settingsMsg}</p>
                        )}
                        <button
                          type="submit"
                          className="rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
                        >
                          Save Settings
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

function MetricCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-text">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-navy">{value}</p>
    </div>
  );
}
