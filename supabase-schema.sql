-- ============================================================
-- SOCIAL INTELLIGENCE PLATFORM — Supabase Database Schema
-- Version: 1.0 | March 2026
-- Run this in Supabase SQL Editor to set up the entire DB
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES (extends Supabase Auth)
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  company_name TEXT,
  role TEXT DEFAULT 'admin',
  avatar_url TEXT,
  notification_email TEXT,
  email_notifications BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- 2. BRANDS (הלקוחות/מותגים שלך)
-- ============================================================
CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  goals TEXT[], -- e.g., ['brand_awareness', 'leads', 'sales']
  social_profiles JSONB DEFAULT '{}',
  -- Example: {"instagram": "@castro", "tiktok": "@castro_il", "facebook": "CastroFashion"}
  website TEXT,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  last_research_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_brands_user ON brands(user_id);

-- ============================================================
-- 3. COMPETITORS (מתחרים שזוהו)
-- ============================================================
CREATE TABLE competitors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  website TEXT,
  social_handles JSONB DEFAULT '{}',
  -- Example: {"instagram": "@renuar", "tiktok": "@renuar_il", "facebook": "RenuarFashion"}
  strength_score DECIMAL(3,1), -- 1.0-10.0 calculated by AI
  category TEXT, -- 'direct', 'indirect', 'aspirational'
  discovery_method TEXT, -- 'google_search', 'social_search', 'manual'
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_competitors_brand ON competitors(brand_id);

-- ============================================================
-- 4. POSTS (פוסטים שנשלפו מהמתחרים)
-- ============================================================
CREATE TYPE platform_type AS ENUM ('instagram', 'tiktok', 'facebook');
CREATE TYPE post_type AS ENUM ('reel', 'carousel', 'single_image', 'single_video', 'story', 'text_post');

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  competitor_id UUID NOT NULL REFERENCES competitors(id) ON DELETE CASCADE,
  platform platform_type NOT NULL,
  post_type post_type NOT NULL,
  
  -- Content
  external_id TEXT, -- Platform's own post ID
  url TEXT,
  caption TEXT,
  hashtags TEXT[],
  media_urls TEXT[],
  thumbnail_url TEXT, -- For video analysis
  
  -- Engagement
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5,2), -- Calculated: (likes+comments+shares)/followers*100
  
  -- Metadata
  posted_at TIMESTAMPTZ,
  scraped_at TIMESTAMPTZ DEFAULT NOW(),
  is_analyzed BOOLEAN DEFAULT FALSE,
  raw_data JSONB, -- Full raw data from Apify
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_posts_competitor ON posts(competitor_id);
CREATE INDEX idx_posts_platform ON posts(platform);
CREATE INDEX idx_posts_posted_at ON posts(posted_at DESC);
CREATE UNIQUE INDEX idx_posts_external ON posts(competitor_id, platform, external_id);

-- ============================================================
-- 5. ANALYSES (ניתוחי AI לכל פוסט)
-- ============================================================
CREATE TABLE analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  
  -- Hook Analysis
  hook_type TEXT, -- 'question', 'statement', 'conflict', 'surprise', 'trend'
  hook_description TEXT,
  hook_score DECIMAL(3,1), -- 1-10
  
  -- Content Flow
  content_flow TEXT, -- 'story', 'tutorial', 'showcase', 'behind_scenes', 'ugc', 'promo'
  content_description TEXT,
  
  -- Visual Analysis
  visual_style TEXT, -- 'minimal', 'bold', 'aesthetic', 'raw', 'professional'
  visual_colors TEXT[], -- Dominant colors identified
  text_overlays JSONB, -- {"has_text": true, "headlines": ["..."], "style": "bold"}
  thumbnail_analysis TEXT,
  
  -- Ending/CTA
  ending_type TEXT, -- 'cta', 'question', 'cliffhanger', 'none'
  ending_description TEXT,
  
  -- Performance Assessment
  performance_score DECIMAL(3,1), -- 1-10 overall
  performance_reasoning TEXT,
  
  -- Key Insights
  key_insights JSONB, -- ["insight1", "insight2", ...]
  what_works TEXT,
  what_doesnt TEXT,
  
  -- Reference Value
  is_reference_worthy BOOLEAN DEFAULT FALSE,
  reference_reason TEXT,
  
  analyzed_at TIMESTAMPTZ DEFAULT NOW(),
  model_used TEXT DEFAULT 'claude-sonnet-4', -- Track which AI model
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analyses_post ON analyses(post_id);
CREATE INDEX idx_analyses_score ON analyses(performance_score DESC);

-- ============================================================
-- 6. REPORTS (דוחות מסקנות מרוכזים)
-- ============================================================
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  
  report_type TEXT DEFAULT 'competitor_analysis', -- 'competitor_analysis', 'trend_report', 'monthly_summary'
  title TEXT,
  
  -- Summary
  executive_summary TEXT,
  
  -- What Works
  top_performers JSONB, -- [{post_id, score, reason}, ...]
  success_patterns JSONB, -- [{pattern, frequency, examples}, ...]
  
  -- What Doesn't
  worst_performers JSONB, -- [{post_id, score, reason}, ...]
  failure_patterns JSONB,
  
  -- Trends
  identified_trends JSONB, -- [{trend, description, examples, recommendation}, ...]
  
  -- Content Gaps
  content_gaps JSONB, -- [{gap, description, opportunity, priority}, ...]
  
  -- References
  reference_posts JSONB, -- [{post_id, reason, how_to_adapt}, ...]
  
  -- Action Items
  recommendations JSONB, -- [{action, priority, effort, impact}, ...]
  
  -- Metadata
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  posts_analyzed INTEGER,
  competitors_included UUID[],
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reports_brand ON reports(brand_id);

