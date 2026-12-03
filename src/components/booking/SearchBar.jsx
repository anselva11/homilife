import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Building2, Calendar, Users, Search } from 'lucide-react';
import { ACCOMMODATION_CATEGORIES } from '../../utils/constants';

export function SearchBar({ initialValues = {}, onSearch, compact = false }) {
  const navigate = useNavigate();
  const [city, setCity] = useState(initialValues.city || '');
  const [category, setCategory] = useState(initialValues.category || 'all');
  const [checkIn, setCheckIn] = useState(initialValues.checkIn || '');
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || '');
  const [guests, setGuests] = useState(initialValues.guests || 2);

  const handleSubmit = (e) => {
    e.preventDefault();
    const values = { city, category, checkIn, checkOut, guests };
    if (onSearch) {
      onSearch(values);
      return;
    }

    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (category && category !== 'all') params.set('category', category);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-search ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        {/* Destination */}
        <div className="lg:col-span-3">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-text">
            Destination
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City, e.g. Bali, Jakarta..."
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-9 pr-3 text-sm font-medium text-navy placeholder:text-slate-text/70 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            />
          </div>
        </div>

        {/* Accommodation Type */}
        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-text">
            Type
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-9 pr-8 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            >
              <option value="all">All Types</option>
              {ACCOMMODATION_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Check-in */}
        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-text">
            Check-in
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
            <input
              type="date"
              value={checkIn}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-9 pr-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            />
          </div>
        </div>

        {/* Check-out */}
        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-text">
            Check-out
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
            <input
              type="date"
              value={checkOut}
              min={checkIn || new Date().toISOString().split('T')[0]}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-9 pr-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            />
          </div>
        </div>

        {/* Guests */}
        <div className="lg:col-span-1">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-text">
            Guests
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
            <input
              type="number"
              min={1}
              max={20}
              value={guests}
              onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 py-2.5 pl-8 pr-2 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            />
          </div>
        </div>

        {/* Search Button */}
        <div className="sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover active:scale-[0.99]"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
