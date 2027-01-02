import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text as RNText,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass, Palette, Radius, Space, Type, type TypeVariant } from '@/constants/design';
import { CLAY } from '@/theme/clay';
import { useAccent } from '@/store/app-store';
import { ProgressiveBlur } from '@/components/ui/progressive-blur';

import { Icon, type IconName } from './icon';

/* -------------------------------------------------------------------------- */
/* Typography                                                                  */
/* -------------------------------------------------------------------------- */

type ThemedTextProps = {
  variant?: TypeVariant;
  color?: string;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  numberOfLines?: number;
};

export function ThemedText({
  variant = 'bodyMd',
  color = CLAY.text,
  style,
  children,
  numberOfLines,
}: ThemedTextProps) {
  return (
    <RNText
      numberOfLines={numberOfLines}
      style={[Type[variant], { color }, style]}>
      {children}
    </RNText>
  );
}

/* -------------------------------------------------------------------------- */
/* Ambient glow                                                                 */
/* -------------------------------------------------------------------------- */

export type GlowTone = 'violet' | 'mint' | 'crimson';

const GlowSources = {
  violet: require('@/assets/images/glow-violet.png'),
  mint: require('@/assets/images/glow-mint.png'),
  crimson: require('@/assets/images/glow-crimson.png'),
};

const GlowTints: Record<GlowTone, string> = {
  violet: CLAY.apricot,
  mint: CLAY.berry,
  crimson: CLAY.berry,
};

