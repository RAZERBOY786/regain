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

import type { IconName } from '@/components/ui/icon';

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
  pomodoro: { focusMin: number; shortBreakMin: number; longBreakMin: number };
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
};

/* -------------------------------------------------------------------------- */
/* Defaults                                                                    */
/* -------------------------------------------------------------------------- */

const POMODORO_DEFAULT = { focusMin: 25, shortBreakMin: 5, longBreakMin: 15 };
export const DEFAULT_COUNTDOWN_MIN = 45;

export const initialState: AppState = {
  strictLock: true,
  rules: {
    reelsTab: true,
    exploreFeed: true,
    dmOnly: true,
    reelLinks: true,
    shorts: true,
    homeFeed: false,
  },
  protection: {
    lockSession: true,
    hideHome: true,
    preventUninstall: true,
    blockSplitScreen: true,
    blockFloatingWindows: true,
  },
  platforms: { igReels: true, ytShorts: true, snapSpotlight: true, fbReels: true },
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
/* Session logic                                                               */
/* -------------------------------------------------------------------------- */

function nextStreak(state: AppState): number {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86_400_000).toDateString();
  if (state.lastCompletion === today) return state.streakDays;
  if (state.lastCompletion === yesterday) return state.streakDays + 1;
  return 1;
}

function awardFocus(state: AppState, focusSeconds: number): AppState {
  if (focusSeconds <= 0) return state;
  const minutes = Math.round(focusSeconds / 60);
  const earned = Math.max(1, Math.round((minutes * state.rewardMinutes) / 45));
  const key = new Date().toDateString();
  return {
    ...state,
    focusSeconds: state.focusSeconds + focusSeconds,
    sessionsCompleted: state.sessionsCompleted + 1,
    earnedMinutes: state.earnedMinutes + earned,
    streakDays: nextStreak(state),
    lastCompletion: key,
    dailyFocus: { ...state.dailyFocus, [key]: (state.dailyFocus[key] ?? 0) + focusSeconds },
  };
}

function completeSession(state: AppState, focusSeconds: number): AppState {
  const awarded = awardFocus(state, focusSeconds);
  return {
    ...awarded,
    active: state.active ? { ...state.active, running: false } : null,
    completion: {
      kind: 'complete',
      focusMinutes: Math.round(focusSeconds / 60),
      earned: Math.round(
        (Math.round(focusSeconds / 60) * awarded.rewardMinutes) / 45,
      ),
      title: state.active?.mode ?? 'Focus Session',
    },
  };
}

