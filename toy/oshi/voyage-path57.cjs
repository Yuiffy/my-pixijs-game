const assert = require('node:assert/strict');
const path = require('node:path');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));

const build = dep('esbuild');

const out = path.resolve('tmp/oshi/voyage-path57.cjs');
build.buildSync({
  stdin: {
    contents: "export * from './voyage-path';export * from './river-jets'",
    resolveDir: path.resolve('toy/oshi'),
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  outfile: out,
});
const { crossing, crossingSeconds, berthZ, excursion, tourSeconds, showX, jetSpan, jetZ } = dep(out);

const hz = 60;
let fastest = 0;
let roll = 0;
let aim = 0;
let quay = Infinity;
let raft = Infinity;
let jump = 0;
let samples = 0;
for (let i = 0; i < 280; i++) {
  const start = (i * 51.29) / 280;
  let prev = crossing(start);
  for (let j = -1; j >= -4; j--) {
    const p = crossing(start + j / hz);
    assert(Math.abs(p.roll - prev.roll) < 0.0006, 'bank jumped in the cruise loop');
    prev = p;
  }
  prev = crossing(start);
  for (let j = 0; j <= (crossingSeconds + 1) * hz; j++) {
    const t = j / hz;
    const p = crossing(start + t, Math.max(0, crossingSeconds - t));
    const d = Math.hypot(p.x - prev.x, p.z - prev.z);
    const yaw = Math.atan2(Math.sin(p.yaw - prev.yaw), Math.cos(p.yaw - prev.yaw));
    fastest = Math.max(fastest, p.speed, d * hz);
    jump = Math.max(jump, Math.abs(p.speed - prev.speed) * hz);
    roll = Math.max(roll, Math.abs(prev.roll - p.roll));
    aim = Math.max(aim, Math.abs(yaw) * hz);
    if (!j) assert(d < 1e-5 && Math.abs(yaw) < 1e-5, 'missed the moving boat');
    if (p.ramp > 0 || p.doors > 0) assert(Math.abs(p.x) < 1e-6 && Math.abs(berthZ - p.z) < 1e-6 && p.speed < 1e-6);
    if (p.ramp > 0.8) assert.equal(p.doors, 1);
    if (t >= crossingSeconds) {
      assert.equal(p.ramp, 1);
      assert.equal(p.speed, 0);
      assert(Math.abs(Math.cos(p.yaw) + 1) < 1e-6);
    }
    const c = Math.cos(p.yaw);
    const s = Math.sin(p.yaw);
    // Slightly wider than the rub rail, tyres and overhanging canopy.
    for (const dx of [-10.93, 0, 10.93]) for (const dz of [-3.38, 3.38]) {
      const x = p.x + c * dx + s * dz;
      const z = p.z - s * dx + c * dz;
      if (Math.abs(x) < 24.6) quay = Math.min(quay, z - 176.45);
      const east = showX - jetSpan / 2 - 1.11;
      raft = Math.min(raft, Math.max(east - x, z - jetZ(x) - 4.11));
      assert(x > -78, 'bridge');
    }
    prev = p;
    samples++;
  }
}
console.log({ samples, fastest, jump, roll, aim, quay, raft });
assert(raft > 0.8 && quay > 0.39, 'ship clipped a fixed structure');
assert(fastest < 13 && jump < 3.5 && aim < 0.85 && roll < 0.008, 'abrupt change in movement');

let previous = crossing(24, 0);
let visits = 0;
let closest = Infinity;
let maxTurn = 0;
let maxSpeed = 0;
for (let j = 0; j <= (tourSeconds + 4) * hz; j++) {
  const t = j / hz;
  const p = excursion(24 + t, t);
  const step = Math.hypot(p.x - previous.x, p.z - previous.z) * hz;
  maxSpeed = Math.max(maxSpeed, step, p.speed);
  maxTurn = Math.max(maxTurn, Math.abs(p.yaw - previous.yaw) * hz);
  assert(Math.abs(step - p.speed) < 0.05);
  if (p.ramp > 0 || p.doors > 0) assert(Math.abs(p.x) < 1e-6 && p.z === berthZ && p.speed === 0, 'cast off before securing gangway');
  if (p.ramp > 0.8) assert.equal(p.doors, 1);
  if (t < 4 || t >= tourSeconds) {
    const berthed = crossing(24 + t, 0);
    for (const k of ['x', 'z', 'y', 'ramp', 'doors', 'pitch', 'roll']) assert(Math.abs(p[k] - berthed[k]) < 1e-6, k);
    assert(Math.abs(Math.cos(p.yaw) + 1) < 1e-6);
  }
  const c = Math.cos(p.yaw);
  const s = Math.sin(p.yaw);
  for (const dx of [-10.93, 0, 10.93]) for (const dz of [-3.38, 3.38]) {
    const x = p.x + c * dx + s * dz;
    const z = p.z - s * dx + c * dz;
    const jets = Math.max(showX - jetSpan / 2 - 1.11 - x, z - jetZ(x) - 4.11);
    closest = Math.min(closest, z - 176.45, x + 78, 284 - z, jets);
  }
  previous = p;
  visits++;
}
console.log({ visits, closest, maxTurn, maxSpeed });
assert(closest > 1 && maxTurn < 0.34 && maxSpeed < 8);
