const assert = require('node:assert/strict');
const {
  Game,
  readSave,
  dishes,
  recovery,
  treat,
  favourites,
  pickMeal,
  loftSpots,
  loftClear,
  favouriteOrder,
} = require('./sim.cjs');
const old = readSave({});
assert.equal(old.ration, 0);
assert.equal(old.supper, 1);
assert.equal(readSave({ supper: 0 }).supper, 1);
assert(dishes[readSave({ ration: 4000 }).ration]);
assert(dishes[readSave({ ration: NaN }).ration]);
for (const [role, food] of [
  ['sui', [1, 4, 5, 6, 7]],
  ['sui-cat', [1, 4, 5, 6, 7]],
  ['shiori', [2]],
  ['otter', [2]],
  ['nana', [3]],
  ['rhea', [1]],
]) {
  assert.deepEqual(favourites(role), food);
  assert.deepEqual([...new Set(Array.from({ length: 10 }, (_, i) => pickMeal(role, i)))].sort(), food);
}
const kitchen = readSave({ homeTech: { loft: 1, kitchen: 1, microwave: 1, dining: 1, fridge: 1 } });
const spots = loftSpots(kitchen);
const seats = spots.filter((q) => q.act === 'dine');
assert.equal(seats.length, 4);
assert(spots.find((s) => s.id === 'microwave'));
for (const seat of spots) assert(loftClear(kitchen, seat.x, seat.z), seat.id);
const orders = ['shiori', 'nana'].map((role) => favouriteOrder({ actor: { role } }, seats[0], 0));
assert.equal(seats[0].dish, undefined);
assert.deepEqual(
  orders.map((q) => q.dish),
  [2, 3],
);
for (const [role, food] of [
  ['shiori', 2],
  ['nana', 3],
  ['rhea', 1],
]) {
  for (const id of ['microwave', 'cook', 'homeCook']) {
    const q = { act: id === 'microwave' ? 'reheat' : 'cook', id };
    assert.equal(favouriteOrder({ actor: { role } }, q, 9).dish, food);
    assert.equal(q.dish, undefined);
  }
}
for (const [id, d] of dishes.entries()) {
  const save = readSave({ ration: id, supper: id || 1, runs: 8 });
  assert.equal(save.ration, id);
  const g = new Game(save);
  g.start(42);
  g.mode = 'raid';
  g.actors = [g.player];
  const p = g.player;
  p.charge = 0;
  p.med = 2;
  p.slow = 5;
  assert.equal(p.ration, id);
  assert.equal(recovery(g).seconds, d.seconds);
  if (!d.cleanse) {
    g.key('KeyR');
    assert.equal(p.act, 'idle');
    p.hp = 11;
  }
  g.key('KeyR');
  assert.equal(p.act, 'heal');
  const advance = (s) => {
    for (let i = 0; i < 60; i++) g.tick(s / 60);
  };
  advance(d.seconds * 0.68);
  assert.equal(p.med, 2);
  assert(!p.landed);
  g.act(p, 'hurt', 0.05);
  advance(d.seconds * 0.35);
  assert.equal(p.med, 2);
  g.key('KeyR');
  p.stamina = 0;
  advance(d.seconds * 0.8);
  assert.equal(p.med, 1);
  assert.equal(p.hp, d.cleanse ? p.max : 11 + d.hp);
  assert(p.stamina >= d.stamina);
  assert(p.charge >= d.charge);
  if (d.cleanse) assert(p.slow <= 0);
  treat(g, p);
  assert.equal(p.med, 1);
  advance(d.seconds * 0.3);
  assert.equal(p.act, 'idle');
  g.album.stamps.push(7);
  g.visited.push(3);
  assert.equal(recovery(g).hp, d.hp + 42);
  assert.equal(recovery(g).seconds, d.seconds / 2);
}
console.log('Nine provisions, cancelled recovery, favourites, old saves, seats and modifiers OK');
