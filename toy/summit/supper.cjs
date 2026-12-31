const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');
const { start } = require('./traverse.cjs');

const k = g.kitchen;
const { offset } = k;
function walkForDinner() {
  let { t, p } = start(g.OPEN, 17999);
  let frame = 0;
  const tick = (x, z, jump = false) => {
    g.move(p.body, t, [x, z, jump, false]);
    t.elapsed += g.step;
    if (frame % 5 === 0) {
      g.visit(t, p);
      g.pollWild(t, [p]);
    }
    frame++;
  };
  const rest = (n = 28) => {
    for (let j = 0; j < n; j++) tick(0, 0);
  };
  const walk = (q, tolerance = 0.32) => {
    const guide = new g.Guide();
    const limit = frame + 980 + Math.ceil(g.distance(p.body, q) * 31);
    while (g.distance(p.body, q) > tolerance) {
      const target = guide.point(p.body, q, g.step);
      assert(target);
      const a = g.bearing(p.body, target);
      tick(Math.sin(a) * 0.56, Math.cos(a) * 0.56);
      assert(frame < limit, JSON.stringify({ q, pos: p.body }));
    }
    if (tolerance < 1) rest();
  };
  const path = (from, to) => {
    const id = g.links.findIndex(([a, b]) => (from === a && to === b) || (from === b && to === a));
    const points = g.links[id][0] === from ? g.paths[id] : [...g.paths[id]].reverse();
    for (const q of points) walk(q, 2.96);
  };
  const doAt = (q, event) => {
    walk(q);
    const r = g.use(t, p, true);
    assert.equal(r.kind, event, JSON.stringify({ q, r }));
  };
  const stop = () => {
    const save = g.parseCheckpoint(JSON.stringify(g.checkpoint(t, p)));
    assert(save);
    assert.deepEqual(save.t.trek.supper, t.trek.supper);
    t = save.t;
    p = g.hiker('继续散步', 0, 0, 'host');
    g.restoreBody(t, p, save.guide);
  };
  path(24, 1);
  path(1, 6);
  doAt(offset(k.packet, 0, -2.42), 'take');
  assert.equal(p.hand.item, 'broth');
  stop();
  assert.equal(g.jumpTo(t, p, 0, p).kind, 'fail');
  doAt(offset(k.launch, 0, -2.36), 'brew');
  stop();
  path(6, 7);
  doAt(k.shoals[k.sizeWanted(t.seed)], 'take');
  doAt(offset(k.springPot, 0, 2.72), 'brew');
  rest();
  assert(t.trek.supper.sent[3] > 0);
  path(7, 20);
  path(20, 8);
  path(8, 4);
  for (const i of [6, 5, 4, 3, 2, 1, 0, 7]) walk(k.ladles[i]);
  assert.equal(t.trek.supper.stir, 255);
  assert.equal(t.trek.supper.sent[2], -1);
  path(4, 9);
  for (const q of k.presses) {
    walk(q);
    tick(0, 0, true);
    rest(70);
  }
  assert.equal(t.trek.supper.mash, 7);
  stop();
  path(9, 4);
  path(4, 0);
  path(0, 24);
  const s = t.trek.supper;
  assert(k.arrived(s, 2, t.elapsed) && k.arrived(s, 3, t.elapsed));
  for (const i of [0, 1]) {
    doAt(offset(k.nests[i], 0, 2.4), 'take');
    assert.equal(p.hand.item, k.dishItems[i]);
    doAt(offset(k.seats[k.plateFor(t.seed, i)], 0, 2.54), 'brew');
    assert(!p.hand);
  }
  for (const q of k.sand) doAt(offset(q, 0, 2.2), 'brew');
  assert.equal(s.prints, 0);
  walk(offset(k.sand[2], 3.28, 0));
  walk(offset(k.sand[0], -3.28, 0));
  assert(k.served(s));
  assert.equal(t.toasts, 1);
  assert(!t.lit && !t.trek.docked);
  assert.equal(p.body.rescue, 0);
  stop();
  assert(k.served(t.trek.supper));
  doAt(offset(k.jug, 0, 2.35), 'take');
  assert.equal(p.hand.item, 'tea');
  console.log('Solo on authored trails, no warps, four resumes:', Math.round(p.body.travel), 'm,', (t.elapsed / 60).toFixed(2), 'simulated minutes at 56% input');
}

function migration() {
  const { t, p } = start(7);
  t.trek.marks = 17;
  t.trek.found = 115;
  t.elapsed = 54;
  const spot = g.devices[7].find((q) => q.device === 'stock' && q.item === 'radio');
  t.trek.stock[spot.id] = 59;
  p.hand = g.held('snout', 7, 42);
  const prev = g.checkpoint(t, p);
  prev.chart = 2;
  delete prev.t.trek.supper;
  const next = g.parseCheckpoint(JSON.stringify(prev));
  assert.equal(next.chart, g.chartVersion);
  assert.deepEqual(next.t.trek.supper, k.newSupper());
  assert.equal(next.t.trek.marks, 17);
  assert.equal(next.t.trek.found, 115);
  assert.equal(next.t.trek.stock[spot.id], 59);
  assert.deepEqual(next.guide.hand, p.hand);
  for (const bad of [{ prints: 1 }, { sent: [55, -1, -1, -1] }, { served: 3 }, { stir: 256 }, { refill: [1] }]) {
    next.t.trek.supper = { ...k.newSupper(), ...bad };
    assert.equal(g.parseCheckpoint(JSON.stringify(next)), undefined);
  }
  for (const day of [false, true]) assert.equal(g.expedition(42, day).trek?.supper, undefined);
  console.log('Version 2 stock ids, marks, whistle and visits retained. Invalid supper states rejected.');
}

