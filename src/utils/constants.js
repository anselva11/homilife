export const ACCOMMODATION_CATEGORIES = [
  {
    id: 'kost',
    label: 'Kost / Boarding House',
    shortLabel: 'Kost',
    description: 'Comfortable monthly & yearly rooms near campuses and business districts.',
    defaultPeriod: 'month',
    image:
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'hotel',
    label: 'Hotels',
    shortLabel: 'Hotels',
    description: 'Verified boutique and business hotels with full hospitality service.',
    defaultPeriod: 'night',
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'house',
    label: 'Houses',
    shortLabel: 'Houses',
    description: 'Spacious family homes for short stays, relocations, and annual leases.',
    defaultPeriod: 'year',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'apartment',
    label: 'Apartments',
    shortLabel: 'Apartments',
    description: 'Modern urban residences with city views and lifestyle amenities.',
    defaultPeriod: 'month',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'villa',
    label: 'Villas',
    shortLabel: 'Villas',
    description: 'Private pool sanctuaries and serene retreats across tropical destinations.',
    defaultPeriod: 'night',
    image:
      'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'homestay',
    label: 'Homestays',
    shortLabel: 'Homestays',
    description: 'Warm local hospitality experiences in authentic Indonesian neighborhoods.',
    defaultPeriod: 'night',
    image:
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80',
  },
];

export const POPULAR_DESTINATIONS = [
  {
    name: 'Jakarta',
    province: 'DKI Jakarta',
    tagline: 'Business hubs & urban living',
    lat: -6.2088,
    lng: 106.8456,
    image:
      'https://images.unsplash.com/photo-1555899434-94d1368aa7af?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Bandung',
    province: 'West Java',
    tagline: 'Cool highlands & culinary escapes',
    lat: -6.9175,
    lng: 107.6191,
    image:
      'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Bali',
    province: 'Bali',
    tagline: 'Tropical villas & coastal serenity',
    lat: -8.4095,
    lng: 115.1889,
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Surabaya',
    province: 'East Java',
    tagline: 'Commerce gateway & coastal stays',
    lat: -7.2575,
    lng: 112.7521,
    image:
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Yogyakarta',
    province: 'DI Yogyakarta',
    tagline: 'Cultural heritage & student havens',
    lat: -7.7956,
    lng: 110.3695,
    image:
      'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Semarang',
    province: 'Central Java',
    tagline: 'Historic old town & port charm',
    lat: -6.9667,
    lng: 110.4167,
    image:
      'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Malang',
    province: 'East Java',
    tagline: 'Mountain breezes & cozy retreats',
    lat: -7.9666,
    lng: 112.6326,
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Medan',
    province: 'North Sumatra',
    tagline: 'Sumatran gateway & heritage stays',
    lat: 3.5952,
    lng: 98.6722,
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
  },
];

export const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1800&q=85';

export const FACILITIES_OPTIONS = [
  'Wi-Fi',
  'Air Conditioning',
  'Private Bathroom',
  'Swimming Pool',
  'Parking',
  'Kitchen',
  '24/7 Security',
  'Workspace',
  'Laundry',
  'Breakfast Included',
  'Gym / Fitness',
  'Hot Water',
  'Smart TV',
  'Balcony / Terrace',
];

export const RENTAL_PERIODS = [
  { value: 'night', label: 'Per Night' },
  { value: 'month', label: 'Per Month' },
  { value: 'year', label: 'Per Year' },
];

export const INDONESIAN_PROVINCES = [
  'DKI Jakarta',
  'West Java',
  'Central Java',
  'DI Yogyakarta',
  'East Java',
  'Banten',
  'Bali',
  'North Sumatra',
  'West Sumatra',
  'South Sulawesi',
  'East Kalimantan',
  'West Nusa Tenggara',
  'Riau Islands',
];

export const CATEGORY_MAP = ACCOMMODATION_CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat;
  return acc;
}, {});
