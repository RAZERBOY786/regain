import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Button, Card, Glow, Pill, ProgressBar, ThemedText } from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { CLAY } from '@/theme/clay';
import { BlockerEngine } from '@/modules/blocker-engine';
import {
  TRIGGER_LABELS,
  useApp,
  type TriggerKey,
} from '@/store/app-store';

const Triggers = [
  'boredom',
  'stuck',
  'stress',
  'habit',
] as const satisfies readonly TriggerKey[];

type Friction = 'none' | 'delay' | 'math' | 'unlocked';

function createMathQuestions() {
  return Array.from({ length: 2 }, () => {
    const a = 4 + Math.floor(Math.random() * 7);
    const b = 4 + Math.floor(Math.random() * 7);
    const answer = a * b;
    const distractors = [answer - a, answer + b];
    return {
      question: `${a} × ${b} = ?`,
      answer,
      options: [answer, ...distractors].sort(() => Math.random() - 0.5),
    };
  });
}

export default function InterceptionScreen() {
  const insets = useSafeAreaInsets();
  const { state, setState, actions } = useApp();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const interceptedLabel = typeof reason === 'string' && reason ? reason : 'Instagram Reels';
  const totalDelay = state.delaySeconds || 15;
  const [selected, setSelected] = useState<TriggerKey>('habit');
  const [friction, setFriction] = useState<Friction>('none');
  const [delayLeft, setDelayLeft] = useState(state.delaySeconds || 15);
  const [questions, setQuestions] = useState(createMathQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState('');
  const backGraceUntilRef = useRef(0);

  // Swallow residual Back presses right after a block so the interception screen
  // cannot be popped straight back to Home by the kick-back gesture itself.
  useEffect(() => {
    backGraceUntilRef.current = Date.now() + 1500;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      return Date.now() < backGraceUntilRef.current;
    });
    return () => sub.remove();
  }, []);

  const exitToApp = () => {
    // Never kick a running session back to Home — return to the timer screen
    if (state.active?.running) {
      router.replace('/focus-timer');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  useEffect(() => {
    if (friction !== 'delay' || delayLeft <= 0) return;
    const timeout = setTimeout(() => {
      if (delayLeft === 1) {
        setFriction('unlocked');
        // Passing the breathing delay pauses native blocking for 2 minutes
        BlockerEngine.grantTempUnlock(2);
      } else {
        setDelayLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(timeout);
  }, [friction, delayLeft]);

  const answerMath = (value: number) => {
    const current = questions[questionIndex];
    if (value !== current.answer) {
      setFeedback('Try again');
      return;
    }
    setFeedback('');
    if (questionIndex + 1 >= questions.length) {
      setFriction('unlocked');
      // Solving the math friction pauses native blocking for 2 minutes
      BlockerEngine.grantTempUnlock(2);
    } else {
      setQuestionIndex((i) => i + 1);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Glow tone="crimson" size={270} top={40} />

      {/* Top Context Pill */}
      <View style={styles.header}>
        <View style={styles.interceptedPill}>
          <Icon name="block" size={16} color={Palette.onErrorContainer} />
          <ThemedText variant="labelSm" color={Palette.onErrorContainer}>
            {interceptedLabel} Intercepted
          </ThemedText>
        </View>
      </View>

      {/* Center Interception Prompt & Trigger Chips */}
      <View style={styles.center}>
        <View style={styles.shieldCircle}>
          <Icon name="shieldSlash" size={48} color={Palette.error} />
        </View>

        <View style={styles.prompt}>
          <ThemedText variant="headlineLg" style={styles.headline}>
            {interceptedLabel} is blocked right now.
          </ThemedText>
          <ThemedText variant="bodyMd" color={Palette.onSurfaceVariant} style={styles.subtitle}>
            Take a second to log what triggered this, then return to focus.
          </ThemedText>
        </View>

        <View style={styles.triggerGrid}>
          {Triggers.map((trigger) => {
            const active = selected === trigger;
            return (
              <Pressable
                key={trigger}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setSelected(trigger)}
                style={[
                  styles.triggerChip,
                  {
                    backgroundColor: active ? Palette.primaryContainer : Glass.card,
                    borderColor: active ? Palette.primary : Palette.outlineVariant,
                  },
                ]}>
                <ThemedText
                  variant="labelMd"
                  color={active ? Palette.onPrimaryContainer : Palette.onSurface}
                  style={styles.triggerLabel}>
                  {TRIGGER_LABELS[trigger]}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {/* Pay-to-Scroll Friction options (fresh feature) */}
        {friction === 'delay' ? (
          <Card style={styles.frictionCard}>
            <View style={styles.frictionHeader}>
              <Icon name="bolt" size={18} color={Palette.secondary} />
              <ThemedText variant="labelMd" color={Palette.secondary}>
                Breathe before scrolling · {delayLeft}s
              </ThemedText>
            </View>
            <ProgressBar progress={(totalDelay - delayLeft) / totalDelay} color={Palette.secondary} />
          </Card>
        ) : null}

        {friction === 'math' ? (
          <Card style={styles.frictionCard}>
            <ThemedText variant="labelMd" color={Palette.onPrimaryContainer}>
              {questions[questionIndex].question}
            </ThemedText>
            <View style={styles.mathOptions}>
              {questions[questionIndex].options.map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  onPress={() => answerMath(option)}
                  style={styles.mathOption}>
                  <ThemedText variant="labelLg">{String(option)}</ThemedText>
                </Pressable>
              ))}
            </View>
            {feedback ? (
              <ThemedText variant="labelSm" color={Palette.error}>
                {feedback}
              </ThemedText>
            ) : null}
          </Card>
        ) : null}

        {friction === 'unlocked' ? (
          <Pill tone="mint" icon="check">
            2 minutes unlocked · impulse passed
          </Pill>
        ) : null}
      </View>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <Button
          label={state.active?.running ? 'Return to Running Session' : 'Return to Focus'}
          variant="mint"
          icon="arrowBack"
          onPress={() => {
            actions.logTrigger(selected);
            exitToApp();
          }}
          style={styles.fullButton}
        />
        {friction === 'none' ? (
          <View style={styles.frictionLinks}>
            <Pressable
              accessibilityRole="button"
              disabled={state.earnedMinutes < 5}
              onPress={() => {
                actions.logTrigger(selected);
                setState((prev) => ({
                  ...prev,
                  earnedMinutes: Math.max(0, prev.earnedMinutes - 5),
                }));
                // Spent Screen Time Currency unlocks native blocking for 5 minutes
                BlockerEngine.grantTempUnlock(5);
                exitToApp();
              }}
              style={styles.tertiaryButton}>
              <Icon name="earned" size={16} color={Palette.onSurfaceVariant} />
              <ThemedText variant="labelMd" color={Palette.onSurfaceVariant}>
                Spend 5m Earned Time ({state.earnedMinutes}m available)
              </ThemedText>
            </Pressable>
            <View style={styles.frictionRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setDelayLeft(state.delaySeconds || 15);
                  setFriction('delay');
                }}
                style={styles.frictionLink}>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  {state.delaySeconds || 15}s breathing delay
                </ThemedText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setQuestions(createMathQuestions());
                  setQuestionIndex(0);
                  setFriction('math');
                }}
                style={styles.frictionLink}>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  2 math questions
                </ThemedText>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/heatmap')}
              style={styles.frictionLink}>
              <ThemedText variant="labelSm" color={Palette.onPrimaryContainer}>
                View trigger heatmap →
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => setFriction('none')}
            style={styles.frictionLink}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              Cancel
            </ThemedText>
          </Pressable>
        )}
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
    paddingTop: Space.md,
  },
  interceptedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    backgroundColor: Palette.errorContainer,
    borderWidth: 1,
    borderColor: Palette.error,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.lg,
  },
  shieldCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(225, 29, 72, 0.10)',
    borderWidth: 1,
    borderColor: Palette.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prompt: {
    alignItems: 'center',
    gap: Space.sm,
  },
  headline: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 320,
  },
  triggerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.md,
    width: '100%',
  },
  triggerChip: {
    width: '48%',
    flexGrow: 1,
    minHeight: 60,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerLabel: {
    textAlign: 'center',
  },
  frictionCard: {
    width: '100%',
    gap: Space.md,
    borderColor: Palette.primary,
  },
  frictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  mathOptions: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  mathOption: {
    flex: 1,
    paddingVertical: Space.sm,
    borderRadius: Radius.md,
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: Space.md,
    paddingBottom: Space.md,
  },
  fullButton: {
    width: '100%',
  },
  frictionLinks: {
    alignItems: 'center',
    gap: Space.sm,
  },
  tertiaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: Radius.md,
  },
  frictionRow: {
    flexDirection: 'row',
    gap: Space.lg,
  },
  frictionLink: {
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
  },
});
