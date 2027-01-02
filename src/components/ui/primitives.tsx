import { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette, Radius, Space, Type, type TypeVariant } from '@/constants/design';
import { CLAY } from '@/theme/clay';
import { useAccent } from '@/store/app-store';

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
/* Screen shell                                                                 */
/* -------------------------------------------------------------------------- */

type ScreenProps = {
  children: React.ReactNode;
  /** Adds bottom clearance for the shared bottom navigation bar. */
  withBottomNav?: boolean;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  withBottomNav = true,
  scroll = true,
  contentStyle,
  style,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const verticalPadding = {
    paddingTop: insets.top + Space.lg,
    paddingBottom: withBottomNav
      ? Space.navClearance + insets.bottom
      : Space.xl + insets.bottom,
  };
  const canvas = <View style={styles.canvas}>{children}</View>;

  return (
    <View style={[styles.root, style]}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, verticalPadding, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets>
          {canvas}
        </ScrollView>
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
  return (
    <View style={[styles.card, highlighted && styles.cardHighlighted, style]}>
      {children}
    </View>
  );
}

export type PillTone = 'default' | 'mint' | 'violet' | 'crimson';

const PillToneStyles: Record<PillTone, { bg: string; text: string }> = {
  default: { bg: CLAY.surfacePressed, text: CLAY.text },
  mint: { bg: Palette.primaryContainer, text: Palette.onPrimaryContainer },
  violet: { bg: Palette.primaryContainer, text: Palette.onPrimaryContainer },
  crimson: { bg: Palette.errorContainer, text: Palette.onErrorContainer },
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
  const colors = PillToneStyles[tone];
  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }, style]}>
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
  small = false,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Kept for call-site compatibility; all chrome toggles use one accent. */
  tone?: 'mint' | 'violet' | 'error';
  small?: boolean;
  accessibilityLabel?: string;
}) {
  const [anim] = useState(() => new Animated.Value(value ? 1 : 0));
  const accent = useAccent();

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 140,
      useNativeDriver: true,
    }).start();
  }, [anim, value]);

  const trackWidth = small ? 36 : 44;
  const trackHeight = small ? 20 : 24;
  const travel = small ? 16 : 20;

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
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
          backgroundColor: value ? accent.primary : '#E4E6DE',
        },
      ]}>
      <Animated.View
        style={[
          styles.toggleThumb,
          {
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
    border: 'transparent',
    text: Palette.onErrorContainer,
  },
  tertiary: { bg: 'transparent', border: 'transparent', text: CLAY.textMuted },
  locked: {
    bg: CLAY.surfacePressed,
    border: CLAY.border,
    text: CLAY.textMuted,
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
          borderColor: colors.border,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
        },
        style,
      ]}>
      {icon ? <Icon name={icon} size={18} color={colors.text} /> : null}
      <ThemedText variant="labelLg" color={colors.text}>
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
          <ThemedText variant="bodySm" color={CLAY.textMuted}>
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
                backgroundColor: selected ? CLAY.surface : 'transparent',
                borderColor: selected ? CLAY.border : 'transparent',
              },
            ]}>
            <ThemedText
              variant="labelMd"
              color={selected ? CLAY.text : CLAY.textMuted}>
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
  value,
  onValueChange,
  right,
}: {
  label: string;
  subtitle?: string;
  icon?: IconName;
  /** Kept for call-site compatibility. */
  iconColor?: string;
  /** Kept for call-site compatibility. */
  tone?: 'mint' | 'violet' | 'error';
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIconBox}>
          {icon ? <Icon name={icon} size={18} color={CLAY.textMuted} /> : null}
        </View>
        <View style={styles.settingText}>
          <ThemedText variant="bodyMd">{label}</ThemedText>
          {subtitle ? (
            <ThemedText variant="bodySm" color={CLAY.textMuted} numberOfLines={2}>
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
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  /** Kept for call-site compatibility; decorative badges are not rendered. */
  badge?: string;
  onPress: () => void;
  tone?: PillTone;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        { backgroundColor: pressed ? CLAY.surfacePressed : CLAY.surface },
      ]}>
      <Icon name={icon} size={18} color={CLAY.textMuted} />
      <View style={styles.actionTileBottom}>
        <ThemedText variant="titleMd">{title}</ThemedText>
        {subtitle ? (
          <ThemedText variant="bodySm" color={CLAY.textMuted} numberOfLines={2}>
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
    borderRadius: Radius.lg,
    padding: Space.lg,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  cardHighlighted: {
    backgroundColor: CLAY.surfacePressed,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.sm,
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
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Space.xl,
  },
  progressTrack: {
    width: '100%',
    borderRadius: Radius.sm,
    backgroundColor: Palette.surfaceHigh,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: Radius.sm,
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
    gap: Space.xs,
    width: '100%',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: Radius.md,
    padding: Space.xs,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: Space.sm,
    paddingHorizontal: Space.md,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    minHeight: 44,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  settingIconBox: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: {
    flex: 1,
    gap: Space.xs,
  },
  actionTile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 112,
    borderWidth: 1,
    borderColor: CLAY.border,
    borderRadius: Radius.md,
    padding: Space.lg,
    justifyContent: 'space-between',
    gap: Space.md,
  },
  actionTileBottom: {
    gap: Space.xs,
  },
});
