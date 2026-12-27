// Defeated operators can be captured for the usual 24 seconds. A rival
// getting up under the night patrol boss should not keep fighting forever.
const assert = require('node:assert/strict');
const { Game, actor, fresh, point, range, clear } = require('./sim.cjs');

const g = new Game({ ...fresh(), runs: 3 });
for (const hz of [24, 30, 60, 90, 120, 144]) {
  for (const kind of ['boss', 'wild', 'gone', 'far', 'guard', 'rival', 'player']) {
    g.start(571039782);
    g.deploy();
    const p = g.player;
    const [, king] = g.actors;
    const a = actor('rhea', point(0, -52), 2);
    assert(clear(a));
    Object.assign(p, point(0, -236));
    if (kind === 'gone') king.act = 'out';
    if (kind === 'far') Object.assign(king, point(0, -83));
    if (kind === 'guard' || kind === 'wild' || kind === 'rival') king.boss = false;
    if (kind === 'wild') king.wild = 'sui';
    if (kind === 'rival') king.role = 'nana';
    if (kind === 'player') Object.assign(p, point(0, -56));
    g.actors = [p, king, a];
    king.brain = 100;
    Object.assign(a, { act: 'down', down: 24, hp: 0, downBy: kind === 'player' ? 0 : 1, target: 1, alert: 3 });
    for (let i = 0; i < 24 * hz - 1; i++) g.tick(1 / hz);
    assert.equal(a.act, 'down', kind);
    assert.equal(a.hp, 0);
    for (let i = 0; i < 2 && a.act === 'down'; i++) g.tick(1 / hz);
    assert.equal(a.act, 'idle');
    assert.equal(a.hp, Math.round(a.max * 0.55));
    const retreat = kind === 'boss' || kind === 'wild';
    assert.equal(a.escaping > 0, retreat, kind);
    if (retreat) {
      assert.equal(a.target, -1);
      g.tick(1 / hz);
      assert(g.doors.includes(a.goal));
    }
  }
}
console.log('PASS 42 recovery cases with unchanged capture time and HP');

if (process.argv.includes('--replay')) {
  g.start(571039782);
  assert.equal(g.ticket, 'WX-09FZD46-E13WU1OGA');
  g.deploy();
  Object.assign(g.player, point(0, -236));
  let falls = 0;
  let down = false;
  for (let i = 0; i < 720 * 60; i++) {
    g.tick(1 / 60);
    g.events.length = 0;
    const a = g.actors[54];
    if (!a) continue;
    assert.equal(a.role, 'rhea');
    if (a.act === 'down' && !down) falls++;
    down = a.act === 'down';
    if (a.act === 'out') break;
  }
  const a = g.actors[54];
  assert(falls >= 1 && falls < 4);
  assert.equal(a.act, 'out');
  assert(a.deal > 5.49 && g.doors.some(d => range(d, a) < 2.3));
  console.log('Rhea evacuated after', falls, 'knockdowns at', g.time.toFixed(1), a.goal.name);
}
