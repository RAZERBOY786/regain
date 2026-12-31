import type { AppState, FocusSession, Phase } from './app-store';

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
