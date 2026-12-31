import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, AppState, Platform, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Button,
  Card,
  Pill,
  PressableScale,
  PulseDot,
  RadialProgress,
  Screen,
  ThemedText,
  Toggle,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { BlockerEngine } from '@/modules/blocker-engine';
import { formatClock, useAccent, useApp, useAppState } from '@/store/app-store';

const Modes = ['Deep Study', 'DM-Only', 'Strict Lock'] as const;
type Mode = (typeof Modes)[number];

type QuickKey = 'reels' | 'shorts' | 'dmOnly';

export default function HomeScreen() {
  const { state } = useApp();
  const accent = useAccent();
  const [rules, setRules] = useAppState('rules');
  const [, setPlatforms] = useAppState('platforms');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mode, setMode] = useState<Mode>('Deep Study');
  const [a11yEnabled, setA11yEnabled] = useState(false);

  // Re-check whenever the app returns from Android Settings
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const check = () => setA11yEnabled(BlockerEngine.isAccessibilityEnabled());
    check();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') check();
    });
    return () => sub.remove();
  }, []);

  const quick = {
    reels: rules.reelsTab,
    shorts: rules.shorts,
    dmOnly: rules.dmOnly,
  } satisfies Record<QuickKey, boolean>;

  const activeCount = Object.values(quick).filter(Boolean).length;
  const bannerVisible = !bannerDismissed && activeCount > 0;
  const engineMissing = Platform.OS === 'android' && !BlockerEngine.isAvailable;
  const a11yOff =
    Platform.OS === 'android' && BlockerEngine.isAvailable && !a11yEnabled;

  // Google Play requires a clear disclosure and consent before this permission
  const askForAccessibility = () =>
    Alert.alert(
      'Allow FocusShield to see your screen?',
      'FocusShield uses the Android Accessibility API to read what is on screen in Instagram, YouTube, Snapchat, Facebook and Chrome, so it can detect blocked content and press Back. This is checked on your phone and is not stored or sent anywhere.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Agree', onPress: () => BlockerEngine.openAccessibilitySettings() },
      ],
    );

  const toggleQuick = (key: QuickKey) => {
    if (key === 'reels') {
      const next = !rules.reelsTab;
      setRules((prev) => ({ ...prev, reelsTab: next }));
      if (next) setPlatforms((prev) => ({ ...prev, igReels: true }));
      return;
    }
    if (key === 'shorts') {
      const next = !rules.shorts;
      setRules((prev) => ({ ...prev, shorts: next }));
      if (next) setPlatforms((prev) => ({ ...prev, ytShorts: true }));
      return;
    }
    setRules((prev) => ({ ...prev, dmOnly: !prev.dmOnly }));
  };

  const active = state.active;
  const countdown = active ? formatClock(active.secondsLeft) : '45:00';
  const progress =
    active && active.totalSeconds > 0
      ? active.timerMode === 'Stopwatch'
        ? 1
        : 1 - active.secondsLeft / active.totalSeconds
      : 0;
  const heroMode = active?.mode ?? mode;

  return (
    <Screen glowSize={300} glowTop={-60}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.topBar}>
          <ThemedText variant="labelMd" color={Palette.onSurfaceVariant}>
            FocusShield
          </ThemedText>
          <View style={styles.topPills}>
            <Pill icon="flame" iconColor={Palette.secondary}>
              {state.streakDays} Days
            </Pill>
            <Pill tone="mint" icon="earned">
              {state.earnedMinutes}m Earned
            </Pill>
          </View>
        </View>
        <ThemedText variant="headlineLg">Ready to lock in?</ThemedText>
      </View>

      {/* Native engine health: blocks are dead until both checks pass */}
      {engineMissing ? (
        <Card style={styles.engineBanner}>
          <View style={styles.bannerLeft}>
            <Icon name="shieldSlash" size={18} color={Palette.error} />
            <ThemedText variant="labelMd" color={Palette.onErrorContainer}>
              Shield engine not installed — run npx expo run:android
            </ThemedText>
          </View>
        </Card>
      ) : null}
      {a11yOff ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Enable FocusShield accessibility service"
          onPress={askForAccessibility}
          style={styles.engineBanner}>
          <View style={styles.bannerLeft}>
            <Icon name="block" size={18} color={Palette.error} />
            <ThemedText variant="labelMd" color={Palette.onErrorContainer}>
              Accessibility service off — blocking is inactive
            </ThemedText>
          </View>
          <ThemedText variant="labelSm" color={Palette.onErrorContainer}>
            Enable →
          </ThemedText>
        </PressableScale>
      ) : null}

      {/* Dismissible Shield Status Banner */}
      {bannerVisible ? (
        <Card style={styles.banner}>
          <View style={styles.bannerLeft}>
            <PulseDot color={Palette.secondary} />
            <ThemedText variant="labelMd">{activeCount} Quick Shields Active</ThemedText>
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Dismiss shield banner"
            onPress={() => setBannerDismissed(true)}
            hitSlop={8}
            style={styles.dismissButton}>
            <Icon name="close" size={18} color={Palette.onSurfaceVariant} />
          </PressableScale>
        </Card>
      ) : null}

      {/* Hero Focus Card */}
      <Card style={styles.hero}>
        <RadialProgress size={176} stroke={10} progress={progress}>
          <ThemedText variant="monoLg">{countdown}</ThemedText>
          <View
            style={[
              styles.modeBadge,
              { backgroundColor: accent.primaryContainer, borderColor: accent.primary },
            ]}>
            <ThemedText variant="labelSm" color={accent.onPrimaryContainer}>
              {active ? (active.running ? 'Live · ' : 'Paused · ') : ''}{heroMode}
            </ThemedText>
          </View>
        </RadialProgress>

        <View style={styles.modeRow}>
          {Modes.map((m) => {
            const selected = mode === m;
            return (
              <PressableScale
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setMode(m)}
                style={[
                  styles.modePill,
                  {
                    backgroundColor: selected
                      ? accent.primaryContainer
                      : Palette.surfaceHigh,
                    borderColor: selected ? accent.primary : Palette.outlineVariant,
                  },
                ]}>
                <ThemedText
                  variant="labelMd"
                  color={selected ? accent.onPrimaryContainer : Palette.onSurfaceVariant}>
                  {m}
                </ThemedText>
              </PressableScale>
            );
          })}
        </View>

        <Button
          label={active ? 'Resume Focus Session' : 'Start Focus Session'}
          icon="play"
          variant="primary"
          onPress={() => router.push({ pathname: '/focus-timer', params: { mode } })}
          style={styles.fullButton}
        />
      </Card>

      {/* Quick Shields */}
      <View style={styles.sectionHeader}>
        <ThemedText variant="titleLg">Quick Shields</ThemedText>
        <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
          {activeCount} protections active
        </ThemedText>
      </View>

      <View style={styles.quickGrid}>
        <QuickShieldCard
          icon="movieOff"
          iconColor={accent.primary}
          title="Block IG Reels"
          value={quick.reels}
          onValueChange={() => toggleQuick('reels')}
        />
        <QuickShieldCard
          icon="shorts"
          iconColor={accent.primary}
          title="Block YT Shorts"
          value={quick.shorts}
          onValueChange={() => toggleQuick('shorts')}
        />
        <QuickShieldCard
          icon="chatBubble"
          iconColor={Palette.secondary}
          title="DM-Only Mode"
          value={quick.dmOnly}
          onValueChange={() => toggleQuick('dmOnly')}
        />
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Open keyword filter rules"
          onPress={() => router.push('/rules')}
          style={styles.quickCardAsButton}>
          <Card style={styles.quickCard}>
            <View style={styles.quickCardTop}>
              <Icon name="filter" size={24} color={accent.primary} />
              <View style={[styles.countPill, { backgroundColor: Palette.surfaceHigh }]}>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  {state.keywords.length} active
                </ThemedText>
              </View>
            </View>
            <View style={styles.quickCardBottom}>
              <ThemedText variant="titleMd">Keyword Filter</ThemedText>
              <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                YT &amp; Browser
              </ThemedText>
            </View>
          </Card>
        </PressableScale>
      </View>
    </Screen>
  );
}

