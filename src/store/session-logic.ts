import type { AppState, FocusSession, Phase, TimerMode } from './app-store';

export type PomodoroConfig = {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
};

export type TimerSettings = {
  mode: TimerMode;
  countdownMin: number;
  focusLabel: string;
  pomodoro: PomodoroConfig;
};

export type TimerSettingsOverrides = {
  mode?: TimerMode;
  countdownMin?: number;
  focusLabel?: string;
  pomodoro?: Partial<PomodoroConfig>;
};

export const DEFAULT_POMODORO: PomodoroConfig = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
};

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  mode: 'Countdown',
  countdownMin: 45,
  focusLabel: 'Deep Study',
  pomodoro: DEFAULT_POMODORO,
};

const TIMER_MODES: readonly string[] = ['Countdown', 'Stopwatch', 'Pomodoro'];

export function clampMinutes(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const n =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim().length > 0
        ? Number(value)
        : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function pomodoroLimits(key: keyof PomodoroConfig): { min: number; max: number } {
  if (key === 'focusMin') return { min: 1, max: 180 };
  if (key === 'shortBreakMin') return { min: 1, max: 60 };
  return { min: 1, max: 120 };
}

export function sanitizeTimerSettings(
  raw: unknown,
  base: TimerSettings = DEFAULT_TIMER_SETTINGS,
): TimerSettings {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const p =
    obj.pomodoro && typeof obj.pomodoro === 'object'
      ? (obj.pomodoro as Record<string, unknown>)
      : {};
  const label =
    typeof obj.focusLabel === 'string' && obj.focusLabel.trim().length > 0
      ? obj.focusLabel.trim().slice(0, 32)
      : base.focusLabel;
  return {
    mode: TIMER_MODES.includes(obj.mode as string) ? (obj.mode as TimerMode) : base.mode,
    countdownMin: clampMinutes(obj.countdownMin, 1, 600, base.countdownMin),
    focusLabel: label,
    pomodoro: {
      focusMin: clampMinutes(p.focusMin, 1, 180, base.pomodoro.focusMin),
      shortBreakMin: clampMinutes(p.shortBreakMin, 1, 60, base.pomodoro.shortBreakMin),
      longBreakMin: clampMinutes(p.longBreakMin, 1, 120, base.pomodoro.longBreakMin),
    },
  };
}

export function createSession(
  label: string,
  timerMode: TimerMode,
  settings: TimerSettings,
  now: number,
): FocusSession {
  const clean = sanitizeTimerSettings(settings);
  const modeLabel =
    label && label.trim().length > 0 ? label.trim().slice(0, 32) : clean.focusLabel;
  const base = {
    mode: modeLabel,
    timerMode,
    running: true,
    phase: 'Focus' as Phase,
    cycle: 1,
    lastTick: now,
    pomodoro: clean.pomodoro,
  };
  if (timerMode === 'Stopwatch') {
    return { ...base, secondsLeft: 0, totalSeconds: 0 };
  }
  const mins = timerMode === 'Pomodoro' ? clean.pomodoro.focusMin : clean.countdownMin;
  const secs = mins * 60;
  return { ...base, secondsLeft: secs, totalSeconds: secs };
}

function nextStreak(state: AppState): number {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86_400_000).toDateString();
  if (state.lastCompletion === today) return state.streakDays;
  if (state.lastCompletion === yesterday) return state.streakDays + 1;
  return 1;
}

export function awardFocus(state: AppState, focusSeconds: number): AppState {
  if (focusSeconds < 60) return state; // no reward for start-then-finish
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

export function completeSession(state: AppState, focusSeconds: number): AppState {
  const awarded = awardFocus(state, focusSeconds);
  return {
    ...awarded,
    active: null, // cleared so a session can only be rewarded once
    completion: {
      kind: 'complete',
      focusMinutes: Math.round(focusSeconds / 60),
      earned: awarded.earnedMinutes - state.earnedMinutes,
      title: state.active?.mode ?? 'Focus Session',
    },
  };
}

/** Focus time that has not been rewarded yet. */
export function focusedSeconds(a: FocusSession): number {
  if (a.timerMode === 'Stopwatch') return a.secondsLeft;
  if (a.timerMode === 'Countdown') return a.totalSeconds - a.secondsLeft;
  return a.phase === 'Focus' ? a.totalSeconds - a.secondsLeft : 0;
}

/** Applies every whole second since lastTick, so time in the background counts. */
export function tickElapsed(state: AppState, now: number): AppState {
  const a = state.active;
  if (!a || !a.running) return state;
  const seconds = Math.floor((now - a.lastTick) / 1000);
  if (seconds <= 0) return state;
  let next: AppState = { ...state, active: { ...a, lastTick: a.lastTick + seconds * 1000 } };
  for (let i = 0; i < seconds && next.active?.running; i++) next = tickSession(next);
  return next;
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
    active: null,
    completion: {
      kind: 'complete',
      focusMinutes: 0,
      earned: 0,
      title: `${a.mode} · Pomodoro cycle finished`,
    },
  };
}
