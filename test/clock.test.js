import test from 'node:test';
import assert from 'node:assert/strict';
import { Clock, durationFromFields, formatTime } from '../js/clock.js';

test('countdown retains exact milliseconds across pauses and rounds display up to the next second', () => {
  const timer = new Clock('timer', 5000);
  assert.equal(timer.start(1000), true);
  assert.equal(formatTime(timer.current(1010), true).main, '00:00:05');
  timer.pause(2125);
  assert.equal(timer.current(100000), 3875);
  assert.equal(timer.status, 'paused');
  timer.start(100000);
  assert.equal(timer.finishIfDue(103874), false);
  assert.equal(formatTime(timer.current(103874), true).main, '00:00:01');
  assert.equal(timer.finishIfDue(103875), true);
  assert.equal(timer.current(103876), 0);
  assert.equal(timer.finishIfDue(103877), false);
  timer.start(104000);
  assert.equal(timer.current(104000), 5000);
});

test('catching a deadline when pausing completes the countdown exactly once', () => {
  const timer = new Clock('timer', 1000);
  timer.start(100);
  timer.pause(50000);
  assert.equal(timer.status, 'done');
  assert.equal(timer.finishIfDue(50001), false);
});

test('duration edits are bounded, reject zero for start, and do not interrupt a running timer', () => {
  assert.equal(durationFromFields('9998', '75', '73'), 3_599_999_000);
  const timer = new Clock('timer');
  assert.equal(timer.start(0), false);
  timer.setDuration(durationFromFields('', 'a2', '05'));
  timer.start(0);
  assert.equal(timer.setDuration(1000), false);
  timer.stop(800);
  assert.equal(timer.status, 'ready');
  assert.equal(timer.current(900), 125000);
  assert.equal(timer.setDuration(1000), true);
  assert.equal(timer.current(1000), 1000);
});

test('stopwatch laps retain split and total times through a pause, and restart clears the previous run', () => {
  const watch = new Clock('stopwatch');
  assert.equal(watch.lap(0), undefined);
  watch.start(100);
  assert.deepEqual(watch.lap(200), { number: 1, total: 100, split: 100 });
  watch.pause(300);
  assert.equal(watch.current(10000), 200);
  watch.start(700);
  assert.deepEqual(watch.lap(900), { number: 2, total: 400, split: 300 });
  watch.stop(1000);
  assert.equal(watch.status, 'stopped');
  assert.equal(watch.current(2000), 500);
  assert.equal(watch.laps.length, 2);
  watch.start(2000);
  assert.equal(watch.current(2000), 0);
  assert.equal(watch.laps.length, 0);
});

test('stopwatch displays hundredths and holds the maximum instead of overflowing', () => {
  const watch = new Clock('stopwatch');
  watch.start(0);
  assert.deepEqual(formatTime(watch.current(2376)), { main: '00:00:02', fraction: '.37' });
  assert.equal(watch.finishIfDue(3_600_000_000), true);
  assert.equal(formatTime(watch.current(3_600_000_001)).main, '999:59:59');
});
