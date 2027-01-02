import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Reanimated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { FontFamily } from '@/constants/design';
import { CLAY } from '@/theme/clay';

/** Total landing screen time, in milliseconds. */
export const LANDING_DURATION_MS = 3000;
const EXIT_START_MS = 2560;
const EXIT_DURATION_MS = 440;

const EASE = Easing.bezier(0.22, 1, 0.36, 1);

const CAPTIONS = [
  'Setting up your space',
  'Activating your shields',
  'Ready to focus',
] as const;

export function LandingAnimation({ onFinish }: { onFinish: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compactScale = width < 360 ? 0.9 : 1;

  const onFinishRef = useRef(onFinish);
  const finishedRef = useRef(false);
  const [captionIndex, setCaptionIndex] = useState(0);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  // Block Android hardware Back during the brief intro so Home opens cleanly.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const exit = useSharedValue(0);
  const emblemIn = useSharedValue(0);
  const titleIn = useSharedValue(0);
  const taglineIn = useSharedValue(0);
  const loaderIn = useSharedValue(0);
  const load = useSharedValue(0);

  useEffect(() => {
    emblemIn.value = withTiming(1, { duration: 380, easing: EASE });
    titleIn.value = withDelay(120, withTiming(1, { duration: 380, easing: EASE }));
    taglineIn.value = withDelay(220, withTiming(1, { duration: 380, easing: EASE }));
    loaderIn.value = withDelay(360, withTiming(1, { duration: 320, easing: EASE }));
    load.value = withDelay(400, withTiming(1, { duration: 1800, easing: Easing.linear }));
    exit.value = withDelay(
      EXIT_START_MS,
      withTiming(1, { duration: EXIT_DURATION_MS, easing: EASE }),
    );

    const captionTimer1 = setTimeout(() => setCaptionIndex(1), 950);
    const captionTimer2 = setTimeout(() => setCaptionIndex(2), 1950);
    const finishTimer = setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinishRef.current();
      }
    }, LANDING_DURATION_MS);

    return () => {
      clearTimeout(captionTimer1);
      clearTimeout(captionTimer2);
      clearTimeout(finishTimer);
      cancelAnimation(exit);
      cancelAnimation(emblemIn);
      cancelAnimation(titleIn);
      cancelAnimation(taglineIn);
      cancelAnimation(loaderIn);
      cancelAnimation(load);
    };
  }, [emblemIn, exit, load, loaderIn, taglineIn, titleIn]);

  const rootStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
  }));

  const heroStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [
      { translateY: -exit.value * 8 },
      { scale: compactScale },
    ],
  }));

  const emblemStyle = useAnimatedStyle(() => ({
    opacity: emblemIn.value,
    transform: [{ translateY: (1 - emblemIn.value) * 8 }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleIn.value,
    transform: [{ translateY: (1 - titleIn.value) * 8 }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineIn.value,
    transform: [{ translateY: (1 - taglineIn.value) * 8 }],
  }));

  const loaderWrapStyle = useAnimatedStyle(() => ({
    opacity: loaderIn.value,
    transform: [{ translateY: (1 - loaderIn.value) * 8 }],
  }));

  const progressFillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: Math.max(0.001, load.value) }],
  }));

  return (
    <Reanimated.View
      style={[StyleSheet.absoluteFill, styles.root, rootStyle]}
      accessibilityViewIsModal
      accessibilityLabel="FocusShield">
      <Reanimated.View style={[styles.hero, heroStyle]}>
        <Reanimated.View style={[styles.emblem, emblemStyle]}>
          <Icon name="shieldFilled" size={48} color="#FFFFFF" />
        </Reanimated.View>
        <Reanimated.View style={[styles.titleBlock, titleStyle]}>
          <Text style={styles.wordmark}>FocusShield</Text>
        </Reanimated.View>
        <Reanimated.View style={[styles.taglineBlock, taglineStyle]}>
          <View style={styles.accentRule} />
          <Text style={styles.tagline}>Your focus, protected.</Text>
        </Reanimated.View>
      </Reanimated.View>

      <Reanimated.View
        style={[styles.loaderWrap, { bottom: insets.bottom + 40 }, loaderWrapStyle]}
        pointerEvents="none">
        <View style={styles.progressTrack}>
          <Reanimated.View style={[styles.progressFill, progressFillStyle]} />
        </View>
        <Text style={styles.captionText}>{CAPTIONS[captionIndex]}</Text>
      </Reanimated.View>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: CLAY.bg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    elevation: 1000,
    overflow: 'hidden',
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emblem: {
    width: 96,
    height: 96,
    borderRadius: 20,
    backgroundColor: CLAY.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  wordmark: {
    fontFamily: FontFamily.display,
    fontWeight: '600',
    fontSize: 32,
    lineHeight: 38,
    color: CLAY.text,
    textAlign: 'center',
  },
  taglineBlock: {
    alignItems: 'center',
    gap: 12,
  },
  accentRule: {
    width: 40,
    height: 2,
    backgroundColor: CLAY.emerald,
  },
  tagline: {
    fontFamily: FontFamily.body,
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 20,
    color: CLAY.textMuted,
    textAlign: 'center',
  },
  loaderWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 12,
  },
  progressTrack: {
    width: 180,
    height: 4,
    borderRadius: 2,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    overflow: 'hidden',
  },
  progressFill: {
    flex: 1,
    height: '100%',
    backgroundColor: CLAY.emerald,
    transformOrigin: 'left center',
  },
  captionText: {
    fontFamily: FontFamily.body,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    textAlign: 'center',
  },
});
