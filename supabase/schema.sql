-- ========================================================
-- ETKİNLİK VE DÜĞÜN FOTOĞRAF TOPLAMA SAAS - SUPABASE SCHEMA
-- Lisanslama & Paket (Tier) Mimarisi Eklenmiş Güncel Sürüm
-- ========================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. LICENSES TABLOSU (Etsy Lisans Anahtarları)
CREATE TABLE IF NOT EXISTS public.licenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_key TEXT NOT NULL UNIQUE,
    package_type TEXT NOT NULL DEFAULT 'wedding' CHECK (package_type IN ('starter', 'newyear', 'wedding', 'corporate', 'mega_bundle')),
    is_used BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    used_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_licenses_key ON public.licenses(license_key);

-- 3. EVENTS TABLOSU
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    admin_password TEXT NOT NULL,
    license_id UUID REFERENCES public.licenses(id),
    package_type TEXT NOT NULL DEFAULT 'wedding' CHECK (package_type IN ('starter', 'newyear', 'wedding', 'corporate', 'mega_bundle')),
    theme_settings JSONB NOT NULL DEFAULT '{
        "primaryColor": "#d4af37",
        "secondaryColor": "#f3e5ab",
        "tertiaryColor": "#1e293b",
        "backgroundColor": "#080c16",
        "textColor": "#ffffff",
        "welcomeTitle": "Hoş Geldiniz!",
        "welcomeMessage": "Bu unutulmaz günümüzden yakaladığınız en güzel kareleri bizimle paylaşın.",
        "buttonColor": "#d4af37",
        "buttonTextColor": "#000000",
        "accentColor": "#f3e5ab",
        "fontFamily": "Great Vibes",
        "backgroundType": "image",
        "backgroundBlur": 5,
        "requireModeration": false
    }'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Slug aramalarını roket hızına çıkarmak için index
CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events(slug);

-- 4. PHOTOS TABLOSU
CREATE TABLE IF NOT EXISTS public.photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    uploader_name TEXT,
    caption TEXT,
    is_approved BOOLEAN NOT NULL DEFAULT true,
    is_flagged BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_photos_event_id_created_at ON public.photos(event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_approved ON public.photos(event_id, is_approved);

-- 5. REALTIME AKTİF ETME (Supabase Realtime yayını için)
ALTER PUBLICATION supabase_realtime ADD TABLE public.photos;

-- 6. ROW LEVEL SECURITY (RLS) POLİTİKALARI
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;

-- Licenses Politikaları
DROP POLICY IF EXISTS "Public licenses read access" ON public.licenses;
CREATE POLICY "Public licenses read access" ON public.licenses FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public licenses update access" ON public.licenses;
CREATE POLICY "Public licenses update access" ON public.licenses FOR UPDATE USING (true) WITH CHECK (true);

-- Events Politikaları
DROP POLICY IF EXISTS "Public events read access" ON public.events;
CREATE POLICY "Public events read access" ON public.events FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public events insert access" ON public.events;
CREATE POLICY "Public events insert access" ON public.events FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Events update access" ON public.events;
CREATE POLICY "Events update access" ON public.events FOR UPDATE USING (true) WITH CHECK (true);

-- Photos Politikaları
DROP POLICY IF EXISTS "Public photos read access" ON public.photos;
CREATE POLICY "Public photos read access" ON public.photos FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public photos insert access" ON public.photos;
CREATE POLICY "Public photos insert access" ON public.photos FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public photos delete access" ON public.photos;
CREATE POLICY "Public photos delete access" ON public.photos FOR DELETE USING (true);

-- 7. STORAGE BUCKET OLUŞTURMA (event-photos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-photos', 'event-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public photos upload access" ON storage.objects;
CREATE POLICY "Public photos upload access" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'event-photos');

DROP POLICY IF EXISTS "Public photos view access" ON storage.objects;
CREATE POLICY "Public photos view access" ON storage.objects FOR SELECT USING (bucket_id = 'event-photos');

-- 8. ÖRNEK TEST LİSANSLARI (Etsy Entegrasyon Denemeleri İçin)
INSERT INTO public.licenses (license_key, package_type, is_used)
VALUES 
  ('NY-2026-TEST', 'newyear', false),
  ('WED-2026-TEST', 'wedding', false),
  ('MEGA-2026-TEST', 'mega_bundle', false)
ON CONFLICT (license_key) DO NOTHING;
