import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypescriptModule } from './helpers/load-typescript-module.mjs';

const { ActionControls } = await loadTypescriptModule('src/components/nightRain/controls.ts');

function mount(t) {
  const previous = {};
  for (const [key, value] of Object.entries({
    document: new EventTarget(), window: new EventTarget(), matchMedia: () => ({ matches: false }),
  })) {
    previous[key] = globalThis[key];
    globalThis[key] = value;
  }
  const camera = { yaw: 1, pitch: 0.2, distance: 4 };
  const requests = [];
  const root = {
    contains: () => true, focus: () => {},
    requestPointerLock(options) {
      requests.push(options);
      if (options?.unadjustedMovement) return Promise.reject(new DOMException('no raw input', 'NotSupportedError'));
      document.pointerLockElement = root;
      document.dispatchEvent(new Event('pointerlockchange'));
      return Promise.resolve();
    },
  };
  document.exitPointerLock = () => {
    document.pointerLockElement = null;
    document.dispatchEvent(new Event('pointerlockchange'));
  };
  let panel = null;
  const controls = new ActionControls({
    root, camera: { current: camera }, state: () => ({ mode: 'playing', paused: false }),
    panel: () => panel, confirming: () => false, showPanel: value => { panel = value; },
    clear: () => {}, queue: () => {},
  });
  const move = (movementX, movementY) => document.dispatchEvent(Object.assign(new Event('mousemove'), { movementX, movementY }));
  t.after(() => {
    controls.dispose();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  return { camera, requests, controls, move, panel: () => panel };
}

test('Night Rain falls back to regular lock, drops a recenter sample, keeps every small step in a fast turn', async t => {
  const { controls, requests, camera, move, panel } = mount(t);
  controls.capture();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requests, [{ unadjustedMovement: true }, undefined]);
  assert(controls.locked);
  for (const [x,y] of [[1250,-605], [257,1], [-8,1024], [NaN,1], [3,Infinity]]) move(x,y);
  assert.deepEqual(camera, { yaw: 1, pitch: .2, distance: 4 });
  for (let i = 0; i < 19; i++) move(88,0);
  assert(Math.abs(camera.yaw - (1 - 19 * 88 * .003)) < 1e-8);
  controls.lookSettings.mouse = 1.5;
  move(0,-10);
  assert(Math.abs(camera.pitch - .155) < 1e-8);
  const before = { ...camera };
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Alt' }));
  move(71,109);
  assert.deepEqual(camera, before);
  assert.equal(panel(), null);
  document.dispatchEvent(Object.assign(new Event('keyup'), { key: 'Alt' }));
  await new Promise(resolve => setImmediate(resolve));
  assert(controls.locked);
  move(940,0);
  assert.deepEqual(camera, before);
  document.exitPointerLock();
  assert.equal(panel(), 'pause');
  move(21,-5);
  assert.deepEqual(camera, before);
});
