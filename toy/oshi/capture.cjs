// Exercise the whole damage, recovery, payment and save chain, including a double
// knockdown in the same place. Does not inject any state into a production build.
const assert = require('node:assert/strict');
const { Game, fresh, readSave, routeBook, actor, point, roster, names } = require('./sim.cjs');
function round(wanted = 'sui', save = fresh()) {
  const g = new Game(save);
  g.start(40, wanted);
  const p = g.player;
  const at = (x) => point(p.x + x, p.z - 1, p.y);
  const boss = actor('imp', at(3), 1);
  const a = actor('sui', at(0), 2),
    b = actor('mofu', at(1), 3);
  g.actors = [p, boss, a, b];
  a.hp = b.hp = 1;
  return { g, p, boss, a, b };
}
{
  const { g, a, b, boss } = round();
  g.hit(boss, a, true);
  g.hit(boss, b, true);
  assert.equal(a.act, 'down');
  assert.equal(b.act, 'down');
  g.interact();
  assert.equal(g.captive, 'sui');
  assert.equal(g.recovery.award, '魔王助攻');
  assert(g.recovery.first);
  g.finish(true, '成功撤离');
  assert.equal(g.save.history[0].captured, 'sui');
  assert.equal(g.save.totalCaptures, 1);
  assert.equal(g.save.orders[0], 1);
  assert.equal(g.save.arrivals[0], 1);
  g.finish(true, '成功撤离');
  assert.equal(g.save.arrivals[0], 1);
  const save = readSave(JSON.parse(JSON.stringify(g.save)));
  assert(routeBook(save).includes('带回 ' + names.sui));
  const second = round('mofu', save);
  second.g.hit(second.p, second.a, true);
  second.g.interact();
  assert(!second.g.recovery.first);
  second.g.finish(true, '成功撤离');
  assert.deepEqual(save.owned, ['sui']);
  assert.equal(save.arrivals[0], 2);
  assert(!save.history[0].paid);
  assert.equal(save.orders[3], 0);
  assert.equal(save.totalCaptures, 2);
}
{
  const { g, a, b, p } = round('sui');
  g.hit(b, a, true);
  a.act = 'out';
  b.cargo = a.id;
  g.hit(p, b, true);
  assert.equal(a.act, 'down');
  assert.equal(g.rescued, 1);
  g.interact();
  assert.equal(g.captive, 'sui');
  assert.equal(g.recovery.award, '半路截胡');
  assert(g.recovery.story.includes('犬绒'));
  g.finish(false, '在路上倒下');
  assert.equal(g.save.history[0].captured, null);
  assert.deepEqual(g.save.owned, []);
  assert.equal(g.save.orders[0], 0);
  assert.equal(g.save.arrivals[0], 0);
  assert.equal(g.save.totalCaptures, 0);
}
{
  const { g, boss, a, b } = round();
  g.hit(boss, a, true);
  g.hit(boss, b, true);
  g.interact();
  for (let i = 0; i < 12; i++) {
    const before = g.captive;
    g.key('KeyE');
    assert.equal(g.captive, before);
    g.key('KeyB');
    assert.equal(g.actors.length, 4);
    assert.equal(g.captive, i % 2 ? 'sui' : 'mofu');
    assert.equal(g.recovery.award, '魔王助攻');
  }
  g.finish(true, '成功撤离');
  assert.equal(g.save.totalCaptures, 1);
}
for (const key of roster) {
  const { g, p, b, a } = round(key);
  a.role = key;
  b.role = key === 'mofu' ? 'shiori' : 'mofu';
  g.hit(p, a, true);
  g.interact();
  assert.equal(g.captive, key);
  assert.equal(g.recovery.award, '亲手拿下');
  g.finish(true, '成功撤离');
  const s = readSave(g.save);
  assert.equal(s.arrivals[roster.indexOf(key)], 1);
  assert.equal(s.jobs[key], '采矿');
  assert(routeBook(s).includes('带回 ' + names[key]));
  const old = readSave({ ...s, arrivals: null, history: [{ ...s.history[0], captured: '<script>' }] });
  assert.deepEqual(old.arrivals, s.arrivals);
  assert.equal(old.history[0].captured, null);
  assert(!routeBook(old).includes('<script>'));
}
console.log(
  'Recovery checks passed for every agent, including a double knockout, interception, swaps, repeat arrival, legacy saves and a failed extraction.',
);
{
  const { g, a, b, boss } = round('mofu');
  g.hit(boss, a, true);
  g.hit(boss, b, true);
  assert.equal(g.nearby().down, b);
  g.key('KeyT');
  assert.equal(g.nearby().down, a);
  g.yaw += 3; // Turning the view mustn't change an explicit choice.
  assert.equal(g.nearby().down, a);
  g.cycle(1);
  assert.equal(g.nearby().down, b);
  g.key('KeyE');
  assert.equal(g.captive, 'mofu');
  g.key('KeyE');
  assert.equal(g.captive, 'mofu');
  g.key('KeyB');
  assert.equal(g.captive, 'sui');
  const door = g.doors[0];
  for (const obj of [g.player, b]) Object.assign(obj, point(door.x, door.z, door.y));
  g.key('KeyE');
  assert(g.extract > 0);
  assert.equal(g.captive, 'sui');
  g.key('KeyX');
  assert.equal(b.act, 'out');
  assert.equal(g.captive, 'sui');
}
console.log('Active contract, manual switching, E spam, B swap, exit and X release passed.');
for (const level of [0, 1, 2, 3]) {
  const { g, p, a, b, boss } = round('mofu');
  g.save.homeTech.carry = level;
  g.hit(boss, a, true);
  g.hit(boss, b, true);
  g.key('KeyT');
  g.key('KeyE');
  assert.deepEqual(g.passengers, ['sui']);
  assert.equal(g.handsFull, level === 0);
  assert.equal(g.canCarry, level >= 2);
  g.key('KeyE');
  const pair = level >= 2;
  assert.equal(g.carryStyle, ['cradle', 'back', 'mixed', 'twin'][level]);
  if (level === 0 || level === 2) {
    p.charge = 100;
    for (const key of ['light', 'heavy', 'KeyC', 'KeyF', 'KeyH']) {
      g.key(key);
      assert.equal(p.act, 'idle');
      assert.equal(p.riding, false);
    }
    assert.equal(p.charge, 100);
  }
  const dropped = pair ? b : a;
  g.key('KeyY');
  assert.equal(dropped.act, 'down');
  assert(dropped.spent && dropped.down === 24 && !g.handsFull);
  assert.deepEqual(g.passengers, pair ? ['sui'] : []);
  g.key('light');
  assert.equal(p.act, 'light');
  g.act(p, 'idle', 0);
  g.key('KeyE');
  assert.deepEqual(g.passengers, pair ? ['sui', 'mofu'] : ['sui']);
  if (!g.handsFull) {
    g.key('light');
    assert.equal(p.act, 'light');
  }
  g.finish(true, '成功撤离');
  const saved = readSave(JSON.parse(JSON.stringify(g.save)));
  assert.deepEqual(saved.owned, g.passengers);
  assert.equal(saved.totalCaptures, g.passengers.length);
  assert.equal(saved.arrivals[0], 1);
  assert.equal(saved.arrivals[roster.indexOf('mofu')], Number(pair));
  assert.equal(saved.orders[roster.indexOf('mofu')], Number(pair));
  assert.equal(saved.history[0].second, pair ? 'mofu' : null);
  assert(routeBook(saved).includes('带回 ' + g.passengers.map((r) => names[r]).join('、')));
}
console.log('All four carry tiers, drop, combat gating and double rewards passed.');
