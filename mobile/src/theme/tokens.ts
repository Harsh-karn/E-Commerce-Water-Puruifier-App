export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceAlt: string;
  glass: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryText: string;
  primarySoft: string;
  accent: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
}

export const DARK_PALETTE: ThemePalette = {
  mode: 'dark',
  background: '#07090E',
  surface: '#0F131C',
  surfaceAlt: '#161C28',
  glass: 'rgba(15, 19, 28, 0.86)',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  primary: '#06B6D4',
  primaryText: '#041016',
  primarySoft: 'rgba(6, 182, 212, 0.15)',
  accent: '#38BDF8',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.15)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.15)',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
};

export const LIGHT_PALETTE: ThemePalette = {
  mode: 'light',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  glass: 'rgba(255, 255, 255, 0.90)',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  primary: '#0284C7',
  primaryText: '#FFFFFF',
  primarySoft: 'rgba(2, 132, 199, 0.10)',
  accent: '#06B6D4',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  full: 999,
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
};
