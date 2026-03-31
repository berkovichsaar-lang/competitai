'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/analysis/PostCard';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import type { Post, Analysis, SocialProfiles } from '@/types';

interface CompetitorPostsListProps {
  posts: (Post & { analysis: Analysis | null })[];
  competitorId: string;
  socialHandles: SocialProfiles;
}

export default function CompetitorPostsList({ posts, competitorId, socialHandles }: CompetitorPostsListProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isScraping, setIsScraping] = useState(false);
  const [analyzingPostId, setAnalyzingPostId] = useState<string | null>(null);

  async function handleScrape(platform: 'instagram' | 'tiktok' | 'facebook') {
    setIsScraping(true);
    try {
      const handle = socialHandles[platform];
      if (!handle) {
        showToast(`אין חשבון ${platform} למתחרה`, 'error');
        return;
      }

      const body = platform === 'facebook'
        ? { competitor_id: competitorId, page_url: handle }
        : { competitor_id: competitorId, handle };

      const res = await fetch(`/api/scrape/${platform}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Scrape failed');

      const data = await res.json();
      showToast(`נמצאו ${data.posts_found} פוסטים, ${data.posts_new} חדשים`, 'success');
      router.refresh();
    } catch {
      showToast('שגיאה בשליפת פוסטים', 'error');
    } finally {
      setIsScraping(false);
    }
  }

  async function handleAnalyze(postId: string) {
    setAnalyzingPostId(postId);
    try {
      const res = await fetch('/api/ai/analyze-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId }),
      });

      if (!res.ok) throw new Error('Analysis failed');

      showToast('הניתוח הושלם!', 'success');
      router.refresh();
    } catch {
      showToast('שגיאה בניתוח', 'error');
    } finally {
      setAnalyzingPostId(null);
    }
  }

  return (
    <>
      {/* Scrape Actions */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#1A1A2E]">
          פוסטים ({posts.length})
        </h2>
        <div className="flex gap-2">
          {socialHandles.instagram && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape('instagram')}
              isLoading={isScraping}
            >
              שלוף אינסטגרם
            </Button>
          )}
          {socialHandles.tiktok && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape('tiktok')}
              isLoading={isScraping}
            >
              שלוף טיקטוק
            </Button>
          )}
          {socialHandles.facebook && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape('facebook')}
              isLoading={isScraping}
            >
              שלוף פייסבוק
            </Button>
          )}
        </div>
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="text-center py-12 text-[#6B7280]">
          <div className="text-4xl mb-3">📱</div>
          <p>אין עדיין פוסטים. לחץ על כפתור השליפה כדי להתחיל.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              analysis={post.analysis}
              onAnalyze={() => handleAnalyze(post.id)}
              isAnalyzing={analyzingPostId === post.id}
            />
          ))}
        </div>
      )}
    </>
  );
}
