/**
 * FocusShield — Blush & Plum Design System
 * Palette: #E8BCB9 (blush), #F39F5A (apricot), #AE445A (berry), #662549 (plum).
 */

import { Platform, type TextStyle } from 'react-native';

export const Palette = {
  primary: '#AE445A', // Berry — primary buttons, active cells, accent text
  primaryLight: '#F39F5A', // Apricot — gradient & highlight accent
  onPrimary: '#FFFFFF', // White on berry: 5.56:1
  primaryContainer: '#E8BCB9', // Blush exact — selected chips, badges, icon tiles
  onPrimaryContainer: '#662549', // Plum on blush: 6.40:1

  secondary: '#F39F5A', // Apricot exact — bars, secondary fills, mint toggle track
  onSecondary: '#662549', // Plum on apricot: 5.15:1
  secondaryContainer: '#F39F5A', // Apricot exact — selected secondary chips/pills
  onSecondaryContainer: '#662549', // Plum on apricot: 5.15:1

  error: '#662549', // Plum — lock/destructive accents and icons
  onError: '#FFFFFF', // White thumb on plum track: 10.90:1
  errorContainer: '#F4D6D4', // Soft blush-rose tint
  onErrorContainer: '#662549', // Plum on soft blush: ~7.9:1

  surface: '#E8BCB9',
  surfaceLow: '#FDF7F5',
  surfaceContainer: '#FCF4F2',
  surfaceHigh: '#F1D6D3',
  surfaceHighest: '#E8BCB9',
  onSurface: '#662549',
  onSurfaceVariant: '#683046',
  outline: '#C97F8B',
  outlineVariant: '#E5B8BC',
} as const;

/** Semi-transparent surfaces (cards/nav float over the blush ground) */
export const Glass = {
  card: 'rgba(252, 244, 242, 0.94)',
  nav: 'rgba(252, 244, 242, 0.97)',
  overlay: 'rgba(232, 188, 185, 0.96)',
  mintHighlight: 'rgba(243, 159, 90, 0.22)',
  violetBar: 'rgba(174, 68, 90, 0.78)',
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
