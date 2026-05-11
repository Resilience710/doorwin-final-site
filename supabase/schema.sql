-- ════════════════════════════════════════════════════════
-- Doorwin Supabase Database Schema
-- Run this in Supabase SQL Editor (supabase.com → SQL Editor)
-- ════════════════════════════════════════════════════════

-- 1. Analytics snapshots — cached data from App Store / Google Play
CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  snapshot_type TEXT NOT NULL,        -- 'downloads' | 'revenue' | 'reviews' | 'conversion' | 'growth' | 'full'
  data JSONB NOT NULL,                -- The full analytics data blob
  period_days INTEGER DEFAULT 90,
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 hour')
);

CREATE INDEX IF NOT EXISTS idx_snapshots_type ON analytics_snapshots(snapshot_type);
CREATE INDEX IF NOT EXISTS idx_snapshots_expires ON analytics_snapshots(expires_at);

-- 2. Daily downloads — granular daily data
CREATE TABLE IF NOT EXISTS daily_downloads (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  date DATE NOT NULL,
  ios INTEGER DEFAULT 0,
  android INTEGER DEFAULT 0,
  total INTEGER DEFAULT 0,
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

CREATE INDEX IF NOT EXISTS idx_downloads_date ON daily_downloads(date);

-- 3. Daily revenue
CREATE TABLE IF NOT EXISTS daily_revenue (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  date DATE NOT NULL,
  ios_revenue NUMERIC(12,2) DEFAULT 0,
  android_revenue NUMERIC(12,2) DEFAULT 0,
  total_revenue NUMERIC(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'TRY',
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

CREATE INDEX IF NOT EXISTS idx_revenue_date ON daily_revenue(date);

-- 4. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  platform TEXT NOT NULL,             -- 'ios' | 'android'
  review_id TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT,
  author TEXT,
  date DATE NOT NULL,
  country TEXT,
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(platform, review_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_date ON reviews(date);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- 5. Subscribers (newsletter signups)
CREATE TABLE IF NOT EXISTS subscribers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'unknown',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Contact form submissions
CREATE TABLE IF NOT EXISTS contacts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Sync log — track when syncs happen
CREATE TABLE IF NOT EXISTS sync_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sync_type TEXT NOT NULL,            -- 'full' | 'downloads' | 'revenue' | 'reviews'
  status TEXT NOT NULL,               -- 'started' | 'completed' | 'failed'
  records_synced INTEGER DEFAULT 0,
  duration_ms INTEGER,
  error_message TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 8. Blog posts metadata (for production — replaces file-based blog)
CREATE TABLE IF NOT EXISTS blog_posts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'Rehber',
  locale TEXT DEFAULT 'tr',
  cover_image TEXT,
  tags TEXT[] DEFAULT '{}',
  author TEXT DEFAULT 'Doorwin Ekibi',
  author_role TEXT DEFAULT 'Pencere & Kapı Uzmanları',
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_locale ON blog_posts(locale);
CREATE INDEX IF NOT EXISTS idx_blog_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);

-- 9. Admin notification preferences (per user)
CREATE TABLE IF NOT EXISTS admin_notification_settings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  settings JSONB NOT NULL DEFAULT '[]'::jsonb,
  email_enabled BOOLEAN DEFAULT FALSE,
  email_address TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notif_settings_user ON admin_notification_settings(user_id);

-- ═══ Row Level Security (RLS) ═══
-- Enable RLS on all tables but allow service_role full access

ALTER TABLE analytics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notification_settings ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS by default, so no policies needed for server-side access.
-- If you want public read access to blog_posts:
CREATE POLICY "Public read blog_posts" ON blog_posts FOR SELECT USING (published = TRUE);
