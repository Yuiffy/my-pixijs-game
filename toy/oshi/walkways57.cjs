// Standalone coverage for the new gate approaches, river terrace, stairs,
// zip lines and the camera beside the water bus. No rendering or wall clock.
const assert = require('node:assert/strict');
const path = require('node:path');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));

const build = dep('esbuild');

const out = path.resolve('tmp/oshi/walkways57.cjs');
build.buildSync({
  stdin: {
    contents: ['game', 'world', 'jump', 'camera', 'roam', 'zip', 'voyage', 'east-plan', 'elevated', 'relief']
      .map((m) => `export * from './${m}'`).join('\n'),
    resolveDir: __dirname,
  },
  outfile: out,
  bundle: true,
  platform: 'node',
  format: 'cjs',
});
const { Game, fresh, point, floor, clear, FollowCamera, roam, links, gateFlights, zips, altitude, bankZ } = dep(out);

const checks = { stairs: 0, paths: 0, zips: 0, cameras: 0 };
const save = fresh();
const original = JSON.stringify(save);
const g = new Game(save, () => assert.fail('roam wrote save'));

const stairs = links.filter((s) => gateFlights.includes(s)
  || (s.x >= 81 && s.x <= 112 && s.z >= 27 && s.z <= 80)
  || (s.x >= -35 && s.x <= 46 && s.z >= 120));
assert.equal(stairs.length, 11);
function visit(q) {
  roam(g);
  Object.assign(g.player, q);
  assert(clear(g.player), JSON.stringify(q));
  return g.player;
}
function leg(from, to, hz, label) {
  const p = visit(from);
  g.yaw = Math.atan2(to.x - p.x, p.z - to.z);
  p.yaw = g.yaw;
  g.keys.add('KeyW');
  g.keys.add('ShiftLeft');
  let prior = altitude(p);
  const length = Math.hypot(p.x - to.x, p.z - to.z);
  let done = false;
  for (let j = 0; j <= Math.ceil(hz * (length / 3 + 1)); j++) {
    g.tick(1 / hz);
    const now = altitude(p);
    assert(Math.abs(now - prior) < 0.33, JSON.stringify([label, from, to, hz, j, now, prior]));
    prior = now;
    const error = Math.hypot(p.x - to.x, p.z - to.z);
    if (error <= 0.16) {
      done = true;
      break;
    }
  }
  g.keys.clear();
  for (let j = 0; j < hz / 3; j++) g.tick(1 / hz);
  const where = [label, from, to, hz, point(p.x, p.z, p.y)];
  assert(done && Math.abs(p.y - to.y) < 0.09 && clear(p), JSON.stringify(where));
  checks[label]++;
}
for (const hz of [30, 60, 144]) {
  for (const { x, z, dx, dz, width, y } of stairs) {
    for (const skew of [-0.19, 0, 0.19]) {
      const ox = x + dz * width * skew;
      const oz = z + dx * width * skew;
      const a = point(ox - 0.7 * dx, oz - 0.7 * dz, y);
      const b = point(ox + 12.69 * dx, oz + 12.69 * dz, y + 4.5);
      leg(a, b, hz, 'stairs');
      leg(b, a, hz, 'stairs');
    }
  }
  for (const [a, b] of [
    [point(-22, 120, 4.5), point(33, 120, 4.5)],
    [point(5, 119, 4.5), point(5, 142.6, 4.5)],
    [point(-6, 141, 4.5), point(16.8, 141, 4.5)],
    [point(190, 46), point(190, 85)],
    [point(190.5, bankZ(190.5, 122)), point(190.5, bankZ(190.5, 149.7), -6)],
    [point(210.5, bankZ(210.5, 122)), point(210.5, bankZ(210.5, 149.7), -6)],
    [point(207, bankZ(207, 149.35), -6), point(243, bankZ(243, 149.35), -6)],
    [point(207, bankZ(207, 151.96), -6), point(243, bankZ(243, 151.96), -6)],
    [point(5, 119), point(5, 151, -6)],
    [point(-16, 150, -6), point(-16, 172, -6)],
    [point(16, 150, -6), point(16, 172, -6)],
    // The two cabins are staggered. Approach the boarding pad along
    // each clear aisle and check both directions past the entrance.
    [point(-16, 172, -6), point(0, 172, -6)],
    [point(-16, 174.38, -6), point(16, 174.38, -6)],
    [point(16, 168, -6), point(0, 168, -6)],
  ]) {
    leg(a, b, hz, 'paths');
    leg(b, a, hz, 'paths');
  }
  for (const i of [4, 5, 6, 7]) {
    const q = zips[i];
    const p = visit(point(q.x, q.z, q.y));
    g.key('KeyH');
    assert(p.zipping, q.name);
    for (let j = 0; j < (q.duration + 1.4) * hz; j++) g.tick(1 / hz);
    assert(!p.zipping && clear(p) && Math.hypot(p.x - q.end.x, p.z - q.end.z) < 0.18, q.name);
    assert(Math.abs(p.y - floor(p.x, p.z, p.y)) < 0.02, q.name);
    checks.zips++;
  }
  const rig = new FollowCamera();
  for (const x of [-5, 0, 5]) {
    visit(point(x, 175.37, -6));
    g.previewArrival = g.time;
    for (let i = 0; i < 144; i++) {
      g.yaw = (Math.PI * i) / 72;
      const pos = rig.frame(g, 1 / hz, null).position;
      assert(pos.z < 177.45, 'camera through a moored hull');
      checks.cameras++;
    }
  }
}
assert.equal(JSON.stringify(save), original);
console.log(checks);
