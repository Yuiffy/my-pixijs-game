const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');
const { play, start } = require('./traverse.cjs');

// Version 1 saves have no chart field. These are real coordinates on
// that island, so this regression does not depend on a second checkout.
function testMigration() {
  const { t, p } = start(7);
  t.trek.marks = 13;
  t.trek.found = 0x16f;
  t.trek.docked = true;
  t.elapsed = 91;
  p.hand = g.held('snout', 12, 4);
  const shell = g.pt(541, -47554);
  g.dropAt(t, g.held('stone', 0, 17), shell, shell, 3, 10);
  const v = g.checkpoint(t, p);
  delete v.chart;
  for (const [i, x, z] of [[24, 0, -47450], [0, -220, -47190], [1, 555, -47550], [23, 0, -43510], [-1, -72.991818, -47303.55718]]) {
    Object.assign(v.guide, { x, z });
    const c = g.parseCheckpoint(JSON.stringify(v));
    assert.equal(c.chart, g.chartVersion);
    assert.equal(c.t.trek.marks, 13);
    assert.equal(c.t.trek.found, 0x16f);
    assert(c.t.trek.docked);
    assert(g.distance(c.t.drops[0], g.mechanics[7][1][0]) < 0.01);
    assert(g.free(c.guide.x, c.guide.z));
    if (i < 0) {
      assert(g.trailGap(c.guide.x, c.guide.z) < 0.1);
      assert(g.distance(c.guide, g.start) > 32 && g.distance(c.guide, g.sites[0]) > 32);
    } else assert(g.distance(c.guide, g.nodes[i]) < 0.01);
    const r = g.hiker('a', 1, 0, 'a');
    g.restoreBody(c.t, r, c.guide);
    assert.equal(r.hand.n, 12);
    assert.deepEqual(g.parseCheckpoint(JSON.stringify(c)), c);
    assert.equal(g.parseCheckpoint(JSON.stringify({ ...c, chart: g.chartVersion + 1 })), undefined);
  }
  console.log('Island migration retains stops, path progress, pressure plates, hand, marks and deposits.');
}
testMigration();
const { t, p } = start(7);
assert.deepEqual(g.expedition(t.seed, 'open').trek, t.trek);
assert.equal(g.distance(p.body, g.start), 0);
assert.equal(g.jumpTo(t, p, 6, p).kind, 'fail');
const lengths = [];
function walk(path, id) {
  const b = g.avatar(path[0]);
  const guide = new g.Guide();
  for (const target of path.slice(1)) {
    let n = 0;
    const max = 500 + Math.ceil(g.distance(b, target) / (5 * g.step));
    while (g.distance(b, target) > 3) {
      const q = guide.point(b, target, g.step);
      assert(q, `missing route ${id}`);
      const a = g.bearing(b, q);
      g.move(b, t, [Math.sin(a), Math.cos(a), false, false]);
      t.elapsed += g.step;
      assert(++n < max, `blocked path ${id} at ${JSON.stringify([b.x, b.z, target])}`);
    }
  }
  assert.equal(b.rescue, 0);
  return b.travel;
}
for (const [i, path] of g.paths.entries()) {
  lengths.push(walk(path, i));
  walk([...path].reverse(), i);
}
console.log('Both ways', lengths.length, 'paths', Math.round(lengths.reduce((a, b) => a + b)), 'm');
walk([g.start, g.xy(55, -629), g.xy(126, -567)], 'off road');
for (const [i, q] of g.stopPoints.entries()) {
  assert(g.free(q.x, q.z));
  p.body = g.avatar(q);
  g.visit(t, p);
  assert(g.hereBit(t.trek.found, i));
}
assert.equal(t.trek.marks, 0);
for (let i = 17; i >= 0; i--) play(t, p, i);
assert.equal(g.doneCount(t.trek.marks), 18);
assert.equal(g.nextLeg(t, [p], p, false).kind, 'fail');
const save = g.parseCheckpoint(JSON.stringify(g.checkpoint(t, p)));
assert.equal(save.t.trek.marks, t.trek.marks);
for (let i = 0; i < 25; i++) assert.notEqual(g.jumpTo(t, p, i, p).kind, 'fail');
p.hand = t.drops.pop();
p.body = g.avatar(g.fires[1]);
g.use(t, p, true);
assert(p.hand);
p.body = g.avatar(g.peak);
assert.equal(g.use(t, p, true).kind, 'send');
assert.equal(g.use(t, p, false).kind, 'fail');
assert.equal(g.use(t, p, true).kind, 'light');
assert.equal(g.use(t, p, true).kind, 'whale');
console.log('18 puzzles in reverse, six camps, 25 return points, save, whistle and whale passed');
