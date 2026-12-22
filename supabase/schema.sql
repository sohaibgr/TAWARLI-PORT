-- =============================================================================
-- TAWARLI — Complete Supabase PostgreSQL Schema, RLS Policies & Storage Setup
-- =============================================================================
-- Mirrors the existing TAWARLI CMS data model 1:1 (firebase-blueprint.json &
-- src/types/cms.ts). Execute this entire script once in:
--   Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- SECURITY MODEL:
--   - Public visitors (anon/authenticated) can read published rows ONLY.
--   - Drafts (public.site_drafts and rows with status = 'draft') are admin-only.
--   - All INSERT / UPDATE / DELETE actions require a verified admin user.
--   - Primary owner email is strictly pinned to verified 'sohaibgourayi@gmail.com'.
--   - Never expose the Supabase service_role key in frontend code.
-- =============================================================================

-- 1. Automatic updated_at timestamp trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- 2. Admin Registry (matches /admins/{uid})
CREATE TABLE IF NOT EXISTS public.admins (
  uid uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE CHECK (char_length(email) BETWEEN 3 AND 200),
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Security Definer Helpers (immune to client-editable user_metadata spoofing)
CREATE OR REPLACE FUNCTION public.is_owner_email()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = auth.uid()
      AND lower(u.email) = 'sohaibgourayi@gmail.com'
      AND u.email_confirmed_at IS NOT NULL
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.is_owner_email()
    OR EXISTS (
      SELECT 1
      FROM public.admins a
      JOIN auth.users u ON u.id = a.uid
      WHERE a.uid = auth.uid()
        AND u.email_confirmed_at IS NOT NULL
    )
  );
$$;

REVOKE ALL ON FUNCTION public.is_owner_email() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_owner_email() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 4. Published Site Section Documents (matches /site_content/{docId})
CREATE TABLE IF NOT EXISTS public.site_content (
  id text PRIMARY KEY CHECK (id IN ('homepage', 'contact', 'founder', 'labels')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 5. Admin-Only Site Draft Documents (matches /site_drafts/{docId})
CREATE TABLE IF NOT EXISTS public.site_drafts (
  id text PRIMARY KEY CHECK (id IN ('homepage', 'contact', 'founder', 'labels')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 6. Services (matches /services/{serviceId})
CREATE TABLE IF NOT EXISTS public.services (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,64}$'),
  index text NOT NULL CHECK (char_length(index) BETWEEN 1 AND 8),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  locales jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(locales) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 7. Portfolio Projects (matches /projects/{projectId})
CREATE TABLE IF NOT EXISTS public.projects (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_demo boolean NOT NULL DEFAULT false,
  category text NOT NULL CHECK (category IN ('websites', 'marketing', 'design', 'ecommerce', 'applications')),
  related_service text NOT NULL CHECK (related_service IN ('web', 'marketing', 'design', 'media-buying', 'ecommerce', 'mobile', 'digital-products')),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 500),
  image text NOT NULL DEFAULT '' CHECK (char_length(image) <= 1200 AND (image = '' OR image ~ '^(https://|/assets/|/src/assets/)')),
  image_path text NOT NULL DEFAULT '' CHECK (char_length(image_path) <= 500),
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(gallery) = 'array' AND jsonb_array_length(gallery) <= 12),
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(technologies) = 'array' AND jsonb_array_length(technologies) <= 20),
  live_url text NOT NULL DEFAULT '' CHECK (char_length(live_url) <= 600 AND (live_url = '' OR live_url ~ '^https?://')),
  category_label jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(category_label) = 'object'),
  title jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(title) = 'object'),
  short_description jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(short_description) = 'object'),
  overview jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(overview) = 'object'),
  deliverables jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(deliverables) = 'object'),
  image_alt jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(image_alt) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 8. Academic Qualifications (matches /qualifications/{id} — strictly text cards, NO images)
CREATE TABLE IF NOT EXISTS public.qualifications (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  index text NOT NULL CHECK (char_length(index) BETWEEN 1 AND 8),
  icon text NOT NULL CHECK (icon IN ('accounting', 'auditing', 'startup')),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  level_label jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(level_label) = 'object'),
  title_ar text NOT NULL DEFAULT '' CHECK (char_length(title_ar) <= 240),
  title_en text NOT NULL DEFAULT '' CHECK (char_length(title_en) <= 240),
  title_fr text NOT NULL DEFAULT '' CHECK (char_length(title_fr) <= 240),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 9. Professional Certifications (matches /certifications/{id})
CREATE TABLE IF NOT EXISTS public.certifications (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  organization text NOT NULL DEFAULT '' CHECK (char_length(organization) <= 200),
  organization_mark text NOT NULL DEFAULT 'CERT' CHECK (char_length(organization_mark) <= 40),
  title_ar text NOT NULL DEFAULT '' CHECK (char_length(title_ar) <= 240),
  title_en text NOT NULL DEFAULT '' CHECK (char_length(title_en) <= 240),
  title_fr text NOT NULL DEFAULT '' CHECK (char_length(title_fr) <= 240),
  completion_date jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(completion_date) = 'object'),
  holder text NOT NULL DEFAULT '' CHECK (char_length(holder) <= 200),
  image text NOT NULL DEFAULT '' CHECK (char_length(image) <= 1200 AND (image = '' OR image ~ '^(https://|/assets/|/src/assets/)')),
  image_path text NOT NULL DEFAULT '' CHECK (char_length(image_path) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 10. Entrepreneurial Ventures (matches /ventures/{id})
CREATE TABLE IF NOT EXISTS public.ventures (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  index text NOT NULL CHECK (char_length(index) BETWEEN 1 AND 8),
  icon text NOT NULL CHECK (icon IN ('tawarli', 'audit')),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  role_label jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(role_label) = 'object'),
  venture_name text NOT NULL DEFAULT '' CHECK (char_length(venture_name) <= 120),
  venture_subtitle text NOT NULL DEFAULT '' CHECK (char_length(venture_subtitle) <= 180),
  title_ar text NOT NULL DEFAULT '' CHECK (char_length(title_ar) <= 240),
  title_en text NOT NULL DEFAULT '' CHECK (char_length(title_en) <= 240),
  title_fr text NOT NULL DEFAULT '' CHECK (char_length(title_fr) <= 240),
  description jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(description) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL
);

