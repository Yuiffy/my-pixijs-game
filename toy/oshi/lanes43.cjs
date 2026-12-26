const assert = require('node:assert/strict');
const {
  point,
  clear,
  floor,
  zone,
  shafts,
  archWalk,
  starWalk,
  avenues,
  centralPaths,
  eastLane,
  sidestreets,
  northRoads,
  sideGalleries,
  signCorners,
  jiefang,
  gateX,
  gateZ,
  onRoad,
  streetPlan,
  way,
  route,
} = require('./sim.cjs');

// Road, radar and paving agree. A sign post or tree can sit at the edge,
// never in the walking line. Test the open shafts separately since
// downhill stairs are walkable, but never a way to cross the street.
const map = streetPlan();
let samples = 0;
for (const routePoints of [
  ...avenues,
  ...sidestreets,
  ...northRoads,
  ...sideGalleries,
  eastLane,
  jiefang,
  { points: archWalk },
  starWalk,
  ...centralPaths.map((points) => ({ points })),
]) {
  const { points } = routePoints;
  assert(map.includes(way(points)));
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i];
    const n = Math.ceil(Math.hypot(a - c, b - d) * 6);
    for (let j = 0; j <= n; j++) {
      const x = a + ((c - a) * j) / n,
        z = b + ((d - b) * j) / n,
        p = point(x, z);
      assert(clear(p, routePoints === starWalk ? 2.14 : 0.586), 'blocked ' + [routePoints.name, x, z]);
      assert(Math.abs(floor(x, z, 0)) < 0.31, 'wrong level ' + [routePoints.name, x, z]);
      if (routePoints.width) assert(onRoad(routePoints, x, z));
      for (const s of shafts) {
        for(const f of s.runs){
          const u=Math.abs(x-(f.x+f.endX)/2);
          const v=Math.abs(z-(f.z+f.endZ)/2);
          assert(u>(f.dx?f.length/2:2.18)+.41 || v>(f.dz?f.length/2:2.18)+.41,'shaft '+s.letter);
        }
        if(s.apron)assert(Math.abs(x-s.apron.x)>2.59||Math.abs(z-s.apron.z)>2.59,'elbow '+s.letter);
      }
      ++samples;
    }
  }
}
for (const [x, z] of signCorners) assert(!clear(point(x, z), 0.21), 'missing sign base');
for (const [x, z, name] of [
  [-55.5, -162, '广场西通道'],
  [-81, -168.6, '广场西通道'],
  [75, -168.6, '广场东通道'],
  [55.53, -192, '广场东通道'],
  [-109, -211, '八一路'],
  [117.6, -242, '解放北路'],
  [-79, -228, '广场路'],
  [112, -47, '罗池路'],
  [146, 26.39, '罗池路东一巷'],
  [151, -21.73, '中山东路'],
  [216, 41.4, '曙光东路'],
  [48.5, 96, '立新路'],
  [172, 102.41, '滨江东路'],
  [230, 16, '文惠路'],
  [166.5, 14.2, '印画廊'],
  [gateX, gateZ, '东门城楼'],
  [32, -12.9, '步行街口'],
  [42, -42, '五星街'],
  [32, -87, '公园路'],
  [32, -111, '金鱼巷'],
  [-74, -87.4, '公园路'],
  [4.34, 72, '解放南路'],
  [6, 82.1, '曙光中路'],
]) {
  assert.equal(zone(point(x, z)), name);
}
for (const [x, z] of [
  [165, 14],
  [171, 14],
]) {
  assert(clear(point(x, z)));
  assert(clear(point(x, z, 4.5)));
  assert.equal(floor(x, z, 0), 0);
  assert.equal(floor(x, z, 4.5), 4.5);
  assert.equal(zone(point(x, z, 4.5)), '骑楼晒台');
  assert(route(point(x, z), point(x, z, 4.5)).length > 3);
}
console.log(
  samples,
  'street samples with clearance, legacy and expanded roads, overlays, sign posts, road names and printing gallery checked.',
);
