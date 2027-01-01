import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { Platform } from 'react-native';

import type { IconName } from '@/components/ui/icon';
import {
  completeSession,
  createSession,
  DEFAULT_POMODORO,
  DEFAULT_TIMER_SETTINGS,
  focusedSeconds,
  pomodoroLimits,
  sanitizeTimerSettings,
  tickElapsed,
  type PomodoroConfig,
  type TimerSettings,
  type TimerSettingsOverrides,
} from '@/store/session-logic';

export type { PomodoroConfig, TimerSettings, TimerSettingsOverrides } from '@/store/session-logic';

type AsyncStorageLike = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

let AsyncStorage: AsyncStorageLike | null = null;
try {
  // Optional native dep: falls back to memory when not in the dev build yet.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  AsyncStorage = require('@react-native-async-storage/async-storage').default ?? null;
} catch {
  AsyncStorage = null;
}

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

export type RuleKey =
  | 'reelsTab'
  | 'exploreFeed'
  | 'dmOnly'
  | 'reelLinks'
  | 'shorts'
  | 'homeFeed';

export type TimerMode = 'Countdown' | 'Stopwatch' | 'Pomodoro';
export type Phase = 'Focus' | 'Short Break' | 'Long Break';
export type ThemeName = 'Obsidian' | 'Mint' | 'Crimson';
export type FrictionId = 'currency' | 'breathing' | 'math';
export type TriggerKey = 'habit' | 'boredom' | 'stuck' | 'stress';
export type GlowTone = 'violet' | 'mint' | 'crimson';

export const TRIGGER_LABELS: Record<TriggerKey, string> = {
  habit: 'Pure habit',
  boredom: 'Boredom',
  stuck: 'Stuck on a problem',
  stress: 'Stress / Overwhelmed',
};

export type FocusSession = {
  mode: string;
  timerMode: TimerMode;
  secondsLeft: number;
  totalSeconds: number;
  running: boolean;
  phase: Phase;
  cycle: number;
  /** Wall-clock time (ms) up to which the timer has been counted. */
  lastTick: number;
  pomodoro: PomodoroConfig;
};

export type Completion = {
  kind: 'complete' | 'abandoned';
  focusMinutes: number;
  earned: number;
  title: string;
};

export type FocusTask = {
  id: number;
  title: string;
  time: string;
  repeat: 'Daily' | 'One-time';
  rule: string;
  icon: IconName;
};

export type TaskLink = {
  task: string;
  rule: string;
  icon: IconName;
  enabled: boolean;
};

export type FocusRoom = {
  id: string;
  title: string;
  members: number;
  duration: string;
  icon: IconName;
};

export type CustomAppMode = 'focus' | 'always';

export type CustomBlockedApp = {
  packageName: string;
  label: string;
  mode: CustomAppMode;
};

export type AppState = {
  /* shields */
  strictLock: boolean;
  rules: Record<RuleKey, boolean>;
  protection: {
    lockSession: boolean;
    hideHome: boolean;
    preventUninstall: boolean;
    blockSplitScreen: boolean;
    blockFloatingWindows: boolean;
  };
  platforms: {
    igReels: boolean;
    ytShorts: boolean;
    snapSpotlight: boolean;
    fbReels: boolean;
  };
  /* whole-app blocking while a focus session is running */
  focusAppShield: boolean;
  focusApps: {
    instagram: boolean;
    youtube: boolean;
    snapchat: boolean;
    facebook: boolean;
    messenger: boolean;
    whatsapp: boolean;
    chrome: boolean;
    tiktok: boolean;
  };
  /** User-chosen apps & games from the installed-app picker (focus-only or all day). */
  customApps: CustomBlockedApp[];
  /** Master switch for notification blocking (requires Notification Access). */
  notifBlockEnabled: boolean;
  /** Per-app notification blocking: 'focus' during sessions, 'always' 24/7. */
  notifApps: CustomBlockedApp[];
  ytStudyMode: boolean;
  browserStudyMode: boolean;
  blockedCategories: string[];
  studyChannels: string[];
  domains: string[];
  keywords: string[];
  limits: Record<string, number>;
  rewardMinutes: number;
  batteryLight: boolean;
  offlineFirst: boolean;
  /* planner */
  examName: string;
  examDays: string;
  dailyGoal: number;
  examGoalLink: boolean;
  sessions: FocusTask[];
  taskLinks: TaskLink[];
  autoMute: boolean;
  autoDm: boolean;
  /* rooms */
  rooms: FocusRoom[];
  joined: string[];
  stakesEnabled: boolean;
  /* rewards */
  stamps: boolean[];
  theme: ThemeName;
  sound: string;
  pcSync: boolean;
  syncRules: boolean;
  /* detox */
  taperActive: boolean;
  taperDay: number;
  delayEnabled: boolean;
  delaySeconds: number;
  friction: FrictionId;
  /* urge data (7 days x 4 time blocks) */
  urgeGrid: number[][];
  triggerCounts: Record<TriggerKey, number>;
  autoStrict: boolean;
  /* stats */
  focusSeconds: number;
  sessionsCompleted: number;
  earnedMinutes: number;
  streakDays: number;
  lastCompletion: string | null;
  dailyFocus: Record<string, number>;
  /* live session */
  active: FocusSession | null;
  completion: Completion | null;
  /** Saved pre-session timer choices (mode, countdown minutes, Pomodoro lengths, label). */
  timerSettings: TimerSettings;
};

