import { supabase } from './supabase';

/**
 * Upload a single property image to Supabase Storage bucket `property-images`
 * inside `<userId>/<propertyId>/<timestamp>-<sanitizedName>`.
 */
export async function uploadPropertyImage(file, userId, propertyId) {
  if (!file) throw new Error('No file provided.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const path = `${userId}/${propertyId}/${Date.now()}-${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('property-images')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('property-images').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Upload user avatar image to `avatars` bucket inside `<userId>/<timestamp>.<ext>`.
 */
export async function uploadUserAvatar(file, userId) {
  if (!file) throw new Error('No file provided.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return data.publicUrl;
}
