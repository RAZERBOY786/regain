import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

// Keep BlurView opt-in off by default: on dev builds without the native expo-blur module
// linked, rendering BlurView can crash to a white screen. The fallback gradient veil still
// provides the progressive-blur look and is safe across all builds.
const BlurViewComp: React.ComponentType<any> | null = null;

type Props = {
  /** Animated scrollY value (pixels). */
  scrollY: SharedValue<number>;
  /** Scroll distance over which blur ramps to max. */
  fadeDistance?: number;
  /** Max blur intensity. */
  maxIntensity?: number;
  /** Height of the blur region. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  tint?: 'light' | 'dark' | 'default';
};

/**
 * Progressive blur header overlay.
 * Sits at the top of a screen and ramps up blur/opacity as the user scrolls,
 * giving content a soft "liquid" fade under the status/header area.
 */
export function ProgressiveBlur({
  scrollY,
  fadeDistance = 80,
  maxIntensity = 45,
  height = 110,
  style,
  tint = 'light',
}: Props) {
  const containerStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, fadeDistance], [0, 1], Extrapolation.CLAMP);
    return { opacity };
  });

  // On platforms without BlurView (or web), fall back to a soft gradient-like veil.
  if (!BlurViewComp || Platform.OS === 'web') {
    return (
      <Animated.View pointerEvents="none" style={[styles.wrap, { height }, containerStyle, style]}>
        <View style={[styles.fallback, { height }]} />
        <View style={styles.fallbackFade} />
      </Animated.View>
    );
  }

  // Layered blur: stronger near top, softer below = "progressive" feel.
  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, { height }, containerStyle, style]}>
      <BlurViewComp intensity={maxIntensity} tint={tint} style={StyleSheet.absoluteFill} />
      <View style={[styles.bottomFade, { borderBottomColor: 'transparent' }]} />
    </Animated.View>
  );
}

/**
 * Helper: a fixed top blur that can be used without scroll binding (constant).
 */
export function StaticProgressiveBlur({
  height = 110,
  intensity = 30,
  tint = 'light',
  style,
}: {
  height?: number;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  style?: StyleProp<ViewStyle>;
}) {
  if (!BlurViewComp || Platform.OS === 'web') {
    return <View pointerEvents="none" style={[styles.wrap, { height }, styles.fallback, style]} />;
  }
  return (
    <View pointerEvents="none" style={[styles.wrap, { height }, style]}>
      <BlurViewComp intensity={intensity} tint={tint} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  fallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(246,237,216,0.90)',
  },
  fallbackFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 24,
    backgroundColor: 'rgba(250,250,244,0)',
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 20,
  },
});
