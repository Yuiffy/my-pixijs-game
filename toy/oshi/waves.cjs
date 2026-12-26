const { Game, fresh, point, range, beacon, roster, live, clear, claim } = require('./sim.cjs');
const assert = require('node:assert/strict');
// The old observation point (0, -168) is now the final battle. Wait on
// the north pavement so this test exercises deliveries instead of a boss.
const lookout = point(0, -236);
assert(clear(lookout));
{
  const g = new Game(fresh());
  // Use a route with an unladen courier. A rescuer already carrying a captive
  // heads to the bus stop instead of stealing the supply box.
  g.start(11);
  Object.assign(g.player, lookout);
  for (let i = 0; i < 95 * 30; i++) {
    g.tick(1 / 30);
    if (g.parcel.stage === 'stolen') break;
  }
  assert.equal(g.finale.active, false);
  assert.equal(g.parcel.stage, 'stolen');
  const a = g.actors[g.parcel.carrier];
  const where = beacon(g);
  assert(a && a.id && range(a, where) < 0.05);
  Object.assign(g.player, point(a.x, a.z + 1.84, a.y));
  a.hp = 1;
  a.immune = 0;
  g.hit(g.player, a, true);
  for (let i = 0; i < 5; i++) g.tick(1 / 30);
  assert.equal(g.parcel.stage, 'landed');
  assert(claim(g));
  assert.equal(g.parcel.opened, 1);
  assert.equal(g.bonus, 2);
  assert(!claim(g));
  g.finish(true, '收回补给');
  assert.equal(g.save.parcels, 1);
  console.log('Intercepted', a.role, g.time.toFixed(2), g.save.bank, g.save.alloy);
}
let seen = 0;
let clipped = 0;
for (let n = 0; n < Number(process.argv[2] || 3); n++) {
  const g = new Game({ ...fresh(), runs: 3 });
  g.start((0x94721b17 * n) % 4294967296);
  const arriving = g.parcel.reserve.slice();
  assert.equal(arriving.length, 3);
  Object.assign(g.player, lookout);
  for (let i = 0; i < 740 * 30; i++) {
    g.tick(1 / 30);
    g.events.length = 0;
    if (i % 45 !== 0) continue;
    for (const a of g.actors) {
      if (a.id && live(a) && !a.vy && !clear(a, 0.29)) clipped++;
    }
  }
  const roles = new Set(g.actors.map((a) => a.role));
  assert.equal(g.finale.active, false);
  assert.equal(g.mode, 'result');
  assert.equal(g.reason, '错过末班车');
  assert(g.parcel.count >= 6);
  assert(arriving.every((r) => roles.has(r)));
  assert.equal(roster.filter((r) => roles.has(r)).length, 8);
  seen += g.parcel.count;
}
console.log('Late waves', seen, 'clips', clipped);
assert.equal(clipped, 0);
