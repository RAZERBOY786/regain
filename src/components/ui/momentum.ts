import {
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

/**
 * Momentum projection: projects content slightly in the scroll direction based on
 * scroll velocity, then springs back. Gives a "physical" momentum feel.
 *
 * Usage:
 *   const { scrollY, onScroll, projectionStyle } = useMomentumProjection();
 *   <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>...
 *     <Animated.View style={projectionStyle}>...content...</Animated.View>
 */
export function useMomentumProjection(strength = 0.06, clamp = 18) {
  const scrollY = useSharedValue(0);
  const velocity = useSharedValue(0);
  const projection = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
      // Derive a gentle projection from velocity
      const v = e.velocity?.y ?? 0;
      velocity.value = v;
      const next = Math.max(-clamp, Math.min(clamp, -v * strength));
      projection.value = withSpring(next, { damping: 18, stiffness: 180, mass: 0.6 });
    },
    onEndDrag: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
    onMomentumEnd: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
  });

  const projectionStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: projection.value }],
  }));

  return { scrollY, onScroll, projectionStyle, projection };
}

/**
 * Simpler variant: scale+translate "momentum" on a card based on scroll position.
 * Use per-item in a list for a projection feel.
 */
export function useScrollMomentumItem(scrollY: SharedValue<number>, index: number, itemHeight = 120) {
  const style = useAnimatedStyle(() => {
    const center = index * itemHeight;
    const distance = (scrollY.value - center) / 400;
    const scale = 1 - Math.min(0.03, Math.abs(distance) * 0.015);
    return {
      transform: [{ scale }],
    };
  });
  return style;
}