function QuickShieldCard({
  icon,
  iconColor,
  title,
  value,
  onValueChange,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  iconColor: string;
  title: string;
  value: boolean;
  onValueChange: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={`Toggle ${title}`}
      accessibilityState={{ checked: value }}
      onPress={onValueChange}
      style={styles.quickCardPressable}>
      <Card style={styles.quickCard}>
        <View style={styles.quickCardTop}>
          <Icon name={icon} size={24} color={iconColor} />
          <View pointerEvents="none">
            <Toggle
              value={value}
              onValueChange={onValueChange}
              tone="mint"
              accessibilityLabel={`Toggle ${title}`}
            />
          </View>
        </View>
        <View style={styles.quickCardBottom}>
          <ThemedText variant="titleMd">{title}</ThemedText>
          <ThemedText
            variant="labelSm"
            color={value ? Palette.secondary : Palette.onSurfaceVariant}>
            {value ? 'ON' : 'OFF'}
          </ThemedText>
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Space.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  topPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Space.md,
    paddingHorizontal: Space.lg,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
  },
  engineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Space.md,
    paddingHorizontal: Space.lg,
    backgroundColor: Palette.errorContainer,
    borderColor: Palette.error,
    borderWidth: 1,
    gap: Space.sm,
  },
  dismissButton: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    padding: Space.xl,
    alignItems: 'center',
    gap: Space.lg,
  },
  modeBadge: {
    backgroundColor: Palette.primaryContainer,
    borderWidth: 1,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
  },
  modeRow: {
    flexDirection: 'row',
    gap: Space.sm,
    width: '100%',
  },
  modePill: {
    flex: 1,
    paddingVertical: Space.sm,
    paddingHorizontal: Space.md,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
  },
  fullButton: {
    width: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.md,
  },
  quickCardPressable: {
    width: '48%',
    flexGrow: 1,
  },
  quickCard: {
    flex: 1,
    minHeight: 112,
    justifyContent: 'space-between',
    backgroundColor: Glass.card,
  },
  quickCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  quickCardBottom: {
    gap: Space.xs,
  },
  countPill: {
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
  },
  quickCardAsButton: {
    width: '48%',
    flexGrow: 1,
  },
});
