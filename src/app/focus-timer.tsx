import { Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FocusSetup } from '@/components/FocusSetup';
import { Icon } from '@/components/ui/icon';
import {
  Button,
  Card,
  Glow,
  Pill,
  ProgressBar,
  Segmented,
  ThemedText,
} from '@/components/ui/primitives';
import { Palette, Radius, Space } from '@/constants/design';
import { FOCUS_APP_PACKAGES, type FocusAppKey } from '@/constants/focus-apps';
import { CLAY } from '@/theme/clay';
import {
  formatClock,
  useAccent,
  useApp,
  type FocusSession,
  type TimerMode,
} from '@/store/app-store';

export default function FocusTimerScreen() {
  const { state } = useApp();
  const [exitHint, setExitHint] = useState(false);

  // Lock Session protection controls leaving / pausing / early finish during a session
  const active = state.active;
  const lockSessionActive = Boolean(active) && state.protection.lockSession;

  // Prevent Back navigation and swipe-to-dismiss from closing a locked focus screen
  usePreventRemove(lockSessionActive, () => {
    setExitHint(true);
  });

  useEffect(() => {
    if (!exitHint) return;
    const timeout = setTimeout(() => setExitHint(false), 3500);
    return () => clearTimeout(timeout);
  }, [exitHint]);

  // Extra guard for Android hardware back button while session is locked
  useEffect(() => {
    if (!lockSessionActive) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setExitHint(true);
      return true;
    });
    return () => sub.remove();
  }, [lockSessionActive]);

  // No session yet: let the user choose Countdown / Stopwatch / Pomodoro, duration
  // and what to block BEFORE anything starts.
  if (!active) {
    return (
      <>
        <Stack.Screen options={{ animation: 'fade', gestureEnabled: true }} />
        <FocusSetup />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ animation: 'fade', gestureEnabled: !lockSessionActive }} />
      <ActiveSessionTimer active={active} lockSessionActive={lockSessionActive} exitHint={exitHint} />
    </>
  );
}

