// Exercise seat handoffs and mid-flight invitations without a renderer.
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('../../tmp/oshi/node_modules/esbuild');

const outfile = path.resolve(__dirname, '../../tmp/oshi/night51/residents/seats.cjs');
build.buildSync({
  stdin: {
    contents: [
      "export { Seats } from './home-seats'",
      "export { House } from './house'",
      "export { Together } from './home-together'",
      "export { FootTraffic } from './home-traffic'",
      "export { indoorPaths } from './indoor-paths'",
      "export { amenities } from './loft'",
      "export { actor } from './entity'",
      "export { fresh } from './game'",
      "export { readSave } from './storage'",
      "export { angle, point, range } from './world'",
    ].join('\n'),
    resolveDir: __dirname,
  },
  platform: 'node',
  format: 'cjs',
  bundle: true,
  // Some imported materials initialize textures at module scope. Keep the
  // canvas and image stubs local to this bundle, with no asset requests.
  banner: {
    js: `
      const assets = {};
      const context = new Proxy({}, { get: () => () => context });
      const document = {
        createElement: () => ({ getContext: () => context }),
        createElementNS: () => ({ addEventListener() {} }),
      };
    `,
  },
  outfile,
});
const {
  Seats, House, Together, FootTraffic, indoorPaths, amenities, actor, fresh, readSave, angle, point, range,
} = require('../../tmp/oshi/night51/residents/seats.cjs');

const loft = readSave({
  owned: ['sui', 'mofu'],
  room: 2,
  jobs: { sui: '采矿', mofu: '休息' },
  homeTech: { loft: 1, wheel: 1, cat: 1, bed: 1, ping: 1 },
});

function apartment(save) {
  const h = Object.assign(Object.create(House.prototype), {
    g: { save, keys: new Set(), input: () => null, persist() {} },
    time: 0,
    decor: { walls: [], pick: -1 },
    staff: new Map(),
    places: new Map(),
    roster: save.owned,
    helpers: { helpers: {} },
    corners: [point(-3.02, 0.78), point(1.47, 3.78)],
    dinner: { release() {}, update: () => false },
    chores: { interrupt() {}, worker: () => false },
    social: { release() {}, has: () => false },
    games: { start() {} },
    puppet: { carry() {} },
  });
  h.together = Object.assign(Object.create(Together.prototype), { h, pair: { hide() {}, before() {} }, fireworks() {} });
  h.seats = new Seats(h);
  h.traffic = new FootTraffic(h);
  h.choices = amenities(save).filter(q => h.free(q.x, q.z));
  h.paths = (_, goal) => [goal];
  return h;
}

function scenario(save, id, walking, neighbor) {
  const h = apartment(save);
  const find = (name) => h.choices.find((s) => s.id === name);
  const q = find(id);
  assert(q, id);
  h.player = point(q.x, q.z);
  h.g.keys.add('KeyT');
  const book = (role, seat, enRoute) => {
    const from = enRoute ? point(-2.26, -3.19) : seat;
    const w = { actor: actor(role, from, h.staff.size), visit: seat, rest: 15, route: enRoute ? [seat] : [] };
    h.staff.set(role, w);
    h.places.set(role, seat);
    return w;
  };
  const w = book('sui', q, walking);
  if (neighbor) book('mofu', find(neighbor), false);
  const { seats } = h;
  seats.request(q, w);
  h.time = 0.57;
  seats.tick();
  assert.equal(w.visit, q);
  assert(!h.using);
  h.time = 0.6;
  return { h, seats, w, q };
}

for (const id of ['homeBed0', 'wheel', 'cat', 'bed2']) {
  const { h, seats, w } = scenario(id === 'homeBed0' ? fresh() : loft, id, true);
  seats.tick();
  assert.equal(h.using.id, id);
  assert(!seats.at(id));
  assert.equal(w.route.length, 0, `${id} sent a distant worker back to the seat`);
  assert.equal(w.rest, 0);
}

