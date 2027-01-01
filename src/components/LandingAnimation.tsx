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

// All stage geometry is derived from one shared center point (STAGE / 2, STAGE / 2).
const STAGE_SIZE = 320;
const STAGE_CENTER = STAGE_SIZE / 2;
const ORBIT_SIZE = 248;
const BUBBLE_SIZE = 44;
const BUBBLE_OFFSET = 105; // diagonal distance from stage center to each bubble center
const BUBBLE_INSET = STAGE_CENTER - BUBBLE_OFFSET - BUBBLE_SIZE / 2; // exact top/left inset

const BAR_TRACK_WIDTH = 180;
const BAR_PAD = 2;
const BAR_INNER_WIDTH = BAR_TRACK_WIDTH - BAR_PAD * 2;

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
      { translateY: (1 - enter.value) * 30 - bob.value * 6 },
      { scale: 0.5 + enter.value * 0.5 },
    ],
  }));

  return (
    <Reanimated.View style={[styles.bubble, bubbleStyle, animatedStyle]}>
      {children}
    </Reanimated.View>
  );
}

/** Flex-centered full-stage layer so non-absolute children always share the exact stage center. */
function CenterLayer({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <Reanimated.View style={[styles.centerLayer, style]}>{children}</Reanimated.View>;
}

export function LandingAnimation({ onFinish }: { onFinish: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compactScale = width < 360 ? 0.86 : 1;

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

  const haloOuterStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + halo.value * 0.35,
    transform: [{ scale: 0.88 + halo.value * 0.18 }],
  }));

  const haloInnerStyle = useAnimatedStyle(() => ({
    opacity: 0.8 + halo.value * 0.2,
    transform: [{ scale: 0.92 + halo.value * 0.12 }],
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
      {/* Single centered hero group */}
      <Reanimated.View style={[styles.heroGroup, heroLiftStyle]}>
        <View style={styles.stage} pointerEvents="none">
          {/* Ambient apricot & cream halos — centered on the exact same point */}
          <CenterLayer>
            <Reanimated.View style={[styles.haloOuter, haloOuterStyle]} />
          </CenterLayer>
          <CenterLayer>
            <Reanimated.View style={[styles.haloInner, haloInnerStyle]} />
          </CenterLayer>

          {/* Rotating orbit ring with symmetric beads */}
          <CenterLayer>
            <Reanimated.View style={orbitStyle}>
              <View style={styles.orbitRing}>
                <View style={[styles.orbitBead, styles.orbitBeadApricot, { top: -15 }]} />
                <View style={[styles.orbitBead, styles.orbitBeadCream, { bottom: -15 }]} />
              </View>
            </Reanimated.View>
          </CenterLayer>

          {/* Expanding ripple ring */}
          <CenterLayer>
            <Reanimated.View style={[styles.rippleRing, rippleStyle]} />
          </CenterLayer>

          {/* Puffy 3D moss clay emblem */}
          <CenterLayer>
            <Reanimated.View style={[styles.emblemOuter, emblemStyle]}>
              <Icon name="shieldFilled" size={58} color="#FFFFFF" />
              <View style={styles.emblemLockBadge}>
                <Icon name="lock" size={18} color={CLAY.plum} />
              </View>
            </Reanimated.View>
          </CenterLayer>

          {/* Four mirror-symmetric corner bubbles */}
          <FloatingBubble
            delay={480}
            bubbleStyle={{
              top: BUBBLE_INSET,
              left: BUBBLE_INSET,
              backgroundColor: CLAY.surface,
            }}>
            <Icon name="flame" size={20} color={CLAY.berry} />
          </FloatingBubble>
          <FloatingBubble
            delay={620}
            bubbleStyle={{
              top: BUBBLE_INSET,
              left: STAGE_SIZE - BUBBLE_INSET - BUBBLE_SIZE,
              backgroundColor: CLAY.apricot,
            }}>
            <Icon name="sparkles" size={20} color={CLAY.plum} />
          </FloatingBubble>
          <FloatingBubble
            delay={760}
            bubbleStyle={{
              top: STAGE_SIZE - BUBBLE_INSET - BUBBLE_SIZE,
              left: BUBBLE_INSET,
              backgroundColor: CLAY.blush,
            }}>
            <Icon name="target" size={20} color={CLAY.plum} />
          </FloatingBubble>
          <FloatingBubble
            delay={900}
            bubbleStyle={{
              top: STAGE_SIZE - BUBBLE_INSET - BUBBLE_SIZE,
              left: STAGE_SIZE - BUBBLE_INSET - BUBBLE_SIZE,
              backgroundColor: CLAY.surface,
            }}>
            <Icon name="check" size={20} color={CLAY.berry} />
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

      {/* Bottom progress indicator — explicit left:0/right:0 so it centers on every device */}
      <Reanimated.View
        style={[styles.loaderWrap, { bottom: insets.bottom + 46 }, loaderWrapStyle]}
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
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    elevation: 1000,
    overflow: 'hidden',
  },
  heroGroup: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    width: STAGE_SIZE,
    height: STAGE_SIZE,
    position: 'relative',
  },
  centerLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloOuter: {
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(169, 188, 150, 0.32)',
  },
  haloInner: {
    width: 214,
    height: 214,
    borderRadius: 107,
    backgroundColor: 'rgba(244, 247, 241, 0.84)',
  },
  orbitRing: {
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    borderRadius: ORBIT_SIZE / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(95, 122, 87, 0.24)',
  },
  orbitBead: {
    position: 'absolute',
    left: (ORBIT_SIZE - 30) / 2,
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
  orbitBeadApricot: {
    backgroundColor: CLAY.apricot,
    borderBottomColor: 'rgba(47, 68, 54, 0.30)',
    borderRightColor: 'rgba(47, 68, 54, 0.20)',
  },
  orbitBeadCream: {
    backgroundColor: CLAY.surface,
    borderBottomColor: 'rgba(95, 122, 87, 0.30)',
    borderRightColor: 'rgba(95, 122, 87, 0.18)',
  },
  rippleRing: {
    width: 172,
    height: 172,
    borderRadius: 86,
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
    borderBottomColor: 'rgba(47, 68, 54, 0.55)',
    borderRightColor: 'rgba(47, 68, 54, 0.40)',
    elevation: 10,
    shadowColor: CLAY.plum,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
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
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 4,
    borderRightWidth: 3,
    borderTopColor: 'rgba(255, 255, 255, 0.92)',
    borderLeftColor: 'rgba(255, 255, 255, 0.8)',
    borderBottomColor: 'rgba(95, 122, 87, 0.26)',
    borderRightColor: 'rgba(95, 122, 87, 0.16)',
    elevation: 5,
    shadowColor: CLAY.shadowDark,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  titleBlock: {
    alignItems: 'center',
    marginTop: -4,
  },
  wordmark: {
    fontFamily: FontFamily.display,
    fontWeight: '700',
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -1,
    color: CLAY.plum,
    textAlign: 'center',
  },
  taglineBlock: {
    alignItems: 'center',
    marginTop: 10,
  },
  accentBar: {
    width: 52,
    height: 5,
    borderRadius: 3,
    backgroundColor: CLAY.berry,
    marginBottom: 12,
  },
  tagline: {
    fontFamily: FontFamily.body,
    fontWeight: '500',
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: 0.1,
    color: CLAY.textMuted,
    textAlign: 'center',
  },
  loaderWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: BAR_TRACK_WIDTH,
    height: 14,
    borderRadius: 7,
    backgroundColor: CLAY.surface,
    padding: BAR_PAD,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressFill: {
    width: BAR_INNER_WIDTH,
    height: 10,
    borderRadius: 5,
    backgroundColor: CLAY.berry,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
  },
  progressTip: {
    width: 26,
    height: 10,
    backgroundColor: CLAY.apricot,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    textAlign: 'center',
  },
});


