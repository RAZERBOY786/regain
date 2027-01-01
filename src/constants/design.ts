/**
 * FocusShield — Olive & Sage Design System
 * Palette: #FAFAF4 (stone-ivory), #CAECBC (soft sage), #334F2B (muted olive), #1A1C19 (charcoal-moss).
 */

import { Platform, type TextStyle } from 'react-native';

export const Palette = {
  primary: '#334F2B', // Muted olive — primary buttons, active sessions, CTAs
  primaryLight: '#4A6741', // Olive container — gradient & highlight accent
  onPrimary: '#FFFFFF', // White on olive
  primaryContainer: '#CAECBC', // Primary-soft sage — selected chips, badges, icon tiles
  onPrimaryContainer: '#1C3716', // Deep olive on soft sage

  secondary: '#6B5C42', // Warm stone — shields, streaks, earned highlights
  onSecondary: '#FFFFFF', // White on warm stone
  secondaryContainer: '#F5E0BE', // Warm stone container — selected secondary chips
  onSecondaryContainer: '#3B2F18', // Deep warm brown on stone container

  error: '#BA1A1A', // Error — missing permissions / destructive warnings
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',

  surface: '#FAFAF4',
  surfaceLow: '#F4F4EE',
  surfaceContainer: '#EEEEE8',
  surfaceHigh: '#E9E8E3',
  surfaceHighest: '#FAFAF4',
  onSurface: '#1A1C19',
  onSurfaceVariant: '#434840',
  outline: '#73796F',
  outlineVariant: '#C3C8BD',
} as const;

/** Semi-transparent surfaces (cards/nav float over the stone-ivory ground) */
export const Glass = {
  card: 'rgba(255, 255, 255, 0.94)',
  nav: 'rgba(255, 255, 255, 0.97)',
  overlay: 'rgba(250, 250, 244, 0.96)',
  mintHighlight: 'rgba(202, 236, 188, 0.28)',
  violetBar: 'rgba(51, 79, 43, 0.78)',
} as const;

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 28,
  page: 20,
  navClearance: 200,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 24,
  full: 9999,
} as const;

export const FontFamily = {
  // "Bravo Baker" - Bricolage Grotesque for headings
  display: 'BricolageGrotesque',
  // "Delta Dog" - DM Sans for body/small text
  body: 'DMSans',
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
