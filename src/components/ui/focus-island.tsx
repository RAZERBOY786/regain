import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLAY } from '@/theme/clay';
import { formatClock, useApp } from '@/store/app-store';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/primitives';
import { LiquidGlass } from '@/components/ui/liquid-glass';

/**
 * Global floating "island" that morphs between idle/start and active-session states.
 * Rendered once at root so it appears on all pages.
 */
export function FocusIsland() {
  const { state } = useApp();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const active = state.active;

  const isTab =
    pathname === '/' ||
    pathname === '/index' ||
    pathname === '/rules' ||
    pathname === '/insights' ||
    pathname === '/profile';
  const bottom = isTab ? Math.max(insets.bottom, 10) + 84 : Math.max(insets.bottom, 16);

  if (
    pathname === '/focus-timer' ||
    pathname === '/app-picker' ||
    pathname === '/notif-picker' ||
    pathname === '/rules' ||
    pathname === '/insights' ||
    pathname === '/profile'
  ) {
    return null;
  }

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <View style={styles.morph}>
        <LiquidGlass style={styles.glass} pill={false}>
          {active ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open active focus session"
              onPress={() => router.push('/focus-timer')}
              style={styles.row}>
              <View style={styles.liveDot} />
              <ThemedText variant="labelMd" color={CLAY.text} style={{ flex: 1 }} numberOfLines={1}>
                {active.mode} · {formatClock(active.secondsLeft)}
              </ThemedText>
              <View style={styles.liveAction}>
                <ThemedText variant="labelSm" color={CLAY.onPrimary}>Open</ThemedText>
              </View>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start focus session"
              onPress={() => router.push('/focus-timer')}
              style={styles.row}>
              <View style={styles.iconBox}>
                <Icon name="shield" size={18} color={CLAY.onPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText variant="labelMd" color={CLAY.text}>Start Focus</ThemedText>
                <ThemedText variant="labelSm" color={CLAY.textMuted}>Tap to set timer & blocks</ThemedText>
              </View>
              <Icon name="chevronRight" size={18} color={CLAY.textMuted} />
            </Pressable>
          )}
        </LiquidGlass>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 90,
  },
  morph: { width: '100%', borderRadius: 22, overflow: 'hidden' },
  glass: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    backgroundColor: 'rgba(255,255,255,0.88)',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 8,
    overflow: 'hidden',
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: CLAY.emerald },
  liveAction: { backgroundColor: CLAY.indigo, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: CLAY.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
