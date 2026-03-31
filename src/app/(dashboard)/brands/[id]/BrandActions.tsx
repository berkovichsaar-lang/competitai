'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface BrandActionsProps {
  brandId: string;
  hasCompetitors: boolean;
}

export default function BrandActions({ brandId, hasCompetitors }: BrandActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isResearching, setIsResearching] = useState(false);

  async function handleResearch() {
    setIsResearching(true);
    try {
      const res = await fetch('/api/research/discover-competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brandId }),
      });

      if (!res.ok) throw new Error('Research failed');

      const data = await res.json();
      showToast(`נמצאו ${data.competitors.length} מתחרים!`, 'success');
      router.refresh();
    } catch {
      showToast('שגיאה במחקר מתחרים', 'error');
    } finally {
      setIsResearching(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        onClick={handleResearch}
        isLoading={isResearching}
      >
        🔍 מחקר מתחרים
      </Button>
      {hasCompetitors && (
        <Link href={`/brands/${brandId}/report`}>
          <Button variant="secondary">📊 דוח מסקנות</Button>
        </Link>
      )}
    </div>
  );
}
