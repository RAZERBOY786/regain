import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type GlassProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Tint intensity hint for fallback */
  tint?: 'light' | 'dark';
  /** Rounded pill look */
  pill?: boolean;
};

let GlassViewComp: React.ComponentType<any> | null = null;
let isGlassAvailable = false;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('expo-glass-effect');
  GlassViewComp = mod.GlassView ?? null;
  isGlassAvailable = typeof mod.isLiquidGlassAvailable === 'function' ? mod.isLiquidGlassAvailable() : false;
} catch {
  GlassViewComp = null;
  isGlassAvailable = false;
}

/**
 * Liquid glass surface. Uses native iOS glass when available, otherwise a
 * soft translucent fallback that keeps the same layout/shape.
 */
export function LiquidGlass({ children, style, tint = 'light', pill }: GlassProps) {
  const fallbackStyle = [
    styles.fallback,
    tint === 'dark' ? styles.fallbackDark : styles.fallbackLight,
    pill && styles.pill,
    style,
  ];

  if (isGlassAvailable && GlassViewComp) {
    return (
      <GlassViewComp
        style={[styles.base, pill && styles.pill, style]}
        glassEffectStyle="regular"
        tintColor={tint === 'dark' ? 'rgba(26,28,25,0.35)' : 'rgba(255,255,255,0.55)'}>
        {children}
      </GlassViewComp>
    );
  }

  return <View style={fallbackStyle}>{children}</View>;
}

/**
 * A compact pill-shaped liquid glass chip (for status, filters, badges).
 */
export function LiquidPill({
  children,
  style,
  tone = 'neutral',
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'neutral' | 'accent' | 'danger';
}) {
  const toneStyle =
    tone === 'accent' ? styles.pillAccent : tone === 'danger' ? styles.pillDanger : styles.pillNeutral;

  if (isGlassAvailable && GlassViewComp) {
    return (
      <GlassViewComp
        style={[styles.pillBase, styles.pill, toneStyle, style]}
        glassEffectStyle="clear"
        tintColor={
          tone === 'accent'
            ? 'rgba(51,79,43,0.18)'
            : tone === 'danger'
            ? 'rgba(186,26,26,0.12)'
            : 'rgba(255,255,255,0.6)'
        }>
        {children}
      </GlassViewComp>
    );
  }

  return <View style={[styles.pillBase, styles.pill, styles.fallback, toneStyle, style]}>{children}</View>;
}

export const liquidGlassAvailable = isGlassAvailable;

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  pill: {
    borderRadius: 999,
  },
  pillBase: {
    minHeight: 32,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  fallback: {
    borderWidth: 1,
    // A "liquid glass" fallback: translucent surface + hairline + soft highlight
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.6,
    shadowRadius: 0,
  },
  fallbackLight: {
    backgroundColor: Platform.select({
      ios: 'rgba(255,255,255,0.72)',
      android: 'rgba(255,255,255,0.88)',
      default: 'rgba(255,255,255,0.82)',
    }),
    borderColor: 'rgba(255,255,255,0.9)',
  },
  fallbackDark: {
    backgroundColor: 'rgba(26,28,25,0.28)',
    borderColor: 'rgba(255,255,255,0.25)',
  },
  pillNeutral: {
    backgroundColor: Platform.select({
      ios: 'rgba(255,255,255,0.72)',
      default: 'rgba(255,255,255,0.9)',
    }),
    borderColor: 'rgba(195,200,189,0.9)',
  },
  pillAccent: {
    backgroundColor: 'rgba(202,236,188,0.72)',
    borderColor: 'rgba(51,79,43,0.18)',
  },
  pillDanger: {
    backgroundColor: 'rgba(255,218,214,0.78)',
    borderColor: 'rgba(186,26,26,0.2)',
  },
});
