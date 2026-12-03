-- =============================================================================
-- HOMILIFE ??001: Initial Database Schema
-- =============================================================================
-- Run these migrations in order (001 -> 002 -> 003 -> 004) in your Supabase SQL
-- Editor or via the Supabase CLI (`supabase db push`).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. profiles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'owner', 'admin')),
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. properties
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('kost', 'hotel', 'house', 'apartment', 'villa', 'homestay')),
  description TEXT NOT NULL,
  owner_name TEXT,
  contact_number TEXT,
  contact_email TEXT,
  country TEXT NOT NULL DEFAULT 'Indonesia',
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  full_address TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  price NUMERIC(14, 2) NOT NULL CHECK (price >= 0),
  price_monthly NUMERIC(14, 2) CHECK (price_monthly IS NULL OR price_monthly >= 0),
  price_yearly NUMERIC(14, 2) CHECK (price_yearly IS NULL OR price_yearly >= 0),
  rental_period TEXT NOT NULL CHECK (rental_period IN ('night', 'month', 'year')),
  room_count INTEGER NOT NULL DEFAULT 1 CHECK (room_count >= 1),
  bathroom_count INTEGER NOT NULL DEFAULT 1 CHECK (bathroom_count >= 1),
  capacity INTEGER NOT NULL DEFAULT 1 CHECK (capacity >= 1),
  property_size NUMERIC(10, 2) CHECK (property_size IS NULL OR property_size >= 0),
  facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  rules TEXT,
  check_in_rules TEXT,
  check_out_rules TEXT,
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'unavailable', 'booked')),
  approval_status TEXT NOT NULL DEFAULT 'PENDING REVIEW' CHECK (approval_status IN ('PENDING REVIEW', 'APPROVED', 'REJECTED')),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. property_images
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT NOT NULL DEFAULT 'additional' CHECK (image_type IN ('main', 'interior', 'exterior', 'additional')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. bookings
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guest_count INTEGER NOT NULL DEFAULT 1 CHECK (guest_count >= 1),
  rental_period TEXT NOT NULL DEFAULT 'night' CHECK (rental_period IN ('night', 'month', 'year')),
  total_price NUMERIC(14, 2) NOT NULL CHECK (total_price >= 0),
  booking_status TEXT NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled', 'completed', 'rejected')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  special_requests TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT check_dates_valid CHECK (check_out > check_in)
);

-- -----------------------------------------------------------------------------
-- 5. favorites
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, property_id)
);

