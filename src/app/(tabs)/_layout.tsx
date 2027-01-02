import { Tabs, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';
import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/primitives';
import { LiquidGlass, LiquidPill } from '@/components/ui/liquid-glass';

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
  { name: 'insights', href: '/insights', label: 'Insights', icon: 'insights', activeIcon: 'insightsFilled' },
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
      <View style={styles.tabInner}>
        {focused ? (
          <LiquidPill tone="accent" style={styles.activePill}>
            <Icon name={activeIcon} size={20} color={color} />
          </LiquidPill>
        ) : (
          <View style={styles.iconWrap}>
            <Icon name={icon} size={20} color={color} />
          </View>
        )}
        <ThemedText
          variant="labelSm"
          color={color}
          style={[styles.label, focused && styles.labelActive]}
          numberOfLines={1}>
          {label}
        </ThemedText>
      </View>
    </Pressable>
  );
}

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const navBottom = Math.max(insets.bottom, 10);

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <LiquidGlass style={[styles.navBarGlass, { bottom: navBottom }]} pill={false}>
        <View style={styles.navBarInner}>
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
      </LiquidGlass>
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
  navBarGlass: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    backgroundColor: 'rgba(255,255,255,0.9)',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 10,
    overflow: 'hidden',
  },
  navBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  tabSlot: {
    flex: 1,
    alignItems: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 64,
  },
  iconWrap: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  iconWrapActive: {
    backgroundColor: CLAY.emeraldLight,
  },
  activePill: {
    minHeight: 32,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  label: {
    textAlign: 'center',
    fontFamily: FontFamily.body,
    fontSize: 12,
    fontWeight: '600',
  },
  labelActive: {
    fontWeight: '700',
  },
});
