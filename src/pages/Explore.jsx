import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  X,
  Building2,
  Star,
} from 'lucide-react';
import {
  ACCOMMODATION_CATEGORIES,
  FACILITIES_OPTIONS,
  POPULAR_DESTINATIONS,
} from '../utils/constants';
import { fetchApprovedProperties } from '../services/propertiesService';
import { fetchFavorites, toggleFavorite } from '../services/bookingsService';
import { useAuth } from '../context/AuthContext';
import { SearchBar } from '../components/booking/SearchBar';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyMap } from '../components/property/PropertyMap';
import { PageTransition } from '../components/common/MotionPrimitives';

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '0');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all');
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'popular');
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || 1));

  const [showMap, setShowMap] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [properties, setProperties] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync URL params when navigating via navbar links (Hotels, Kost, Houses, Villas)
  useEffect(() => {
    setCity(searchParams.get('city') || '');
    setCategory(searchParams.get('category') || 'all');
    setGuests(Number(searchParams.get('guests') || 1));
  }, [searchParams]);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApprovedProperties({
        city,
        category,
        minPrice,
        maxPrice,
        minRating: Number(minRating),
        availability,
        facilities: selectedFacilities,
        sortBy,
        guests,
      });
      setProperties(data);
    } catch (err) {
      setError(err.message || 'Unable to fetch accommodations.');
    } finally {
      setLoading(false);
    }
  }, [city, category, minPrice, maxPrice, minRating, availability, selectedFacilities, sortBy, guests]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setFavoriteIds(new Set());
      return;
    }
    fetchFavorites(user.id)
      .then((favs) => setFavoriteIds(new Set(favs.map((f) => f.property_id))))
      .catch(() => {});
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
      console.error('Wishlist update failed:', err);
    }
  };

  const handleSearchSubmit = (values) => {
    setCity(values.city);
    setCategory(values.category);
    setGuests(values.guests);

    const nextParams = new URLSearchParams();
    if (values.city.trim()) nextParams.set('city', values.city.trim());
    if (values.category !== 'all') nextParams.set('category', values.category);
    if (values.guests > 1) nextParams.set('guests', String(values.guests));
    setSearchParams(nextParams);
  };

  const toggleFacility = (fac) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const resetAllFilters = () => {
    setCity('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('0');
    setAvailability('all');
    setSelectedFacilities([]);
    setSortBy('popular');
    setGuests(1);
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-navy">
          Refine Search
        </h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="text-xs font-semibold text-brand-primary hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          Accommodation Type
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
        >
          <option value="all">All Categories</option>
          {ACCOMMODATION_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* City Quick Select */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          City / Destination
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Filter by city..."
          className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2 text-sm text-navy focus:border-brand-primary focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {POPULAR_DESTINATIONS.slice(0, 6).map((dest) => (
            <button
              key={dest.name}
              type="button"
              onClick={() => setCity(city === dest.name ? '' : dest.name)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                city.toLowerCase() === dest.name.toLowerCase()
                  ? 'bg-brand-primary text-white'
                  : 'bg-surface-gray text-navy hover:bg-brand-tint'
              }`}
            >
              {dest.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          Price Range (IDR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min Rp"
            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2 text-xs font-medium text-navy focus:border-brand-primary focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Rp"
            className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2 text-xs font-medium text-navy focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          Minimum Rating
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {['0', '3', '4', '4.5'].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setMinRating(val)}
              className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-xs font-bold transition ${
                minRating === val
                  ? 'border-brand-primary bg-brand-primary text-white'
                  : 'border-slate-200 bg-white text-navy hover:bg-brand-soft'
              }`}
            >
              {val === '0' ? (
                'Any'
              ) : (
                <>
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {val}+
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          Availability
        </label>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3 py-2 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="available">Available Now</option>
          <option value="booked">Currently Booked</option>
        </select>
      </div>

      {/* Facilities */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-text">
          Facilities
        </label>
        <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
          {FACILITIES_OPTIONS.map((fac) => (
            <label key={fac} className="flex cursor-pointer items-center gap-2.5 text-sm text-navy">
              <input
                type="checkbox"
                checked={selectedFacilities.includes(fac)}
                onChange={() => toggleFacility(fac)}
                className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
              />
              <span>{fac}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-brand-soft py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Explore Accommodations
          </h1>
          <p className="mt-1 text-sm text-slate-text">
            Compare verified stays across Indonesia by price, facilities, ratings, and availability.
          </p>
          <div className="mt-5">
            <SearchBar
              compact
              initialValues={{ city, category, guests }}
              onSearch={handleSearchSubmit}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy shadow-sm lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-primary" />
              Filters
            </button>
            <p className="text-sm font-semibold text-navy">
              {loading ? 'Searching properties...' : `${properties.length} properties found`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort results"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="price_asc">Sort: Lowest Price</option>
              <option value="price_desc">Sort: Highest Price</option>
              <option value="newest">Sort: Newest</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                showMap
                  ? 'border-brand-primary bg-brand-primary text-white'
                  : 'border-slate-200 bg-white text-navy hover:bg-brand-soft'
              }`}
            >
              {showMap ? (
                <>
                  <LayoutGrid className="h-4 w-4" />
                  Hide Map
                </>
              ) : (
                <>
                  <MapIcon className="h-4 w-4 text-brand-primary" />
                  Map View
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Desktop Filters */}
          <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

          {/* Results */}
          <div className="lg:col-span-9">
            {showMap && (
              <div className="mb-6">
                <PropertyMap properties={properties} />
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl border border-slate-100 bg-brand-soft"
                  />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-brand-soft/60 p-12 text-center">
                <Building2 className="mx-auto h-12 w-12 text-brand-primary/60" />
                <h3 className="mt-3 text-lg font-bold text-navy">No matching properties</h3>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-text">
                  Try widening your search criteria, selecting another city, or clearing active
                  filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-hover"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((property) => (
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
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 ml-auto h-full w-full max-w-sm overflow-y-auto bg-brand-soft p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-bold text-navy">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg bg-white p-1.5 text-navy shadow-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
