const assert = require('node:assert/strict');
const { Game, fresh, actor, point, range, roster, tracking, sidestep, claim } = require('./sim.cjs');
let count = 0,
  checked = 0;
for (const [i, r] of roster.entries()) {
  const s = fresh(),
    g = new Game(s);
  for (let j = 0; j < 5; j++) {
    g.start(j * 35, r);
    const a = g.actors[2],
      h = g.hunt,
      p = g.player;
    assert.equal(a.role, r);
    assert.equal(a.elite, Math.min(j, 3) + 1);
    assert.equal(g.actors.filter((n) => n.role === r).length, 1);
    assert.equal(g.parcel.reserve.includes(r), false);
    if (j > 0 && range(p, a) > 40) checked++;
    assert(h.ping.pursuit);
    Object.assign(a, point(0, -10));
    Object.assign(p, point(0, -8));
    p.yaw = 0;
    g.time = 5;
    tracking(g);
    assert.notEqual(h.ping.z, a.z);
    g.time = 11;
    tracking(g);
    assert.equal(h.ping.z, a.z);
    assert.equal(a.investigate.z, p.z);
    a.target = 0;
    p.act = 'heavy';
    p.elapsed = 0.24;
    assert(sidestep(g, a));
    assert(a.immune > 0 && a.act === 'roll');
    const thief = g.actors[3];
    a.act = 'out';
    thief.cargo = a.id;
    tracking(g);
    assert.equal(h.stage, '截击押送者');
    assert.equal(h.ping.z, thief.z);
    thief.cargo = -1;
    a.act = 'down';
    tracking(g);
    assert.equal(h.stage, '倒地');
    g.interact();
    assert.equal(g.captive, r);
    tracking(g);
    assert.equal(h.stage, '已俘获');
    const old = s.alloy;
    g.finish(true, 'ok');
    assert.equal(s.alloy - old, h.alloy);
    assert.equal(s.orders[i], j + 1);
    assert.equal(g.earned, h.ore);
    count++;
  }
  g.start(0, r);
  g.finish(false, 'fail');
  assert.equal(s.orders[i], 5);
  g.start(1);
  assert(!g.hunt);
  assert(!g.actors.some((o) => o.elite));
}
console.log('Orders', count, 'non-intro spawns above 40m', checked);
