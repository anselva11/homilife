# HOMILIFE — Accommodation Booking Marketplace

**Find Your Place. Live Your Life.**

HOMILIFE is a full-stack Indonesian accommodation booking and property listing marketplace built with **React**, **Tailwind CSS**, **Framer Motion**, **Leaflet**, and **Supabase** (PostgreSQL, Authentication, Row Level Security, and Storage).

---

## Key Features

- **Public Marketplace**:
  - Hospitality-focused Homepage with Hero Search Panel, 6 Accommodation Categories (*Kost, Hotels, Houses, Apartments, Villas, Homestays*), 8 Popular Indonesian Destinations (*Jakarta, Bandung, Bali, Surabaya, Yogyakarta, Semarang, Malang, Medan*), and live Supabase-backed Recommended Accommodations.
  - Comprehensive Explore & Search page with filters for destination, category, IDR price range, ratings, availability, facilities, sorting, and an interactive Leaflet map view.
  - Rich Property Detail page with gallery, nightly/monthly/yearly rate plans, check-in/out & house rules, map coordinates, booking request calculator, owner inquiry messaging, wishlist toggle, and guest reviews.
- **Role-Based Authentication (Supabase Auth)**:
  - Customer & Property Owner registration (full name, email, phone, password), email verification, login, persistent sessions, and password reset.
  - Protected routes with separate dashboards for **Customers** (`/dashboard`), **Property Owners** (`/owner-dashboard`), and **Administrators** (`/admin`).
- **Property Partner Onboarding & Moderation**:
  - Dedicated **List Your Property** (`/list-property`) workflow with multi-section property registration, Google Maps coordinate extraction, and multi-category photo uploads (`main`, `interior`, `exterior`, `additional`) to Supabase Storage.
  - All new submissions start as `PENDING REVIEW` and become publicly visible only after Administrator approval.

---

## Project Structure

```text
├── Assets/                        # Original brand assets
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_functions_and_triggers.sql
│       ├── 003_rls_policies.sql
│       └── 004_storage_buckets.sql
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── booking/               # SearchBar
│   │   ├── common/                # BrandLogo, ProtectedRoute, SafeImage, StatusBadge, MotionPrimitives
│   │   ├── forms/                 # PropertyForm
│   │   ├── navigation/            # Navbar, Footer
│   │   └── property/              # PropertyCard, PropertyMap
│   ├── context/                   # AuthContext
│   ├── hooks/                     # useRecentlyViewed
│   ├── layouts/                   # MainLayout
│   ├── pages/                     # Home, Explore, PropertyDetail, Login, Register, ListProperty, Dashboards
│   ├── services/                  # supabase.js, propertiesService.js, bookingsService.js, storageService.js, adminService.js
│   ├── utils/                     # constants.js, formatters.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── package.json
```

---

## Local Setup & Supabase Configuration

### 1. Install Dependencies

```bash
npm install
```

### 2. Create a Supabase Project & Run SQL Migrations

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** in the Supabase Dashboard and run the migration scripts in exact order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_functions_and_triggers.sql`
   3. `supabase/migrations/003_rls_policies.sql`
   4. `supabase/migrations/004_storage_buckets.sql`
3. In **Authentication -> URL Configuration**, add your local/production URLs (e.g. `http://localhost:5173/**`) to Redirect URLs so email verification and password reset links work seamlessly.

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your Supabase public credentials (from **Project Settings -> API**):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

> **Security Notice:** Never place the Supabase `service_role` key in `.env` or frontend code. All authorization is enforced in PostgreSQL via Row Level Security (`003_rls_policies.sql`) and database triggers (`002_functions_and_triggers.sql`).

### 4. Create Your First Administrator Account

For security, client-side registration only allows `customer` or `owner` roles. To promote an account to `admin`:

1. Sign up normally through `/register`.
2. In the Supabase Dashboard **SQL Editor**, run:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

3. Log in and navigate to `/admin`.

### 5. Run Development Server

```bash
npm run dev
```

---

## Production Build & Deployment

Build the optimized static bundle:

```bash
npm run build
```

Deploy the `dist/` folder to **Vercel**, **Netlify**, or **Cloudflare Pages**:
- Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting provider's environment settings.
- Add a SPA fallback rewrite rule (`/* -> /index.html`) so direct routes like `/explore`, `/list-property`, and `/properties/:id` resolve properly.
- Add your production domain to **Supabase Authentication -> URL Configuration -> Site URL & Redirect URLs**.
