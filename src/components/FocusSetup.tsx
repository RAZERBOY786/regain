import { router } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClayButton, ClayCard } from '@/components/ClayUI';
import { Icon } from '@/components/ui/icon';
import { FontFamily } from '@/constants/design';
import {
  FOCUS_APP_LABELS,
  FOCUS_APP_PACKAGES,
  type FocusAppKey,
} from '@/constants/focus-apps';
import { BlockerEngine } from '@/modules/blocker-engine';
import {
  formatClock,
  useApp,
  useAppState,
  type TimerMode,
} from '@/store/app-store';
import { pomodoroLimits, type PomodoroConfig } from '@/store/session-logic';
import { CLAY } from '@/theme/clay';
import { guardRuleDisable } from '@/utils/strict-lock';
import { useNotificationAccess } from '@/utils/use-notification-access';

const TIMER_MODES: TimerMode[] = ['Countdown', 'Stopwatch', 'Pomodoro'];

const COUNTDOWN_PRESETS = [15, 25, 45, 60, 90, 120];

const FOCUS_LABELS = ['Deep Study', 'Work', 'Exam Prep', 'Reading'];

const PRESET_APP_ORDER: FocusAppKey[] = [
  'instagram',
  'youtube',
  'whatsapp',
  'snapchat',
  'facebook',
  'tiktok',
  'chrome',
  'messenger',
];

const POMODORO_PRESETS: { label: string; value: PomodoroConfig }[] = [
  { label: 'Classic 25/5', value: { focusMin: 25, shortBreakMin: 5, longBreakMin: 15 } },
  { label: 'Deep 50/10', value: { focusMin: 50, shortBreakMin: 10, longBreakMin: 20 } },
  { label: 'Long 90/20', value: { focusMin: 90, shortBreakMin: 20, longBreakMin: 30 } },
];

/* Module-level icon cache so revisiting setup never re-decodes PNGs */
const iconMemCache = new Map<string, string>();

function getCachedIcon(pkg: string): string {
  const cached = iconMemCache.get(pkg);
  if (cached) return cached;
  try {
    const icon = BlockerEngine.isAvailable ? BlockerEngine.getAppIcon(pkg) : '';
    if (icon) iconMemCache.set(pkg, icon);
    return icon || '';
  } catch {
    return '';
  }
}

