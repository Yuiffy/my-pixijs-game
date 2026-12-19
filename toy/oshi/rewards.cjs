const assert = require('node:assert/strict');
const { Game, fresh, point, claim, interactDrill, mines, vault } = require('./sim.cjs');
const s = fresh();
const g = new Game(s);
g.start(40);
const p = g.player;
function place(q) {
  Object.assign(p, point(q.x, q.z, q.y));
}
function wait(n) {
  for (let i = 0; i < n * 60; i++) {
    for (const a of g.actors.slice(1)) a.act = 'out';
    g.tick(1 / 60);
  }
}
g.parcel.drop = point(p.x, p.z, p.y);
g.parcel.stage = 'landed';
assert(claim(g));
assert.equal(g.bonus, 2);
place(mines[1]);
assert(interactDrill(g));
wait(22);
assert.equal(g.dig.cycles[1], 3);
assert(interactDrill(g));
assert.equal(g.bonus, 5);
place(vault);
g.powered = true;
g.interact();
wait(9);
assert(g.open);
assert.equal(g.bonus, 10);
place(g.doors[0]);
g.interact();
wait(7);
assert.equal(g.mode, 'result');
assert.equal(g.save.alloy, 10);
assert.equal(g.save.vaults, 1);
assert.equal(g.save.parcels, 1);
assert.equal(g.save.deep, 1);
assert.equal(g.save.bank, 335);
console.log('Multi-objective raid settled', s.alloy, s.bank, s.deep, s.vaults, s.parcels);
