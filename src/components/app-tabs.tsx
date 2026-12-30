import type { Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass, Palette, Space } from '@/constants/design';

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
  const color = isFocused ? Palette.onPrimaryContainer : Palette.onSurfaceVariant;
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
            { paddingBottom: insets.bottom + Space.sm },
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
    backgroundColor: Palette.surface,
  },
  slot: {
    flex: 1,
  },
  nav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignSelf: 'center',
    maxWidth: 430,
    backgroundColor: Glass.nav,
    borderTopWidth: 1,
    borderTopColor: Palette.outlineVariant,
    paddingHorizontal: Space.lg,
    paddingTop: Space.sm,
    flexDirection: 'row',
    alignItems: 'center',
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
