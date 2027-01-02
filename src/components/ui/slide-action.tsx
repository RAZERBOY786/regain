import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';

type Props = {
  label: string;
  onConfirm: () => void;
  color?: string;
};

const THUMB = 44;
const PAD = 4;
const DURATION = 140;

export function SlideAction({ label, onConfirm, color = CLAY.emerald }: Props) {
  const [width, setWidth] = useState(0);
  const [done, setDone] = useState(false);
  const x = useSharedValue(0);
  const maxX = Math.max(0, width - THUMB - PAD * 2);

  const finish = () => {
    if (done) return;
    setDone(true);
    onConfirm();
    setTimeout(() => {
      setDone(false);
      x.value = withTiming(0, { duration: DURATION });
    }, 900);
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      if (maxX <= 0 || done) return;
      x.value = Math.min(Math.max(0, e.translationX), maxX);
    })
    .onEnd(() => {
      if (maxX <= 0) return;
      if (x.value > maxX * 0.78) {
        x.value = withTiming(maxX, { duration: DURATION });
        runOnJS(finish)();
      } else {
        x.value = withTiming(0, { duration: DURATION });
      }
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [0, maxX || 1], [1, 0.15], Extrapolation.CLAMP),
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: x.value + THUMB + PAD,
  }));

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const handlePress = () => {
    if (done) return;
    // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue API
    x.value = withTiming(maxX, { duration: DURATION });
    finish();
  };

  return (
    <Pressable
      style={styles.track}
      onLayout={onLayout}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={label}>
      <Animated.View style={[styles.fill, fillStyle]} />
      <Animated.Text style={[styles.label, labelStyle]} numberOfLines={1}>
        {done ? 'Opening timer' : label}
      </Animated.Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.thumb, { backgroundColor: color }, thumbStyle]}>
          <Icon name="chevronRight" size={20} color={CLAY.onPrimary} />
        </Animated.View>
      </GestureDetector>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    height: THUMB + PAD * 2,
    borderRadius: 12,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(51, 79, 43, 0.10)',
  },
  label: {
    position: 'absolute',
    left: THUMB + 16,
    right: 16,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    color: CLAY.text,
    fontFamily: FontFamily.body,
  },
  thumb: {
    position: 'absolute',
    left: PAD,
    width: THUMB,
    height: THUMB,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