-- -----------------------------------------------------------------------------
-- 6. reviews
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 7. inquiries
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  inquiry_status TEXT NOT NULL DEFAULT 'open' CHECK (inquiry_status IN ('open', 'replied', 'closed')),
  owner_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Indexes for query performance
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_properties_owner_id ON public.properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_properties_city ON public.properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_category ON public.properties(category);
CREATE INDEX IF NOT EXISTS idx_properties_approval_status ON public.properties(approval_status);
CREATE INDEX IF NOT EXISTS idx_properties_availability_status ON public.properties(availability_status);
CREATE INDEX IF NOT EXISTS idx_properties_price ON public.properties(price);
CREATE INDEX IF NOT EXISTS idx_property_images_property_id ON public.property_images(property_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_property_id ON public.bookings(property_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_property_id ON public.reviews(property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_property_id ON public.inquiries(property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_customer_id ON public.inquiries(customer_id);
-- =============================================================================
-- HOMILIFE ??002: Functions & Triggers
-- =============================================================================

-- Automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Check if current authenticated user is an active administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_suspended = FALSE
  );
$$;

-- Check that current authenticated user is not suspended
CREATE OR REPLACE FUNCTION public.is_not_suspended()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT COALESCE(
    (SELECT is_suspended FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

-- Automatically provision profile row when a new auth user signs up.
-- Only 'customer' or 'owner' may be chosen at signup; 'admin' must be granted
-- out-of-band directly in the database.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  safe_role TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'customer');
  IF requested_role IN ('customer', 'owner') THEN
    safe_role := requested_role;
  ELSE
    safe_role := 'customer';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'phone'), ''),
    safe_role
  )
  ON CONFLICT (id) DO UPDATE
  SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Prevent non-admin users from escalating their role or suspension state
CREATE OR REPLACE FUNCTION public.guard_profile_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      -- Allow a customer to upgrade to owner, but never self-promote to admin
      IF NOT (OLD.role = 'customer' AND NEW.role = 'owner') THEN
        RAISE EXCEPTION 'Only administrators can assign or change this role.';
      END IF;
    END IF;
    IF NEW.is_suspended IS DISTINCT FROM OLD.is_suspended THEN
      RAISE EXCEPTION 'Only administrators can change account suspension status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_changes ON public.profiles;
CREATE TRIGGER trg_guard_profile_changes
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_changes();

-- Prevent non-admin users from self-approving properties
CREATE OR REPLACE FUNCTION public.guard_property_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT public.is_admin() THEN
      NEW.approval_status := 'PENDING REVIEW';
      NEW.rejection_reason := NULL;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NOT public.is_admin() THEN
      IF NEW.approval_status IS DISTINCT FROM OLD.approval_status THEN
        -- Owners cannot self-approve or reject
        IF NEW.approval_status <> 'PENDING REVIEW' THEN
          RAISE EXCEPTION 'Only administrators can approve or reject property listings.';
        END IF;
      END IF;
      NEW.rejection_reason := OLD.rejection_reason;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_property_approval ON public.properties;
CREATE TRIGGER trg_guard_property_approval
  BEFORE INSERT OR UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_property_approval();
-- =============================================================================
-- HOMILIFE ??003: Row Level Security (RLS) Policies
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- profiles policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read basic profile info" ON public.profiles;
CREATE POLICY "Public can read basic profile info"
  ON public.profiles FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id OR public.is_admin())
  WITH CHECK ((select auth.uid()) = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id AND role IN ('customer', 'owner'));

-- -----------------------------------------------------------------------------
-- properties policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view approved properties" ON public.properties;
CREATE POLICY "Public can view approved properties"
  ON public.properties FOR SELECT
  USING (
    approval_status = 'APPROVED'
    OR owner_id = auth.uid()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Owners can create their own properties" ON public.properties;
CREATE POLICY "Owners can create their own properties"
  ON public.properties FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id
    AND public.is_not_suspended()
    AND approval_status = 'PENDING REVIEW'
  );

DROP POLICY IF EXISTS "Owners and admins can update properties" ON public.properties;
CREATE POLICY "Owners and admins can update properties"
  ON public.properties FOR UPDATE
  USING (
    (auth.uid() = owner_id AND public.is_not_suspended())
    OR public.is_admin()
  )
  WITH CHECK (
    (auth.uid() = owner_id AND public.is_not_suspended())
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Owners and admins can delete properties" ON public.properties;
CREATE POLICY "Owners and admins can delete properties"
  ON public.properties FOR DELETE
  USING (
    auth.uid() = owner_id
    OR public.is_admin()
  );

-- -----------------------------------------------------------------------------
-- property_images policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view images of accessible properties" ON public.property_images;
CREATE POLICY "Public can view images of accessible properties"
  ON public.property_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_images.property_id
        AND (p.approval_status = 'APPROVED' OR p.owner_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Owners and admins can insert property images" ON public.property_images;
CREATE POLICY "Owners and admins can insert property images"
  ON public.property_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_images.property_id
        AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Owners and admins can update property images" ON public.property_images;
CREATE POLICY "Owners and admins can update property images"
  ON public.property_images FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_images.property_id
        AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Owners and admins can delete property images" ON public.property_images;
CREATE POLICY "Owners and admins can delete property images"
  ON public.property_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_images.property_id
        AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

-- -----------------------------------------------------------------------------
-- bookings policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Customers, property owners, and admins can view bookings" ON public.bookings;
CREATE POLICY "Customers, property owners, and admins can view bookings"
  ON public.bookings FOR SELECT
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = bookings.property_id AND p.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customers can create bookings for approved properties" ON public.bookings;
CREATE POLICY "Customers can create bookings for approved properties"
  ON public.bookings FOR INSERT
  WITH CHECK (
    customer_id = auth.uid()
    AND public.is_not_suspended()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = bookings.property_id
        AND p.approval_status = 'APPROVED'
        AND p.availability_status = 'available'
    )
  );

DROP POLICY IF EXISTS "Customers, property owners, and admins can update bookings" ON public.bookings;
CREATE POLICY "Customers, property owners, and admins can update bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (
    customer_id = (select auth.uid())
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = bookings.property_id AND p.owner_id = (select auth.uid())
    )
  )
  WITH CHECK (
    customer_id = (select auth.uid())
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = bookings.property_id AND p.owner_id = (select auth.uid())
    )
  );

