// Deterministic camera-only replays. Use --baseline to report the old view.ts rig alone.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const build = require('../../tmp/oshi/node_modules/esbuild');

const oldOnly = process.argv.includes('--baseline');
const out = path.resolve('tmp/oshi/camera');
fs.mkdirSync(out, { recursive: true });
const outfile = path.join(out, 'rig.cjs');
build.buildSync({
  stdin: {
    contents: `
      export * from './world';
      export { Game, fresh } from './game';
      export { slope } from './tunnel';
      export { ride, toggleRide } from './mobility';
      export { dreamStart } from './dream';
      ${oldOnly ? '' : "export { FollowCamera } from './camera';"}
    `,
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile,
});
const {
  FollowCamera, Game, fresh, point, eye, range, trace, clear, angle, delta, clamp,
  floor, slope, ride, toggleRide, dreamStart, random, move,
} = require('../../tmp/oshi/camera/rig.cjs');

const pi = Math.PI;

// Ground truth for the old direct, single-ray follow camera.
function original(g) {
  const p = g.player;
  const h = eye(p, p.riding ? 1.78 : 1.56);
  const d = p.riding ? 4.96 + Math.abs(g.mob.speed) * 0.047 : g.lock >= 0 ? 5.2 : 4.3;
  const up = clamp(g.pitch + (g.lock >= 0 ? 0.11 : 0), g.dream ? -0.92 : -0.48, 1.1);
  const x = -Math.sin(g.yaw) * d * Math.cos(up);
  const z = Math.cos(g.yaw) * d * Math.cos(up);
  const y = Math.max(p.y < 0 ? p.y + 0.42 : 0.42, h.y + Math.sin(up) * d + 0.47) - h.y;
  const f = clamp(trace(h, point(h.x + x, h.z + z, h.y + y), 0.17) - 0.015, 0.015, 1);
  return { position: point(h.x + x * f, h.z + z * f, h.y + y * f), yaw: g.yaw, up, body: f > 0.21 };
}

function jump(g, t, dt, desk) {
  if (!t) {
    dreamStart(g, true);
    Object.assign(g.player, desk ? point(518, -24, 18) : point(518, 38));
    g.yaw = desk ? pi : 0;
    g.pitch = 0.2;
    g.keys.add('KeyW');
    g.keys.add('ShiftLeft');
  }
  if (g.time >= 0.19 && !g.jumped) {
    g.key('Space');
    assert(g.player.jumping);
    g.jumped = true;
  }
  const n = Math.ceil(dt * 60);
  for (let i = 0; i < n; i++) g.tick(dt / n);
}
const paths = {
  roomJump(g, t, dt) { jump(g, t, dt, false); },
  deskDrop(g, t, dt) { jump(g, t, dt, true); },
  corner(g, t) {
    Object.assign(g.player, point(8.55, 9.55));
    g.yaw = t * 2 * pi;
  },
  entrance(g, t) {
    Object.assign(g.player, point(-37.34, -22 - 10 * t));
    g.yaw = 0.72;
  },
  pier(g, t) {
    Object.assign(g.player, point(-22.5 + 6 * t, 0.64));
  },
  stairs(g, t) {
    const x = -37 + 18 * t;
    Object.assign(g.player, point(x, 0, floor(x, 0, g.player.y)));
    g.yaw = pi / 2;
  },
  bridge(g, t) {
    Object.assign(g.player, point(-22.4 + 12 * t, 0, 4.5));
    g.pitch = -0.4;
  },
  landing(g, t) {
    const z = -156 + t * 22;
    Object.assign(g.player, point(-26, z, floor(-26, z, g.player.y)));
    g.yaw = pi;
    g.pitch = -0.47;
  },
  bike(g, t) {
    Object.assign(g.player, point(-22.5 + t * 6, 0.28));
    g.player.riding = true;
    g.mob.speed = 18;
    g.yaw = 0.04;
  },
  mount(g, t, dt) {
    if (!t) {
      Object.assign(g.player, point(0, 68));
      g.actors = [g.player];
      g.keys.add('KeyW');
      g.keys.add('ShiftLeft');
    }
    if (t > 0.12 && t < 0.8) {
      if (!g.player.riding) toggleRide(g);
      assert(g.player.riding);
      ride(g, dt);
    } else if (g.player.riding) toggleRide(g);
  },
  roll(g, t) {
    Object.assign(g.player, point(-22.58 + 11 * 0.46 * t * (1 - 0.35 * t), 0.41));
    g.player.act = 'roll';
    g.player.elapsed = t * 0.46;
  },
  orbit(g, t) {
    const a = 2 * pi * t;
    Object.assign(g.player, point(-17 + 2.52 * Math.sin(a), 0.2 + 2.52 * Math.cos(a)));
    Object.assign(g.actors[1], point(-17, 0.2));
    g.lock = 1;
    g.yaw = angle(g.player, g.actors[1]);
  },
  lock(g, t, dt) {
    Object.assign(g.player, point(0, 46));
    Object.assign(g.actors[1], point(0.1, 52));
    g.lock = t > 0.2 && t < 0.8 ? 1 : -1;
    if (g.lock >= 0) g.yaw += delta(g.yaw, angle(g.player, g.actors[1])) * Math.min(1, dt * 14);
  },
  oldSign(g, t) {
    Object.assign(g.player, point(3.6 + t * 4.8, 64.12));
  },
  busStop(g, t) {
    Object.assign(g.player, point(-11.6 + 10.4 * t, 74.3));
  },
  tree(g, t) {
    Object.assign(g.player, point(5.38 + t * 4.2, 58.86));
  },
  gallery(g, t) {
    Object.assign(g.player, point(83.5 + 6 * t, -198.71));
    g.yaw = Math.PI * 2 * t;
  },
};
const durations = {
  roomJump: 1.5,
  deskDrop: 2.8,
  corner: 2.8,
  entrance: 1.6,
  pier: 1.6,
  stairs: 3.2,
  bridge: 2.4,
  landing: 4.4,
  bike: 0.8,
  mount: 2.1,
  roll: 0.46,
  orbit: 3.12,
  lock: 1.4,
  oldSign: 1.5,
  busStop: 2,
  gallery: 2,
  tree: 1.3,
};
function run(name, useOld, fps = 60) {
  const g = new Game(fresh());
  g.start(40);
  g.yaw = 0;
  const cam = useOld ? null : new FollowCamera();
  const dt = 1 / fps;
  const frames = Math.round(durations[name] * fps);
  let prev;
  const m = { frames, cut: 0, pop: 0, inward: 0, outward: 0, stepY: 0, impact: 0, step: 0, yawStep: 0, hidden: 0, changes: 0 };
  for (let i = 0; i <= frames; ++i) {
    paths[name](g, i / frames, dt);
    const p = g.player;
    assert(clear(p), `${name} invalid player at ${JSON.stringify(point(p.x, p.z, p.y))}`);
    const head = eye(p, p.riding ? 1.78 : 1.56);
    const frame = useOld ? original(g) : cam.frame(g, dt, null);
    const pos = frame.position;
    const d = range(head, pos);
    assert(Number.isFinite(d + frame.yaw + frame.up), `${name}: invalid pose`);
    if (name !== 'lock') assert(Math.abs(delta(frame.yaw, g.yaw)) < 1e-5, `${name}: delayed manual yaw`);
    // The old overhead sign is gone. Test both a clean pan across its
    // previous pillars and a real camera obstruction at the new bus stop.
    const arch = name === 'busStop' && p.x > -9.8 && p.x < -3.2 && pos.z >= 76.76;
    if (name === 'oldSign' && !useOld) assert(d > 3.85, 'obsolete southern arch collider');
    const tree = name === 'tree' && Math.abs(p.x - 7.55) < 0.12 && pos.z >= 60.88;
    const sign = name === 'bridge' && pos.z >= 2.49 && pos.y < 5.5;
    const ramp = slope(pos.x, pos.z);
    if (trace(head, pos, 0.041) < 1 || arch || tree || sign || (ramp !== null && pos.y < ramp + 0.041)) m.cut++;
    if (!frame.body) m.hidden++;
    if (prev) {
      if (Math.abs(d - prev.d) > 0.5) m.pop++;
      m.inward = Math.max(m.inward, prev.d - d);
      m.outward = Math.max(m.outward, d - prev.d);
      m.stepY = Math.max(m.stepY, Math.abs(pos.y - prev.pos.y));
      if (p.landTime > 0) m.impact = Math.max(m.impact, Math.abs(pos.y - prev.pos.y - prev.dy));
      m.step = Math.max(m.step, range(pos, prev.pos));
      m.yawStep = Math.max(m.yawStep, (Math.abs(delta(frame.yaw, prev.yaw)) * 180) / pi);
      if (prev.body !== frame.body) m.changes++;
    }
    prev = { d, pos, yaw: frame.yaw, body: frame.body, dy: prev ? pos.y - prev.pos.y : 0 };
  }
  if (g.dream) assert(g.jumped && g.player.y === 0 && !g.player.jumping && m.impact > 0);
  return m;
}

const report = {};
for (const name of Object.keys(paths)) {
  report[name] = { before: run(name, true) };
  if (!oldOnly) report[name].after = run(name, false);
}
const pretty = (n) => Number(n.toFixed(3));
const lines = {};
for (const [name, result] of Object.entries(report)) {
  lines[name] = {};
  for (const k of Object.keys(result.before)) lines[name][k] =
    Object.values(result).map((v) => pretty(v[k])).join('>');
}
console.table(lines);
fs.writeFileSync(path.join(out, 'camera.json'), JSON.stringify(report, null, 2));
if (!oldOnly) {
  for (const [name, { after }] of Object.entries(report)) {
    for (const fps of [24, 30, 60, 90, 120, 144]) {
      const m = fps === 60 ? after : run(name, false, fps);
      assert.equal(m.cut, 0, `${name} cut at ${fps} FPS`);
      if (name === 'lock') assert(m.yawStep * fps <= 574);
    }
    if (['entrance', 'corner', 'pier', 'orbit'].includes(name)) assert.equal(after.pop, 0, name);
    if (['roll', 'bike'].includes(name)) assert(Math.max(after.inward, after.outward) < 0.8, name);
  }
  assert(report.mount.after.step < 0.55);
  assert(report.stairs.after.stepY < 0.07);
  for (const name of ['roomJump', 'deskDrop']) {
    const { before, after } = report[name];
    assert(after.impact < before.impact * 0.6 && after.hidden === 0);
  }
  const cam = new FollowCamera();
  const g = new Game(fresh());
  g.start(40);
  Object.assign(g.player, point(0, 46));
  for (const yaw of [0, pi, 0.5, 5, -3.5]) {
    g.yaw = yaw;
    assert.equal(cam.frame(g, 1 / 144, null).yaw, yaw);
  }
  const shot = { head: eye(g.player, 1.4), amount: 0.45, yaw: 1.23, dist: 3, roll: 0.04 };
  assert.equal(cam.frame(g, 1 / 60, shot).yaw, shot.yaw);
  // C exit, at the back of the upper riser. The incline alone never
  // intersects a cast entering the shaft horizontally from the B1 hall.
  Object.assign(g.player, point(-69.047, -2.679, -6));
  assert(clear(g.player));
  g.yaw = 3.837;
  g.pitch = 0.474;
  g.lock = -1;
  const under = new FollowCamera().frame(g, 1 / 60, null).position;
  assert(under.z > -3 && trace(eye(g.player, 1.56), under, 0.045) === 1);
  console.log('Camera replays, 24–144 FPS, manual flicks and counter framing passed');
}

// Optional broader sweep over actual navigable city, tunnel and bedroom cells.
if (!oldOnly && process.argv.includes('--stress')) {
  const g = new Game(fresh());
  g.start(40);
  const p = g.player;
  const rng = random(7299);
  let frames = 0;
  let ns = 0;
  for (let i = 0; i < 1800; i++) {
    const cam = new FollowCamera();
    const room = i % 12 === 1;
    for (let j = 0; j < 128; j++) {
      const north = !room && i % 8 === 3;
      const east = !room && i % 8 === 2;
      const x = (room ? 512 : east ? 192 : 0) + (rng() - 0.5) * (room ? 101 : east ? 92 : north ? 184 : 142);
      const z = north ? -274 + 110 * rng() : east ? -79 + 224 * rng() - Math.max(0, x - 150) * 0.72 : (rng() - 0.5) * (room ? 97 : 163);
      const y = floor(x, z, i % 6 === 3 ? -6 : rng() < 0.4 ? 0 : rng() < 0.6 ? 4.5 : room ? 18 : 9);
      Object.assign(p, point(x, z, y));
      if (clear(p)) break;
    }
    const yaw = rng() * pi * 2;
    const pitch = -0.48 + 1.51 * rng();
    const rate = 8 * (rng() - 0.5);
    g.lock = i % 7 === 1 ? 1 : -1;
    for (let j = 0; j < 60; j++) {
      g.yaw = yaw + (rate * j) / 60;
      g.pitch = clamp(pitch + Math.sin(j * 0.14) * 0.35, -0.48, 1.03);
      const dir = g.yaw + i * 0.6;
      move(p, Math.cos(dir) * 0.12, Math.sin(dir) * 0.12);
      p.y = Math.max(floor(p.x, p.z, p.y), p.y - 0.15);
      if (!clear(p)) break;
      const start = process.hrtime.bigint();
      const { position } = cam.frame(g, 1 / 60, null);
      ns += Number(process.hrtime.bigint() - start);
      frames++;
      const ramp = slope(position.x, position.z);
      assert(trace(eye(p, 1.56), position, 0.045) === 1);
      assert(ramp === null || position.y >= ramp + 0.04);
    }
  }
  assert(frames > 80000);
  console.log(frames, 'stress frames passed, mean camera time', pretty(ns / frames / 1000), 'µs/frame');
}
