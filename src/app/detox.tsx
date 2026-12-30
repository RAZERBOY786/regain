import { router } from 'expo-router';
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
import { useApp, useAppState } from '@/store/app-store';

const TaperDays = [
  { day: 'Day 1', minutes: 60 },
  { day: 'Day 2', minutes: 45 },
  { day: 'Day 3', minutes: 30 },
  { day: 'Day 4', minutes: 25 },
  { day: 'Day 5', minutes: 20 },
  { day: 'Day 6', minutes: 15 },
  { day: 'Day 7', minutes: 10 },
];

const FrictionMethods = [
  { id: 'currency', label: 'Spend earned Screen Time Currency', detail: '5m earned = 5m scroll' },
  { id: 'breathing', label: '15s breathing delay', detail: 'Slow down impulsive taps' },
  { id: 'math', label: '2 quick mental math questions', detail: 'Engage the rational brain' },
] as const;

export default function DetoxScreen() {
  const { state } = useApp();
  const [taperActive, setTaperActive] = useAppState('taperActive');
  const [currentDay, setCurrentDay] = useAppState('taperDay');
  const [delayEnabled, setDelayEnabled] = useAppState('delayEnabled');
  const [delaySeconds, setDelaySeconds] = useAppState('delaySeconds');
  const [pauseChoice, setPauseChoice] = useState<'none' | 'closed' | 'continued'>('none');
  const [friction, setFriction] = useAppState('friction');

  const maxMinutes = 60;

  return (
    <Screen glow="mint" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Rehab Mode
          </ThemedText>
          <ThemedText variant="headlineMd">Gradual Detox</ThemedText>
        </View>
        <Pill tone="mint" icon="taper">7-Day Taper</Pill>
      </View>

      {/* 7-Day Taper */}
      <View style={styles.section}>
        <SectionHeading
          title="7-Day Taper"
          subtitle="Ease down instead of cold turkey"
          right={<Pill tone="mint" icon="earned">{TaperDays[Math.max(0, Math.min(6, currentDay - 1))].minutes}m today</Pill>}
        />
        <Card style={styles.card}>
          <SettingRow
            icon="taper"
            iconColor={Palette.secondary}
            label="Taper schedule active"
            subtitle="Tap a day to preview its allowance"
            value={taperActive}
            onValueChange={setTaperActive}
            tone="mint"
          />
          <View style={styles.taperBars}>
            {TaperDays.map((item, index) => {
              const active = currentDay === index + 1;
              return (
                <Pressable
                  key={item.day}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCurrentDay(index + 1)}
                  style={styles.taperColumn}>
                  <ThemedText
                    variant="labelSm"
                    color={active ? Palette.secondary : Palette.onSurfaceVariant}>
                    {item.minutes}m
                  </ThemedText>
                  <View style={styles.taperTrack}>
                    <View
                      style={[
                        styles.taperFill,
                        {
                          height: `${(item.minutes / maxMinutes) * 100}%`,
                          backgroundColor: active ? Palette.secondary : Palette.primary,
                        },
                      ]}
                    />
                  </View>
                  <ThemedText
                    variant="labelSm"
                    color={active ? Palette.onSurface : Palette.onSurfaceVariant}>
                    D{index + 1}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </View>

      {/* App-Open Delay */}
      <View style={styles.section}>
        <SectionHeading
          title="App-Open Delay"
          subtitle="Micro-friction before distracting apps"
        />
        <Card style={styles.card}>
          <SettingRow
            icon="clock"
            iconColor={Palette.primary}
            label="Frosted pause screen"
            subtitle="Outside of focus sessions too"
            value={delayEnabled}
            onValueChange={setDelayEnabled}
          />
          <View style={styles.delayRow}>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              Delay duration
            </ThemedText>
            <View style={styles.delayOptions}>
              {[3, 5, 10].map((seconds) => {
                const active = delaySeconds === seconds;
                return (
                  <Pressable
                    key={seconds}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setDelaySeconds(seconds)}
                    style={[
                      styles.delayOption,
                      {
                        backgroundColor: active ? Palette.primaryContainer : Palette.surfaceHigh,
                        borderColor: active ? Palette.primary : Palette.outlineVariant,
                      },
                    ]}>
                    <ThemedText
                      variant="labelMd"
                      color={active ? Palette.onPrimaryContainer : Palette.onSurfaceVariant}>
                      {seconds}s
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {delayEnabled ? (
            <View style={styles.previewBox}>
              <Icon name="shield" size={22} color={Palette.onPrimaryContainer} />
              <ThemedText variant="titleMd" style={styles.previewTitle}>
                Do you actually need Instagram right now?
              </ThemedText>
              <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                {pauseChoice === 'closed'
                  ? 'Closed · urge passed'
                  : pauseChoice === 'continued'
                    ? 'Continued for 2 minutes'
                    : `${delaySeconds}-second frosted pause`}
              </ThemedText>
              <View style={styles.previewActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setPauseChoice('closed')}
                  style={[styles.previewButton, { backgroundColor: Palette.secondary }]}>
                  <ThemedText variant="labelMd" color={Palette.onSecondary}>
                    Close App
                  </ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setPauseChoice('continued')}
                  style={[styles.previewButton, { backgroundColor: Palette.surfaceHigh }]}>
                  <ThemedText variant="labelMd">Continue 2m</ThemedText>
                </Pressable>
              </View>
            </View>
          ) : null}
        </Card>
      </View>

      {/* Pay-to-Scroll Friction */}
      <View style={styles.section}>
        <SectionHeading
          title="Pay-to-Scroll Friction"
          subtitle="Earn guilt-free minutes or slow the impulse"
          right={<Pill tone="mint" icon="earned">{state.earnedMinutes}m earned</Pill>}
        />
        <Card style={styles.card}>
          {FrictionMethods.map((method) => {
            const active = friction === method.id;
            return (
              <Pressable
                key={method.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFriction(method.id)}
                style={[
                  styles.frictionOption,
                  {
                    backgroundColor: active ? Glass.mintHighlight : Palette.surfaceHigh,
                    borderColor: active ? Palette.secondary : Palette.outlineVariant,
                  },
                ]}>
                <View style={styles.frictionText}>
                  <ThemedText variant="bodyMd">{method.label}</ThemedText>
                  <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                    {method.detail}
                  </ThemedText>
                </View>
                <Icon
                  name={active ? 'check' : 'chevronRight'}
                  size={18}
                  color={active ? Palette.onSecondaryContainer : Palette.onSurfaceVariant}
                />
              </Pressable>
            );
          })}
          <Button
            label="Preview in interception overlay"
            variant="mint"
            icon="block"
            onPress={() => router.push('/interception')}
          />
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
  section: {
    gap: Space.md,
  },
  card: {
    gap: Space.md,
  },
  taperBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Space.xs,
    height: 124,
  },
  taperColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Space.xs,
    height: '100%',
  },
  taperTrack: {
    width: 22,
    height: 76,
    backgroundColor: Palette.surfaceHigh,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  taperFill: {
    width: '100%',
    borderRadius: Radius.sm,
  },
  delayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  delayOptions: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  delayOption: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  previewBox: {
    alignItems: 'center',
    gap: Space.sm,
    backgroundColor: Glass.card,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.md,
    padding: Space.lg,
  },
  previewTitle: {
    textAlign: 'center',
  },
  previewActions: {
    flexDirection: 'row',
    gap: Space.sm,
    width: '100%',
    marginTop: Space.xs,
  },
  previewButton: {
    flex: 1,
    paddingVertical: Space.sm,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  frictionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  frictionText: {
    flex: 1,
    gap: Space.xs,
  },
});
