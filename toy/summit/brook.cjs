const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');

const { highSpring: high, lowSpring: low, confluence, shoreExit: beach, riverAt, riverNear, step } = g;
const position = (p) => riverNear(p.x, p.z, 10);
const visitor = (at, id = 'host') => {
  const p = g.hiker(id, 0, 0, id);
  p.body = g.avatar(at);
  return p;
};
function open(...sources) {
  const t = g.expedition(17999, 'open');
  t.elapsed = 120;
  for (const i of sources) {
    t.trek.marks = g.addBit(t.trek.marks, i);
    t.trek.tasks[i].bits = 15;
    t.trek.tasks[i].win = 0;
  }
  return t;
}
const save = (t, p) => g.parseCheckpoint(JSON.stringify(g.checkpoint(t, p)));
function channel() {
  assert(beach > 2000 && confluence > 900 && confluence < 1000);
  for (let s = 0; s < beach; s += 0.5) {
    for (const d of [-1, 0, 1]) {
      const p = riverAt(s, d * (riverAt(s).width - 0.4));
      const r = position(p);
      assert(g.free(p.x, p.z), `obstacle at ${s}`);
      assert(Math.abs(r.s - s) < 0.001, `bad inverse at ${s}`);
      assert(g.coast(p.x, p.z) > 20);
    }
  }
  const a = open();
  const b = open(high);
  const c = open(low);
  const wet = (t, p) => !!g.currentAt(t.trek, t.elapsed, p.x, p.z);
  assert(wet(a, riverAt(g.seaSpring + 1)) && !wet(a, riverAt(g.seaSpring - 2)));
  assert(!wet(a, riverAt(23)) && !wet(c, riverAt(23)));
  assert(wet(c, riverAt(confluence + 3)) && !wet(b, riverAt(confluence + 3)));
  const head = riverAt(0);
  assert(!wet(b, g.kitchen.offset(head, -head.dx * 4, -head.dz * 4)));
  assert(!wet(b, riverAt(0.1, 5)) && wet(b, riverAt(3, 5)));
  b.trek.tasks[high].win = b.elapsed;
  assert(wet(b, riverAt(3)) && !wet(b, riverAt(60)));
  b.elapsed += 2;
  assert(wet(b, riverAt(60)));
  const foot = g.avatar(riverAt(60));
  for (let i = 0; i < 80; i++) g.move(foot, b, g.idle());
  assert(!foot.air && foot.travel < 0.01);
  g.move(foot, a, [0, 0, true, false]);
  assert(foot.air && !foot.fly);
  const walker = g.avatar(riverAt(28));
  g.move(walker, g.expedition(17999), [0, 0, true, false]);
  assert(walker.air && !walker.fly);
  console.log('Bed and both banks sampled every half metre, staggered flows and walkable crossings passed.');
}

function stomp(area, slots, initial, result) {
  const t = open();
  const w = t.trek;
  const task = w.tasks[area];
  task.bits = initial;
  const party = slots.map((i, k) => visitor(g.mechanics[g.OPEN][area][i], `p${k}`));
  g.pollWild(t, party);
  assert.equal(task.bits, initial);
  for (let i = 0; i < 90; i++) {
    for (const p of party) g.move(p.body, t, [0, 0, !i, false]);
    t.elapsed += step;
    g.pollWild(t, party);
    if (i < 25) assert.equal(task.bits, initial);
  }
  assert.equal(task.bits, result);
  assert.equal(g.hereBit(w.marks, area), result === 15);
  assert.equal(t.drops.filter((q) => q.item === 'snout').length, Number(result === 15));
  if (result === 15) {
    assert(task.win > 120 && task.win < t.elapsed);
    assert.equal(t.drops.length, 2);
    const [whistle, snack] = t.drops;
    assert(!whistle.raft && snack.raft);
    assert.equal(snack.item, area === high ? 'tea' : 'tarts');
    assert.equal(snack.n, area === high ? 700 : 8);
    t.elapsed += 156;
    const at = g.dropSpot(t, snack);
    assert(Math.abs(position(at).s - (area === high ? confluence : beach)) < 10);
    const receiver = visitor(at, 'bank');
    g.use(t, receiver, true);
    assert.equal(receiver.hand?.item, snack.item);
    if (area === low) {
      const rest = [1, 2, 3].map((i) => visitor(at, String(i)));
      for (let i = 0; i < 4; i++) {
        t.elapsed++;
        assert.equal(g.eat(t, receiver, rest).kind, 'eat');
      }
      assert.equal(t.diners.length, 4);
      assert(!receiver.hand);
    }
    assert.deepEqual(t.drops, [whistle]);
  }
}

