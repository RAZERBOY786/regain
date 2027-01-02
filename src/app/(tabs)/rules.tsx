import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  PanResponder,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Card,
  Pill,
  Screen,
  SectionHeading,
  SettingRow,
  ThemedText,
  Toggle,
} from '@/components/ui/primitives';
import { FOCUS_APP_LABELS, type FocusAppKey } from '@/constants/focus-apps';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { BlockerEngine } from '@/modules/blocker-engine';
import { useAccent, useAppState, type RuleKey } from '@/store/app-store';
import { guardRuleDisable } from '@/utils/strict-lock';
import { useNotificationAccess } from '@/utils/use-notification-access';
import type { IconName } from '@/components/ui/icon';

const FOCUS_APP_ICONS: Record<FocusAppKey, IconName> = {
  instagram: 'camera',
  youtube: 'shorts',
  snapchat: 'bolt',
  facebook: 'groups',
  messenger: 'chat',
  whatsapp: 'chat',
  chrome: 'search',
  tiktok: 'shorts',
};

export default function RulesScreen() {
  const [strictLock, setStrictLock] = useAppState('strictLock');
  const [rules, setRules] = useAppState('rules');
  const [protection, setProtection] = useAppState('protection');
  const [focusAppShield, setFocusAppShield] = useAppState('focusAppShield');
  const [focusApps, setFocusApps] = useAppState('focusApps');
  const [customApps] = useAppState('customApps');
  const [notifBlockEnabled, setNotifBlockEnabled] = useAppState('notifBlockEnabled');
  const [notifApps] = useAppState('notifApps');
  const { granted: notifAccess, openSettings: openNotifAccessSettings } = useNotificationAccess();
  const [platforms, setPlatforms] = useAppState('platforms');
  const [domains, setDomains] = useAppState('domains');
  const [domainInput, setDomainInput] = useState('');
  const [keywords, setKeywords] = useAppState('keywords');
  const [keywordInput, setKeywordInput] = useState('');
  const [ytStudyMode, setYtStudyMode] = useAppState('ytStudyMode');
  const [studyChannels, setStudyChannels] = useAppState('studyChannels');
  const [studyInput, setStudyInput] = useState('');
  const [rewardMinutes, setRewardMinutes] = useAppState('rewardMinutes');

  const disableStrictLock = () => setStrictLock(false);
  const setRule = (key: RuleKey, label: string) =>
    guardRuleDisable(
      label,
      rules[key],
      strictLock,
      () => setRules((prev) => ({ ...prev, [key]: !prev[key] })),
      disableStrictLock,
    );
  const setProtectionKey = (key: keyof typeof protection) => {
    if (key === 'preventUninstall') {
      const next = !protection.preventUninstall;
      if (next) {
        if (!BlockerEngine.isAvailable) {
          Alert.alert(
            'Rebuild needed',
            'Prevent uninstall uses Android Device Admin, which needs the native build. Run "npx expo run:android" and open FocusShield (not Expo Go).',
          );
          return;
        }
        setProtection((prev) => ({ ...prev, preventUninstall: true }));
        BlockerEngine.requestDeviceAdmin();
      } else {
        BlockerEngine.removeDeviceAdmin();
        setProtection((prev) => ({ ...prev, preventUninstall: false }));
      }
      return;
    }
    setProtection((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const setPlatformKey = (key: 'snapSpotlight' | 'fbReels', label: string) =>
    guardRuleDisable(
      label,
      platforms[key],
      strictLock,
      () => setPlatforms((prev) => ({ ...prev, [key]: !prev[key] })),
      disableStrictLock,
    );

  const addKeyword = () => {
    const clean = keywordInput.trim().toLowerCase();
    if (clean && !keywords.includes(clean)) {
      setKeywords((prev) => [...prev, clean]);
    }
    setKeywordInput('');
  };

  const addStudyKeyword = () => {
    const clean = studyInput.trim().toLowerCase();
    if (clean && !studyChannels.includes(clean)) {
      setStudyChannels((prev) => [...prev, clean]);
    }
    setStudyInput('');
  };

  const addDomain = () => {
    const clean = domainInput
      .trim()
      .toLowerCase()
      .replace(/^[a-z]+:\/\//, '')
      .replace(/^www\./, '')
      .split(/[/?#:]/)[0];
    if (clean && !domains.includes(clean)) {
      setDomains((prev) => [...prev, clean]);
    }
    setDomainInput('');
  };

  const instagramProtected =
    rules.reelsTab || rules.dmOnly;
  const youtubeProtected = rules.shorts;

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Shield Controls
          </ThemedText>
          <ThemedText variant="headlineMd">Blocking Rules</ThemedText>
        </View>
        <View
          style={[
            styles.strictPill,
            {
              backgroundColor: strictLock ? Palette.errorContainer : Glass.card,
              borderColor: strictLock ? Palette.error : Palette.outlineVariant,
            },
          ]}>
          <Icon
            name="lock"
            size={16}
            color={strictLock ? Palette.onErrorContainer : Palette.onSurfaceVariant}
          />
          <ThemedText
            variant="labelSm"
            color={strictLock ? Palette.onErrorContainer : Palette.onSurfaceVariant}>
            Strict Mode Lock
          </ThemedText>
          <Toggle
            value={strictLock}
            onValueChange={setStrictLock}
            tone="error"
            small
            accessibilityLabel="Strict Mode Lock"
          />
        </View>
      </View>

      {/* Section 1: App Granularity (q reference) */}
      <View style={styles.section}>
        <ThemedText variant="titleLg">App Granularity</ThemedText>

        <Card style={styles.appCard}>
          <View style={styles.appHeader}>
            <View style={styles.appIdentity}>
              <View
                style={[styles.appIconBox, { backgroundColor: Palette.secondaryContainer }]}>
                <Icon name="camera" size={20} color={Palette.onPrimaryContainer} />
              </View>
              <View style={styles.appNames}>
                <ThemedText variant="titleLg">Instagram</ThemedText>
                <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                  Reels and DM-only
                </ThemedText>
              </View>
            </View>
            <View
              style={[
                styles.protectedPill,
                {
                  backgroundColor: instagramProtected
                    ? Palette.secondaryContainer
                    : Palette.surfaceHigh,
                },
              ]}>
              <ThemedText
                variant="labelSm"
                color={
                  instagramProtected
                    ? Palette.onSecondaryContainer
                    : Palette.onSurfaceVariant
                }>
                {instagramProtected ? 'Protected' : 'Off'}
              </ThemedText>
            </View>
          </View>
          <View style={styles.ruleRows}>
            <RuleRow
              label="Block Reels Tab"
              value={rules.reelsTab}
              onValueChange={() => setRule('reelsTab', 'Instagram Reels')}
            />
            <View style={styles.highlightRow}>
              <View style={styles.highlightLabel}>
                <Icon name="chat" size={18} color={Palette.onSecondaryContainer} />
                <ThemedText variant="labelLg" color={Palette.onSecondaryContainer}>
                  Allow DMs Only
                </ThemedText>
              </View>
              <Toggle
                value={rules.dmOnly}
                onValueChange={() => setRule('dmOnly', 'DM-Only Mode')}
                tone="mint"
                accessibilityLabel="Allow DMs Only"
              />
            </View>
          </View>
        </Card>

        <Card style={styles.appCard}>
          <View style={styles.appHeader}>
            <View style={styles.appIdentity}>
              <View
                style={[styles.appIconBox, { backgroundColor: Palette.errorContainer }]}>
                <Icon name="shorts" size={20} color={Palette.onErrorContainer} />
              </View>
              <View style={styles.appNames}>
                <ThemedText variant="titleLg">YouTube</ThemedText>
                <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                  {ytStudyMode ? 'Study mode: only study content allowed' : 'Shorts blocker'}
                </ThemedText>
              </View>
            </View>
            <View
              style={[
                styles.protectedPill,
                {
                  backgroundColor: youtubeProtected || ytStudyMode
                    ? Palette.secondaryContainer
                    : Palette.surfaceHigh,
                },
              ]}>
              <ThemedText
                variant="labelSm"
                color={
                  youtubeProtected || ytStudyMode
                    ? Palette.onSecondaryContainer
                    : Palette.onSurfaceVariant
                }>
                {youtubeProtected || ytStudyMode ? 'Protected' : 'Off'}
              </ThemedText>
            </View>
          </View>
          <View style={styles.ruleRows}>
            <RuleRow
              label="Block Shorts"
              value={rules.shorts}
              onValueChange={() => setRule('shorts', 'YouTube Shorts')}
            />
            <RuleRow
              label="Study Mode (videos + shorts)"
              value={ytStudyMode}
              onValueChange={() =>
                guardRuleDisable(
                  'YouTube Study Mode',
                  ytStudyMode,
                  strictLock,
                  () => setYtStudyMode((v) => !v),
                  disableStrictLock,
                )
              }
            />
          </View>
          {ytStudyMode ? (
            <View style={styles.studyBox}>
              <ThemedText variant="labelMd">Allowed study keywords / channels</ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                Blocks songs, gameplay, entertainment and other non-study YouTube videos/shorts. Only content matching these study keywords is allowed.
              </ThemedText>
              <View style={styles.searchBox}>
                <Icon name="search" size={20} color={Palette.onSurfaceVariant} style={styles.searchIcon} />
                <TextInput
                  value={studyInput}
                  onChangeText={setStudyInput}
                  onSubmitEditing={addStudyKeyword}
                  returnKeyType="done"
                  placeholder="Add study keyword (e.g. physics, math, lecture)..."
                  placeholderTextColor={Palette.onSurfaceVariant}
                  style={styles.searchInput}
                />
              </View>
              <View style={styles.chipContainer}>
                {studyChannels.map((word) => (
                  <View key={word} style={styles.chip}>
                    <ThemedText variant="labelMd">{word}</ThemedText>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${word}`}
                      hitSlop={6}
                      onPress={() => setStudyChannels((prev) => prev.filter((k) => k !== word))}
                      style={styles.chipRemove}>
                      <Icon name="close" size={16} color={Palette.onSurfaceVariant} />
                    </Pressable>
                  </View>
                ))}
              </View>
              {studyChannels.length === 0 ? (
                <ThemedText variant="bodySm" color={Palette.error}>
                  No study keywords added yet. Study Mode will block all YouTube videos/shorts until you add at least one.
                </ThemedText>
              ) : null}
            </View>
          ) : null}
        </Card>
      </View>

      {/* Strict Protection (Regain feature) */}
      <View style={styles.section}>
        <SectionHeading
          title="Strict Protection"
          subtitle="Locks sessions so you cannot quit early"
          right={
            <Pill
              tone={(protection.lockSession || protection.preventUninstall) ? 'crimson' : 'default'}
              icon="shieldLock">
              {[protection.lockSession, protection.preventUninstall].filter(Boolean).length} active
            </Pill>
          }
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="lock"
            iconColor={Palette.error}
            label="Cannot quit early"
            subtitle="Back button, pause and early finish stay locked until the timer ends"
            value={protection.lockSession}
            onValueChange={() => setProtectionKey('lockSession')}
            tone="error"
          />
          <SettingRow
            icon="shieldLock"
            iconColor={Palette.error}
            label="Prevent uninstall"
            subtitle="Android asks you to deactivate this before uninstalling"
            value={protection.preventUninstall}
            onValueChange={() => setProtectionKey('preventUninstall')}
            tone="error"
          />
        </Card>
      </View>

      {/* Notification Blocker */}
      <View style={styles.section}>
        <SectionHeading
          title="Notification Blocker"
          subtitle="Silence notifications from chosen apps — during focus sessions or all day"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="bellOff"
            label="Block App Notifications"
            subtitle={
              !notifAccess
                ? 'Notification Access permission required'
                : notifBlockEnabled
                  ? 'On — cancelling notifications for chosen apps'
                  : 'Off — app notifications are allowed'
            }
            value={notifBlockEnabled && notifAccess}
            onValueChange={() => {
              if (!notifAccess) {
                openNotifAccessSettings();
                return;
              }
              guardRuleDisable(
                'Block App Notifications',
                notifBlockEnabled,
                strictLock,
                () => setNotifBlockEnabled((v) => !v),
                disableStrictLock,
              );
            }}
          />
          {!notifAccess ? (
            <Pressable
              accessibilityRole="button"
              onPress={openNotifAccessSettings}
              style={styles.customPickerRow}>
              <ThemedText variant="bodyMd" color={Palette.primary}>
                Enable Notification Access in Android Settings
              </ThemedText>
              <Icon name="chevronRight" size={20} color={Palette.primary} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/notif-picker')}
            style={styles.customPickerRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <ThemedText variant="bodyMd" color={Palette.primary}>
                Choose app notifications ({notifApps.length})
              </ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                In Focus or Always (24/7). Active calls, alarms & music stay allowed.
              </ThemedText>
            </View>
            <Icon name="chevronRight" size={20} color={Palette.primary} />
          </Pressable>
        </Card>
      </View>

      {/* Focus Mode Whole-App Blocker */}
      <View style={styles.section}>
        <SectionHeading
          title="Focus Mode App Blocker"
          subtitle="While a focus session is running, selected apps bounce straight back to your timer"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="shieldLock"
            iconColor={Palette.primary}
            label="Block apps during focus"
            subtitle={
              focusAppShield
                ? `${Object.values(focusApps).filter(Boolean).length} app(s) selected - opening one kicks back to the timer`
                : 'Off - only Reels, Shorts and content rules are blocked'
            }
            value={focusAppShield}
            onValueChange={() =>
              guardRuleDisable(
                'Block Apps in Focus',
                focusAppShield,
                strictLock,
                () => setFocusAppShield((v) => !v),
                disableStrictLock,
              )
            }
            tone="mint"
          />
          {(Object.keys(FOCUS_APP_LABELS) as FocusAppKey[]).map((key) => (
            <SettingRow
              key={key}
              icon={FOCUS_APP_ICONS[key]}
              label={FOCUS_APP_LABELS[key]}
              subtitle={focusApps[key] ? 'Blocked for the whole focus session' : 'Allowed during focus sessions'}
              value={Boolean(focusApps[key])}
              onValueChange={() =>
                guardRuleDisable(
                  `${FOCUS_APP_LABELS[key]} Focus Block`,
                  Boolean(focusApps[key]),
                  strictLock,
                  () => setFocusApps((prev) => ({ ...prev, [key]: !prev[key] })),
                  disableStrictLock,
                )
              }
            />
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/app-picker')}
            style={styles.customPickerRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <ThemedText variant="bodyMd" color={Palette.primary}>
                + Choose any app or game ({customApps.length})
              </ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                Pick from all installed apps &amp; games — block In Focus or Always (24/7)
              </ThemedText>
            </View>
            <Icon name="chevronRight" size={20} color={Palette.primary} />
          </Pressable>
        </Card>
      </View>

      {/* Short-Form Blocker across other platforms */}
      <View style={styles.section}>
        <SectionHeading
          title="Other Short-Form Apps"
          subtitle="Snapchat and Facebook — Instagram & YouTube switches are above"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="bolt"
            label="Snapchat Spotlight"
            value={platforms.snapSpotlight}
            onValueChange={() => setPlatformKey('snapSpotlight', 'Snapchat Spotlight')}
          />
          <SettingRow
            icon="movieOff"
            label="Facebook Reels"
            value={platforms.fbReels}
            onValueChange={() => setPlatformKey('fbReels', 'Facebook Reels')}
          />
        </Card>
      </View>

      {/* Browser Study Mode & Website Blocker */}
      <View style={styles.section}>
        <SectionHeading
          title="Website Blocker"
          subtitle="Blocks these sites in Chrome"
        />
        <Card style={styles.innerCard}>
          <View style={styles.searchBox}>
            <Icon name="search" size={20} color={Palette.onSurfaceVariant} style={styles.searchIcon} />
            <TextInput
              value={domainInput}
              onChangeText={setDomainInput}
              onSubmitEditing={addDomain}
              returnKeyType="done"
              placeholder="Block website domain..."
              placeholderTextColor={Palette.onSurfaceVariant}
              style={styles.searchInput}
            />
          </View>
          <View style={styles.chipContainer}>
            {domains.map((domain) => (
              <View key={domain} style={styles.chip}>
                <ThemedText variant="labelMd">{domain}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${domain}`}
                  hitSlop={6}
                  onPress={() => setDomains((prev) => prev.filter((d) => d !== domain))}
                  style={styles.chipRemove}>
                  <Icon name="close" size={16} color={Palette.onSurfaceVariant} />
                </Pressable>
              </View>
            ))}
          </View>
        </Card>
      </View>

      {/* Section 2: Keyword & Topic Blocker (q reference + gap fix) */}
      <View style={styles.section}>
        <ThemedText variant="titleLg">Keyword &amp; Topic Blocker</ThemedText>
        <Card style={styles.innerCard}>
          <View style={styles.searchBox}>
            <Icon name="search" size={20} color={Palette.onSurfaceVariant} style={styles.searchIcon} />
            <TextInput
              value={keywordInput}
              onChangeText={setKeywordInput}
              onSubmitEditing={addKeyword}
              returnKeyType="done"
              placeholder="Add keyword to block across YT & Browser..."
              placeholderTextColor={Palette.onSurfaceVariant}
              accessibilityLabel="Add keyword to block across YT and Browser"
              style={styles.searchInput}
            />
          </View>
          <View style={styles.chipContainer}>
            {keywords.map((word) => (
              <View key={word} style={styles.chip}>
                <ThemedText variant="labelMd">{word}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${word}`}
                  hitSlop={6}
                  onPress={() => setKeywords((prev) => prev.filter((k) => k !== word))}
                  style={styles.chipRemove}>
                  <Icon name="close" size={16} color={Palette.onSurfaceVariant} />
                </Pressable>
              </View>
            ))}
          </View>
        </Card>
      </View>

      {/* Section 3: Screen Time Currency (q reference) */}
      <View style={styles.section}>
        <ThemedText variant="titleLg">Screen Time Currency</ThemedText>
        <Card style={styles.innerCard}>
          <View style={styles.currencyHeader}>
            <ThemedText variant="labelLg">
              45 min Focus = {rewardMinutes} min Reward Scroll
            </ThemedText>
            <Icon name="earned" size={20} color={Palette.secondary} />
          </View>
          <CurrencySlider value={rewardMinutes} onChange={setRewardMinutes} />
          <View style={styles.previewBar}>
            <View style={[styles.previewFocus, { flex: 45 }]} />
            <View style={[styles.previewReward, { flex: rewardMinutes }]} />
          </View>
          <View style={styles.previewLabels}>
            <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
              Focus Block (45m)
            </ThemedText>
            <ThemedText variant="labelSm" color={Palette.secondary}>
              {rewardMinutes}m Reward
            </ThemedText>
          </View>
        </Card>
      </View>

    </Screen>
  );
}

function RuleRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: () => void;
}) {
  return (
    <View style={styles.ruleRow}>
      <ThemedText variant="bodyMd">{label}</ThemedText>
      <Toggle
        value={value}
        onValueChange={onValueChange}
        tone="violet"
        accessibilityLabel={label}
      />
    </View>
  );
}

function CurrencySlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const [trackWidth, setTrackWidth] = useState(1);
  const accent = useAccent();
  const ratio = (value - 5) / 15;

  const updateFromLocalX = useCallback(
    (localX: number) => {
      const pct = Math.max(0, Math.min(1, localX / trackWidth));
      onChange(Math.round(5 + pct * 15));
    },
    [onChange, trackWidth],
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => updateFromLocalX(evt.nativeEvent.locationX),
        onPanResponderMove: (evt) => updateFromLocalX(evt.nativeEvent.locationX),
      }),
    [updateFromLocalX],
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width || 1);
  };

  return (
    <View
      {...pan.panHandlers}
      onLayout={handleLayout}
      accessibilityRole="adjustable"
      accessibilityLabel="Reward scroll minutes per 45 minutes of focus"
      accessibilityValue={{ min: 5, max: 20, now: value }}
      style={styles.sliderTrack}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            width: `${ratio * 100}%`,
            backgroundColor: accent.primary,
            borderRadius: Radius.full,
          },
        ]}
      />
      <View style={[styles.sliderThumb, { left: `${ratio * 100}%`, backgroundColor: accent.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  customPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Space.sm,
    paddingTop: Space.md,
    borderTopWidth: 1,
    borderTopColor: '#E7C3C5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  headerTitles: {
    gap: Space.xs,
  },
  strictPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  section: {
    gap: Space.md,
  },
  appCard: {
    gap: Space.md,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
    paddingBottom: Space.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.outlineVariant,
  },
  appIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
  },
  appIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appNames: {
    gap: Space.xs,
  },
  protectedPill: {
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
  },
  ruleRows: {
    gap: Space.md,
  },
  studyBox: {
    gap: Space.sm,
    marginTop: Space.sm,
    paddingTop: Space.md,
    borderTopWidth: 1,
    borderTopColor: Palette.outlineVariant,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.lg,
    minHeight: 24,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    backgroundColor: Glass.mintHighlight,
    borderWidth: 1,
    borderColor: Palette.secondary,
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
  },
  highlightLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  channelPill: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
  },
  innerCard: {
    gap: Space.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    height: 44,
  },
  searchIcon: {
    marginRight: Space.sm,
  },
  searchInput: {
    flex: 1,
    color: Palette.onSurface,
    fontFamily: 'InstrumentSans',
    fontSize: 12,
    lineHeight: 16,
    paddingVertical: 0,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  tappableChip: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
  },
  addCategory: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.outlineVariant,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingLeft: Space.md,
    paddingRight: Space.sm,
    paddingVertical: Space.xs,
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.full,
  },
  chipRemove: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  limitIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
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
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    backgroundColor: Palette.primaryContainer,
  },
  currencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  sliderTrack: {
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Palette.surfaceHighest,
    justifyContent: 'center',
    marginVertical: Space.sm,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    borderWidth: 2,
    borderColor: Palette.onPrimary,
    marginLeft: -10,
  },
  previewBar: {
    height: 10,
    flexDirection: 'row',
    borderRadius: Radius.full,
    backgroundColor: Palette.surfaceHighest,
    overflow: 'hidden',
  },
  previewFocus: {
    backgroundColor: Palette.primary,
    height: '100%',
  },
  previewReward: {
    backgroundColor: Palette.secondary,
    height: '100%',
  },
  previewLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
