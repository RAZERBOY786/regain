import { useCallback, useMemo, useState } from 'react';
import {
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
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { BlockerEngine } from '@/modules/blocker-engine';
import { useAccent, useAppState, type RuleKey } from '@/store/app-store';

const AppLimits = [
  { name: 'Instagram', icon: 'camera' as const },
  { name: 'YouTube', icon: 'shorts' as const },
  { name: 'Snapchat', icon: 'chat' as const },
  { name: 'Facebook', icon: 'chatBubble' as const },
];

export default function RulesScreen() {
  const [strictLock, setStrictLock] = useAppState('strictLock');
  const [rules, setRules] = useAppState('rules');
  const [protection, setProtection] = useAppState('protection');
  const [platforms, setPlatforms] = useAppState('platforms');
  const [ytStudyMode, setYtStudyMode] = useAppState('ytStudyMode');
  const [browserStudyMode, setBrowserStudyMode] = useAppState('browserStudyMode');
  const [blockedCategories, setBlockedCategories] = useAppState('blockedCategories');
  const [studyChannels, setStudyChannels] = useAppState('studyChannels');
  const [channelInput, setChannelInput] = useState('');
  const [domains, setDomains] = useAppState('domains');
  const [domainInput, setDomainInput] = useState('');
  const [limits, setLimits] = useAppState('limits');
  const [keywords, setKeywords] = useAppState('keywords');
  const [keywordInput, setKeywordInput] = useState('');
  const [rewardMinutes, setRewardMinutes] = useAppState('rewardMinutes');
  const [batteryLight, setBatteryLight] = useAppState('batteryLight');
  const [offlineFirst, setOfflineFirst] = useAppState('offlineFirst');

  const setRule = (key: RuleKey) =>
    setRules((prev) => ({ ...prev, [key]: !prev[key] }));
  const setProtectionKey = (key: keyof typeof protection) => {
    const enablingUninstallGuard =
      key === 'preventUninstall' && !protection.preventUninstall;
    setProtection((prev) => ({ ...prev, [key]: !prev[key] }));
    // Ask Android for device-admin rights the first time uninstall protection is armed
    if (enablingUninstallGuard) BlockerEngine.requestDeviceAdmin();
  };
  const setPlatformKey = (key: keyof typeof platforms) =>
    setPlatforms((prev) => ({ ...prev, [key]: !prev[key] }));

  const addKeyword = () => {
    const clean = keywordInput.trim().toLowerCase();
    if (clean && !keywords.includes(clean)) {
      setKeywords((prev) => [...prev, clean]);
    }
    setKeywordInput('');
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

  const addChannel = () => {
    const clean = channelInput.trim();
    if (clean && !studyChannels.includes(clean)) {
      setStudyChannels((prev) => [...prev, clean]);
    }
    setChannelInput('');
  };

  const instagramProtected =
    rules.reelsTab || rules.exploreFeed || rules.dmOnly || rules.reelLinks;
  const youtubeProtected = rules.shorts || rules.homeFeed || ytStudyMode;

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
                style={[styles.appIconBox, { backgroundColor: Palette.primaryContainer }]}>
                <Icon name="camera" size={20} color={Palette.onPrimaryContainer} />
              </View>
              <View style={styles.appNames}>
                <ThemedText variant="titleLg">Instagram</ThemedText>
                <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                  4 granular shields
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
              onValueChange={() => setRule('reelsTab')}
            />
            <RuleRow
              label="Block Explore & Feed"
              value={rules.exploreFeed}
              onValueChange={() => setRule('exploreFeed')}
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
                onValueChange={() => setRule('dmOnly')}
                tone="mint"
                accessibilityLabel="Allow DMs Only"
              />
            </View>
            <RuleRow
              label="Block Reel Links in Chats"
              value={rules.reelLinks}
              onValueChange={() => setRule('reelLinks')}
            />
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
                  Study channels allowed
                </ThemedText>
              </View>
            </View>
            <View
              style={[
                styles.protectedPill,
                {
                  backgroundColor: youtubeProtected
                    ? Palette.secondaryContainer
                    : Palette.surfaceHigh,
                },
              ]}>
              <ThemedText
                variant="labelSm"
                color={
                  youtubeProtected
                    ? Palette.onSecondaryContainer
                    : Palette.onSurfaceVariant
                }>
                {youtubeProtected ? 'Protected' : 'Off'}
              </ThemedText>
            </View>
          </View>
          <View style={styles.ruleRows}>
            <RuleRow
              label="Block Shorts"
              value={rules.shorts}
              onValueChange={() => setRule('shorts')}
            />
            <RuleRow
              label="Block Home Feed"
              value={rules.homeFeed}
              onValueChange={() => setRule('homeFeed')}
            />
            <View style={styles.ruleRow}>
              <ThemedText variant="bodyMd">Whitelist Study Channels</ThemedText>
              <Pill
                tone={studyChannels.length > 0 ? 'mint' : 'default'}
                icon="school"
                style={styles.channelPill}>
                {studyChannels.length} Channels
              </Pill>
            </View>
            <View style={styles.searchBox}>
              <Icon name="school" size={20} color={Palette.onSurfaceVariant} style={styles.searchIcon} />
              <TextInput
                value={channelInput}
                onChangeText={setChannelInput}
                onSubmitEditing={addChannel}
                returnKeyType="done"
                placeholder="Add study channel..."
                placeholderTextColor={Palette.onSurfaceVariant}
                accessibilityLabel="Add study channel"
                style={styles.searchInput}
              />
            </View>
            {studyChannels.length > 0 ? (
              <View style={styles.chipContainer}>
                {studyChannels.map((channel) => (
                  <View key={channel} style={styles.chip}>
                    <ThemedText variant="labelMd">{channel}</ThemedText>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${channel}`}
                      hitSlop={6}
                      onPress={() =>
                        setStudyChannels((prev) => prev.filter((c) => c !== channel))
                      }
                      style={styles.chipRemove}>
                      <Icon name="close" size={16} color={Palette.onSurfaceVariant} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </Card>
      </View>

      {/* Strict Protection (Regain feature) */}
      <View style={styles.section}>
        <SectionHeading
          title="Strict Protection"
          subtitle="Locks sessions so you cannot quit early"
          right={
            <Pill
              tone={Object.values(protection).some(Boolean) ? 'crimson' : 'default'}
              icon="shieldLock">
              {Object.values(protection).filter(Boolean).length} active
            </Pill>
          }
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="lock"
            iconColor={Palette.error}
            label="Cannot quit early"
            subtitle="Session stays locked until the timer ends"
            value={protection.lockSession}
            onValueChange={() => setProtectionKey('lockSession')}
            tone="error"
          />
          <SettingRow
            icon="home"
            iconColor={Palette.primary}
            label="Hide home screen"
            subtitle="Keep distractions off the launcher during deep focus"
            value={protection.hideHome}
            onValueChange={() => setProtectionKey('hideHome')}
          />
          <SettingRow
            icon="shieldLock"
            iconColor={Palette.error}
            label="Prevent uninstall"
            subtitle="Blocks removing Regain while a session is active"
            value={protection.preventUninstall}
            onValueChange={() => setProtectionKey('preventUninstall')}
            tone="error"
          />
          <SettingRow
            icon="filter"
            iconColor={Palette.primary}
            label="Block split-screen"
            value={protection.blockSplitScreen}
            onValueChange={() => setProtectionKey('blockSplitScreen')}
          />
          <SettingRow
            icon="block"
            iconColor={Palette.primary}
            label="Block floating windows"
            value={protection.blockFloatingWindows}
            onValueChange={() => setProtectionKey('blockFloatingWindows')}
          />
        </Card>
      </View>

      {/* Reels & Shorts Blocker across platforms */}
      <View style={styles.section}>
        <SectionHeading
          title="Reels & Shorts Blocker"
          subtitle="Rest of each app stays usable"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="movieOff"
            label="Instagram Reels"
            value={platforms.igReels}
            onValueChange={() => setPlatformKey('igReels')}
          />
          <SettingRow
            icon="shorts"
            label="YouTube Shorts"
            value={platforms.ytShorts}
            onValueChange={() => setPlatformKey('ytShorts')}
          />
          <SettingRow
            icon="bolt"
            label="Snapchat Spotlight"
            value={platforms.snapSpotlight}
            onValueChange={() => setPlatformKey('snapSpotlight')}
          />
          <SettingRow
            icon="movieOff"
            label="Facebook Reels"
            value={platforms.fbReels}
            onValueChange={() => setPlatformKey('fbReels')}
          />
        </Card>
      </View>

      {/* YouTube Study Mode */}
      <View style={styles.section}>
        <SectionHeading title="YouTube Study Mode" subtitle="Whitelisted channels only" />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="school"
            iconColor={Palette.secondary}
            label="Study channels only"
            subtitle="Blocks all other videos, recommendations & Shorts"
            value={ytStudyMode}
            onValueChange={setYtStudyMode}
            tone="mint"
          />
          {studyChannels.length > 0 ? (
            <View style={styles.chipContainer}>
              {studyChannels.map((channel) => (
                <Pill key={channel} tone="mint" icon="check">
                  {channel}
                </Pill>
              ))}
            </View>
          ) : (
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              No study channels added yet. Add one under App Granularity above.
            </ThemedText>
          )}
        </Card>
      </View>

      {/* Browser Study Mode & Website Blocker */}
      <View style={styles.section}>
        <SectionHeading
          title="Browser Study Mode"
          subtitle="Allowlist-only or block distracting sites"
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="search"
            iconColor={Palette.secondary}
            label="Allowlist-only mode"
            subtitle="Only educational sites load while active"
            value={browserStudyMode}
            onValueChange={setBrowserStudyMode}
            tone="mint"
          />
          <View style={styles.chipContainer}>
            {blockedCategories.map((category) => (
              <Pill
                key={category}
                tone="crimson"
                icon="close"
                style={styles.tappableChip}>
                {category}
              </Pill>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setBlockedCategories((prev) =>
                  prev.includes('Social') ? prev : [...prev, 'Social'],
                )
              }
              style={styles.addCategory}>
              <ThemedText variant="labelMd" color={Palette.onSurfaceVariant}>
                + Social
              </ThemedText>
            </Pressable>
          </View>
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

      {/* Daily App Limits */}
      <View style={styles.section}>
        <SectionHeading
          title="Daily App Limits"
          subtitle="Budgets lock once Strict Mode is enabled"
          right={<Pill icon="timer">Strict</Pill>}
        />
        <Card style={styles.innerCard}>
          {AppLimits.map((app) => (
            <View key={app.name} style={styles.limitRow}>
              <View style={styles.limitIdentity}>
                <Icon name={app.icon} size={18} color={Palette.primary} />
                <ThemedText variant="bodyMd">{app.name}</ThemedText>
              </View>
              <View style={styles.stepper}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease ${app.name} limit`}
                  onPress={() =>
                    setLimits((prev) => ({
                      ...prev,
                      [app.name]: Math.max(0, prev[app.name] - 5),
                    }))
                  }
                  style={styles.stepperButton}>
                  <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
                    −
                  </ThemedText>
                </Pressable>
                <ThemedText variant="monoMd" color={Palette.secondary}>
                  {limits[app.name] === 0 ? 'Off' : `${limits[app.name]}m`}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Increase ${app.name} limit`}
                  onPress={() =>
                    setLimits((prev) => ({
                      ...prev,
                      [app.name]: Math.min(180, prev[app.name] + 5),
                    }))
                  }
                  style={styles.stepperButton}>
                  <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
                    +
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ))}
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

      {/* Battery-Light & Offline-First */}
      <View style={styles.section}>
        <SectionHeading
          title="Battery-Light Shield"
          subtitle="Offline-first rules with tight package filtering"
          right={<Pill tone="mint" icon="bolt">Low drain</Pill>}
        />
        <Card style={styles.innerCard}>
          <SettingRow
            icon="filter"
            iconColor={Palette.secondary}
            label="Package-filtered Accessibility"
            subtitle="Only watches target packages, not every screen"
            value={batteryLight}
            onValueChange={setBatteryLight}
            tone="mint"
          />
          <SettingRow
            icon="shieldLock"
            iconColor={Palette.secondary}
            label="Offline-first rule engine"
            subtitle="No constant background network polling"
            value={offlineFirst}
            onValueChange={setOfflineFirst}
            tone="mint"
          />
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
    backgroundColor: 'rgba(5, 150, 105, 0.10)',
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
