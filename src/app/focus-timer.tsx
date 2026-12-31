import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
import {
  formatClock,
  useAccent,
  useApp,
  type TimerMode,
} from '@/store/app-store';

export default function FocusTimerScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const insets = useSafeAreaInsets();
  const { state, actions } = useApp();
  const accent = useAccent();
  const [holdLabel, setHoldLabel] = useState('Hold to Emergency Unlock');
  const [unlocked, setUnlocked] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sessionLabel = params.mode || state.active?.mode || 'Deep Study';
  const active = state.active;
  const timerMode: TimerMode = active?.timerMode ?? 'Countdown';
  const timer = active ?? {
    secondsLeft: 45 * 60,
    totalSeconds: 45 * 60,
    phase: 'Focus' as const,
    cycle: 1,
    pomodoro: { focusMin: 25, shortBreakMin: 5, longBreakMin: 15 },
  };
  const pomodoro = timer.pomodoro;
  const strictPaused = state.strictLock && state.protection.lockSession;

  // start a session automatically if the timer is opened with none running
  useEffect(() => {
    if (!state.active) {
      actions.startSession(sessionLabel, 'Countdown');
    }
    // only needed on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
  }, []);

  const startNew = () => {
    setUnlocked(false);
    setHoldLabel('Hold to Emergency Unlock');
    actions.startSession(sessionLabel, 'Countdown');
  };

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

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Glow tone={accent.glow} size={300} top={140} opacity={0.9} />

      {/* Top Shield Status Badge + Timer Mode Selector */}
      <View style={styles.header}>
        <View style={styles.shieldBadge}>
          <Icon name="shieldLock" size={16} color={Palette.secondary} />
          <ThemedText variant="labelSm">
            {[state.rules.reelsTab && 'IG Reels', state.rules.shorts && 'YT Shorts', state.rules.dmOnly && 'DM-Only']
              .filter(Boolean)
              .join(' · ') || 'No active shields'}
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
          Stay locked in. DMs &amp; study channels remain open.
        </ThemedText>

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
            <ThemedText variant="labelSm" color={Palette.secondary}>
              +{state.earnedMinutes} min scroll time earned so far
            </ThemedText>
          </View>
          <ProgressBar progress={Math.max(0, Math.min(1, progress))} color={Palette.secondary} />
          <View style={styles.autoMuteRow}>
            <Icon name="bolt" size={14} color={Palette.secondary} />
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              {state.autoMute
                ? 'Auto-mute on · notifications batched until session ends'
                : 'Auto-mute off · enable in Study Planner'}
            </ThemedText>
          </View>
        </Card>

        <View style={styles.controls}>
          {strictPaused && active ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: true }}
              accessibilityLabel="Pause locked in Strict Mode"
              disabled
              style={styles.lockedPause}>
              <Icon name="lock" size={20} color={Palette.onSurfaceVariant} />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={active?.running ? 'Pause session' : 'Resume session'}
              onPress={active ? actions.toggleRunning : startNew}
              style={[styles.lockedPause, { opacity: 1, backgroundColor: accent.primaryContainer }]}>
              <Icon name={active?.running ? 'pause' : 'play'} size={20} color={accent.primary} />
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

          {!active ? (
            <Button
              label="Start new session"
              variant="primary"
              icon="play"
              onPress={startNew}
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
        {active && (!strictPaused || timerMode === 'Stopwatch') ? (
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
    backgroundColor: Palette.surface,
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
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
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
  autoMuteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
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
