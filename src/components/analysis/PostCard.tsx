'use client';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PLATFORM_LABELS } from '@/lib/utils/constants';
import { formatNumber, formatRelativeTime, getScoreColor, truncateText } from '@/lib/utils/helpers';
import type { Post, Analysis } from '@/types';

interface PostCardProps {
  post: Post;
  analysis?: Analysis | null;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
}

export default function PostCard({ post, analysis, onAnalyze, isAnalyzing }: PostCardProps) {
  return (
    <Card padding="md" className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant="info">{PLATFORM_LABELS[post.platform]}</Badge>
          {post.post_type && (
            <Badge variant="neutral">{post.post_type}</Badge>
          )}
        </div>
        {analysis && (
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: getScoreColor(analysis.performance_score) }}
          >
            {analysis.performance_score}
          </div>
        )}
      </div>

      {/* Thumbnail */}
      {post.thumbnail_url && (
        <div className="relative w-full h-40 bg-gray-100 rounded-lg overflow-hidden mb-3">
          <img
            src={post.thumbnail_url}
            alt="Post thumbnail"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Caption */}
      {post.caption && (
        <p className="text-sm text-[#1A1A2E] mb-3 line-clamp-3" dir="auto">
          {truncateText(post.caption, 200)}
        </p>
      )}

      {/* Engagement */}
      <div className="flex flex-wrap gap-3 text-xs text-[#6B7280] mb-3">
        {post.likes_count > 0 && <span>❤️ {formatNumber(post.likes_count)}</span>}
        {post.comments_count > 0 && <span>💬 {formatNumber(post.comments_count)}</span>}
        {post.shares_count > 0 && <span>🔄 {formatNumber(post.shares_count)}</span>}
        {post.views_count > 0 && <span>👁️ {formatNumber(post.views_count)}</span>}
      </div>

      {/* Analysis Summary */}
      {analysis && (
        <div className="bg-gray-50 rounded-lg p-3 mb-3 space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#1A1A2E]">הוק:</span>
            <Badge variant={analysis.hook_score >= 7 ? 'success' : 'warning'}>
              {analysis.hook_type} ({analysis.hook_score}/10)
            </Badge>
          </div>
          {analysis.key_insights && (
            <div>
              <span className="font-medium text-[#1A1A2E]">תובנות:</span>
              <ul className="mt-1 space-y-0.5">
                {(Array.isArray(analysis.key_insights) ? analysis.key_insights : []).slice(0, 2).map((insight: string, i: number) => (
                  <li key={i} className="text-[#6B7280]">• {insight}</li>
                ))}
              </ul>
            </div>
          )}
          {analysis.is_reference_worthy && (
            <Badge variant="success">⭐ שווה כרפרנס</Badge>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between pt-3 border-t border-[#E8E8E8]">
        {post.posted_at && (
          <span className="text-xs text-[#6B7280]">{formatRelativeTime(post.posted_at)}</span>
        )}
        <div className="flex gap-2">
          {post.url && (
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#E94560] hover:underline"
            >
              צפה בפוסט ↗
            </a>
          )}
          {!analysis && onAnalyze && (
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="text-xs text-[#E94560] hover:underline disabled:opacity-50"
            >
              {isAnalyzing ? 'מנתח...' : 'נתח עם AI'}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
