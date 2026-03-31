'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/Toast';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import type { Profile } from '@/types';

export default function SettingsPage() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<Partial<Profile>>({});

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) setProfile(data);
      setIsLoading(false);
    }
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          company_name: profile.company_name,
          role: profile.role,
          notification_email: profile.notification_email,
          email_notifications: profile.email_notifications,
        })
        .eq('id', profile.id!);

      if (error) throw error;
      showToast('ההגדרות נשמרו בהצלחה', 'success');
    } catch {
      showToast('שגיאה בשמירת ההגדרות', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <>
        <Header title="הגדרות" />
        <Card className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-200 rounded" />
        </Card>
      </>
    );
  }

  return (
    <>
      <Header title="הגדרות" subtitle="ניהול פרופיל והעדפות" />

      <form onSubmit={handleSave}>
        <Card padding="lg" className="max-w-2xl space-y-6">
          <Input
            label="שם מלא"
            value={profile.full_name || ''}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
          />

          <Input
            label="אימייל"
            value={profile.email || ''}
            disabled
            dir="ltr"
          />

          <Input
            label="חברה"
            value={profile.company_name || ''}
            onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
          />

          <Input
            label="תפקיד"
            value={profile.role || ''}
            onChange={(e) => setProfile({ ...profile, role: e.target.value })}
            placeholder="לדוגמה: מנהל/ת סושיאל"
          />

          <Input
            label="אימייל לקבלת התראות"
            value={profile.notification_email || ''}
            onChange={(e) => setProfile({ ...profile, notification_email: e.target.value })}
            dir="ltr"
            placeholder="אם שונה מהאימייל הראשי"
          />

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="email_notifications"
              checked={profile.email_notifications ?? true}
              onChange={(e) => setProfile({ ...profile, email_notifications: e.target.checked })}
              className="w-4 h-4 text-[#E94560] rounded border-gray-300 focus:ring-[#E94560]"
            />
            <label htmlFor="email_notifications" className="text-sm text-[#1A1A2E]">
              קבל התראות במייל על שינויים חשובים
            </label>
          </div>

          <div className="flex justify-end pt-4 border-t border-[#E8E8E8]">
            <Button type="submit" isLoading={isSaving}>
              שמור שינויים
            </Button>
          </div>
        </Card>
      </form>
    </>
  );
}
