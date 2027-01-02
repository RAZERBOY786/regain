import { NativeModule, requireNativeModule } from 'expo';
import { Platform } from 'react-native';

/** Everything the background Kotlin service needs, pushed in one call. */
export type SyncRulesPayload = {
  focusActive: boolean;
  strictLock: boolean;
  blockReels: boolean;
  blockShorts: boolean;
  dmOnly: boolean;
  snapSpotlight: boolean;
  fbReels: boolean;
  preventUninstall: boolean;
  keywords: string[];
  domains: string[];
  /** Blocks selected whole apps during an active focus session. */
  focusAppShield: boolean;
  focusBlockedPackages: string[];
  /** Custom user-picked apps/games blocked all day (even outside sessions). */
  alwaysBlockedPackages: string[];
  /** Newline-separated "packageName|Label" lines for custom app names. */
  customAppLabels: string;
  /** Master switch for NotificationListenerService cancellation. */
  notifBlockEnabled: boolean;
  /** Packages whose notifications are cancelled during focus sessions. */
  notifFocusPackages: string[];
  /** Packages whose notifications are cancelled all day. */
  notifAlwaysPackages: string[];
  /** When true, block non-study YouTube content (videos + shorts) unless allowed by study keywords. */
  ytStudyMode: boolean;
  /** Allowed study keywords/channels for YouTube study mode (comma/newline separated in native). */
  studyKeywords: string[];
};

export type InstalledAppInfo = {
  packageName: string;
  label: string;
  isGame: boolean;
};

declare class BlockerEngineModule extends NativeModule<{}> {
  isAccessibilityEnabled(): boolean;
  openAccessibilitySettings(): void;
  isDeviceAdminActive(): boolean;
  requestDeviceAdmin(): void;
  removeDeviceAdmin(): void;
  syncRules(options: SyncRulesPayload): void;
  getInstalledApps(): string;
  getAppIcon(packageName: string): string;
  isNotificationAccessEnabled(): boolean;
  openNotificationAccessSettings(): void;
  grantTempUnlock(minutes: number): void;
  consumePendingInterception(): string;
}

/**
 * The module only exists in a native development/production build
 * (`npx expo run:android` / EAS build). In Expo Go or on web we degrade to
 * no-ops so the UI keeps working, and surface `isAvailable` so the home
 * screen can tell the user the shield engine is missing.
 */
let nativeModule: BlockerEngineModule | null = null;

if (Platform.OS === 'android') {
  try {
    nativeModule = requireNativeModule<BlockerEngineModule>('BlockerEngine');
  } catch {
    console.warn(
      '[FocusShield] BlockerEngine native module not found. ' +
        'The blocking engine needs a native build: npx expo run:android',
    );
  }
}

export const BlockerEngine = {
  /** False when running in Expo Go / web instead of a native build. */
  isAvailable: nativeModule != null,

  isAccessibilityEnabled: (): boolean => {
    try {
      return nativeModule?.isAccessibilityEnabled() ?? false;
    } catch (e) {
      console.warn('[FocusShield] isAccessibilityEnabled failed', e);
      return false;
    }
  },

  openAccessibilitySettings: (): void => {
    try {
      nativeModule?.openAccessibilitySettings();
    } catch (e) {
      console.warn('[FocusShield] openAccessibilitySettings failed', e);
    }
  },

  /** True when Android Device Admin is currently active for FocusShield. */
  isDeviceAdminActive: (): boolean => {
    try {
      return nativeModule?.isDeviceAdminActive() ?? false;
    } catch (e) {
      console.warn('[FocusShield] isDeviceAdminActive failed', e);
      return false;
    }
  },

  /** Opens the Android device-admin prompt used by uninstall protection. */
  requestDeviceAdmin: (): void => {
    try {
      nativeModule?.requestDeviceAdmin();
    } catch (e) {
      console.warn('[FocusShield] requestDeviceAdmin failed', e);
    }
  },

  /** Deactivates FocusShield's own device admin when the user turns the toggle off. */
  removeDeviceAdmin: (): void => {
    try {
      nativeModule?.removeDeviceAdmin();
    } catch (e) {
      console.warn('[FocusShield] removeDeviceAdmin failed', e);
    }
  },

  /** Mirrors the React Native rules into the service's SharedPreferences. */
  syncRules: (options: SyncRulesPayload): void => {
    try {
      nativeModule?.syncRules(options);
    } catch (e) {
      console.warn('[FocusShield] syncRules failed', e);
    }
  },

  /** Lists installed launchable apps & games (excludes FocusShield, launchers, system UI). */
  getInstalledApps: (): InstalledAppInfo[] => {
    try {
      const raw = nativeModule?.getInstalledApps() ?? '[]';
      const parsed = JSON.parse(raw) as InstalledAppInfo[];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('[FocusShield] getInstalledApps failed', e);
      return [];
    }
  },

  /** Returns a base64 PNG data URI of the app's icon ('' on failure). */
  getAppIcon: (packageName: string): string => {
    try {
      return nativeModule?.getAppIcon(packageName) ?? '';
    } catch {
      return '';
    }
  },

  /** True only when Notification Access is granted to FocusShield in system settings. */
  isNotificationAccessEnabled: (): boolean => {
    try {
      return nativeModule?.isNotificationAccessEnabled() ?? false;
    } catch {
      return false;
    }
  },

  /** Opens Android's Notification Access settings page. */
  openNotificationAccessSettings: (): void => {
    try {
      nativeModule?.openNotificationAccessSettings();
    } catch (e) {
      console.warn('[FocusShield] openNotificationAccessSettings failed', e);
    }
  },

  /** Temporarily pauses blocking (spent Screen Time Currency / passed friction). */
  grantTempUnlock: (minutes: number): void => {
    try {
      nativeModule?.grantTempUnlock(minutes);
    } catch (e) {
      console.warn('[FocusShield] grantTempUnlock failed', e);
    }
  },

  /** Reads (and clears) the reason the Kotlin service last intercepted. */
  consumePendingInterception: (): string => {
    try {
      return nativeModule?.consumePendingInterception() ?? '';
    } catch (e) {
      console.warn('[FocusShield] consumePendingInterception failed', e);
      return '';
    }
  },
};

export default BlockerEngine;
