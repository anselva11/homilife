/**
 * Format Indonesian Rupiah (IDR) currency cleanly.
 */
export function formatIDR(amount) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(numeric);
}

/**
 * Format rental period suffix.
 */
export function formatRentalPeriod(period) {
  switch (period) {
    case 'night':
      return '/ night';
    case 'month':
      return '/ month';
    case 'year':
      return '/ year';
    default:
      return '/ stay';
  }
}

/**
 * Calculate duration units (nights, months, or years) between two ISO date strings.
 */
export function calculateStayUnits(checkIn, checkOut, rentalPeriod = 'night') {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  if (rentalPeriod === 'month') {
    return Math.max(1, Math.ceil(diffDays / 30));
  }
  if (rentalPeriod === 'year') {
    return Math.max(1, Math.ceil(diffDays / 365));
  }
  return diffDays;
}

/**
 * Format date string into readable hospitality display.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Compute average rating from reviews array.
 */
export function getAverageRating(reviews = []) {
  if (!Array.isArray(reviews) || reviews.length === 0) return null;
  const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
  return (sum / reviews.length).toFixed(1);
}

/**
 * Get primary image URL from property_images relation.
 */
export function getPrimaryPropertyImage(property) {
  const images = property?.property_images || [];
  if (images.length === 0) return null;
  const primary = images.find((img) => img.is_primary || img.image_type === 'main');
  return (primary || images[0])?.image_url || null;
}
