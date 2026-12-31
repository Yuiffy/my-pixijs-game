import assert from 'node:assert/strict';
import test from 'node:test';
import { loadTypescriptModule } from './helpers/load-typescript-module.mjs';

const { FrameClock, frameLimits, readFrameLimit } = await loadTypescriptModule('toy/oshi/frame-rate.ts');

test('missing and invalid limits use 60, only the explicit zero setting means uncapped', () => {
  for (const value of [undefined, null, -1, 0.1, 30.7, 59, '30', '0', NaN, Infinity, 1000]) {
    assert.equal(readFrameLimit(value), 60);
  }
  for (const fps of frameLimits) assert.equal(readFrameLimit(fps), fps);
});

test('timing follows real seconds on each display even when a cap does not divide its refresh rate', () => {
  for (const hz of [30, 59.94, 60, 75, 90, 120, 144, 165, 185, 240]) {
    for (const fps of [...frameLimits, 20]) {
      const clock = new FrameClock();
      let elapsed = 0;
      let draws = 0;
      const refreshes = Math.round(hz * 10);
      for (let i = 0; i < refreshes; i++) {
        const dt = clock.step(Math.round((i * 10000) / hz) / 10, fps);
        if (dt === null) continue;
        elapsed += dt;
        draws++;
      }
      const target = Math.min(hz, fps || hz);
      assert.ok(Math.abs(draws - target * 10) <= 1.1, `${hz} Hz at ${fps} drew ${draws} frames`);
      assert.ok(Math.abs(elapsed - 10) < 0.08, `${hz} Hz at ${fps} advanced ${elapsed}s`);
    }
  }
});

test('changing the limit and resuming do not accumulate a burst of missed frames', () => {
  const clock = new FrameClock();
  assert.equal(clock.step(0, 30), 0);
  assert.equal(clock.step(10, 30), null);
  assert.equal(clock.step(20, 60), 0.02);
  assert.equal(clock.step(25, 0), 0.005);
  assert.equal(clock.step(30, 60), 0.005);
  assert.equal(clock.step(2000, 60), 0.08);
  assert.equal(clock.step(2005, 60), null);
  clock.reset();
  assert.equal(clock.step(4000, 60), 0);
  assert.equal(clock.step(4017, 60), 0.017);
});
