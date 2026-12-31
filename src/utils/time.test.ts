import test from 'node:test';
import assert from 'node:assert/strict';
import { formatClock, formatDuration } from './time.ts';

test('formatClock formats mm:ss', () => {
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(5), '00:05');
  assert.equal(formatClock(65), '01:05');
  assert.equal(formatClock(45 * 60), '45:00');
});

test('formatClock clamps negative values', () => {
  assert.equal(formatClock(-10), '00:00');
});

test('formatDuration formats minutes and hours', () => {
  assert.equal(formatDuration(60), '1m');
  assert.equal(formatDuration(45 * 60), '45m');
  assert.equal(formatDuration(60 * 60), '1h');
  assert.equal(formatDuration(90 * 60), '1h 30m');
});
