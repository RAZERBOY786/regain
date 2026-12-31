import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Reanimated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { FontFamily } from '@/constants/design';
import { CLAY } from '@/theme/clay';

/** Total landing screen time, in milliseconds. */
export const LANDING_DURATION_MS = 3000;
const EXIT_START_MS = 2480;
const EXIT_DURATION_MS = 470;
const BAR_TRACK_WIDTH = 176;
const BAR_INNER_WIDTH = BAR_TRACK_WIDTH - 4;

const CAPTIONS = [
  'Setting up your space',
  'Activating your shields',
  'Ready to focus',
] as const;

function FloatingBubble({
  delay,
  bubbleStyle,
  children,
}: {
  delay: number;
  bubbleStyle: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const enter = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    enter.value = withDelay(
      delay,
      withSpring(1, { damping: 13, stiffness: 210, mass: 0.8 }),
    );
    bob.value = withDelay(
      delay + 300,
      withRepeat(withTiming(1, { duration: 1150, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => {
      cancelAnimation(enter);
      cancelAnimation(bob);
    };
  }, [bob, delay, enter]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, enter.value * 1.5),
    transform: [
      { translateY: (1 - enter.value) * 38 - bob.value * 7 },
      { scale: 0.45 + enter.value * 0.55 },
    ],
  }));

  return (
    <Reanimated.View style={[styles.bubble, bubbleStyle, animatedStyle]}>
      {children}
    </Reanimated.View>
  );
}

