import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendAlertEmail } from '@/lib/email/resend';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { alert_id } = await request.json();
    if (!alert_id) {
      return Response.json({ error: 'alert_id is required' }, { status: 400 });
    }

    // Get alert with brand info
    const { data: alert } = await supabase
      .from('alerts')
      .select('*, brands!inner(name, user_id)')
      .eq('id', alert_id)
      .single();

    if (!alert || (alert.brands as { user_id: string }).user_id !== user.id) {
      return Response.json({ error: 'Alert not found' }, { status: 404 });
    }

    // Get user's notification email
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, notification_email, email_notifications')
      .eq('id', user.id)
      .single();

    if (!profile?.email_notifications) {
      return Response.json({ message: 'Email notifications disabled' });
    }

    const emailTo = profile.notification_email || profile.email;

    await sendAlertEmail({
      to: emailTo,
      brandName: (alert.brands as { name: string }).name,
      alertTitle: alert.title,
      alertDescription: alert.description || '',
      alertType: alert.alert_type,
      priority: alert.priority,
    });

    // Mark email as sent
    await supabase
      .from('alerts')
      .update({ is_email_sent: true, email_sent_at: new Date().toISOString() })
      .eq('id', alert_id);

    return Response.json({ success: true });
  } catch (error) {
    console.error('Send alert email error:', error);
    return Response.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
