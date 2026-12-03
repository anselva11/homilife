import { supabase, isSupabaseConfigured } from './supabase';

export async function createBooking(payload) {
  const { data, error } = await supabase
    .from('bookings')
    .insert(payload)
    .select(
      `
      *,
      property:properties (
        id,
        property_name,
        city,
        province,
        category,
        price,
        rental_period,
        property_images (id, image_url, is_primary)
      )
    `
    )
    .single();

  if (error) throw error;
  return data;
}

export async function fetchCustomerBookings(customerId) {
  if (!isSupabaseConfigured || !customerId) return [];

  const { data, error } = await supabase
    .from('bookings')
    .select(
      `
      *,
      property:properties (
        id,
        property_name,
        city,
        province,
        category,
        price,
        rental_period,
        property_images (id, image_url, is_primary)
      )
    `
    )
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchOwnerBookings(ownerId) {
  if (!isSupabaseConfigured || !ownerId) return [];

  const { data, error } = await supabase
    .from('bookings')
    .select(
      `
      *,
      customer:profiles!bookings_customer_id_fkey (
        id,
        full_name,
        email,
        phone
      ),
      property:properties!inner (
        id,
        owner_id,
        property_name,
        city,
        category,
        rental_period
      )
    `
    )
    .eq('property.owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateBookingStatus(bookingId, updates) {
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchFavorites(userId) {
  if (!isSupabaseConfigured || !userId) return [];

  const { data, error } = await supabase
    .from('favorites')
    .select(
      `
      id,
      property_id,
      created_at,
      property:properties (
        *,
        property_images (id, image_url, is_primary),
        reviews (id, rating)
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function toggleFavorite(userId, propertyId, currentlyFavorited) {
  if (currentlyFavorited) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('property_id', propertyId);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase
    .from('favorites')
    .insert({ user_id: userId, property_id: propertyId });
  if (error) throw error;
  return true;
}

export async function createReview(payload) {
  const { data, error } = await supabase
    .from('reviews')
    .insert(payload)
    .select(
      `
      *,
      reviewer:profiles!reviews_user_id_fkey (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .single();

  if (error) throw error;
  return data;
}

export async function fetchCustomerReviews(userId) {
  if (!isSupabaseConfigured || !userId) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select(
      `
      *,
      property:properties (
        id,
        property_name,
        city,
        category
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createInquiry(payload) {
  const { data, error } = await supabase
    .from('inquiries')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchOwnerInquiries(ownerId) {
  if (!isSupabaseConfigured || !ownerId) return [];

  const { data, error } = await supabase
    .from('inquiries')
    .select(
      `
      *,
      customer:profiles!inquiries_customer_id_fkey (
        id,
        full_name,
        email,
        phone
      ),
      property:properties!inner (
        id,
        owner_id,
        property_name
      )
    `
    )
    .eq('property.owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function replyToInquiry(inquiryId, ownerReply) {
  const { data, error } = await supabase
    .from('inquiries')
    .update({
      owner_reply: ownerReply,
      inquiry_status: 'replied',
    })
    .eq('id', inquiryId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
