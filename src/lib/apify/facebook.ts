import { runApifyActor } from './client';
import type { Post } from '@/types';

const FACEBOOK_ACTOR = 'apify/facebook-posts-scraper';

interface FacebookRawPost {
  postId?: string;
  text?: string;
  likes?: number;
  comments?: number;
  shares?: number;
  timestamp?: string;
  postUrl?: string;
  type?: string;
  images?: string[];
  [key: string]: unknown;
}

export async function scrapeFacebookPosts(
  pageUrl: string,
  limit: number = 25
): Promise<Partial<Post>[]> {
  const rawPosts = (await runApifyActor(FACEBOOK_ACTOR, {
    startUrls: [{ url: pageUrl }],
    resultsLimit: limit,
  })) as FacebookRawPost[];

  return rawPosts.map((raw) => ({
    platform: 'facebook' as const,
    post_type: mapFacebookType(raw.type),
    external_id: raw.postId || String(Date.now()),
    url: raw.postUrl || null,
    caption: raw.text || null,
    hashtags: extractHashtags(raw.text),
    media_urls: raw.images || [],
    thumbnail_url: raw.images?.[0] || null,
    likes_count: raw.likes || 0,
    comments_count: raw.comments || 0,
    shares_count: raw.shares || 0,
    views_count: 0,
    saves_count: 0,
    posted_at: raw.timestamp || null,
    raw_data: raw as Record<string, unknown>,
  }));
}

function mapFacebookType(type?: string): Post['post_type'] {
  switch (type?.toLowerCase()) {
    case 'video':
      return 'single_video';
    case 'photo':
      return 'single_image';
    default:
      return 'text_post';
  }
}

function extractHashtags(text?: string): string[] {
  if (!text) return [];
  const matches = text.match(/#[\w\u0590-\u05FF]+/g);
  return matches?.map((m) => m.slice(1)) || [];
}
