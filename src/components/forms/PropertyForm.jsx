import { useState } from 'react';
import {
  Building2,
  MapPin,
  BedDouble,
  Camera,
  FileText,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  ACCOMMODATION_CATEGORIES,
  FACILITIES_OPTIONS,
  INDONESIAN_PROVINCES,
  POPULAR_DESTINATIONS,
  RENTAL_PERIODS,
} from '../../utils/constants';
import {
  createProperty,
  deletePropertyImage,
  insertPropertyImages,
  updateProperty,
} from '../../services/propertiesService';
import { uploadPropertyImage } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';

export function PropertyForm({ initialProperty = null, onSuccess, onCancel }) {
  const { user, profile, role, updateProfile } = useAuth();
  const isEditing = Boolean(initialProperty?.id);

  const [propertyName, setPropertyName] = useState(initialProperty?.property_name || '');
  const [category, setCategory] = useState(initialProperty?.category || 'hotel');
  const [description, setDescription] = useState(initialProperty?.description || '');
  const [ownerName, setOwnerName] = useState(
    initialProperty?.owner_name || profile?.full_name || ''
  );
  const [contactNumber, setContactNumber] = useState(
    initialProperty?.contact_number || profile?.phone || ''
  );
  const [contactEmail, setContactEmail] = useState(
    initialProperty?.contact_email || profile?.email || user?.email || ''
  );

  // Location
  const [country, setCountry] = useState(initialProperty?.country || 'Indonesia');
  const [province, setProvince] = useState(initialProperty?.province || 'DKI Jakarta');
  const [city, setCity] = useState(initialProperty?.city || '');
  const [district, setDistrict] = useState(initialProperty?.district || '');
  const [fullAddress, setFullAddress] = useState(initialProperty?.full_address || '');
  const [mapsLink, setMapsLink] = useState('');
  const [latitude, setLatitude] = useState(
    initialProperty?.latitude !== null && initialProperty?.latitude !== undefined
      ? String(initialProperty.latitude)
      : ''
  );
  const [longitude, setLongitude] = useState(
    initialProperty?.longitude !== null && initialProperty?.longitude !== undefined
      ? String(initialProperty.longitude)
      : ''
  );

  // Details
  const [roomCount, setRoomCount] = useState(initialProperty?.room_count || 1);
  const [capacity, setCapacity] = useState(initialProperty?.capacity || 2);
  const [bathroomCount, setBathroomCount] = useState(initialProperty?.bathroom_count || 1);
  const [propertySize, setPropertySize] = useState(initialProperty?.property_size || '');
  const [facilities, setFacilities] = useState(
    Array.isArray(initialProperty?.facilities) ? initialProperty.facilities : ['Wi-Fi']
  );
  const [rentalPeriod, setRentalPeriod] = useState(initialProperty?.rental_period || 'night');
  const [price, setPrice] = useState(initialProperty?.price || '');
  const [priceMonthly, setPriceMonthly] = useState(initialProperty?.price_monthly || '');
  const [priceYearly, setPriceYearly] = useState(initialProperty?.price_yearly || '');

  // Additional info
  const [checkInRules, setCheckInRules] = useState(
    initialProperty?.check_in_rules || 'Check-in from 14:00 WIB'
  );
  const [checkOutRules, setCheckOutRules] = useState(
    initialProperty?.check_out_rules || 'Check-out before 12:00 WIB'
  );
  const [rules, setRules] = useState(initialProperty?.rules || '');
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialProperty?.availability_status || 'available'
  );

  // Photos
  const [existingImages, setExistingImages] = useState(initialProperty?.property_images || []);
  const [mainPhoto, setMainPhoto] = useState(null);
  const [interiorPhotos, setInteriorPhotos] = useState([]);
  const [exteriorPhotos, setExteriorPhotos] = useState([]);
  const [additionalPhotos, setAdditionalPhotos] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleToggleFacility = (fac) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const handleParseMapsUrl = (url) => {
    setMapsLink(url);
    const match = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || url.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (match) {
      setLatitude(match[1]);
      setLongitude(match[2]);
    }
  };

  const handleQuickCityCoords = (cityName) => {
    setCity(cityName);
    const found = POPULAR_DESTINATIONS.find(
      (d) => d.name.toLowerCase() === cityName.toLowerCase()
    );
    if (found) {
      setProvince(found.province);
      setLatitude(String(found.lat));
      setLongitude(String(found.lng));
    }
  };

  const handleDeleteExistingImage = async (imgId) => {
    try {
      await deletePropertyImage(imgId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imgId));
    } catch (err) {
      setError(err.message || 'Failed to delete image.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user?.id) {
      setError('You must be signed in to submit a property.');
      return;
    }

    if (!isEditing && !mainPhoto && existingImages.length === 0) {
      setError('Please upload at least a Main Property Image.');
      return;
    }

    if (!price || Number(price) <= 0) {
      setError('Please enter a valid price greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      // Upgrade customer role to owner automatically upon property submission
      if (role === 'customer') {
        await updateProfile({ role: 'owner' });
      }

      const payload = {
        owner_id: initialProperty?.owner_id || user.id,
        property_name: propertyName.trim(),
        category,
        description: description.trim(),
        owner_name: ownerName.trim(),
        contact_number: contactNumber.trim(),
        contact_email: contactEmail.trim(),
        country: country.trim() || 'Indonesia',
        province: province.trim(),
        city: city.trim(),
        district: district.trim(),
        full_address: fullAddress.trim(),
        latitude: latitude !== '' ? Number(latitude) : null,
        longitude: longitude !== '' ? Number(longitude) : null,
        price: Number(price),
        price_monthly: priceMonthly !== '' ? Number(priceMonthly) : null,
        price_yearly: priceYearly !== '' ? Number(priceYearly) : null,
        rental_period: rentalPeriod,
        room_count: Number(roomCount),
        bathroom_count: Number(bathroomCount),
        capacity: Number(capacity),
        property_size: propertySize !== '' ? Number(propertySize) : null,
        facilities,
        rules: rules.trim() || null,
        check_in_rules: checkInRules.trim() || null,
        check_out_rules: checkOutRules.trim() || null,
        availability_status: availabilityStatus,
      };

      const savedProperty = isEditing
        ? await updateProperty(initialProperty.id, payload)
        : await createProperty(payload);

      // Upload new images to Supabase Storage bucket `property-images`
      const uploadQueue = [];
      if (mainPhoto) {
        uploadQueue.push({ file: mainPhoto, type: 'main', isPrimary: true });
      }
      interiorPhotos.forEach((file) =>
        uploadQueue.push({ file, type: 'interior', isPrimary: false })
      );
      exteriorPhotos.forEach((file) =>
        uploadQueue.push({ file, type: 'exterior', isPrimary: false })
      );
      additionalPhotos.forEach((file) =>
        uploadQueue.push({ file, type: 'additional', isPrimary: false })
      );

      if (uploadQueue.length > 0) {
        const ownerFolderId = initialProperty?.owner_id || user.id;
        const imageRows = [];
        for (const item of uploadQueue) {
          const publicUrl = await uploadPropertyImage(
            item.file,
            ownerFolderId,
            savedProperty.id
          );
          imageRows.push({
            property_id: savedProperty.id,
            image_url: publicUrl,
            image_type: item.type,
            is_primary: item.isPrimary,
          });
        }
        await insertPropertyImages(imageRows);
      }

      if (onSuccess) onSuccess(savedProperty);
    } catch (err) {
      setError(err.message || 'Unable to save property. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* 1. Basic Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Building2 className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-extrabold text-navy">1. Basic Information</h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Property Name *
            </label>
            <input
              type="text"
              required
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              placeholder="e.g. Villa Serene Canggu"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Property Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            >
              {ACCOMMODATION_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Property Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the atmosphere, neighborhood highlights, room layout, and ideal guests..."
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 p-3.5 text-sm text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Owner / Manager Name *
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Contact Number *
            </label>
            <input
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="+62 812..."
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Contact Email Address *
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Location */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <MapPin className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-extrabold text-navy">2. Location &amp; Map Coordinates</h2>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-text">Quick city coordinates:</span>
          {POPULAR_DESTINATIONS.map((dest) => (
            <button
              key={dest.name}
              type="button"
              onClick={() => handleQuickCityCoords(dest.name)}
              className="rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-primary hover:bg-brand-tint"
            >
              {dest.name}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Country *
            </label>
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Province *
            </label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            >
              {INDONESIAN_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
              {!INDONESIAN_PROVINCES.includes(province) && province && (
                <option value={province}>{province}</option>
              )}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              City *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bandung, Bali, Jakarta"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              District / Area *
            </label>
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g. Dago, Seminyak, Menteng"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Full Street Address *
            </label>
            <input
              type="text"
              required
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="Jl. Example No. 123, RT 01/RW 02"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Google Maps Link (Auto-extracts coordinates)
            </label>
            <input
              type="url"
              value={mapsLink}
              onChange={(e) => handleParseMapsUrl(e.target.value)}
              placeholder="Paste Google Maps URL containing @lat,lng..."
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-6.2088"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="106.8456"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. Property Details & Pricing */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <BedDouble className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-extrabold text-navy">3. Property Details &amp; Pricing</h2>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Rooms *
            </label>
            <input
              type="number"
              min={1}
              required
              value={roomCount}
              onChange={(e) => setRoomCount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Guest Capacity *
            </label>
            <input
              type="number"
              min={1}
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Bathrooms *
            </label>
            <input
              type="number"
              min={1}
              required
              value={bathroomCount}
              onChange={(e) => setBathroomCount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Property Size (m²)
            </label>
            <input
              type="number"
              min={1}
              value={propertySize}
              onChange={(e) => setPropertySize(e.target.value)}
              placeholder="e.g. 45"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Primary Rental Duration *
            </label>
            <select
              value={rentalPeriod}
              onChange={(e) => setRentalPeriod(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            >
              {RENTAL_PERIODS.map((rp) => (
                <option key={rp.value} value={rp.value}>
                  {rp.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Primary Price (IDR) *
            </label>
            <input
              type="number"
              min={1000}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 750000"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Monthly Rate (Optional)
            </label>
            <input
              type="number"
              min={0}
              value={priceMonthly}
              onChange={(e) => setPriceMonthly(e.target.value)}
              placeholder="IDR / month"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Yearly Rate (Optional)
            </label>
            <input
              type="number"
              min={0}
              value={priceYearly}
              onChange={(e) => setPriceYearly(e.target.value)}
              placeholder="IDR / year"
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-medium text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-text">
            Available Facilities
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {FACILITIES_OPTIONS.map((fac) => {
              const selected = facilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => handleToggleFacility(fac)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    selected
                      ? 'border-brand-primary bg-brand-soft text-brand-primary'
                      : 'border-slate-200 bg-white text-navy hover:bg-surface-gray'
                  }`}
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-brand-primary' : 'text-slate-300'
                    }`}
                  />
                  <span>{fac}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Photos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Camera className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-extrabold text-navy">4. Property Photographs</h2>
        </div>

        {existingImages.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase text-slate-text">Uploaded Photos</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {existingImages.map((img) => (
                <div key={img.id} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200">
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-navy/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                    {img.image_type}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteExistingImage(img.id)}
                    className="absolute right-1.5 top-1.5 rounded-lg bg-rose-600 p-1 text-white opacity-90 hover:opacity-100"
                    title="Delete photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <PhotoUploadBox
            label={`Main Property Image ${isEditing ? '(Optional replacement)' : '*'}`}
            multiple={false}
            files={mainPhoto ? [mainPhoto] : []}
            onFilesChange={(files) => setMainPhoto(files[0] || null)}
          />
          <PhotoUploadBox
            label="Interior Photographs"
            multiple
            files={interiorPhotos}
            onFilesChange={setInteriorPhotos}
          />
          <PhotoUploadBox
            label="Exterior Photographs"
            multiple
            files={exteriorPhotos}
            onFilesChange={setExteriorPhotos}
          />
          <PhotoUploadBox
            label="Additional Property Images"
            multiple
            files={additionalPhotos}
            onFilesChange={setAdditionalPhotos}
          />
        </div>
      </div>

      {/* 5. Additional Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <FileText className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-extrabold text-navy">5. Rules &amp; Availability</h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Check-in Rules
            </label>
            <input
              type="text"
              value={checkInRules}
              onChange={(e) => setCheckInRules(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Check-out Rules
            </label>
            <input
              type="text"
              value={checkOutRules}
              onChange={(e) => setCheckOutRules(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              Availability Status
            </label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 px-3.5 py-2.5 text-sm font-semibold text-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="booked">Booked</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-text">
              House Rules &amp; Regulations
            </label>
            <textarea
              rows={3}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              placeholder="e.g. No smoking indoors, quiet hours after 22:00, ID required at check-in..."
              className="w-full rounded-xl border border-slate-200 bg-brand-soft/40 p-3.5 text-sm text-navy focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-navy hover:bg-surface-gray"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-8 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting
            ? 'Uploading & Saving...'
            : isEditing
              ? 'Save Property Changes'
              : 'Submit Property'}
        </button>
      </div>
    </form>
  );
}

function PhotoUploadBox({ label, multiple, files, onFilesChange }) {
  const handleSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    if (multiple) {
      onFilesChange([...files, ...selected]);
    } else {
      onFilesChange(selected.slice(0, 1));
    }
  };

  const removeAt = (idx) => {
    onFilesChange(files.filter((_, i) => i !== idx));
  };

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-brand-soft/40 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-navy">{label}</p>
      <label className="mt-2.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-primary/30 bg-white px-4 py-2.5 text-xs font-bold text-brand-primary transition hover:bg-brand-tint">
        <Upload className="h-4 w-4" />
        <span>Select {multiple ? 'Images' : 'Image'}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          onChange={handleSelect}
          className="hidden"
        />
      </label>
      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs text-navy shadow-sm"
            >
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="ml-2 text-slate-text hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
