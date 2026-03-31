import { runApifyActor } from './client';
import type { Post } from '@/types';

const TIKTOK_ACTOR = 'clockworks/tiktok-scraper';

interface TikTokRawPost {
  id?: string;
  text?: string;
  diggCount?: number;
  commentCount?: number;
  shareCount?: number;
  playCount?: number;
  createTime?: number;
  webVideoUrl?: string;
  video?: { cover?: string };
  hashtags?: { name: string }[];
  [key: string]: unknown;
}

export async function scrapeTikTokPosts(
  handle: string,
  limit: number = 25
): Promise<Partial<Post>[]> {
  const cleanHandle = handle.replace('@', '');

  const rawPosts = (await runApifyActor(TIKTOK_ACTOR, {
    profiles: [cleanHandle],
    resultsPerPage: limit,
    shouldDownloadVideos: false,
  })) as TikTokRawPost[];

  return rawPosts.map((raw) => ({
    platform: 'tiktok' as const,
    post_type: 'single_video' as const,
    external_id: raw.id || String(Date.now()),
    url: raw.webVideoUrl || null,
    caption: raw.text || null,
    hashtags: raw.hashtags?.map((h) => h.name) || [],
    media_urls: raw.video?.cover ? [raw.video.cover] : [],
    thumbnail_url: raw.video?.cover || null,
    likes_count: raw.diggCount || 0,
    comments_count: raw.commentCount || 0,
    shares_count: raw.shareCount || 0,
    views_count: raw.playCount || 0,
    saves_count: 0,
    posted_at: raw.createTime
      ? new Date(raw.createTime * 1000).toISOString()
      : null,
    raw_data: raw as Record<string, unknown>,
  }));
}
