const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  gardenPins,
  gardenExit,
  gardenCaches,
  gardenLand,
  gardenBridges,
  bridgeAt,
  inGarden,
  shrineLanding,
  beyondWuyi,
  ponds,
  contains,
  point,
  clear,
  move,
  shore,
  floor,
  floorNumber,
  altitude,
  datum,
  trace,
  route,
  steer,
  angle,
  walkingDistance,
  navCount,
  track,
  zone,
  roam,
  range,
  tastings,
  pressLoft,
  ringsAt,
} = require('./sim.cjs');

const near = (a, b) => assert(Math.abs(a - b) < 1e-6, [a, b].join(' vs '));
for (const arch of gardenBridges) {
  const { x, z, span, rise, across } = arch;
  const on = (dist, y = 0) => point(x + (across ? dist : 0), z + (across ? 0 : dist), y);
  for (const d of [1, -1]) {
    const p = on((-span / 2) * d);
    for (let i = 0; i <= span * 8; i++) {
      near(shore(p.z, p.x), p.y);
      near(floor(p.x, p.z, p.y), p.y);
      assert(clear(p, 0.42), JSON.stringify(p));
      assert.equal(floorNumber(p), 0);
      if (i === span * 4) near(p.y, rise);
      if (i === span * 8) break;
      move(p, across ? d / 8 : 0, across ? 0 : d / 8);
    }
    near(p.y, 0);
    near(across ? p.x - x : p.z - z, (span / 2) * d);
    const acrossDeck = (h) => trace(on((-span / 2) * d, h), on((span / 2) * d, h), 0.023);
    assert(acrossDeck(0.55) < 0.5);
    assert.equal(acrossDeck(rise + 0.83), 1);
  }
}
let wet = 0;
for (let x = 138; x <= 246; x += 0.5) for (let z = -271; z <= -117; z += 0.5) {
    if (!ponds.some((pool) => contains(pool, x, z)) || bridgeAt(x, z)) continue;
    assert(!gardenLand(x, z));
    assert(!clear(point(x, z, 0)));
    wet++;
  }
assert.equal(wet, 11944 + 883);
near(datum(165, -231), 3.4);
near(altitude(point(165, -231)), 3.4);
near(datum(165, -217), 0);
assert(trace(point(165, -246, 1.55), point(165, -216, 1.55)) < 0.5);
for (const place of [...gardenPins, gardenExit]) {
  assert(clear(place, 0.4), place.name);
  assert.equal(zone(place), place.name);
  assert(beyondWuyi(place));
}
for (const z of [-218, -166.5]) for (const x of [127.9, 128.4, 129.6, 130.4]) assert(clear(point(x, z), 0.4));
assert(!clear(point(206, -97.6)));
const g = new Game(fresh());
const variants = new Set();
const collected = new Set();
for (let i = 1; i <= 36; i++) {
  g.start(i);
  const caches = g.loot.filter((p) => inGarden(p.x, p.z));
  assert.equal(caches.length, 8);
  assert.equal(new Set(caches.map((p) => [p.x, p.z].join())).size, 8);
  assert.equal(g.actors.filter((p) => inGarden(p.x, p.z)).length, 2);
  assert(g.doors.some((d) => d.name === gardenExit.name));
  for (const q of caches) {
    collected.add([q.x, q.z].join());
    assert(clear(q, 0.4));
    near(floor(q.x, q.z, q.y), q.y);
  }
  variants.add(caches.map((q) => q.x).join());
}
assert.equal(collected.size, gardenCaches.length);
assert.equal(variants.size, 36);
Object.assign(g.player, point(0, 8));
assert(g.unknownCrossing(point(206, -101)));
assert(g.unknownCrossing(gardenExit));
assert(!g.unknownCrossing(pressLoft));
Object.assign(g.player, point(208, -104));
assert(!g.unknownCrossing(gardenExit));
const cross = (a, b, max) => {
  roam(g);
  const p = g.player;
  Object.assign(p, { x: a.x, y: a.y, z: a.z });
  let path = route(p, b);
  const meters = walkingDistance(p, path, b);
  assert(Number.isFinite(meters) && meters < max, [a.x, a.z, b.x, b.z, meters].join());
  g.keys.add('KeyW');
  g.keys.add('ShiftLeft');
  for (let i = 0; i < 60 * (meters / 3 + 8) && range(p, b) > 1.04; i++) {
    if (i % 15 === 0) path = route(p, b);
    g.yaw = angle(p, steer(p, b, path));
    g.tick(1 / 60);
    assert(clear(p, 0.32), JSON.stringify([p.x, p.z, p.y]));
    if (inGarden(p.x, p.z)) assert(gardenLand(p.x, p.z));
  }
  assert(range(p, b) < 1.05, JSON.stringify([a.x, a.z, b.x, b.z, p.x, p.z, p.y]));
};
const gardenPoints = gardenCaches.map(([x, z]) => point(x, z, shrineLanding(x, z) || shore(z, x)));
for (const spot of gardenPoints) {
  cross(gardenExit, spot, 180);
  cross(spot, gardenExit, 180);
}
cross(point(117, -219), point(165, -231), 93);
cross(point(120, -166), gardenPins[3], 137);
cross(point(-17, -29, 4.5), point(-42, -17, 4.5), 54);
cross(point(-42, -17, 4.5), point(-17, -29, 4.5), 54);
cross(point(-42, -17, 4.5), point(-34, -28, 9), 59);
// A hanging rider should pass underneath, while people can still cross
// the alley in either direction on the sky bridge or at street level.
for (let i = 0; i <= 512; ++i) assert(clear(track(1, i / 512), 0.43, 2.27));
for (const [a, b, max] of [
  [point(-72.6, 6), point(-57.6, 35.67, 4.5), 64],
  [point(-57.6, 35.67, 4.5), point(-50.7, 63), 42],
  [point(-73, 6), point(-73, 42), 55],
  [point(-88, 32), point(-54.6, 27.5), 54],
  [point(-61, 44), point(-42, 44), 28],
]) {
  cross(a, b, max);
  cross(b, a, max);
}
cross(point(0, 8), ringsAt, 171);
cross(point(121.78, -29.22), pressLoft, 48);
for (const s of tastings) cross(point(0, 8), s, 161);
console.log({
  navCount,
  wet,
  boxes: collected.size,
  raids: variants.size,
  bridges: gardenBridges.length,
  shops: tastings.length,
});
