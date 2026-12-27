// Whole-raid walk. Remove hostile AI, keep level collision, loot, action
// priorities, stairs, the route selector, buff timing and evacuation live.
const assert = require('node:assert/strict');
const {
  Game,
  readSave,
  stores,
  route,
  steer,
  angle,
  floor,
  floorNumber,
  clear,
  range,
  departTour,
  followTour,
  hitCharge,
  recovery,
  medals,
  Tactical,
  walks,
} = require('./sim.cjs');
const order = [2, 1, 0, 3, 4];
assert.deepEqual(
  walks.find((q) => q.name === '探店').stops.map((q) => q.at),
  order.map((i) => stores[i]),
);
assert.deepEqual(stores.map(floorNumber), [0, 3, 1, 0, 3]);
const legacy = readSave({ triple: 1, ration: 3 });
assert.equal(legacy.fiveStops, 0);
const g = new Game(legacy);
departTour(g, 1);
g.actors = [g.player];
const p = g.player;
const floorCheck = new Tactical(g);
assert.equal(g.focus, stores[2]);
assert(g.beforeCrossing);
assert(g.unknownCrossing({ x: 0, z: -160, y: 0 }));
assert(!g.unknownCrossing({ ...stores[4] }));
assert(g.unknownCrossing({ ...stores[4], y: 0 }));
assert(!g.save.foundPassage);
for (const s of stores) {
  assert(clear(s), s.name);
  assert.equal(floor(s.x, s.z, s.y), s.y, s.name);
  assert(
    floorCheck.destinations.some((q) => q.type === '探店' && range(q, s) < 0.05),
    s.name,
  );
}
const walk = (target) => {
  assert(target);
  g.keys.add('KeyW');
  let path;
  for (let j = 0; j < 65 * 60 && range(p, target) > 0.62; j++) {
    if (j % 23 === 0) path = route(p, target);
    const next = steer(p, target, path);
    g.yaw = angle(p, next);
    g.tick(1 / 60);
    assert.equal(g.mode, 'raid', g.reason);
    assert(clear(p, 0.365), target.name);
  }
  g.keys.clear();
  assert(range(p, target) <= 0.63, target.name + ' from ' + [p.x, p.z, p.y].join(','));
  for (let t = 0; t < 8; t++) g.tick(1 / 60);
};
for (const [n, i] of order.entries()) {
  const s = stores[i];
  assert(followTour(g).includes(s.name));
  assert.equal(g.focus, s);
  walk(s);
  assert(g.prompt().includes(s.name), g.prompt());
  const y = p.y;
  p.y = s.y < 0 ? 0 : -6;
  assert(!g.nearby().shop);
  p.y = y;
  const { max, med } = p;
  const old = recovery(g).hp;
  if (i === 0) p.hp = 1;
  if (i === 1) p.charge = 0;
  if (i === 2) p.stamina = 0;
  if (i === 4) g.scan = g.time + 10;
  g.key('KeyE');
  assert.deepEqual(g.visited, order.slice(0, n + 1));
  if (i === 0) {
    assert.equal(p.max, max + 35);
    assert.equal(p.hp, 66);
  }
  if (i === 1) {
    assert.equal(p.charge, 100);
    assert.equal(hitCharge(g, false), 21);
    assert.equal(hitCharge(g, true), 30);
  }
  if (i === 2) {
    assert.equal(p.stamina, 100);
    p.stamina = 0;
    g.tick(1 / 60);
    assert(Math.abs(p.stamina - 53 / 60) < 0.01);
  }
  if (i === 3) {
    assert.equal(p.med, med + 2);
    assert.equal(recovery(g).hp, old + 12);
  }
  if (i === 4) assert.equal(Math.round(g.scan - g.time), 130);
  g.key('KeyE');
  assert.equal(g.visited.length, n + 1);
  assert(!g.nearby().shop);
  console.log(n + 1 + ' / 5', s.name, Math.round(g.time) + ' s', p.y);
}
assert(followTour(g).includes('撤离'));
walk(g.focus);
g.key('KeyE');
assert(g.extractAt >= 0, g.prompt());
for (let j = 0; j < 400 && g.mode === 'raid'; j++) g.tick(1 / 60);
assert(g.won);
assert.equal(g.save.triple, 2);
assert.equal(g.save.fiveStops, 1);
assert.equal(medals.find((m) => m[0] === '一日逛遍五星街')[3](readSave(g.save)), 1);
for (const count of [2, 3, 4, 5]) {
  const trial = new Game(readSave({}));
  departTour(trial, 1);
  trial.visited = order.slice(0, count);
  trial.finish(count !== 5, 'test');
  assert.equal(trial.save.triple, Number(count === 3 || count === 4));
  assert.equal(trial.save.fiveStops, 0);
}
console.log('Approaches, store selection, floors, five cumulative effects, evacuation and legacy medals OK');
