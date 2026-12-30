import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Button,
  Card,
  Pill,
  Screen,
  SectionHeading,
  SettingRow,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { formatClock, useApp, useAppState, type ThemeName } from '@/store/app-store';

const Nudges = [
  'One focus block at a time. Reels can wait.',
  'Breathe in, open the next problem, breathe out.',
  'Small steps add up — start with the next task.',
  'You showed up. That is what matters today.',
];

const StampDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const Themes = [
  { name: 'Obsidian', color: Palette.primary },
  { name: 'Mint', color: Palette.secondary },
  { name: 'Crimson', color: Palette.error },
];
const Sounds = ['Rain', 'Lo-fi', 'Brown Noise', 'Silence'];

export default function RewardsScreen() {
  const { state, actions } = useApp();
  const [nudgeIndex, setNudgeIndex] = useState(0);
  const [stamped, setStamped] = useAppState('stamps');
  const [theme, setTheme] = useAppState('theme');
  const [sound, setSound] = useAppState('sound');
  const [pcSync, setPcSync] = useAppState('pcSync');
  const [syncRules, setSyncRules] = useAppState('syncRules');

  const snapDesk = () => {
    const firstUnstamped = stamped.findIndex((s) => !s);
    if (firstUnstamped === -1) return;
    setStamped((prev) => prev.map((s, i) => (i === firstUnstamped ? true : s)));
  };

  return (
    <Screen glow="violet" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Motivation &amp; Pro
          </ThemedText>
          <ThemedText variant="headlineMd">Rega &amp; Rewards</ThemedText>
        </View>
        <Pill tone="violet" icon="sparkles">Pro</Pill>
      </View>

      {/* Rega Companion */}
      <Card style={styles.companionCard} highlighted>
        <View style={styles.regaRow}>
          <View style={styles.regaAvatar}>
            <Icon name="sparkles" size={28} color={Palette.onPrimaryContainer} />
          </View>
          <View style={styles.regaText}>
            <ThemedText variant="titleLg">Rega Companion</ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              Your focus mascot · gentle nudges
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Get a new nudge from Rega"
            onPress={() => setNudgeIndex((i) => (i + 1) % Nudges.length)}
            style={styles.nudgeButton}>
            <Icon name="refresh" size={18} color={Palette.onPrimaryContainer} />
          </Pressable>
        </View>
        <View style={styles.nudgeBox}>
          <ThemedText variant="bodyMd" color={Palette.onPrimaryContainer}>
            “{Nudges[nudgeIndex]}”
          </ThemedText>
        </View>
      </Card>

      {/* Study Stamp Book */}
      <View style={styles.section}>
        <SectionHeading
          title="Stamp Book"
          subtitle="Snap your desk after a completed session"
          right={
            <Pill tone="mint" icon="flame" iconColor={Palette.onSecondaryContainer}>
              {stamped.filter(Boolean).length}/7 days
            </Pill>
          }
        />
        <Card style={styles.card}>
          <View style={styles.stampRow}>
            {StampDays.map((day, index) => (
              <View key={day} style={styles.stampColumn}>
                <View
                  style={[
                    styles.stampCircle,
                    {
                      backgroundColor: stamped[index]
                        ? Palette.secondaryContainer
                        : Palette.surfaceHigh,
                      borderColor: stamped[index]
                        ? Palette.secondary
                        : Palette.outlineVariant,
                    },
                  ]}>
                  <Icon
                    name={stamped[index] ? 'check' : 'photo'}
                    size={18}
                    color={stamped[index] ? Palette.onSecondaryContainer : Palette.onSurfaceVariant}
                  />
                </View>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  {day.slice(0, 2)}
                </ThemedText>
              </View>
            ))}
          </View>
          <Button
            label="Snap your desk · Add stamp"
            variant="mint"
            icon="photo"
            onPress={snapDesk}
          />
        </Card>
      </View>

      {/* Themes */}
      <View style={styles.section}>
        <SectionHeading title="Themes" subtitle="Personalize your focus surface" />
        <Card style={styles.card}>
          <View style={styles.themeRow}>
            {Themes.map((item) => {
              const active = theme === item.name;
              return (
                <Pressable
                  key={item.name}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setTheme(item.name as ThemeName)}
                  style={[
                    styles.themeOption,
                    {
                      borderColor: active ? Palette.onSurface : Palette.outlineVariant,
                      backgroundColor: active ? Palette.surfaceHigh : Glass.card,
                    },
                  ]}>
                  <View style={[styles.themeSwatch, { backgroundColor: item.color }]} />
                  <ThemedText variant="labelMd">{item.name}</ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </View>

      {/* Focus Music */}
      <View style={styles.section}>
        <SectionHeading
          title="Focus Music"
          subtitle="Ambient sounds that keep you in flow"
          right={<Pill icon="music" textVariant="labelSm">{sound}</Pill>}
        />
        <Card style={styles.card}>
          <View style={styles.soundRow}>
            {Sounds.map((item) => {
              const active = sound === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSound(item)}
                  style={[
                    styles.soundChip,
                    {
                      backgroundColor: active ? Palette.primaryContainer : Palette.surfaceHigh,
                      borderColor: active ? Palette.primary : Palette.outlineVariant,
                    },
                  ]}>
                  <ThemedText
                    variant="labelMd"
                    color={active ? Palette.onPrimaryContainer : Palette.onSurfaceVariant}>
                    {item}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </View>

      {/* PC Timer Sync */}
      <View style={styles.section}>
        <SectionHeading
          title="PC Timer Sync"
          subtitle="Mirror your phone session on Mac, Windows & Linux"
        />
        <Card style={styles.card}>
          <SettingRow
            icon="monitor"
            iconColor={Palette.secondary}
            label="Desktop companion linked"
            subtitle="Mirrors your active timer · one-tap start"
            value={pcSync}
            onValueChange={setPcSync}
            tone="mint"
          />
          <SettingRow
            icon="shieldLock"
            label="One-tap cross-device blocking"
            subtitle="App & site rules sync instantly to laptop"
            value={syncRules}
            onValueChange={setSyncRules}
            tone="mint"
          />
          <View style={styles.platformRow}>
            {['Mac', 'Windows', 'Linux'].map((os) => (
              <Pill key={os} tone="mint" icon="check" textVariant="labelSm">
                {os}
              </Pill>
            ))}
          </View>
          {pcSync ? (
            <Card style={styles.mirrorBox}>
              <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                Live desktop mirror
              </ThemedText>
              <ThemedText variant="bodyMd">
                {state.active
                  ? `${state.active.mode} · ${state.active.running ? 'Running' : 'Paused'} · ${formatClock(state.active.secondsLeft)}`
                  : 'No active session to mirror'}
              </ThemedText>
              {state.completion ? (
                <Button
                  label="Dismiss completion"
                  variant="tertiary"
                  onPress={actions.dismissCompletion}
                />
              ) : null}
            </Card>
          ) : null}
        </Card>
      </View>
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
  companionCard: {
    gap: Space.md,
  },
  regaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  regaAvatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: Palette.primaryContainer,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regaText: {
    flex: 1,
    gap: Space.xs,
  },
  nudgeButton: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nudgeBox: {
    backgroundColor: Palette.primaryContainer,
    borderRadius: Radius.md,
    padding: Space.md,
  },
  section: {
    gap: Space.md,
  },
  card: {
    gap: Space.md,
  },
  stampRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Space.xs,
  },
  stampColumn: {
    alignItems: 'center',
    gap: Space.xs,
  },
  stampCircle: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    gap: Space.sm,
    padding: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  themeSwatch: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
  },
  soundRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  soundChip: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  platformRow: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  mirrorBox: {
    gap: Space.xs,
    backgroundColor: Palette.surfaceHigh,
  },
});
