import { Tabs, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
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
      style={styles.tabSlot}>
      <View style={[styles.pill, focused && styles.pillActive]}>
        <Icon name={focused ? activeIcon : icon} size={18} color={color} />
        <ThemedText
          variant="labelSm"
          color={color}
          style={[styles.label, focused && styles.labelActive]}
          numberOfLines={2}>
          {label}
        </ThemedText>
        <View style={[styles.dot, focused && styles.dotActive]} />
      </View>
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
  const navBottom = Math.max(insets.bottom, 10);
  const dockBottom = navBottom + 100;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <FocusDock bottom={dockBottom} />
      <View style={[styles.navWrap, { bottom: navBottom }]}>
        <View style={styles.navBar}>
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
  navWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  navBar: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 6,
    borderRadius: 999,
    backgroundColor: CLAY.surface,
    borderWidth: 1,
    borderColor: '#C3C8BD',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  tabSlot: {
    flex: 1,
    minWidth: 0,
  },
  pill: {
    minHeight: 64,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  pillActive: {
    alignSelf: 'center',
    width: 76,
    minHeight: 76,
    borderRadius: 38,
    backgroundColor: '#E7EFE1',
    borderWidth: 1,
    borderColor: '#CFDCC5',
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginTop: 1,
  },
  dotActive: {
    backgroundColor: CLAY.indigo,
  },
  label: {
    textAlign: 'center',
    fontFamily: FontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 13,
  },
  labelActive: {
    fontWeight: '700',
  },
});
