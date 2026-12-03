import { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Building2,
  CalendarCheck,
  MessageSquareWarning,
  Check,
  X,
  Edit3,
  Trash2,
  Ban,
  CheckCircle2,
  Loader2,
  Star,
} from 'lucide-react';
import {
  adminDeleteReview,
  adminToggleUserSuspension,
  adminUpdatePropertyApproval,
  adminUpdateUserRole,
  fetchAdminOverview,
} from '../services/adminService';
import { deleteProperty } from '../services/propertiesService';
import { formatDate, formatIDR, formatRentalPeriod, getPrimaryPropertyImage } from '../utils/formatters';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { PropertyForm } from '../components/forms/PropertyForm';
import { PageTransition } from '../components/common/MotionPrimitives';

const ADMIN_TABS = [
  { id: 'properties', label: 'Property Moderation', icon: Building2 },
  { id: 'bookings', label: 'Booking Overview', icon: CalendarCheck },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'reviews', label: 'Review Management', icon: MessageSquareWarning },
];

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('properties');
  const [statusFilter, setStatusFilter] = useState('PENDING REVIEW');
  const [data, setData] = useState({
    profiles: [],
    properties: [],
    bookings: [],
    reviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProperty, setEditingProperty] = useState(null);
  const [rejectionNotes, setRejectionNotes] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const overview = await fetchAdminOverview();
      setData(overview);
    } catch (err) {
      setError(err.message || 'Unable to load administrator overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApproval = async (propertyId, status) => {
    try {
      const reason = status === 'REJECTED' ? (rejectionNotes[propertyId] || 'Does not meet listing guidelines') : null;
      await adminUpdatePropertyApproval(propertyId, status, reason);
      setData((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === propertyId
            ? { ...p, approval_status: status, rejection_reason: reason }
            : p
        ),
      }));
    } catch (err) {
      setError(err.message || 'Failed to update approval status.');
    }
  };

  const handleRemoveProperty = async (propertyId) => {
    if (!window.confirm('Permanently delete this property listing?')) return;
    try {
      await deleteProperty(propertyId);
      setData((prev) => ({
        ...prev,
        properties: prev.properties.filter((p) => p.id !== propertyId),
      }));
    } catch (err) {
      setError(err.message || 'Failed to remove property.');
    }
  };

  const handleToggleSuspend = async (profile) => {
    try {
      const updated = await adminToggleUserSuspension(profile.id, !profile.is_suspended);
      setData((prev) => ({
        ...prev,
        profiles: prev.profiles.map((u) => (u.id === profile.id ? updated : u)),
      }));
    } catch (err) {
      setError(err.message || 'Failed to update suspension status.');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const updated = await adminUpdateUserRole(userId, newRole);
      setData((prev) => ({
        ...prev,
        profiles: prev.profiles.map((u) => (u.id === userId ? updated : u)),
      }));
    } catch (err) {
      setError(err.message || 'Failed to update role.');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await adminDeleteReview(reviewId);
      setData((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r.id !== reviewId),
      }));
    } catch (err) {
      setError(err.message || 'Failed to delete review.');
    }
  };

  const totalUsers = data.profiles.length;
  const totalOwners = data.profiles.filter((u) => u.role === 'owner').length;
  const totalProperties = data.properties.length;
  const pendingProperties = data.properties.filter((p) => p.approval_status === 'PENDING REVIEW').length;
  const approvedProperties = data.properties.filter((p) => p.approval_status === 'APPROVED').length;
  const rejectedProperties = data.properties.filter((p) => p.approval_status === 'REJECTED').length;

  const filteredProperties =
    statusFilter === 'ALL'
      ? data.properties
      : data.properties.filter((p) => p.approval_status === statusFilter);

  return (
    <PageTransition>
      <div className="bg-brand-soft py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-navy p-6 text-white shadow-card">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-light">
                  Protected Administration Console
                </span>
                <h1 className="text-2xl font-extrabold">HOMILIFE Platform Control</h1>
              </div>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              Refresh Data
            </button>
          </div>

          {/* Metrics Grid */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <AdminStat label="Total Users" value={totalUsers} />
            <AdminStat label="Property Owners" value={totalOwners} />
            <AdminStat label="Total Properties" value={totalProperties} />
            <AdminStat label="Pending Review" value={pendingProperties} accent="text-amber-600" />
            <AdminStat label="Approved Live" value={approvedProperties} accent="text-emerald-600" />
            <AdminStat label="Rejected" value={rejectedProperties} accent="text-rose-600" />
          </div>

          {error && (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {ADMIN_TABS.map((tab) => {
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
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-navy hover:bg-brand-tint'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="flex h-64 items-center justify-center rounded-2xl bg-white shadow-card">
                <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
              </div>
            ) : editingProperty ? (
              <div>
                <h2 className="mb-4 text-xl font-extrabold text-navy">
                  Admin Edit Property: {editingProperty.property_name}
                </h2>
                <PropertyForm
                  initialProperty={editingProperty}
                  onCancel={() => setEditingProperty(null)}
                  onSuccess={() => {
                    setEditingProperty(null);
                    loadData();
                  }}
                />
              </div>
            ) : (
              <>
                {/* PROPERTY MODERATION */}
                {activeTab === 'properties' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-extrabold text-navy">
                        Property Listings ({filteredProperties.length})
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {['PENDING REVIEW', 'APPROVED', 'REJECTED', 'ALL'].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                              statusFilter === status
                                ? 'bg-navy text-white'
                                : 'border border-slate-200 bg-white text-navy hover:bg-surface-gray'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredProperties.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                        No properties match the selected status filter.
                      </div>
                    ) : (
                      filteredProperties.map((prop) => (
                        <div
                          key={prop.id}
                          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                        >
                          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div className="flex items-start gap-4">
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
                                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold uppercase text-brand-primary">
                                    {prop.category}
                                  </span>
                                </div>
                                <h3 className="mt-1.5 text-base font-extrabold text-navy">
                                  {prop.property_name}
                                </h3>
                                <p className="text-xs text-slate-text">
                                  {prop.full_address}, {prop.city}, {prop.province} &bull;{' '}
                                  <strong className="text-brand-primary">
                                    {formatIDR(prop.price)} {formatRentalPeriod(prop.rental_period)}
                                  </strong>
                                </p>
                                <p className="mt-1 text-xs text-slate-text">
                                  Owner: {prop.owner?.full_name || prop.owner_name} ({prop.owner?.email || prop.contact_email})
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                {prop.approval_status !== 'APPROVED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleApproval(prop.id, 'APPROVED')}
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Approve
                                  </button>
                                )}
                                {prop.approval_status !== 'REJECTED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleApproval(prop.id, 'REJECTED')}
                                    className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setEditingProperty(prop)}
                                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy hover:bg-brand-soft"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveProperty(prop.id)}
                                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Remove
                                </button>
                              </div>
                              {prop.approval_status !== 'REJECTED' && (
                                <input
                                  type="text"
                                  value={rejectionNotes[prop.id] || ''}
                                  onChange={(e) =>
                                    setRejectionNotes((prev) => ({
                                      ...prev,
                                      [prop.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Optional rejection reason..."
                                  className="w-full max-w-xs rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-navy"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* BOOKINGS OVERVIEW */}
                {activeTab === 'bookings' && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h2 className="text-lg font-extrabold text-navy">Platform Bookings</h2>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs uppercase text-slate-text">
                          <tr>
                            <th className="py-3 pr-4">Property</th>
                            <th className="py-3 pr-4">Guest</th>
                            <th className="py-3 pr-4">Dates</th>
                            <th className="py-3 pr-4">Total</th>
                            <th className="py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.bookings.map((b) => (
                            <tr key={b.id}>
                              <td className="py-3 pr-4 font-bold text-navy">
                                {b.property?.property_name || '—'}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-text">
                                {b.customer?.full_name} ({b.customer?.email})
                              </td>
                              <td className="py-3 pr-4 text-xs">
                                {formatDate(b.check_in)} &rarr; {formatDate(b.check_out)}
                              </td>
                              <td className="py-3 pr-4 font-bold text-brand-primary">
                                {formatIDR(b.total_price)}
                              </td>
                              <td className="py-3">
                                <StatusBadge status={b.booking_status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* USER MANAGEMENT */}
                {activeTab === 'users' && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h2 className="text-lg font-extrabold text-navy">Registered Users</h2>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs uppercase text-slate-text">
                          <tr>
                            <th className="py-3 pr-4">Name</th>
                            <th className="py-3 pr-4">Email &amp; Phone</th>
                            <th className="py-3 pr-4">Role</th>
                            <th className="py-3 pr-4">Status</th>
                            <th className="py-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.profiles.map((u) => (
                            <tr key={u.id}>
                              <td className="py-3 pr-4 font-bold text-navy">{u.full_name}</td>
                              <td className="py-3 pr-4 text-xs text-slate-text">
                                {u.email}
                                {u.phone ? ` • ${u.phone}` : ''}
                              </td>
                              <td className="py-3 pr-4">
                                <select
                                  value={u.role}
                                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                  className="rounded-lg border border-slate-200 bg-brand-soft/40 px-2.5 py-1 text-xs font-semibold text-navy"
                                >
                                  <option value="customer">customer</option>
                                  <option value="owner">owner</option>
                                  <option value="admin">admin</option>
                                </select>
                              </td>
                              <td className="py-3 pr-4">
                                {u.is_suspended ? (
                                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                                    Suspended
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                    Active
                                  </span>
                                )}
                              </td>
                              <td className="py-3">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSuspend(u)}
                                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                                    u.is_suspended
                                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                                  }`}
                                >
                                  {u.is_suspended ? (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      Restore
                                    </>
                                  ) : (
                                    <>
                                      <Ban className="h-3.5 w-3.5" />
                                      Suspend
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* REVIEW MANAGEMENT */}
                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-extrabold text-navy">Review Moderation</h2>
                    {data.reviews.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-text">
                        No reviews submitted yet.
                      </div>
                    ) : (
                      data.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-navy">
                                {rev.property?.property_name}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {rev.rating}/5
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-text">{rev.comment}</p>
                            <p className="mt-1 text-xs text-slate-400">
                              By {rev.reviewer?.full_name} ({rev.reviewer?.email}) &bull;{' '}
                              {formatDate(rev.created_at)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Review
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

function AdminStat({ label, value, accent = 'text-navy' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-text">{label}</p>
      <p className={`mt-1.5 text-2xl font-extrabold ${accent}`}>{value}</p>
    </div>
  );
}
