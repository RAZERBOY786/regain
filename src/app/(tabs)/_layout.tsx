import type { Href } from 'expo-router';
import { router, usePathname } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';
import { formatClock, useApp } from '@/store/app-store';

import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/primitives';

type TabItem = {
  name: string;
  href: Href;
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TabsConfig: readonly TabItem[] = [
  { name: 'index', href: '/', label: 'Home', icon: 'home', activeIcon: 'homeFilled' },
  { name: 'rules', href: '/rules', label: 'Rules', icon: 'shield', activeIcon: 'shieldFilled' },
  {
    name: 'insights',
    href: '/insights',
    label: 'Urge Insights',
    icon: 'insights',
    activeIcon: 'insightsFilled',
  },
  { name: 'profile', href: '/profile', label: 'Profile', icon: 'person', activeIcon: 'personFilled' },
];

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    label: string;
    icon: IconName;
    activeIcon: IconName;
  };

function TabButton({ isFocused, label, icon, activeIcon, ...props }: TabButtonProps) {
  const color = isFocused ? CLAY.berry : CLAY.textMuted;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={styles.tabButton}>
      <Icon name={isFocused ? activeIcon : icon} size={20} color={color} />
      <ThemedText variant="labelSm" color={color} style={styles.label}>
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

function getActiveIndex(pathname: string) {
  if (pathname === '/' || pathname === '/index' || pathname === '/(tabs)' || pathname === '/(tabs)/index') return 0;
  if (pathname.startsWith('/rules')) return 1;
  if (pathname.startsWith('/insights')) return 2;
  if (pathname.startsWith('/profile')) return 3;
  return 0;
}

/** Shared FocusShield custom tab layout + bottom navigation bar. */
export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { width: windowWidth } = useWindowDimensions();
  const [navHeight, setNavHeight] = useState(0);
  const pillX = useSharedValue(0);
  const hasMeasured = useRef(false);

  const navBottom = Math.max(insets.bottom, 12);
  const dockBottom = navBottom + 76;
  const activeIndex = getActiveIndex(pathname);
  const navOuterWidth = Math.min(windowWidth - 32, 420);
  const navContentWidth = navOuterWidth - 24 - 2; // horizontal padding + borders
  const tabWidth = navContentWidth / TabsConfig.length;
  const indicatorInset = 6;
  const indicatorWidth = Math.max(tabWidth - indicatorInset * 2, 44);
  const navInnerHeight = navHeight || 68;
  const indicatorHeight = 44;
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
    setNavHeight(e.nativeEvent.layout.height);
  };

  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <View style={styles.overlay} pointerEvents="box-none">
        <FocusDock bottom={dockBottom} />
        <TabList
          onLayout={onTabRowLayout}
          style={StyleSheet.flatten([styles.nav, { bottom: navBottom }])}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              {
                width: indicatorWidth,
                height: indicatorHeight,
                top: indicatorTop,
              },
              pillStyle,
            ]}>
            <View style={styles.activeIndicatorBar} />
          </Animated.View>
          <TabTrigger name="index" href="/" asChild>
            <TabButton label="Home" icon="home" activeIcon="homeFilled" />
          </TabTrigger>
          <TabTrigger name="rules" href="/rules" asChild>
            <TabButton label="Rules" icon="shield" activeIcon="shieldFilled" />
          </TabTrigger>
          <TabTrigger name="insights" href="/insights" asChild>
            <TabButton label="Urge Insights" icon="insights" activeIcon="insightsFilled" />
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton label="Profile" icon="person" activeIcon="personFilled" />
          </TabTrigger>
        </TabList>
      </View>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
    backgroundColor: CLAY.bg,
  },
  slot: {
    flex: 1,
  },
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
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: CLAY.emerald,
  },
  liveAction: {
    backgroundColor: CLAY.indigo,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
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
    backgroundColor: '#E6EFE0',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C9D8BE',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 5,
  },
  activeIndicatorBar: {
    width: 18,
    height: 3,
    borderRadius: 2,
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
  },
});








