import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import {
  ActionTile,
  Card,
  Screen,
  SectionHeading,
  ThemedText,
} from '@/components/ui/primitives';
import { Palette, Radius, Space } from '@/constants/design';
import { formatDuration, useApp } from '@/store/app-store';

type FeatureRoute =
  | '/focus-timer'
  | '/interception'
  | '/planner'
  | '/rooms'
  | '/rewards'
  | '/detox'
  | '/heatmap';

const Features: {
  title: string;
  subtitle: string;
  icon: IconName;
  badge?: string;
  tone?: 'default' | 'mint' | 'violet' | 'crimson';
  href: FeatureRoute;
}[] = [
  {
    title: 'Focus Timer',
    subtitle: 'Countdown, Stopwatch & Pomodoro',
    icon: 'timer',
    tone: 'default',
    href: '/focus-timer',
  },
  {
    title: 'Study Planner',
    subtitle: 'Schedule, exams & task-linked rules',
    icon: 'calendar',
    badge: 'New',
    tone: 'mint',
    href: '/planner',
  },
  {
    title: 'Focus Rooms',
    subtitle: 'Multiplayer, leaderboard & stakes',
    icon: 'groups',
    badge: 'New',
    tone: 'violet',
    href: '/rooms',
  },
  {
    title: 'Rega & Rewards',
    subtitle: 'Stamps, themes, music & PC sync',
    icon: 'sparkles',
    tone: 'default',
    href: '/rewards',
  },
  {
    title: 'Gradual Detox',
    subtitle: '7-day taper, pause & friction',
    icon: 'taper',
    badge: 'New',
    tone: 'mint',
    href: '/detox',
  },
  {
    title: 'Trigger Heatmap',
    subtitle: 'Smart urge logger & strict hours',
    icon: 'target',
    badge: 'New',
    tone: 'crimson',
    href: '/heatmap',
  },
  {
    title: 'Interception',
    subtitle: 'Smart urge logger preview',
    icon: 'block',
    tone: 'crimson',
    href: '/interception',
  },
];

const Links: {
  label: string;
  subtitle: string;
  icon: IconName;
  href: '/rules' | '/insights' | '/interception';
}[] = [
  {
    label: 'Shield Controls',
    subtitle: 'Granular app & keyword rules',
    icon: 'shieldLock',
    href: '/rules',
  },
  {
    label: 'Urge Insights',
    subtitle: 'Weekly focus & trigger analytics',
    icon: 'insights',
    href: '/insights',
  },
  {
    label: 'Preview Interception',
    subtitle: 'See the smart urge logger',
    icon: 'block',
    href: '/interception',
  },
];

export default function ProfileScreen() {
  const { state } = useApp();
  const urges = state.urgeGrid.flat().reduce((sum, n) => sum + n, 0);
  const profileStats = [
    { label: 'Total Focus', value: formatDuration(state.focusSeconds), color: Palette.onPrimaryContainer },
    { label: 'Urges Logged', value: String(urges), color: Palette.secondary },
    { label: 'Earned Scroll', value: `${state.earnedMinutes}m`, color: Palette.onSurface },
  ];
  return (
    <Screen glow="violet" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
          FocusShield
        </ThemedText>
        <ThemedText variant="headlineMd">Your Profile</ThemedText>
      </View>

      <Card style={styles.identity}>
        <View style={styles.avatar}>
          <Icon name="personFilled" size={32} color={Palette.onPrimaryContainer} />
        </View>
        <View style={styles.identityText}>
          <ThemedText variant="titleLg">Student Account</ThemedText>
          <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
            {state.streakDays > 0
              ? `${state.streakDays}-day streak · ${state.sessionsCompleted} sessions completed`
              : 'No streak yet · Setup your shield'}
          </ThemedText>
        </View>
      </Card>

      <View style={styles.statRow}>
        {profileStats.map((s) => (
          <Card key={s.label} style={styles.statCard}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              {s.label}
            </ThemedText>
            <ThemedText variant="headlineSm" color={s.color}>
              {s.value}
            </ThemedText>
          </Card>
        ))}
      </View>

      <Card style={styles.linksCard}>
        {Links.map((link, index) => (
          <Pressable
            key={link.label}
            accessibilityRole="button"
            onPress={() => router.push(link.href)}
            style={[styles.linkRow, index > 0 && styles.linkRowBorder]}>
            <View style={styles.linkIconBox}>
              <Icon name={link.icon} size={20} color={Palette.onPrimaryContainer} />
            </View>
            <View style={styles.linkText}>
              <ThemedText variant="titleMd">{link.label}</ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                {link.subtitle}
              </ThemedText>
            </View>
            <Icon name="chevronRight" size={20} color={Palette.onSurfaceVariant} />
          </Pressable>
        ))}
      </Card>

      {/* Regain feature suite */}
      <SectionHeading
        title="All Features"
        subtitle="Timer modes, planner, rooms, detox & rewards"
      />
      <View style={styles.featureGrid}>
        {Features.map((feature) => (
          <ActionTile
            key={feature.href}
            icon={feature.icon}
            title={feature.title}
            subtitle={feature.subtitle}
            badge={feature.badge}
            tone={feature.tone}
            onPress={() => router.push(feature.href)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Space.xs,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Palette.primaryContainer,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: {
    gap: Space.xs,
  },
  statRow: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  statCard: {
    flex: 1,
    padding: Space.md,
    gap: Space.xs,
  },
  linksCard: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xs,
    gap: 0,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingVertical: Space.md,
  },
  linkRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Palette.outlineVariant,
  },
  linkIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    flex: 1,
    gap: Space.xs,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.md,
  },
});
