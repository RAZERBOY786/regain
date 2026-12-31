import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { CLAY } from '../theme/clay';

const SPRING_CONFIG = { damping: 14, stiffness: 280 };

/**
 * 1. Puffy 3D Clay Card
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
 * 2. Interactive Clay Toggle Pill (Bouncy press + color shift)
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
        scale.value = withSpring(0.96, SPRING_CONFIG);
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

        {/* Puffy Switch Track */}
        <View
          style={[
            styles.switchTrack,
            { backgroundColor: active ? accentColor : '#D69398' },
          ]}>
          {/* Puffy Switch Knob */}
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
 * 3. Big Tactile Clay Action Button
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
        scale.value = withSpring(0.94, SPRING_CONFIG);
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
    borderRadius: 28,
    padding: 20,
    // Puffy 3D clay bevel
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 5,
    borderRightWidth: 3,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.85)',
    borderBottomColor: 'rgba(190, 110, 120, 0.42)',
    borderRightColor: 'rgba(190, 110, 120, 0.24)',
    // Android drop shadow
    elevation: 6,
    shadowColor: CLAY.shadowDark,
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CLAY.surface,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 12,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomWidth: 4,
    borderRightWidth: 2,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#FFFFFF',
    borderBottomColor: '#DDA6AA',
    borderRightColor: '#ECC8CA',
    elevation: 3,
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
    width: 58,
    height: 32,
    borderRadius: 20,
    padding: 4,
    justifyContent: 'center',
    borderTopWidth: 2,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  switchKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0,0,0,0.12)',
    elevation: 3,
  },
  clayButton: {
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderTopWidth: 2,
    borderLeftWidth: 1.5,
    borderBottomWidth: 5,
    borderTopColor: 'rgba(255,255,255,0.45)',
    borderLeftColor: 'rgba(255,255,255,0.3)',
    borderBottomColor: 'rgba(0,0,0,0.22)',
    elevation: 5,
  },
  clayButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});