/* -------------------------------------------------------------------------- */
/* Defaults                                                                    */
/* -------------------------------------------------------------------------- */

export const DEFAULT_COUNTDOWN_MIN = DEFAULT_TIMER_SETTINGS.countdownMin;

export const initialState: AppState = {
  strictLock: true,
  rules: {
    reelsTab: true,
    exploreFeed: true,
    dmOnly: false,
    reelLinks: true,
    shorts: true,
    homeFeed: false,
  },
  protection: {
    lockSession: true,
    hideHome: true,
    preventUninstall: false,
    blockSplitScreen: true,
    blockFloatingWindows: true,
  },
  platforms: { igReels: true, ytShorts: true, snapSpotlight: true, fbReels: true },
  focusAppShield: true,
  focusApps: {
    instagram: true,
    youtube: true,
    snapchat: true,
    facebook: true,
    messenger: false,
    whatsapp: true,
    chrome: false,
    tiktok: true,
  },
  customApps: [],
  notifBlockEnabled: true,
  notifApps: [],
  ytStudyMode: true,
  browserStudyMode: false,
  blockedCategories: ['Distracting', 'Adult'],
  studyChannels: [],
  domains: [],
  keywords: [],
  limits: { Instagram: 0, YouTube: 0, Snapchat: 0, Facebook: 0 },
  rewardMinutes: 10,
  batteryLight: true,
  offlineFirst: true,
  examName: '',
  examDays: '',
  dailyGoal: 4,
  examGoalLink: false,
  sessions: [],
  taskLinks: [],
  autoMute: false,
  autoDm: false,
  rooms: [],
  joined: [],
  stakesEnabled: false,
  stamps: [false, false, false, false, false, false, false],
  theme: 'Obsidian',
  sound: 'Silence',
  pcSync: true,
  syncRules: true,
  taperActive: true,
  taperDay: 1,
  delayEnabled: true,
  delaySeconds: 5,
  friction: 'currency',
  urgeGrid: Array.from({ length: 7 }, () => [0, 0, 0, 0]),
  triggerCounts: { habit: 0, boredom: 0, stuck: 0, stress: 0 },
  autoStrict: false,
  focusSeconds: 0,
  sessionsCompleted: 0,
  earnedMinutes: 0,
  streakDays: 0,
  lastCompletion: null,
  dailyFocus: {},
  active: null,
  completion: null,
  timerSettings: DEFAULT_TIMER_SETTINGS,
};

/* -------------------------------------------------------------------------- */
/* Persistence (localStorage when available, memory otherwise)                 */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = 'focusshield.state.v1';

async function loadSaved(): Promise<Partial<AppState> | null> {
  try {
    const raw =
      Platform.OS === 'web'
        ? typeof window !== 'undefined'
          ? window.localStorage.getItem(STORAGE_KEY)
          : null
        : AsyncStorage
          ? await AsyncStorage.getItem(STORAGE_KEY)
          : null;
    return raw ? (JSON.parse(raw) as Partial<AppState>) : null;
  } catch {
    return null;
  }
}

async function persist(state: AppState): Promise<void> {
  try {
    const raw = JSON.stringify(state);
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, raw);
    } else if (AsyncStorage) {
      await AsyncStorage.setItem(STORAGE_KEY, raw);
    }
  } catch {
    /* storage full or unavailable - state stays in memory */
  }
}

function sanitizeAppList(raw: unknown): CustomBlockedApp[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is CustomBlockedApp =>
        !!item &&
        typeof (item as CustomBlockedApp).packageName === 'string' &&
        (item as CustomBlockedApp).packageName.length > 0 &&
        (item as CustomBlockedApp).packageName !== 'com.sadadffwe.regain' &&
        ((item as CustomBlockedApp).mode === 'focus' ||
          (item as CustomBlockedApp).mode === 'always'),
    )
    .map((item) => ({
      packageName: item.packageName,
      label: typeof item.label === 'string' && item.label ? item.label : item.packageName,
      mode: item.mode,
    }));
}

