const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const path = require('node:path');
const fs = require('node:fs');

const dir = path.resolve(__dirname, '../../tmp/summit');
fs.mkdirSync(dir, { recursive: true });
const bundlePath = path.join(dir, 'logic.cjs');
esbuild.buildSync({
  stdin: {
    contents:
      "export * from './island';export * from './walk';export * from './guide';export * from './things';export * from './fruit'; export * from './wire';export * from './saddle';export * from './motion';export * from './range';export * from './atlas';export * from './wayside';export * from './leafride'; export * from './routebook'; export * from './wildplay'; export * from './checkpoint';export * from './snapshot';export * from './brook'; export * from './leaves'; export * from './skim'; export * from './drift'; export * as kitchen from './supper';",
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  outfile: bundlePath,
});
const game = module.require(bundlePath);
const { expedition, hiker, count, move, near, use, visit, distance, keepsakes, Guide, bearing, avatar } = game;
const { ground, onBridge, free, shelters, bells, drums, launchers, cables, summit, gate, camp } = game;
function march(t, p, end, speed = 1, dt = game.step, stop = 0.8) {
  const guide = new Guide();
  const { body } = p;
  let last = Infinity;
  let noChange = 0;
  for (let n = 0; n < 24000; n++) {
    const d = distance(body, end);
    if (d < stop) {
      return n * dt;
    }
    const next = guide.point(body, end, dt);
    assert(next, JSON.stringify({ body, end, t, last }));
    const a = bearing(body, next);
    move(body, t, [Math.sin(a) * speed, Math.cos(a) * speed, false, false], dt);
    visit(t, p);
    t.elapsed += dt;
    assert(game.legal(body.x, body.z));
    assert(Number.isFinite(body.y));
    if (Math.abs(last - d) < 0.00005) {
      noChange++;
    } else {
      noChange = 0;
    }
    if (noChange > 2 / dt) {
      break;
    }
    last = d;
  }
  assert.fail(JSON.stringify({ body, end, path: guide.path.slice(0, 3) }));
}
function stand(p, t, n = 220) {
  for (let k = 0; k < n; k++) {
    move(p.body, t, [0, 0, false, false]);
    t.elapsed += game.step;
  }
}
function test() {
  const t = expedition(123);
  const p = hiker('云朵', 0, 0);
  for (const q of [
    ...shelters,
    ...keepsakes,
    ...bells,
    ...drums,
    ...launchers,
    ...launchers.map((a) => a.to),
    ...cables.flat(),
  ]) {
    assert(free(q.x, q.z), JSON.stringify(q));
    assert(ground(q.x, q.z) > 2);
  }
  const sec = march(t, p, summit);
  assert.equal(t.finds, 0);
  assert.equal(t.lit, false);
  assert.equal(use(t, p, false).kind, 'fail');
  assert.equal(use(t, p, true).kind, 'fail');
  t.sent = 3;
  t.drafted = 3;
  assert.equal(use(t, p, true).kind, 'light');
  console.log(
    'Walk straight from camp without doing any quests',
    Math.round(sec),
    'seconds',
    Math.round(p.body.travel),
    'm',
  );
  assert.equal(use(t, p, true).kind, 'whale');
  stand(p, t, 4020);
  assert(p.body.z < 100 && p.body.y > 35);
  move(p.body, t, [0, 0, true, true]);
  assert(p.body.air && !p.body.ride);
  p.hand = game.held('flare');
  assert.equal(game.tag(t, p, false, 'flare').kind, 'fail');
  assert.equal(game.tag(t, p, true, 'flare').kind, 'flare');
  assert.equal(game.tag(t, p, true, 'flare').kind, 'fail');
  p.body = avatar(gate);
  for (let j = 0; j < 120; j++) {
    move(p.body, t, [0.75, 1, false, false]);
  }
  assert(onBridge(p.body.x, p.body.z));
  p.body = avatar(camp);
  for (const q of keepsakes) {
    march(t, p, q);
    stand(p, t);
    const found = use(t, p, true);
    assert.equal(found.kind, 'find', JSON.stringify([q, found, p.body]));
    assert.equal(use(t, p, true).kind, 'fail');
  }
  assert.equal(count(t.finds), keepsakes.length);
  for (const q of [...shelters].reverse()) {
    march(t, p, q);
  }
  assert.equal(count(t.camps), shelters.length);
  for (const o of game.objects) {
    if (o.kind !== 'zip' && o.kind !== 'rocket') {
      continue;
    }
    p.body = avatar(o);
    assert.equal(near(t, p.body).kind, o.kind);
    assert.equal(use(t, p, false).kind, o.kind);
    stand(p, t, 550);
    const q = o.kind === 'zip' ? cables[Math.floor(o.index / 2)][1 - (o.index % 2)] : launchers[o.index].to;
    assert(distance(p.body, q) < 0.1 && !p.body.ride && !p.body.air, JSON.stringify([o, q, p.body]));
  }
  for (const direction of [bells, [...bells].reverse()]) {
    const solo = expedition(212);
    const walker = hiker('山雀', 1, 0);
    walker.body = avatar(direction[0]);
    for (const q of direction) {
      march(solo, walker, q, 0.645);
      stand(walker, solo, 26);
      assert(['chime', 'festival'].includes(use(solo, walker, false).kind));
    }
    assert.equal(solo.festival, solo.elapsed);
    assert.equal(solo.chimeSeconds, game.soloChimeClock);
    console.log('Walked all three chimes without sprinting in', solo.elapsed.toFixed(1), 'seconds');
  }
  const bell = (i, seats = 3) => {
    p.body = avatar(bells[i]);
    return use(t, p, false, 'chime', i, undefined, seats).kind;
  };
  bell(0);
  t.elapsed += 5;
  bell(1, 1);
  t.elapsed += 5.2;
  assert.equal(bell(2, 1), 'chime');
  assert.equal(t.chimeSeconds, game.chimeClock);
  t.elapsed += 12;
  assert.equal(bell(0, 1), 'chime', 'a longer attempt cannot revive expired notes');
  assert.equal(t.chimeSeconds, game.soloChimeClock);
  t.elapsed += 23;
  bell(0);
  bell(1);
  assert.equal(bell(2), 'festival');
  assert.equal(t.festival, t.elapsed);
  p.body = avatar(camp);
  assert.equal(game.toss(t, p, 0).kind, 'fail');
  p.hand = game.held('cloud');
  assert.equal(game.toss(t, p, 0).kind, 'puff');
  assert.equal(game.toss(t, p, 0).kind, 'fail');
  const rider = hiker('行者', 1, 0);
  for (let j = 0; j < 100; j++) {
    move(rider.body, t, [0, 1, false, false]);
    t.elapsed += game.step;
  }
  assert(rider.body.air && rider.body.hops === 1);
  p.body = avatar(game.lifts[0]);
  let flew = false;
  for (let j = 0; j < 650; j++) {
    move(p.body, t, [0.8, 0, false, true]);
    if (p.body.fly) {
      flew = true;
    }
  }
  assert(flew);
  p.body = avatar(game.pt(1, 153));
  for (let j = 0; j < 160; j++) {
    move(p.body, t, [0, 1, j === 0, false]);
  }
  assert(p.body.rescue && game.legal(p.body.x, p.body.z));
  console.log(
    'All finds, camps, whale ride, flight, cloud gift, lanterns, 8 trolley trips, 6 launchers, recovery and permissions passed.',
  );
}
function meal() {
  const a = hiker('圆仔', 1, 0, 'a');
  const b = hiker('团团', 4, 0, 'b');
  const t = expedition(7);
  const stepTo = (p, point) => {
    p.body = avatar(point);
    t.elapsed += 1;
  };
  const pick = (p, point, type) => {
    stepTo(p, point);
    const n = use(t, p, true);
    assert.equal(n.kind, type, JSON.stringify({ point, t, n, p }));
  };
  pick(a, game.stalls[0], 'take');
  assert.equal(t.cups, 700);
  pick(a, game.stalls[1], 'fail');
  assert.equal(a.hand.item, 'tea');
  assert.equal(game.eat(t, a, []).kind, 'eat');
  move(a.body, t, [0, 0, true, false]);
  assert(a.body.extra);
  move(a.body, t, [0, 0, true, false]);
  assert(!a.body.extra);
  pick(a, game.pearlSpot, 'take');
  game.discard(t, a, 0, 0.62);
  assert(game.hasBit(t.drafted, 0));
  pick(a, game.prizes[0], 'take');
  assert.equal(a.hand.item, 'snout');
  const firstWhistle = a.hand;
  assert.equal(game.squeak(t, b, 0).kind, 'fail');
  const reply = game.squeak(t, a, 1.3);
  assert.equal(reply.kind, 'oink');
  assert.equal(reply.i, 0);
  assert.equal(a.mood, 9);
  assert.equal(a.hand, firstWhistle);
  assert.equal(game.squeak(t, a, 1.3), undefined);
  assert.equal(game.jumpTo(t, a, 0, a).kind, 'fail');
  stepTo(b, a.body);
  assert.equal(game.handOver(a, [a, b], 0).kind, 'pass');
  assert(!a.hand && b.hand.item === 'snout');
  game.discard(t, b, 0, 0);
  const p = t.drops[0];
  pick(a, p, 'take');
  pick(b, p, 'fail');
  pick(a, game.baskets[0], 'send');
  assert(!a.hand);
  pick(b, game.stalls[2], 'take');
  assert.equal(b.hand.n, 8);
  for (const dish of game.plates) {
    pick(b, dish, dish === game.plates[3] ? 'prize' : 'pair');
  }
  assert(!b.hand);
  pick(a, game.prizes[1], 'take');
  pick(a, game.baskets[1], 'send');
  assert.equal(t.shipped, 3);
  assert.equal(t.sent, 0);
  pick(a, game.summit, 'fail');
  pick(b, game.stalls[2], 'take');
  stepTo(a, b.body);
  game.eat(t, b, [a, b]);
  assert.equal(t.shared, 2);
  assert.equal(b.hand.n, 6);
  game.discard(t, b, 0, 0);
  pick(a, game.stalls[4], 'take');
  game.discard(t, a, 0, 0);
  stepTo(a, game.stalls[5]);
  game.pollPot(t, [a]);
  t.elapsed += 1.7;
  assert(game.pollPot(t, [a])?.kind === 'prize');
  pick(a, game.stalls[3], 'take');
  t.elapsed += game.dishClock;
  pick(a, game.dinner, 'fail');
  game.eat(t, a, [b]);
  pick(a, game.stalls[3], 'take');
  march(t, a, game.dinner);
  assert.equal(use(t, a, true).kind, 'prize');
  march(t, a, game.summit);
  assert.equal(use(t, a, true).kind, 'fail');
  for (const i of [0, 1]) {
    pick(a, game.parcels[i], 'take');
    assert.equal(a.hand.item, 'snout');
    assert.equal(a.hand.n, i);
    assert.equal(game.jumpTo(t, a, 6, a).kind, 'fail');
    march(t, a, game.summit);
    assert.equal(use(t, a, true).kind, 'send');
  }
  assert.equal(t.sent, 3);
  assert.equal(use(t, a, true).kind, 'light');
  console.log('All four picnic stories, no slot duplication, carry, give and light passed.');
}
function servingFriends() {
  const t = expedition(81);
  const party = Array.from({ length: 4 }, (_, i) => hiker(`同行${i}`, i, 0, String(i)));
  const [waiter] = party;
  for (const p of party) {
    p.body = avatar(game.stalls[2]);
  }
  party[1].hand = game.held('radio');
  assert.equal(use(t, waiter, true).kind, 'take');
  for (let j = 0; j < 4; j++) {
    const n = game.eat(t, waiter, party);
    t.elapsed++;
    assert.equal(n.kind, j === 3 ? 'prize' : 'eat');
    if (j < 3) {
      assert.equal(waiter.hand.n, 6 - 2 * j);
    }
  }
  assert.equal(party[1].hand.item, 'radio');
  assert(!waiter.hand && party.every((p) => p.ate === 4));
  assert.equal(t.drafted, 2);
  assert.equal(t.plates, 0);
  assert.equal(t.drops.length, 1);
  const lonely = expedition(8);
  const one = hiker('独行', 4, 0, 'one');
  one.body = avatar(game.stalls[2]);
  use(lonely, one, true);
  for (let j = 0; j < 4; j++) {
    game.eat(lonely, one, [one]);
    lonely.elapsed += 1.2;
  }
  assert.equal(lonely.diners.length, 1);
  assert.equal(lonely.drafted, 0);
  // R must agree with E at an empty plate even in a crowd.
  const social = expedition(4);
  one.body = avatar(game.plates[0]);
  waiter.body = avatar(game.pt(one.body.x, one.body.z - 1.5));
  one.hand = game.held('tarts', 8);
  social.elapsed = 20;
  assert.equal(game.eat(social, one, [one, waiter]).kind, 'pair');
  assert.equal(social.plates, 1);
  assert.equal(one.hand.n, 6);
  assert.equal(social.diners.length, 0);
  assert.equal(
    game.recipient(one, [one, waiter], 0, '', () => false),
    undefined,
  );
  console.log('Sharing a box among four diners works even when one holds a radio.');
}
function passAndCatch() {
  const { pt, held, handOver, discard, closest, recipient, trailSlot, jumpTo } = game;
  const t = expedition(31);
  const a = hiker('姜', 0, 0, 'a');
  const b = hiker('蜂蜜', 4, 0, 'b');
  const c = hiker('胡椒', 5, 0, 'c');
  const people = [a, b, c];
  b.body = avatar(pt(2, 0));
  c.body = avatar(pt(-2, 0));
  a.hand = held('snout', 0);
  assert.equal(recipient(a, people, Math.PI / 2), b);
  assert.equal(recipient(a, people, -Math.PI / 2), c);
  c.hand = held('tea');
  assert.equal(handOver(a, people, 0, c.id).kind, 'fail');
  assert(a.hand && !b.hand);
  b.body = avatar(pt(0, 10));
  c.body = avatar(pt(1, 10));
  discard(t, a, 0, 0.75);
  t.elapsed += 0.431;
  assert(!closest(t, c) || closest(t, c).kind !== 'carry');
  assert.match(closest(t, b).label, /接住/);
  assert.equal(use(t, b, false).kind, 'pass');
  assert.equal(b.hand.item, 'snout');
  assert(!a.hand && t.drops.length === 0);
  const tribe = Array.from({ length: 32 }, (_, i) => hiker('walker', 1, 0, String(i)));
  assert(new Set(tribe.slice(1).map((p, j) => JSON.stringify(trailSlot(pt(-26, 182), 0, j)))).size === 31);
  tribe[0].body = avatar(pt(-26, 182));
  for (const h of tribe.slice(1)) {
    assert.equal(jumpTo(t, h, -1, tribe[0], tribe).kind, 'hint');
  }
  for (const p of tribe) {
    assert(free(p.body.x, p.body.z));
  }
  for (const h of tribe) {
    for (const q of tribe) {
      if (q !== h) {
        assert(distance(h.body, q.body) > 0.98);
      }
    }
  }
  console.log('Aimed hand-off, busy receiver, in-air catch, 32 independent bridge positions passed.');
}
function orangeMatch() {
  const { court, fitTower, held, playFruit, pt, closest } = game;
  const t = expedition(566);
  const a = hiker('去冰', 0, 0, 'A');
  const b = hiker('多冰', 1, 0, 'B');
  const advance = (n) => {
    for (let i = 0; i < n; i++) {
      t.elapsed += 1 / 60;
      playFruit(t, [a, b], 1 / 60);
    }
  };
  assert.equal(t.need, 2);
  fitTower(t, 3);
  assert.equal(t.need, 3);
  fitTower(t, 6);
  assert.equal(t.need, 4);
  fitTower(t, 4);
  assert.equal(t.need, 3);
  const { x, z } = court;
  a.body = avatar(pt(x - 2.16, z));
  a.hand = held('horn');
  b.body = avatar(pt(x + 5.41, z));
  assert.equal(closest(t, a).kind, 'kick');
  assert.equal(use(t, b, false, 'kick', 0, Math.PI).kind, 'fail');
  assert.equal(use(t, a, false, 'kick', 0, Math.PI / 2).kind, 'kick');
  assert.equal(use(t, a, false, 'kick', 0, Math.PI / 2).kind, 'fail');
  advance(21);
  assert.equal(t.fruit.last, 'B');
  assert(t.fruit.vx < 0 && t.fruit.vx > -14);
  assert.equal(a.hand.item, 'horn');
  Object.assign(t.fruit, game.freshFruit());
  b.body = avatar(pt(x, z + 7.5));
  const expected = [0, 0];
  for (const side of [1, -1, -1, 1]) {
    a.body = avatar(pt(x - 2 * side, z));
    assert.equal(use(t, a, false, 'kick', 0, (side * Math.PI) / 2).kind, 'kick');
    advance(70);
    assert.equal(t.fruit.gate, side > 0 ? 1 : 0);
    expected[side > 0 ? 0 : 1]++;
    assert.deepEqual(t.fruit.tally, expected, 'a goal credits the opponent of the defending net');
    assert.equal(closest(t, a), undefined);
    advance(331);
    assert.equal(t.fruit.gate, -1);
    assert.equal(t.fruit.y, 0);
  }
  assert.deepEqual(t.fruit.tally, [2, 2]);
  assert.equal(t.drafted, 64);
  assert.equal(t.drops.length, 1);
  fitTower(t, 32);
  assert.equal(t.need, 3, 'no extra work after a late arrival');
  fitTower(t, 1);
  assert.equal(t.need, 2);
  t.lit = true;
  fitTower(t, 12);
  assert.equal(t.need, 2);
  console.log('Kick range, deflection, rematch, one prize and group size scaling passed.');
}
function allAboard() {
  const { capacity, seat, hood, ridePosition, whaleAt } = game;
  const trip = expedition(667);
  trip.finish = 0;
  trip.lit = true;
  const seats = Array.from({ length: capacity }, (_, i) => seat(i));
  for (const a of seats) {
    assert(Number.isFinite(a.height));
    assert.ok(Math.abs(hood(a.x, a.height - 0.018) - Math.abs(a.z)) < 0.001, 'seat misses the hood');
    for (const b of seats) {
      if (a !== b) assert(distance(a, b) >= 1.85, 'birds overlap');
    }
    // Check the actual forward-leaning cone at every height occupied by a bird.
    for (let u = 0; u <= 1; u += 0.01) {
      const h = 8.572 + u * 6.687;
      const z = 4.09 + u * 3.822;
      const r = 2.29 * (1 - u) ** 0.838;
      if (h + 0.496 * r < a.height || h - 0.496 * r > a.height + 2.4) continue;
      assert(Math.hypot(a.x, a.z - z) > r + 0.887, 'seat intersects the spiral');
    }
  }
  for (let i = 0; i < 125; i++) {
    trip.elapsed = i;
    const whale = whaleAt(trip);
    seats.forEach((a, id) => {
      const pos = ridePosition(3, id, i, trip);
      assert(Math.abs(pos.y - whale.y - a.height) < 0.001);
      assert(Math.abs(distance(whale, pos) - Math.hypot(a.x, a.z)) < 0.001);
    });
  }
  console.log('32 narwhal seats, horn clearance and a complete flight passed.');
}
function teaParty() {
  const { preferences, brewer, cableSend, cableReceive, callers, drinks, transit, held } = game;
  const orders = new Set();
  for (let i = 1; i <= 36; i++) {
    const t = expedition(i * 423739);
    const customer = preferences(t.seed);
    assert.deepEqual([...customer].sort(), [0, 1, 2]);
    orders.add(customer.join(''));
    const crew = customer.map((n, k) => hiker(`跑腿${k}`, k, 0, String(k)));
    const doAt = (j, place, kind, expect) => {
      const p = crew[j];
      p.body = avatar(place);
      const got = use(t, p, j === 0, kind, game.closest(t, p)?.index);
      assert.equal(got.kind, expect, JSON.stringify({ kind, j, place, got }));
    };
    for (const k of [2, 0, 1]) {
      doAt(k, brewer[customer[k]], 'cup', 'take');
      assert.equal(crew[k].hand.item, drinks[customer[k]]);
      assert.equal(use(t, crew[k], true, 'cup', customer[k]).kind, 'fail');
      if (i % 2 === 1 && k === 2) continue; // direct delivery while carrying
      doAt(k, cableSend[k], 'load', 'hoist');
      assert(!crew[k].hand);
      doAt(k, cableReceive[k], 'unload', 'fail');
    }
    t.elapsed = transit + 0.17;
    for (const k of [0, 1, 2]) {
      if (!crew[k].hand) doAt(k, cableReceive[k], 'unload', 'take');
      assert.equal(crew[k].hand.item, drinks[customer[k]]);
    }
    doAt(1, callers[2], 'guest', 'pair');
    doAt(0, callers[0], 'guest', 'brew');
    doAt(2, callers[2], 'guest', 'brew'); // swap, no spare hand required
    assert.equal(crew[2].hand.item, drinks[customer[1]]);
    doAt(2, callers[1], 'guest', 'prize');
    assert.deepEqual(t.tables, customer);
    assert.equal(t.drafted, 32);
    assert(!crew.some((q) => q.hand));
    crew[1].hand = held('milk');
    doAt(1, callers[2], 'guest', 'fail');
    assert.equal(crew[1].hand.item, 'milk');
    assert.equal(t.drops.length, 1);
    assert.deepEqual(t.tables, customer);
  }
  assert.equal(orders.size, 6);
  console.log('36 simultaneous orders, six seating plans, physical cups, swapped orders and one prize passed.');
}
if (require.main === module) {
  teaParty();
  allAboard();
  test();
  meal();
  servingFriends();
  passAndCatch();
  orangeMatch();
}
module.exports = { game, march };
