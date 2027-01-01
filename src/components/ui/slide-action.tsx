import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';

type Props = {
  label: string;
  onConfirm: () => void;
  color?: string;
};

const THUMB = 52;
const PAD = 5;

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
      x.value = withSpring(0, { damping: 18, stiffness: 180 });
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
        x.value = withTiming(maxX, { duration: 120 });
        runOnJS(finish)();
      } else {
        x.value = withSpring(0, { damping: 18, stiffness: 180 });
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
    x.value = withTiming(maxX, { duration: 160 });
    finish();
  };

  return (
    <Pressable style={[styles.track, { borderColor: color }]} onLayout={onLayout} onPress={handlePress} accessibilityRole="button" accessibilityLabel={label}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fillStyle]} />
      <Animated.Text style={[styles.label, labelStyle]} numberOfLines={1}>
        {done ? 'Starting…' : label}
      </Animated.Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.thumb, { backgroundColor: color }, thumbStyle]}>
          <Text style={styles.arrow}>{done ? '✓' : '›'}</Text>
        </Animated.View>
      </GestureDetector>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    height: THUMB + PAD * 2,
    borderRadius: 16,
    backgroundColor: '#F4F4EE',
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 14,
    opacity: 0.18,
  },
  label: {
    position: 'absolute',
    left: THUMB + 18,
    right: 16,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: CLAY.text,
    letterSpacing: 0.2,
    fontFamily: FontFamily.display,
  },
  thumb: {
    position: 'absolute',
    left: PAD,
    width: THUMB,
    height: THUMB,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    marginTop: -2,
  },
});



