'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function GenerateReportButton({ brandId }: { brandId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brandId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate report');
      }

      showToast('הדוח נוצר בהצלחה!', 'success');
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'שגיאה ביצירת דוח', 'error');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Button onClick={handleGenerate} isLoading={isGenerating}>
      {isGenerating ? 'מייצר דוח...' : '📊 הפק דוח חדש'}
    </Button>
  );
}
