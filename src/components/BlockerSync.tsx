import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { BlockerEngine } from '@/modules/blocker-engine';
import { useApp } from '@/store/app-store';

/**
 * Invisible bridge between the React Native state tree and the native
 * BlockingEngine:
 *  1. mirrors every shield rule into the Kotlin service's SharedPreferences
 *     (so blocking keeps working while the UI is closed), and
 *  2. watches for a pending interception from the service and routes the
 *     user straight to /interception.
 *
 * Mount once, inside <AppProvider>, in the root layout.
 */
export function BlockerSync() {
  const { state } = useApp();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  /* 1. Push every UI rule change to Android SharedPreferences */
  useEffect(() => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) return;
    BlockerEngine.syncRules({
      focusActive: Boolean(state.active?.running),
      strictLock: state.strictLock,
      // The granular rule and the per-platform master switch must both be on
      blockReels: state.rules.reelsTab && state.platforms.igReels,
      blockShorts: state.rules.shorts && state.platforms.ytShorts,
      dmOnly: state.rules.dmOnly,
      snapSpotlight: state.platforms.snapSpotlight,
      fbReels: state.platforms.fbReels,
      preventUninstall: state.protection.preventUninstall,
      keywords: state.keywords,
      domains: state.domains,
    });
  }, [
    state.active?.running,
    state.strictLock,
    state.rules,
    state.platforms,
    state.protection.preventUninstall,
    state.keywords,
    state.domains,
  ]);

  /* 2. Open /interception whenever Kotlin intercepts a blocked app */
  useEffect(() => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) return;

    const check = () => {
      try {
        const reason = BlockerEngine.consumePendingInterception();
        if (reason && pathnameRef.current !== '/interception') {
          router.push({ pathname: '/interception', params: { reason } });
        }
      } catch (e) {
        console.warn('[FocusShield] interception check failed', e);
      }
    };

    check();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') check();
    });
    // Poll as a fallback: SINGLE_TOP resume or same-foreground interceptions
    // may not trigger an AppState change.
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') check();
    }, 2000);
    return () => {
      sub.remove();
      clearInterval(interval);
    };
  }, []);

  return null;
}