for (const [id, neighbor] of [['ping', 'ping3'], ['ping4', 'ping2'], ['ping2', 'ping4'], ['ping3', 'ping']]) {
  const { h, seats, w, q } = scenario(loft, id, false, neighbor);
  seats.tick();
  const exit = w.route.at(-1);
  assert.equal(h.using.id, id);
  assert(exit && range(exit, q) < 1 && range(exit, h.player) > 0.61);
  assert(range(exit, seats.at(neighbor).actor) > 0.61, `${id} overlaps ${neighbor}`);
}

// The neighbor may still be on the stairs. Keep their playing position free.
const incoming = scenario(loft, 'ping', false, 'ping3');
const partner = incoming.seats.at('ping3');
Object.assign(partner.actor, point(17, 2.72));
partner.route = [partner.visit];
incoming.seats.tick();
assert(range(incoming.w.route.at(-1), partner.visit) > 0.61);
assert.equal(incoming.seats.at('ping3'), partner);

const canceled = scenario(loft, 'wheel', true);
canceled.h.g.keys.clear();
canceled.seats.tick();
assert.equal(canceled.w.visit, canceled.q);
assert.equal(canceled.w.route[0], canceled.q);
assert(!canceled.h.using);
console.log('Resident seat handoff OK: four remote reservations, four doubles positions, incoming partner, canceled hold');

// The invitation menu pauses the throw. Selecting a second resident starts
// the two-person walk on the first frame back inside the apartment.
function invitation(key, from, target, conflict) {
  const h = apartment(readSave({ room: 2, owned: ['sui', 'mofu'], autoTeam: false }));
  h.paths = indoorPaths((x, z) => h.free(x, z));
  h.player = actor('cookie', from, 0);
  const q = typeof target === 'string' ? h.choices.find(s => s.id === target) : target;
  h.g.yaw = angle(h.player, q);
  const puppet = {
    root: { position: { set() {} } },
    pivot: { rotation: {} },
    arm: {},
    offhand: {},
    shadow: { position: {} },
    update() {},
    turn() {},
  };
  const guest = {
    actor: actor('sui', point(from.x - 0.65, from.z), 1),
    index: 0,
    job: h.g.save.jobs.sui,
    rounds: 1,
    puppet,
  };
  h.staff.set('sui', guest);
  h.staff.set('mofu', { actor: actor('mofu', point(from.x + 0.33, from.z - 1.1), 2), route: [] });
  h.lifeKey('KeyG', guest);
  h.lifeKey('KeyJ');
  const flight = guest.toss;
  assert(flight && range(flight.end, q) < 0.01);
  assert.equal(guest.visit?.id, q.id);
  const step = () => {
    h.time += 1 / 60;
    h.together.tick(1 / 60);
    h.updateWorker(guest, 1 / 60);
  };
  for (let i = 0; i < 8; i++) step();
  h.together.begin('mofu', key);
  assert.equal(h.together.active?.plan.key, key);
  assert.equal(guest.toss, flight);
  for (let i = 0; i < 90 && guest.toss; i++) step();
  assert(!guest.toss && range(guest.actor, flight.end) < 0.001);
  if (conflict) {
    assert(!guest.visit && !guest.rest);
    for (let i = 0; i < 240 && h.together.active.onFoot; i++) step();
    assert(!h.together.active.onFoot);
    assert(h.together.active.plan.seats.every(p => range(guest.actor, p) > 0.61), key);
    for (let i = 0; i < 30; i++) step();
    assert(!h.together.reserved(guest.actor), key);
  } else {
    assert.equal(guest.visit?.id, q.id);
    assert.equal(h.places.get('sui').id, q.id);
  }
}
invitation('pillow', point(0, 2.09), 'homeBed0', true);
invitation('reading', point(0, 2.09), 'homeBed0', true);
invitation('lean', point(9, 0), 'lounge1', true);
invitation('hug', point(0, -2.94), point(0, 0.56), true);
invitation('hug', point(0, 0.56), 'homeBed0', false);
console.log('Mid-flight invitations OK: bed, reading, sofa, open floor, unrelated booking');
