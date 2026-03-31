'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function MarkAlertRead({ alertId }: { alertId: string }) {
  const router = useRouter();

  async function markRead() {
    const supabase = createClient();
    await supabase
      .from('alerts')
      .update({ is_read: true })
      .eq('id', alertId);
    router.refresh();
  }

  return (
    <button
      onClick={markRead}
      className="text-xs text-[#6B7280] hover:text-[#1A1A2E] transition-colors flex-shrink-0"
    >
      סמן כנקרא
    </button>
  );
}