function mergeSaved(saved: Partial<AppState>): AppState {
  const grid =
    Array.isArray(saved.urgeGrid) && saved.urgeGrid.length === 7
      ? saved.urgeGrid
      : initialState.urgeGrid;
  const stamps =
    Array.isArray(saved.stamps) && saved.stamps.length === 7
      ? saved.stamps
      : initialState.stamps;
  const active =
    saved.active && typeof saved.active === 'object'
      ? { ...saved.active, running: false } // never auto-resume a timer after restart
      : null;
  return {
    ...initialState,
    ...saved,
    rules: { ...initialState.rules, ...(saved.rules ?? {}) },
    protection: { ...initialState.protection, ...(saved.protection ?? {}) },
    platforms: { ...initialState.platforms, ...(saved.platforms ?? {}) },
    focusApps: { ...initialState.focusApps, ...(saved.focusApps ?? {}) },
    customApps: sanitizeAppList(saved.customApps),
    notifBlockEnabled:
      typeof saved.notifBlockEnabled === 'boolean'
        ? saved.notifBlockEnabled
        : initialState.notifBlockEnabled,
    notifApps: sanitizeAppList(saved.notifApps),
    limits: { ...initialState.limits, ...(saved.limits ?? {}) },
    triggerCounts: { ...initialState.triggerCounts, ...(saved.triggerCounts ?? {}) },
    dailyFocus:
      saved.dailyFocus && typeof saved.dailyFocus === 'object' && !Array.isArray(saved.dailyFocus)
        ? (saved.dailyFocus as Record<string, number>)
        : initialState.dailyFocus,
    urgeGrid: grid,
    stamps,
    active,
    completion: saved.completion ?? null,
    timerSettings: sanitizeTimerSettings(saved.timerSettings, DEFAULT_TIMER_SETTINGS),
  };
}

/* -------------------------------------------------------------------------- */
/* Time helpers                                                                */
/* -------------------------------------------------------------------------- */

export function dayIndex(d = new Date()): number {
  return (d.getDay() + 6) % 7; // Mon = 0
}

export function blockIndex(d = new Date()): number {
  const h = d.getHours();
  if (h < 12) return 0;
  if (h < 17) return 1;
  if (h < 21) return 2;
  return 3;
}

export { formatClock, formatDuration } from '@/utils/time';

/* -------------------------------------------------------------------------- */
/* Context                                                                     */
/* -------------------------------------------------------------------------- */

type AppActions = {
  startSession: (mode?: string, timerMode?: TimerMode, overrides?: TimerSettingsOverrides) => void;
  setTimerMode: (mode: TimerMode) => void;
  adjustPomodoro: (key: keyof PomodoroConfig, delta: number) => void;
  toggleRunning: () => void;
  finishSession: () => void;
  abandonSession: () => void;
  logTrigger: (trigger: TriggerKey) => void;
  dismissCompletion: () => void;
};

