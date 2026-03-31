import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import GenerateReportButton from './GenerateReportButton';
import { formatDate } from '@/lib/utils/helpers';
import type { Report, Recommendation, ContentGap, ReferencePost, ReportSection, ReportTrend } from '@/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ReportPage({ params }: PageProps) {
  const { id: brandId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return notFound();

  const { data: brand } = await supabase
    .from('brands')
    .select('*')
    .eq('id', brandId)
    .eq('user_id', user.id)
    .single();

  if (!brand) return notFound();

  // Get latest report
  const { data: reports } = await supabase
    .from('reports')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false })
    .limit(1);

  const report = reports?.[0] as Report | undefined;

  return (
    <>
      <Header
        title={`דוח מסקנות — ${brand.name}`}
        subtitle={report ? `${report.posts_analyzed} פוסטים נותחו` : 'טרם נוצר דוח'}
        actions={<GenerateReportButton brandId={brandId} />}
      />

      {!report ? (
        <Card className="text-center py-12">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">אין עדיין דוח</h3>
          <p className="text-[#6B7280]">לחץ על &quot;הפק דוח חדש&quot; כדי ליצור דוח מסקנות</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Executive Summary */}
          <Card>
            <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">סיכום מנהלים</h2>
            <p className="text-[#6B7280] leading-relaxed">{report.executive_summary}</p>
            <p className="text-xs text-[#6B7280] mt-3">נוצר ב-{formatDate(report.created_at)}</p>
          </Card>

          {/* Top Performers */}
          {(report.top_performers as ReportSection[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">🏆 מה עובד הכי טוב</h2>
              <div className="space-y-3">
                {(report.top_performers as ReportSection[]).map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                    <span className="text-lg font-bold text-emerald-600">#{i + 1}</span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-[#1A1A2E]">{item.competitor_name}</span>
                        <Badge variant="info">{item.platform}</Badge>
                        <Badge variant="success">{item.score}/10</Badge>
                      </div>
                      <p className="text-sm text-[#6B7280]">{item.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Worst Performers */}
          {(report.worst_performers as ReportSection[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">📉 מה עובד הכי פחות</h2>
              <div className="space-y-3">
                {(report.worst_performers as ReportSection[]).map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                    <span className="text-lg font-bold text-red-600">#{i + 1}</span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-[#1A1A2E]">{item.competitor_name}</span>
                        <Badge variant="info">{item.platform}</Badge>
                        <Badge variant="danger">{item.score}/10</Badge>
                      </div>
                      <p className="text-sm text-[#6B7280]">{item.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Trends */}
          {(report.identified_trends as ReportTrend[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">📈 טרנדים מזוהים</h2>
              <div className="space-y-3">
                {(report.identified_trends as ReportTrend[]).map((trend, i) => (
                  <div key={i} className="p-3 bg-blue-50 rounded-lg">
                    <p className="font-medium text-[#1A1A2E]">{trend.trend}</p>
                    <p className="text-sm text-[#6B7280] mt-1">{trend.description}</p>
                    <div className="flex gap-1 mt-2">
                      {trend.platforms?.map((p) => (
                        <Badge key={p} variant="info">{p}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Content Gaps */}
          {(report.content_gaps as ContentGap[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">🎯 פערי תוכן</h2>
              <div className="space-y-3">
                {(report.content_gaps as ContentGap[]).map((gap, i) => (
                  <div key={i} className="p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-[#1A1A2E]">{gap.gap}</p>
                      <Badge variant={gap.priority === 'high' ? 'danger' : 'warning'}>
                        {gap.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-[#6B7280]">{gap.opportunity}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* References */}
          {(report.reference_posts as ReferencePost[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">⭐ רפרנסים להשראה</h2>
              <div className="space-y-3">
                {(report.reference_posts as ReferencePost[]).map((ref, i) => (
                  <div key={i} className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-[#1A1A2E]">{ref.competitor_name}</span>
                      <Badge variant="info">{ref.platform}</Badge>
                    </div>
                    <p className="text-sm text-[#6B7280]">{ref.reason}</p>
                    <p className="text-sm text-purple-700 mt-1">💡 {ref.how_to_adapt}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Recommendations */}
          {(report.recommendations as Recommendation[])?.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-[#1A1A2E] mb-3">🚀 המלצות פעולה</h2>
              <div className="space-y-3">
                {(report.recommendations as Recommendation[])
                  .sort((a, b) => a.priority - b.priority)
                  .map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-[#E94560] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {rec.priority}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-[#1A1A2E]">{rec.action}</p>
                        <p className="text-sm text-[#6B7280] mt-1">{rec.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="neutral">מאמץ: {rec.effort === 'low' ? 'נמוך' : rec.effort === 'medium' ? 'בינוני' : 'גבוה'}</Badge>
                          <Badge variant={rec.expected_impact === 'high' ? 'success' : 'info'}>
                            השפעה: {rec.expected_impact === 'low' ? 'נמוכה' : rec.expected_impact === 'medium' ? 'בינונית' : 'גבוהה'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
