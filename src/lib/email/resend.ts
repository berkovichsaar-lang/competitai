import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface AlertEmailData {
  to: string;
  brandName: string;
  alertTitle: string;
  alertDescription: string;
  alertType: string;
  priority: string;
}

export async function sendAlertEmail(data: AlertEmailData) {
  const { to, brandName, alertTitle, alertDescription, priority } = data;

  const priorityEmoji = {
    low: 'ℹ️',
    medium: '⚠️',
    high: '🔴',
    urgent: '🚨',
  }[priority] || '📋';

  const { error } = await resend.emails.send({
    from: 'Social Intel <alerts@updates.social-intel.co.il>',
    to,
    subject: `${priorityEmoji} ${alertTitle} — ${brandName}`,
    html: `
      <div dir="rtl" style="font-family: 'Assistant', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #1A1A2E; color: white; padding: 20px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 20px;">Social Intelligence</h1>
        </div>
        <div style="background: white; padding: 24px; border: 1px solid #E8E8E8; border-top: none; border-radius: 0 0 12px 12px;">
          <div style="background: #FEF2F2; border-right: 4px solid #E94560; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="margin: 0 0 8px; color: #1A1A2E; font-size: 18px;">${priorityEmoji} ${alertTitle}</h2>
            <p style="margin: 0; color: #6B7280; font-size: 14px;">${alertDescription}</p>
          </div>
          <p style="color: #6B7280; font-size: 14px;">
            <strong>מותג:</strong> ${brandName}<br/>
            <strong>עדיפות:</strong> ${priority}
          </p>
          <div style="text-align: center; margin-top: 20px;">
            <a href="${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'https://social-intel.vercel.app' : 'http://localhost:3000'}/dashboard"
               style="display: inline-block; background: #E94560; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              צפה בדשבורד
            </a>
          </div>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error('Email send error:', error);
    throw error;
  }
}
