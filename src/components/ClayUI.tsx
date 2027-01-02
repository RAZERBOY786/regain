import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { CLAY } from '../theme/clay';
import { FontFamily } from '@/constants/design';

const PRESS_DURATION = 120;

/**
 * Quiet tonal card on the stone-ivory canvas.
 */
export function ClayCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.clayCard, style]}>{children}</View>;
}

/**
 * Toggle row with a short, flat press response.
 */
export function ClayToggleRow({
  label,
  subtitle,
  active,
  onToggle,
  compact = false,
  flat = false,
}: {
  label: string;
  subtitle?: string;
  active: boolean;
  /** Kept for call-site compatibility; all chrome toggles use one accent. */
  accentColor?: string;
  onToggle: () => void;
  compact?: boolean;
  flat?: boolean;
}) {
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      onPress={onToggle}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        opacity.value = withTiming(0.7, { duration: PRESS_DURATION });
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        opacity.value = withTiming(1, { duration: PRESS_DURATION });
      }}>
      <Animated.View
        style={[
          styles.toggleRow,
          compact && styles.toggleRowCompact,
          flat && styles.toggleRowFlat,
          animatedStyle,
        ]}>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, compact && styles.rowTitleCompact]}>
            {label}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.rowSubtitle, compact && styles.rowSubtitleCompact]}
              numberOfLines={compact ? 1 : undefined}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.switchTrack,
            compact && styles.switchTrackCompact,
            { backgroundColor: active ? CLAY.indigo : '#E4E6DE' },
          ]}>
          <View
            style={[
              styles.switchKnob,
              compact && styles.switchKnobCompact,
              { alignSelf: active ? 'flex-end' : 'flex-start' },
            ]}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
}

/**
 * Primary action button with a short press response.
 */
export function ClayButton({
  label,
  color = CLAY.indigo,
  onPress,
}: {
  label: string;
  color?: string;
  onPress: () => void;
}) {
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        opacity.value = withTiming(0.82, { duration: PRESS_DURATION });
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        opacity.value = withTiming(1, { duration: PRESS_DURATION });
      }}>
      <Animated.View
        style={[styles.clayButton, { backgroundColor: color }, animatedStyle]}>
        <Text style={styles.clayButtonText}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clayCard: {
    backgroundColor: CLAY.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: CLAY.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  toggleRowCompact: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 0,
    borderRadius: 12,
  },
  toggleRowFlat: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    marginBottom: 0,
    paddingHorizontal: 4,
    borderRadius: 0,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: CLAY.text,
    fontFamily: FontFamily.body,
  },
  rowTitleCompact: {
    fontSize: 14,
  },
  rowSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
  rowSubtitleCompact: {
    fontSize: 12,
  },
  switchTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  switchTrackCompact: {
    width: 40,
    height: 24,
    borderRadius: 12,
    padding: 2,
  },
  switchKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  switchKnobCompact: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  clayButton: {
    minHeight: 44,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clayButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: FontFamily.body,
  },
});
