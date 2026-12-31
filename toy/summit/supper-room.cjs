/* eslint-disable no-await-in-loop -- server ticks and handoffs are sequential */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const { game: g } = require('./test.cjs');
const { start } = require('./traverse.cjs');
const { expect, wait } = require('./rooms.cjs');

module.exports = async ({ fresh, peer, filename }) => {
  const k = g.kitchen;
  const seed = 17999;
  const { t, p } = start(g.OPEN, seed);
  p.body = g.avatar(k.offset(g.beach, 0, 10));
  t.elapsed = 613;
  // This group has already hiked to the four glades but hasn't cooked.
  const stops = [0, 16, 11, 13, 14, 0];
  for (const stop of stops) t.trek.found = g.addBit(t.trek.found, stop);
  const key = randomBytes(24).toString('hex');
  fs.writeFileSync(filename(key), JSON.stringify(g.checkpoint(t, p)));
  const dine = (v) => v.t.trek.supper;
  const stepTo = (v, point, dz = 2.28) => v.walk(k.offset(point, 0, dz), 0.3);
  const board = async (v, work) => {
    const stop = stops[work];
    await v.action('warp', 'hint', stop);
    assert(g.distance(v.pos, g.stopPoints[stop]) < 6);
  };
  const save = async (host) => {
    const previous = host.saves || 0;
    host.act('save');
    await expect('save acknowledged', () => host.saves > previous);
    const raw = fs.readFileSync(filename(key), 'utf8');
    assert(!raw.includes(host.id) && !raw.includes(host.token));
    const value = g.parseCheckpoint(raw);
    assert(value);
    return value.t.trek.supper;
  };
  let mid;
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { resume: key });
    const guests = await Promise.all([1, 2, 3, 4, 5].map((i) => peer(url, a.code, i)));
    const [mash, stir, pack, fish, server] = guests;
    const audience = [a, ...guests];
    await expect('six seats', () => audience.every((v) => v.room.crowd.length === 6));
    // Old packets cannot assign a hiker or put a task list back on screen.
    server.act('split', 1);
    a.act('job', 1, server.id);
    a.act('split', 1);
    fish.act('job', 3, fish.id);
    await wait(290);
    assert(audience.every((v) => v.me.job === -1));
    const crush = async () => {
      await board(mash, 1);
      for (const [i, q] of k.presses.entries()) {
        await mash.walk(q, 0.41);
        for (let f = 0; f < 12; f++) {
          mash.move(0, 0, 5, !f);
          await wait(88);
        }
        await expect('land on press', () => g.hereBit(dine(mash).mash, i));
      }
      console.log('The three presses launched one sack of mash.');
    };
    const fry = async () => {
      await board(stir, 2);
      for (const i of [4, 5, 6, 7, 0, 1, 2, 3]) await stir.walk(k.ladles[i]);
      await expect('wok', () => dine(stir).stir === 255);
      console.log('All eight sections of the wok were stirred.');
    };
    const stock = async () => {
      await board(pack, 3);
      await stepTo(pack, k.packet, -2.38);
      await pack.use('take');
      assert.equal(pack.hand, 'broth');
      await stepTo(pack, k.launch, -2.4);
      await pack.use('brew');
      assert(!pack.hand);
      console.log('Broth dispatched by courier.');
    };
    const catchFish = async () => {
      await board(fish, 4);
      const wanted = k.sizeWanted(seed);
      await fish.walk(k.shoals[wanted], 0.26);
      await fish.use('take');
      assert.equal(fish.me.hand.n, wanted);
      await stepTo(fish, k.springPot, 2.75);
      await fish.use('brew');
      assert(!fish.hand);
      console.log('The correct fish reached the spring pot.');
    };
    const sand = async () => {
      for (const q of k.sand) {
        await stepTo(a, q, 2.1);
        await a.use('brew');
      }
      await a.walk(k.offset(k.sand[2], 3.71, 0));
      await a.walk(k.offset(k.sand[0], -3.71, 0));
      await expect('three tracks', () => dine(a).prints === 7);
      console.log('Three sandcastles stamped.');
    };
    await Promise.all([crush(), fry(), stock(), catchFish(), sand()]);
    await expect(
      'both deliveries launched',
      () => audience.every((v) => dine(v).sent[2] >= 0 && dine(v).sent[3] >= 0),
      32000,
    );
    mid = await save(a);
    assert(!k.arrived(mid, 3, a.t.elapsed));
    assert(audience.every((v) => !v.hand && v.open));
    for (const v of audience) assert.deepEqual(dine(v), mid);
    console.log('Six independent WebSocket clients agree on the saved, in-flight meals.');
  });
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { resume: key });
    assert.deepEqual(dine(a), mid);
    const b = await peer(url, a.code, 1);
    const c = await peer(url, a.code, 2);
    const team = [a, b, c];
    await Promise.all([stepTo(b, k.nests[1]), stepTo(a, k.nests[0]), stepTo(c, k.nests[1])]);
    await expect(
      'couriers arrive',
      () => k.arrived(dine(b), 3, b.t.elapsed - 0.38) && k.arrived(dine(a), 2, a.t.elapsed - 0.38),
      32500,
    );
    await a.use('take');
    for (const v of [b, c]) {
      const o = g.closest(v.t, v.me);
      assert(o && o.kind === 'wild');
      v.act('use', o.index, 'wild');
    }
    await expect('one fish tray', () => !!b.hand !== !!c.hand);
    await wait(170);
    const carrier = b.hand ? b : c;
    const helper = b.hand ? c : b;
    assert.equal(a.hand, 'oilpot');
    assert.equal(carrier.hand, 'fishpot');
    assert(!helper.hand && helper.notices.some((n) => n.kind === 'fail'));
    await carrier.action('pass', 'pass', g.bearing(carrier.pos, helper.pos), helper.id);
    await expect('hand off fish tray', () => helper.hand === 'fishpot' && !carrier.hand);
    const seat = (plate) => k.seats[k.plateFor(seed, plate)];
    await Promise.all([stepTo(a, seat(0)), stepTo(helper, seat(1))]);
    await a.use('brew');
    await helper.use('picnic');
    await expect('everyone shares a dinner', () => team.every((v) => k.served(dine(v))));
    assert(k.served(await save(a)));
    const late = await peer(url, a.code, 3);
    assert(k.served(dine(late)));
    assert.deepEqual(dine(late).sent, mid.sent);
    await stepTo(late, k.jug);
    await late.use('take');
    assert.equal(late.hand, 'tea');
    console.log('Restart, tray race, passing, serving, save and late join passed.');
  });
};
