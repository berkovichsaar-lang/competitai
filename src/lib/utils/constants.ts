import type { Industry, BrandGoal, AlertPriority } from '@/types';

export const COLORS = {
  primary: '#E94560',
  primaryHover: '#D63B55',
  sidebar: '#1A1A2E',
  sidebarHover: '#252542',
  background: '#FAFAFA',
  card: '#FFFFFF',
  border: '#E8E8E8',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  green: '#10B981',
  orange: '#F59E0B',
  red: '#EF4444',
  blue: '#3B82F6',
  metricBg: '#F3F4F6',
} as const;

export const INDUSTRIES: Record<Industry, string> = {
  fashion: 'אופנה',
  food: 'מזון ומשקאות',
  tech: 'טכנולוגיה',
  beauty: 'יופי וטיפוח',
  fitness: 'כושר וספורט',
  education: 'חינוך',
  finance: 'פיננסים',
  real_estate: 'נדל"ן',
  travel: 'תיירות ונסיעות',
  health: 'בריאות',
  ecommerce: 'מסחר אלקטרוני',
  saas: 'SaaS / תוכנה',
  entertainment: 'בידור',
  other: 'אחר',
};

export const BRAND_GOALS: Record<BrandGoal, string> = {
  awareness: 'מודעות למותג',
  leads: 'לידים',
  sales: 'מכירות',
  community: 'בניית קהילה',
  education: 'חינוך והדרכה',
};

export const ALERT_PRIORITY_CONFIG: Record<AlertPriority, { label: string; color: string; bg: string }> = {
  low: { label: 'נמוכה', color: '#3B82F6', bg: '#EFF6FF' },
  medium: { label: 'בינונית', color: '#F59E0B', bg: '#FFFBEB' },
  high: { label: 'גבוהה', color: '#EF4444', bg: '#FEF2F2' },
  urgent: { label: 'דחופה', color: '#DC2626', bg: '#FEE2E2' },
};

export const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'אינסטגרם',
  tiktok: 'טיקטוק',
  facebook: 'פייסבוק',
};