function tickSession(state: AppState): AppState {
  const a = state.active;
  if (!a || !a.running) return state;

  if (a.timerMode === 'Stopwatch') {
    return { ...state, active: { ...a, secondsLeft: a.secondsLeft + 1 } };
  }
  if (a.secondsLeft > 1) {
    return { ...state, active: { ...a, secondsLeft: a.secondsLeft - 1 } };
  }

  // time is up
  if (a.timerMode === 'Countdown') {
    return completeSession(state, a.totalSeconds);
  }

  // Pomodoro: focus phase end awards a block, then a break starts
  if (a.phase === 'Focus') {
    const awarded = awardFocus(state, a.pomodoro.focusMin * 60);
    const nextPhase: Phase = a.cycle % 4 === 0 ? 'Long Break' : 'Short Break';
    const mins =
      nextPhase === 'Long Break' ? a.pomodoro.longBreakMin : a.pomodoro.shortBreakMin;
    return {
      ...awarded,
      active: { ...a, phase: nextPhase, secondsLeft: mins * 60, totalSeconds: mins * 60 },
      completion: {
        kind: 'complete',
        focusMinutes: a.pomodoro.focusMin,
        earned: Math.max(
          1,
          Math.round((a.pomodoro.focusMin * awarded.rewardMinutes) / 45),
        ),
        title: `${a.mode} · Focus block complete`,
      },
    };
  }
  if (a.phase === 'Short Break') {
    return {
      ...state,
      active: {
        ...a,
        phase: 'Focus',
        cycle: a.cycle + 1,
        secondsLeft: a.pomodoro.focusMin * 60,
        totalSeconds: a.pomodoro.focusMin * 60,
      },
      completion: null,
    };
  }
  // long break finished -> whole session done
  return {
    ...state,
    active: { ...a, running: false },
    completion: {
      kind: 'complete',
      focusMinutes: 0,
      earned: 0,
      title: `${a.mode} · Pomodoro cycle finished`,
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Context                                                                     */
/* -------------------------------------------------------------------------- */

type AppActions = {
  startSession: (mode: string, timerMode?: TimerMode) => void;
  setTimerMode: (mode: TimerMode) => void;
  adjustPomodoro: (key: keyof typeof POMODORO_DEFAULT, delta: number) => void;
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
    const id = setInterval(() => setState(tickSession), 1000);
    return () => clearInterval(id);
  }, [state.active?.running]);

  const actions: AppActions = {
    startSession(mode, timerMode = 'Countdown') {
      const pomo = state.active?.pomodoro ?? POMODORO_DEFAULT;
      setState((prev) => {
        const base = {
          mode,
          running: true,
          phase: 'Focus' as Phase,
          cycle: 1,
          pomodoro: prev.active?.pomodoro ?? POMODORO_DEFAULT,
        };
        if (timerMode === 'Stopwatch') {
          return {
            ...prev,
            completion: null,
            active: { ...base, timerMode, secondsLeft: 0, totalSeconds: 0, pomodoro: pomo },
          };
        }
        if (timerMode === 'Pomodoro') {
          const secs = pomo.focusMin * 60;
          return {
            ...prev,
            completion: null,
            active: { ...base, timerMode, secondsLeft: secs, totalSeconds: secs, pomodoro: pomo },
          };
        }
        const secs = DEFAULT_COUNTDOWN_MIN * 60;
        return {
          ...prev,
          completion: null,
          active: { ...base, timerMode, secondsLeft: secs, totalSeconds: secs, pomodoro: pomo },
        };
      });
    },
    setTimerMode(mode) {
      setState((prev) => {
        const pomo = prev.active?.pomodoro ?? POMODORO_DEFAULT;
        const base = {
          mode: prev.active?.mode ?? 'Focus Session',
          timerMode: mode,
          running: true,
          phase: 'Focus' as Phase,
          cycle: 1,
          pomodoro: pomo,
        };
        if (mode === 'Stopwatch') {
          return { ...prev, completion: null, active: { ...base, secondsLeft: 0, totalSeconds: 0 } };
        }
        const secs =
          (mode === 'Pomodoro' ? pomo.focusMin : DEFAULT_COUNTDOWN_MIN) * 60;
        return { ...prev, completion: null, active: { ...base, secondsLeft: secs, totalSeconds: secs } };
      });
    },
    adjustPomodoro(key, delta) {
      setState((prev) => {
        const current = prev.active?.pomodoro ?? POMODORO_DEFAULT;
        const pomodoro = {
          ...current,
          [key]: Math.max(1, Math.min(90, current[key] + delta)),
        };
        if (!prev.active || prev.active.timerMode !== 'Pomodoro') {
          return { ...prev, active: prev.active ? { ...prev.active, pomodoro } : null };
        }
        const a = prev.active;
        const secs =
          (a.phase === 'Focus'
            ? pomodoro.focusMin
            : a.phase === 'Short Break'
              ? pomodoro.shortBreakMin
              : pomodoro.longBreakMin) * 60;
        return { ...prev, active: { ...a, pomodoro, secondsLeft: secs, totalSeconds: secs } };
      });
    },
    toggleRunning() {
      setState((prev) =>
        prev.active ? { ...prev, active: { ...prev.active, running: !prev.active.running } } : prev,
      );
    },
    finishSession() {
      setState((prev) => {
        if (!prev.active) return prev;
        const a = prev.active;
        const focusSeconds =
          a.timerMode === 'Stopwatch'
            ? a.secondsLeft
            : a.timerMode === 'Countdown'
              ? a.totalSeconds - a.secondsLeft
              : a.pomodoro.focusMin * 60;
        return completeSession(prev, focusSeconds);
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
    primary: '#2563EB',
    primaryLight: '#60A5FA',
    primaryContainer: '#EFF6FF',
    onPrimaryContainer: '#1D4ED8',
    glow: 'violet',
  },
  Mint: {
    primary: '#059669',
    primaryLight: '#34D399',
    primaryContainer: '#ECFDF5',
    onPrimaryContainer: '#047857',
    glow: 'mint',
  },
  Crimson: {
    primary: '#E11D48',
    primaryLight: '#FB7185',
    primaryContainer: '#FFF1F2',
    onPrimaryContainer: '#BE123C',
    glow: 'crimson',
  },
};

export function useAccent(): Accent {
  const { state } = useApp();
  return THEME_ACCENTS[state.theme];
}
