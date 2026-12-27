// Check fresh and previously explored maps, then follow the same direction
// the HUD shows at 10 Hz. No jumps, noclip, teleport or auto-pickup en route.
const assert = require('node:assert/strict');
const {
  Game, Tactical, TrailPlan, angle, clear, entries, floorNumber, fresh, highSites, landings, mines, nextLevel, point,
  range, readSave, roam, route, sights, steer, stores, streetDistances, tastings, walkingDistance,
} = require('./sim.cjs');

const site = (name) => {
  const q = [...sights, ...stores, ...highSites, ...mines, ...tastings].find((p) => p.name === name);
  assert(q, name);
  return q;
};
const at = (p, src) => Object.assign(p, point(src.x, src.z, src.y));
const g = new Game(fresh());
g.start(6);
const m = new Tactical(g);
at(g.player, site('五星广场'));
m.reset();
g.focus = site('人民广场');
const locked = m.full();
assert(locked.includes('未探明过街路线'));
assert(!locked.includes('data-step='));
assert(!m.path().includes('data-turn'));
g.save.foundPassage = true;
assert.match(m.full(), /解放南路北口 → B1/);
const { focus } = g;
assert(m.handle({ target: { closest: () => ({ dataset: { step: '1' } }) } }));
assert.equal(g.focus, focus);
assert.equal(m.layer, 0);
assert.equal(m.zoom, 86);
assert(Math.hypot(m.cx - entries[0].x, m.cz - entries[0].z) < 3);
const before = m.distances.size;
m.full();
m.reset();
m.full();
assert.equal(m.distances.size, before);
assert.equal(m.plan(), m.plan());
const market = site('青云菜市');
const old = m.meters(market);
at(g.player, market);
m.reset();
m.full();
assert.notEqual(m.meters(market), old);
assert.equal(m.meters(market), '0 m');
at(g.player, site('五星广场'));
m.reset();
m.full();
assert.equal(m.meters(market), old);
for (const [i, entrance] of entries.entries()) {
  const bottom = landings[i];
  for (const [a, b] of [[entrance, bottom], [bottom, entrance]]) {
    at(g.player, a);
    g.focus = b;
    const path = m.plan();
    const step = nextLevel(g.player, path);
    assert.equal(step.name, entrance.name);
    assert.equal(step.down, a === entrance);
    assert.equal(step.to, floorNumber(b));
    assert(step.metres < 3);
    const line = m.path();
    assert(line.includes('data-other-floor'));
    assert(line.includes('data-on-floor'));
    if (step.down) assert(!line.includes('data-turn')); // Player arrow occupies the mouth.
    else assert(line.includes('data-turn="0"'));
  }
}
const hub = site('五星广场');
for (const [name, next] of [
  ['东篱田居', '二层'], ['百货天台', '二层'], ['文惠桥北端', '上桥'], ['柳江大桥', '上桥'],
  ['看看书店', 'B1'], ['地王 · 步步高', 'B1'],
]) {
  const b = site(name);
  const leg = nextLevel(hub, route(hub, b));
  assert.equal(leg.next, next);
  assert(leg.metres > 10);
}
for (const q of [site('客运码头'), site('柳湖廊桥')]) {
  const start = q.name === '客运码头' ? hub : site('柳侯公园');
  assert.equal(nextLevel(start, route(start, q)), null);
}
const places = [hub, site('文惠桥北端'), ...highSites, ...landings];
const plan = new TrailPlan();
for (const start of [hub, market, landings[1], site('百货天台')]) {
  const distances = streetDistances(start, places);
  for (const [i, b] of places.entries()) {
    const path = route(start, b, plan);
    assert.deepEqual(path, route(start, b));
    const length = walkingDistance(start, path, b);
    assert(Number.isFinite(length), b.name);
    assert(Math.abs(length - distances[i]) < 6, b.name);
    if (!path.length) continue;
    const k = Math.floor(path.length / 3);
    const tail = route(path[k], b, plan);
    if (floorNumber(b) === 3 && floorNumber(path[k]) === 3) {
      assert(tail.every((q) => floorNumber(q) === 3));
    } else assert.deepEqual(tail, path.slice(k + 1));
    assert.deepEqual(route(market, b, plan), route(market, b));
  }
}
console.log(entries.length, 'stair pairs, route changes, cached distances, map filters and first crossing OK');
if (process.argv.includes('--walk')) {
  const sim = new Game(readSave({ runs: 3, foundPassage: true, ore: 271 }));
  const map = new Tactical(sim);
  const stops = [
    '青云菜市', '地王 · 步步高', '柳湖廊桥', '文惠桥北端', '客运码头', '看看书店', '冷库钻机', '百货天台',
    '菜市晒台', '风情港天街', '旧址二楼', '东篱田居', '好特电玩', '银菲女仆咖啡厅', '柳侯祠',
  ];
  let count = 0;
  let updates = 0;
  let metres = 0;
  for (const [every, sprint] of [[6, false], [6, true], [10, true]]) {
    for (let k = 1; k < stops.length; k++) {
      roam(sim);
      const p = sim.player;
      at(p, site(stops[k - 1]));
      const b = site(stops[k]);
      sim.focus = b;
      sim.keys.add('KeyW');
      if (sprint) sim.keys.add('ShiftLeft');
      const length = walkingDistance(p, map.plan(), b);
      assert(Number.isFinite(length));
      metres += length;
      const end = Math.min(30000, 600 + length * 24);
      for (let i = 0; i < end && range(p, b) > 0.84; i++) {
        if (i % every === 0) {
          const path = map.plan();
          assert(Number.isFinite(walkingDistance(p, path, b)));
          sim.yaw = angle(p, steer(p, b, path.slice(0, 4)));
          updates++;
        }
        sim.tick(1 / 60);
        assert(clear(p, 0.32), b.name);
      }
      assert(range(p, b) < 0.85, `${stops[k - 1]} → ${b.name}`);
      count++;
    }
  }
  console.log(count, 'legs over', Math.round(metres), 'm,', updates, 'HUD decisions OK');
}
