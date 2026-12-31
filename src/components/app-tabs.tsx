import type { Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLAY } from '@/theme/clay';
import { Space } from '@/constants/design';

import { Icon, type IconName } from './ui/icon';
import { ThemedText } from './ui/primitives';

type TabItem = {
  name: string;
  href: Href;
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TabsConfig: readonly TabItem[] = [
  { name: 'home', href: '/', label: 'Home', icon: 'home', activeIcon: 'homeFilled' },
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
  const color = isFocused ? CLAY.indigo : CLAY.textMuted;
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

/** Shared FocusShield custom tab layout + bottom navigation bar. */
export default function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <View
          style={StyleSheet.flatten([
            styles.nav,
            { bottom: Math.max(insets.bottom, 10) },
          ])}>
          {TabsConfig.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton
                label={tab.label}
                icon={tab.icon}
                activeIcon={tab.activeIcon}
              />
            </TabTrigger>
          ))}
        </View>
      </TabList>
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
  nav: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
    alignSelf: 'center',
    maxWidth: 398,
    backgroundColor: '#FBF6EF',
    borderRadius: 999,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 5,
    borderRightWidth: 3,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#FFFFFF',
    borderBottomColor: '#B9A58E',
    borderRightColor: '#C9B8A2',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#8C7A66',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xs,
    paddingVertical: Space.xs,
  },
  label: {
    textAlign: 'center',
  },
});





