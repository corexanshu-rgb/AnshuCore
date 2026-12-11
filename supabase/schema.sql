-- ============================================================================
-- ANSHUCORE SUPABASE SCHEMA (Free Tier Optimized: Postgres + Auth + Storage)
-- Run this script in your Supabase Dashboard > SQL Editor.
-- Zero fake sample records inserted: real projects & APKs are published in /hackertrac.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. SITE SETTINGS (All 10 CMS keys: layout_config, navigation, hero, services,
--    mainpuri_seo, quote_builder, about, apk_categories, profile, seo_legal)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. PROJECTS (Live Websites Gallery)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Web Platform',
  year TEXT NOT NULL DEFAULT '2026',
  summary TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  live_url TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. APKS (Public APK Vault Metadata)
CREATE TABLE IF NOT EXISTS public.apks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Utilities',
  version TEXT NOT NULL DEFAULT '1.0.0',
  size_formatted TEXT NOT NULL DEFAULT '15 MB',
  download_count INTEGER NOT NULL DEFAULT 0,
  icon_url TEXT NOT NULL DEFAULT '',
  screenshots JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  changelog JSONB NOT NULL DEFAULT '[]'::jsonb,
  min_android TEXT NOT NULL DEFAULT '7.0 and up',
  age_rating TEXT NOT NULL DEFAULT 'Rated for 3+',
  developer TEXT NOT NULL DEFAULT 'AnshuCore',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. APK SOURCES (Strictly Private — Zero Public RLS Access)
CREATE TABLE IF NOT EXISTS public.apk_sources (
  apk_id UUID PRIMARY KEY REFERENCES public.apks(id) ON DELETE CASCADE,
  download_source_url TEXT NOT NULL DEFAULT '',
  github_repo_private TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. ENQUIRIES (Quote Builder, Contact Page, Quick Support Drawer)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL DEFAULT 'contact' CHECK (source IN ('quote', 'contact', 'support')),
  name TEXT NOT NULL CHECK (char_length(name) <= 120),
  email TEXT NOT NULL CHECK (char_length(email) <= 160),
  phone TEXT NOT NULL DEFAULT '' CHECK (char_length(phone) <= 32),
  service TEXT NOT NULL DEFAULT 'General Enquiry' CHECK (char_length(service) <= 120),
  timeline TEXT NOT NULL DEFAULT '' CHECK (char_length(timeline) <= 120),
  subject TEXT NOT NULL DEFAULT '' CHECK (char_length(subject) <= 200),
  message TEXT NOT NULL CHECK (char_length(message) <= 4000),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Replied', 'Archived')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. REVIEWS (Moderated User Feedback)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  apk_slug TEXT NOT NULL,
  apk_name TEXT NOT NULL DEFAULT '',
  user_name TEXT NOT NULL CHECK (char_length(user_name) <= 80),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK (char_length(comment) <= 800),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. DAILY ANALYTICS (First-Party Privacy-Safe Route Counters)
CREATE TABLE IF NOT EXISTS public.analytics_daily (
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  path TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apk_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings" ON public.site_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published projects" ON public.projects;
CREATE POLICY "Public read published projects" ON public.projects
  FOR SELECT USING (published = true);

DROP POLICY IF EXISTS "Public read published apks" ON public.apks;
CREATE POLICY "Public read published apks" ON public.apks
  FOR SELECT USING (published = true);

DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
CREATE POLICY "Public read approved reviews" ON public.reviews
  FOR SELECT USING (status = 'Approved');

-- ============================================================================
-- ATOMIC RPC FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.increment_apk_download(target_slug TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.apks
  SET download_count = COALESCE(download_count, 0) + 1
  WHERE slug = target_slug AND published = true;
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_page_view(target_path TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.analytics_daily (day, path, views)
  VALUES (CURRENT_DATE, left(target_path, 200), 1)
  ON CONFLICT (day, path)
  DO UPDATE SET views = public.analytics_daily.views + 1;
END;
$$;

-- ============================================================================
-- STORAGE BUCKET (anshucore-assets)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('anshucore-assets', 'anshucore-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read anshucore-assets" ON storage.objects;
CREATE POLICY "Public read anshucore-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'anshucore-assets');