function ride(t, start, finish, strategy = 'coast') {
  const b = g.avatar(riverAt(start));
  const before = t.elapsed;
  let s = start;
  for (let i = 0; i < 10500; i++) {
    const r = position(b);
    const aim = g.whitewater(s + 8);
    const side = strategy === 'foam' ? Math.max(-1, Math.min(1, (aim - r.side) * 0.96)) : Number(strategy) || 0;
    const go = strategy === 'foam' ? 1 : 0;
    g.move(b, t, [go * r.dx + side * r.dz, go * r.dz - side * r.dx, !i, false]);
    t.elapsed += step;
    const next = position(b);
    assert(next && next.s > s, `stalled at ${s}`);
    s = next.s;
    if (!b.air) break;
    assert(b.fly && b.vy === 0 && Math.abs(b.safeX - b.x) < 0.001 && Math.abs(b.safeZ - b.z) < 0.001);
  }
  assert(!b.fly && !b.air && !b.rescue);
  assert(Math.abs(s - finish) < 0.002);
  return t.elapsed - before;
}
function rapids() {
  for (const area of [high, low]) {
    stomp(area, [1], 9, 15);
    stomp(area, [0, 1], 10, 15);
    stomp(area, [0, 0], 9, 10);
  }
  ride(open(), g.seaSpring + 3, beach);
  ride(open(high), 4, confluence);
  ride(open(low), confluence + 1, beach);
  const coast = ride(open(high, low), 4, beach);
  const foam = ride(open(high, low), 4, beach, 'foam');
  assert(coast > 100 && foam > 60 && foam < 0.8 * coast);
  for (const k of [-1, 1]) ride(open(high, low), 4, beach, k);
  const t = open(high);
  const p = riverAt(240);
  const b = g.avatar(p);
  for (let i = 0; i < 110; i++) {
    g.move(b, t, [p.dz, -p.dx, i === 0 || i === 24, false]);
    if (i === 3) assert(b.fly);
    if (i >= 24) assert(!b.fly);
    t.elapsed += step;
  }
  assert(!b.air && !b.rescue && !g.currentAt(t.trek, t.elapsed, b.x, b.z));
  console.log(
    'Paired stomps, four routes, both banks and exit passed. Coasting',
    coast.toFixed(1),
    's, foam',
    foam.toFixed(1),
    's.',
  );
}

function follow() {
  const t = open(high, low);
  const leader = g.avatar(riverAt(22));
  const party = Array.from({ length: 7 }, (_, i) => ({
    b: g.avatar(riverAt(19 - (i % 2) * 2, (i - 3) * 1.1)),
    assist: new g.FollowStream(),
  }));
  for (let i = 0; i < 7500; i++) {
    t.elapsed += step;
    g.move(leader, t, [0, 0, !i, false]);
    party.forEach(({ b, assist }, k) => {
      g.move(b, t, assist.steer(t, b, leader, k) || g.idle());
    });
    if (!leader.air && party.every(({ b }) => !b.air)) break;
    if (leader.air && i > 90) {
      const front = party[0].b;
      assert(g.distance(leader, front) > 2.5);
      assert(position(leader).s > position(front).s);
    }
  }
  for (const b of [leader, ...party.map((q) => q.b)]) {
    assert(!b.air && Math.abs(position(b).s - beach) < 0.05 && !b.rescue);
  }
  console.log('Leader and seven followers finished the course without passing through the leader.');
}

