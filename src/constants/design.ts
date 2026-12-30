/**
 * FocusShield — Cobalt Paper Light Design System
 * Light palette spec: cool paper-slate ground, crisp white cards,
 * Electric Cobalt primary, Sharp Emerald streaks, Crisp Crimson alerts.
 */

import { Platform, type TextStyle } from 'react-native';

export const Palette = {
  primary: '#2563EB',
  primaryLight: '#60A5FA',
  onPrimary: '#FFFFFF',
  primaryContainer: '#EFF6FF',
  onPrimaryContainer: '#1D4ED8',

  secondary: '#059669',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#ECFDF5',
  onSecondaryContainer: '#047857',

  error: '#E11D48',
  onError: '#FFFFFF',
  errorContainer: '#FFF1F2',
  onErrorContainer: '#BE123C',

  surface: '#F4F5F7',
  surfaceLow: '#FAFBFD',
  surfaceContainer: '#FFFFFF',
  surfaceHigh: '#F1F5F9',
  surfaceHighest: '#E8EDF4',
  onSurface: '#0F172A',
  onSurfaceVariant: '#475569',
  outline: '#94A3B8',
  outlineVariant: '#E2E8F0',
} as const;

/** Semi-transparent surfaces (cards/nav float over the paper-slate ground) */
export const Glass = {
  card: 'rgba(255, 255, 255, 0.92)',
  nav: 'rgba(255, 255, 255, 0.96)',
  overlay: 'rgba(255, 241, 242, 0.98)',
  mintHighlight: 'rgba(5, 150, 105, 0.10)',
  violetBar: 'rgba(37, 99, 235, 0.75)',
} as const;

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 28,
  page: 20,
  navClearance: 84,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 24,
  full: 9999,
} as const;

export const FontFamily = {
  display: 'PlusJakartaSans',
  body: 'InstrumentSans',
  mono: 'RedHatMono',
} as const;

export type TypeVariant =
  | 'headlineLg'
  | 'headlineMd'
  | 'headlineSm'
  | 'titleLg'
  | 'titleMd'
  | 'bodyLg'
  | 'bodyMd'
  | 'bodySm'
  | 'labelLg'
  | 'labelMd'
  | 'labelSm'
  | 'monoLg'
  | 'monoMd';

export const Type: Record<TypeVariant, TextStyle> = {
  headlineLg: {
    fontFamily: FontFamily.display,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headlineMd: {
    fontFamily: FontFamily.display,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.25,
  },
  headlineSm: {
    fontFamily: FontFamily.display,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  titleLg: {
    fontFamily: FontFamily.display,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  titleMd: {
    fontFamily: FontFamily.display,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: -0.25,
  },
  bodyLg: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyMd: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodySm: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  labelLg: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  labelMd: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelSm: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  monoLg: {
    fontFamily: FontFamily.mono,
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  monoMd: {
    fontFamily: FontFamily.mono,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
};

/** Max width of the 390px design canvas on larger (web/tablet) screens */
export const CanvasMaxWidth = 430;
export const WebCentered = Platform.select({
  web: { alignSelf: 'center' as const, width: '100%' as const, maxWidth: CanvasMaxWidth },
  default: {},
});
