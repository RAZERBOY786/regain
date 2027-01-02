import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, AppState, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClayButton, ClayCard, ClayToggleRow } from '@/components/ClayUI';
import { Icon } from '@/components/ui/icon';
import { SlideAction } from '@/components/ui/slide-action';
import { CLAY } from '@/theme/clay';
import { FontFamily } from '@/constants/design';
import { FOCUS_APP_PACKAGES } from '@/constants/focus-apps';
import { BlockerEngine } from '@/modules/blocker-engine';
import { formatClock, formatDuration, useApp, useAppState } from '@/store/app-store';
import { guardRuleDisable } from '@/utils/strict-lock';
import { useNotificationAccess } from '@/utils/use-notification-access';

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statPill}>
      <Text style={styles.statPillLabel}>{label}</Text>
      <Text style={styles.statPillValue}>{value}</Text>
    </View>
  );
}

function PickerRow({
  title,
  subtitle,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pickAppsRow,
        { backgroundColor: pressed ? CLAY.surfacePressed : CLAY.surface },
      ]}>
      <View style={styles.pickAppsText}>
        <Text style={styles.pickAppsTitle}>{title}</Text>
        <Text style={styles.pickAppsSub}>{subtitle}</Text>
      </View>
      <View style={styles.pickAppsIcon}>
        <Icon name="chevronRight" size={18} color={CLAY.textMuted} />
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { state } = useApp();
  const insets = useSafeAreaInsets();
  const [rules, setRules] = useAppState('rules');
  const [protection, setProtection] = useAppState('protection');
  const [strictLock, setStrictLock] = useAppState('strictLock');
  const [focusAppShield, setFocusAppShield] = useAppState('focusAppShield');
  const [customApps] = useAppState('customApps');
  const [notifBlockEnabled, setNotifBlockEnabled] = useAppState('notifBlockEnabled');
  const [notifApps, setNotifApps] = useAppState('notifApps');
  const { granted: notifAccess, openSettings: openNotifAccessSettings } = useNotificationAccess();

  const toggleQuickFocusNotif = (pkg: string, label: string) => {
    if (!notifAccess) {
      openNotifAccessSettings();
      return;
    }
    const existing = notifApps.find((a) => a.packageName === pkg);
    if (existing?.mode === 'focus') {
      guardRuleDisable(
        `${label} focus notifications`,
        true,
        strictLock,
        () => setNotifApps((prev) => prev.filter((a) => a.packageName !== pkg)),
        () => setStrictLock(false),
      );
      return;
    }
    setNotifApps((prev) => [
      ...prev.filter((a) => a.packageName !== pkg),
      { packageName: pkg, label, mode: 'focus' as const },
    ]);
  };
  const [a11yEnabled, setA11yEnabled] = useState<boolean | null>(null);
  const [deviceAdminActive, setDeviceAdminActive] = useState(false);

  const refreshA11y = () => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) {
      setA11yEnabled(null);
      setDeviceAdminActive(false);
      return;
    }
    try {
      setA11yEnabled(BlockerEngine.isAccessibilityEnabled());
      setDeviceAdminActive(BlockerEngine.isDeviceAdminActive());
    } catch {
      setA11yEnabled(null);
    }
  };

  useEffect(() => {
    const id = setTimeout(refreshA11y, 0);
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') refreshA11y();
    });
    return () => {
      clearTimeout(id);
      sub.remove();
    };
  }, []);

  const engineMissing = Platform.OS === 'android' && !BlockerEngine.isAvailable;
  const a11yOff = Platform.OS === 'android' && BlockerEngine.isAvailable && !a11yEnabled;

  const askForAccessibility = () =>
    Alert.alert(
      'Allow FocusShield to see your screen?',
      'FocusShield uses the Android Accessibility API to read what is on screen in Instagram, YouTube, Snapchat, Facebook and Chrome, so it can detect blocked content and press Back. This is checked on your phone and is not stored or sent anywhere.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Agree', onPress: () => BlockerEngine.openAccessibilitySettings() },
      ],
    );

  const togglePreventUninstall = (next: boolean) => {
    if (!next) {
      BlockerEngine.removeDeviceAdmin();
      setProtection((prev) => ({ ...prev, preventUninstall: false }));
      setDeviceAdminActive(false);
      return;
    }
    if (engineMissing) {
      Alert.alert(
        'Rebuild needed',
        'Uninstall protection uses Android Device Admin, which needs the native build. Run "npx expo run:android" to install the FocusShield app.',
      );
      return;
    }
    setProtection((prev) => ({ ...prev, preventUninstall: true }));
    BlockerEngine.requestDeviceAdmin();
  };

  const disableStrictLock = () => setStrictLock(false);

  const focusActive = !!state.active?.running;
  const shieldsOn = rules.reelsTab || rules.shorts || rules.dmOnly;
  const statusLabel = engineMissing
    ? 'No engine'
    : a11yOff
      ? 'Access off'
      : focusActive
        ? 'Focus active'
        : shieldsOn
          ? 'Shield on'
          : 'Ready';
  const statusColor =
    engineMissing || a11yOff ? CLAY.coral : focusActive || shieldsOn ? CLAY.emerald : CLAY.textMuted;
  const streakLabel = state.streakDays > 0 ? `${state.streakDays} day streak` : 'No streak yet';

  return (
    <View style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>FocusShield</Text>
            <Text style={styles.brand}>Your focus,{`\n`}protected.</Text>
            <Text style={styles.brandSub}>{streakLabel}</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={styles.statusPillText}>{statusLabel}</Text>
          </View>
        </View>

        {engineMissing ? (
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>Blocking engine is not in this app build</Text>
            <Text style={styles.bannerBody}>
              Switches cannot block Instagram or YouTube until you rebuild and install the native app. Run
              &quot;npx expo run:android&quot; and open the FocusShield app (not Expo Go).
            </Text>
          </View>
        ) : null}

        {a11yOff ? (
          <Pressable onPress={askForAccessibility} style={styles.banner}>
            <Text style={styles.bannerTitle}>Accessibility service is off</Text>
            <Text style={styles.bannerBody}>
              Tap here to turn on &quot;FocusShield Blocker&quot; in Android Accessibility so Reels, Shorts and DM-only blocking works.
            </Text>
          </Pressable>
        ) : null}

        <ClayCard style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroEyebrow}>
                {state.active ? 'Current session' : 'Focus engine'}
              </Text>
              <Text style={styles.heroTitle}>
                {state.active ? state.active.mode : 'Start a focus session'}
              </Text>
              <Text style={styles.heroSub}>
                {state.active
                  ? `${formatClock(state.active.secondsLeft)} ${state.active.timerMode === 'Stopwatch' ? 'elapsed' : 'remaining'} · ${state.active.running ? 'running' : 'paused'}`
                  : `${state.timerSettings.mode === 'Stopwatch' ? 'Stopwatch' : state.timerSettings.mode === 'Pomodoro' ? `${state.timerSettings.pomodoro.focusMin}/${state.timerSettings.pomodoro.shortBreakMin} Pomodoro` : `${state.timerSettings.countdownMin}m Countdown`} · set timer and blocks first`}
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>
                {state.active
                  ? formatClock(state.active.secondsLeft)
                  : state.timerSettings.mode === 'Stopwatch'
                    ? '0:00'
                    : `${state.timerSettings.mode === 'Pomodoro' ? state.timerSettings.pomodoro.focusMin : state.timerSettings.countdownMin}m`}
              </Text>
            </View>
          </View>

          <View style={styles.receiptDivider} />
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Mode</Text>
            <Text style={styles.receiptValue}>
              {state.active ? state.active.mode : state.timerSettings.mode}
            </Text>
            <Text style={styles.receiptDot}>·</Text>
            <Text style={styles.receiptLabel}>Timer</Text>
            <Text style={styles.receiptValue}>
              {state.active
                ? formatClock(state.active.secondsLeft)
                : state.timerSettings.mode === 'Stopwatch'
                  ? 'Stopwatch'
                  : state.timerSettings.mode === 'Pomodoro'
                    ? `${state.timerSettings.pomodoro.focusMin}/${state.timerSettings.pomodoro.shortBreakMin}`
                    : `${state.timerSettings.countdownMin}m`}
            </Text>
          </View>

          <View style={styles.heroActions}>
            <View style={{ flex: 1 }}>
              {state.active ? (
                <ClayButton
                  label="Open timer"
                  onPress={() => router.push('/focus-timer')}
                />
              ) : (
                <SlideAction
                  label="Slide to start focus"
                  onConfirm={() => router.push('/focus-timer')}
                />
              )}
            </View>
            <Pressable
              onPress={() => router.push('/heatmap')}
              style={styles.secondaryAction}
              accessibilityRole="button"
              accessibilityLabel="Open urge heatmap">
              <Text style={styles.secondaryActionText}>Heatmap</Text>
            </Pressable>
          </View>
        </ClayCard>

        <View style={styles.statsRow}>
          <StatPill label="Focused" value={formatDuration(state.focusSeconds)} />
          <StatPill label="Sessions" value={String(state.sessionsCompleted)} />
          <StatPill label="Earned" value={`${state.earnedMinutes}m`} />
        </View>

        <Text style={styles.sectionTitle}>Blockers</Text>
        <ClayCard style={styles.groupCard}>
          <ClayToggleRow
            compact
            flat
            label="Instagram Reels"
            subtitle={rules.reelsTab ? 'Blocked' : 'Allowed'}
            active={rules.reelsTab}
            onToggle={() =>
              guardRuleDisable(
                'Instagram Reels',
                rules.reelsTab,
                strictLock,
                () => setRules((prev) => ({ ...prev, reelsTab: !prev.reelsTab })),
                disableStrictLock,
              )
            }
          />
          <View style={styles.groupDivider} />
          <ClayToggleRow
            compact
            flat
            label="YouTube Shorts"
            subtitle={rules.shorts ? 'Blocked' : 'Allowed'}
            active={rules.shorts}
            onToggle={() =>
              guardRuleDisable('YouTube Shorts', rules.shorts, strictLock, () => {
                setRules((prev) => ({ ...prev, shorts: !prev.shorts }));
              }, disableStrictLock)
            }
          />
          <View style={styles.groupDivider} />
          <ClayToggleRow
            compact
            flat
            label="DM-only mode"
            subtitle={rules.dmOnly ? 'DMs only' : 'Off'}
            active={rules.dmOnly}
            onToggle={() =>
              guardRuleDisable('DM-Only Mode', rules.dmOnly, strictLock, () => {
                setRules((prev) => ({ ...prev, dmOnly: !prev.dmOnly }));
              }, disableStrictLock)
            }
          />
        </ClayCard>

        <Text style={styles.sectionTitle}>Protection</Text>
        <ClayCard style={styles.groupCard}>
          <ClayToggleRow
            compact
            flat
            label="Strict lock"
            subtitle={strictLock ? 'On' : 'Off'}
            active={strictLock}
            onToggle={() => setStrictLock((v) => !v)}
          />
          <View style={styles.groupDivider} />
          <ClayToggleRow
            compact
            flat
            label="Lock session"
            subtitle={protection.lockSession ? 'On' : 'Off'}
            active={protection.lockSession}
            onToggle={() => setProtection((prev) => ({ ...prev, lockSession: !prev.lockSession }))}
          />
          <View style={styles.groupDivider} />
          <ClayToggleRow
            compact
            flat
            label="Block apps in focus"
            subtitle={focusAppShield ? 'On' : 'Off'}
            active={focusAppShield}
            onToggle={() =>
              guardRuleDisable(
                'Block Apps in Focus',
                focusAppShield,
                strictLock,
                () => setFocusAppShield((v) => !v),
                disableStrictLock,
              )
            }
          />
        </ClayCard>
        <PickerRow
          accessibilityLabel="Choose any apps or games to block"
          title="Choose any app or game"
          subtitle={
            customApps.length === 0
              ? 'Pick installed apps to block in focus or all day'
              : `${customApps.length} selected - focus only or all day`
          }
          onPress={() => router.push('/app-picker')}
        />
        <ClayToggleRow
          label="Prevent uninstall"
          subtitle={
            deviceAdminActive
              ? 'Android Device Admin is active'
              : protection.preventUninstall
                ? 'Approve Device Admin in the Android prompt'
                : 'Require Device Admin deactivation before uninstall'
          }
          active={protection.preventUninstall}
          onToggle={() => togglePreventUninstall(!protection.preventUninstall)}
        />

        <Text style={styles.sectionTitle}>Notification blocker</Text>
        {!notifAccess ? (
          <View style={styles.notifPermCard}>
            <Text style={styles.notifPermTitle}>Notification access needed</Text>
            <Text style={styles.notifPermSub}>
              Android requires Notification Access before FocusShield can block app notifications.
              Once you allow FocusShield in Settings, this section activates automatically.
            </Text>
            <ClayButton
              label="Enable notification access"
              onPress={openNotifAccessSettings}
            />
          </View>
        ) : null}
        <ClayToggleRow
          label="Block notifications"
          subtitle={
            !notifAccess
              ? 'Tap to open Android Notification Access settings'
              : notifBlockEnabled
                ? `On - silencing ${notifApps.length} chosen app${notifApps.length === 1 ? '' : 's'}`
                : 'Off - app notifications are allowed'
          }
          active={notifBlockEnabled && notifAccess}
          onToggle={() => {
            if (!notifAccess) {
              openNotifAccessSettings();
              return;
            }
            guardRuleDisable(
              'Block Notifications',
              notifBlockEnabled,
              strictLock,
              () => setNotifBlockEnabled((v) => !v),
              disableStrictLock,
            );
          }}
        />
        <View style={styles.quickNotifWrap}>
          <Text style={styles.quickNotifLabel}>Quick silence in focus sessions</Text>
          <View style={styles.quickChipRow}>
            {(
              [
                [FOCUS_APP_PACKAGES.whatsapp, 'WhatsApp'],
                [FOCUS_APP_PACKAGES.instagram, 'Instagram'],
                [FOCUS_APP_PACKAGES.youtube, 'YouTube'],
              ] as const
            ).map(([pkg, label]) => {
              const active = notifApps.some((a) => a.packageName === pkg && a.mode === 'focus');
              return (
                <Pressable
                  key={pkg}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => toggleQuickFocusNotif(pkg, label)}
                  style={[
                    styles.quickChip,
                    {
                      backgroundColor: active ? CLAY.indigo : CLAY.surface,
                      borderColor: active ? CLAY.indigo : CLAY.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.quickChipText,
                      { color: active ? '#FFFFFF' : CLAY.text },
                    ]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <PickerRow
          accessibilityLabel="Choose app notifications to block"
          title="Choose app notifications"
          subtitle={
            notifApps.length === 0
              ? 'Pick apps to silence in focus or all day'
              : `${notifApps.length} selected - ${notifApps.filter((a) => a.mode === 'focus').length} in focus, ${notifApps.filter((a) => a.mode === 'always').length} all day`
          }
          onPress={() => router.push('/notif-picker')}
        />

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CLAY.bg },
  container: { paddingHorizontal: 16, paddingBottom: 152 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '400',
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
  brand: {
    fontSize: 32,
    fontWeight: '600',
    color: CLAY.text,
    letterSpacing: -0.5,
    lineHeight: 38,
    fontFamily: FontFamily.display,
  },
  brandSub: {
    fontSize: 13,
    color: CLAY.textMuted,
    marginTop: 4,
    fontFamily: FontFamily.body,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: CLAY.surface,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusPillText: {
    color: CLAY.text,
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FontFamily.body,
  },
  banner: {
    backgroundColor: CLAY.surfacePressed,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: CLAY.border,
    gap: 8,
  },
  bannerTitle: {
    color: CLAY.text,
    fontWeight: '600',
    fontSize: 14,
    fontFamily: FontFamily.display,
  },
  bannerBody: {
    color: CLAY.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FontFamily.body,
  },
  heroCard: { marginBottom: 12, padding: 16, gap: 16 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '400',
    color: CLAY.textMuted,
    marginBottom: 4,
    fontFamily: FontFamily.body,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: CLAY.text,
    lineHeight: 30,
    fontFamily: FontFamily.display,
  },
  heroSub: {
    fontSize: 13,
    color: CLAY.textMuted,
    marginTop: 8,
    lineHeight: 18,
    fontFamily: FontFamily.body,
  },
  heroBadge: {
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeText: {
    color: CLAY.text,
    fontWeight: '500',
    fontSize: 16,
    fontFamily: FontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  receiptDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: CLAY.border,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  receiptLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '500',
    color: CLAY.text,
    fontFamily: FontFamily.body,
  },
  receiptDot: {
    fontSize: 12,
    color: CLAY.textMuted,
  },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  secondaryAction: {
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  secondaryActionText: {
    color: CLAY.text,
    fontWeight: '500',
    fontSize: 14,
    fontFamily: FontFamily.body,
  },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statPill: {
    flex: 1,
    backgroundColor: CLAY.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  statPillValue: {
    fontSize: 18,
    fontWeight: '500',
    color: CLAY.text,
    fontFamily: FontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  statPillLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: CLAY.textMuted,
    marginBottom: 8,
    marginTop: 8,
    fontFamily: FontFamily.body,
  },
  groupCard: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 12,
    gap: 0,
  },
  groupDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: CLAY.border,
    marginHorizontal: 4,
  },
  notifPermCard: {
    backgroundColor: CLAY.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
    gap: 8,
  },
  notifPermTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: CLAY.text,
    fontFamily: FontFamily.display,
  },
  notifPermSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
  quickNotifWrap: {
    marginTop: 12,
    marginBottom: 12,
  },
  quickNotifLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: CLAY.textMuted,
    marginBottom: 8,
    fontFamily: FontFamily.body,
  },
  quickChipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickChip: {
    flex: 1,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FontFamily.body,
  },
  pickAppsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CLAY.border,
  },
  pickAppsText: {
    flex: 1,
    gap: 4,
  },
  pickAppsIcon: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickAppsTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: CLAY.text,
    fontFamily: FontFamily.body,
  },
  pickAppsSub: {
    fontSize: 12,
    lineHeight: 16,
    color: CLAY.textMuted,
    fontFamily: FontFamily.body,
  },
});
