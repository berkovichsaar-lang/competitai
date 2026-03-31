import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import CompetitorCard from '@/components/brands/CompetitorCard';
import BrandActions from './BrandActions';
import { INDUSTRIES } from '@/lib/utils/constants';
import { formatRelativeTime } from '@/lib/utils/helpers';
import type { Industry, Competitor } from '@/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BrandDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return notFound();

  const { data: brand } = await supabase
    .from('brands')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (!brand) return notFound();

  const { data: competitors } = await supabase
    .from('competitors')
    .select('*')
    .eq('brand_id', id)
    .eq('is_active', true)
    .order('strength_score', { ascending: false });

  const competitorList = (competitors || []) as Competitor[];

  // Get post counts per competitor
  const postCounts: Record<string, { total: number; analyzed: number }> = {};
  for (const comp of competitorList) {
    const { count: total } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('competitor_id', comp.id);

    const { count: analyzed } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('competitor_id', comp.id)
      .eq('is_analyzed', true);

    postCounts[comp.id] = { total: total || 0, analyzed: analyzed || 0 };
  }

  // Get unread alerts count
  const { count: alertsCount } = await supabase
    .from('alerts')
    .select('*', { count: 'exact', head: true })
    .eq('brand_id', id)
    .eq('is_read', false);

  return (
    <>
      <Header
        title={brand.name}
        subtitle={INDUSTRIES[brand.industry as Industry]}
        actions={<BrandActions brandId={id} hasCompetitors={competitorList.length > 0} />}
      />

      {/* Brand Info */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Badge variant={brand.last_research_at ? 'success' : 'warning'}>
              {brand.last_research_at ? 'מחקר הושלם' : 'ממתין למחקר'}
            </Badge>
          </div>
          {brand.last_research_at && (
            <span className="text-sm text-[#6B7280]">
              עודכן {formatRelativeTime(brand.last_research_at)}
            </span>
          )}
          {brand.website && (
            <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-sm text-[#E94560] hover:underline">
              {brand.website}
            </a>
          )}
          {(alertsCount || 0) > 0 && (
            <Badge variant="danger">{alertsCount} התראות חדשות</Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {(brand.goals || []).map((goal: string) => (
            <Badge key={goal} variant="info">{goal}</Badge>
          ))}
        </div>
      </Card>

      {/* Competitors */}
      <h2 className="text-lg font-semibold text-[#1A1A2E] mb-4">
        מתחרים ({competitorList.length})
      </h2>

      {competitorList.length === 0 ? (
        <Card className="text-center py-8">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-[#6B7280]">טוען מתחרים... לחץ על &quot;מחקר מתחרים&quot; כדי להתחיל</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {competitorList.map((comp) => (
            <CompetitorCard
              key={comp.id}
              competitor={comp}
              brandId={id}
              postsCount={postCounts[comp.id]?.total || 0}
              analyzedCount={postCounts[comp.id]?.analyzed || 0}
            />
          ))}
        </div>
      )}
    </>
  );
}
