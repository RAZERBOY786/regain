import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Card,
  Screen,
  SectionHeading,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { THEME_ACCENTS, useAppState, type ThemeName } from '@/store/app-store';

const Nudges = [
  'One focus block at a time. Reels can wait.',
  'Breathe in, open the next problem, breathe out.',
  'Small steps add up — start with the next task.',
  'You showed up. That is what matters today.',
];

const Themes = [
  { name: 'Obsidian' as ThemeName, label: 'Olive', color: THEME_ACCENTS.Obsidian.primary },
  { name: 'Mint' as ThemeName, label: 'Sage', color: THEME_ACCENTS.Mint.primary },
  { name: 'Crimson' as ThemeName, label: 'Stone', color: THEME_ACCENTS.Crimson.primary },
];

export default function RewardsScreen() {
  const [nudgeIndex, setNudgeIndex] = useState(0);
  const [theme, setTheme] = useAppState('theme');


  return (
    <Screen glow="violet" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Motivation &amp; Pro
          </ThemedText>
          <ThemedText variant="headlineMd">Rega &amp; Themes</ThemedText>
        </View>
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
                  <ThemedText variant="labelMd">{item.label}</ThemedText>
                </Pressable>
              );
            })}
          </View>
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
    backgroundColor: Palette.secondaryContainer,
    borderWidth: 1,
    borderColor: Palette.onSecondaryContainer,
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
