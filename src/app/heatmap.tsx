import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Button,
  Card,
  Pill,
  ProgressBar,
  Screen,
  SectionHeading,
  SettingRow,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { TRIGGER_LABELS, useAppState, type TriggerKey } from '@/store/app-store';

const Days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TimeBlocks = ['Morning', 'Afternoon', 'Evening', 'Night'];

const TriggerMeta: { key: TriggerKey; color: string }[] = [
  { key: 'habit', color: Palette.primary },
  { key: 'boredom', color: Palette.secondary },
  { key: 'stuck', color: Palette.primaryLight },
  { key: 'stress', color: Palette.error },
];

function intensityStyle(count: number) {
  if (count === 0) return { backgroundColor: Palette.surfaceHigh, borderColor: Palette.outlineVariant };
  if (count <= 1) return { backgroundColor: Palette.primaryContainer, borderColor: Palette.primary };
  if (count <= 3) return { backgroundColor: 'rgba(37, 99, 235, 0.45)', borderColor: Palette.primary };
  return { backgroundColor: Palette.errorContainer, borderColor: Palette.error };
}

export default function HeatmapScreen() {
  const [grid, setGrid] = useAppState('urgeGrid');
  const [counts, setCounts] = useAppState('triggerCounts');
  const [autoStrict, setAutoStrict] = useAppState('autoStrict');
  const [selected, setSelected] = useState({ day: 3, block: 3 });

  const totalUrges = grid.flat().reduce((sum, count) => sum + count, 0);
  const totalTriggers = Object.values(counts).reduce((sum, count) => sum + count, 0) || 1;
  const triggerBreakdown = TriggerMeta.map((t) => ({
    label: TRIGGER_LABELS[t.key],
    color: t.color,
    percent: Math.round((counts[t.key] / totalTriggers) * 100),
  }));

  const logUrge = () => {
    setGrid((prev) =>
      prev.map((row, d) =>
        d === selected.day
          ? row.map((count, b) =>
              b === selected.block ? Math.min(9, count + 1) : count,
            )
          : row,
      ),
    );
    // Keep trigger totals consistent with manual logs (default: habit).
    setCounts((prev) => ({ ...prev, habit: (prev.habit ?? 0) + 1 }));
  };

  const selectedCount = grid[selected.day][selected.block];

  return (
    <Screen glow="crimson" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Smart Urge Logger
          </ThemedText>
          <ThemedText variant="headlineMd">Trigger Heatmap</ThemedText>
        </View>
        <Pill tone="crimson" icon="target">{totalUrges} urges</Pill>
      </View>

      {/* Heatmap grid */}
      <Card style={styles.card}>
        <SectionHeading
          title="When impulses peak"
          subtitle="Tap a cell to inspect or log an urge"
        />
        <View style={styles.gridHeader}>
          <View style={styles.timeColumn} />
          {Days.map((day) => (
            <ThemedText
              key={day}
              variant="labelSm"
              color={Palette.onSurfaceVariant}
              style={styles.dayLabel}>
              {day.slice(0, 2)}
            </ThemedText>
          ))}
        </View>
        {TimeBlocks.map((block, b) => (
          <View key={block} style={styles.gridRow}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant} style={styles.timeColumn}>
              {block.slice(0, 4)}
            </ThemedText>
            {Days.map((day, d) => {
              const count = grid[d][b];
              const active = selected.day === d && selected.block === b;
              return (
                <Pressable
                  key={`${day}-${block}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${day} ${block}: ${count} urges`}
                  onPress={() => setSelected({ day: d, block: b })}
                  style={[
                    styles.gridCell,
                    intensityStyle(count),
                    active && styles.gridCellActive,
                  ]}>
                  <ThemedText
                    variant="labelSm"
                    color={count > 3 ? Palette.onErrorContainer : Palette.onSurface}>
                    {count > 0 ? String(count) : ''}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={styles.legend}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Low
          </ThemedText>
          {[0, 1, 2, 4, 6].map((level) => (
            <View
              key={level}
              style={[styles.legendDot, intensityStyle(level), styles.legendCell]}
            />
          ))}
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            High
          </ThemedText>
        </View>
      </Card>

      {/* Selected cell detail */}
      <Card style={styles.card}>
        <View style={styles.detailHeader}>
          <ThemedText variant="titleLg">
            {Days[selected.day]} · {TimeBlocks[selected.block]}
          </ThemedText>
          <Pill tone={selectedCount > 3 ? 'crimson' : 'violet'} textVariant="labelSm">
            {selectedCount} urges
          </Pill>
        </View>
        <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
          {selectedCount > 0
            ? 'Recorded from the 1-tap urge logger.'
            : 'No urges logged in this window yet.'}
        </ThemedText>
        <Button
          label="Log an urge in this window"
          variant="primary"
          icon="add"
          onPress={logUrge}
        />
      </Card>

      {/* Trigger breakdown */}
      <Card style={styles.card}>
        <ThemedText variant="titleLg">Why you reached for a scroll</ThemedText>
        <View style={styles.triggerList}>
          {triggerBreakdown.map((t) => (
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

      {/* Auto-suggested strict blocks */}
      <Card style={styles.card} highlighted={autoStrict}>
        <View style={styles.suggestionHeader}>
          <Icon name="sparkles" size={20} color={Palette.onPrimaryContainer} />
          <ThemedText variant="titleMd">Auto-suggested strict hours</ThemedText>
        </View>
        <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
          Log urges to reveal your peak temptation hours, then enable Strict Blocks
          automatically during those windows.
        </ThemedText>
        <SettingRow
          icon="shieldLock"
          label="9:00 PM – 11:00 PM strict block"
          value={autoStrict}
          onValueChange={setAutoStrict}
          tone="error"
        />
        <View style={[styles.footNote, { backgroundColor: Glass.mintHighlight }]}>
          <ThemedText variant="labelSm" color={Palette.onSecondaryContainer}>
            Logging the trigger takes one tap inside any interception overlay.
          </ThemedText>
        </View>
      </Card>
    </Screen>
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
  card: {
    gap: Space.md,
  },
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    marginBottom: Space.xs,
  },
  timeColumn: {
    width: 40,
  },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
  },
  gridCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCellActive: {
    borderWidth: 2,
    borderColor: Palette.onSurface,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.xs,
    paddingTop: Space.xs,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: Radius.sm,
  },
  legendCell: {
    flex: 1,
    maxWidth: 18,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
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
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  footNote: {
    borderRadius: Radius.sm,
    padding: Space.sm,
  },
});
