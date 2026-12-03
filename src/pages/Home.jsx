import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  BadgeDollarSign,
  Layers,
  CalendarCheck2,
  Headset,
  ArrowRight,
  Building2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  ACCOMMODATION_CATEGORIES,
  HERO_IMAGE_URL,
  POPULAR_DESTINATIONS,
} from '../utils/constants';
import { fetchApprovedProperties } from '../services/propertiesService';
import { fetchFavorites, toggleFavorite } from '../services/bookingsService';
import { useAuth } from '../context/AuthContext';
import { SearchBar } from '../components/booking/SearchBar';
import { PropertyCard } from '../components/property/PropertyCard';
import { FadeInSection, PageTransition } from '../components/common/MotionPrimitives';
import { SafeImage } from '../components/common/SafeImage';

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: 'Verified Accommodation Listings',
    description:
      'Every property undergoes administrator verification before going live so you can book with complete confidence.',
  },
  {
    icon: BadgeDollarSign,
    title: 'Transparent Pricing',
    description:
      'Clear nightly, monthly, and yearly rates in IDR with no hidden platform surprises at checkout.',
  },
  {
    icon: Layers,
    title: 'Multiple Accommodation Choices',
    description:
      'From student kost and family homes to boutique hotels and Bali villas—all in one unified marketplace.',
  },
  {
    icon: CalendarCheck2,
    title: 'Convenient Booking Experience',
    description:
      'Instant availability visibility, direct owner inquiries, and streamlined reservation tracking in your dashboard.',
  },
  {
    icon: Headset,
    title: 'Reliable Customer Support',
    description:
      'Dedicated hospitality care team ready to support both guests and property partners across Indonesia.',
  },
];

export function Home() {
  const { user, isAuthenticated } = useAuth();
  const [recommended, setRecommended] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const props = await fetchApprovedProperties({ limit: 6, sortBy: 'popular' });
        if (active) setRecommended(props);

        if (isAuthenticated && user?.id) {
          const favs = await fetchFavorites(user.id);
          if (active) setFavoriteIds(new Set(favs.map((f) => f.property_id)));
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load recommended accommodations.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const handleToggleFavorite = async (propertyId) => {
    if (!isAuthenticated || !user?.id) return;
    const currentlyFav = favoriteIds.has(propertyId);
    try {
      await toggleFavorite(user.id, propertyId, currentlyFav);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (currentlyFav) next.delete(propertyId);
        else next.add(propertyId);
        return next;
      });
    } catch (err) {
      console.error('Failed to update wishlist:', err);
    }
  };

  return (
    <PageTransition>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-navy">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE_URL}
            alt="Sunlit tropical resort and pool accommodation"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/75 via-navy/55 to-navy/85" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-light" />
              Trusted Hospitality Across Indonesia
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Perfect Place to Stay.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-100 sm:text-lg">
              Discover comfortable accommodations for every journey, every lifestyle, and every
              budget.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* 2. ACCOMMODATION CATEGORIES */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                  Stay Your Way
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                  Explore Accommodation Categories
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-text sm:text-base">
                  Whether you need a nightly hotel suite, a monthly boarding room, or a private
                  coastal villa, HOMILIFE brings every stay together.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:text-brand-hover"
              >
                Browse all stays
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeInSection>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ACCOMMODATION_CATEGORIES.map((category, idx) => (
              <FadeInSection key={category.id} delay={idx * 0.05}>
                <Link
                  to={`/explore?category=${category.id}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-slate-200/70 bg-navy shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <SafeImage
                    src={category.image}
                    alt={category.label}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/35 to-transparent" />
                  <div className="relative p-6 text-white">
                    <h3 className="text-xl font-bold">{category.label}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200">
                      {category.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-light group-hover:text-white">
                      Explore {category.shortLabel}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* 3. POPULAR DESTINATIONS */}
      <section className="bg-brand-soft py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                  Across the Archipelago
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                  Popular Destinations in Indonesia
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-text sm:text-base">
                  Discover verified places to stay in Indonesia&apos;s top business, university, and
                  leisure cities.
                </p>
              </div>
            </div>
          </FadeInSection>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {POPULAR_DESTINATIONS.map((dest, idx) => (
              <FadeInSection key={dest.name} delay={idx * 0.04}>
                <Link
                  to={`/explore?city=${encodeURIComponent(dest.name)}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-navy shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <SafeImage
                    src={dest.image}
                    alt={dest.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-brand-light">
                      <MapPin className="h-3 w-3" />
                      {dest.province}
                    </div>
                    <h3 className="mt-0.5 text-lg font-extrabold">{dest.name}</h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-200">{dest.tagline}</p>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* 4. RECOMMENDED ACCOMMODATIONS (LIVE FROM SUPABASE) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                  Verified Stays
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                  Recommended Accommodations
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-text sm:text-base">
                  Approved listings ready for instant booking or owner inquiry.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-navy transition hover:border-brand-primary hover:text-brand-primary"
              >
                View All Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeInSection>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-2xl border border-slate-100 bg-brand-soft"
                />
              ))}
            </div>
          ) : error ? (
            <div className="mt-10 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
              {error}
            </div>
          ) : recommended.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-brand-light/60 bg-brand-soft p-10 text-center">
              <Building2 className="mx-auto h-12 w-12 text-brand-primary/60" />
              <h3 className="mt-3 text-lg font-bold text-navy">
                No Approved Accommodations Listed Yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-text">
                Approved properties submitted by HOMILIFE hosts appear here automatically once
                verified by an administrator.
              </p>
              <Link
                to="/list-property"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-hover"
              >
                List the First Property
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavorited={favoriteIds.has(property.id)}
                  onToggleFavorite={isAuthenticated ? handleToggleFavorite : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. WHY CHOOSE HOMILIFE */}
      <section className="bg-brand-soft py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                The HOMILIFE Standard
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                Why Choose HOMILIFE
              </h2>
              <p className="mt-2 text-sm text-slate-text sm:text-base">
                Built for peace of mind—whether you are booking a weekend escape or a full-year
                residence.
              </p>
            </div>
          </FadeInSection>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUE_PROPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeInSection key={item.title} delay={idx * 0.05}>
                  <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:shadow-card-hover">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-brand-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-text">
                      {item.description}
                    </p>
                  </div>
                </FadeInSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. BECOME A PROPERTY PARTNER */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-navy via-navy-light to-brand-primary p-8 text-white shadow-search sm:p-12 lg:flex lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
                  For Property Owners &amp; Operators
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Turn Your Property Into an Opportunity.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-200">
                  List your kost, hotel, house, apartment, villa, or homestay on HOMILIFE. Reach
                  verified travelers and long-term tenants with complete control over availability,
                  pricing, and bookings.
                </p>
              </div>
              <div className="mt-8 flex shrink-0 flex-wrap gap-3 lg:mt-0">
                <Link
                  to="/list-property"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-navy shadow-md transition hover:bg-brand-soft"
                >
                  List Your Property
                  <ArrowRight className="h-4 w-4 text-brand-primary" />
                </Link>
              </div>
            </div>
          </FadeInSection>
        </div>
      </section>
    </PageTransition>
  );
}
