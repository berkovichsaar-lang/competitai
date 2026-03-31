// ===== Database Types =====

export type Platform = 'instagram' | 'tiktok' | 'facebook';

export type PostType = 'reel' | 'carousel' | 'single_image' | 'single_video' | 'story' | 'text_post';

export type CompetitorCategory = 'direct' | 'indirect' | 'aspirational';

export type AlertType = 'new_campaign' | 'new_format' | 'trend_detected' | 'engagement_spike' | 'content_gap' | 'competitor_change';

export type AlertPriority = 'low' | 'medium' | 'high' | 'urgent';

export type ScrapeJobStatus = 'pending' | 'running' | 'completed' | 'failed';

export type ReportType = 'full' | 'quick' | 'trend';

export type BrandGoal = 'awareness' | 'leads' | 'sales' | 'community' | 'education';

export type Industry =
  | 'fashion'
  | 'food'
  | 'tech'
  | 'beauty'
  | 'fitness'
  | 'education'
  | 'finance'
  | 'real_estate'
  | 'travel'
  | 'health'
  | 'ecommerce'
  | 'saas'
  | 'entertainment'
  | 'other';

// ===== Database Row Types =====

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  company_name: string | null;
  role: string | null;
  notification_email: string | null;
  email_notifications: boolean;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: string;
  user_id: string;
  name: string;
  industry: Industry;
  goals: BrandGoal[];
  website: string | null;
  social_profiles: SocialProfiles;
  notes: string | null;
  is_active: boolean;
  last_research_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocialProfiles {
  instagram?: string;
  tiktok?: string;
  facebook?: string;
}

export interface Competitor {
  id: string;
  brand_id: string;
  name: string;
  website: string | null;
  social_handles: SocialProfiles;
  strength_score: number;
  category: CompetitorCategory;
  discovery_method: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  competitor_id: string;
  platform: Platform;
  post_type: PostType;
  external_id: string;
  url: string | null;
  caption: string | null;
  hashtags: string[];
  media_urls: string[];
  thumbnail_url: string | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  views_count: number;
  saves_count: number;
  engagement_rate: number | null;
  posted_at: string | null;
  scraped_at: string;
  is_analyzed: boolean;
  raw_data: Record<string, unknown>;
}

export interface Analysis {
  id: string;
  post_id: string;
  hook_type: string;
  hook_description: string;
  hook_score: number;
  content_flow: string;
  content_description: string;
  visual_style: string;
  visual_colors: string[];
  text_overlays: TextOverlays;
  thumbnail_analysis: string | null;
  ending_type: string;
  ending_description: string;
  performance_score: number;
  performance_reasoning: string;
  key_insights: string[];
  what_works: string | null;
  what_doesnt: string | null;
  is_reference_worthy: boolean;
  reference_reason: string | null;
  analyzed_at: string;
  model_used: string;
}

export interface TextOverlays {
  has_text: boolean;
  headlines: string[];
}

export interface Report {
  id: string;
  brand_id: string;
  report_type: ReportType;
  title: string;
  executive_summary: string;
  top_performers: ReportSection[];
  success_patterns: ReportPattern[];
  worst_performers: ReportSection[];
  failure_patterns: ReportPattern[];
  identified_trends: ReportTrend[];
  content_gaps: ContentGap[];
  reference_posts: ReferencePost[];
  recommendations: Recommendation[];
  period_start: string | null;
  period_end: string | null;
  posts_analyzed: number;
  competitors_included: string[];
  created_at: string;
}

export interface ReportSection {
  post_id: string;
  competitor_name: string;
  platform: Platform;
  score: number;
  reason: string;
  url?: string;
}

export interface ReportPattern {
  pattern: string;
  frequency: number;
  examples: string[];
}

export interface ReportTrend {
  trend: string;
  description: string;
  platforms: Platform[];
}

export interface ContentGap {
  gap: string;
  opportunity: string;
  priority: AlertPriority;
}

export interface ReferencePost {
  post_id: string;
  competitor_name: string;
  platform: Platform;
  reason: string;
  how_to_adapt: string;
  url?: string;
}

export interface Recommendation {
  action: string;
  description: string;
  priority: number;
  effort: 'low' | 'medium' | 'high';
  expected_impact: 'low' | 'medium' | 'high';
}

export interface Alert {
  id: string;
  brand_id: string;
  alert_type: AlertType;
  priority: AlertPriority;
  title: string;
  description: string;
  related_competitor_id: string | null;
  related_post_ids: string[];
  details: Record<string, unknown>;
  is_read: boolean;
  is_dismissed: boolean;
  is_email_sent: boolean;
  email_sent_at: string | null;
  created_at: string;
}

export interface ScrapeJob {
  id: string;
  brand_id: string;
  competitor_id: string;
  job_type: string;
  status: ScrapeJobStatus;
  platform: Platform;
  apify_run_id: string | null;
  posts_found: number;
  posts_new: number;
  posts_analyzed: number;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
}

// ===== AI Response Types =====

export interface DiscoveredCompetitor {
  name: string;
  website: string;
  social_handles: SocialProfiles;
  strength_score: number;
  category: CompetitorCategory;
  reasoning: string;
}

export interface DiscoverCompetitorsResponse {
  competitors: DiscoveredCompetitor[];
}

export interface PostAnalysisResponse {
  hook: { type: string; description: string; score: number };
  content_flow: { type: string; description: string };
  visual: { style: string; colors: string[]; text_overlays: TextOverlays };
  ending: { type: string; description: string };
  performance: { score: number; reasoning: string };
  key_insights: string[];
  is_reference_worthy: boolean;
  reference_reason: string;
}

export interface SignificantChangeResponse {
  has_significant_change: boolean;
  alert_type?: AlertType;
  priority?: AlertPriority;
  title?: string;
  description?: string;
  details?: Record<string, unknown>;
}

// ===== UI Types =====

export interface BrandWithStats extends Brand {
  competitors_count: number;
  posts_count: number;
  unread_alerts: number;
  last_scan_status: ScrapeJobStatus | null;
}

export interface CompetitorWithPosts extends Competitor {
  posts: Post[];
  analyses: Analysis[];
  total_posts: number;
  analyzed_posts: number;
  avg_performance_score: number;
}

export interface PostWithAnalysis extends Post {
  analysis: Analysis | null;
  competitor: Pick<Competitor, 'id' | 'name' | 'social_handles'>;
}
