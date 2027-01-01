import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { CLAY } from '../theme/clay';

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
}: {
  label: string;
  subtitle?: string;
  active: boolean;
  accentColor?: string;
  onToggle: () => void;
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
      <Animated.View style={[styles.toggleRow, animatedStyle]}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={styles.rowTitle}>{label}</Text>
          {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
        </View>

        <View
          style={[
            styles.switchTrack,
            { backgroundColor: active ? accentColor : '#C5CCBF' },
          ]}>
          <View
            style={[
              styles.switchKnob,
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
    backgroundColor: CLAY.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CLAY.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C3C8BD',
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: CLAY.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginTop: 2,
  },
  switchTrack: {
    width: 52,
    height: 30,
    borderRadius: 15,
    padding: 3,
    justifyContent: 'center',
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