export function Glow({
  tone = 'violet',
  size = 288,
  top = 0,
  opacity = 1,
}: {
  tone?: GlowTone;
  size?: number;
  top?: number;
  opacity?: number;
}) {
  return (
    <Image
      source={GlowSources[tone]}
      tintColor={GlowTints[tone]}
      contentFit="contain"
      pointerEvents="none"
      style={{
        position: 'absolute',
        top,
        width: size,
        height: size,
        alignSelf: 'center',
        opacity,
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Press feedback                                                               */
/* -------------------------------------------------------------------------- */

const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

export function PressableScale({
  children,
  onPress,
  onPressIn,
  onPressOut,
  style,
  disabled,
  scaleTo = 0.97,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  hitSlop,
}: {
  children: React.ReactNode;
  onPress?: PressableProps['onPress'];
  onPressIn?: PressableProps['onPressIn'];
  onPressOut?: PressableProps['onPressOut'];
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  scaleTo?: number;
  accessibilityRole?: PressableProps['accessibilityRole'];
  accessibilityLabel?: string;
  accessibilityState?: PressableProps['accessibilityState'];
  hitSlop?: PressableProps['hitSlop'];
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      hitSlop={hitSlop}
      disabled={disabled}
      onPress={onPress}
      onPressIn={(e) => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue is intentionally mutable
        scale.value = withSpring(scaleTo, { damping: 18, stiffness: 320, mass: 0.7 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue is intentionally mutable
        scale.value = withSpring(1, { damping: 16, stiffness: 260, mass: 0.7 });
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}>
      {children}
    </AnimatedPressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Live status dot                                                              */
/* -------------------------------------------------------------------------- */

export function PulseDot({ color, size = 10 }: { color: string; size?: number }) {
  const pulse = useSharedValue(0.6);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 1.1 }],
    opacity: 0.35 * (1 - pulse.value),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Reanimated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          ringStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Screen shell                                                                 */
/* -------------------------------------------------------------------------- */

type ScreenProps = {
  children: React.ReactNode;
  glow?: GlowTone;
  glowSize?: number;
  glowTop?: number;
  /** Adds bottom clearance for the shared bottom navigation bar. */
  withBottomNav?: boolean;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  /** Progressive blur ramp at top when scrolled. */
  progressiveBlur?: boolean;
  /** Momentum projection on content while scrolling. */
  momentumProjection?: boolean;
};

export function Screen({
  children,
  glow,
  glowSize = 288,
  glowTop = 0,
  withBottomNav = true,
  scroll = true,
  contentStyle,
  style,
  progressiveBlur = true,
  momentumProjection = true,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const accent = useAccent();
  const glowTone = glow ?? accent.glow;
  const scrollY = useSharedValue(0);
  const projection = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
      if (momentumProjection) {
        const v = e.velocity?.y ?? 0;
        const next = Math.max(-14, Math.min(14, -v * 0.05));
        projection.value = withSpring(next, { damping: 18, stiffness: 180, mass: 0.6 });
      }
    },
    onEndDrag: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
    onMomentumEnd: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
  });

  const momentumStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: projection.value }],
  }));

  const verticalPadding = {
    paddingTop: insets.top + Space.xl,
    paddingBottom: withBottomNav
      ? Space.navClearance + insets.bottom
      : Space.xl + insets.bottom,
  };
  const canvas = (
    <Reanimated.View style={[styles.canvas, momentumProjection && momentumStyle]}>
      {children}
    </Reanimated.View>
  );

  return (
    <View style={[styles.root, style]}>
      {glowTone ? <Glow tone={glowTone} size={glowSize} top={glowTop} /> : null}
      {progressiveBlur ? (
        <ProgressiveBlur scrollY={scrollY} height={insets.top + 56} fadeDistance={70} />
      ) : null}
      {scroll ? (
        <Reanimated.ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, verticalPadding, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          onScroll={onScroll}
          scrollEventThrottle={16}>
          {canvas}
        </Reanimated.ScrollView>
      ) : (
        <View style={[styles.nonScroll, styles.content, verticalPadding, contentStyle]}>
          {canvas}
        </View>
      )}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Surfaces                                                                     */
/* -------------------------------------------------------------------------- */

export function Card({
  children,
  style,
  highlighted = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  highlighted?: boolean;
}) {
  const accent = useAccent();
  return (
    <View
      style={[
        styles.card,
        highlighted && { borderColor: accent.primary },
        style,
      ]}>
      {children}
    </View>
  );
}

export type PillTone = 'default' | 'mint' | 'violet' | 'crimson';

const PillToneStyles: Record<PillTone, { bg: string; border: string; text: string }> = {
  default: {
    bg: Glass.card,
    border: Palette.outlineVariant,
    text: Palette.onSurface,
  },
  mint: {
    bg: Palette.secondaryContainer,
    border: Palette.secondary,
    text: Palette.onSecondaryContainer,
  },
  violet: {
    bg: Palette.primaryContainer,
    border: Palette.primary,
    text: Palette.onPrimaryContainer,
  },
  crimson: {
    bg: Palette.errorContainer,
    border: Palette.error,
    text: Palette.onErrorContainer,
  },
};

export function Pill({
  children,
  tone = 'default',
  icon,
  iconColor,
  style,
  textVariant = 'labelMd',
}: {
  children: React.ReactNode;
  tone?: PillTone;
  icon?: IconName;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
  textVariant?: TypeVariant;
}) {
  const accent = useAccent();
  const t = PillToneStyles[tone];
  const colors =
    tone === 'violet'
      ? {
          bg: accent.primaryContainer,
          border: accent.primary,
          text: accent.onPrimaryContainer,
        }
      : t;
  return (
    <View style={[styles.pill, { backgroundColor: colors.bg, borderColor: colors.border }, style]}>
      {icon ? <Icon name={icon} size={16} color={iconColor ?? colors.text} /> : null}
      <ThemedText variant={textVariant} color={colors.text}>
        {children}
      </ThemedText>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Toggle                                                                       */
/* -------------------------------------------------------------------------- */

export function Toggle({
  value,
  onValueChange,
  tone = 'mint',
  small = false,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  tone?: 'mint' | 'violet' | 'error';
  small?: boolean;
  accessibilityLabel?: string;
}) {
  const [anim] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 120,
      useNativeDriver: true,
    }).start();
  }, [anim, value]);

  const trackWidth = small ? 36 : 44;
  const trackHeight = small ? 20 : 24;
  const travel = small ? 16 : 20;

  const accent = useAccent();
  const onTrack = {
    mint: Palette.secondary,
    violet: accent.primary,
    error: Palette.error,
  }[tone];
  const onThumb = {
    mint: Palette.onSecondary,
    violet: Palette.onPrimary,
    error: Palette.onError,
  }[tone];

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
  });
  const thumbColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [Palette.onSurfaceVariant, onThumb],
  });

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      onPress={() => onValueChange(!value)}
      style={[
        styles.toggleTrack,
        {
          width: trackWidth,
          height: trackHeight,
          backgroundColor: value ? onTrack : '#D7E2CF',
          borderColor: value ? onTrack : '#A8AEA2',
        },
      ]}>
      <Animated.View
        style={[
          styles.toggleThumb,
          {
            backgroundColor: thumbColor,
            transform: [{ translateX }],
          },
        ]}
      />
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Buttons                                                                      */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'mint' | 'destructive' | 'tertiary' | 'locked';

