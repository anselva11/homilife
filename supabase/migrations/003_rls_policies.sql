-- =============================================================================
-- HOMILIFE — 003: Row Level Security (RLS) Policies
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
