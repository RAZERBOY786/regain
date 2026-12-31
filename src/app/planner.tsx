import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Card,
  Pill,
  Screen,
  SectionHeading,
  SettingRow,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { useApp, useAppState } from '@/store/app-store';

const RuleChoices = [
  'Strict YouTube Block',
  'YouTube Study Whitelist',
  'DM-Only Mode',
  'Strict Lock + App Limits',
] as const;

function lastSevenDays() {
  const now = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    return {
      label: d.toLocaleString('en-US', { weekday: 'short' }).slice(0, 1),
      date: String(d.getDate()),
      key: d.toDateString(),
    };
  });
}

const Days = lastSevenDays();

export default function PlannerScreen() {
  const { state } = useApp();
  const [selectedDay, setSelectedDay] = useState(Days[Days.length - 1].date);
  const [sessions, setSessions] = useAppState('sessions');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [sessionRepeat, setSessionRepeat] = useState<'Daily' | 'One-time'>('Daily');
  const [sessionRule, setSessionRule] = useState<string>(RuleChoices[0]);
  const [dailyGoal, setDailyGoal] = useAppState('dailyGoal');
  const [examName, setExamName] = useAppState('examName');
  const [examDays, setExamDays] = useAppState('examDays');
  const [examGoalLink, setExamGoalLink] = useAppState('examGoalLink');
  const [taskLinks, setTaskLinks] = useAppState('taskLinks');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskInput, setTaskInput] = useState('');
  const [taskRule, setTaskRule] = useState<string>(RuleChoices[0]);
  const [autoMute, setAutoMute] = useAppState('autoMute');

  const addSession = () => {
    const title = sessionTitle.trim();
    if (!title) return;
    setSessions((prev) => [
      ...prev,
      {
        id: Date.now(),
        title,
        time: sessionTime.trim() || 'Time not set',
        repeat: sessionRepeat,
        rule: sessionRule,
        icon: 'timer',
      },
    ]);
    setSessionTitle('');
    setSessionTime('');
    setShowSessionForm(false);
  };

  const addTaskLink = () => {
    const task = taskInput.trim();
    if (!task) return;
    setTaskLinks((prev) => [
      ...prev,
      { task, rule: taskRule, icon: 'school', enabled: true },
    ]);
    setTaskInput('');
    setShowTaskForm(false);
  };

  return (
    <Screen glow="violet" glowSize={270} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Schedule &amp; Goals
          </ThemedText>
          <ThemedText variant="headlineMd">Study Planner</ThemedText>
        </View>
        <Pill tone="mint" icon="flame" iconColor={Palette.onSecondaryContainer}>
          {state.streakDays}-day streak
        </Pill>
      </View>

      {/* Exam Setup */}
      <Card style={styles.examCard} highlighted={examName.trim().length > 0}>
        <View style={styles.examTop}>
          <View style={styles.examIdentity}>
            <View style={styles.examIconBox}>
              <Icon name="target" size={22} color={Palette.onPrimaryContainer} />
            </View>
            <View style={styles.examText}>
              <ThemedText variant="labelSm" color={Palette.onPrimaryContainer}>
                Exam Goal
              </ThemedText>
              <TextInput
                value={examName}
                onChangeText={setExamName}
                placeholder="Set your exam"
                placeholderTextColor={Palette.onSurfaceVariant}
                accessibilityLabel="Exam name"
                style={styles.examInput}
              />
            </View>
          </View>
          <TextInput
            value={examDays}
            onChangeText={(v) => setExamDays(v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            placeholder="—"
            placeholderTextColor={Palette.onSurfaceVariant}
            accessibilityLabel="Days until exam"
            style={styles.daysInput}
          />
        </View>
        <SettingRow
          icon="timer"
          label="Daily focus goal"
          subtitle="Hours per day"
          right={
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease daily focus goal"
                onPress={() => setDailyGoal((h) => Math.max(1, h - 1))}
                style={styles.stepperButton}>
                <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
                  −
                </ThemedText>
              </Pressable>
              <ThemedText variant="monoMd" color={Palette.onPrimaryContainer}>
                {dailyGoal}h
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase daily focus goal"
                onPress={() => setDailyGoal((h) => Math.min(12, h + 1))}
                style={styles.stepperButton}>
                <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
                  +
                </ThemedText>
              </Pressable>
            </View>
          }
        />
        <SettingRow
          icon="lightbulb"
          iconColor={Palette.primary}
          label="Lock goal to exam prep"
          value={examGoalLink}
          onValueChange={setExamGoalLink}
          tone="mint"
        />
      </Card>

      {/* Calendar week strip */}
      <View style={styles.section}>
        <SectionHeading
          title="Calendar"
          subtitle="Repeating & one-time focus sessions"
          right={
            <Pill icon="add" textVariant="labelSm">
              {sessions.length} planned
            </Pill>
          }
        />
        <Card style={styles.calendarCard}>
          <View style={styles.dayRow}>
            {Days.map((day) => {
              const active = selectedDay === day.date;
              return (
                <Pressable
                  key={day.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSelectedDay(day.date)}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: active ? Palette.primary : Palette.surfaceHigh,
                      borderColor: active ? Palette.primary : Palette.outlineVariant,
                    },
                  ]}>
                  <ThemedText
                    variant="labelSm"
                    color={active ? Palette.onPrimary : Palette.onSurfaceVariant}>
                    {day.label}
                  </ThemedText>
                  <ThemedText
                    variant="labelLg"
                    color={active ? Palette.onPrimary : Palette.onSurface}>
                    {day.date}
                  </ThemedText>
                  <View
                    style={[
                      styles.dayDot,
                      {
                        backgroundColor: sessions.length > 0 && active
                          ? Palette.onPrimary
                          : 'transparent',
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </Card>

        {sessions.length === 0 ? (
          <Card style={styles.emptyCard}>
            <ThemedText variant="titleMd">No sessions scheduled</ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              Add a focus session to pair it with automatic blocking rules.
            </ThemedText>
          </Card>
        ) : (
          sessions.map((session) => (
            <Card key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionTop}>
                <View style={styles.sessionIdentity}>
                  <Icon name={session.icon} size={20} color={Palette.primary} />
                  <View style={styles.sessionText}>
                    <ThemedText variant="titleMd">{session.title}</ThemedText>
                    <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                      {session.time}
                    </ThemedText>
                  </View>
                </View>
                <Pill
                  tone={session.repeat === 'Daily' ? 'violet' : 'default'}
                  icon={session.repeat === 'Daily' ? 'refresh' : 'clock'}
                  textVariant="labelSm">
                  {session.repeat}
                </Pill>
              </View>
              <View style={styles.sessionRule}>
                <Icon name="shieldLock" size={14} color={Palette.onSecondaryContainer} />
                <ThemedText variant="labelSm" color={Palette.onSecondaryContainer}>
                  Auto rule: {session.rule}
                </ThemedText>
              </View>
            </Card>
          ))
        )}

        {showSessionForm ? (
          <Card style={styles.formCard}>
            <TextInput
              value={sessionTitle}
              onChangeText={setSessionTitle}
              placeholder="Session title"
              placeholderTextColor={Palette.onSurfaceVariant}
              accessibilityLabel="Session title"
              style={styles.formInput}
            />
            <TextInput
              value={sessionTime}
              onChangeText={setSessionTime}
              placeholder="Time (e.g. 09:00 – 11:00)"
              placeholderTextColor={Palette.onSurfaceVariant}
              accessibilityLabel="Session time"
              style={styles.formInput}
            />
            <View style={styles.choiceRow}>
              {(['Daily', 'One-time'] as const).map((repeat) => (
                <Pressable
                  key={repeat}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sessionRepeat === repeat }}
                  onPress={() => setSessionRepeat(repeat)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor:
                        sessionRepeat === repeat
                          ? Palette.primaryContainer
                          : Palette.surfaceHigh,
                      borderColor:
                        sessionRepeat === repeat
                          ? Palette.primary
                          : Palette.outlineVariant,
                    },
                  ]}>
                  <ThemedText
                    variant="labelMd"
                    color={
                      sessionRepeat === repeat
                        ? Palette.onPrimaryContainer
                        : Palette.onSurfaceVariant
                    }>
                    {repeat}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <View style={styles.choiceRow}>
              {RuleChoices.map((rule) => (
                <Pressable
                  key={rule}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sessionRule === rule }}
                  onPress={() => setSessionRule(rule)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor:
                        sessionRule === rule
                          ? Palette.secondaryContainer
                          : Palette.surfaceHigh,
                      borderColor:
                        sessionRule === rule
                          ? Palette.secondary
                          : Palette.outlineVariant,
                    },
                  ]}>
                  <ThemedText
                    variant="labelSm"
                    color={
                      sessionRule === rule
                        ? Palette.onSecondaryContainer
                        : Palette.onSurfaceVariant
                    }>
                    {rule}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={addSession}
              style={styles.submitButton}>
              <ThemedText variant="labelLg" color={Palette.onPrimary}>
                Save Session
              </ThemedText>
            </Pressable>
          </Card>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowSessionForm((v) => !v)}
          style={styles.addSession}>
          <Icon name="add" size={18} color={Palette.onPrimaryContainer} />
          <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
            {showSessionForm ? 'Cancel' : 'Add focus session'}
          </ThemedText>
        </Pressable>
      </View>

      {/* Task-Linked Dynamic Blocking */}
      <View style={styles.section}>
        <SectionHeading
          title="Task-Linked Blocking"
          subtitle="Rules switch automatically with your task"
          right={<Pill tone="mint" icon="bolt">Smart</Pill>}
        />
        {taskLinks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <ThemedText variant="titleMd">No task links yet</ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              Attach a task to a blocking rule and it activates automatically.
            </ThemedText>
          </Card>
        ) : (
          <Card style={styles.innerCard}>
            {taskLinks.map((item) => (
              <SettingRow
                key={item.task}
                icon={item.icon}
                label={item.task}
                subtitle={item.rule}
                value={item.enabled}
                onValueChange={() =>
                  setTaskLinks((prev) =>
                    prev.map((link) =>
                      link.task === item.task
                        ? { ...link, enabled: !link.enabled }
                        : link,
                    ),
                  )
                }
                tone="mint"
              />
            ))}
          </Card>
        )}

        {showTaskForm ? (
          <Card style={styles.formCard}>
            <TextInput
              value={taskInput}
              onChangeText={setTaskInput}
              placeholder="Task name"
              placeholderTextColor={Palette.onSurfaceVariant}
              accessibilityLabel="Task name"
              style={styles.formInput}
            />
            <View style={styles.choiceRow}>
              {RuleChoices.map((rule) => (
                <Pressable
                  key={rule}
                  accessibilityRole="button"
                  accessibilityState={{ selected: taskRule === rule }}
                  onPress={() => setTaskRule(rule)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor:
                        taskRule === rule
                          ? Palette.secondaryContainer
                          : Palette.surfaceHigh,
                      borderColor:
                        taskRule === rule ? Palette.secondary : Palette.outlineVariant,
                    },
                  ]}>
                  <ThemedText
                    variant="labelSm"
                    color={
                      taskRule === rule
                        ? Palette.onSecondaryContainer
                        : Palette.onSurfaceVariant
                    }>
                    {rule}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={addTaskLink}
              style={styles.submitButton}>
              <ThemedText variant="labelLg" color={Palette.onPrimary}>
                Save Task Link
              </ThemedText>
            </Pressable>
          </Card>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowTaskForm((v) => !v)}
          style={styles.addSession}>
          <Icon name="add" size={18} color={Palette.onPrimaryContainer} />
          <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
            {showTaskForm ? 'Cancel' : 'Add task link'}
          </ThemedText>
        </Pressable>
      </View>

      {/* Auto-Mute / Notification Batching */}
      <View style={styles.section}>
        <SectionHeading
          title="Auto-Mute &amp; Notification Batching"
          subtitle="Silence distractions until your timer ends"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="bellOff"
            iconColor={Palette.primary}
            label="Mute non-essential apps"
            subtitle="Instagram, Snapchat &amp; YouTube"
            value={autoMute}
            onValueChange={setAutoMute}
            tone="mint"
          />
          {autoMute ? (
            <View style={styles.summary}>
              <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                Notifications batched during focus sessions
              </ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                {state.sessionsCompleted > 0
                  ? `${state.sessionsCompleted} completed session${state.sessionsCompleted === 1 ? '' : 's'} with notifications muted.`
                  : 'They will appear here after your next completed session.'}
              </ThemedText>
            </View>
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
  examCard: {
    gap: Space.md,
  },
  examTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    paddingBottom: Space.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.outlineVariant,
  },
  examIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  examIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  examText: {
    flex: 1,
    gap: Space.xs,
  },
  examInput: {
    color: Palette.onSurface,
    fontFamily: 'PlusJakartaSans',
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 0,
  },
  daysInput: {
    width: 52,
    textAlign: 'center',
    color: Palette.onSurface,
    fontFamily: 'RedHatMono',
    fontSize: 18,
    fontWeight: '700',
    paddingVertical: 0,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    backgroundColor: Palette.surfaceHigh,
    borderRadius: Radius.full,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
  },
  stepperButton: {
    width: 24,
    height: 24,
    borderRadius: Radius.full,
    backgroundColor: Palette.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: Space.md,
  },
  calendarCard: {
    padding: Space.md,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Space.xs,
  },
  dayCell: {
    width: 40,
    height: 60,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xs,
  },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  sessionCard: {
    gap: Space.sm,
  },
  sessionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  sessionIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  sessionText: {
    flex: 1,
    gap: Space.xs,
  },
  sessionRule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    backgroundColor: Glass.mintHighlight,
    borderRadius: Radius.sm,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
  },
  emptyCard: {
    gap: Space.xs,
  },
  formCard: {
    gap: Space.sm,
  },
  formInput: {
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    height: 44,
    color: Palette.onSurface,
    fontFamily: 'InstrumentSans',
    fontSize: 14,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  choiceChip: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  submitButton: {
    backgroundColor: Palette.primary,
    borderRadius: Radius.md,
    paddingVertical: Space.md,
    alignItems: 'center',
  },
  addSession: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    paddingVertical: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.primary,
  },
  innerCard: {
    gap: Space.md,
  },
  summary: {
    gap: Space.sm,
    backgroundColor: Palette.surfaceHigh,
    borderRadius: Radius.md,
    padding: Space.md,
  },
});
