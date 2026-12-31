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
            { marginBottom: Math.max(insets.bottom, 10), paddingBottom: Space.sm },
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
    backgroundColor: 'rgba(250, 245, 238, 0.96)',
    borderRadius: 999,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomWidth: 4,
    borderRightWidth: 2,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#FFFFFF',
    borderBottomColor: 'rgba(214,202,187,0.78)',
    borderRightColor: 'rgba(214,202,187,0.52)',
    paddingHorizontal: Space.lg,
    paddingTop: Space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#D6CABB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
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



