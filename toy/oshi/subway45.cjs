// Map fidelity and playability are separate assertions. The source extract
// is optional in the smaller game-only release worktree.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  Game,
  fresh,
  point,
  inside,
  clear,
  floor,
  route,
  range,
  visible,
  slope,
  shaftHalfWidth,
  shafts,
  entries,
  landings,
  mines,
  lowerCrates,
  lifts,
  shops,
  retailLanes,
  hasConcourseCeiling,
  concoursePlates,
  interactDrill,
  pumping,
  walkingDistance,
  streetDistances,
} = require('./sim.cjs');
const source = 'src/components/liuzhou/underground-layout.json';
assert.equal(shafts.length, 20);
assert.equal(shafts.filter((s) => s.source).length, 16);
assert.deepEqual(
  shafts.filter((s) => !s.source).map((s) => s.letter),
  ['D', 'E', 'F', 'T'],
);
assert.equal(new Set(entries.map((q) => q.name)).size, entries.length);
if (fs.existsSync(source)) {
  const u = JSON.parse(fs.readFileSync(source, 'utf-8'));
  assert.equal(u.walks.length, 11);
  assert.equal(u.entrances.length, 16);
  for (const { id, points } of u.entrances) {
    const s = shafts.find((s) => s.source === Number(id));
    assert(s && s.apron && s.runs.length === 2, String(id));
    // For the two diagonal landings preserve the handedness of the turn.
    const [a, b, c] = points;
    const side = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
    assert.equal(Math.sign(s.dx * s.bottom.dz - s.dz * s.bottom.dx), side, s.name);
    for (const [i, f] of s.runs.entries()) {
      const before = points[i],
        after = points[i + 1];
      assert((after[0] - before[0]) * f.dx + (after[1] - before[1]) * f.dz > 0, s.name);
    }
  }
  console.log('Source stair IDs, descending directions and 16 turns verified.');
}
let samples = 0;
function testStep(s, x, z, y) {
  const q = point(x, z, y);
  const name = JSON.stringify([s.letter, q]);
  assert(inside(x, z), name + ' outside');
  assert(Math.abs(slope(x, z) - y) < 0.001, name + ' incline');
  assert(clear(q, 0.37), name + ' blocked');
  assert(Math.abs(floor(x, z, y) - y) < 0.01, name + ' floor');
  assert(!hasConcourseCeiling(x, z), name + ' ceiling');
  samples++;
}
for (const [i, s] of shafts.entries()) {
  for (const f of s.runs)
    for (let j = 1; j < 48; j++) {
      const u = (f.length * j) / 48;
      for (const v of [-1.48, -0.65, 0, 0.65, 1.48])
        testStep(s, f.x + f.dx * u + f.dz * v, f.z + f.dz * u - f.dx * v, f.y - (f.drop * j) / 48);
    }
  if (s.apron) {
    const a = s.apron;
    for (let x = -1.5; x <= 1.5; x += 0.3) for (let z = -1.5; z <= 1.5; z += 0.3) testStep(s, a.x + x, a.z + z, a.y);
    assert(Math.abs(s.runs[0].length + shaftHalfWidth - 10) < 0.01);
  }
  for (const [a, b] of [
    [entries[i], landings[i]],
    [landings[i], entries[i]],
  ]) {
    const path = route(a, b);
    assert(path.length > 10 && path.length < 30, JSON.stringify([s.letter, 'wrong length', path.length]));
    if (s.apron)
      assert(
        path.some((q) => range(q, s.apron) < 2.95),
        s.name,
      );
    assert(
      path.every((q) => clear(q, 0.37)),
      s.name,
    );
  }
  const p = landings[i];
  assert(!visible(p, point(p.x, p.z)), s.name + ' visible through floor');
}
const navigation = [...landings, ...mines, ...lowerCrates, lifts[0]];
for (const q of navigation) {
  assert(clear(q, 0.37) && Math.abs(floor(q.x, q.z, q.y) - q.y) < 0.01, JSON.stringify(q));
}
let routes = 0;
for (const a of landings) {
  const ds = streetDistances(a, navigation);
  for (const [i, b] of navigation.entries()) {
    if (a === b) continue;
    const path = route(a, b);
    assert(path.length > 0 && path.every((p) => p.y < -0.42), JSON.stringify([a, b]));
    assert(Math.abs(ds[i] - walkingDistance(a, path, b)) < 0.5, JSON.stringify([a, b, ds[i]]));
    routes++;
  }
}
const g = new Game(fresh());
const positions = [];
for (const [i, m] of mines.entries()) {
  g.start(3567 + i);
  Object.assign(g.player, m);
  const before = g.actors.length;
  assert(interactDrill(g));
  assert.equal(g.dig.site, i);
  for (let j = 0; j < 3; j++) pumping(g, 7.01);
  assert.equal(g.dig.cycles[i], 3);
  assert.equal(g.actors.length - before, 6);
  for (const a of g.actors.slice(before)) {
    const p = point(a.x, a.z, a.y);
    assert(inside(p.x, p.z) && clear(p, 0.45), JSON.stringify([m.name, p]));
    const path = route(p, m);
    assert(path.length > 1 && path.length < 30, JSON.stringify([m.name, p]));
    positions.push(p);
  }
  assert(interactDrill(g));
  assert.equal(g.dig.completed, 1);
}
assert.equal(shops.length, 46);
assert.equal(retailLanes.length, 8);
const plates = concoursePlates();
const rooms = [
  ...shops.map(({ x, z, w, yaw, district }) => {
    const v = district === 'south';
    const u = x + Math.sin(yaw),
      r = z + Math.cos(yaw);
    const dx = v ? 1 : w * 0.5,
      dz = v ? w * 0.5 : 1;
    return [u - dx, r - dz, u + dx, r + dz];
  }),
  ...retailLanes.map(({ x, z, w, d }) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2]),
  ...plates,
];
for (const [i, [l, n, r, s]] of rooms.entries()) {
  for (const [j, [a, z, u, v]] of rooms.entries()) {
    if (i >= j) continue;
    assert(
      Math.max(l, a) >= Math.min(r, u) - 0.001 || Math.max(n, z) >= Math.min(s, v) - 0.001,
      JSON.stringify(['overlap', rooms[i], rooms[j]]),
    );
  }
  for (let x = l + 0.003; x < r; x += 0.12)
    for (let z = n + 0.003; z < s; z += 0.12) assert(hasConcourseCeiling(x, z), JSON.stringify(['ceiling', x, z]));
}
for (let x = -142.049; x <= 55; x += 0.333)
  for (let z = -174.147; z <= 0; z += 0.333) {
    if (!hasConcourseCeiling(x, z)) continue;
    assert(
      rooms.some(([l, n, r, s]) => x > l && x < r && z > n && z < s),
      JSON.stringify(['gap', x, z]),
    );
  }
console.log({ samples, routes, miningWaves: positions.length, plates: plates.length, shops: shops.length });
