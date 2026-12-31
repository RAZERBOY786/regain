import test from 'node:test';
import assert from 'node:assert/strict';
import {
  awardFocus,
  completeSession,
  createSession,
  DEFAULT_TIMER_SETTINGS,
  focusedSeconds,
  sanitizeTimerSettings,
  tickElapsed,
} from './session-logic.ts';

const session = (over = {}) => ({
  mode: 'Deep Study', timerMode: 'Countdown', secondsLeft: 2700, totalSeconds: 2700,
  running: true, phase: 'Focus', cycle: 1, lastTick: 0,
  pomodoro: { focusMin: 25, shortBreakMin: 5, longBreakMin: 15 }, ...over,
});
const state = (active: any): any => ({
  active, completion: null, focusSeconds: 0, sessionsCompleted: 0, earnedMinutes: 0,
  rewardMinutes: 10, streakDays: 0, lastCompletion: null, dailyFocus: {},
});

test('time spent in the background is counted', () => {
  const next = tickElapsed(state(session()), 600_000);
  assert.equal(next.active?.secondsLeft, 2100);
});

test('a finished countdown is cleared and rewarded once', () => {
  const next = tickElapsed(state(session()), 10_000_000);
  assert.equal(next.active, null);
  assert.equal(next.sessionsCompleted, 1);
  assert.equal(next.earnedMinutes, 10);
  assert.equal(tickElapsed(next, 20_000_000), next);
});

test('finishing under a minute earns nothing', () => {
  assert.equal(awardFocus(state(null), 59).earnedMinutes, 0);
  assert.equal(completeSession(state(session()), 1).completion?.earned, 0);
});

test('pomodoro only counts time actually focused', () => {
  const a: any = session({ timerMode: 'Pomodoro', totalSeconds: 1500, secondsLeft: 1490 });
  assert.equal(focusedSeconds(a), 10);
  assert.equal(focusedSeconds({ ...a, phase: 'Short Break' }), 0);
});

test('timer settings sanitize invalid values and clamp ranges', () => {
  const def = sanitizeTimerSettings(undefined);
  assert.deepEqual(def, DEFAULT_TIMER_SETTINGS);
  const s = sanitizeTimerSettings({
    mode: 'Bogus',
    countdownMin: 0,
    focusLabel: '   ',
    pomodoro: { focusMin: -4, shortBreakMin: 999, longBreakMin: 5000 },
  });
  assert.equal(s.mode, 'Countdown');
  assert.equal(s.countdownMin, 1);
  assert.equal(s.focusLabel, 'Deep Study');
  assert.deepEqual(s.pomodoro, { focusMin: 1, shortBreakMin: 60, longBreakMin: 120 });
  assert.equal(sanitizeTimerSettings({ countdownMin: 5000 }).countdownMin, 600);
});

test('createSession uses the chosen mode, label and custom countdown minutes', () => {
  const settings = sanitizeTimerSettings({ countdownMin: 37, focusLabel: 'Exam Prep' });
  const a = createSession('Exam Prep', 'Countdown', settings, 10_000);
  assert.equal(a.timerMode, 'Countdown');
  assert.equal(a.mode, 'Exam Prep');
  assert.equal(a.secondsLeft, 37 * 60);
  assert.equal(a.totalSeconds, 37 * 60);
  assert.equal(a.running, true);
  assert.equal(a.lastTick, 10_000);

  const sw = createSession('Deep Study', 'Stopwatch', settings, 5_000);
  assert.equal(sw.timerMode, 'Stopwatch');
  assert.equal(sw.secondsLeft, 0);
  assert.equal(sw.totalSeconds, 0);
});

test('custom pomodoro lengths drive focus, short and long break phases', () => {
  const settings = sanitizeTimerSettings({
    mode: 'Pomodoro',
    pomodoro: { focusMin: 30, shortBreakMin: 7, longBreakMin: 25 },
  });
  const p = createSession('Deep Study', 'Pomodoro', settings, 0);
  assert.equal(p.timerMode, 'Pomodoro');
  assert.equal(p.secondsLeft, 1800);
  assert.equal(p.pomodoro.shortBreakMin, 7);

  const afterFocus = tickElapsed(state(p), 30 * 60_000);
  assert.equal(afterFocus.active?.phase, 'Short Break');
  assert.equal(afterFocus.active?.secondsLeft, 7 * 60);
  assert.equal(afterFocus.sessionsCompleted, 1);

  const afterBreak = tickElapsed(afterFocus, afterFocus.active!.lastTick + 7 * 60_000);
  assert.equal(afterBreak.active?.phase, 'Focus');
  assert.equal(afterBreak.active?.cycle, 2);
  assert.equal(afterBreak.active?.secondsLeft, 30 * 60);
});
