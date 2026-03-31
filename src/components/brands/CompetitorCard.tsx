import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PLATFORM_LABELS } from '@/lib/utils/constants';
import { getScoreColor } from '@/lib/utils/helpers';
import type { Competitor } from '@/types';

interface CompetitorCardProps {
  competitor: Competitor;
  brandId: string;
  postsCount?: number;
  analyzedCount?: number;
}

const categoryLabels: Record<string, string> = {
  direct: 'ישיר',
  indirect: 'עקיף',
  aspirational: 'השראה',
};

export default function CompetitorCard({ competitor, brandId, postsCount = 0, analyzedCount = 0 }: CompetitorCardProps) {
  return (
    <Link href={`/brands/${brandId}/competitors/${competitor.id}`}>
      <Card hover className="h-full">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-[#1A1A2E]">{competitor.name}</h3>
          <div
            className="flex items-center justify-center w-10 h-10 rounded-full text-white text-sm font-bold"
            style={{ backgroundColor: getScoreColor(competitor.strength_score) }}
          >
            {competitor.strength_score}
          </div>
        </div>

        <Badge variant={competitor.category === 'direct' ? 'danger' : competitor.category === 'indirect' ? 'warning' : 'info'}>
          {categoryLabels[competitor.category] || competitor.category}
        </Badge>

        {/* Social handles */}
        <div className="flex flex-wrap gap-2 mt-3">
          {Object.entries(competitor.social_handles || {}).map(([platform, handle]) =>
            handle ? (
              <span key={platform} className="text-xs text-[#6B7280] bg-gray-100 px-2 py-1 rounded">
                {PLATFORM_LABELS[platform]}: {handle}
              </span>
            ) : null
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#E8E8E8] text-sm text-[#6B7280]">
          <span>{postsCount} פוסטים</span>
          <span>{analyzedCount} מנותחים</span>
        </div>

        {competitor.notes && (
          <p className="text-xs text-[#6B7280] mt-2 line-clamp-2">{competitor.notes}</p>
        )}
      </Card>
    </Link>
  );
}