function delivery() {
  for (let i = 0; i < 3; i++) {
    const { t, p } = start(7, 900 + i);
    const s = t.trek.supper;
    const other = g.hiker('客人', 1, 0, 'other');
    const stand = (q, dz) => g.avatar(offset(q, 0, dz));
    const team = [p, other];
    p.body = g.avatar(k.shoals[i]);
    p.hand = g.held('snout', 7);
    assert.equal(g.wildNear(t, p).offered, 'filefish');
    assert.equal(g.use(t, p, true).kind, 'fail');
    assert.equal(p.hand.item, 'snout');
    p.hand = null;
    assert.equal(g.use(t, p, true).kind, 'take');
    assert.equal(p.hand.n, i);
    p.body = stand(k.springPot, 2.51);
    assert.equal(g.discard(t, p, 0, 0).kind, 'put');
    assert.equal(s.fish, -1);
    assert.equal(p.hand, null);
    const landed = t.drops.find((d) => d.item === 'filefish' && d.n === i);
    assert(landed);
    p.body = g.avatar(landed);
    t.elapsed += 0.55;
    assert.equal(g.use(t, p, true).kind, 'take');
    assert.equal(p.hand.n, i);
    assert(!t.drops.includes(landed));
    p.body = stand(k.springPot, 2.51);
    assert.equal(g.discard(t, p, Math.PI, 0).kind, 'brew');
    assert.equal(s.fish, i);
    assert.equal(s.sent[3], -1);
    p.body = stand(k.packet, -2.45);
    assert.equal(g.use(t, p, true).kind, 'take');
    p.body = stand(k.launch, -2.42);
    assert.equal(g.discard(t, p, 0, 0).kind, 'brew');
    const roster = { op: 'roster', host: p.id, t, crowd: team };
    const before = g.snapshot(roster);
    t.elapsed += 8;
    assert.equal(g.pollWild(t, team), undefined);
    const update = g.update(before, g.snapshot(roster));
    assert(!update?.voyage);
    t.elapsed = s.sent[1] + k.flightTimes[1];
    g.pollWild(t, team);
    assert.equal(s.sent[3], t.elapsed);
    t.elapsed += k.flightTimes[3] + 1;
    other.body = stand(k.nests[1], 2.31);
    p.body = stand(k.nests[1], 2.32);
    assert.equal(g.use(t, p, true).kind, 'take');
    assert.equal(g.use(t, other, false).kind, 'fail');
    p.here = false;
    t.elapsed += 8.2;
    assert.equal(g.use(t, other, false).kind, 'take');
    other.body = stand(k.seats[k.plateFor(t.seed, 1)], 2.35);
    assert.equal(g.discard(t, other, Math.PI, 0).kind, 'brew');
    assert.equal(s.served, 2);
    p.here = true;
    p.body = other.body;
    assert.equal(g.use(t, p, true).kind, 'fail');
    assert.equal(p.hand.item, 'fishpot');
    assert.equal(s.served, 2);
  }
  console.log('All fish sizes, reverse recipe order, gentle drops, courier silence, lost tray replacement and duplicate serving passed.');
}
function papers() {
  const racks = g.devices[7].filter((o) => o.device === 'chart');
  assert.equal(racks.length, 7);
  const horn = g.devices[7].find((q) => q.item === 'horn' && g.distance(q, g.start) < 20);
  assert(g.distance(horn, racks[0]) > 2 * 2.85);
  for (const [i, q] of racks.entries()) {
    const { t, p } = start(g.OPEN, 98);
    t.elapsed = 167;
    p.body = g.avatar(offset(q, 0, -2.22));
    const other = g.hiker('同伴', 2, 0, 'friend');
    other.body = g.avatar(offset(q, 0.74, -2.13));
    p.hand = g.held('snout', 9);
    assert.equal(g.wildNear(t, p).offered, 'map');
    assert.equal(g.use(t, p, true, 'wild', q.id).kind, 'fail');
    assert.equal(p.hand.item, 'snout');
    p.hand = null;
    assert.equal(g.use(t, p, true).kind, 'take');
    const copy = p.hand;
    assert.deepEqual(copy, g.held('map', i, 167));
    assert.equal(g.use(t, other, false, 'wild', q.id).kind, 'fail');
    assert.equal(g.jumpTo(t, p, 0, p).kind, 'fail');
    const save = g.checkpoint(t, p);
    const loaded = g.parseCheckpoint(JSON.stringify(save));
    assert.deepEqual(loaded.guide.hand, copy);
    assert.equal(loaded.t.trek.stock[q.id], 191);
    save.guide.hand.n = 7;
    assert.equal(g.parseCheckpoint(JSON.stringify(save)), undefined);
    other.hand = g.held('egg');
    assert.equal(g.handOver(p, [other], 0).kind, 'fail');
    assert.equal(p.hand, copy);
    other.hand = null;
    assert.equal(g.handOver(p, [other], 0).kind, 'pass');
    assert(p.hand === null && other.hand === copy);
    assert.equal(g.discard(t, other, Math.PI, 0).kind, 'put');
    assert.equal(t.drops.length, 1);
    t.elapsed += 1;
    p.body = g.avatar(t.drops[0]);
    assert.equal(g.use(t, p, true).kind, 'take');
    assert.deepEqual(p.hand, copy);
    assert.equal(t.drops.length, 0);
    t.elapsed = 191;
    assert.equal(g.use(t, other, false, 'wild', q.id).kind, 'take');
    assert.equal(other.hand.n, i);
  }
  console.log('All seven paper origins: one free hand, no duplicate take, saving, passing, dropping and picking up passed.');
}
migration();
papers();
delivery();
walkForDinner();
