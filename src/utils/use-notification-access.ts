import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { BlockerEngine } from '@/modules/blocker-engine';

/**
 * Live Notification Access permission state from Android Secure Settings.
 * Refreshes on mount, whenever the app returns to foreground, and on a gentle
 * interval so returning from Settings flips to true automatically.
 */
export function useNotificationAccess() {
  const [granted, setGranted] = useState(false);

  const refresh = useCallback(() => {
    if (Platform.OS !== 'android' || !BlockerEngine.isAvailable) {
      setGranted(false);
      return;
    }
    try {
      setGranted(BlockerEngine.isNotificationAccessEnabled());
    } catch {
      setGranted(false);
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(refresh, 0);
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') refresh();
    }, 2000);
    return () => {
      clearTimeout(initial);
      sub.remove();
      clearInterval(interval);
    };
  }, [refresh]);

  const openSettings = useCallback(() => {
    BlockerEngine.openNotificationAccessSettings();
  }, []);

  return { granted, refresh, openSettings };
}
