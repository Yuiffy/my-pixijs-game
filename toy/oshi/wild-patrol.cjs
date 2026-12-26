const assert = require('node:assert/strict');
const { Game, fresh, range, point, clear, wildlife, floor } = require('./sim.cjs');
const camps = new Map();
function round(seed) {
  const save = fresh();
  save.runs = 5;
  const g = new Game(save);
  g.start(seed);
  Object.assign(g.player, point(-86, -65, -6));
  g.player.immune = 1e6;
  return g;
}
for (let i = 0; i < 20; i++) {
  const g = round((i * 0x26fdad39) >>> 0);
  const wild = g.actors.filter((a) => a.wild);
  for (const a of g.actors) if (a !== g.player && !a.wild) a.act = 'out';
  const farthest = new Map(wild.map((a) => [a, 0]));
  for (let j = 0; j < 900; j++) {
    g.tick(1 / 30);
    if (j % 5 === 0)
      for (const a of wild) {
        const loc = [a.wild, a.home.x, a.home.z, a.x, a.z].join(' ');
        assert(clear(a, 0.36, wildlife[a.wild].height), loc);
        assert(Math.abs(a.y - floor(a.x, a.z, a.y)) < 0.16, loc);
        farthest.set(a, Math.max(farthest.get(a), range(a, a.home)));
      }
  }
  for (const a of wild) {
    const label = [a.wild, a.home.x, a.home.z].join(' ');
    const d = farthest.get(a);
    camps.set(label, d);
    if (a.wild === 'xingsha') assert(d < 0.35, label + ' giant holds the square');
    else assert(d > 1.03 && d < 7.4, label + ' distance ' + d);
  }
}
// Knockout by a field creature should let a rival disengage after revival.
const g = round(42);
const giant = g.actors.find((a) => a.wild === 'xingsha');
const r = g.actors.find((a) => a !== g.player && a.role !== 'imp');
for (const a of g.actors) if (a !== g.player && a !== r && a !== giant) a.act = 'out';
Object.assign(r, point(giant.x, giant.z + 3.05));
Object.assign(r, { hp: 0, act: 'down', downBy: giant.id, down: 0.002, target: giant.id, alert: 5 });
g.tick(1 / 60);
assert(r.hp > 0 && r.escaping > 5 && r.target === -1);
for (let i = 0; i < 240; i++) g.tick(1 / 60);
assert(range(r, giant) > 8 || r.act === 'out', [range(r, giant), r.x, r.z, r.act]);
console.log(camps.size, 'wild locations, patrolling, giant position and rival recovery verified.');