-- -----------------------------------------------------------------------------
-- favorites policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites"
  ON public.favorites FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can add their own favorites" ON public.favorites;
CREATE POLICY "Users can add their own favorites"
  ON public.favorites FOR INSERT
  WITH CHECK (user_id = auth.uid() AND public.is_not_suspended());

DROP POLICY IF EXISTS "Users can remove their own favorites" ON public.favorites;
CREATE POLICY "Users can remove their own favorites"
  ON public.favorites FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- reviews policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view reviews on approved properties" ON public.reviews;
CREATE POLICY "Public can view reviews on approved properties"
  ON public.reviews FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Authenticated users can write their own reviews" ON public.reviews;
CREATE POLICY "Authenticated users can write their own reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND public.is_not_suspended()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = reviews.property_id AND p.approval_status = 'APPROVED'
    )
  );

DROP POLICY IF EXISTS "Users can update own reviews" ON public.reviews;
CREATE POLICY "Users can update own reviews"
  ON public.reviews FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users and admins can delete reviews" ON public.reviews;
CREATE POLICY "Users and admins can delete reviews"
  ON public.reviews FOR DELETE
  USING (user_id = auth.uid() OR public.is_admin());

-- -----------------------------------------------------------------------------
-- inquiries policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Participants and admins can view inquiries" ON public.inquiries;
CREATE POLICY "Participants and admins can view inquiries"
  ON public.inquiries FOR SELECT
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authenticated users can send inquiries" ON public.inquiries;
CREATE POLICY "Authenticated users can send inquiries"
  ON public.inquiries FOR INSERT
  WITH CHECK (
    customer_id = auth.uid()
    AND public.is_not_suspended()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.approval_status = 'APPROVED'
    )
  );

DROP POLICY IF EXISTS "Property owners and admins can update inquiry status" ON public.inquiries;
CREATE POLICY "Property owners and admins can update inquiry status"
  ON public.inquiries FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.owner_id = (select auth.uid())
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = inquiries.property_id AND p.owner_id = (select auth.uid())
    )
  );
-- =============================================================================
-- HOMILIFE ??004: Supabase Storage Buckets & Policies
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'property-images',
    'property-images',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'avatars',
    'avatars',
    TRUE,
    2097152, -- 2 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for property-images
DROP POLICY IF EXISTS "Public read property images" ON storage.objects;
CREATE POLICY "Public read property images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'property-images');

-- Owners can upload images into their own user-id prefix folder: <auth.uid()>/<filename>
DROP POLICY IF EXISTS "Authenticated users can upload own property images" ON storage.objects;
CREATE POLICY "Authenticated users can upload own property images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'property-images'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Owners and admins can update their own property images
DROP POLICY IF EXISTS "Owners and admins can update own property images" ON storage.objects;
CREATE POLICY "Owners and admins can update own property images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'property-images'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR public.is_admin()
    )
  )
  WITH CHECK (
    bucket_id = 'property-images'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR public.is_admin()
    )
  );

-- Owners and admins can delete their own property images
DROP POLICY IF EXISTS "Owners and admins can delete own property images" ON storage.objects;
CREATE POLICY "Owners and admins can delete own property images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'property-images'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR public.is_admin()
    )
  );

-- Public read access for avatars
DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'avatars');

-- Users can upload/update/delete only inside their own avatar folder: <auth.uid()>/<filename>
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
