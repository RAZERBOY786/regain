import React, { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';

type Props = {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  /** Called when user submits */
  onSubmit?: () => void;
  /** Start expanded */
  defaultExpanded?: boolean;
};

/**
 * Search pill that expands into a full search field on tap.
 * "Search expand" interaction: compact icon -> full-width input with spring motion.
 */
export function SearchExpand({
  value,
  onChangeText,
  placeholder = 'Search...',
  style,
  onSubmit,
  defaultExpanded = false,
}: Props) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const progress = useSharedValue(defaultExpanded ? 1 : 0);
  const inputRef = useRef<any>(null);

  const open = () => {
    setExpanded(true);
    progress.value = withSpring(1, { damping: 18, stiffness: 220 });
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const close = () => {
    if (value.length > 0) return; // keep open while there's a query
    inputRef.current?.blur();
    progress.value = withSpring(0, { damping: 18, stiffness: 220 });
    setTimeout(() => setExpanded(false), 120);
  };

  const containerAnim = useAnimatedStyle(() => ({
    flex: interpolate(progress.value, [0, 1], [0, 1]),
    minWidth: interpolate(progress.value, [0, 1], [44, 140]),
  }));

  const inputAnim = useAnimatedStyle(() => ({
    opacity: withTiming(expanded ? 1 : 0, { duration: 150 }),
  }));

  const iconWrapAnim = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.value, [0, 1], [1, 0.96]) }],
  }));

  return (
    <Animated.View style={[styles.wrap, containerAnim, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search"
        onPress={open}
        style={styles.pressArea}>
        <Animated.View style={[styles.iconWrap, iconWrapAnim]}>
          <Icon name="search" size={18} color={CLAY.textMuted} />
        </Animated.View>
        {expanded ? (
          <Animated.View style={[styles.inputWrap, inputAnim]}>
            <TextInput
              ref={inputRef}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={CLAY.textMuted}
              style={styles.input}
              returnKeyType="search"
              onSubmitEditing={onSubmit}
              onBlur={close}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {value.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                onPress={() => {
                  onChangeText('');
                  inputRef.current?.focus();
                }}
                style={styles.clearBtn}>
                <Icon name="close" size={16} color={CLAY.textMuted} />
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(195,200,189,0.9)',
    overflow: 'hidden',
    // liquid-glass-ish feel
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  pressArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: CLAY.text,
    fontFamily: FontFamily.body,
    paddingVertical: Platform.OS === 'web' ? 8 : 0,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(67,72,64,0.08)',
  },
});
