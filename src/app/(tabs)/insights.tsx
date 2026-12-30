import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Card,
  Pill,
  ProgressBar,
  Screen,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import {
  formatDuration,
  useApp,
  useAppState,
  type TriggerKey,
} from '@/store/app-store';

const Days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TriggerMeta: { label: string; key: TriggerKey; color: string }[] = [
  { label: 'Pure Habit', key: 'habit', color: Palette.primary },
  { label: 'Boredom', key: 'boredom', color: Palette.secondary },
  { label: 'Stuck on problem', key: 'stuck', color: Palette.primaryLight },
  { label: 'Stress', key: 'stress', color: Palette.error },
];

function currentWeekLabel(): string {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d: Date) =>
    `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}`;
  return `${fmt(start)} - ${fmt(end)}`;
}

export default function InsightsScreen() {
  const { state } = useApp();
  const [autoDmEnabled, setAutoDmEnabled] = useAppState('autoDm');
  const weekLabel = useMemo(() => currentWeekLabel(), []);

  const totalUrges = state.urgeGrid.flat().reduce((sum, n) => sum + n, 0);
  const totalTriggers =
    Object.values(state.triggerCounts).reduce((sum, n) => sum + n, 0) || 1;
  const triggers = TriggerMeta.map((t) => ({
    label: t.label,
    color: t.color,
    percent: Math.round((state.triggerCounts[t.key] / totalTriggers) * 100),
  }));

  // minutes focused per weekday from real logged sessions
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const dayMinutes = Days.map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return Math.round((state.dailyFocus[d.toDateString()] ?? 0) / 60);
  });
  const maxDayMinutes = Math.max(60, ...dayMinutes);
  const weekMinutes = dayMinutes.reduce((sum, n) => sum + n, 0);
  const focusScore =
    weekMinutes === 0
      ? '—'
      : `${Math.min(100, Math.round((weekMinutes / Math.max(1, state.dailyGoal * 60 * 7)) * 100))}%`;

  const productive = state.focusSeconds;
  const distracting = totalUrges * 2 * 60;
  const other = Math.max(0, Math.round(state.earnedMinutes * 60));
  const totalCategory = productive + distracting + other || 1;
  const categories = [
    {
      category: 'Productive',
      hours: formatDuration(productive),
      color: Palette.secondary,
      percent: productive / totalCategory,
    },
    {
      category: 'Distracting',
      hours: formatDuration(distracting),
      color: Palette.error,
      percent: distracting / totalCategory,
    },
    {
      category: 'Other',
      hours: formatDuration(other),
      color: Palette.onPrimaryContainer,
      percent: other / totalCategory,
    },
  ];

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            This Week
          </ThemedText>
          <ThemedText variant="headlineMd">Urge Insights</ThemedText>
        </View>
        <Pill>{weekLabel}</Pill>
      </View>

      {/* Summary metrics */}
      <View style={styles.statRow}>
        <StatCard label="Time Saved" value={`${state.earnedMinutes}m`} color={Palette.secondary} />
        <StatCard label="Urges Blocked" value={String(totalUrges)} color={Palette.onSurface} />
        <StatCard label="Focus Score" value={focusScore} color={Palette.onPrimaryContainer} />
      </View>

      {/* Weekly Bar Chart */}
      <Card style={styles.chartCard}>
        <View style={styles.sectionHeader}>
          <ThemedText variant="titleLg">Daily Focus Hours</ThemedText>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            {weekMinutes > 0 ? `${formatDuration(weekMinutes * 60)} this week` : 'No sessions yet'}
          </ThemedText>
        </View>
        <View style={styles.barChart}>
          {Days.map((day, i) => {
            const mins = dayMinutes[i];
            const barHeight = Math.max(2, Math.round((mins / maxDayMinutes) * 100));
            return (
              <View key={day} style={styles.barColumn}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${barHeight}%`,
                      backgroundColor: mins > 0 ? Palette.secondary : Palette.surfaceHighest,
                    },
                  ]}
                />
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  {day}
                </ThemedText>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Top Distraction Triggers */}
      <Card style={styles.triggersCard}>
        <ThemedText variant="titleLg">Top Distraction Triggers</ThemedText>
        <View style={styles.triggerList}>
          {triggers.map((t) => (
            <View key={t.label} style={styles.triggerItem}>
              <View style={styles.triggerHeader}>
                <ThemedText variant="bodySm">{t.label}</ThemedText>
                <ThemedText variant="labelSm">{t.percent}%</ThemedText>
              </View>
              <ProgressBar progress={t.percent / 100} color={t.color} />
            </View>
          ))}
        </View>
      </Card>

      {/* Smart Urge Heatmap shortcut */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/heatmap')}
        style={styles.heatmapLink}>
        <View style={styles.heatmapLeft}>
          <Icon name="target" size={20} color={Palette.onPrimaryContainer} />
          <View style={styles.heatmapText}>
            <ThemedText variant="titleMd">Urge Trigger Heatmap</ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              See when impulses peak & auto-suggest strict blocks
            </ThemedText>
          </View>
        </View>
        <Icon name="chevronRight" size={20} color={Palette.onSurfaceVariant} />
      </Pressable>

      {/* Screen Time Categories + Streak / Widget */}
      <Card style={styles.triggersCard}>
        <ThemedText variant="titleLg">Screen Time Breakdown</ThemedText>
        <View style={styles.triggerList}>
          {categories.map((item) => (
            <View key={item.category} style={styles.triggerItem}>
              <View style={styles.triggerHeader}>
                <ThemedText variant="bodySm">{item.category}</ThemedText>
                <ThemedText variant="labelSm" color={item.color}>
                  {item.hours}
                </ThemedText>
              </View>
              <ProgressBar progress={item.percent} color={item.color} />
            </View>
          ))}
        </View>
        <View style={styles.streakRow}>
          <Pill tone="mint" icon="flame" iconColor={Palette.onSecondaryContainer}>
            {state.streakDays}-Day Study Streak
          </Pill>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Home widget ready
          </ThemedText>
        </View>
      </Card>

      {/* Action Insight */}
      <Card style={styles.insightCard}>
        <View style={styles.insightRow}>
          <Icon
            name="sparkles"
            size={20}
            color={Palette.onPrimaryContainer}
            style={styles.insightIcon}
          />
          <ThemedText variant="bodySm" style={styles.insightText}>
            {totalTriggers > 1
              ? `Your top trigger is ${triggers.reduce((best, t) => (t.percent > best.percent ? t : best)).label}. Keep DM-Only enabled during peak hours?`
              : 'Complete a focus session and log urges to discover your peak distraction window. Auto enable DM-Only at 9 PM?'}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => setAutoDmEnabled((v) => !v)}
            style={[
              styles.enableButton,
              {
                backgroundColor: autoDmEnabled
                  ? Palette.secondary
                  : Palette.primary,
              },
            ]}>
            <ThemedText
              variant="labelMd"
              color={autoDmEnabled ? Palette.onSecondary : Palette.onPrimary}>
              {autoDmEnabled ? 'Enabled' : 'Enable'}
            </ThemedText>
          </Pressable>
        </View>
      </Card>
    </Screen>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Card style={styles.statCard}>
      <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
        {label}
      </ThemedText>
      <ThemedText variant="headlineSm" color={color}>
        {value}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  headerTitles: {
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
    justifyContent: 'space-between',
  },
  chartCard: {
    gap: Space.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 144,
    paddingTop: Space.md,
    gap: Space.sm,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Space.sm,
    height: '100%',
  },
  bar: {
    width: 24,
    maxWidth: '100%',
    borderTopLeftRadius: Radius.sm,
    borderTopRightRadius: Radius.sm,
  },
  triggersCard: {
    gap: Space.md,
  },
  triggerList: {
    gap: Space.md,
  },
  triggerItem: {
    gap: Space.xs,
  },
  triggerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heatmapLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    backgroundColor: Glass.card,
    borderWidth: 1,
    borderColor: Palette.primary,
    borderRadius: Radius.lg,
    padding: Space.lg,
  },
  heatmapLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  heatmapText: {
    flex: 1,
    gap: Space.xs,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
    paddingTop: Space.sm,
    borderTopWidth: 1,
    borderTopColor: Palette.outlineVariant,
  },
  insightCard: {
    borderColor: Palette.primary,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  insightIcon: {
    marginTop: 2,
  },
  insightText: {
    flex: 1,
  },
  enableButton: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: Radius.md,
  },
});
