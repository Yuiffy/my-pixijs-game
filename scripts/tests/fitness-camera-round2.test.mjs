import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypescriptModule } from './helpers/load-typescript-module.mjs';

const { fitnessCamera, fitnessEdge } = await loadTypescriptModule('src/components/suiFitness/camera.ts');
const e = await loadTypescriptModule('src/components/suiFitness/engine.ts');
const viewport = { width: 390, height: 455, compact: true };

test('desktop and ready screen keep the whole original world', () => {
  const s = e.createFitness(41);
  assert.deepEqual(fitnessCamera(s, viewport), { x: 0, y: 0, width: 1100, height: 700, compact: false });
  e.startFitness(s);
  assert.equal(fitnessCamera(s, { ...viewport, compact: false }).width, 1100);
});

test('phone framing doubles actor size without distorting the measured viewport', () => {
  const s = e.createFitness(41); e.startFitness(s);
  for (const v of [viewport, { width: 320, height: 350, compact: true }, { width: 390, height: 280, compact: true }]) {
    const c = fitnessCamera(s, v);
    assert.ok(c.width <= 560 && c.height <= 700);
    assert.ok(Math.abs(c.width / c.height - v.width / v.height) < 1e-9);
    assert.ok(1100 / c.width > 1.9);
  }
});

test('camera stays within world at all corners and keeps athlete visible after a dash or large step', () => {
  const s = e.createFitness(41); e.startFitness(s);
  let c = fitnessCamera(s, viewport);
  for (const point of [{ x: 22, y: 22 }, { x: 1078, y: 22 }, { x: 1078, y: 678 }, { x: 22, y: 678 }]) {
    s.player = point; c = fitnessCamera(s, viewport, c, 1 / 60);
    assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.width <= 1100 + 1e-9 && c.y + c.height <= 700 + 1e-9);
    assert.ok(point.x >= c.x && point.x <= c.x + c.width && point.y >= c.y && point.y <= c.y + c.height);
  }
});

test('deadzone rejects tiny movement, follow is time based and pause does not drift', () => {
  const s = e.createFitness(41); e.startFitness(s);
  const first = fitnessCamera(s, viewport);
  s.player.x += 10;
  assert.deepEqual(fitnessCamera(s, viewport, first, 0.1), first);
  s.player.x += 100;
  const whole = fitnessCamera(s, viewport, first, 1 / 30);
  const halves = fitnessCamera(s, viewport, fitnessCamera(s, viewport, first, 1 / 60), 1 / 60);
  assert.ok(Math.abs(whole.x - halves.x) < 1e-8);
  assert.deepEqual(fitnessCamera(s, viewport, first, 0), first);
});

test('camera and edge cues never mutate gameplay, and all three stations remain represented', () => {
  const s = e.createFitness(41); e.startFitness(s);
  const before = structuredClone(s);
  const c = fitnessCamera(s, viewport);
  const cues = s.zones.map(zone => fitnessEdge(c, viewport, zone));
  assert.equal(cues.length, 3);
  for (const cue of cues.filter(cue => !cue.inside)) {
    assert.ok(cue.x >= 39 && cue.x <= viewport.width - 39);
    assert.ok(cue.y >= 51 && cue.y <= viewport.height - 51);
  }
  assert.deepEqual(s, before);
});
