import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SearchExpand } from '@/components/ui/search-expand';
import { LiquidPill } from '@/components/ui/liquid-glass';

import { ClayButton, ClayCard } from '@/components/ClayUI';
import { BlockerEngine, type InstalledAppInfo } from '@/modules/blocker-engine';
import { useAppState, type CustomAppMode } from '@/store/app-store';
import { CLAY } from '@/theme/clay';
import { guardRuleDisable } from '@/utils/strict-lock';
import { useNotificationAccess } from '@/utils/use-notification-access';

type FilterKey = 'all' | 'games' | 'selected';

const iconMemCache = new Map<string, string>();

function getCachedIcon(pkg: string): string {
  const cached = iconMemCache.get(pkg);
  if (cached) return cached;
  const icon = BlockerEngine.getAppIcon(pkg);
  if (icon) iconMemCache.set(pkg, icon);
  return icon;
}

function AppIcon({ pkg, label }: { pkg: string; label: string }) {
  const uri = getCachedIcon(pkg);

  if (!uri) {
    return (
      <View style={styles.iconFallback}>
        <Text style={styles.iconFallbackText}>
          {(label.trim().charAt(0) || '?').toUpperCase()}
        </Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={styles.icon} resizeMode="contain" />;
}

export default function NotifPickerScreen() {
  const [notifApps, setNotifApps] = useAppState('notifApps');
  const [notifBlockEnabled, setNotifBlockEnabled] = useAppState('notifBlockEnabled');
  const [strictLock, setStrictLock] = useAppState('strictLock');
  const { granted: accessGranted, openSettings } = useNotificationAccess();
  const [apps, setApps] = useState<InstalledAppInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');

  useEffect(() => {
    const timer = setTimeout(() => {
      setApps(BlockerEngine.getInstalledApps());
      setLoading(false);
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  const modeMap = useMemo(() => {
    const map = new Map<string, CustomAppMode>();
    for (const item of notifApps) {
      if (item.packageName !== 'com.sadadffwe.regain') {
        map.set(item.packageName, item.mode);
      }
    }
    return map;
  }, [notifApps]);

  const counts = useMemo(() => {
    let focusCount = 0;
    let alwaysCount = 0;
    for (const item of notifApps) {
      if (item.mode === 'always') alwaysCount += 1;
      else if (item.mode === 'focus') focusCount += 1;
    }
    return { focusCount, alwaysCount };
  }, [notifApps]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((item) => {
      if (filter === 'games' && !item.isGame) return false;
      if (filter === 'selected' && !modeMap.has(item.packageName)) return false;
      if (q && !item.label.toLowerCase().includes(q) && !item.packageName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [apps, search, filter, modeMap]);

  const setMode = (item: InstalledAppInfo, nextMode: CustomAppMode | 'off') => {
    const current = modeMap.get(item.packageName) ?? 'off';
    if (nextMode === current) return;

    const applyChange = () => {
      setNotifApps((prev) => {
        const cleaned = prev.filter(
          (a) => a.packageName !== item.packageName && a.packageName !== 'com.sadadffwe.regain',
        );
        if (nextMode === 'off') return cleaned;
        return [...cleaned, { packageName: item.packageName, label: item.label, mode: nextMode }];
      });
    };

    if (nextMode === 'off' && current !== 'off') {
      guardRuleDisable(
        `${item.label} notification block`,
        true,
        strictLock,
        applyChange,
        () => setStrictLock(false),
      );
      return;
    }
    applyChange();
  };

  const toggleMaster = () => {
    if (!accessGranted && !notifBlockEnabled) {
      openSettings();
      return;
    }
    guardRuleDisable(
      'Notification Blocker',
      notifBlockEnabled,
      strictLock,
      () => setNotifBlockEnabled((v) => !v),
      () => setStrictLock(false),
    );
  };

  const renderItem = ({ item }: { item: InstalledAppInfo }) => {
    const mode = modeMap.get(item.packageName) ?? 'off';
    return (
      <View style={styles.cardWrap}>
        <View style={styles.appRow}>
          <AppIcon pkg={item.packageName} label={item.label} />
          <View style={styles.appTextCol}>
            <View style={styles.appTitleLine}>
              <Text style={styles.appLabel} numberOfLines={1}>
                {item.label}
              </Text>
              {item.isGame ? (
                <View style={styles.gamePill}>
                  <Text style={styles.gamePillText}>Game</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.appPkg} numberOfLines={1}>
              {mode === 'focus'
                ? 'Notifications silenced in focus sessions'
                : mode === 'always'
                  ? 'Notifications silenced all day (24/7)'
                  : 'Notifications allowed'}
            </Text>
          </View>
        </View>
        <View style={styles.modeRow}>
          {(
            [
              ['off', 'Off', CLAY.textMuted],
              ['focus', 'In Focus', CLAY.indigo],
              ['always', 'Always', CLAY.coral],
            ] as const
          ).map(([key, label, color]) => {
            const active = mode === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`${item.label} notifications: ${label}`}
                accessibilityState={{ selected: active }}
                onPress={() => setMode(item, key)}
                style={[
                  styles.modeChip,
                  {
                    backgroundColor: active ? color : CLAY.bg,
                    borderColor: active ? color : CLAY.almondDeep,
                  },
                ]}>
                <Text style={[styles.modeChipText, { color: active ? '#FFFFFF' : CLAY.textMuted }]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.backdrop}>
      <Stack.Screen options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Pressable style={styles.backdropDismiss} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Dismiss" />
      <SafeAreaView style={styles.sheet} edges={['bottom']}>
        <View style={styles.handleWrap}>
          <View style={styles.handle} />
        </View>

      <View style={styles.header}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text style={styles.title}>Block App Notifications</Text>
            <LiquidPill tone="accent">
              <Text style={{ fontSize: 11, fontWeight: '800', color: CLAY.berry }}>
                {counts.focusCount + counts.alwaysCount}
              </Text>
            </LiquidPill>
          </View>
          <Text style={styles.subtitle}>
            Pick apps whose notifications should disappear - in focus or all day.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close notification picker"
          onPress={() => router.back()}
          style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
      </View>

      <ClayCard style={styles.legendCard}>
        {!accessGranted ? (
          <View style={{ gap: 10, marginBottom: 8 }}>
            <Text style={styles.permWarnTitle}>Notification Access permission is OFF</Text>
            <Text style={styles.permWarnText}>
              Android requires Notification Access before FocusShield can cancel notifications. Turn
              it ON for FocusShield in Android settings — this screen updates automatically.
            </Text>
            <ClayButton
              label="Enable Notification Access"
              color={CLAY.indigo}
              onPress={openSettings}
            />
          </View>
        ) : (
          <Text style={[styles.legendNote, { color: CLAY.emeraldDark, marginBottom: 4 }]}>
            Notification Access granted — shield connected
          </Text>
        )}

        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: CLAY.indigo }]} />
          <Text style={styles.legendText}>
            <Text style={styles.legendBold}>In Focus:</Text> notifications cancelled while a focus
            session runs (existing ones cleared on start too).
          </Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: CLAY.coral }]} />
          <Text style={styles.legendText}>
            <Text style={styles.legendBold}>Always:</Text> notifications cancelled 24/7, including
            ones already in the shade.
          </Text>
        </View>
        <Text style={styles.legendNote}>
          {counts.focusCount} in focus · {counts.alwaysCount} always · Master switch:{' '}
          {notifBlockEnabled ? 'ON' : 'OFF'}
          {strictLock ? '  ·  Strict Lock ON' : ''}
        </Text>
        <Pressable accessibilityRole="button" onPress={toggleMaster} style={styles.masterBtn}>
          <Text style={styles.masterBtnText}>
            {notifBlockEnabled ? 'Turn Master Switch Off' : 'Turn Master Switch On'}
          </Text>
        </Pressable>
      </ClayCard>

      <Animated.View entering={FadeInDown.duration(220).springify()} style={{ marginBottom: 10 }}>
        <SearchExpand
          value={search}
          onChangeText={setSearch}
          placeholder="Search apps to silence..."
          defaultExpanded
          style={{ width: '100%' }}
        />
      </Animated.View>
      <View style={styles.filterRow}>
        {(
          [
            ['all', `All (${apps.length})`],
            ['games', `Games (${apps.filter((a) => a.isGame).length})`],
            ['selected', `Selected (${notifApps.length})`],
          ] as const
        ).map(([key, label]) => {
          const active = filter === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              onPress={() => setFilter(key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? CLAY.indigo : CLAY.surface,
                  borderColor: active ? CLAY.indigo : CLAY.almondDeep,
                },
              ]}>
              <Text style={[styles.filterChipText, { color: active ? '#FFFFFF' : CLAY.text }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {!BlockerEngine.isAvailable ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Native blocker module is required. Run npx expo run:android.
          </Text>
        </View>
      ) : loading ? (
        <View style={styles.emptyBox}>
          <ActivityIndicator size="large" color={CLAY.indigo} />
          <Text style={[styles.emptyText, { marginTop: 12 }]}>Loading installed apps...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredApps}
          keyExtractor={(item) => item.packageName}
          renderItem={renderItem}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={8}
          removeClippedSubviews
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                {apps.length === 0
                  ? 'No other launchable apps were found on this device.'
                  : 'No apps match your search or filter.'}
              </Text>
            </View>
          }
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.safetyNote}>
          Active calls, alarms, music/ongoing playback and FocusShield&apos;s own notifications are never
          cancelled.
        </Text>
        <ClayButton label="Done" color={CLAY.indigo} onPress={() => router.back()} />
      </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 28, 25, 0.22)',
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    minHeight: 44,
    flexGrow: 0,
  },
  sheet: {
    flex: 1,
    marginTop: 52,
    backgroundColor: CLAY.bg,
    paddingHorizontal: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: '#DDE3D6',
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 2,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#C3C8BD',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: CLAY.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: CLAY.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: CLAY.surface,
    borderWidth: 1.5,
    borderColor: CLAY.almondDeep,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  closeBtnText: {
    fontSize: 18,
    color: CLAY.text,
    fontWeight: '700',
  },
  legendCard: {
    padding: 14,
    marginBottom: 12,
    gap: 6,
  },
  permWarnTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: CLAY.coral,
  },
  permWarnText: {
    fontSize: 12,
    color: CLAY.text,
    lineHeight: 17,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  legendText: {
    flex: 1,
    fontSize: 12,
    color: CLAY.text,
    lineHeight: 17,
  },
  legendBold: {
    fontWeight: '800',
  },
  legendNote: {
    fontSize: 11,
    fontWeight: '700',
    color: CLAY.indigo,
    marginTop: 4,
  },
  masterBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: CLAY.almond,
  },
  masterBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: CLAY.text,
  },
  searchInput: {
    backgroundColor: CLAY.surface,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: CLAY.almondDeep,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    color: CLAY.text,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 12,
    gap: 10,
  },
  cardWrap: {
    backgroundColor: CLAY.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#C3C8BD',
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: CLAY.bg,
  },
  iconFallback: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: CLAY.almond,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFallbackText: {
    fontSize: 18,
    fontWeight: '800',
    color: CLAY.text,
  },
  appTextCol: {
    flex: 1,
  },
  appTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: CLAY.text,
    flexShrink: 1,
  },
  gamePill: {
    backgroundColor: CLAY.almond,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  gamePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: CLAY.text,
  },
  appPkg: {
    fontSize: 12,
    color: CLAY.textMuted,
    marginTop: 2,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  modeChipText: {
    fontSize: 13,
    fontWeight: '800',
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 14,
    color: CLAY.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 10,
    gap: 8,
  },
  safetyNote: {
    fontSize: 11,
    color: CLAY.textMuted,
    textAlign: 'center',
    lineHeight: 15,
  },
});

