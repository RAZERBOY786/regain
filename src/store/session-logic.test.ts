import test from 'node:test';
import assert from 'node:assert/strict';
import { awardFocus, completeSession, focusedSeconds, tickElapsed } from './session-logic.ts';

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
