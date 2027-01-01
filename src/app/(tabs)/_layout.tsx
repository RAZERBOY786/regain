import { Tabs, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';
import { formatClock, useApp } from '@/store/app-store';
import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/primitives';

type TabItem = {
  name: string;
  href: string;
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TabsConfig: readonly TabItem[] = [
  { name: 'index', href: '/', label: 'Home', icon: 'home', activeIcon: 'homeFilled' },
  { name: 'rules', href: '/rules', label: 'Rules', icon: 'shield', activeIcon: 'shieldFilled' },
  { name: 'insights', href: '/insights', label: 'Urge Insights', icon: 'insights', activeIcon: 'insightsFilled' },
  { name: 'profile', href: '/profile', label: 'Profile', icon: 'person', activeIcon: 'personFilled' },
];

function TabButton({
  label,
  icon,
  activeIcon,
  focused,
  onPress,
}: {
  label: string;
  icon: IconName;
  activeIcon: IconName;
  focused: boolean;
  onPress: () => void;
}) {
  const color = focused ? CLAY.berry : CLAY.textMuted;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      style={styles.tabButton}>
      <Icon name={focused ? activeIcon : icon} size={20} color={color} />
      <ThemedText variant="labelSm" color={color} style={styles.label} numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function FocusDock({ bottom }: { bottom: number }) {
  const { state } = useApp();
  const active = state.active;

  if (active) {
    return (
      <View style={[styles.dockWrap, { bottom }]} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open active focus session"
          onPress={() => router.push('/focus-timer')}
          style={styles.livePill}>
          <View style={styles.liveDot} />
          <ThemedText variant="labelMd" color={CLAY.text} style={{ flex: 1 }} numberOfLines={1}>
            {active.mode} · {formatClock(active.secondsLeft)}
          </ThemedText>
          <View style={styles.liveAction}>
            <ThemedText variant="labelSm" color={'#FFFFFF'}>Open</ThemedText>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.dockWrap, { bottom }]} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start focus session"
        onPress={() => router.push('/focus-timer')}
        style={styles.startDock}>
        <View style={styles.startDockIcon}>
          <Icon name="shield" size={18} color={'#FFFFFF'} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText variant="labelMd" color={CLAY.text}>Start Focus</ThemedText>
          <ThemedText variant="labelSm" color={CLAY.textMuted}>Tap to set timer & blocks</ThemedText>
        </View>
        <Icon name="chevronRight" size={18} color={CLAY.textMuted} />
      </Pressable>
    </View>
  );
}

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const [navWidth, setNavWidth] = useState(0);
  const [navHeight, setNavHeight] = useState(0);
  const pillX = useSharedValue(0);
  const hasMeasured = useRef(false);

  const navBottom = Math.max(insets.bottom, 12);
  const dockBottom = navBottom + 76;
  const activeIndex = state.index;

  const navOuterWidth = navWidth || (windowWidth - 32);
  const navContentWidth = Math.max(navOuterWidth - 24 - 2, 0); // horizontal padding + borders
  const tabWidth = navContentWidth / TabsConfig.length;
  const indicatorInset = 8;
  const indicatorWidth = Math.max(tabWidth - indicatorInset * 2, 40);
  const navInnerHeight = navHeight || 68;
  const indicatorHeight = 48;
  const indicatorTop = (navInnerHeight - indicatorHeight) / 2;

  useEffect(() => {
    if (tabWidth <= 0) return;
    const target = activeIndex * tabWidth + (tabWidth - indicatorWidth) / 2;
    if (!hasMeasured.current) {
      hasMeasured.current = true;
      pillX.value = target;
      return;
    }
    pillX.value = withSpring(target, { damping: 18, stiffness: 180, mass: 0.85 });
  }, [activeIndex, tabWidth, indicatorWidth, pillX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));

  const onTabRowLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setNavWidth(width);
    setNavHeight(height);
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <FocusDock bottom={dockBottom} />
      <View onLayout={onTabRowLayout} style={StyleSheet.flatten([styles.nav, { bottom: navBottom }])}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeIndicator,
            { width: indicatorWidth, height: indicatorHeight, top: indicatorTop },
            pillStyle,
          ]}>
          <View style={styles.activeIndicatorBar} />
        </Animated.View>
        {TabsConfig.map((tab, index) => {
          const focused = state.index === index;
          return (
            <TabButton
              key={tab.name}
              label={tab.label}
              icon={tab.icon}
              activeIcon={tab.activeIcon}
              focused={focused}
              onPress={() => {
                if (focused) return;
                const routeName = state.routes[index]?.name ?? tab.name;
                if (navigation?.navigate) {
                  navigation.navigate(routeName as never);
                } else {
                  router.push(tab.href as any);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="rules" options={{ title: 'Rules' }} />
      <Tabs.Screen name="insights" options={{ title: 'Urge Insights' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 100,
  },
  dockWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  livePill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: CLAY.surface,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: CLAY.emerald },
  liveAction: { backgroundColor: CLAY.indigo, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  startDock: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: CLAY.surface,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  startDockIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: CLAY.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nav: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    zIndex: 100,
    elevation: 8,
    backgroundColor: CLAY.surface,
    borderRadius: 28,
    minHeight: 68,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    overflow: 'visible',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    backgroundColor: '#E7EFE1',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CFDCC5',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },
  activeIndicatorBar: {
    width: 16,
    height: 3,
    borderRadius: 999,
    backgroundColor: CLAY.indigo,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 10,
    minHeight: 56,
  },
  label: {
    textAlign: 'center',
    fontFamily: FontFamily.body,
    fontSize: 10,
  },
});
