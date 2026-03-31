import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PLATFORM_LABELS } from '@/lib/utils/constants';
import { getScoreColor } from '@/lib/utils/helpers';
import CompetitorPostsList from './CompetitorPostsList';
import type { Competitor, Post, Analysis } from '@/types';

interface PageProps {
  params: Promise<{ id: string; cid: string }>;
}

export default async function CompetitorDetailPage({ params }: PageProps) {
  const { id: brandId, cid } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return notFound();

  // Get competitor with ownership check
  const { data: competitor } = await supabase
    .from('competitors')
    .select('*, brands!inner(user_id, name)')
    .eq('id', cid)
    .eq('brand_id', brandId)
    .single();

  if (!competitor || (competitor.brands as { user_id: string }).user_id !== user.id) {
    return notFound();
  }

  const comp = competitor as unknown as Competitor;

  // Get posts with analyses
  const { data: posts } = await supabase
    .from('posts')
    .select('*, analyses(*)')
    .eq('competitor_id', cid)
    .order('posted_at', { ascending: false });

  const postsList = (posts || []).map((p) => ({
    ...p,
    analysis: p.analyses?.[0] || null,
  })) as (Post & { analysis: Analysis | null })[];

  const analyzedCount = postsList.filter((p) => p.analysis).length;
  const avgScore = analyzedCount > 0
    ? postsList.reduce((sum, p) => sum + (p.analysis?.performance_score || 0), 0) / analyzedCount
    : 0;

  return (
    <>
      <Header
        title={comp.name}
        subtitle={`מתחרה של ${(competitor.brands as { name: string }).name}`}
      />

      {/* Competitor Info */}
      <Card className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold"
            style={{ backgroundColor: getScoreColor(comp.strength_score) }}
          >
            {comp.strength_score}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#1A1A2E]">{comp.name}</h2>
            {comp.website && (
              <a href={comp.website} target="_blank" rel="noopener noreferrer" className="text-sm text-[#E94560] hover:underline">
                {comp.website}
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(comp.social_handles || {}).map(([platform, handle]) =>
            handle ? (
              <Badge key={platform} variant="info">
                {PLATFORM_LABELS[platform]}: {handle}
              </Badge>
            ) : null
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#F3F4F6] rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#1A1A2E]">{postsList.length}</p>
            <p className="text-xs text-[#6B7280]">פוסטים</p>
          </div>
          <div className="bg-[#F3F4F6] rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#1A1A2E]">{analyzedCount}</p>
            <p className="text-xs text-[#6B7280]">מנותחים</p>
          </div>
          <div className="bg-[#F3F4F6] rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#1A1A2E]">{avgScore.toFixed(1)}</p>
            <p className="text-xs text-[#6B7280]">ציון ממוצע</p>
          </div>
          <div className="bg-[#F3F4F6] rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#1A1A2E]">
              {postsList.filter((p) => p.analysis?.is_reference_worthy).length}
            </p>
            <p className="text-xs text-[#6B7280]">רפרנסים</p>
          </div>
        </div>

        {comp.notes && (
          <p className="text-sm text-[#6B7280] mt-4 p-3 bg-gray-50 rounded-lg">{comp.notes}</p>
        )}
      </Card>

      {/* Posts */}
      <CompetitorPostsList
        posts={postsList}
        competitorId={cid}
        socialHandles={comp.social_handles}
      />
    </>
  );
}
