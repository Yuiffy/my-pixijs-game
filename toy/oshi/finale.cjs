// node toy/oshi/finale.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('../../tmp/oshi/node_modules/esbuild');
const out = path.resolve('tmp/oshi/front-test.cjs');
build.buildSync({
  stdin: {
    contents: ['game', 'world', 'finale', 'dispatch', 'combat', 'capture']
      .map((m) => "export * from './" + m + "'")
      .join('\n'),
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: out,
});
const {
  Game, fresh, point, finaleTick, joinFinale, live, angle, range, roster, actor, moves, downed, dial, booth, vehiclePose, departureTime, exitTime, floor, clear,
} = require(out);
// Sweep the full body, including the overhang at the tightest turn.
const van = { van: true, roles: roster, bay: 0 };
const end = exitTime(van) + departureTime;
let prev;
for (let i = 0; i <= Math.ceil(end * 120); i++) {
  const pose = vehiclePose(van, i / 120);
  const { x, z, yaw } = pose;
  if (prev) assert(Math.hypot(x-prev.x, z-prev.z) < 0.13);
  prev = pose;
  for (const dx of [-2.32, 0, 2.32]) for (const dz of [-1, 0, 1]) {
    const p = point(x + dx*Math.cos(yaw) + dz*Math.sin(yaw), z - dx*Math.sin(yaw) + dz*Math.cos(yaw));
    if (p.x + 0.04 >= 54) {
      assert(Math.abs(p.z + 151) < 1.1);
    } else {
      assert.equal(floor(p.x, p.z, 0), 0);
      assert(clear(p, 0.04, 1.95), JSON.stringify(p));
    }
  }
}
assert(prev.x > 60 && prev.yaw === Math.PI);
const hz = 30;
function start(n, veteran = false) {
  const s = fresh();
  if (veteran) Object.assign(s, { level: 8, rig: 6, dreams: 1, autoPack: true, kits: 1, blades: 1 });
  s.owned = roster.slice(0, n);
  const g = new Game(s);
  g.start(801);
  g.actors = [g.player];
  Object.assign(g.player, point(-26, -156));
  g.actors.push(actor('imp', point(0, -56), 1));
  g.actors[1].act = 'out';
  return g;
}
function step(g, secs) {
  for (let i = 0; i < secs * hz; i++) {
    g.tick(1 / hz);
    g.events.length = 0;
  }
}
function guards() {
  const g = start(2);
  const p = g.player;
  for (const key of ['practice', 'roaming', 'dream']) {
    g[key] = true;
    finaleTick(g, 0.01);
    assert(!g.finale.active);
    g[key] = false;
  }
  p.y = -4;
  finaleTick(g, 0.01);
  assert(!g.finale.active);
  p.y = 0;
  g.time = 697;
  assert(!joinFinale(g, 'sui', p));
  step(g, 0.01);
  assert.equal(g.finale.wave, 1);
  assert(g.finale.wait > 11 && Math.abs(g.remaining - 240) < 0.01);
  assert(joinFinale(g, 'sui', p));
  assert(!joinFinale(g, 'sui', p));
  assert(!joinFinale(g, 'mofu', p));
  assert(joinFinale(g, 'shiori', p));
  step(g, 2);
  const [a, b] = g.actors.filter((o) => o.ally);
  g.hit(a, p, true);
  g.hit(p, b, true);
  g.hit(b, a, true);
  for (const who of [a, b, p]) assert.equal(who.max, who.hp);
  g.key('KeyQ');
  assert.equal(g.lock, -1);
  step(g, 10.1);
  assert(g.finale.left >= 5);
  const boss = g.actors.find((o) => o.wave && o.boss);
  a.hp = 1;
  g.hit(boss, a, false);
  assert.equal(a.act, 'out');
  assert(!downed(g).down);
  for (const o of g.actors.filter((q) => q.wave)) {
    o.hp = 1;
    o.immune = 0;
    g.hit(p, o, true);
  }
  step(g, 0.1);
  assert.equal(g.finale.wave, 2);
  assert(live(a) && a.hp === Math.ceil(a.max / 2));
  assert(!g.boss);
  assert.equal(p.bag, 180);
  g.finish(false, '撤退');
  assert(!g.finale.won && !g.save.clears);
  g.start(802);
  assert(!g.finale.active && !g.finale.joined.length);
}
guards();
{
  const g = start(3);
  g.save.dates = g.save.owned.slice();
  Object.assign(g.player, point(booth.x, booth.z - 2));
  step(g, 0.12);
  assert.equal(g.outing.visitors.length, 3);
  const first = g.save.owned[0];
  assert.equal(dial(g, first), '');
  assert(dial(g, first));
  assert.deepEqual(g.finale.joined, [first]);
  g.save.van = true;
  assert.equal(dial(g, 'all'), '');
  assert.equal(g.dispatch.trips.length, 0);
  assert.equal(g.dispatch.used, 0);
  assert.deepEqual(g.finale.joined, g.save.owned);
  assert.deepEqual(g.called, g.save.owned);
}

// Exercise real windups, collision, damage, emergency medicine and AI without
// changing stats or removing opponents. Dodge on red, counter on orange.
function play(g) {
  const p = g.player;
  const foes = g.actors.filter((a) => a.wave && live(a)).sort((a, b) => range(a, p) - range(b, p));
  g.keys.clear();
  const foe = foes[0];
  if (p.act !== 'idle') return;
  if (p.med && p.max - p.hp > 40 && (!foe || range(p, foe) > 4)) return g.key('KeyR');
  if (!foe) return;
  const incoming = foes.find((b) => {
    const m = moves[b.tech];
    const time = m.wind - b.elapsed;
    return (b.act === 'light' || b.act === 'heavy') && !b.landed && time < 0.18 && range(p, b) < m.reach + 1;
  });
  g.yaw = angle(p, incoming || foe);
  if (g.bursts.some((w) => range(w, p) < w.radius && w.remaining < 0.24) || (incoming && moves[incoming.tech].red)) {
    g.keys.add('KeyA');
    g.key('Space');
  } else if (incoming) g.key('KeyF');
  else if (foes.some((a) => (a.act === 'heavy' || a.act === 'light') && !a.landed && range(p, a) < 5)) {
    g.keys.add('KeyS');
  } else if (p.hp < 65 && p.med && range(p, foe) > 6) g.key('KeyR');
  else if (range(p, foe) > 2.8) g.keys.add('KeyW');
  else if (p.charge >= 100) g.key('KeyC');
  else if (p.stamina >= 27) g.key(foe.breed === 4 || foe.stun > 0 ? 'heavy' : 'light');
  else g.keys.add('KeyS');
}
function campaign(n, pilot = true, veteran = false) {
  const g = start(n, veteran);
  const bank = g.save.bank;
  const alloy = g.save.alloy;
  Object.assign(g.player, point(booth.x, booth.z - 2));
  step(g, 0.1);
  if (n) {
    g.save.van = true;
    assert.equal(dial(g, 'all'), '');
  }
  const checkpoints = [];
  let alliesEngaged = 0;
  while (g.mode === 'raid' && g.time < 225) {
    if (pilot) play(g);
    step(g, 0.01);
    if (g.actors.some((a) => a.ally && (a.act === 'heavy' || a.act === 'light'))) alliesEngaged++;
    if (g.finale.wave > checkpoints.length) checkpoints.push(Math.round(g.time));
  }
  console.log(n, g.reason, Math.round(g.time), 's', checkpoints, 'HP', g.player.hp, 'allied combat', Math.round(alliesEngaged / hz));
  assert.equal(g.mode, 'result');
  if (g.won) {
    assert(g.finale.won);
    assert.equal(g.save.bank - bank, 1200);
    assert.equal(g.save.alloy - alloy, 16);
    assert.equal(g.save.clears, 1);
    assert.equal(g.save.soloClears, n ? 0 : 1);
    assert.equal(g.finale.joined.length, n);
    assert(!n || alliesEngaged > 0);
  }
  return g;
}
assert(!campaign(0, false).won);
assert(!campaign(0).won);
assert(campaign(7).won);
for (const n of [0, 1, 3, 7, roster.length]) assert(campaign(n, true, true).won);
