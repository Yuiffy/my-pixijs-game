// node toy/oshi/camera-turn.cjs [--stress]
// Exercise Game.tick and FollowCamera together. Do not share the sim.cjs bundle.
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('../../tmp/oshi/node_modules/esbuild');

build.buildSync({
  stdin: {
    contents: ['game', 'camera', 'world', 'counter', 'dream', 'mini-plan', 'lock-turn']
      .map(name => `export * from './${name}'`).join('\n'),
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: path.resolve(__dirname, '../../tmp/oshi/night51/keys/turn-sim.cjs'),
});
const {
  Game, fresh, FollowCamera, point, angle, delta, trace, eye, actor, random, clear, floor, visible, move, framing,
  dreamStart, little, tiny, codes, lockTurnRate, weapons,
} = require('../../tmp/oshi/night51/keys/turn-sim.cjs');

const stress = process.argv.includes('--stress');
const rates = [24, 30, 60, 90, 120, 144];
const pi = Math.PI;
const eps = 1e-6;
const stats = { releases: 0, moves: 0, occlusions: 0, strikes: 0, jumps: 0, frames: 0, maxRetraction: 0, maxImpact: 0 };

function tick(g, dt) {
  const n = Math.ceil(60 * dt);
  for (let i = 0; i < n; i++) g.tick(dt / n);
}
// The old 7 m diagonal from (0, -43) fell through the lip of the underpass.
// Keep the full set of angles and distances on the open ground north of it.
function grounded(p) {
  return clear(p) && Math.abs(floor(p.x, p.z, p.y) - p.y) < eps;
}
function encounter(theta, dist, yaw = 0, origin = point(-1, -60)) {
  const g = new Game({ ...fresh(), runs: 3 });
  const p = actor('cookie', origin, 0);
  const king = actor('imp', point(0, -56), 1);
  king.act = 'out';
  const f = actor('nana', point(p.x + Math.sin(theta) * dist, p.z - Math.cos(theta) * dist), 2);
  assert(grounded(p) && grounded(f) && visible(p, f), `bad sightline for ${theta} at ${dist} m`);
  f.yaw = angle(f, p);
  f.brain = 999;
  g.mode = 'raid';
  g.player = p;
  g.actors = [p, king, f];
  g.rng = random(12);
  g.parcel.at = Infinity;
  g.yaw = yaw;
  p.yaw = yaw;
  g.pitch = 0.18;
  return { g, p, f, rig: new FollowCamera() };
}
function follow(g, rig, prev, dt, label) {
  tick(g, dt);
  const c = rig.frame(g, dt, null);
  if (g.lock >= 0) assert(Math.abs(delta(prev.yaw, c.yaw)) <= lockTurnRate * dt + eps, `turn speed ${label}`);
  assert(Math.abs(delta(g.yaw, c.yaw)) < eps, `movement and camera disagree ${label}`);
  return c;
}

// Release partway through acquisition. A fast counter-swipe must take effect
// on the very first frame, even across the -pi/pi boundary or after a pickup.
function release(fps, time, action, theta, yaw = 0) {
  const dt = 1 / fps;
  const { g, p, f, rig } = encounter(theta, 5, yaw);
  const label = [fps, time, action, theta, yaw].join('/');
  for (const x of [-0.8, 0.86]) {
    const a = actor(x < 0 ? 'mofu' : 'sui', point(p.x + x, p.z - 1.3), g.actors.length);
    assert(grounded(a) && visible(p, a), `bad pickup position ${label}`);
    Object.assign(a, { act: 'down', hp: 0, down: 12, downBy: 1 });
    g.actors.push(a);
  }
  const frames = Math.max(1, Math.round(time * fps));
  let c = rig.frame(g, dt, null);
  g.key('KeyQ');
  for (let i = 0; i < frames; i++) {
    c = follow(g, rig, c, dt, label);
    assert.equal(g.lock, f.id, label);
  }
  const turn = delta(yaw, c.yaw);
  assert(Math.abs(turn) > eps, `no acquisition ${label}`);
  if (time >= 0.5) assert(Math.abs(delta(c.yaw, theta)) < 0.055, `late acquisition ${label}`);
  if (action === 'grab') {
    g.key('KeyE');
    assert(g.captive === 'sui' || g.captive === 'mofu', label);
  } else if (action === 'down') Object.assign(f, { act: 'down', down: 12, hp: 0 });
  else g.key('KeyQ');
  const direction = action === 'reverse' ? -Math.sign(turn) : 0;
  for (let i = 0; i < Math.ceil(0.28 * fps); i++) {
    // Repeat the browser test's eight 96 px packets in one frame when crossing
    // the angular seam. Player input may exceed the automatic turn limit.
    const manual = direction * (i === 0 && yaw !== 0 ? 8 * 96 * 0.0026 : 3.6 * dt);
    g.yaw += manual;
    const next = follow(g, rig, c, dt, label);
    assert.equal(g.lock, -1, label);
    assert(Math.abs(delta(c.yaw, next.yaw) - manual) < eps, `residual turn ${label}`);
    c = next;
  }
  stats.releases++;
}

const movement = { W: 0, S: pi, A: -pi / 2, D: pi / 2, WA: -pi / 4, WD: pi / 4, DS: (3 * pi) / 4, AS: (-3 * pi) / 4 };
function travel(fps, theta, keys) {
  const dt = 1 / fps;
  const { g, p, f, rig } = encounter(theta, 7);
  const label = [fps, theta, keys].join('/');
  let c = rig.frame(g, dt, null);
  g.key('KeyQ');
  for (const k of keys) g.keys.add(`Key${k}`);
  // Below 60 Hz a render frame sums several slightly different travel vectors.
  const n = Math.ceil(60 * dt);
  const tolerance = (lockTurnRate * dt * (n - 1)) / (2 * n) + eps;
  for (let i = 0; i < 0.48 * fps; i++) {
    const start = point(p.x, p.z, p.y);
    c = follow(g, rig, c, dt, label);
    assert(grounded(p) && grounded(f) && visible(p, f), `blocked walk ${label}`);
    assert.equal(g.lock, f.id, label);
    assert(Math.abs(delta(angle(start, p), c.yaw + movement[keys])) <= tolerance, `movement ${label}`);
  }
  stats.moves++;
}

// The target walks behind the street stall at (-4, -51). Both actors stay
// on level pavement and in lock range throughout the crossing.
function occlusion(fps) {
  const dt = 1 / fps;
  const { g, p, f, rig } = encounter(0, 6, 0, point(0, -48));
  const label = `stall at ${fps} Hz`;
  let c = rig.frame(g, dt, null);
  g.key('KeyQ');
  assert.equal(g.lock, f.id, label);
  for (let i = 0; i < fps; i++) {
    move(f, -5 * dt, 0);
    const seen = visible(p, f);
    c = follow(g, rig, c, dt, label);
    assert(grounded(f) && Math.abs(f.x + 5 * dt * (i + 1)) < eps, label);
    assert.equal(g.lock, seen ? f.id : -1, label);
  }
  assert(!visible(p, f), label);
  g.key('KeyQ');
  assert.equal(g.lock, -1, label);
  for (let i = 0; i < fps; i++) move(f, 5 * dt, 0);
  follow(g, rig, c, dt, label);
  assert(visible(p, f) && g.lock === -1, label);
  g.key('KeyQ');
  assert.equal(g.lock, f.id, label);
  stats.occlusions++;
}

function strike(fps, theta, key, weapon) {
  const dt = 1 / fps;
  const { g, p, f, rig } = encounter(theta, 2.12);
  const label = [fps, theta, key, weapon].join('/');
  p.weapon = weapon;
  const start = rig.frame(g, dt, null);
  g.key('KeyQ');
  follow(g, rig, start, dt, label);
  if (key === 'counter') {
    f.tech = 'draw';
    g.key('KeyF');
    g.hit(f, p, false);
    g.key('KeyE');
  } else if (key === 'plunge') {
    g.key('Space');
    tick(g, dt);
    g.key('heavy');
  } else g.key(key);
  assert(Math.abs(delta(p.yaw, angle(p, f))) < eps, `attack facing ${label}`);
  for (let i = 0; i < fps * 1.7; i++) {
    tick(g, dt);
    const c = rig.frame(g, dt, framing(g));
    if (p.act === 'idle') assert(Math.abs(delta(c.yaw, g.yaw)) < eps, `after attack ${label}`);
  }
  assert(f.hp < f.max, `missed ${label}`);
  if (key === 'counter') assert(g.save.parries && g.save.ripostes, label);
  stats.strikes++;
}

const jumps = {
  beside: [little(-37, -9, 9), pi],
  drop: [little(5, -23, 18), pi],
  desk: [little(-8, -24, 18), angle(little(-8, -24), codes[0])],
  keyS: [little(-0.3, codes[0].z, 18), pi / 2],
  tea: [little(29, -26.6, 18), pi / 2],
  mic: [little(32, -33, 18), pi / 2],
  bridge: [point(-13, 0, 4.5), 0],
  under: [point(-13, 4), 0],
  entrance: [point(-26, -146, -3.375), pi],
  tunnel: [point(-86, -65, -6), pi],
};
if (stress) Object.assign(jumps, {
  grass: [little(0, 39), 0],
  book: [little(-13, 30, 0.15), -pi / 2],
  climb: [little(-27, 26, 4.65), 0],
  pillow: [little(-41, 1, 9), angle(little(-41, 1), little(-25, -5))],
  wireEast: [little(-25, -5, 9), pi / 2],
  wireNorth: [little(-8, -8, 13.5), 0],
  fan: [little(-7.9, -31, 18), pi / 2],
  keyU: [little(8.72, codes[1].z, 18.23), pi / 2],
  keyI: [little(10.62, codes[2].z, 18.23), pi / 2],
  micPole: [little(45.8, -33, 18), pi],
  street: [point(0, -43), 0],
  corner: [point(8.55, 9.55), -0.78],
  door: [point(-37.34, -26.95), 0.72],
  bridgeRun: [point(-13, 0, 4.5), pi / 2],
  gate: [point(0, -55), pi],
  counter: [point(-26, -40), 0],
  pier: [point(-20.95, 0.41), 0],
  mall: [point(-50, -33, 4.5), 0],
  roof: [point(-41, -31, 9), pi / 2],
  park: [point(-97, 149, -6), -pi / 2],
});

function jump(name, fps, pitch, kind) {
  const [start, yaw] = jumps[name];
  const dt = 1 / fps;
  const label = [name, fps, pitch, kind].join('/');
  const g = new Game({ ...fresh(), runs: 3 });
  if (tiny(start.x)) dreamStart(g, true);
  else {
    g.start(40);
    for (const a of g.actors.slice(1)) a.act = 'out';
  }
  g.rng = random(17);
  const p = g.player;
  Object.assign(p, start);
  g.yaw = yaw;
  p.yaw = yaw;
  g.pitch = pitch;
  assert(grounded(p), `bad start ${label}`);
  const rig = new FollowCamera();
  let lastY = rig.frame(g, dt, null).position.y;
  let lastDy = 0;
  let lastArm = rig.arm;
  if (kind !== 'still') g.keys.add('KeyW');
  if (kind === 'sprint' || kind === 'plunge') g.keys.add('ShiftLeft');
  g.key('Space');
  assert(p.jumping, `failed to jump ${label}`);
  let rest = 0;
  for (let i = 0; i < fps * 4; i++) {
    if (kind === 'plunge' && i === Math.round(0.24 * fps)) g.key('heavy');
    tick(g, dt);
    const { x, y, z, vy, jumping, jumpHigh, landTime } = p;
    const { position } = rig.frame(g, dt, null);
    assert(p.x === x && p.y === y && p.z === z && p.vy === vy && p.jumping === jumping
      && p.jumpHigh === jumpHigh && p.landTime === landTime, `prediction moved player ${label}`);
    assert(trace(eye(p, 1.56), position, 0.041) >= 0.999, `camera obstruction ${label}`);
    const dy = position.y - lastY;
    const impact = landTime > 0 ? Math.abs(dy - lastDy) : 0;
    const retract = lastArm - rig.arm;
    assert(retract <= Math.max(0.5, Math.min(1.12, 48 * dt)), `retraction ${retract} ${label}`);
    assert(impact <= 0.82, `landing jolt ${impact} ${label}`);
    stats.maxRetraction = Math.max(stats.maxRetraction, retract);
    stats.maxImpact = Math.max(stats.maxImpact, impact);
    stats.frames++;
    lastDy = dy;
    lastY = position.y;
    lastArm = rig.arm;
    if (!p.jumping && rest++ > 0.27 * fps) break;
  }
  assert(rest > 0, `did not land ${label}`);
  stats.jumps++;
}

for (const fps of rates) {
  occlusion(fps);
  for (const time of [0.016, 0.05, 0.083, 0.12, 0.2, 0.3, 0.5]) {
    for (const action of ['Q', 'grab', 'down', 'reverse']) {
      for (const theta of [pi, pi * 0.75, pi / 2]) release(fps, time, action, theta);
      for (const sign of [-1, 1]) release(fps, time, action, sign * 2, -sign * (pi - 0.015));
    }
  }
  for (const theta of [pi, pi * 0.75, -pi * 0.75, pi / 2, pi / 4, pi * 0.12]) {
    for (const keys of Object.keys(movement)) travel(fps, theta, keys);
  }
  for (const theta of stress ? [0, pi / 2, pi] : [pi]) {
    for (const key of ['light', 'heavy', 'KeyC', 'counter', 'plunge']) {
      for (const weapon of stress ? weapons.keys() : [0]) strike(fps, theta, key, weapon);
    }
  }
}
for (const name of Object.keys(jumps)) {
  for (const fps of stress ? rates : [60]) {
    for (const pitch of stress ? [-0.09, 0.18, 0.31, 0.52, 0.85, 1.03] : [0.31, 0.85]) {
      for (const kind of ['still', 'walk', 'sprint', 'plunge']) jump(name, fps, pitch, kind);
    }
  }
}
console.log(stats);