function raft() {
  const t = open(high);
  const p = visitor(riverAt(confluence - 25));
  p.hand = g.held('tea', 700, t.elapsed);
  g.discard(t, p, 0, 0);
  const [d] = t.drops;
  assert(d.raft && !p.hand && !g.drifting(t, d));
  const payload = JSON.stringify(d);
  t.elapsed += 20;
  const wait = position(g.dropSpot(t, d)).s;
  assert(wait < confluence && wait > confluence - 10);
  t.elapsed += 175;
  assert.equal(position(g.dropSpot(t, d)).s, wait);
  const copy = save(t, p);
  assert(copy && copy.t.drops.length === 1);
  assert.deepEqual(g.dropPosition(copy.t, copy.t.drops[0]), g.dropPosition(t, d));
  t.trek.marks = g.addBit(t.trek.marks, low);
  t.trek.tasks[low].win = t.elapsed;
  t.elapsed += 10;
  assert(position(g.dropSpot(t, d)).s > confluence + 64);
  assert.equal(JSON.stringify(d), payload);
  assert(!p.hand && g.use(t, p, true, 'carry', d.uid).kind === 'fail');
  t.elapsed += 190;
  const q = g.dropSpot(t, d);
  assert(position(q).s > beach - 10 && position(q).s < beach);
  p.body = g.avatar(q);
  g.use(t, p, true);
  assert.equal(p.hand?.n, 700);
  assert(!t.drops.length);
  const dry = open();
  p.body = g.avatar(riverAt(320));
  g.discard(dry, p, 0, 0);
  const [tea] = dry.drops;
  assert(tea.raft);
  dry.elapsed += 100;
  assert.equal(g.dropSpot(dry, tea), tea);
  dry.trek.marks = g.addBit(dry.trek.marks, high);
  dry.trek.tasks[high].win = dry.elapsed;
  dry.elapsed += 9;
  assert.equal(g.dropSpot(dry, tea), tea);
  dry.elapsed += 5;
  assert(position(g.dropSpot(dry, tea)).s > 345);
  for (const kind of ['stone', 'chicken', 'soup', 'oilpot', 'fishpot']) {
    p.hand = g.held(kind);
    g.discard(dry, p, 0, 0);
    const heavy = dry.drops.at(-1);
    assert(!heavy.raft && g.dropSpot(dry, heavy) === heavy);
  }
  const old = g.checkpoint(dry, p);
  old.chart = 3;
  old.t.trek.supper.built = 1;
  old.t.trek.supper.prints = 1;
  old.t.trek.stock[151] = 50;
  delete old.t.trek.pressedLeaves;
  delete old.t.drops[0].raft;
  const updated = g.parseCheckpoint(JSON.stringify(old));
  assert.equal(updated.chart, g.chartVersion);
  assert.deepEqual(updated.t.trek.supper, old.t.trek.supper);
  assert.equal(updated.t.trek.stock[151], 50);
  assert.equal(updated.t.trek.pressedLeaves, 0);
  const still = updated.t.drops[0];
  assert.equal(g.dropSpot(updated.t, still), still);
  assert.equal(g.parseCheckpoint(JSON.stringify({ ...old, chart: g.chartVersion + 1 })), undefined);
  console.log('Held tea, both waves, waiting and catch, stable packets, heavy items and chart 3 migration passed.');
}
function pairs() {
  assert.equal(g.twins.length, 4);
  for (const q of g.twins) {
    const t = open();
    const [a, b] = q.leaves;
    assert(g.free(a.x, a.z) && g.free(b.x, b.z));
    assert(g.trailGap(q.stone.x, q.stone.z) > 3);
    const p = visitor(a);
    const friend = visitor(b, 'guest');
    const party = [p, friend];
    g.pollWild(t, [p]);
    assert.equal(g.leafBoost(t, a), 14.2);
    assert.equal(g.leafBoost(t, b), 35);
    g.pollWild(t, party);
    assert.equal(t.trek.pressedLeaves, 3 * 4 ** q.i);
    assert.equal(save(t, p).t.trek.pressedLeaves, 0);
    g.move(p.body, t, [0, 0, true, false]);
    t.elapsed += 0.35;
    g.pollWild(t, party);
    g.move(friend.body, t, [0, 0, true, false]);
    for (const u of party) assert(u.body.vy > 33);
    t.elapsed += 0.52;
    g.pollWild(t, party);
    assert.equal(t.trek.pressedLeaves, 0);
    p.body = g.avatar(a);
    p.hand = g.held('stone');
    g.discard(t, p, g.bearing(a, b), 0);
    g.pollWild(t, []);
    assert.equal(t.trek.pressedLeaves, 0);
    t.elapsed += 0.31;
    g.pollWild(t, []);
    assert.equal(g.leafBoost(t, b), 35);
    const stored = save(t, p);
    assert.equal(stored.t.trek.pressedLeaves, 2 ** a.id);
    g.use(t, p, true);
    assert.equal(p.hand?.item, 'stone');
    g.pollWild(t, []);
    assert.equal(g.leafBoost(t, b), 35);
    t.elapsed += 0.55;
    g.pollWild(t, []);
    assert.equal(g.leafBoost(t, b), 14.2);
    assert.equal(g.leafBoost(g.expedition(42), b), 0);
  }
  console.log(
    'Four pairs: solo, two players, delayed takeoff, no phantom passengers, saved stone and retrieval passed.',
  );
}
function packets() {
  // Exercise every short form and both longer stride tags, including the
  // signed boundaries and zero-crossing of the 64-step facing angle.
  const actor = visitor(riverAt(203));
  const fields = { ...g.sample(actor, 0, 0), mode: 2, run: 11, simple: false, surface: true };
  const turns = 64 / (Math.PI * 2);
  const at = (x, z) => Math.round((g.ground(x / 16, z / 16) + 0.13) * 16);
  fields.y = at(fields.x, fields.z);
  const seen = new Set();
  for (const dx of [-511, -128, -127, -65, -64, -1, 0, 1, 63, 64, 127, 128, 511]) {
    for (const dz of [-511, -127, -1, 0, 1, 127, 511]) {
      if (!dx && !dz) continue;
      for (let k = -4; k <= 4; k++) {
        const writer = new g.MotionWriter();
        const reader = new g.MotionReader();
        const frame = (q) => {
          const data = writer.frame([q], 0, q.id);
          return [reader.frame(data, [actor], q.id).moved[0], data.length];
        };
        frame(fields);
        const x = fields.x + dx;
        const z = fields.z + dz;
        const y = at(x, z);
        const angle = (Math.round(Math.atan2(dx, dz) * turns) + k + 64) % 64;
        const [msg, n] = frame({ ...fields, x, z, y, angle, ack: 1, stamp: 122 });
        const short = Math.max(Math.abs(dx), Math.abs(dz)) <= 127;
        const form = Math.abs(k) <= 3 ? (short ? 3 : 4) : short ? 4 : 10;
        assert.equal(n, 4 + form);
        assert.deepEqual(msg.slice(1, 5), [1, x * 6.25, y * 6.25, z * 6.25]);
        assert(Math.round((msg[5] * turns) / 100) === angle && msg[7] === 2);
        seen.add(form);
      }
    }
  }
  assert.deepEqual(
    [...seen].sort((a, b) => a - b),
    [3, 4, 10],
  );
  const t = open(high, low);
  const players = Array.from({ length: 32 }, (_, i) => visitor(riverAt(9 + 2.31 * i, (i % 7) - 3), String(i)));
  const writer = new g.MotionWriter();
  const raw = new g.MotionWriter();
  const reader = new g.MotionReader();
  let size = 0;
  let control = 0;
  let messages = 0;
  for (let tick = 0; tick < 610; tick++) {
    for (let j = 0; j < 12; j++) {
      players.forEach(({ body }, i) => {
        const act = (!tick || tick === 591) && !j;
        g.move(body, t, [Math.sin(i + tick * 0.27) * 0.3, Math.cos(i + tick * 0.19) * 0.2, act, false]);
      });
      t.elapsed += step;
    }
    if (tick === 213) {
      writer.reset();
      raw.reset();
      reader.reset();
    }
    const samples = players.map((p) => g.sample(p, tick, tick * 200));
    const next = writer.frame(samples, 0, '1');
    const previous = raw.frame(
      samples.map((q) => ({ ...q, surface: false })),
      0,
      '1',
    );
    size += next.length;
    control += previous.length;
    const decoded = reader.frame(next, players, '0');
    for (const q of decoded.moved) {
      const s = samples[Number(q[0])];
      assert(Math.abs(q[2] / 6.25 - s.x) < 0.001 && Math.abs(q[4] / 6.25 - s.z) < 0.001);
      assert(Math.abs(q[3] / 6.25 - s.y) <= (s.simple ? 2 : 0));
      assert.equal(Math.round((q[5] * turns) / 100), s.angle);
      assert.equal(q[7], s.mode);
      if (q[0] === '0') {
        assert.equal(q[1], tick);
        assert.equal(q[9], s.travel);
      }
      messages++;
    }
  }
  assert(size < control * 0.8);
  console.log(messages, 'poses checked, same updates, movement bytes', control, '->', size);
}

channel();
rapids();
follow();
raft();
pairs();
packets();
