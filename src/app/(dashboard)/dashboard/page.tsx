import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { INDUSTRIES } from '@/lib/utils/constants';
import { formatRelativeTime } from '@/lib/utils/helpers';
import type { Brand, Industry } from '@/types';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: brands } = await supabase
    .from('brands')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  const brandList = (brands || []) as Brand[];

  // Get counts
  const { count: competitorsCount } = await supabase
    .from('competitors')
    .select('*', { count: 'exact', head: true })
    .in('brand_id', brandList.map((b) => b.id));

  const { count: alertsCount } = await supabase
    .from('alerts')
    .select('*', { count: 'exact', head: true })
    .in('brand_id', brandList.map((b) => b.id))
    .eq('is_read', false);

  const { count: postsCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .in(
      'competitor_id',
      (await supabase
        .from('competitors')
        .select('id')
        .in('brand_id', brandList.map((b) => b.id))
      ).data?.map((c) => c.id) || []
    );

  const stats = [
    { label: 'מותגים', value: brandList.length, icon: '🏢' },
    { label: 'מתחרים', value: competitorsCount || 0, icon: '🎯' },
    { label: 'פוסטים', value: postsCount || 0, icon: '📱' },
    { label: 'התראות חדשות', value: alertsCount || 0, icon: '🔔' },
  ];

  return (
    <>
      <Header
        title="דשבורד"
        subtitle="סקירה כללית של כל המותגים שלך"
        actions={
          <Link href="/brands/new">
            <Button>
              <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              מותג חדש
            </Button>
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label} padding="md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#6B7280]">{stat.label}</p>
                <p className="text-3xl font-bold text-[#1A1A2E] mt-1">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Brands list */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1A1A2E]">המותגים שלך</h2>

        {brandList.length === 0 ? (
          <Card className="text-center py-12">
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">עוד אין מותגים</h3>
            <p className="text-[#6B7280] mb-6">הוסף את המותג הראשון שלך כדי להתחיל במחקר מתחרים</p>
            <Link href="/brands/new">
              <Button size="lg">הוסף מותג ראשון</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brandList.map((brand) => (
              <Link key={brand.id} href={`/brands/${brand.id}`}>
                <Card hover className="h-full">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-[#1A1A2E] text-lg">{brand.name}</h3>
                    <Badge variant={brand.last_research_at ? 'success' : 'warning'}>
                      {brand.last_research_at ? 'מעודכן' : 'ממתין'}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#6B7280] mb-3">
                    {INDUSTRIES[brand.industry as Industry]}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {brand.goals.map((goal) => (
                      <Badge key={goal} variant="info">{goal}</Badge>
                    ))}
                  </div>
                  {brand.last_research_at && (
                    <p className="text-xs text-[#6B7280]">
                      עודכן {formatRelativeTime(brand.last_research_at)}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
