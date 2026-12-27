// From the repo root: node toy/oshi/terrain.cjs [--stress]
// Standalone bundle so concurrent sim.cjs runs cannot change this replay.
const assert = require('node:assert/strict');
const path = require('node:path');
const { createRequire } = require('node:module');

const load = createRequire(path.resolve('tmp/oshi/package.json'));
const build = load('esbuild');
const outfile = path.resolve('tmp/oshi', `terrain-${path.basename(__dirname)}.cjs`);
build.buildSync({
  stdin: {
    contents: ['game', 'arts', 'world', 'relief', 'tunnel', 'dream', 'jump', 'mini-plan', 'octave']
      .map((name) => `export * from './${name}'`)
      .join('\n'),
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile,
});
const {
  Game,
  fresh,
  point,
  little,
  range,
  clear,
  tiny,
  random,
  footRadius,
  altitude,
  datum,
  verticalContact,
  dreamStart,
  shafts,
  ramps,
  stairs,
  origin,
  bars,
  barAt,
  solids,
  parts,
  walkable,
  move,
  gravity,
  actor,
  landingPoint,
  arts,
} = load(outfile);
const stress = process.argv.includes('--stress');
const counts = { steps: 0, edges: 0, ramps: 0, rear: 0, stairs: 0, jumps: 0, notes: 0 };
const at = (p) => [p.x, p.z, p.y].map((n) => +n.toFixed(4)).join(',');
const eps = 1e-6;
assert.equal(footRadius, 0.37);

function scene(q, hz) {
  const g = new Game({ ...fresh(), runs: 3 });
  if (tiny(q.x)) dreamStart(g, true);
  else g.start(40);
  g.rng = random(17);
  g.parcel.at = Infinity;
  for (const a of g.actors.slice(1)) a.act = 'out';
  const p = g.player;
  Object.assign(p, q);
  const label = `${hz} Hz from ${at(q)}`;
  assert(clear(p) && Math.abs(verticalContact(p).ground - p.y) < eps, `invalid start ${label}`);
  const n = Math.ceil(60 / hz);
  function step(frames = 1) {
    for (let i = 0; i < frames * n; i++) {
      const { y } = p;
      const rising = p.vy > 0;
      g.tick(1 / (hz * n));
      if (!rising && p.y > y + 0.31 + eps) assert.fail(`unexpected rise ${label} to ${at(p)}`);
      if (!clear(p)) assert.fail(`embedded ${label} at ${at(p)}`);
      counts.steps++;
    }
  }
  function walk(dx, dz, metres, sprint = false) {
    g.yaw = Math.atan2(dx, -dz);
    g.keys.add('KeyW');
    if (sprint) g.keys.add('ShiftLeft');
    step(Math.round((hz * metres) / (sprint ? 8.6 : 5.15)));
    g.keys.clear();
  }
  function near(dest, radius = 0.2) {
    if (range(p, dest) > radius) assert.fail(`${label} expected ${at(dest)} got ${at(p)}`);
  }
  return { g, p, step, walk, near };
}

// Stop in the last centimetre of the support footprint, then let gravity act.
for (const q of [point(-13, 2.76, 4.5), little(-27.5, 34.36, 4.5), little(5, -20.64, 18)]) {
  const d = (4 * 5.15) / 60;
  const run = scene(point(q.x, q.z - d, q.y), 60);
  run.walk(0, 1, d);
  run.step(120);
  run.near(q, eps);
}
{
  const run = scene(little(-24.7, 26.23, 4.5), 60);
  const d = (2 * 5.15) / 60;
  run.walk(1, 0, d);
  run.step(120);
  run.near(little(-24.7 + d, 26.23, 4.65), eps);
}

for (const s of [...solids, ...parts]) {
  if (!walkable(s) || s.type === 'stair') continue;
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    for (const k of stress ? [0, -0.25, 0.25, -0.45, 0.45] : [0]) {
      const x = s.x + dx * (s.w / 2 + 0.36) + dz * k * s.w;
      const z = s.z + dz * (s.d / 2 + 0.36) + dx * k * s.d;
      const step = 5.15 / 60;
      const p = actor('cookie', point(x - dx * step * 4, z - dz * step * 4, s.y + s.h), 0);
      if (!clear(p) || Math.abs(verticalContact(p).ground - p.y) > eps) continue;
      for (let i = 0; i < 4; i++) {
        move(p, dx * step, dz * step);
        gravity(p, 1 / 60);
      }
      if (Math.hypot(p.x - x, p.z - z) > eps || Math.abs(p.y - s.y - s.h) > 0.035) continue;
      for (let i = 0; i < 120; i++) gravity(p, 1 / 60);
      assert(clear(p) && Math.abs(p.y - s.y - s.h) < eps, `unsupported edge ${at(p)}`);
      counts.edges++;
    }
  }
}
assert(counts.edges >= 50);

