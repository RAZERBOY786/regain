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
import { CLAY } from '@/theme/clay';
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
  href: FeatureRoute;
}[] = [
  {
    title: 'Focus timer',
    subtitle: 'Countdown, stopwatch and Pomodoro',
    icon: 'timer',
    href: '/focus-timer',
  },
  {
    title: 'Rega & Themes',
    subtitle: 'Nudges and colour themes',
    icon: 'lightbulb',
    href: '/rewards',
  },
  {
    title: 'Trigger Heatmap',
    subtitle: 'Smart urge logger and strict hours',
    icon: 'target',
    href: '/heatmap',
  },
  {
    title: 'Interception',
    subtitle: 'Smart urge logger preview',
    icon: 'block',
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
    { label: 'Total focus', value: formatDuration(state.focusSeconds) },
    { label: 'Urges logged', value: String(urges) },
    { label: 'Earned scroll', value: `${state.earnedMinutes}m` },
  ];
  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
          FocusShield
        </ThemedText>
        <ThemedText variant="headlineMd">Your profile</ThemedText>
      </View>

      <Card style={styles.identity}>
        <View style={styles.avatar}>
          <Icon name="personFilled" size={32} color={CLAY.textMuted} />
        </View>
        <View style={styles.identityText}>
          <ThemedText variant="titleLg">Your account</ThemedText>
          <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
            {state.streakDays > 0
              ? `${state.streakDays}-day streak · ${state.sessionsCompleted} sessions completed`
              : 'No streak yet · Set up your shield'}
          </ThemedText>
        </View>
      </Card>

      <View style={styles.statRow}>
        {profileStats.map((s) => (
          <Card key={s.label} style={styles.statCard}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              {s.label}
            </ThemedText>
            <ThemedText variant="headlineSm">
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
              <Icon name={link.icon} size={20} color={CLAY.textMuted} />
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
        subtitle="Timer, themes and urge tracking"
      />
      <View style={styles.featureGrid}>
        {Features.map((feature) => (
          <ActionTile
            key={feature.href}
            icon={feature.icon}
            title={feature.title}
            subtitle={feature.subtitle}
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
    backgroundColor: Palette.secondaryContainer,
    borderWidth: 1,
    borderColor: CLAY.border,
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
    backgroundColor: CLAY.surfacePressed,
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