-- 11. Indexes for fast public queries
CREATE INDEX IF NOT EXISTS idx_site_content_status ON public.site_content (status);
CREATE INDEX IF NOT EXISTS idx_services_status_order ON public.services (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_status_order ON public.projects (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_qualifications_status_order ON public.qualifications (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_certifications_status_order ON public.certifications (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_ventures_status_order ON public.ventures (status, sort_order);

-- 12. updated_at triggers (idempotent)
DROP TRIGGER IF EXISTS trg_site_content_updated_at ON public.site_content;
CREATE TRIGGER trg_site_content_updated_at BEFORE UPDATE ON public.site_content FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_drafts_updated_at ON public.site_drafts;
CREATE TRIGGER trg_site_drafts_updated_at BEFORE UPDATE ON public.site_drafts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_qualifications_updated_at ON public.qualifications;
CREATE TRIGGER trg_qualifications_updated_at BEFORE UPDATE ON public.qualifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_certifications_updated_at ON public.certifications;
CREATE TRIGGER trg_certifications_updated_at BEFORE UPDATE ON public.certifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_ventures_updated_at ON public.ventures;
CREATE TRIGGER trg_ventures_updated_at BEFORE UPDATE ON public.ventures FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. Enable Row Level Security on ALL tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ventures ENABLE ROW LEVEL SECURITY;

-- 14. RLS Policies: public.admins (owner manages; admins can read own record)
DROP POLICY IF EXISTS admins_select ON public.admins;
CREATE POLICY admins_select ON public.admins
  FOR SELECT USING (public.is_owner_email() OR uid = auth.uid());

DROP POLICY IF EXISTS admins_insert ON public.admins;
CREATE POLICY admins_insert ON public.admins
  FOR INSERT WITH CHECK (public.is_owner_email());

DROP POLICY IF EXISTS admins_update ON public.admins;
CREATE POLICY admins_update ON public.admins
  FOR UPDATE USING (public.is_owner_email()) WITH CHECK (public.is_owner_email());

DROP POLICY IF EXISTS admins_delete ON public.admins;
CREATE POLICY admins_delete ON public.admins
  FOR DELETE USING (public.is_owner_email());

-- 15. RLS Policies: public.site_drafts (strictly admin-only)
DROP POLICY IF EXISTS site_drafts_select ON public.site_drafts;
CREATE POLICY site_drafts_select ON public.site_drafts
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS site_drafts_insert ON public.site_drafts;
CREATE POLICY site_drafts_insert ON public.site_drafts
  FOR INSERT WITH CHECK (public.is_admin() AND updated_by = auth.uid());

DROP POLICY IF EXISTS site_drafts_update ON public.site_drafts;
CREATE POLICY site_drafts_update ON public.site_drafts
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin() AND updated_by = auth.uid());

DROP POLICY IF EXISTS site_drafts_delete ON public.site_drafts;
CREATE POLICY site_drafts_delete ON public.site_drafts
  FOR DELETE USING (public.is_admin());

-- 16. Helper loop for public-read (published only) / admin-write CMS tables
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'site_content',
    'services',
    'projects',
    'qualifications',
    'certifications',
    'ventures'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I_select ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_select ON public.%I FOR SELECT USING (status = ''published'' OR public.is_admin())',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I_insert ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_insert ON public.%I FOR INSERT WITH CHECK (public.is_admin() AND updated_by = auth.uid())',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I_update ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_update ON public.%I FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin() AND updated_by = auth.uid())',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I_delete ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_delete ON public.%I FOR DELETE USING (public.is_admin())',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- 17. Supabase Storage Bucket & Policies (public read, admin-only write, 10 MB image cap)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tawarli-media',
  'tawarli-media',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "tawarli_media_public_read" ON storage.objects;
CREATE POLICY "tawarli_media_public_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'tawarli-media');

DROP POLICY IF EXISTS "tawarli_media_admin_insert" ON storage.objects;
CREATE POLICY "tawarli_media_admin_insert" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'tawarli-media'
    AND public.is_admin()
    AND name ~ '^(projects|founder|certificates|assets)/'
  );

DROP POLICY IF EXISTS "tawarli_media_admin_update" ON storage.objects;
CREATE POLICY "tawarli_media_admin_update" ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'tawarli-media' AND public.is_admin())
  WITH CHECK (
    bucket_id = 'tawarli-media'
    AND public.is_admin()
    AND name ~ '^(projects|founder|certificates|assets)/'
  );

DROP POLICY IF EXISTS "tawarli_media_admin_delete" ON storage.objects;
CREATE POLICY "tawarli_media_admin_delete" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'tawarli-media' AND public.is_admin());

-- =============================================================================
-- End of TAWARLI Supabase Migration Script
-- =============================================================================
