/**
 * FocusShield — Muted Sage & Olive Design System
 * Palette: #DEE8D8 (sage mist), #A9BC96 (olive leaf), #5F7A57 (moss), #2F4436 (deep forest).
 */

import { Platform, type TextStyle } from 'react-native';

export const Palette = {
  primary: '#5F7A57', // Moss — primary buttons, active cells, accent text
  primaryLight: '#A9BC96', // Olive leaf — gradient & highlight accent
  onPrimary: '#FFFFFF', // White on moss: ~5.3:1
  primaryContainer: '#DEE8D8', // Sage mist — selected chips, badges, icon tiles
  onPrimaryContainer: '#2F4436', // Deep forest on sage: high contrast

  secondary: '#A9BC96', // Olive leaf — bars, secondary fills, toggle track
  onSecondary: '#2F4436', // Deep forest on olive leaf: ~4.9:1
  secondaryContainer: '#A9BC96', // Olive leaf — selected secondary chips/pills
  onSecondaryContainer: '#2F4436', // Deep forest on olive leaf: ~4.9:1

  error: '#2F4436', // Deep forest — lock/destructive accents and icons
  onError: '#FFFFFF', // White on deep forest
  errorContainer: '#DCE8D6', // Soft sage tint
  onErrorContainer: '#2F4436', // Deep forest on soft sage

  surface: '#DEE8D8',
  surfaceLow: '#F7FAF5',
  surfaceContainer: '#F4F7F1',
  surfaceHigh: '#D5E0CC',
  surfaceHighest: '#DEE8D8',
  onSurface: '#2F4436',
  onSurfaceVariant: '#4A6151',
  outline: '#8FA38A',
  outlineVariant: '#C3D0BA',
} as const;

/** Semi-transparent surfaces (cards/nav float over the sage ground) */
export const Glass = {
  card: 'rgba(244, 247, 241, 0.94)',
  nav: 'rgba(244, 247, 241, 0.97)',
  overlay: 'rgba(222, 232, 216, 0.96)',
  mintHighlight: 'rgba(169, 188, 150, 0.26)',
  violetBar: 'rgba(95, 122, 87, 0.78)',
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
