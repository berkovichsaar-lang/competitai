'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';

interface ResearchProgressProps {
  brandId: string;
  onComplete: () => void;
}

const steps = [
  { label: 'מנתח את המותג...', icon: '🔍' },
  { label: 'מחפש מתחרים...', icon: '🎯' },
  { label: 'שומר תוצאות...', icon: '💾' },
  { label: 'הושלם!', icon: '✅' },
];

export default function ResearchProgress({ brandId, onComplete }: ResearchProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    async function runDiscovery() {
      try {
        setCurrentStep(1);
        const response = await fetch('/api/research/discover-competitors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brand_id: brandId }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'Failed to discover competitors');
        }

        setCurrentStep(2);
        await new Promise((r) => setTimeout(r, 1000));
        setCurrentStep(3);

        setTimeout(() => onComplete(), 1500);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'שגיאה במחקר');
      }
    }

    runDiscovery();
  }, [brandId, onComplete]);

  if (error) {
    return (
      <Card className="text-center py-8">
        <div className="text-4xl mb-3">❌</div>
        <p className="text-red-600 font-medium">{error}</p>
        <p className="text-sm text-[#6B7280] mt-2">נסה שוב מאוחר יותר</p>
      </Card>
    );
  }

  return (
    <Card className="py-8">
      <div className="text-center mb-6">
        <div className="text-5xl mb-3 animate-bounce">{steps[currentStep].icon}</div>
        <p className="text-lg font-semibold text-[#1A1A2E]">{steps[currentStep].label}</p>
      </div>
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full transition-all duration-500 ${
                i <= currentStep ? 'bg-[#E94560]' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
