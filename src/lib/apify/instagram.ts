import { runApifyActor } from './client';
import type { Post } from '@/types';

const INSTAGRAM_ACTOR = 'apify/instagram-scraper';

interface InstagramRawPost {
  id?: string;
  shortCode?: string;
  url?: string;
  caption?: string;
  hashtags?: string[];
  likesCount?: number;
  commentsCount?: number;
  videoViewCount?: number;
  timestamp?: string;
  type?: string;
  images?: string[];
  displayUrl?: string;
  [key: string]: unknown;
}

export async function scrapeInstagramPosts(
  handle: string,
  limit: number = 25
): Promise<Partial<Post>[]> {
  const cleanHandle = handle.replace('@', '');

  const rawPosts = (await runApifyActor(INSTAGRAM_ACTOR, {
    directUrls: [`https://www.instagram.com/${cleanHandle}/`],
    resultsType: 'posts',
    resultsLimit: limit,
    searchType: 'hashtag',
    searchLimit: 1,
  })) as InstagramRawPost[];

  return rawPosts.map((raw) => ({
    platform: 'instagram' as const,
    post_type: mapInstagramType(raw.type),
    external_id: raw.shortCode || raw.id || String(Date.now()),
    url: raw.url || `https://www.instagram.com/p/${raw.shortCode}/`,
    caption: raw.caption || null,
    hashtags: raw.hashtags || [],
    media_urls: raw.images || (raw.displayUrl ? [raw.displayUrl] : []),
    thumbnail_url: raw.displayUrl || null,
    likes_count: raw.likesCount || 0,
    comments_count: raw.commentsCount || 0,
    shares_count: 0,
    views_count: raw.videoViewCount || 0,
    saves_count: 0,
    posted_at: raw.timestamp || null,
    raw_data: raw as Record<string, unknown>,
  }));
}

function mapInstagramType(type?: string): Post['post_type'] {
  switch (type) {
    case 'Video':
    case 'Reel':
      return 'reel';
    case 'Sidecar':
      return 'carousel';
    case 'Image':
      return 'single_image';
    default:
      return 'single_image';
  }
}
