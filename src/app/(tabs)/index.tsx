import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClayButton, ClayCard, ClayToggleRow } from '@/components/ClayUI';
import { SlideAction } from '@/components/ui/slide-action';
import { LiquidPill } from '@/components/ui/liquid-glass';
import { Icon } from '@/components/ui/icon';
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
      <Text style={styles.statPillValue}>{value}</Text>
      <Text style={styles.statPillLabel}>{label}</Text>
    </View>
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

  const projection = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const v = e.velocity?.y ?? 0;
      const next = Math.max(-14, Math.min(14, -v * 0.05));
      projection.value = withSpring(next, { damping: 18, stiffness: 180, mass: 0.6 });
    },
    onEndDrag: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
    onMomentumEnd: () => {
      projection.value = withSpring(0, { damping: 20, stiffness: 160, mass: 0.7 });
    },
  });
  const momentumStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: projection.value }],
  }));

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
    ? 'NO ENGINE'
    : a11yOff
      ? 'A11Y OFF'
      : focusActive
        ? 'ACTIVE'
        : shieldsOn
          ? 'SHIELD ON'
          : 'READY';
  const statusColor =
    engineMissing || a11yOff ? CLAY.coral : focusActive || shieldsOn ? CLAY.emerald : '#7D4E62';
  const streakLabel = state.streakDays > 0 ? `${state.streakDays} day streak` : 'No streak yet';

  return (
    <View style={styles.safe}>
      <View style={[styles.heroBleed, { height: insets.top + 220 }]} />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 10 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <Animated.View style={momentumStyle}>
        <View style={styles.header}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.eyebrow}>FOCUSSHIELD</Text>
            <Text style={styles.brand}>YOUR FOCUS,{'\n'}PROTECTED.</Text>
            <Text style={styles.brandSub}>{streakLabel}</Text>
          </View>
          <View style={styles.headerRight}>
            <LiquidPill tone={engineMissing || a11yOff ? 'danger' : focusActive || shieldsOn ? 'accent' : 'neutral'}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusPillText, { color: statusColor }]}>{statusLabel}</Text>
            </LiquidPill>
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
              <Text style={styles.heroEyebrow}>{state.active ? 'CURRENT SESSION' : 'FOCUS ENGINE'}</Text>
              <Text style={styles.heroTitle}>
                {state.active ? state.active.mode : 'Start a focus session'}
              </Text>
              <Text style={styles.heroSub}>
                {state.active
                  ? `${formatClock(state.active.secondsLeft)} ${state.active.timerMode === 'Stopwatch' ? 'elapsed' : 'remaining'} · ${state.active.running ? 'running' : 'paused'}`
                  : `${state.timerSettings.mode === 'Stopwatch' ? 'Stopwatch' : state.timerSettings.mode === 'Pomodoro' ? `${state.timerSettings.pomodoro.focusMin}/${state.timerSettings.pomodoro.shortBreakMin} Pomodoro` : `${state.timerSettings.countdownMin}m Countdown`} · set timer & blocks first`}
              </Text>
            </View>
            <View style={[styles.heroBadge, { backgroundColor: state.active ? CLAY.indigo : CLAY.apricot }]}>
              <Text style={[styles.heroBadgeText, { color: state.active ? '#FFFFFF' : CLAY.plum }]}>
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
                  label="Open Timer"
                  color={CLAY.indigo}
                  onPress={() => router.push('/focus-timer')}
                />
              ) : (
                <SlideAction
                  label="Slide to start focus"
                  color={CLAY.emerald}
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

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Blockers</Text>
          <LiquidPill tone={shieldsOn ? 'accent' : 'neutral'} style={styles.sectionPill}>
            <Text style={[styles.sectionPillText, { color: shieldsOn ? CLAY.emeraldDark : CLAY.textMuted }]}>
              {[rules.reelsTab, rules.shorts, rules.dmOnly].filter(Boolean).length} active
            </Text>
          </LiquidPill>
        </View>
        <ClayCard style={styles.featureCard}>
          <View style={styles.featureCardTop}>
            <View style={[styles.featureIcon, { backgroundColor: '#EFE3BF' }]}>
              <Icon name="shield" size={20} color={CLAY.emeraldDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureCardTitle}>Distraction blockers</Text>
              <Text style={styles.featureCardSub}>Stop the feeds that pull you in</Text>
            </View>
          </View>
          <View style={styles.featureRows}>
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
              label="DM-Only Mode"
              subtitle={rules.dmOnly ? 'DMs only' : 'Off'}
              active={rules.dmOnly}
              accentColor={CLAY.indigo}
              onToggle={() =>
                guardRuleDisable('DM-Only Mode', rules.dmOnly, strictLock, () => {
                  setRules((prev) => ({ ...prev, dmOnly: !prev.dmOnly }));
                }, disableStrictLock)
              }
            />
          </View>
        </ClayCard>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Protection</Text>
          <LiquidPill tone={strictLock || protection.lockSession || protection.preventUninstall ? 'danger' : 'neutral'} style={styles.sectionPill}>
            <Text style={[styles.sectionPillText, { color: (strictLock || protection.lockSession || protection.preventUninstall) ? '#8B3A2E' : CLAY.textMuted }]}>
              {[strictLock, protection.lockSession, protection.preventUninstall, focusAppShield].filter(Boolean).length} on
            </Text>
          </LiquidPill>
        </View>
        <ClayCard style={styles.featureCard}>
          <View style={styles.featureCardTop}>
            <View style={[styles.featureIcon, { backgroundColor: '#F1E1C9' }]}>
              <Icon name="shieldLock" size={20} color={CLAY.coral} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureCardTitle}>Strict protection</Text>
              <Text style={styles.featureCardSub}>Keep your focus rules hard to bypass</Text>
            </View>
          </View>
          <View style={styles.featureRows}>
            <ClayToggleRow
              compact
              flat
              label="Strict Lock"
              subtitle={strictLock ? 'On' : 'Off'}
              active={strictLock}
              accentColor={CLAY.coral}
              onToggle={() => setStrictLock((v) => !v)}
            />
            <View style={styles.groupDivider} />
            <ClayToggleRow
              compact
              flat
              label="Lock Session"
              subtitle={protection.lockSession ? 'On' : 'Off'}
              active={protection.lockSession}
              accentColor={CLAY.coral}
              onToggle={() => setProtection((prev) => ({ ...prev, lockSession: !prev.lockSession }))}
            />
            <View style={styles.groupDivider} />
            <ClayToggleRow
              compact
              flat
              label="Block Apps in Focus"
              subtitle={focusAppShield ? 'On' : 'Off'}
              active={focusAppShield}
              accentColor={CLAY.emerald}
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
            <View style={styles.groupDivider} />
            <ClayToggleRow
              compact
              flat
              label="Prevent Uninstall"
              subtitle={deviceAdminActive ? 'Device Admin active' : protection.preventUninstall ? 'Approval needed' : 'Off'}
              active={protection.preventUninstall}
              accentColor={CLAY.coral}
              onToggle={() => togglePreventUninstall(!protection.preventUninstall)}
            />
          </View>
        </ClayCard>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose any apps or games to block"
          onPress={() => router.push('/app-picker')}
          style={({ pressed }) => [
            styles.pickAppsRow,
            { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.pickAppsTitle}>Choose Any App or Game</Text>
            <Text style={styles.pickAppsSub}>
              {customApps.length === 0
                ? 'Pick installed apps & games to block in focus or 24/7'
                : `${customApps.length} custom app(s) selected - focus-only or all day`}
            </Text>
          </View>
          <View style={styles.pickAppsChevronPill}>
            <Text style={styles.pickAppsChevron}>Choose</Text>
            <Icon name="chevronRight" size={16} color={CLAY.indigo} />
          </View>
        </Pressable>

        <Text style={styles.sectionTitle}>Notification Blocker</Text>
        {!notifAccess ? (
          <View style={styles.notifPermCard}>
            <Text style={styles.notifPermTitle}>Notification Access permission needed</Text>
            <Text style={styles.notifPermSub}>
              Android requires Notification Access before FocusShield can block app notifications.
              Once you allow FocusShield in Settings, this section activates automatically.
            </Text>
            <ClayButton
              label="Enable Notification Access"
              color={CLAY.indigo}
              onPress={openNotifAccessSettings}
            />
          </View>
        ) : null}
        <ClayToggleRow
          label="Block Notifications"
          subtitle={
            !notifAccess
              ? 'Permission needed - tap to open Android Notification Access settings'
              : notifBlockEnabled
                ? `On - cancelling notifications for ${notifApps.length} chosen app(s)`
                : 'Off - app notifications are not blocked'
          }
          active={notifBlockEnabled && notifAccess}
          accentColor={CLAY.indigo}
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
          <Text style={styles.quickNotifLabel}>Quick silence in focus sessions:</Text>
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
                      borderColor: active ? CLAY.indigo : CLAY.almondDeep,
                    },
                  ]}>
                  <Text style={[styles.quickChipText, { color: active ? '#FFFFFF' : CLAY.text }]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose app notifications to block"
          onPress={() => router.push('/notif-picker')}
          style={({ pressed }) => [
            styles.pickAppsRow,
            { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
          ]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.pickAppsTitle}>Choose App Notifications</Text>
            <Text style={styles.pickAppsSub}>
              {notifApps.length === 0
                ? 'Pick any app to silence In Focus or Always (24/7)'
                : `${notifApps.length} app(s): ${notifApps.filter((a) => a.mode === 'focus').length} in focus, ${notifApps.filter((a) => a.mode === 'always').length} all day`}
            </Text>
          </View>
          <View style={styles.pickAppsChevronPill}>
            <Text style={styles.pickAppsChevron}>Choose</Text>
            <Icon name="chevronRight" size={16} color={CLAY.indigo} />
          </View>
        </Pressable>

        <View style={{ height: 28 }} />
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  notifPermCard: {
    backgroundColor: CLAY.surface,
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: CLAY.almondDeep,
    gap: 8,
  },
  notifPermTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: CLAY.coral,
  },
  notifPermSub: {
    fontSize: 12,
    color: CLAY.textMuted,
    lineHeight: 17,
    marginBottom: 4,
  },
  quickNotifWrap: {
    marginBottom: 12,
  },
  quickNotifLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: CLAY.textMuted,
    marginBottom: 8,
    marginLeft: 4,
  },
  quickChipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '800',
  },
  pickAppsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CLAY.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C3C8BD',
  },
  pickAppsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: CLAY.indigo,
  },
  pickAppsSub: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginTop: 2,
  },
  pickAppsChevron: {
    fontSize: 14,
    fontWeight: '800',
    color: CLAY.indigo,
  },
  safe: { flex: 1, backgroundColor: CLAY.bg },
  heroBleed: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: CLAY.blush,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  container: { padding: 20, paddingBottom: 180 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 6,
  },
  headerRight: { paddingTop: 4 },
  searchRow: { marginBottom: 14, alignItems: 'flex-end' },
  searchExpand: { alignSelf: 'stretch' },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: CLAY.textMuted, marginBottom: 6, fontFamily: FontFamily.body },
  brand: { fontSize: 36, fontWeight: '800', color: '#6B4A2F', letterSpacing: 0.2, lineHeight: 40, fontFamily: FontFamily.display },
  brandSub: { fontSize: 13, color: CLAY.textMuted, marginTop: 8, fontWeight: '500', fontFamily: FontFamily.body },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', letterSpacing: 0.8, fontFamily: FontFamily.body },
  banner: {
    backgroundColor: '#FFDAD6',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F2B8B5',
  },
  bannerTitle: { color: CLAY.plum, fontWeight: '800', fontSize: 14, fontFamily: FontFamily.display },
  bannerBody: { color: CLAY.text, marginTop: 4, fontSize: 12, lineHeight: 17, fontFamily: FontFamily.body },
  heroCard: { marginBottom: 16, padding: 22 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: CLAY.textMuted, marginBottom: 6, fontFamily: FontFamily.body },
  heroTitle: { fontSize: 30, fontWeight: '800', color: CLAY.text, letterSpacing: -0.6, lineHeight: 34, fontFamily: FontFamily.display },
  heroSub: { fontSize: 14, color: CLAY.textMuted, marginTop: 8, lineHeight: 20, fontFamily: FontFamily.body },
  heroBadge: {
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily: FontFamily.display },
  receiptDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#C3C8BD',
    marginTop: 18,
    marginBottom: 10,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  receiptLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: CLAY.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '700',
    color: CLAY.text,
  },
  receiptDot: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginHorizontal: 2,
  },
  heroActions: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  secondaryAction: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: CLAY.surfacePressed,
    borderWidth: 1,
    borderColor: '#C3C8BD',
  },
  secondaryActionText: { color: CLAY.text, fontWeight: '800', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statPill: {
    flex: 1,
    backgroundColor: CLAY.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C3C8BD',
  },
  statPillValue: { fontSize: 18, fontWeight: '800', color: CLAY.text, letterSpacing: -0.3, fontFamily: FontFamily.display },
  statPillLabel: { fontSize: 11, fontWeight: '600', color: CLAY.textMuted, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: FontFamily.body },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 8,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: CLAY.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 2,
    marginBottom: 10,
    marginTop: 8,
    fontFamily: FontFamily.display,
  },
  sectionPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    minHeight: 28,
  },
  sectionPillText: {
    fontSize: 11,
    fontWeight: '800',
    fontFamily: FontFamily.body,
  },
  featureCard: {
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  featureCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: CLAY.text,
    fontFamily: FontFamily.display,
  },
  featureCardSub: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginTop: 2,
    fontFamily: FontFamily.body,
  },
  featureRows: {
    gap: 0,
  },
  groupCard: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
    gap: 0,
  },
  pickAppsChevronPill: {
    backgroundColor: '#F3E6C8',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  groupDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#D8DDD2',
    marginLeft: 4,
    marginRight: 4,
  },
});