export function LandingAnimation({ onFinish }: { onFinish: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compactScale = width < 360 ? 0.88 : 1;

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

  // Shared animation values (UI thread via Reanimated)
  const exit = useSharedValue(0);
  const emblemIn = useSharedValue(0);
  const emblemPop = useSharedValue(0);
  const breath = useSharedValue(0);
  const ripple = useSharedValue(0);
  const orbit = useSharedValue(0);
  const halo = useSharedValue(0);
  const titleIn = useSharedValue(0);
  const taglineIn = useSharedValue(0);
  const loaderIn = useSharedValue(0);
  const load = useSharedValue(0);

  useEffect(() => {
    emblemIn.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
    emblemPop.value = withSpring(1, { damping: 11, stiffness: 175, mass: 0.85 });
    breath.value = withDelay(
      650,
      withRepeat(withTiming(1, { duration: 1050, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    ripple.value = withDelay(
      280,
      withRepeat(withTiming(1, { duration: 1450, easing: Easing.out(Easing.ease) }), -1, false),
    );
    orbit.value = withRepeat(withTiming(360, { duration: 10000, easing: Easing.linear }), -1, false);
    halo.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin) }), -1, true);
    titleIn.value = withDelay(360, withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) }));
    taglineIn.value = withDelay(560, withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) }));
    loaderIn.value = withDelay(700, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
    load.value = withDelay(720, withTiming(1, { duration: 1720, easing: Easing.inOut(Easing.cubic) }));
    exit.value = withDelay(
      EXIT_START_MS,
      withTiming(1, { duration: EXIT_DURATION_MS, easing: Easing.inOut(Easing.cubic) }),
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
      cancelAnimation(emblemPop);
      cancelAnimation(breath);
      cancelAnimation(ripple);
      cancelAnimation(orbit);
      cancelAnimation(halo);
      cancelAnimation(titleIn);
      cancelAnimation(taglineIn);
      cancelAnimation(loaderIn);
      cancelAnimation(load);
    };
  }, [
    breath,
    emblemIn,
    emblemPop,
    exit,
    halo,
    load,
    loaderIn,
    orbit,
    ripple,
    taglineIn,
    titleIn,
  ]);

  const rootStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
  }));

  const heroLiftStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [
      { translateY: -exit.value * 28 },
      { scale: compactScale * (1 + exit.value * 0.12) },
    ],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.65 + halo.value * 0.35,
    transform: [{ scale: 0.86 + halo.value * 0.2 }],
  }));

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbit.value}deg` }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: (1 - ripple.value) * 0.42,
    transform: [{ scale: 0.78 + ripple.value * 1.05 }],
  }));

  const emblemStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, emblemIn.value * 2),
    transform: [
      { rotate: `${-14 * (1 - emblemIn.value)}deg` },
      { scale: (0.32 + emblemPop.value * 0.68) * (1 + breath.value * 0.045) },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleIn.value,
    transform: [{ translateY: (1 - titleIn.value) * 24 }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineIn.value,
    transform: [{ translateY: (1 - taglineIn.value) * 18 }],
  }));

  const accentBarStyle = useAnimatedStyle(() => ({
    opacity: taglineIn.value,
    transform: [{ scaleX: taglineIn.value }],
  }));

  const loaderWrapStyle = useAnimatedStyle(() => ({
    opacity: loaderIn.value,
    transform: [{ translateY: (1 - loaderIn.value) * 14 }],
  }));

  const progressFillStyle = useAnimatedStyle(() => {
    const p = Math.max(0.001, load.value);
    return {
      transform: [
        { translateX: (-BAR_INNER_WIDTH / 2) * (1 - p) },
        { scaleX: p },
      ],
    };
  });

  return (
    <Reanimated.View
      style={[StyleSheet.absoluteFill, styles.root, rootStyle]}
      accessibilityViewIsModal
      accessibilityLabel="FocusShield">
      {/* Soft ambient apricot & cream halo */}
      <View style={styles.haloWrap} pointerEvents="none">
        <Reanimated.View style={[styles.haloOuter, haloStyle]} />
        <Reanimated.View style={[styles.haloInner, haloStyle]} />
      </View>

      {/* Center hero */}
      <View style={styles.centerWrap} pointerEvents="none">
        <Reanimated.View style={[styles.heroBlock, heroLiftStyle]}>
          <View style={styles.emblemStage}>
            {/* Rotating dashed ring with orbiting clay beads */}
            <Reanimated.View style={[styles.orbitRing, orbitStyle]}>
              <View style={[styles.orbitBead, styles.orbitBeadTop]} />
              <View style={[styles.orbitBead, styles.orbitBeadBottom]} />
            </Reanimated.View>

            {/* Expanding ripple ring */}
            <Reanimated.View style={[styles.rippleRing, rippleStyle]} />

            {/* Puffy 3D berry clay emblem */}
            <Reanimated.View style={[styles.emblemOuter, emblemStyle]}>
              <View style={styles.emblemFace}>
                <Icon name="shieldFilled" size={60} color="#FFFFFF" />
              </View>
              <View style={styles.emblemLockBadge}>
                <Icon name="lock" size={18} color={CLAY.plum} />
              </View>
            </Reanimated.View>

            {/* Staggered floating clay bubbles */}
            <FloatingBubble
              delay={480}
              bubbleStyle={[styles.bubbleTopLeft, { backgroundColor: CLAY.surface }]}>
              <Icon name="flame" size={20} color={CLAY.berry} />
            </FloatingBubble>
            <FloatingBubble
              delay={640}
              bubbleStyle={[styles.bubbleTopRight, { backgroundColor: CLAY.apricot }]}>
              <Icon name="sparkles" size={22} color={CLAY.plum} />
            </FloatingBubble>
            <FloatingBubble
              delay={800}
              bubbleStyle={[styles.bubbleBottomLeft, { backgroundColor: CLAY.blush }]}>
              <Icon name="check" size={18} color={CLAY.plum} />
            </FloatingBubble>
          </View>

          {/* Brand wordmark & tagline */}
          <Reanimated.View style={[styles.titleBlock, titleStyle]}>
            <Text style={styles.wordmark}>FocusShield</Text>
          </Reanimated.View>
          <Reanimated.View style={[styles.taglineBlock, taglineStyle]}>
            <Reanimated.View style={[styles.accentBar, accentBarStyle]} />
            <Text style={styles.tagline}>Your focus, protected.</Text>
          </Reanimated.View>
        </Reanimated.View>
      </View>

      {/* Bottom progress indicator */}
      <Reanimated.View
        style={[styles.loaderWrap, { bottom: insets.bottom + 54 }, loaderWrapStyle]}
        pointerEvents="none">
        <View style={styles.progressTrack}>
          <Reanimated.View style={[styles.progressFill, progressFillStyle]}>
            <View style={styles.progressTip} />
          </Reanimated.View>
        </View>
        <View style={styles.captionRow}>
          <View style={styles.captionDot} />
          <Text style={styles.captionText}>{CAPTIONS[captionIndex]}</Text>
        </View>
      </Reanimated.View>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: CLAY.bg,
    zIndex: 1000,
    elevation: 1000,
    overflow: 'hidden',
  },
  haloWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloOuter: {
    position: 'absolute',
    width: 430,
    height: 430,
    borderRadius: 215,
    backgroundColor: 'rgba(243, 159, 90, 0.30)',
  },
  haloInner: {
    position: 'absolute',
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: 'rgba(252, 244, 242, 0.80)',
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  heroBlock: {
    alignItems: 'center',
  },
  emblemStage: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  orbitRing: {
    position: 'absolute',
    width: 244,
    height: 244,
    borderRadius: 122,
    borderWidth: 1.5,
    borderColor: 'rgba(174, 68, 90, 0.22)',
  },
  orbitBead: {
    position: 'absolute',
    left: 105,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 3,
    borderRightWidth: 2,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.7)',
  },
  orbitBeadTop: {
    top: -15,
    backgroundColor: CLAY.apricot,
    borderBottomColor: 'rgba(102, 37, 73, 0.3)',
    borderRightColor: 'rgba(102, 37, 73, 0.2)',
    elevation: 3,
  },
  orbitBeadBottom: {
    bottom: -15,
    backgroundColor: CLAY.surface,
    borderBottomColor: 'rgba(174, 68, 90, 0.32)',
    borderRightColor: 'rgba(174, 68, 90, 0.2)',
    elevation: 3,
  },
  rippleRing: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 3,
    borderColor: CLAY.berry,
  },
  emblemOuter: {
    width: 128,
    height: 128,
    borderRadius: 40,
    backgroundColor: CLAY.berry,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderBottomWidth: 7,
    borderRightWidth: 5,
    borderTopColor: 'rgba(255, 255, 255, 0.45)',
    borderLeftColor: 'rgba(255, 255, 255, 0.35)',
    borderBottomColor: 'rgba(102, 37, 73, 0.55)',
    borderRightColor: 'rgba(102, 37, 73, 0.4)',
    elevation: 10,
    shadowColor: CLAY.plum,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemFace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemLockBadge: {
    position: 'absolute',
    right: -14,
    bottom: -10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CLAY.apricot,
    borderWidth: 3.5,
    borderColor: CLAY.bg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  bubble: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 4,
    borderRightWidth: 3,
    borderTopColor: 'rgba(255, 255, 255, 0.92)',
    borderLeftColor: 'rgba(255, 255, 255, 0.8)',
    borderBottomColor: 'rgba(174, 68, 90, 0.28)',
    borderRightColor: 'rgba(174, 68, 90, 0.18)',
    elevation: 5,
    shadowColor: CLAY.shadowDark,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  bubbleTopLeft: {
    top: 28,
    left: 8,
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  bubbleTopRight: {
    top: 42,
    right: 4,
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  bubbleBottomLeft: {
    bottom: 38,
    left: 26,
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  titleBlock: {
    alignItems: 'center',
  },
  wordmark: {
    fontFamily: FontFamily.display,
    fontWeight: '700',
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -1,
    color: CLAY.plum,
  },
  taglineBlock: {
    alignItems: 'center',
    marginTop: 8,
  },
  accentBar: {
    width: 52,
    height: 5,
    borderRadius: 3,
    backgroundColor: CLAY.berry,
    marginBottom: 14,
  },
  tagline: {
    fontFamily: FontFamily.body,
    fontWeight: '500',
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: 0.1,
    color: CLAY.textMuted,
  },
  loaderWrap: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
  },
  progressTrack: {
    width: BAR_TRACK_WIDTH,
    height: 14,
    borderRadius: 7,
    backgroundColor: CLAY.surface,
    borderWidth: 1,
    borderColor: 'rgba(174, 68, 90, 0.18)',
    padding: 1,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressFill: {
    width: BAR_INNER_WIDTH,
    height: 8,
    borderRadius: 4,
    backgroundColor: CLAY.berry,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
  },
  progressTip: {
    width: 26,
    height: 8,
    backgroundColor: CLAY.apricot,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  captionDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: CLAY.berry,
    marginRight: 8,
  },
  captionText: {
    fontFamily: FontFamily.body,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: CLAY.textMuted,
  },
});
