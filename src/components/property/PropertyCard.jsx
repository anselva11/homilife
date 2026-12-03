import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Star, Heart, ArrowRight } from 'lucide-react';
import {
  formatIDR,
  formatRentalPeriod,
  getAverageRating,
  getPrimaryPropertyImage,
} from '../../utils/formatters';
import { CATEGORY_MAP } from '../../utils/constants';
import { SafeImage } from '../common/SafeImage';

export function PropertyCard({ property, isFavorited = false, onToggleFavorite }) {
  const primaryImage = getPrimaryPropertyImage(property);
  const avgRating = getAverageRating(property.reviews);
  const categoryInfo = CATEGORY_MAP[property.category];
  const facilities = Array.isArray(property.facilities) ? property.facilities.slice(0, 3) : [];

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-shadow hover:shadow-card-hover"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-soft">
        <SafeImage
          src={primaryImage}
          alt={property.property_name}
          fallbackLabel={property.property_name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy shadow-sm backdrop-blur">
            {categoryInfo?.shortLabel || property.category}
          </span>
          {property.availability_status !== 'available' && (
            <span className="rounded-full bg-navy/85 px-2.5 py-1 text-[11px] font-semibold uppercase text-white">
              {property.availability_status}
            </span>
          )}
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(property.id);
            }}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow-sm transition hover:scale-105 hover:bg-white"
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorited ? 'fill-rose-500 text-rose-500' : 'text-navy/70'
              }`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-navy group-hover:text-brand-primary transition-colors">
            {property.property_name}
          </h3>
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-brand-soft px-2 py-0.5 text-xs font-bold text-navy">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{avgRating || 'New'}</span>
          </div>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-text">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
          <span className="truncate">
            {property.district ? `${property.district}, ` : ''}
            {property.city}, {property.province}
          </span>
        </p>

        {facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {facilities.map((fac) => (
              <span
                key={fac}
                className="rounded-lg bg-surface-gray px-2.5 py-1 text-[11px] font-medium text-navy/80"
              >
                {fac}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4 mt-4">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-text">
              Starts from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-brand-primary">
                {formatIDR(property.price)}
              </span>
              <span className="text-xs font-medium text-slate-text">
                {formatRentalPeriod(property.rental_period)}
              </span>
            </div>
          </div>

          <Link
            to={`/properties/${property.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-3.5 py-2 text-xs font-bold text-brand-primary transition hover:bg-brand-primary hover:text-white"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
