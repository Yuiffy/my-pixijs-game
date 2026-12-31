const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');
const { start } = require('./traverse.cjs');

function trailhead() {
  const { t, p } = start(g.OPEN);
  for (let n = 0; n < 28; n++) {
    g.simulate(p.body, t, [0, 1, false, false, 7]);
    t.elapsed += 7 * g.step;
    g.visit(t, p);
    g.pollWild(t, [p]);
  }
  assert.equal(t.trek.orchard[0][0], 1);
  assert.equal(t.trek.found, 1);
  // The supply stumps are solid. Each must have a reachable pickup spot,
  // and neither radio should take over its partner's interaction radius.
  for (const q of g.trailSupplies) {
    let found = false;
    for (let j = 0; j < 8; j++) {
      const angle = (Math.PI * j) / 4;
      const x = q.x + 2.1 * Math.sin(angle);
      const z = q.z + 2.1 * Math.cos(angle);
      if (!g.free(x, z)) continue;
      p.body = g.avatar({ x, z });
      const target = g.wildNear(t, p, true);
      if (target && g.distance(target, q) < 0.01) found = true;
    }
    assert(found, JSON.stringify(q));
    if (q.item === 'radio') {
      const other = g.trailSupplies.filter((o) => o !== q && o.item === q.item && g.distance(o, q) < 10);
      assert.equal(other.length, 1);
      assert(g.distance(q, other[0]) > 5.7);
    }
  }
  console.log('Straight from spawn encounters a fruit, all', g.trailSupplies.length, 'trail stumps reachable');
}

function relay() {
  const { t, p } = start(g.OPEN);
  const first = g.chases[0];
  assert(g.distance(g.start, first.points[0]) < 20);
  assert.equal(g.visit(t, p), undefined);
  assert.equal(t.trek.found, 1);
  // Walk every trail between flowers with normal movement and infrequent
  // polling. The first one starts at the actual arrival point.
  for (const q of g.chases) {
    if (q.id) {
      p.body = g.avatar(q.points[0]);
      p.body.run = 1;
    }
    for (const [i, flower] of q.points.entries()) {
      assert(g.free(flower.x, flower.z));
      for (let n = 0; g.distance(p.body, flower) > 0.5; n++) {
        assert(n < 500, JSON.stringify({ q, i, body: p.body }));
        const a = g.bearing(p.body, flower);
        g.move(p.body, t, [Math.sin(a), Math.cos(a), false, false]);
        t.elapsed += g.step;
        g.visit(t, p);
        if (n % 5 === 0) g.pollWild(t, [p]);
      }
      g.pollWild(t, [p]);
      assert.equal(g.chasePose(t.trek, q, t.elapsed).phase, i + 1);
      assert.equal(p.body.rescue, 0);
    }
    assert.equal(t.trek.marks, 0);
    assert.equal(t.drops.length, 1);
    if (q.id === 0) {
      assert.equal(t.trek.found, 1);
      assert.equal(t.drops[0].n, 700);
    }
    t.elapsed += 1;
    g.use(t, p, true);
    assert.equal(p.hand.item, q.treat);
    assert.equal(t.drops.length, 0);
    p.hand = null;
  }
  console.log(g.chases.length, 'complete solo chases including physical pickups');
}

function flock() {
  const { t, p } = start(g.OPEN);
  delete t.trek.orchard; // saves from before the flowers were introduced
  const q = g.chases[0];
  const team = [p];
  for (let j = 1; j < 32; j++) team.push(g.hiker('鸟', 0, 0, String(j)));
  team.forEach((h, j) => {
    h.body = g.avatar(q.points[Math.min(2, j)]);
  });
  p.hand = g.held('horn');
  team[3].body.rush = 100;
  team[4].body = g.avatar(g.peak);
  team[5].here = false;
  team[6].body.ride = 5;
  // Stationary birds can receive a relay, but can't start looping it.
  assert.equal(g.pollWild(t, team), undefined);
  p.body.run = 1;
  const roster = { op: 'roster', host: p.id, t, crowd: team };
  const before = g.snapshot(roster);
  assert.equal(g.pollWild(t, team).who, p.id);
  p.body.run = 0;
  const delta = g.update(before, g.snapshot(roster));
  assert.deepEqual(delta.voyage, { orchard: { 0: [1, t.elapsed] } });
  t.elapsed += g.hopSeconds * 0.5;
  assert.equal(g.pollWild(t, team), undefined);
  const saved = g.parseCheckpoint(JSON.stringify(g.checkpoint(t, p)));
  const mid = g.chasePose(saved.t.trek, q, saved.t.elapsed);
  assert.equal(mid.phase, 1);
  assert(mid.y > g.ground(mid.x, mid.z) + 5);
  assert.equal(g.fruitPhase(saved.t.trek.orchard[0], saved.t.elapsed + 17), 0);
  t.elapsed += g.hopSeconds;
  assert.equal(g.pollWild(t, team).who, team[1].id);
  assert.equal(g.pollWild(t, team), undefined);
  const beforeGust = g.snapshot(roster);
  t.elapsed += 1;
  const done = g.pollWild(t, team);
  assert.equal(done.who, team[2].id);
  assert.equal(done.i, -1 - q.id);
  assert.equal(p.hand.item, 'horn');
  assert.equal(t.drops.length, 1);
  const gust = g.update(beforeGust, g.snapshot(roster));
  assert.equal(gust.edit.length, 28);
  assert(gust.edit.every(([, change]) => change.body.rush === t.elapsed + g.gustSeconds));
  assert.equal(gust.t.drops.length, 1);
  for (const [i, h] of team.entries()) {
    if (i === 3) assert.equal(h.body.rush, 100);
    else if (i >= 4 && i <= 6) assert.equal(h.body.rush, 0);
    else assert.equal(h.body.rush, t.elapsed + g.gustSeconds);
  }
  t.elapsed += 54;
  assert.equal(g.chasePose(t.trek, q, t.elapsed).phase, 3);
  t.elapsed += 2;
  assert.equal(g.chasePose(t.trek, q, t.elapsed).phase, 0);
  assert.equal(g.pollWild(t, team), undefined);
  console.log('32 birds: shared relay, one reward, boost radius, expiry, save and delta passed');
}

function shortcuts() {
  const { t } = start(g.OPEN);
  for (const q of g.trailSprings) {
    assert(g.free(q.x, q.z), JSON.stringify(q));
    const b = g.avatar(q);
    const a = q.to ? g.bearing(q, q.to) : 0;
    const input = [Math.sin(a), Math.cos(a), false, false];
    g.move(b, t, input);
    if (q.type === 'echo') assert(b.slide > t.elapsed);
    else assert(b.air && b.vy > 0);
    if (!q.to) continue;
    for (let i = 0; i < 180 && b.hops < 2; i++) {
      t.elapsed += g.step;
      g.move(b, t, input);
    }
    assert(b.hops === 2 && g.distance(b, q.to) < 2, JSON.stringify({ q, b }));
  }
  for (const [i, seat] of g.leafSeats.entries()) {
    for (let n = 0; n <= 326; n++) {
      const q = g.leafSeat(g.OPEN, n / 10, i);
      const h = q.y - g.ground(q.x, q.z);
      assert(h > 0.05 && g.free(q.x, q.z, h), JSON.stringify({ seat, n, h, q }));
      if (n === 0 || n === 326) assert(h < 0.3);
    }
  }
  console.log(g.trailSprings.length, 'lifts, crystal pads and linked jumps, plus the 32-seat leaf passed');
}
trailhead();
relay();
flock();
shortcuts();