function AppIcon({ pkg, label, size = 24 }: { pkg: string; label: string; size?: number }) {
  const uri = getCachedIcon(pkg);
  if (!uri) {
    return (
      <View
        style={[
          styles.iconFallback,
          { width: size, height: size, borderRadius: size / 2 },
        ]}>
        <Text style={[styles.iconFallbackText, { fontSize: size * 0.48 }]}>
          {(label.trim().charAt(0) || '?').toUpperCase()}
        </Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={{ width: size, height: size }} resizeMode="contain" />;
}

function CheckDot({ selected, color }: { selected: boolean; color: string }) {
  return (
    <View
      style={[
        styles.checkDot,
        { backgroundColor: selected ? color : 'transparent', borderColor: selected ? color : CLAY.border },
      ]}>
      {selected ? <Icon name="check" size={11} color="#FFFFFF" /> : null}
    </View>
  );
}

function CompactSwitchRow({
  label,
  subtitle,
  active,
  color = CLAY.indigo,
  onToggle,
}: {
  label: string;
  subtitle?: string;
  active: boolean;
  color?: string;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={({ pressed }) => [styles.switchRow, pressed && { opacity: 0.8 }]}>
      <View style={styles.switchRowText}>
        <Text style={styles.switchRowLabel}>{label}</Text>
        {subtitle ? <Text style={styles.switchRowSub}>{subtitle}</Text> : null}
      </View>
      <View style={[styles.miniTrack, { backgroundColor: active ? color : '#E4E6DE' }]}>
        <View style={[styles.miniKnob, { alignSelf: active ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
}

function SmallChip({
  label,
  selected,
  color = CLAY.indigo,
  onPress,
}: {
  label: string;
  selected: boolean;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.smallChip,
        selected && { backgroundColor: color, borderColor: color },
        pressed && { opacity: 0.82 },
      ]}>
      <Text style={[styles.smallChipText, selected && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  );
}

function ShieldChip({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.shieldChip,
        selected && { backgroundColor: CLAY.almond, borderColor: CLAY.emerald },
        pressed && { opacity: 0.85 },
      ]}>
      <Text
        style={[styles.shieldChipText, selected && { color: CLAY.emeraldDark }]}
        numberOfLines={1}>
        {label}
      </Text>
      <CheckDot selected={selected} color={CLAY.emerald} />
    </Pressable>
  );
}

export function FocusSetup() {
  const insets = useSafeAreaInsets();
  const { state, actions } = useApp();
  const ts = state.timerSettings;
  const strictLock = state.strictLock;
  const [, setStrictLock] = useAppState('strictLock');
  const [, setTimerSettings] = useAppState('timerSettings');
  const [, setFocusAppShield] = useAppState('focusAppShield');
  const [, setFocusApps] = useAppState('focusApps');
  const [, setRules] = useAppState('rules');
  const [, setPlatforms] = useAppState('platforms');
  const [, setNotifBlockEnabled] = useAppState('notifBlockEnabled');
  const notifAccess = useNotificationAccess();

  const [draftMinutes, setDraftMinutes] = useState<string | null>(null);

  const disableStrictLock = () => setStrictLock(false);

  const setCountdownMin = (mins: number) => {
    Keyboard.dismiss();
    setDraftMinutes(null);
    setTimerSettings((prev) => ({ ...prev, countdownMin: Math.max(1, Math.min(600, mins)) }));
  };

  const adjustCountdownMin = (delta: number) => {
    setCountdownMin(ts.countdownMin + delta);
  };

  const adjustPomodoroSetting = (key: keyof PomodoroConfig, delta: number) => {
    const limits = pomodoroLimits(key);
    const next = Math.max(limits.min, Math.min(limits.max, ts.pomodoro[key] + delta));
    setTimerSettings((prev) => ({
      ...prev,
      pomodoro: { ...prev.pomodoro, [key]: next },
    }));
  };

  const togglePresetApp = (key: FocusAppKey) => {
    const nextOn = !state.focusApps[key];
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const apply = () => {
      setFocusApps((prev) => ({ ...prev, [key]: nextOn }));
      // Turning an app ON should always have a working master shield behind it.
      if (nextOn && !state.focusAppShield) setFocusAppShield(true);
    };
    if (!nextOn) {
      guardRuleDisable(`${label} focus block`, true, strictLock, apply, disableStrictLock);
    } else {
      apply();
    }
  };

  const toggleRuleShield = (rule: 'reelsTab' | 'shorts' | 'dmOnly', label: string) => {
    const current = state.rules[rule];
    guardRuleDisable(
      label,
      current,
      strictLock,
      () => setRules((prev) => ({ ...prev, [rule]: !prev[rule] })),
      disableStrictLock,
    );
  };

  const togglePlatformShield = (key: 'snapSpotlight' | 'fbReels', label: string) => {
    const current = state.platforms[key];
    guardRuleDisable(
      label,
      current,
      strictLock,
      () => setPlatforms((prev) => ({ ...prev, [key]: !prev[key] })),
      disableStrictLock,
    );
  };

  const presetSelectedCount = PRESET_APP_ORDER.filter((k) => state.focusApps[k]).length;
  const customFocusCount = state.customApps.filter((a) => a.mode === 'focus').length;
  const customAlwaysCount = state.customApps.filter((a) => a.mode === 'always').length;
  // Avoid double-counting custom apps that duplicate a preset package
  const presetPkgs = new Set<string>(
    PRESET_APP_ORDER.filter((k) => state.focusApps[k]).map((k) => FOCUS_APP_PACKAGES[k]),
  );
  const customExtraFocusCount = state.customApps.filter(
    (a) => a.mode === 'focus' && !presetPkgs.has(a.packageName),
  ).length;
  const totalFocusBlocked = state.focusAppShield
    ? presetSelectedCount + customExtraFocusCount
    : 0;

  const notifFocusCount = state.notifApps.filter((a) => a.mode === 'focus').length;
  const notifAlwaysCount = state.notifApps.filter((a) => a.mode === 'always').length;

  const timerSummary =
    ts.mode === 'Countdown'
      ? `${ts.countdownMin}m countdown`
      : ts.mode === 'Stopwatch'
        ? 'Stopwatch · counts up'
        : `${ts.pomodoro.focusMin}/${ts.pomodoro.shortBreakMin}m Pomodoro`;

  const startNow = () => {
    Keyboard.dismiss();
    setDraftMinutes(null);
    actions.startSession(ts.focusLabel, ts.mode, ts);
  };

  const goBack = () => {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={goBack}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.75 }]}>
          <Icon name="arrowBack" size={20} color={CLAY.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Set Up Focus</Text>
          <Text style={styles.headerSub}>Blocks below switch on the moment your timer starts</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {state.completion ? (
          <ClayCard style={styles.completionCard}>
            <View style={styles.completionBody}>
              <Text style={styles.completionTitle}>
                {state.completion.kind === 'complete'
                  ? 'Session complete'
                  : 'Session unlocked · streak reset'}
              </Text>
              <Text style={styles.completionSub}>
                {state.completion.kind === 'complete'
                  ? `${state.completion.title} · ${state.completion.focusMinutes}m focused · +${state.completion.earned}m earned`
                  : `${state.completion.title} ended early.`}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss session summary"
              onPress={actions.dismissCompletion}
              style={styles.dismissBtn}>
              <Text style={styles.dismissText}>Dismiss</Text>
            </Pressable>
          </ClayCard>
        ) : null}

        {/* 1. Timer Mode & Duration */}
        <ClayCard>
          <Text style={styles.eyebrow}>Timer mode</Text>
          <View style={styles.segmentTrack}>
            {TIMER_MODES.map((mode) => {
              const selected = ts.mode === mode;
              return (
                <Pressable
                  key={mode}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${mode} timer mode`}
                  onPress={() => {
                    Keyboard.dismiss();
                    setDraftMinutes(null);
                    setTimerSettings((prev) => ({ ...prev, mode }));
                  }}
                  style={[styles.segmentItem, selected && styles.segmentItemActive]}>
                  <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>
                    {mode}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {ts.mode === 'Countdown' ? (
            <View style={styles.modeBody}>
              <View style={styles.clockPreview}>
                <Text style={styles.clockPreviewTime}>{formatClock(ts.countdownMin * 60)}</Text>
                <Text style={styles.clockPreviewSub}>
                  Countdown · {ts.countdownMin} {ts.countdownMin === 1 ? 'minute' : 'minutes'}
                </Text>
              </View>
              <View style={styles.presetWrap}>
                {COUNTDOWN_PRESETS.map((m) => (
                  <SmallChip
                    key={m}
                    label={`${m}m`}
                    selected={ts.countdownMin === m}
                    onPress={() => setCountdownMin(m)}
                  />
                ))}
              </View>
              <View style={styles.customMinRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease countdown by 5 minutes"
                  onPress={() => adjustCountdownMin(-5)}
                  style={({ pressed }) => [styles.stepBigBtn, pressed && { opacity: 0.75 }]}>
                  <Text style={styles.stepBigText}>−5</Text>
                </Pressable>
                <View style={styles.minInputBox}>
                  <TextInput
                    accessibilityLabel="Custom countdown minutes"
                    value={draftMinutes ?? String(ts.countdownMin)}
                    onChangeText={(text) => {
                      const digits = text.replace(/[^0-9]/g, '').slice(0, 3);
                      setDraftMinutes(digits);
                      if (digits.length > 0) {
                        const val = Math.max(1, Math.min(600, Number(digits)));
                        setTimerSettings((prev) => ({ ...prev, countdownMin: val }));
                      }
                    }}
                    onBlur={() => setDraftMinutes(null)}
                    keyboardType="number-pad"
                    maxLength={3}
                    selectTextOnFocus
                    style={styles.minInput}
                  />
                  <Text style={styles.minUnit}>min</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase countdown by 5 minutes"
                  onPress={() => adjustCountdownMin(5)}
                  style={({ pressed }) => [styles.stepBigBtn, pressed && { opacity: 0.75 }]}>
                  <Text style={styles.stepBigText}>+5</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {ts.mode === 'Stopwatch' ? (
            <View style={styles.modeBody}>
              <View style={styles.clockPreview}>
                <Text style={styles.clockPreviewTime}>00:00</Text>
                <Text style={styles.clockPreviewSub}>Stopwatch · starts from zero</Text>
              </View>
              <Text style={styles.infoText}>
                Counts up with no time limit. Blocks stay active while the stopwatch runs — finish
                from the timer screen to claim earned scroll time.
              </Text>
            </View>
          ) : null}

          {ts.mode === 'Pomodoro' ? (
            <View style={styles.modeBody}>
              <View style={styles.presetWrap}>
                {POMODORO_PRESETS.map((preset) => {
                  const selected =
                    ts.pomodoro.focusMin === preset.value.focusMin &&
                    ts.pomodoro.shortBreakMin === preset.value.shortBreakMin &&
                    ts.pomodoro.longBreakMin === preset.value.longBreakMin;
                  return (
                    <SmallChip
                      key={preset.label}
                      label={preset.label}
                      selected={selected}
                      onPress={() =>
                        setTimerSettings((prev) => ({ ...prev, pomodoro: preset.value }))
                      }
                    />
                  );
                })}
              </View>
              {(
                [
                  ['focusMin', 'Focus length'],
                  ['shortBreakMin', 'Short break'],
                  ['longBreakMin', 'Long break'],
                ] as const
              ).map(([key, label]) => (
                <View key={key} style={styles.pomoStepperRow}>
                  <Text style={styles.pomoStepperLabel}>{label}</Text>
                  <View style={styles.pomoStepperControls}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Decrease ${label}`}
                      onPress={() => adjustPomodoroSetting(key, -5)}
                      style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.75 }]}>
                      <Text style={styles.stepBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.pomoStepperValue}>{ts.pomodoro[key]}m</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Increase ${label}`}
                      onPress={() => adjustPomodoroSetting(key, 5)}
                      style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.75 }]}>
                      <Text style={styles.stepBtnText}>+</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
              <Text style={styles.infoText}>
                Every 4 focus cycles leads into a long break. Focus blocks start now and switch to
                breaks automatically.
              </Text>
            </View>
          ) : null}

          <View style={styles.divider} />
          <Text style={styles.eyebrow}>Session name</Text>
          <View style={styles.presetWrap}>
            {FOCUS_LABELS.map((label) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityState={{ selected: ts.focusLabel === label }}
                accessibilityLabel={`Session name ${label}`}
                onPress={() => setTimerSettings((prev) => ({ ...prev, focusLabel: label }))}
                style={[
                  styles.labelChip,
                  ts.focusLabel === label && { backgroundColor: CLAY.almond },
                ]}>
                <Text
                  style={[
                    styles.labelChipText,
                    ts.focusLabel === label && { color: CLAY.text, fontWeight: '600' },
                  ]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ClayCard>

        {/* 2. Whole-App Blocking During Session */}
        <ClayCard>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIconBox, { backgroundColor: CLAY.almond }]}>
              <Icon name="shieldLock" size={20} color={CLAY.text} />
            </View>
            <View style={styles.sectionHeadText}>
              <Text style={styles.sectionTitle}>Block apps when timer starts</Text>
              <Text style={styles.sectionSub}>
                Whole apps kick straight back to your timer — only while your session runs.
              </Text>
            </View>
          </View>

          <CompactSwitchRow
            label="Focus App Shield (master)"
            subtitle={
              state.focusAppShield
                ? `${presetSelectedCount} preset apps selected`
                : 'Off — preset app blocks paused'
            }
            active={state.focusAppShield}
            color={CLAY.indigo}
            onToggle={() =>
              guardRuleDisable(
                'Focus App Shield',
                state.focusAppShield,
                strictLock,
                () => setFocusAppShield((prev) => !prev),
                disableStrictLock,
              )
            }
          />

          <View style={styles.presetAppGrid}>
            {PRESET_APP_ORDER.map((key) => {
              const pkg = FOCUS_APP_PACKAGES[key];
              const label = FOCUS_APP_LABELS[key];
              const selected = Boolean(state.focusApps[key]);
              return (
                <Pressable
                  key={key}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`Block ${label} in focus`}
                  onPress={() => togglePresetApp(key)}
                  style={({ pressed }) => [
                    styles.presetAppChip,
                    selected && { backgroundColor: CLAY.almond, borderColor: CLAY.indigo },
                    pressed && { opacity: 0.85 },
                  ]}>
                  <AppIcon pkg={pkg} label={label} size={24} />
                  <Text
                    style={[styles.presetAppLabel, selected && { color: CLAY.text }]}
                    numberOfLines={1}>
                    {label}
                  </Text>
                  <CheckDot selected={selected} color={CLAY.indigo} />
                </Pressable>
              );
            })}
          </View>

          {!state.focusAppShield && presetSelectedCount > 0 ? (
            <Text style={styles.warnText}>
              Master App Shield is OFF — turn it on above for these apps to be blocked.
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose more apps and games to block"
            onPress={() => {
              Keyboard.dismiss();
              router.push('/app-picker');
            }}
            style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: CLAY.surfacePressed }]}>
            <View style={styles.navIconBox}>
              <Icon name="add" size={20} color={CLAY.text} />
            </View>
            <View style={styles.navRowText}>
              <Text style={styles.navRowTitle}>More apps & games</Text>
              <Text style={styles.navRowSub}>
                In Focus: {customFocusCount} · Always: {customAlwaysCount}
              </Text>
            </View>
            <Text style={styles.chooseLink}>Choose</Text>
            <Icon name="chevronRight" size={18} color={CLAY.textMuted} />
          </Pressable>
          <Text style={styles.footnote}>
            “In Focus” apps/games block only during your timer; “Always” apps block all day.
          </Text>
        </ClayCard>

        {/* 3. Content Shields */}
        <ClayCard>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIconBox, { backgroundColor: CLAY.almond }]}>
              <Icon name="movieOff" size={20} color={CLAY.text} />
            </View>
            <View style={styles.sectionHeadText}>
              <Text style={styles.sectionTitle}>Reels, Shorts & DM shields</Text>
              <Text style={styles.sectionSub}>
                These content shields run whenever switched on, in and out of sessions.
              </Text>
            </View>
          </View>
          <View style={styles.shieldGrid}>
            <ShieldChip
              label="IG Reels"
              selected={state.rules.reelsTab}
              onToggle={() => toggleRuleShield('reelsTab', 'Instagram Reels')}
            />
            <ShieldChip
              label="YT Shorts"
              selected={state.rules.shorts}
              onToggle={() => toggleRuleShield('shorts', 'YouTube Shorts')}
            />
            <ShieldChip
              label="IG DM-Only"
              selected={state.rules.dmOnly}
              onToggle={() => toggleRuleShield('dmOnly', 'Instagram DM-Only')}
            />
            <ShieldChip
              label="Snap Spotlight"
              selected={state.platforms.snapSpotlight}
              onToggle={() => togglePlatformShield('snapSpotlight', 'Snapchat Spotlight')}
            />
            <ShieldChip
              label="FB Reels"
              selected={state.platforms.fbReels}
              onToggle={() => togglePlatformShield('fbReels', 'Facebook Reels')}
            />
          </View>
        </ClayCard>

        {/* 4. Notifications */}
        <ClayCard>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIconBox, { backgroundColor: CLAY.almond }]}>
              <Icon name="bellOff" size={20} color={CLAY.text} />
            </View>
            <View style={styles.sectionHeadText}>
              <Text style={styles.sectionTitle}>Notifications</Text>
              <Text style={styles.sectionSub}>
                “In Focus” notifications are swept away once your timer starts.
              </Text>
            </View>
          </View>

          <CompactSwitchRow
            label="Block Notifications"
            subtitle={state.notifBlockEnabled ? 'On — silences chosen apps' : 'Off — notifications allowed'}
            active={state.notifBlockEnabled}
            color={CLAY.emerald}
            onToggle={() =>
              guardRuleDisable(
                'Block Notifications',
                state.notifBlockEnabled,
                strictLock,
                () => setNotifBlockEnabled((prev) => !prev),
                disableStrictLock,
              )
            }
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose app notifications to block"
            onPress={() => {
              Keyboard.dismiss();
              router.push('/notif-picker');
            }}
            style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: CLAY.surfacePressed }]}>
            <View style={styles.navRowText}>
              <Text style={styles.navRowTitle}>App notifications</Text>
              <Text style={styles.navRowSub}>
                In Focus: {notifFocusCount} · Always (all day): {notifAlwaysCount}
              </Text>
            </View>
            <Text style={styles.chooseLink}>Choose</Text>
            <Icon name="chevronRight" size={18} color={CLAY.textMuted} />
          </Pressable>

          {state.notifBlockEnabled && notifFocusCount > 0 && !notifAccess.granted ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Enable notification access permission"
              onPress={notifAccess.openSettings}
              style={styles.permBanner}>
              <Text style={styles.permBannerText}>
                Notification Access permission needed — tap here to allow it in Settings.
              </Text>
            </Pressable>
          ) : null}
        </ClayCard>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={styles.footerSummary} numberOfLines={2}>
          {timerSummary} ·{' '}
          {state.focusAppShield && totalFocusBlocked > 0
            ? `${totalFocusBlocked} app${totalFocusBlocked === 1 ? '' : 's'} blocked`
            : 'app blocks off'}
          {state.notifBlockEnabled && notifFocusCount > 0 && notifAccess.granted
            ? ` · ${notifFocusCount} silenced`
            : ''}
        </Text>
        <ClayButton label="Start Focus Timer" color={CLAY.indigo} onPress={startNow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CLAY.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: CLAY.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: FontFamily.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    color: CLAY.text,
  },
  headerSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 12,
  },
  completionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  completionBody: {
    flex: 1,
  },
  completionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: CLAY.emeraldDark,
  },
  completionSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  dismissBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  dismissText: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.text,
  },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: CLAY.textMuted,
    marginBottom: 8,
  },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: CLAY.indigo,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.textMuted,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  modeBody: {
    marginTop: 12,
    gap: 12,
  },
  clockPreview: {
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  clockPreviewTime: {
    fontFamily: FontFamily.mono,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '500',
    color: CLAY.text,
  },
  clockPreviewSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  smallChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.text,
  },
  customMinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stepBigBtn: {
    width: 60,
    height: 48,
    borderRadius: 12,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBigText: {
    fontSize: 16,
    fontWeight: '500',
    color: CLAY.text,
  },
  minInputBox: {
    flex: 1,
    marginHorizontal: 8,
    height: 48,
    borderRadius: 12,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  minInput: {
    fontFamily: FontFamily.mono,
    fontSize: 24,
    fontWeight: '500',
    color: CLAY.text,
    minWidth: 52,
    textAlign: 'center',
    paddingVertical: 0,
  },
  minUnit: {
    fontSize: 13,
    fontWeight: '400',
    color: CLAY.textMuted,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
    color: CLAY.textMuted,
  },
  pomoStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  pomoStepperLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: CLAY.text,
  },
  pomoStepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: CLAY.surface,
    borderWidth: 1,
    borderColor: CLAY.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '500',
    color: CLAY.text,
    lineHeight: 22,
  },
  pomoStepperValue: {
    fontFamily: FontFamily.mono,
    fontSize: 15,
    fontWeight: '500',
    color: CLAY.text,
    minWidth: 38,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: CLAY.border,
    marginVertical: 16,
  },
  labelChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  labelChipText: {
    fontSize: 13,
    fontWeight: '400',
    color: CLAY.textMuted,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeadText: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: FontFamily.display,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: CLAY.text,
  },
  sectionSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  switchRowText: {
    flex: 1,
  },
  switchRowLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: CLAY.text,
  },
  switchRowSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  miniTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  miniKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  presetAppGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  presetAppChip: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  presetAppLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.textMuted,
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFallback: {
    backgroundColor: CLAY.almond,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFallbackText: {
    fontWeight: '600',
    color: CLAY.text,
  },
  warnText: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: CLAY.coral,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  navIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: CLAY.bg,
    borderWidth: 1,
    borderColor: CLAY.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRowText: {
    flex: 1,
  },
  navRowTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: CLAY.text,
  },
  navRowSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 4,
  },
  chooseLink: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.text,
  },
  footnote: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    marginTop: 8,
  },
  shieldGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  shieldChip: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  shieldChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.textMuted,
    flexShrink: 1,
  },
  permBanner: {
    marginTop: 8,
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  permBannerText: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.text,
    fontWeight: '400',
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: CLAY.bg,
    borderTopWidth: 1,
    borderTopColor: CLAY.border,
    gap: 8,
  },
  footerSummary: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: CLAY.textMuted,
    textAlign: 'center',
  },
});

