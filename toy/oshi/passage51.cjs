// Start at a pier without cash. Play through ticket, call, wait and board
// on both banks, checking each route really ends inside the next prompt.
const assert = require('node:assert/strict');
const { Game, fresh, quickExit, route, range, atBoat, piers, slips, ferry } = require('./sim.cjs');

function make(d) {
  const g = new Game(fresh());
  g.start(6);
  g.actors = [g.player];
  Object.assign(g.player, d);
  return g;
}
function follow(g, dest) {
  const pin = g.focus;
  assert(pin && dest.includes(pin), JSON.stringify(pin));
  const path = route(g.player, pin);
  assert(path.length && range(path[path.length - 1], pin) < 2.4);
  const { x, z, y } = pin;
  Object.assign(g.player, { x, z, y });
  assert.equal(atBoat(g), pin);
  g.focus = null;
  return pin;
}
for (const slip of slips) {
  const g = make(slip);
  assert.match(g.prompt(), /领取免费船票/);
  g.key('KeyE');
  assert(g.boat.ticket);
  const pick = g.focus;
  assert.equal(pick, quickExit(g.player, piers));
  assert.match(g.prompt(), /已领票.*栈桥/);
  g.focus = null;
  g.key('KeyE');
  assert.equal(g.focus, pick);
  follow(g, piers);
}
for (const pier of piers) for (const free of [false, true]) {
  const g = make(pier);
  const p = g.player;
  const ore = free ? 27 : 28;
  p.bag = ore;
  if (free) {
    assert.match(g.prompt(), /不足 28 矿石.*免费票亭/);
    g.key('KeyE');
    assert.equal(p.bag, ore);
    assert(!g.boat.called && !g.boat.ticket);
    assert.equal(g.focus, quickExit(p, slips));
    follow(g, slips);
    g.key('KeyE');
    follow(g, piers);
    assert.match(g.prompt(), /使用船票/);
    Object.assign(p, pier);
  } else assert.match(g.prompt(), /消耗 28 矿石/);
  g.key('KeyE');
  assert.equal(p.bag, free ? ore : 0);
  assert(g.boat.called && !g.boat.ticket);
  assert.equal(g.boat.west, pier.x < 0);
  const count = g.actors.length;
  for (const site of [pier, ...slips]) {
    Object.assign(p, site);
    g.focus = null;
    assert.match(g.prompt(), /已发船.*登船区/);
    g.key('KeyE');
    assert.equal(g.focus, ferry);
    assert.equal(g.actors.length, count);
    assert(!g.boat.ticket);
  }
  Object.assign(p, pier);
  follow(g, [ferry]);
  assert.match(g.prompt(), /水上巴士靠岸/);
  g.key('KeyE');
  assert(!g.boat.boarding);
  for (let i = 0; i < 18 * 60 + 4; i++) {
    if (g.actors.length > 1) g.actors = [p];
    g.tick(1 / 60);
  }
  const reward = free ? 35 : 18;
  assert(g.prompt().includes(`额外 ${reward} 矿石 / 4 合金`));
  g.key('KeyE');
  for (let i = 0; i < 6 * 60 + 4 && g.mode === 'raid'; i++) g.tick(1 / 60);
  assert(g.won);
  assert.equal(g.save.sailings, 1);
  assert.equal(g.earned, ore - (free ? 0 : 28) + reward);
}
const stranded = make(ferry);
assert.match(stranded.prompt(), /尚未叫船/);
stranded.key('KeyE');
follow(stranded, piers);
console.log('All ticket offices, insufficient funds, pier and boarding guidance, single fares and rewards passed.');