function ActiveSessionTimer({
  active,
  lockSessionActive,
  exitHint,
}: {
  active: FocusSession;
  lockSessionActive: boolean;
  exitHint: boolean;
}) {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { state, actions } = useApp();
  const accent = useAccent();
  const [holdLabel, setHoldLabel] = useState('Hold to Emergency Unlock');
  const [unlocked, setUnlocked] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sessionLabel = params.mode || active.mode || state.timerSettings.focusLabel;
  const timerMode: TimerMode = active.timerMode;
  const timer = active;
  const pomodoro = timer.pomodoro;
  // Lock Session protection controls pausing / early finish during a session
  const strictPaused = state.protection.lockSession;

  useEffect(() => () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
  }, []);

  const startHold = () => {
    if (unlocked) return;
    setHoldLabel('Keep holding (2s)...');
    holdTimer.current = setTimeout(() => {
      setHoldLabel('Session Unlocked');
      setUnlocked(true);
      actions.abandonSession();
    }, 2000);
  };

  const cancelHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (!unlocked) setHoldLabel('Hold to Emergency Unlock');
  };

  const progress =
    timerMode === 'Countdown' && timer.totalSeconds > 0
      ? 1 - timer.secondsLeft / timer.totalSeconds
      : timerMode === 'Stopwatch'
        ? Math.min(1, timer.secondsLeft / (45 * 60))
        : timer.phase === 'Focus'
          ? 1 - timer.secondsLeft / (pomodoro.focusMin * 60)
          : 1 - timer.secondsLeft /
            ((timer.phase === 'Short Break'
              ? pomodoro.shortBreakMin
              : pomodoro.longBreakMin) * 60);

  const presetFocusPkgs = new Set<string>(
    Object.entries(state.focusApps ?? {})
      .filter(([, on]) => on)
      .map(([k]) => FOCUS_APP_PACKAGES[k as FocusAppKey]),
  );
  const customFocusExtra = state.customApps.filter(
    (a) => a.mode === 'focus' && !presetFocusPkgs.has(a.packageName),
  ).length;
  const focusBlockedCount = presetFocusPkgs.size + customFocusExtra;
  const notifFocusCount = state.notifApps.filter((a) => a.mode === 'focus').length;
  const shieldBadges = [
    state.rules.reelsTab && 'IG Reels',
    state.rules.shorts && 'YT Shorts',
    state.rules.dmOnly && 'DM-Only',
    state.focusAppShield && focusBlockedCount > 0 && `App Shield (${focusBlockedCount})`,
    state.notifBlockEnabled && notifFocusCount > 0 && `Notif (${notifFocusCount})`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Glow tone={accent.glow} size={300} top={140} opacity={0.9} />

      {/* Top Shield Status Badge + Timer Mode Selector */}
      <View style={styles.header}>
        <View style={styles.shieldBadge}>
          <Icon name="shieldLock" size={16} color={Palette.primary} />
          <ThemedText variant="labelSm" style={styles.shieldBadgeText}>
            {shieldBadges || 'No active shields'}
          </ThemedText>
        </View>
        <Segmented<TimerMode>
          options={['Countdown', 'Stopwatch', 'Pomodoro']}
          value={timerMode}
          onChange={(mode) => actions.setTimerMode(mode)}
        />
      </View>

      {/* Center Immersive Timer */}
      <View style={styles.center}>
        <View style={styles.modeBadge}>
          <ThemedText variant="labelMd" color={Palette.onPrimaryContainer}>
            {state.strictLock ? `${sessionLabel} · Strict Mode` : sessionLabel}
          </ThemedText>
        </View>
        <ThemedText variant="monoLg" style={styles.countdown}>
          {formatClock(timer.secondsLeft)}
        </ThemedText>
        <ThemedText variant="bodySm" color={Palette.onSurfaceVariant} style={styles.subtitle}>
          {lockSessionActive
            ? state.focusAppShield && focusBlockedCount > 0
              ? 'Session locked · selected apps kick back here'
              : 'Session locked · Back & pause disabled'
            : state.focusAppShield && focusBlockedCount > 0
              ? `Timer running · ${focusBlockedCount} apps blocked until session ends`
              : 'Stay locked in.'}
        </ThemedText>
        {exitHint ? (
          <View style={styles.exitHintPill}>
            <Icon name="lock" size={14} color={Palette.error} />
            <ThemedText variant="labelSm" color={Palette.error} style={styles.exitHintText}>
              Session is locked — finish timer or hold Emergency Unlock to exit
            </ThemedText>
          </View>
        ) : null}

        {timerMode === 'Pomodoro' ? (
          <View style={styles.pomodoroSettings}>
            <Pill tone="violet" icon="timer">
              {timer.phase} · Cycle {timer.cycle}
            </Pill>
            <View style={styles.pomodoroSteppers}>
              {(
                [
                  ['focusMin', 'Focus'],
                  ['shortBreakMin', 'Short'],
                  ['longBreakMin', 'Long'],
                ] as const
              ).map(([key, label]) => (
                <View key={key} style={styles.durationStepper}>
                  <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                    {label}
                  </ThemedText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${label} duration`}
                    onPress={() => actions.adjustPomodoro(key, -5)}
                    style={styles.durationButton}>
                    <ThemedText variant="labelMd" color={Palette.onPrimaryContainer}>
                      −
                    </ThemedText>
                  </Pressable>
                  <ThemedText variant="labelMd" color={Palette.onPrimaryContainer}>
                    {pomodoro[key]}m
                  </ThemedText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${label} duration`}
                    onPress={() => actions.adjustPomodoro(key, 5)}
                    style={styles.durationButton}>
                    <ThemedText variant="labelMd" color={Palette.onPrimaryContainer}>
                      +
                    </ThemedText>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      {/* Bottom Progress & Controls */}
      <View style={styles.footer}>
        {state.completion ? (
          <Card style={[styles.rewardCard, { borderColor: state.completion.kind === 'complete' ? Palette.secondary : Palette.error }]}>
            <ThemedText variant="titleMd">
              {state.completion.kind === 'complete' ? 'Session complete' : 'Session unlocked · streak reset'}
            </ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              {state.completion.kind === 'complete'
                ? `${state.completion.title} · ${state.completion.focusMinutes}m focused · +${state.completion.earned}m earned scroll`
                : `${state.completion.title} ended early. Hold-to-unlock broke your streak.`}
            </ThemedText>
          </Card>
        ) : null}
        <Card style={styles.rewardCard}>
          <View style={styles.rewardHeader}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              Reward Progress
            </ThemedText>
            <ThemedText variant="labelSm" color={Palette.primary}>
              +{state.earnedMinutes} min scroll time earned so far
            </ThemedText>
          </View>
          <ProgressBar progress={Math.max(0, Math.min(1, progress))} color={Palette.secondary} />
        </Card>

        <View style={styles.controls}>
          {strictPaused ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: true }}
              accessibilityLabel="Pause locked by Lock Session"
              disabled
              style={styles.lockedPause}>
              <Icon name="lock" size={20} color={Palette.onSurfaceVariant} />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={active.running ? 'Pause session' : 'Resume session'}
              onPress={actions.toggleRunning}
              style={[styles.lockedPause, { opacity: 1, backgroundColor: accent.primaryContainer }]}>
              <Icon name={active.running ? 'pause' : 'play'} size={20} color={accent.onPrimaryContainer} />
            </Pressable>
          )}

          {state.completion ? (
            <Button
              label="Dismiss summary"
              variant="tertiary"
              onPress={actions.dismissCompletion}
              style={styles.fullButton}
            />
          ) : null}

          <View style={styles.holdContainer}>
            <Button
              label={holdLabel}
              variant="destructive"
              icon="touchApp"
              disabled={unlocked}
              onPressIn={startHold}
              onPressOut={cancelHold}
              style={styles.holdButton}
            />
            <ThemedText variant="labelSm" color={Palette.error}>
              Breaks streak
            </ThemedText>
          </View>
        </View>
        {!strictPaused || timerMode === 'Stopwatch' ? (
          <Button
            label="Finish & Claim Reward"
            variant="mint"
            icon="check"
            onPress={actions.finishSession}
            style={styles.fullButton}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CLAY.bg,
    paddingHorizontal: Space.page,
    paddingVertical: Space.xl,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    gap: Space.md,
    paddingTop: Space.md,
  },
  shieldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(244, 247, 241, 0.92)',
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    maxWidth: '100%',
  },
  shieldBadgeText: {
    flexShrink: 1,
    textAlign: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.md,
  },
  modeBadge: {
    backgroundColor: Palette.primaryContainer,
    borderWidth: 1,
    borderColor: Palette.primary,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
  },
  countdown: {
    fontSize: 48,
    lineHeight: 56,
    letterSpacing: -1,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 290,
  },
  exitHintText: {
    textAlign: 'left',
    flexShrink: 1,
  },
  exitHintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    backgroundColor: Palette.errorContainer,
    borderWidth: 1,
    borderColor: Palette.error,
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    maxWidth: 320,
  },
  pomodoroSettings: {
    alignItems: 'center',
    gap: Space.sm,
    marginTop: Space.sm,
    width: '100%',
  },
  pomodoroSteppers: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Space.sm,
    flexWrap: 'wrap',
  },
  durationStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    backgroundColor: Palette.surfaceHigh,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
  },
  durationButton: {
    width: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: Palette.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    gap: Space.lg,
    paddingBottom: Space.md,
  },
  rewardCard: {
    gap: Space.sm,
  },
  rewardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  lockedPause: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
  },
  holdContainer: {
    flex: 1,
    alignItems: 'center',
    gap: Space.xs,
  },
  holdButton: {
    width: '100%',
    height: 56,
  },
  fullButton: {
    width: '100%',
  },
});

