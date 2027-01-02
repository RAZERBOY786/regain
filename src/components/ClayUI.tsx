import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { CLAY } from '../theme/clay';
import { FontFamily } from '@/constants/design';

const SPRING_CONFIG = { damping: 16, stiffness: 260 };

/**
 * Clean tonal card (ExpoKit / Olive & Sage design-system style).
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
 * Interactive toggle row with spring press feedback.
 */
export function ClayToggleRow({
  label,
  subtitle,
  active,
  accentColor = CLAY.emerald,
  onToggle,
  compact = false,
  flat = false,
}: {
  label: string;
  subtitle?: string;
  active: boolean;
  accentColor?: string;
  onToggle: () => void;
  compact?: boolean;
  flat?: boolean;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onToggle}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        scale.value = withSpring(0.985, SPRING_CONFIG);
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        scale.value = withSpring(1, SPRING_CONFIG);
      }}>
      <Animated.View style={[styles.toggleRow, compact && styles.toggleRowCompact, flat && styles.toggleRowFlat, animatedStyle]}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={[styles.rowTitle, compact && styles.rowTitleCompact]}>{label}</Text>
          {subtitle ? <Text style={[styles.rowSubtitle, compact && styles.rowSubtitleCompact]} numberOfLines={compact ? 1 : undefined}>{subtitle}</Text> : null}
        </View>

        <View
          style={[
            styles.switchTrack,
            compact && styles.switchTrackCompact,
            { backgroundColor: active ? accentColor : '#C5CCBF' },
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
 * Primary action button with spring press feedback.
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
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        scale.value = withSpring(0.97, SPRING_CONFIG);
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
        scale.value = withSpring(1, SPRING_CONFIG);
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
    backgroundColor: 'rgba(255, 255, 255, 0.76)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.88)',
  },
  toggleRowCompact: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderRadius: 12,
  },
  toggleRowFlat: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    marginBottom: 0,
    paddingHorizontal: 4,
    borderRadius: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: CLAY.text,
    fontFamily: FontFamily.display,
  },
  rowTitleCompact: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSubtitle: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginTop: 2,
    fontFamily: FontFamily.body,
  },
  rowSubtitleCompact: {
    fontSize: 11,
    marginTop: 1,
  },
  switchTrack: {
    width: 52,
    height: 30,
    borderRadius: 15,
    padding: 3,
    justifyContent: 'center',
  },
  switchTrackCompact: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 3,
  },
  switchKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
    elevation: 2,
  },
  switchKnobCompact: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  clayButton: {
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clayButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});



