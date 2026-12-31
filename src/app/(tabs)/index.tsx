import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, AppState, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClayButton, ClayCard, ClayToggleRow } from '@/components/ClayUI';
import { CLAY } from '@/theme/clay';
import { BlockerEngine } from '@/modules/blocker-engine';
import { formatClock, formatDuration, useApp, useAppState } from '@/store/app-store';

export default function HomeScreen() {
  const { state, actions } = useApp();
  const [rules, setRules] = useAppState('rules');
  const [protection, setProtection] = useAppState('protection');
  const [strictLock, setStrictLock] = useAppState('strictLock');
  const [a11yEnabled, setA11yEnabled] = useState<boolean | null>(null);

  const refreshA11y = () => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) return;
    try {
      setA11yEnabled(BlockerEngine.isAccessibilityEnabled());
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

  const focusActive = !!state.active?.running;
  const streakLabel = state.streakDays > 0 ? `${state.streakDays}-day streak` : 'Start your streak';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>FocusShield</Text>
            <Text style={styles.brandSub}>{streakLabel} · {formatDuration(state.focusSeconds)} focused</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: focusActive ? CLAY.emerald : '#CBD5E1' }]}>
            <Text style={styles.statusPillText}>{focusActive ? 'ACTIVE' : 'PAUSED'}</Text>
          </View>
        </View>

        {a11yOff ? (
          <Pressable onPress={askForAccessibility} style={styles.banner}>
            <Text style={styles.bannerTitle}>Accessibility service is off</Text>
            <Text style={styles.bannerBody}>Tap to enable FocusShield so blocking works on Android.</Text>
          </Pressable>
        ) : null}

        <ClayCard style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>FOCUS ENGINE</Text>
          <Text style={styles.heroTitle}>
            {state.active ? (state.active.running ? 'Distractions Blocked' : 'Session Paused') : 'Shield Ready'}
          </Text>
          <Text style={styles.heroSub}>
            {state.active
              ? `${state.active.mode} · ${formatClock(state.active.secondsLeft)} ${state.active.timerMode === 'Stopwatch' ? 'elapsed' : 'left'}`
              : 'Start a focus session and your blocking rules will protect you.'}
          </Text>
          <View style={{ marginTop: 18, gap: 10 }}>
            <ClayButton
              label={state.active ? 'Open Focus Timer' : 'Start Focus Session'}
              color={state.active ? CLAY.emerald : CLAY.indigo}
              onPress={() => router.push('/focus-timer')}
            />
            {!state.active ? (
              <ClayButton
                label="Quick 25 min session"
                color={CLAY.emeraldDark}
                onPress={() => {
                  actions.startSession('Deep Study', 'Countdown');
                  router.push('/focus-timer');
                }}
              />
            ) : null}
          </View>
        </ClayCard>

        <Text style={styles.sectionTitle}>Short-Form Blockers</Text>
        <ClayToggleRow
          label="Instagram Reels"
          subtitle="Redirect back out of Reels feed"
          active={rules.reelsTab}
          onToggle={() => setRules((prev) => ({ ...prev, reelsTab: !prev.reelsTab }))}
        />
        <ClayToggleRow
          label="YouTube Shorts"
          subtitle="Block Shorts tab & player"
          active={rules.shorts}
          onToggle={() => setRules((prev) => ({ ...prev, shorts: !prev.shorts }))}
        />
        <ClayToggleRow
          label="DM-Only Mode"
          subtitle="Allow messaging, block explore feeds"
          active={rules.dmOnly}
          accentColor={CLAY.indigo}
          onToggle={() => setRules((prev) => ({ ...prev, dmOnly: !prev.dmOnly }))}
        />
        <ClayToggleRow
          label="Block Explore"
          subtitle="Keep Instagram explore/feed distractions away"
          active={rules.exploreFeed}
          accentColor={CLAY.indigo}
          onToggle={() => setRules((prev) => ({ ...prev, exploreFeed: !prev.exploreFeed }))}
        />

        <Text style={styles.sectionTitle}>Protection</Text>
        <ClayToggleRow
          label="Strict Lock"
          subtitle="Prevent disabling rules mid-session"
          active={strictLock}
          accentColor={CLAY.coral}
          onToggle={() => setStrictLock((v) => !v)}
        />
        <ClayToggleRow
          label="Lock Session"
          subtitle="Keep an active focus session from being casually ended"
          active={protection.lockSession}
          accentColor={CLAY.coral}
          onToggle={() => setProtection((prev) => ({ ...prev, lockSession: !prev.lockSession }))}
        />

        <Text style={styles.sectionTitle}>Insights</Text>
        <ClayCard style={{ marginBottom: 12 }}>
          <Text style={styles.heroEyebrow}>TODAY</Text>
          <Text style={styles.statValue}>{formatDuration(state.focusSeconds)}</Text>
          <Text style={styles.heroSub}>Total focused time · {state.sessionsCompleted} sessions completed</Text>
          <View style={{ marginTop: 14 }}>
            <ClayButton label="View Urge Heatmap" color={CLAY.indigo} onPress={() => router.push('/heatmap')} />
          </View>
        </ClayCard>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CLAY.bg },
  container: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  brand: { fontSize: 28, fontWeight: '900', color: CLAY.text, letterSpacing: -0.6 },
  brandSub: { fontSize: 12, color: CLAY.textMuted, marginTop: 4, fontWeight: '600' },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255,255,255,0.45)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.16)',
  },
  statusPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  banner: {
    backgroundColor: '#FEE2E2',
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomWidth: 4,
    borderRightWidth: 2,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#FFFFFF',
    borderBottomColor: '#FCA5A5',
    borderRightColor: '#FECACA',
  },
  bannerTitle: { color: '#991B1B', fontWeight: '800', fontSize: 14 },
  bannerBody: { color: '#B91C1C', marginTop: 4, fontSize: 12, lineHeight: 17 },
  heroCard: { marginBottom: 24 },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: CLAY.textMuted,
    marginBottom: 6,
  },
  heroTitle: { fontSize: 26, fontWeight: '900', color: CLAY.text, letterSpacing: -0.5 },
  heroSub: { fontSize: 14, color: CLAY.textMuted, marginTop: 6, lineHeight: 20 },
  statValue: { fontSize: 30, fontWeight: '900', color: CLAY.text, letterSpacing: -0.5 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: CLAY.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