const ButtonStyles: Record<
  ButtonVariant,
  { bg: string; border: string; text: string }
> = {
  primary: { bg: Palette.primary, border: Palette.primary, text: Palette.onPrimary },
  mint: { bg: Palette.secondary, border: Palette.secondary, text: Palette.onSecondary },
  destructive: {
    bg: Palette.errorContainer,
    border: Palette.error,
    text: Palette.onErrorContainer,
  },
  tertiary: { bg: 'transparent', border: 'transparent', text: Palette.onSurfaceVariant },
  locked: {
    bg: Palette.surfaceHigh,
    border: Palette.outlineVariant,
    text: Palette.onSurfaceVariant,
  },
};

type ButtonProps = {
  label: string;
  variant?: ButtonVariant;
  icon?: IconName;
  onPress?: PressableProps['onPress'];
  onPressIn?: PressableProps['onPressIn'];
  onPressOut?: PressableProps['onPressOut'];
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Button({
  label,
  variant = 'primary',
  icon,
  onPress,
  onPressIn,
  onPressOut,
  disabled = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const accent = useAccent();
  const s = ButtonStyles[variant];
  const colors =
    variant === 'primary'
      ? { ...s, bg: accent.primary, border: accent.primary }
      : s;
  const isTertiary = variant === 'tertiary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.bg,
          borderBottomColor: isTertiary ? 'rgba(190,110,120,0.36)' : 'rgba(0,0,0,0.18)',
          borderRightColor: isTertiary ? 'rgba(190,110,120,0.22)' : 'rgba(0,0,0,0.10)',
          borderTopColor: isTertiary ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
          borderLeftColor: isTertiary ? '#FFFFFF' : 'rgba(255,255,255,0.30)',
          paddingVertical: isTertiary ? Space.sm : Space.lg,
          paddingHorizontal: isTertiary ? Space.xl : Space.xl,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
          transform: pressed && !disabled && !isTertiary ? [{ scale: 0.98 }] : [],
        },
        style,
      ]}>
      {icon ? <Icon name={icon} size={20} color={colors.text} /> : null}
      <ThemedText variant={isTertiary ? 'labelMd' : 'labelLg'} color={colors.text}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Section heading, segmented control, setting row, action tile                */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionHeadingText}>
        <ThemedText variant="titleLg">{title}</ThemedText>
        {subtitle ? (
          <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[
              styles.segmentItem,
              {
                backgroundColor: selected
                  ? Palette.secondaryContainer
                  : Palette.surfaceHigh,
                borderColor: selected ? Palette.onSecondaryContainer : Palette.outlineVariant,
              },
            ]}>
            <ThemedText
              variant="labelMd"
              color={selected ? Palette.onSecondaryContainer : Palette.onSurfaceVariant}>
              {option}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SettingRow({
  label,
  subtitle,
  icon,
  iconColor,
  value,
  onValueChange,
  tone = 'violet',
  right,
}: {
  label: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: string;
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  tone?: 'mint' | 'violet' | 'error';
  right?: React.ReactNode;
}) {
  const accent = useAccent();
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        {icon ? <Icon name={icon} size={20} color={iconColor ?? accent.primary} /> : null}
        <View style={styles.settingText}>
          <ThemedText variant="bodyMd">{label}</ThemedText>
          {subtitle ? (
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
      </View>
      {right ??
        (onValueChange && value !== undefined ? (
          <Toggle
            value={value}
            onValueChange={onValueChange}
            tone={tone}
            accessibilityLabel={label}
          />
        ) : null)}
    </View>
  );
}

export function ActionTile({
  icon,
  title,
  subtitle,
  badge,
  onPress,
  tone = 'default',
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  badge?: string;
  onPress: () => void;
  tone?: PillTone;
}) {
  const theme = useAccent();
  const accent = {
    default: theme.primary,
    mint: Palette.primary,
    violet: theme.onPrimaryContainer,
    crimson: Palette.error,
  }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        { opacity: pressed ? 0.88 : 1 },
      ]}>
      <View style={styles.actionTileTop}>
        <Icon name={icon} size={22} color={accent} />
        {badge ? (
          <View style={[styles.actionBadge, { backgroundColor: theme.primaryContainer }]}>
            <ThemedText variant="labelSm" color={theme.onPrimaryContainer}>
              {badge}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.actionTileBottom}>
        <ThemedText variant="titleMd">{title}</ThemedText>
        {subtitle ? (
          <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Progress bar                                                                */
/* -------------------------------------------------------------------------- */

export function ProgressBar({
  progress,
  color,
  height = 8,
  style,
}: {
  progress: number;
  color?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const accent = useAccent();
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.progressTrack, { height }, style]}>
      <View
        style={[
          styles.progressFill,
          { width: `${clamped * 100}%`, backgroundColor: color ?? accent.primary, height },
        ]}
      />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Radial progress ring (violet gradient, drawn with pure RN views)             */
/* -------------------------------------------------------------------------- */

function lerpColor(from: string, to: string, t: number): string {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function RadialProgress({
  size = 176,
  stroke = 10,
  progress = 0.8,
  children,
}: {
  size?: number;
  stroke?: number;
  progress?: number;
  children?: React.ReactNode;
}) {
  const accent = useAccent();
  const segments = 90;
  const radius = size / 2 - stroke / 2;
  const center = size / 2;
  const segWidth = (2 * Math.PI * radius) / segments + 1.2;
  const filled = Math.round(Math.max(0, Math.min(1, progress)) * segments);
  const items = Array.from({ length: segments }, (_, i) => {
    const angle = (i * 360) / segments;
    const isFilled = i < filled;
    const color = isFilled
      ? lerpColor(accent.primary, accent.primaryLight, i / Math.max(1, segments - 1))
      : Palette.surfaceHighest;
    return (
      <View
        key={i}
        style={{
          position: 'absolute',
          left: center - segWidth / 2,
          top: center - stroke / 2,
          width: segWidth,
          height: stroke,
          backgroundColor: color,
          transform: [{ rotate: `${angle}deg` }, { translateY: -radius }],
        }}
      />
    );
  });

  // Round caps on the start and end of the active arc
  const capAt = (index: number, color: string) => {
    const angle = (index * 360) / segments;
    return (
      <View
        style={{
          position: 'absolute',
          left: center - stroke / 2,
          top: center - stroke / 2,
          width: stroke,
          height: stroke,
          borderRadius: stroke / 2,
          backgroundColor: color,
          transform: [{ rotate: `${angle}deg` }, { translateY: -radius }],
        }}
      />
    );
  };

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={StyleSheet.absoluteFill}>{items}</View>
      {filled > 0 ? capAt(0, accent.primary) : null}
      {filled > 1 ? capAt(filled - 1, lerpColor(accent.primary, accent.primaryLight, filled / segments)) : null}
      <View style={styles.radialContent}>{children}</View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                       */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CLAY.bg,
    overflow: 'hidden',
  },
  scroll: {
    flex: 1,
  },
  nonScroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
  },
  canvas: {
    width: '100%',
    maxWidth: 430,
    paddingHorizontal: Space.page,
    gap: Space.lg,
  },
  card: {
    backgroundColor: CLAY.surface,
    borderRadius: 20,
    padding: Space.lg,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    alignSelf: 'flex-start',
  },
  toggleTrack: {
    borderRadius: Radius.full,
    padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: Radius.full,
    backgroundColor: '#FFFFFF',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    borderRadius: 14,
  },
  progressTrack: {
    width: '100%',
    borderRadius: Radius.full,
    backgroundColor: '#E9E8E3',
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: Radius.full,
  },
  radialContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xs,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  sectionHeadingText: {
    flex: 1,
    gap: Space.xs,
  },
  segmented: {
    flexDirection: 'row',
    gap: Space.sm,
    width: '100%',
  },
  segmentItem: {
    flex: 1,
    paddingVertical: Space.sm,
    paddingHorizontal: Space.md,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    minHeight: 28,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  settingText: {
    flex: 1,
    gap: Space.xs,
  },
  actionTile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 112,
    backgroundColor: Glass.card,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.lg,
    padding: Space.lg,
    justifyContent: 'space-between',
    gap: Space.md,
  },
  actionTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  actionBadge: {
    backgroundColor: Palette.primaryContainer,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
  },
  actionTileBottom: {
    gap: Space.xs,
  },
});
