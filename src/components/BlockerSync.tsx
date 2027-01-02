import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { selectedFocusPackages } from '@/constants/focus-apps';
import { BlockerEngine } from '@/modules/blocker-engine';
import { useApp } from '@/store/app-store';

/**
 * Invisible bridge between the React Native state tree and the native
 * BlockingEngine:
 *  1. mirrors every shield rule into the Kotlin service's SharedPreferences
 *     (so blocking keeps working while the UI is closed), and
 *  2. watches for a pending interception from the service and routes the
 *     user straight back to the running timer (for focus-session app blocks)
 *     or to /interception (for content rule blocks).
 *
 * Mount once, inside <AppProvider>, in the root layout.
 */
export function BlockerSync() {
  const { state } = useApp();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const activeRunningRef = useRef(Boolean(state.active?.running));

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    activeRunningRef.current = Boolean(state.active?.running);
  }, [state.active?.running]);

  /* 1. Push every UI rule change to Android SharedPreferences */
  useEffect(() => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) return;
    BlockerEngine.syncRules({
      focusActive: Boolean(state.active?.running),
      strictLock: state.strictLock,
      // Single source of truth for each switch so Home and Rules never disagree
      blockReels: state.rules.reelsTab,
      blockShorts: state.rules.shorts,
      dmOnly: state.rules.dmOnly,
      snapSpotlight: state.platforms.snapSpotlight,
      fbReels: state.platforms.fbReels,
      preventUninstall: state.protection.preventUninstall,
      keywords: state.keywords,
      domains: state.domains,
      focusAppShield: state.focusAppShield,
      focusBlockedPackages: Array.from(
        new Set([
          ...selectedFocusPackages(state.focusApps),
          ...state.customApps.filter((a) => a.mode === 'focus').map((a) => a.packageName),
        ]),
      ).filter((p) => p && p !== 'com.sadadffwe.regain'),
      alwaysBlockedPackages: Array.from(
        new Set(state.customApps.filter((a) => a.mode === 'always').map((a) => a.packageName)),
      ).filter((p) => p && p !== 'com.sadadffwe.regain'),
      customAppLabels: state.customApps
        .map((a) => `${a.packageName}|${a.label.replace(/[|\n\r]/g, ' ')}`)
        .join('\n'),
      notifBlockEnabled: state.notifBlockEnabled,
      notifFocusPackages: Array.from(
        new Set(state.notifApps.filter((a) => a.mode === 'focus').map((a) => a.packageName)),
      ).filter((p) => p && p !== 'com.sadadffwe.regain'),
      notifAlwaysPackages: Array.from(
        new Set(state.notifApps.filter((a) => a.mode === 'always').map((a) => a.packageName)),
      ).filter((p) => p && p !== 'com.sadadffwe.regain'),
      ytStudyMode: state.ytStudyMode,
      studyKeywords: state.studyChannels,
    });
  }, [
    state.active?.running,
    state.strictLock,
    state.rules,
    state.platforms.snapSpotlight,
    state.platforms.fbReels,
    state.protection.preventUninstall,
    state.keywords,
    state.domains,
    state.focusAppShield,
    state.focusApps,
    state.customApps,
    state.notifBlockEnabled,
    state.notifApps,
    state.ytStudyMode,
    state.studyChannels,
  ]);

  /* 2. Open Focus Timer / /interception whenever Kotlin intercepts a blocked app */
  useEffect(() => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) return;

    const check = () => {
      try {
        const raw = BlockerEngine.consumePendingInterception();
        if (!raw) return;
        const isFocusAppBlock = raw.startsWith('FOCUS_APP:');
        const reason = isFocusAppBlock ? raw.slice('FOCUS_APP:'.length) : raw;

        if (isFocusAppBlock && activeRunningRef.current) {
          // Keep the focus session screen open — return straight to the timer
          if (pathnameRef.current !== '/focus-timer') {
            pathnameRef.current = '/focus-timer';
            router.replace('/focus-timer');
          }
        } else if (pathnameRef.current !== '/interception') {
          pathnameRef.current = '/interception';
          // Defer slightly so FocusShield is resumed and any residual Back action
          // from the blocked app has already been delivered before we push.
          setTimeout(() => {
            if (AppState.currentState === 'active') {
              router.push({ pathname: '/interception', params: { reason } });
            }
          }, 250);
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
    }, 800);
    return () => {
      sub.remove();
      clearInterval(interval);
    };
  }, []);

  return null;
}
