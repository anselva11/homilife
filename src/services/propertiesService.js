import { supabase, isSupabaseConfigured } from './supabase';

const PROPERTY_SELECT = `
  *,
  property_images (
    id,
    image_url,
    image_type,
    is_primary,
    created_at
  ),
  reviews (
    id,
    rating,
    comment,
    user_id,
    created_at
  ),
  owner:profiles!properties_owner_id_fkey (
    id,
    full_name,
    email,
    phone,
    avatar_url,
    role
  )
`;

export async function fetchApprovedProperties(filters = {}) {
  if (!isSupabaseConfigured) return [];

  let query = supabase
    .from('properties')
    .select(PROPERTY_SELECT)
    .eq('approval_status', 'APPROVED');

  if (filters.city) {
    const term = filters.city.trim();
    if (term) {
      query = query.or(
        `city.ilike.%${term}%,province.ilike.%${term}%,district.ilike.%${term}%,property_name.ilike.%${term}%`
      );
    }
  }

  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category);
  }

  if (filters.rentalPeriod && filters.rentalPeriod !== 'all') {
    query = query.eq('rental_period', filters.rentalPeriod);
  }

  if (filters.availability && filters.availability !== 'all') {
    query = query.eq('availability_status', filters.availability);
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    query = query.gte('price', Number(filters.minPrice));
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    query = query.lte('price', Number(filters.maxPrice));
  }

  if (filters.guests && Number(filters.guests) > 1) {
    query = query.gte('capacity', Number(filters.guests));
  }

  if (filters.sortBy === 'price_asc') {
    query = query.order('price', { ascending: true });
  } else if (filters.sortBy === 'price_desc') {
    query = query.order('price', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;
  if (error) throw error;

  let results = data || [];

  // Filter client-side for JSONB facilities array & minimum average rating
  if (Array.isArray(filters.facilities) && filters.facilities.length > 0) {
    results = results.filter((prop) => {
      const propFacs = Array.isArray(prop.facilities) ? prop.facilities : [];
      return filters.facilities.every((f) => propFacs.includes(f));
    });
  }

  if (filters.minRating && Number(filters.minRating) > 0) {
    const threshold = Number(filters.minRating);
    results = results.filter((prop) => {
      const reviews = prop.reviews || [];
      if (reviews.length === 0) return false;
      const avg = reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length;
      return avg >= threshold;
    });
  }

  if (filters.sortBy === 'popular') {
    results = [...results].sort((a, b) => {
      const aScore = (a.reviews?.length || 0) * 10;
      const bScore = (b.reviews?.length || 0) * 10;
      return bScore - aScore;
    });
  }

  return results;
}

export async function fetchPropertyById(id) {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from('properties')
    .select(
      `
      *,
      property_images (
        id,
        image_url,
        image_type,
        is_primary,
        created_at
      ),
      reviews (
        id,
        rating,
        comment,
        user_id,
        created_at,
        reviewer:profiles!reviews_user_id_fkey (
          id,
          full_name,
          avatar_url
        )
      ),
      owner:profiles!properties_owner_id_fkey (
        id,
        full_name,
        email,
        phone,
        avatar_url,
        created_at
      )
    `
    )
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchPropertiesByIds(ids = []) {
  if (!isSupabaseConfigured || !ids.length) return [];

  const { data, error } = await supabase
    .from('properties')
    .select(PROPERTY_SELECT)
    .in('id', ids)
    .eq('approval_status', 'APPROVED');

  if (error) throw error;
  return data || [];
}

export async function fetchOwnerProperties(ownerId) {
  if (!isSupabaseConfigured || !ownerId) return [];

  const { data, error } = await supabase
    .from('properties')
    .select(PROPERTY_SELECT)
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createProperty(payload) {
  const { data, error } = await supabase
    .from('properties')
    .insert({
      ...payload,
      approval_status: 'PENDING REVIEW',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProperty(propertyId, payload) {
  const { data, error } = await supabase
    .from('properties')
    .update(payload)
    .eq('id', propertyId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProperty(propertyId) {
  const { error } = await supabase.from('properties').delete().eq('id', propertyId);
  if (error) throw error;
}

export async function insertPropertyImages(imageRows) {
  if (!imageRows.length) return [];
  const { data, error } = await supabase
    .from('property_images')
    .insert(imageRows)
    .select();

  if (error) throw error;
  return data || [];
}

export async function deletePropertyImage(imageId) {
  const { error } = await supabase.from('property_images').delete().eq('id', imageId);
  if (error) throw error;
}