-- ============================================================
-- 7. ALERTS (התראות מהסוכן)
-- ============================================================
CREATE TYPE alert_type AS ENUM (
  'new_campaign',     -- מתחרה העלה קמפיין חדש
  'new_format',       -- פורמט תוכן חדש שלא ראינו
  'trend_detected',   -- טרנד חדש בתחום
  'engagement_spike', -- קפיצה באנגייג'מנט
  'content_gap',      -- פער תוכן שזוהה
  'competitor_change' -- שינוי משמעותי אצל מתחרה
);

CREATE TYPE alert_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  
  alert_type alert_type NOT NULL,
  priority alert_priority DEFAULT 'medium',
  
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  
  -- Related data
  related_competitor_id UUID REFERENCES competitors(id),
  related_post_ids UUID[],
  details JSONB, -- Flexible additional data
  
  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  is_dismissed BOOLEAN DEFAULT FALSE,
  is_email_sent BOOLEAN DEFAULT FALSE,
  email_sent_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_brand ON alerts(brand_id);
CREATE INDEX idx_alerts_unread ON alerts(brand_id, is_read) WHERE is_read = FALSE;

-- ============================================================
-- 8. SCRAPE_JOBS (מעקב אחרי סריקות)
-- ============================================================
CREATE TYPE job_status AS ENUM ('pending', 'running', 'completed', 'failed');

CREATE TABLE scrape_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
  competitor_id UUID REFERENCES competitors(id) ON DELETE SET NULL,
  
  job_type TEXT NOT NULL, -- 'full_research', 'update_posts', 'monitor_check'
  status job_status DEFAULT 'pending',
  
  platform platform_type,
  apify_run_id TEXT, -- Track the Apify run
  
  posts_found INTEGER DEFAULT 0,
  posts_new INTEGER DEFAULT 0,
  posts_analyzed INTEGER DEFAULT 0,
  
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_scrape_jobs_brand ON scrape_jobs(brand_id);
CREATE INDEX idx_scrape_jobs_status ON scrape_jobs(status);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — כל משתמש רואה רק את שלו
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE scrape_jobs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Brands: users can only CRUD their own brands
CREATE POLICY "Users can view own brands" ON brands FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own brands" ON brands FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own brands" ON brands FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own brands" ON brands FOR DELETE USING (auth.uid() = user_id);

-- Competitors: access through brand ownership
CREATE POLICY "Users can view own competitors" ON competitors FOR SELECT 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert own competitors" ON competitors FOR INSERT 
  WITH CHECK (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own competitors" ON competitors FOR UPDATE 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own competitors" ON competitors FOR DELETE 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));

-- Posts: access through competitor -> brand chain
CREATE POLICY "Users can view own posts" ON posts FOR SELECT 
  USING (competitor_id IN (
    SELECT c.id FROM competitors c JOIN brands b ON c.brand_id = b.id WHERE b.user_id = auth.uid()
  ));

-- Analyses: access through post -> competitor -> brand chain
CREATE POLICY "Users can view own analyses" ON analyses FOR SELECT 
  USING (post_id IN (
    SELECT p.id FROM posts p 
    JOIN competitors c ON p.competitor_id = c.id 
    JOIN brands b ON c.brand_id = b.id 
    WHERE b.user_id = auth.uid()
  ));

-- Reports: access through brand
CREATE POLICY "Users can view own reports" ON reports FOR SELECT 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));

-- Alerts: access through brand
CREATE POLICY "Users can view own alerts" ON alerts FOR SELECT 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own alerts" ON alerts FOR UPDATE 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));

-- Scrape Jobs: access through brand
CREATE POLICY "Users can view own jobs" ON scrape_jobs FOR SELECT 
  USING (brand_id IN (SELECT id FROM brands WHERE user_id = auth.uid()));

-- ============================================================
-- SERVICE ROLE POLICIES (for Cron jobs / Edge Functions)
-- ============================================================
-- These allow the service role (used by backend) to insert/update all tables
CREATE POLICY "Service can insert posts" ON posts FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Service can update posts" ON posts FOR UPDATE USING (TRUE);
CREATE POLICY "Service can insert analyses" ON analyses FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Service can insert reports" ON reports FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Service can insert alerts" ON alerts FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Service can manage jobs" ON scrape_jobs FOR ALL USING (TRUE);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Get unread alerts count for dashboard
CREATE OR REPLACE FUNCTION get_unread_alerts_count(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER 
  FROM alerts a 
  JOIN brands b ON a.brand_id = b.id 
  WHERE b.user_id = p_user_id AND a.is_read = FALSE;
$$ LANGUAGE sql SECURITY DEFINER;

-- Get brand stats summary
CREATE OR REPLACE FUNCTION get_brand_stats(p_brand_id UUID)
RETURNS JSONB AS $$
  SELECT jsonb_build_object(
    'competitors_count', (SELECT COUNT(*) FROM competitors WHERE brand_id = p_brand_id AND is_active = TRUE),
    'posts_analyzed', (SELECT COUNT(*) FROM posts p JOIN competitors c ON p.competitor_id = c.id WHERE c.brand_id = p_brand_id AND p.is_analyzed = TRUE),
    'unread_alerts', (SELECT COUNT(*) FROM alerts WHERE brand_id = p_brand_id AND is_read = FALSE),
    'last_updated', (SELECT MAX(scraped_at) FROM posts p JOIN competitors c ON p.competitor_id = c.id WHERE c.brand_id = p_brand_id)
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_timestamp BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_brands_timestamp BEFORE UPDATE ON brands FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_competitors_timestamp BEFORE UPDATE ON competitors FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- DONE! Your database is ready.
-- Next: Run this SQL in Supabase Dashboard > SQL Editor
-- ============================================================
