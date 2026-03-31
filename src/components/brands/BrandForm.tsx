'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card from '@/components/ui/Card';
import { INDUSTRIES, BRAND_GOALS } from '@/lib/utils/constants';
import type { Industry, BrandGoal } from '@/types';

const industryOptions = Object.entries(INDUSTRIES).map(([value, label]) => ({
  value,
  label,
}));

export default function BrandForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [goals, setGoals] = useState<BrandGoal[]>([]);
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [facebook, setFacebook] = useState('');

  function toggleGoal(goal: BrandGoal) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !industry) {
      showToast('נא למלא שם מותג ותחום', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: brand, error } = await supabase
        .from('brands')
        .insert({
          user_id: user.id,
          name: name.trim(),
          industry,
          goals,
          website: website.trim() || null,
          social_profiles: {
            instagram: instagram.trim() || undefined,
            tiktok: tiktok.trim() || undefined,
            facebook: facebook.trim() || undefined,
          },
        })
        .select()
        .single();

      if (error) throw error;

      showToast('המותג נוסף בהצלחה! מתחיל מחקר מתחרים...', 'success');
      router.push(`/brands/${brand.id}`);
      router.refresh();
    } catch (err) {
      console.error('Error creating brand:', err);
      showToast('שגיאה בהוספת המותג', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card padding="lg" className="max-w-2xl">
        <div className="space-y-6">
          {/* Brand Name */}
          <Input
            label="שם המותג *"
            placeholder="לדוגמה: קפה עלית"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Industry */}
          <Select
            label="תחום / קטגוריה *"
            options={industryOptions}
            placeholder="בחר תחום"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            required
          />

          {/* Goals */}
          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              מטרות הפעילות בסושיאל
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.entries(BRAND_GOALS) as [BrandGoal, string][]).map(
                ([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleGoal(key)}
                    className={`
                      px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200
                      ${
                        goals.includes(key)
                          ? 'bg-[#E94560] text-white border-[#E94560]'
                          : 'bg-white text-[#6B7280] border-[#E8E8E8] hover:border-[#E94560] hover:text-[#E94560]'
                      }
                    `}
                  >
                    {label}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Website */}
          <Input
            label="אתר"
            placeholder="https://example.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            dir="ltr"
          />

          {/* Social Profiles */}
          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-3">
              חשבונות סושיאל (אופציונלי)
            </label>
            <div className="space-y-3">
              <Input
                placeholder="@instagram_handle"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                dir="ltr"
              />
              <Input
                placeholder="@tiktok_handle"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                dir="ltr"
              />
              <Input
                placeholder="facebook.com/page"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                dir="ltr"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-4 border-t border-[#E8E8E8]">
            <Button type="submit" isLoading={isLoading} size="lg">
              הוסף מותג והתחל מחקר
            </Button>
          </div>
        </div>
      </Card>
    </form>
  );
}