type AppContextValue = {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
  actions: AppActions;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const hydrated = useRef(false);

  // hydrate after mount so server-rendered markup matches the first client frame
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadSaved();
      if (cancelled) return;
      if (saved) setState(mergeSaved(saved));
      hydrated.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hydrated.current) {
      void persist(state);
    }
  }, [state]);

  // global 1s ticker keeps the timer alive on every screen
  useEffect(() => {
    if (!state.active?.running) return;
    const id = setInterval(() => setState((prev) => tickElapsed(prev, Date.now())), 500);
    return () => clearInterval(id);
  }, [state.active?.running]);

  const actions: AppActions = {
    startSession(mode, timerMode, overrides) {
      setState((prev) => {
        const settings = sanitizeTimerSettings(
          {
            ...prev.timerSettings,
            ...(overrides ?? {}),
            pomodoro: { ...prev.timerSettings.pomodoro, ...(overrides?.pomodoro ?? {}) },
          },
          prev.timerSettings,
        );
        const tm = timerMode ?? settings.mode;
        const label = mode && mode.trim() ? mode.trim() : settings.focusLabel;
        return {
          ...prev,
          timerSettings: { ...settings, mode: tm, focusLabel: label.slice(0, 32) },
          completion: null,
          active: createSession(label, tm, settings, Date.now()),
        };
      });
    },
    setTimerMode(mode) {
      setState((prev) => {
        const current = prev.active;
        if (current && prev.protection.lockSession) {
          const done =
            current.timerMode === 'Stopwatch'
              ? current.secondsLeft
              : current.totalSeconds - current.secondsLeft;
          if (done >= 60 || current.cycle > 1 || current.phase !== 'Focus') return prev;
        }
        const settings: TimerSettings = { ...prev.timerSettings, mode };
        return {
          ...prev,
          timerSettings: settings,
          completion: null,
          active: createSession(
            prev.active?.mode ?? settings.focusLabel,
            mode,
            settings,
            Date.now(),
          ),
        };
      });
    },
    adjustPomodoro(key, delta) {
      setState((prev) => {
        const current = prev.active?.pomodoro ?? prev.timerSettings.pomodoro ?? DEFAULT_POMODORO;
        const limits = pomodoroLimits(key);
        const nextValue = Math.max(limits.min, Math.min(limits.max, current[key] + delta));
        const pomodoro = { ...current, [key]: nextValue };
        const timerSettings: TimerSettings = {
          ...prev.timerSettings,
          pomodoro: { ...prev.timerSettings.pomodoro, [key]: nextValue },
        };
        if (!prev.active || prev.active.timerMode !== 'Pomodoro') {
          return {
            ...prev,
            timerSettings,
            active: prev.active ? { ...prev.active, pomodoro } : null,
          };
        }
        const a = prev.active;
        const secs =
          (a.phase === 'Focus'
            ? pomodoro.focusMin
            : a.phase === 'Short Break'
              ? pomodoro.shortBreakMin
              : pomodoro.longBreakMin) * 60;
        return {
          ...prev,
          timerSettings,
          active: { ...a, pomodoro, secondsLeft: secs, totalSeconds: secs },
        };
      });
    },
    toggleRunning() {
      setState((prev) => {
        // Lock Session blocks pausing a running focus session (resume is always allowed)
        if (prev.active?.running && prev.protection.lockSession) return prev;
        return prev.active
          ? {
              ...prev,
              active: { ...prev.active, running: !prev.active.running, lastTick: Date.now() },
            }
          : prev;
      });
    },
    finishSession() {
      setState((prev) => {
        if (!prev.active) return prev;
        const now = tickElapsed(prev, Date.now());
        // the timer may have completed on that last tick
        return now.active ? completeSession(now, focusedSeconds(now.active)) : now;
      });
    },
    abandonSession() {
      setState((prev) => ({
        ...prev,
        active: null,
        streakDays: 0,
        lastCompletion: null,
        completion: prev.active
          ? { kind: 'abandoned', focusMinutes: 0, earned: 0, title: prev.active.mode }
          : prev.completion,
      }));
    },
    logTrigger(trigger) {
      setState((prev) => {
        const grid = prev.urgeGrid.map((row) => [...row]);
        const d = dayIndex();
        const b = blockIndex();
        grid[d][b] = Math.min(99, grid[d][b] + 1);
        return {
          ...prev,
          urgeGrid: grid,
          triggerCounts: {
            ...prev.triggerCounts,
            [trigger]: prev.triggerCounts[trigger] + 1,
          },
        };
      });
    },
    dismissCompletion() {
      setState((prev) => ({ ...prev, completion: null }));
    },
  };

  return (
    <AppContext.Provider value={{ state, setState, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

/** React-style state accessor backed by the shared, persisted store. */
export function useAppState<K extends keyof AppState>(
  key: K,
): [AppState[K], (next: SetStateAction<AppState[K]>) => void] {
  const { state, setState } = useApp();
  const setValue = (next: SetStateAction<AppState[K]>) => {
    setState((prev) => ({
      ...prev,
      [key]: typeof next === 'function'
        ? (next as (p: AppState[K]) => AppState[K])(prev[key])
        : next,
    }));
  };
  return [state[key], setValue];
}

/* -------------------------------------------------------------------------- */
/* Theme accent (drives primary-colored components)                            */
/* -------------------------------------------------------------------------- */

export type Accent = {
  primary: string;
  primaryLight: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  glow: GlowTone;
};

export const THEME_ACCENTS: Record<ThemeName, Accent> = {
  Obsidian: {
    primary: '#334F2B', // Muted olive
    primaryLight: '#4A6741', // Olive container
    primaryContainer: '#CAECBC', // Primary-soft sage
    onPrimaryContainer: '#1C3716', // Deep olive
    glow: 'violet',
  },
  Mint: {
    primary: '#4A6741', // Deep sage
    primaryLight: '#6B8C5E', // Sage highlight
    primaryContainer: '#CAECBC', // Primary-soft sage
    onPrimaryContainer: '#1C3716', // Deep olive
    glow: 'mint',
  },
  Crimson: {
    primary: '#6B5C42', // Warm stone
    primaryLight: '#8A7658', // Warm stone highlight
    primaryContainer: '#F5E0BE', // Warm stone container
    onPrimaryContainer: '#3B2F18', // Deep warm brown
    glow: 'crimson',
  },
};

export function useAccent(): Accent {
  const { state } = useApp();
  return THEME_ACCENTS[state.theme];
}
