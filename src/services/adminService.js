import { supabase, isSupabaseConfigured } from './supabase';

export async function fetchAdminOverview() {
  if (!isSupabaseConfigured) {
    return {
      profiles: [],
      properties: [],
      bookings: [],
      reviews: [],
    };
  }

  const [profilesRes, propertiesRes, bookingsRes, reviewsRes] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase
      .from('properties')
      .select(
        `
        *,
        property_images (id, image_url, image_type, is_primary),
        owner:profiles!properties_owner_id_fkey (id, full_name, email, phone)
      `
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('bookings')
      .select(
        `
        *,
        customer:profiles!bookings_customer_id_fkey (id, full_name, email),
        property:properties (id, property_name, city)
      `
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('reviews')
      .select(
        `
        *,
        reviewer:profiles!reviews_user_id_fkey (id, full_name, email),
        property:properties (id, property_name)
      `
      )
      .order('created_at', { ascending: false }),
  ]);

  if (profilesRes.error) throw profilesRes.error;
  if (propertiesRes.error) throw propertiesRes.error;
  if (bookingsRes.error) throw bookingsRes.error;
  if (reviewsRes.error) throw reviewsRes.error;

  return {
    profiles: profilesRes.data || [],
    properties: propertiesRes.data || [],
    bookings: bookingsRes.data || [],
    reviews: reviewsRes.data || [],
  };
}

export async function adminUpdatePropertyApproval(propertyId, approvalStatus, rejectionReason = null) {
  const { data, error } = await supabase
    .from('properties')
    .update({
      approval_status: approvalStatus,
      rejection_reason: approvalStatus === 'REJECTED' ? rejectionReason : null,
    })
    .eq('id', propertyId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function adminToggleUserSuspension(userId, isSuspended) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ is_suspended: isSuspended })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function adminUpdateUserRole(userId, role) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function adminDeleteReview(reviewId) {
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) throw error;
}