for (const hz of stress ? [24, 30, 60, 90, 120, 144] : [60, 144]) {
  for (const { letter, x, z, dx, dz, apron, bottom: b } of shafts) {
    const top = point(x - dx, z - dz);
    const bottom = point(b.x + b.dx * 2, b.z + b.dz * 2, -6);
    for (const sprint of [false, true]) {
      const run = scene(top, hz);
      if (apron) {
        run.walk(dx, dz, 11, sprint);
        run.step(Math.ceil(0.22 * hz));
        run.near(apron);
        run.walk(b.dx, b.dz, 12, sprint);
      } else run.walk(dx, dz, 19, sprint);
      run.step(Math.ceil(0.3 * hz));
      run.near(bottom, 0.3);
      if (apron) {
        run.walk(-b.dx, -b.dz, 12, sprint);
        run.near(apron, 0.3);
        run.walk(-dx, -dz, 11, sprint);
      } else run.walk(-dx, -dz, 19, sprint);
      run.near(top, 0.3);
      counts.ramps++;
    }
    // The older service halls allow walking fully around their straight
    // ramps. The elbow stairwells are enclosed at the back.
    if (apron) continue;
    const rear = scene(bottom, hz);
    if (letter === 'T') {
      // The arcade's east wall meets the stair rim. Its south wall sits
      // directly below the surface approach. Loop around the west side.
      assert(!clear(point(top.x, top.z, -6)));
      rear.walk(1, 0, 3.27);
      rear.near(point(-4.5, bottom.z, -6), 0.1);
      rear.walk(0, 1, 3.27);
      rear.near(point(-4.5, -45.4, -6), 0.1);
      rear.walk(0, -1, 1.55);
      rear.walk(-1, 0, 5.9);
      rear.walk(0, 1, 19);
      rear.near(point(x - 3.27, -28.5, -6), 0.15);
      rear.walk(1, 0, 3.27);
      rear.near(point(x, -28.5, -6), 0.15);
    } else {
      rear.walk(-dz, dx, 3.27);
      rear.walk(-dx, -dz, 19);
      rear.walk(dz, -dx, 3.27);
      rear.near(point(top.x, top.z, -6));
    }
    rear.walk(dx, dz, 1.7);
    rear.near(point(x, z, -6), 0.28);
    counts.rear++;
  }

  for (const s of [...ramps, ...stairs.map((q) => ({ ...q, x: q.x + origin }))]) {
    const { x, z, y, dx, dz } = s;
    const base = point(x - dx * 0.3, z - dz * 0.3, y);
    const run = scene(base, hz);
    run.walk(dx, dz, 12.9);
    run.near(point(x + dx * 12.6, z + dz * 12.6, y + 4.5));
    run.walk(-dx, -dz, 12.9);
    run.step(Math.ceil(0.3 * hz));
    run.near(base);
    counts.stairs++;
  }

  const counter = scene(point(-55.375, -48), hz);
  counter.g.key('Space');
  counter.walk(1, 0, 2.4);
  counter.step(hz);
  assert(Math.abs(counter.p.y - 1.07) < eps);
  for (let j = 0; j < 6; j++) {
    counter.g.key('Space');
    assert(counter.p.jumping);
    let peak = 0;
    for (let i = 0; i < hz; i++) {
      counter.step();
      peak = Math.max(peak, counter.p.y);
    }
    assert(peak + 1.65 <= 4.16 + eps && Math.abs(counter.p.y - 1.07) < eps);
    assert(Math.abs(peak - 2.4908) < 0.001);
    counts.jumps++;
  }
  // The arcade canopy is low enough to stop a jump even at the reference 60 Hz.
  const roof = scene(point(-121, 55, 2.48), hz);
  for (let j = 0; j < 6; j++) {
    roof.g.key('Space');
    assert(roof.p.jumping);
    let peak = 0;
    for (let i = 0; i < hz; i++) {
      roof.step();
      peak = Math.max(peak, roof.p.y);
    }
    assert(peak + 1.65 <= 4.335 + eps && Math.abs(roof.p.jumpHigh - datum(roof.p.x, roof.p.z) + 1.65 - 4.335) < eps);
    assert(Math.abs(roof.p.y - 2.48) < eps);
    counts.jumps++;
  }
  for (const [i, bar] of bars.entries()) {
    // Stay left of the fan housing at the north edge of the final bar.
    const q = point(bar.x - 0.5, bar.z - bar.depth / 2 - footRadius + 0.01, bar.y);
    const run = scene(q, hz);
    run.step(hz);
    run.near(q, eps);
    assert.equal(barAt(run.p), i);
    counts.notes++;
  }
}
// A 1.45 m vent used to change from impassable to climbable at high refresh
// rates. Also check the first jump beside an unsupported stair tread.
const vent = solids.find((s) => s.type === 'vent' && s.x === -38 && s.y === 4.5);
assert(vent && vent.h === 1.45);
const ventEdge = vent.x - vent.w / 2;
const ventStart = point(ventEdge - 1.2, vent.z, vent.y);
for (const hz of stress ? [24, 30, 45, 59, 60, 61, 75, 90, 120, 144, 165, 240] : [60, 144]) {
  for (const q of [
    point(0, -43),
    ventStart,
    point(-47.45, -17, 4.5),
    point(95.65, 43, 4.5),
    point(108.65, 57, 4.5),
    point(109.65, 43, 4.5),
    little(-24.7, 26.23, 4.5),
  ]) {
    const run = scene(q, hz);
    const { g, p } = run;
    g.yaw = Math.PI / 2;
    g.keys.add('KeyW');
    g.key('KeyJ');
    const aim = landingPoint(g);
    assert(aim);
    for (let i = 0; i < 2 * hz && p.jumping; i++) run.step();
    assert(!p.jumping && Math.abs(p.jumpHigh - altitude(q) - 1.4208) < 0.001, `${hz} Hz jump ${at(q)}`);
    assert.equal(p.y, tiny(p.x) ? 0 : q.y);
    if (q === ventStart) assert(Math.abs(p.x - (ventEdge - footRadius)) < 5.15 / hz + eps, 'jump missed the vent');
    run.near(aim, 0.08 + 5.15 / hz);
    counts.jumps++;
  }
}
// A finisher over the waterfront railing must not leave a capturable
// actor hanging in the air. Survivors can also land on the lower planters.
for (const hz of [30, 60, 144]) {
  for (const x of [12, 14]) {
    for (const hp of [1, 500]) {
      const g = new Game(fresh());
      g.start(40);
      g.parcel.at = Infinity;
      const p = g.player;
      const a = actor('sui', point(x, 137.15, 4.5), 1);
      g.actors = [p, a];
      Object.assign(p, point(x, 139, 4.5), { weapon: 4, yaw: 0 });
      Object.assign(a, { hp, immune: 0 });
      g.strike(p, arts[4]);
      for (let t = 0; t < 2 * hz; t++) g.tick(1 / hz);
      assert(a.y < 0 && clear(a), `Quay landing ${hz} Hz ${at(a)}`);
      if (hp === 1) {
        assert.equal(a.act, 'down');
        assert.equal(a.y, verticalContact(a).ground);
      }
    }
  }
}
console.log('Terrain replay passed', counts);
