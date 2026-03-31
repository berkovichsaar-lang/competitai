import { createClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/utils/helpers';
import { ALERT_PRIORITY_CONFIG } from '@/lib/utils/constants';
import MarkAlertRead from './MarkAlertRead';
import type { Alert, AlertPriority } from '@/types';

const alertTypeLabels: Record<string, string> = {
  new_campaign: '🎯 קמפיין חדש',
  new_format: '🆕 פורמט חדש',
  trend_detected: '📈 טרנד מזוהה',
  engagement_spike: '🔥 קפיצת אנגייג׳מנט',
  content_gap: '💡 פער תוכן',
  competitor_change: '🔄 שינוי מתחרה',
};

export default async function AlertsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Get user's brand IDs
  const { data: brands } = await supabase
    .from('brands')
    .select('id')
    .eq('user_id', user.id);

  const brandIds = brands?.map((b) => b.id) || [];

  const { data: alerts } = await supabase
    .from('alerts')
    .select('*')
    .in('brand_id', brandIds)
    .eq('is_dismissed', false)
    .order('created_at', { ascending: false });

  const alertList = (alerts || []) as Alert[];
  const unreadCount = alertList.filter((a) => !a.is_read).length;

  return (
    <>
      <Header
        title="התראות"
        subtitle={unreadCount > 0 ? `${unreadCount} התראות חדשות` : 'אין התראות חדשות'}
      />

      {alertList.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-5xl mb-4">🔔</div>
          <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">אין התראות</h3>
          <p className="text-[#6B7280]">כשנזהה שינויים חשובים אצל המתחרים, תקבל התראה כאן</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {alertList.map((alert) => {
            const priorityConfig = ALERT_PRIORITY_CONFIG[alert.priority as AlertPriority];
            return (
              <Card
                key={alert.id}
                className={`transition-opacity ${alert.is_read ? 'opacity-60' : ''}`}
                style={{
                  borderRight: `4px solid ${priorityConfig?.color || '#6B7280'}`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">
                        {alertTypeLabels[alert.alert_type] || '📋'}
                      </span>
                      <h3 className="font-semibold text-[#1A1A2E]">{alert.title}</h3>
                      <Badge
                        variant={
                          alert.priority === 'urgent' || alert.priority === 'high'
                            ? 'danger'
                            : alert.priority === 'medium'
                            ? 'warning'
                            : 'info'
                        }
                      >
                        {priorityConfig?.label || alert.priority}
                      </Badge>
                      {!alert.is_read && <Badge variant="danger">חדש</Badge>}
                    </div>
                    <p className="text-sm text-[#6B7280]">{alert.description}</p>
                    <p className="text-xs text-[#6B7280] mt-2">
                      {formatRelativeTime(alert.created_at)}
                    </p>
                  </div>
                  {!alert.is_read && <MarkAlertRead alertId={alert.id} />}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
