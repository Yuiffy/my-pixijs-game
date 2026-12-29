const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');

const {
  distance,
  bearing,
  expedition,
  arrive,
  hiker,
  ground,
  avatar,
  move,
  visit,
  step,
  origin,
  lengths,
  camps,
  devices,
  clearings,
  hub,
  pollWild,
  free,
  checkpoint,
  restoreBody,
  parseCheckpoint,
} = g;
const now = (t, p, seconds = 0.2) => {
  for (let j = 0; j < Math.round(seconds / step); j++) {
    t.elapsed += step;
    move(p.body, t, [0, 0, false, false]);
    pollWild(t, [p]);
  }
};
const near = (p, q) => {
  p.body = { ...avatar(q), travel: p.body.travel };
};
const start = (day = 0, seed = 24871) => {
  const t = expedition(seed, true);
  const p = hiker('山里的鸟', 0, 0, 'host');
  t.trek = g.beginning(day, seed, 0, new Array(day === 7 ? 0 : day).fill(3));
  arrive(t, p, []);
  return { t, p };
};
function march(day, speed = 0.645) {
  const { p, t } = start(day);
  const b = p.body;
  while (distance(b, camps[day]) > 0.25 && t.elapsed < 1800) {
    const d = Math.min(lengths[day], b.z - origin(day) + 0.76);
    const a = bearing(b, g.pathAt(day, d));
    move(b, t, [Math.sin(a) * speed, Math.cos(a) * speed, false, false]);
    t.elapsed += step;
    visit(t, p);
  }
  assert(t.elapsed < 1800 && b.rescue === 0, JSON.stringify({ day, b }));
  assert.equal(t.trek.found, 255);
  return [Math.round(b.travel), Number((t.elapsed / 60).toFixed(2))];
}
function play(t, p, area) {
  const w = t.trek;
  const { day } = w;
  const items = devices[day].filter((q) => q.area === area);
  const points = g.mechanics[day][area];
  const task = w.tasks[area];
  const { kind } = clearings[day][area];
  const stock = (it, j = 0) => items.find((q) => q.item === it && q.slot === j);
  const act = (q) => {
    near(p, q);
    const n = g.use(t, p, true, 'wild', q.id);
    assert.notEqual(n.kind, 'fail', JSON.stringify({ day, kind, q, n, hand: p.hand, got: g.closest(t, p, true) }));
    t.elapsed += 0.3;
  };
  const order = [2, 0, 1];
  assert.equal(p.hand, null);
  switch (kind) {
    case 'nest':
      act(stock('egg', 1));
      act(points[0]);
      act(stock('egg', 0));
      act(points[0]);
      assert.equal(p.hand.n, 1);
      near(p, points[1]);
      g.discard(t, p, 0, 0);
      break;
    case 'choir':
      for (const [i, q] of points.entries()) {
        const o = items.filter((v) => v.item === 'stone')[i];
        act(o);
        near(p, q);
        g.discard(t, p, 0, 0);
        t.elapsed += 0.5;
        pollWild(t, [p]);
      }
      near(p, hub(day, area));
      now(t, p, 1.6);
      break;
    case 'flight':
      for (const j of order) {
        near(p, points[j]);
        now(t, p, 0.42);
        assert(p.body.air && g.hereBit(task.bits, j));
      }
      break;
    case 'herd':
      for (const j of order) {
        act(points[j]);
        near(p, hub(day, area));
        pollWild(t, [p]);
      }
      break;
    case 'sun':
      for (const j of order) for (let k = 0; k < 6 && task.state[j]; k++) act(points[j]);
      break;
    case 'pitch':
      for (const j of order) {
        act(stock('cone', j));
        assert(g.coneTarget(t, p.body, points[j]));
        const hit = g.discard(t, p, bearing(p.body, points[j]), 0.625);
        assert.notEqual(hit.kind, 'put');
      }
      break;
    case 'picnic':
      for (const j of order) {
        const flavor = g.drinks[g.wantsOf(t, area)[j]];
        act(items.find((q) => q.item === flavor));
        act(points[j]);
      }
      break;
    case 'flow':
      for (let j = 0; j < 3; j++) if (!g.hereBit(task.bits, j)) act(points[j]);
      break;
    case 'fire':
      act(stock('ember'));
      act(points[2]);
      t.elapsed += 61;
      act(points[0]);
      act(points[1]);
      assert(!g.isSolved(w, area));
      act(points[2]);
      g.discard(t, p, 0, 0);
      break;
    default:
      throw Error(kind);
  }
  assert.equal(p.hand, null);
  assert(g.isSolved(w, area), JSON.stringify({ day, kind, task }));
  assert.equal(t.drops.filter((q) => q.item === 'snout' && q.n === 7 + area).length, 1);
  t.elapsed += 2;
}
function complete() {
  const { p, t } = start();
  const team = [p, hiker('粉色', 1, 0, 'pink')];
  for (let day = 0; day < 6; day++) {
    assert.equal(t.trek.day, day);
    if (p.hand) g.discard(t, p, 0, 0);
    for (const q of [...devices[day], ...g.springs[day], ...g.centers[day]]) {
      const solid =
        q.device === 'picnic' || q.device === 'nest' || q.item === 'egg' || (q.device === 'stock' && q.area < 0);
      assert.equal(free(q.x, q.z), !solid, JSON.stringify(q));
      assert.equal(g.dayAt(q.z), day);
      if (solid) {
        // Migrate a pre-collision save without returning to the start.
        const { t: saved, p: h } = start(day);
        near(h, q);
        const previous = checkpoint(saved, h);
        restoreBody(saved, h, previous.guide);
        assert(free(h.body.x, h.body.z) && distance(q, h.body) <= 2.5, JSON.stringify(q));
        const edge = distance(q, h.body);
        const a = bearing(h.body, q);
        for (let k = 0; k < 40; k++) move(h.body, saved, [Math.sin(a), Math.cos(a), false, false]);
        assert(distance(q, h.body) >= edge - 0.251 && free(h.body.x, h.body.z), JSON.stringify(q));
      }
      assert(ground(q.x, q.z) > 0);
    }
    play(t, p, 2);
    near(p, camps[day]);
    assert.equal(g.nextLeg(t, team, p, true).kind, 'fail');
    play(t, p, 0);
    play(t, p, 1);
    near(p, camps[day]);
    assert.equal(g.nextLeg(t, team, p, true).kind, 'fail');
    near(p, hub(day, 1));
    const whistle = g.use(t, p, true);
    assert(whistle.kind === 'take' && p.hand.item === 'snout', JSON.stringify(whistle));
    assert.equal(g.jumpTo(t, p, 0, p).kind, 'fail');
    // The other host's private contents and departed players are never saved.
    t.horn = { end: t.elapsed + 6, text: 'private' };
    team[1].hand = g.held('radio');
    const data = JSON.stringify(checkpoint(t, p, team));
    assert(!/粉色|pink|private|山里的鸟|host/.test(data));
    const read = parseCheckpoint(data);
    assert(read);
    Object.assign(t, read.t);
    restoreBody(t, p, read.guide);
    assert.equal(p.hand.item, 'snout');
    assert(t.drops.some((q) => q.item === 'radio'));
    near(p, camps[day]);
    assert.equal(g.use(t, p, true).kind, 'send');
    assert(g.campReady(t.trek));
    assert.equal(t.cups, 699);
    t.cups = 705; // previous client also counted wilderness tables
    assert.equal(g.nextLeg(t, team, p, true).kind, 'new');
    assert.equal(t.cups, 699);
    assert.equal(p.hand.item, 'flare');
    assert(!team[1].hand);
    assert(distance(p.body, team[1].body) > 1.3);
  }
  assert.equal(t.trek.day, 6);
  assert(!g.wild(t.trek));
  assert.equal(p.body.z, g.camp.z);
  assert.deepEqual(t.trek.previous, [7, 7, 7, 7, 7, 7]);
  console.log(
    '18 clearings, real swaps, shots, timed co-op, saved cargo and six transitions reached the lighthouse island.',
  );
}
function motion() {
  const writer = new g.MotionWriter();
  const reader = new g.MotionReader();
  const people = Array.from({ length: 32 }, (_, i) => hiker('q', 0, 0, String(i)));
  const copy = JSON.parse(JSON.stringify(people));
  for (let tick = 0; tick < 35; tick++) {
    const list = people.map((v, i) => {
      if (tick % 4 === 0) {
        v.body = avatar(g.pathAt((Math.floor(tick / 4) + i) % 6, tick === 0 ? -24 : Math.min(3650, 100 * tick)));
        v.body.travel = 32000 + i;
      } else v.body.z += tick % 2 ? 0.55 : 18;
      return g.sample(v, tick, 3500000 + tick * 995);
    });
    const bytes = writer.frame(list, 0, '0');
    const msg = reader.frame(bytes, copy, '0');
    assert.equal(msg.moved.length, 32);
    for (const a of msg.moved) {
      const v = copy.find((o) => o.id === a[0]);
      g.readPose(v.body, a);
      assert(distance(v.body, people[+v.id].body) < 0.06, JSON.stringify(a));
    }
  }
  console.log('32 slots on all six traverses, wide anchors, teleports and small deltas passed.');
}
function following() {
  for (let day = 0; day < 6; day++) {
    const { t } = start(day);
    let found = 0;
    let stuck = 0;
    const samples = [];
    for (let d = 117; d < g.lengths[day] - 44 && found < 28; d += 9) {
      const o = g
        .obstaclesAt(g.origin(day) + d)
        .find((pt) => Math.abs(pt.x - g.center(day, d)) < 46 && pt.radius > 0.8);
      if (!o) continue;
      const from = { x: o.x, z: o.z - o.radius - 2.62 };
      const goal = { x: o.x, z: o.z + o.radius + 2.63 };
      if (!g.free(from.x, from.z) || !g.free(goal.x, goal.z)) continue;
      found++;
      const b = g.avatar(from);
      const guide = new g.Guide();
      for (let i = 0; i < 570 && g.distance(b, goal) > 0.47; i++) {
        const c = guide.point(b, goal, 1 / 60);
        if (!c) continue;
        const gap = g.distance(b, c);
        const rate = Math.min(1, g.distance(b, goal) / 1.86) / Math.max(0.13, gap);
        g.move(b, t, [(c.x - b.x) * rate, (c.z - b.z) * rate, false, false]);
        t.elapsed += 1 / 60;
      }
      if (g.distance(b, goal) > 0.47) {
        stuck++;
        if (samples.length < 4) samples.push(d);
      }
    }
    assert.equal(found, 28);
    assert.equal(stuck, 0, JSON.stringify({ day, stuck, samples }));
  }

  for (let day = 0; day < 6; day++) {
    const { p, t } = start(day);
    const lost = [];
    const nearBranches = g.lengths[day] - 122;
    let success = 0;
    let skipped = 0;
    let ext = 0;
    for (let i = 0; i < 43; i++) {
      const d = (i / 43) * nearBranches + 64;
      const c = i % 4;
      const off = c === 1 ? g.split(day, d) : c === 3 ? ((i % 7) - 3) * 17 : 0;
      const q = g.pathAt(day, d, off);
      const s = d + ((i % 3) * 49 + 31) * (d < 165 || i % 3 !== 2 ? 1 : -1);
      const dest = g.pathAt(day, s, c === 2 || c === 1 ? g.split(day, s) : 0);
      if (!g.free(q.x, q.z) || !g.free(dest.x, dest.z)) {
        skipped++;
        continue;
      }
      const b = g.avatar(q);
      p.body = b;
      const guide = new g.Guide();
      const limit = Math.ceil(((g.distance(q, dest) * 2 + 34) / 6) * 60);
      let frame = 0;
      for (; frame < limit && g.distance(b, dest) > 0.47; frame++) {
        const next = guide.point(b, dest, step);
        if (!next) break;
        const gap = g.distance(b, next);
        const rate = Math.min(1, g.distance(b, dest) / 1.86) / Math.max(0.13, gap);
        t.elapsed += step;
        g.move(b, t, [(next.x - b.x) * rate, (next.z - b.z) * rate, false, false]);
      }
      if (g.distance(b, dest) > 0.48) lost.push([i, Math.round(g.distance(b, dest))]);
      else {
        success++;
        ext += frame;
      }
    }
    assert.equal(success + skipped, 43, JSON.stringify({ day, lost }));
    assert(ext >= 35000 && success >= 39);
  }
  console.log(
    'Followers got past 168 directly obstructing trunks and boulders. Walkable forks, rock shelves and reversed approaches passed.',
  );
}
function shortcuts() {
  // Test every made-to-measure path with the real fixed-step movement.
  for (const [i, q] of g.springs[1].entries()) {
    if (g.springs[1][i - 1]?.to) continue;
    const { p, t } = start(1);
    p.body = avatar(q);
    p.hand = g.held('snout', 7);
    const b = p.body;
    let links = 1;
    while (g.springs[1][i + links - 1]?.to) links++;
    for (let frame = 0; frame < 1300; frame++) {
      t.elapsed += step;
      move(b, t, [0, 0.645, 0, 0]);
      if (!b.air) break;
    }
    assert.equal(b.hops, links);
    assert.equal(b.rescue, 0);
    assert.equal(p.hand.item, 'snout');
    assert(!b.air && !b.bound);
    const glide = avatar(q);
    for (let frame = 0; frame < 64; frame++) move(glide, t, [0, 0.645, 0, frame > 16]);
    assert(glide.fly && !glide.bound);
  }
  for (const day of [3, 4, 5]) {
    const { t, p } = start(day);
    const routes =
      day === 3
        ? [
            [682, 949, -1],
            [2098, 2332, 1],
            [2442, 2598, -1],
          ]
        : day === 4
          ? [
              [117, 178, -1],
              [924, 1022, 1],
              [1787, 1903, -1],
              [2255, 2379, 1],
              [3191, 3272, -1],
            ]
          : g.iceFaces;
    for (const speed of [0.645, 1]) {
      for (const [a, b, side] of routes) {
        const course = (d) => (day === 5 ? { x: g.iceLine(d), z: origin(day) + d } : g.pathAt(day, d, side * (day === 3 ? 6.4 : 5.89)));
        p.body = avatar(course(a));
        const h = p.body;
        t.elapsed = 0;
        let flight = 0;
        let slide = 0;
        let peak = 0;
        for (let k = 0; k < 4800; k++) {
          const d = h.z - origin(day);
          if (d > b - 0.3) break;
          const target = course(Math.min(b, d + (day === 5 ? 3.28 : 2.17)));
          const yaw = bearing(h, target);
          const diff = h.y - ground(h.x, h.z);
          move(h, t, [Math.sin(yaw) * speed, Math.cos(yaw) * speed, false, day === 3]);
          t.elapsed += step;
          if (h.fly) flight++;
          if (h.slide > t.elapsed) slide++;
          if (k > 120 && day === 3) assert(h.air);
          peak = Math.max(peak, diff);
        }
        assert(h.z - origin(day) > b - 0.32 && h.rescue === 0);
        if (day === 3) assert(peak > 12 && peak < 26 && flight * step > t.elapsed - 1.41);
        else assert(slide * step > t.elapsed * 0.96);
      }
    }
  }
  for (const [day, row] of devices.slice(0, 6).entries()) {
    const props = row.filter((o) => o.area < 0 && o.item);
    for (const q of props) {
      const stop = g.footing(q, Math.PI);
      assert(stop && distance(q, stop) < 2.5 && free(stop.x, stop.z));
      const group = props.filter((o) => distance(q, o) < 42);
      assert(group.length <= 2 && (group.length === 1 || group.every((o) => o.item === 'radio')));
    }
    assert(!g.springs[day].some((q) => q.type === 'cap' && day !== 1));
  }
  console.log(
    'Five linked mushroom paths, three updraft routes, five echo passages, three ice runs, detaching to glide and sparse supply placement passed.',
  );
}
function layouts() {
  const plain = (obj) => JSON.parse(JSON.stringify(obj));
  for (let day = 0; day <= 6; day++) {
    const { p, t } = start(day);
    p.hand = g.held('snout', 7);
    if (day === 6) p.body = avatar(g.camp);
    const crowd = [p];
    for (let i = 1; i < 32; i++) {
      const q = hiker(`Wander ${i}`, i % 8, i % 6, `p${i}`, i % 4, i % 2);
      q.job = i % 3;
      q.body = avatar(day < 6 ? g.pathAt(day, 32 + i * 48) : g.camp);
      q.body.vy = -3.761;
      q.body.y += 7;
      q.body.air = true;
      q.body.bound = true;
      q.here = i % 4 !== 0;
      q.hand = i % 2 ? g.held('tea', i) : null;
      crowd.push(q);
    }
    const full = { op: 'roster', host: p.id, crowd, t };
    assert.deepEqual(plain(g.readRoster(plain(g.leanRoster(full)))), plain(full));
    const decoder = new g.SignalReader();
    const prev = decoder.read(JSON.stringify(full), [], p.id);
    const initial = g.snapshot(full);
    if (day < 6) {
      t.trek.found = 91;
      t.trek.marks = 6;
      t.trek.tasks[1].state[2] = 2;
      t.trek.tasks[0].bits = 3;
      t.trek.stock[2] = 97.8;
    }
    full.crowd.splice(4, 1);
    full.crowd.push(hiker('新来', 3, 4, 'new-guest'));
    const patch = g.update(initial, g.snapshot(full));
    if (day < 6) assert(!patch.t.trek && patch.tasks?.length === 2);
    const next = decoder.read(JSON.stringify(patch), prev.crowd, p.id);
    assert.deepEqual(plain(next.t), plain(full.t));
    assert.deepEqual(plain(next.crowd), plain(full.crowd));
    assert.deepEqual(plain(prev.t), plain(initial.t));
  }
  console.log(
    'Lean 32-player welcomes, deltas, disconnected seats, partial puzzle updates and immutable snapshots validated in every biome.',
  );
}
function stumps() {
  for (const [day, row] of devices.slice(0, 6).entries()) {
    const cache = row.filter((o) => o.item && o.area < 0);
    assert(new Set(cache.map((o) => o.item).filter((i) => g.tools.includes(i))).size <= 3);
    const pair = cache.filter((o) => o.item === 'radio');
    if (pair.length) {
      assert.equal(pair.length, 2);
      assert(distance(pair[0], pair[1]) < 8 && distance(pair[0], pair[1]) > 2 * 2.85);
      for (const q of pair) {
        const d = q.z - origin(day);
        assert(Math.abs(g.split(day, d)) < 0.01);
        assert(Math.abs(g.split(day, d + 95)) > 29);
      }
    }
    let finds = 0;
    for (const q of cache) {
      const d = q.z - origin(day);
      const dx = q.x - g.center(day, d);
      if (Math.abs(dx) > 22) {
        assert(Math.abs(dx - g.split(day, d)) <= 3);
        finds++;
      }
      assert(!free(q.x, q.z) && ground(q.x, q.z) > 0.45);
      const { p, t } = start(day);
      const approach = g.footing(q, Math.PI);
      assert(approach && distance(q, approach) <= 2.5);
      near(p, approach);
      p.hand = null;
      assert.equal(g.use(t, p, true).kind, 'take');
      assert.equal(p.hand.item, q.item);
      p.hand = null;
      assert.notEqual(g.closest(t, p, true)?.index, q.id);
    }
    assert(finds > 0);
  }
  console.log('Every stage has a side-path find, up to three tool types and no hidden or late radio pair.');
}
module.exports = { complete, play, march, start };
if (require.main === module) {
  stumps();
  complete();
  motion();
  shortcuts();
  following();
  layouts();
  for (const day of [0, 2, 5]) {
    const { p, t } = start(day);
    const [port, shore] = g.ports[day];
    p.hand = g.held('snout', 8);
    near(p, port);
    assert.equal(g.use(t, p, true).kind, 'hoist');
    for (let i = 0; i < 32; i++) {
      const a = g.leafSeats[i];
      for (let k = i + 1; k < 32; k++) assert(distance(a, g.leafSeats[k]) > 1.95);
      for (let n = 0; n < 327; n++) {
        const q = g.leafSeat(day, n / 10, i);
        const clearance = q.y - ground(q.x, q.z);
        assert(clearance > 0.45 && free(q.x, q.z, clearance), JSON.stringify({ day, n, i, q, clearance }));
      }
    }
    now(t, p, g.boarding + 9);
    const skipper = { ...p.body };
    move(skipper, t, [0, 0, true, false]);
    assert(skipper.air && !skipper.ride);
    for (let n = 0; n < 70; n++) move(skipper, t, [0, 0.7, false, true]);
    assert(skipper.fly);
    now(t, p, g.crossing - g.boarding + 4);
    assert(distance(p.body, shore) < 0.5 && !p.body.ride);
    assert.equal(p.hand.item, 'snout');
  }
  console.log('Three wind crossings, 32 distinct seats, full ride and independent exits to glide passed.');
  console.table(
    lengths.map((_, day) => {
      const [m, walk] = march(day);
      return { day, m, walk, run: march(day, 1)[1] };
    }),
  );
}
