import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  BedDouble,
  Bath,
  Users,
  Maximize2,
  CheckCircle2,
  Heart,
  Clock,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Loader2,
  ArrowLeft,
  Phone,
  Mail,
} from 'lucide-react';
import { fetchPropertyById } from '../services/propertiesService';
import {
  createBooking,
  createInquiry,
  createReview,
  fetchFavorites,
  toggleFavorite,
} from '../services/bookingsService';
import { useAuth } from '../context/AuthContext';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import {
  calculateStayUnits,
  formatDate,
  formatIDR,
  formatRentalPeriod,
  getAverageRating,
} from '../utils/formatters';
import { CATEGORY_MAP } from '../utils/constants';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { PropertyMap } from '../components/property/PropertyMap';
import { PageTransition } from '../components/common/MotionPrimitives';

export function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { recordView } = useRecentlyViewed();

  const [property, setProperty] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking form state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const [selectedPeriod, setSelectedPeriod] = useState('night');
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingMsg, setBookingMsg] = useState({ type: '', text: '' });

  // Inquiry modal/panel state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryBusy, setInquiryBusy] = useState(false);
  const [inquiryFeedback, setInquiryFeedback] = useState('');

  // Favorite state
  const [isFavorited, setIsFavorited] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchPropertyById(id);
        if (!active) return;
        setProperty(data);
        setSelectedPeriod(data.rental_period || 'night');
        recordView(id);

        if (isAuthenticated && user?.id) {
          const favs = await fetchFavorites(user.id);
          if (active) setIsFavorited(favs.some((f) => f.property_id === id));
        }
      } catch (err) {
        if (active) setError(err.message || 'Property could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, isAuthenticated, user?.id, recordView]);

  const images = useMemo(() => {
    const imgs = property?.property_images || [];
    return [...imgs].sort((a, b) => Number(b.is_primary) - Number(a.is_primary));
  }, [property]);

  const unitPrice = useMemo(() => {
    if (!property) return 0;
    if (selectedPeriod === 'month' && property.price_monthly) {
      return Number(property.price_monthly);
    }
    if (selectedPeriod === 'year' && property.price_yearly) {
      return Number(property.price_yearly);
    }
    return Number(property.price || 0);
  }, [property, selectedPeriod]);

  const stayUnits = useMemo(
    () => calculateStayUnits(checkIn, checkOut, selectedPeriod),
    [checkIn, checkOut, selectedPeriod]
  );

  const totalPrice = unitPrice * stayUnits;
  const avgRating = getAverageRating(property?.reviews);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const next = await toggleFavorite(user.id, property.id, isFavorited);
      setIsFavorited(next);
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!checkIn || !checkOut) {
      setBookingMsg({ type: 'error', text: 'Please select both check-in and check-out dates.' });
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setBookingMsg({ type: 'error', text: 'Check-out date must be after check-in date.' });
      return;
    }
    if (guestCount > (property.capacity || 1)) {
      setBookingMsg({
        type: 'error',
        text: `Maximum guest capacity for this property is ${property.capacity}.`,
      });
      return;
    }

    setBookingBusy(true);
    setBookingMsg({ type: '', text: '' });
    try {
      await createBooking({
        customer_id: user.id,
        property_id: property.id,
        check_in: checkIn,
        check_out: checkOut,
        guest_count: Number(guestCount),
        rental_period: selectedPeriod,
        total_price: totalPrice,
        booking_status: 'pending',
        payment_status: 'unpaid',
        special_requests: specialRequests.trim() || null,
      });

      setBookingMsg({
        type: 'success',
        text: 'Booking request submitted! Track status anytime in your Customer Dashboard.',
      });
      setSpecialRequests('');
    } catch (err) {
      setBookingMsg({
        type: 'error',
        text: err.message || 'Unable to submit booking request.',
      });
    } finally {
      setBookingBusy(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!inquiryMessage.trim()) return;
    setInquiryBusy(true);
    setInquiryFeedback('');
    try {
      await createInquiry({
        customer_id: user.id,
        property_id: property.id,
        message: inquiryMessage.trim(),
      });
      setInquiryFeedback('Inquiry sent to the property owner!');
      setInquiryMessage('');
    } catch (err) {
      setInquiryFeedback(err.message || 'Failed to send inquiry.');
    } finally {
      setInquiryBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!reviewComment.trim()) return;

    setReviewBusy(true);
    setReviewFeedback('');
    try {
      const created = await createReview({
        user_id: user.id,
        property_id: property.id,
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      });
      setProperty((prev) => ({
        ...prev,
        reviews: [created, ...(prev.reviews || [])],
      }));
      setReviewComment('');
      setReviewFeedback('Thank you! Your review has been published.');
    } catch (err) {
      setReviewFeedback(err.message || 'Unable to submit review.');
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-navy">Property Not Available</h2>
        <p className="mt-2 text-sm text-slate-text">
          {error || 'This accommodation may still be pending review or no longer exists.'}
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const categoryInfo = CATEGORY_MAP[property.category];
  const facilities = Array.isArray(property.facilities) ? property.facilities : [];

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to search results
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-primary">
                {categoryInfo?.label || property.category}
              </span>
              <StatusBadge status={property.availability_status} />
              {property.approval_status !== 'APPROVED' && (
                <StatusBadge status={property.approval_status} />
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              {property.property_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-text">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-primary" />
                {property.full_address}, {property.district}, {property.city}, {property.province}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-navy">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {avgRating || 'New'} ({property.reviews?.length || 0} reviews)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleFavorite}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              isFavorited
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-navy hover:bg-brand-soft'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            {isFavorited ? 'Saved in Wishlist' : 'Save to Wishlist'}
          </button>
        </div>

        {/* Photo Gallery */}
        <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-brand-soft lg:col-span-8">
            <SafeImage
              src={images[selectedImage]?.image_url}
              alt={property.property_name}
              fallbackLabel={property.property_name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-4 gap-3 lg:col-span-4 lg:grid-cols-2 lg:grid-rows-2">
            {images.length > 1 ? (
              images.slice(0, 4).map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === idx
                      ? 'border-brand-primary ring-2 ring-brand-light/40'
                      : 'border-transparent opacity-85 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.image_url}
                    alt={`${property.property_name} photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {img.image_type && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-navy/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                      {img.image_type}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <div className="col-span-4 flex items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-brand-soft/60 p-6 text-center text-xs text-slate-text lg:col-span-2 lg:row-span-2">
                Additional property photographs will appear here when uploaded by the owner.
              </div>
            )}
          </div>
        </div>

        {/* Main Content + Booking Sidebar */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Key Specs */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-brand-soft/50 p-5 sm:grid-cols-4">
              <div className="flex items-center gap-3">
                <BedDouble className="h-5 w-5 text-brand-primary" />
                <div>
                  <p className="text-xs text-slate-text">Rooms</p>
                  <p className="text-sm font-bold text-navy">{property.room_count} Rooms</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Bath className="h-5 w-5 text-brand-primary" />
                <div>
                  <p className="text-xs text-slate-text">Bathrooms</p>
                  <p className="text-sm font-bold text-navy">{property.bathroom_count} Baths</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-brand-primary" />
                <div>
                  <p className="text-xs text-slate-text">Capacity</p>
                  <p className="text-sm font-bold text-navy">Up to {property.capacity} Guests</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Maximize2 className="h-5 w-5 text-brand-primary" />
                <div>
                  <p className="text-xs text-slate-text">Property Size</p>
                  <p className="text-sm font-bold text-navy">
                    {property.property_size ? `${property.property_size} m²` : 'Standard'}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-extrabold text-navy">About This Accommodation</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-text sm:text-base">
                {property.description}
              </p>
            </div>

            {/* Pricing Options */}
            {(property.price_monthly || property.price_yearly) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-bold text-navy">Flexible Rental Duration Rates</h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-brand-soft p-3.5">
                    <span className="text-xs font-semibold uppercase text-slate-text">
                      Primary ({property.rental_period})
                    </span>
                    <p className="mt-1 text-lg font-extrabold text-brand-primary">
                      {formatIDR(property.price)}
                    </p>
                  </div>
                  {property.price_monthly && (
                    <div className="rounded-xl bg-brand-soft p-3.5">
                      <span className="text-xs font-semibold uppercase text-slate-text">
                        Monthly Rate
                      </span>
                      <p className="mt-1 text-lg font-extrabold text-navy">
                        {formatIDR(property.price_monthly)}
                      </p>
                    </div>
                  )}
                  {property.price_yearly && (
                    <div className="rounded-xl bg-brand-soft p-3.5">
                      <span className="text-xs font-semibold uppercase text-slate-text">
                        Yearly Rate
                      </span>
                      <p className="mt-1 text-lg font-extrabold text-navy">
                        {formatIDR(property.price_yearly)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Facilities */}
            <div>
              <h2 className="text-xl font-extrabold text-navy">Available Facilities</h2>
              {facilities.length === 0 ? (
                <p className="mt-2 text-sm text-slate-text">No specific facilities listed.</p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {facilities.map((fac) => (
                    <div
                      key={fac}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm font-medium text-navy"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Check-in / Check-out & Rules */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-extrabold text-navy">Check-in, Check-out &amp; Rules</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-brand-soft p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-navy">
                    <Clock className="h-4 w-4 text-brand-primary" />
                    Check-in Information
                  </div>
                  <p className="mt-1.5 text-sm text-slate-text">
                    {property.check_in_rules || 'Standard check-in from 14:00 WIB.'}
                  </p>
                </div>
                <div className="rounded-xl bg-brand-soft p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-navy">
                    <Clock className="h-4 w-4 text-brand-primary" />
                    Check-out Information
                  </div>
                  <p className="mt-1.5 text-sm text-slate-text">
                    {property.check_out_rules || 'Standard check-out before 12:00 WIB.'}
                  </p>
                </div>
              </div>
              {property.rules && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-sm font-bold text-navy">House Rules &amp; Regulations</h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-text">
                    {property.rules}
                  </p>
                </div>
              )}
            </div>

            {/* Map Location */}
            {typeof property.latitude === 'number' && typeof property.longitude === 'number' && (
              <div>
                <h2 className="mb-3 text-xl font-extrabold text-navy">Property Location</h2>
                <PropertyMap
                  properties={[property]}
                  center={[property.latitude, property.longitude]}
                  zoom={14}
                />
              </div>
            )}

            {/* Owner Information */}
            <div className="rounded-2xl border border-slate-200 bg-brand-soft/60 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary text-xl font-extrabold text-white">
                    {(property.owner_name || property.owner?.full_name || 'H')
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-primary">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Property Partner
                    </span>
                    <h3 className="text-lg font-extrabold text-navy">
                      {property.owner_name || property.owner?.full_name || 'HOMILIFE Partner'}
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-text">
                      {(property.contact_number || property.owner?.phone) && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          {property.contact_number || property.owner?.phone}
                        </span>
                      )}
                      {(property.contact_email || property.owner?.email) && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          {property.contact_email || property.owner?.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInquiryOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-xl border border-brand-primary bg-white px-4 py-2.5 text-sm font-bold text-brand-primary transition hover:bg-brand-primary hover:text-white"
                >
                  <MessageSquare className="h-4 w-4" />
                  Send Inquiry
                </button>
              </div>

              {inquiryOpen && (
                <form onSubmit={handleInquirySubmit} className="mt-5 border-t border-slate-200 pt-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase text-navy">
                    Ask the Property Owner
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Ask about monthly lease terms, check-in flexibility, or room availability..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-navy focus:border-brand-primary focus:outline-none"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    {inquiryFeedback && (
                      <p className="text-xs font-semibold text-brand-primary">{inquiryFeedback}</p>
                    )}
                    <button
                      type="submit"
                      disabled={inquiryBusy}
                      className="ml-auto rounded-xl bg-brand-primary px-5 py-2 text-sm font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
                    >
                      {inquiryBusy ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Ratings & Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-navy">
                  Guest Reviews ({property.reviews?.length || 0})
                </h2>
                <div className="flex items-center gap-1.5 rounded-xl bg-brand-soft px-3 py-1.5 text-sm font-bold text-navy">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {avgRating || 'No ratings yet'}
                </div>
              </div>

              {isAuthenticated && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-5 rounded-xl bg-brand-soft p-4"
                >
                  <h3 className="text-sm font-bold text-navy">Leave a Review</h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-text">Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience staying at this property..."
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-navy focus:border-brand-primary focus:outline-none"
                  />
                  <div className="mt-2.5 flex items-center justify-between">
                    {reviewFeedback && (
                      <span className="text-xs font-semibold text-brand-primary">
                        {reviewFeedback}
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={reviewBusy}
                      className="ml-auto rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
                    >
                      {reviewBusy ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 space-y-4">
                {(property.reviews || []).length === 0 ? (
                  <p className="text-sm text-slate-text">
                    No reviews yet. Be the first guest to share feedback!
                  </p>
                ) : (
                  property.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-navy">
                          {rev.reviewer?.full_name || 'Verified Guest'}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-bold text-navy">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}/5
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-slate-text">{rev.comment}</p>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {formatDate(rev.created_at)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sticky Booking Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card-hover">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-text">
                  Booking Rate
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-brand-primary">
                    {formatIDR(unitPrice)}
                  </span>
                  <span className="text-sm font-medium text-slate-text">
                    {formatRentalPeriod(selectedPeriod)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
                {/* Rental Period selector if property supports monthly/yearly */}
                {(property.price_monthly || property.price_yearly) && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
                      Rental Duration Plan
                    </label>
                    <select
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2.5 text-sm font-semibold text-navy focus:border-brand-primary focus:outline-none"
                    >
                      <option value={property.rental_period}>
                        Default ({property.rental_period})
                      </option>
                      {property.price_monthly && property.rental_period !== 'month' && (
                        <option value="month">Monthly Lease</option>
                      )}
                      {property.price_yearly && property.rental_period !== 'year' && (
                        <option value="year">Yearly Lease</option>
                      )}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                      Check-in
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-primary" />
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2 pl-8 pr-2 text-xs font-semibold text-navy focus:border-brand-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                      Check-out
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-primary" />
                      <input
                        type="date"
                        required
                        min={checkIn || new Date().toISOString().split('T')[0]}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2 pl-8 pr-2 text-xs font-semibold text-navy focus:border-brand-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                    Number of Guests (Max {property.capacity})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={property.capacity || 20}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2.5 text-sm font-semibold text-navy focus:border-brand-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Late arrival, extra pillows, airport pickup..."
                    className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 p-2.5 text-xs text-navy focus:border-brand-primary focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-brand-soft p-4">
                  <div className="flex items-center justify-between text-xs text-slate-text">
                    <span>
                      {formatIDR(unitPrice)} &times; {stayUnits} {selectedPeriod}(s)
                    </span>
                    <span className="font-semibold text-navy">{formatIDR(totalPrice)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-brand-light/30 pt-2 text-sm font-extrabold text-navy">
                    <span>Estimated Total</span>
                    <span className="text-brand-primary">{formatIDR(totalPrice)}</span>
                  </div>
                </div>

                {bookingMsg.text && (
                  <div
                    className={`rounded-xl border p-3 text-xs font-semibold ${
                      bookingMsg.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {bookingMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={bookingBusy || property.availability_status !== 'available'}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {bookingBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : property.availability_status !== 'available' ? (
                    'Currently Unavailable'
                  ) : (
                    'Request Booking'
                  )}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
