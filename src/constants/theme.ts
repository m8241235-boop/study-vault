export const COLORS = {
  primary: '#4F46E5',
  primaryLight: '#EEF2FF',
  primaryDark: '#3730A3',
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  border: '#E5E9F2',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  success: '#10B981',
  successLight: '#ECFDF5',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  danger: '#EF4444',
  dangerLight: '#FEF2F2',
  info: '#0EA5E9',
  infoLight: '#F0F9FF',
};

export const SUBJECT_COLORS = [
  '#4F46E5', // Indigo
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Rose
  '#8B5CF6', // Violet
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#EC4899', // Pink
  '#334155', // Slate
];

export const SUBJECT_ICONS = [
  'book',
  'code-slash',
  'calculator',
  'flask',
  'hardware-chip',
  'globe',
  'layers',
  'stats-chart',
  'medkit',
  'construct',
  'document-text',
  'school',
] as const;

export const ARABIC_DAYS = [
  { index: 6, short: 'سبت', full: 'السبت' },
  { index: 0, short: 'أحد', full: 'الأحد' },
  { index: 1, short: 'اثنين', full: 'الاثنين' },
  { index: 2, short: 'ثلاثاء', full: 'الثلاثاء' },
  { index: 3, short: 'أربعاء', full: 'الأربعاء' },
  { index: 4, short: 'خميس', full: 'الخميس' },
  { index: 5, short: 'جمعة', full: 'الجمعة' },
];

export const DAY_NAME_BY_INDEX: Record<number, string> = {
  0: 'الأحد',
  1: 'الاثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
};

export const SCHEDULE_TYPE_LABEL: Record<string, string> = {
  lecture: 'محاضرة',
  lab: 'معمل',
  section: 'سكشن',
};

export const PRIORITY_META = {
  high: { label: 'عالية', color: '#EF4444', bg: '#FEF2F2' },
  medium: { label: 'متوسطة', color: '#F59E0B', bg: '#FFFBEB' },
  low: { label: 'منخفضة', color: '#10B981', bg: '#ECFDF5' },
};

export const DEFAULT_TAGS = [
  'مهم',
  'امتحان',
  'ملخص',
  'محاضرة',
  'عملي',
  'مراجعة',
  'واجب',
];

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatArabicDate(isoDate?: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00` : isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function getDaysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 999;
  const diff = target.getTime() - now.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function getCountdownLabel(dateStr: string): { label: string; urgent: boolean } {
  const days = getDaysUntil(dateStr);
  if (days < 0) return { label: 'انتهى', urgent: false };
  if (days === 0) return { label: 'اليوم!', urgent: true };
  if (days === 1) return { label: 'غداً', urgent: true };
  if (days <= 3) return { label: `بعد ${days} أيام`, urgent: true };
  if (days <= 10) return { label: `بعد ${days} أيام`, urgent: false };
  return { label: `بعد ${days} يوماً`, urgent: false };
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function detectFileCategory(name: string, mimeType = ''): 'pdf' | 'image' | 'doc' | 'other' {
  const lowerMime = mimeType.toLowerCase();
  const lowerName = name.toLowerCase();
  if (lowerMime.includes('pdf') || lowerName.endsWith('.pdf')) return 'pdf';
  if (
    lowerMime.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|heic|bmp)$/.test(lowerName)
  ) {
    return 'image';
  }
  if (
    lowerMime.includes('word') ||
    lowerMime.includes('presentation') ||
    lowerMime.includes('powerpoint') ||
    lowerMime.includes('excel') ||
    lowerMime.includes('spreadsheet') ||
    /\.(docx?|pptx?|xlsx?|txt|md|csv)$/.test(lowerName)
  ) {
    return 'doc';
  }
  return 'other';
}
