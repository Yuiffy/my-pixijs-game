// Compressed from the horizontal topology of © OpenStreetMap contributors
// (ODbL). Distances and passage sections are for play, see 五星街地图参考.md.
// Coordinates are shared by the street cut, B1 floor, camera, maps and nav.
export const shaftHalfWidth = 2.18;
export const depth = -6;
const h = shaftHalfWidth;
type Pair = [number, number];
type Area = 'south' | 'east' | 'west' | 'annex' | 'square';
const north: Pair = [0, -1];
const south: Pair = [0, 1];
const west: Pair = [-1, 0];
const east: Pair = [1, 0];
export const zoneTint = { south: '#ffce70', east: '#71dfcf', west: '#89bdff', annex: '#ffae90', square: '#ff97ce' };
export function stepRun(x: number, z: number, [dx, dz]: Pair, y: number, drop: number, length: number) {
  return { x, z, dx, dz, y, drop, length, endX: x + dx * length, endZ: z + dz * length };
}
type Run = ReturnType<typeof stepRun>;
function shaft(
  letter: string,
  source: number | null,
  name: string,
  badge: string,
  area: Area,
  x: number,
  z: number,
  dir: Pair,
  turn?: Pair,
) {
  const [dx, dz] = dir;
  const [tx, tz] = turn || dir;
  const runs: Run[] = [];
  const cx = x + dx * 10;
  const cz = z + dz * 10;
  const apron = turn ? { x: cx, z: cz, y: depth / 2 } : null;
  // With an elbow, both runs end flush with a shared 4.36 m square landing.
  const outline: Pair[] = turn
    ? [
        [-h, 0],
        [h, 0],
        [h, 10 - h],
        [10, 10 - h],
        [10, 10 + h],
        [-h, 10 + h],
      ].map(([u, v]) => [x + u * tx + v * dx, z + u * tz + v * dz])
    : [
        [-h, 0],
        [h, 0],
        [h, 16],
        [-h, 16],
      ].map(([u, v]) => [x + u * dz + v * dx, z - u * dx + v * dz]);
  if (turn) {
    runs.push(stepRun(x, z, dir, 0, 3, 10 - h), stepRun(cx + h * tx, cz + h * tz, turn, -3, 3, 10 - h));
  } else runs.push(stepRun(x, z, dir, 0, 6, 16));
  const end = runs[runs.length - 1];
  const bottom = { x: end.endX, z: end.endZ, dx: tx, dz: tz };
  const color = letter === 'T' ? '#75e7ff' : letter === 'E' ? '#9ad9ff' : letter === 'D' ? '#ff9baf' : zoneTint[area];
  const mapName = source || letter === 'T' ? name : `${letter} · ${name}`;
  const title = letter === 'T' ? '好特电玩' : area === 'annex' ? '桥头支线' : source === 875 || source === 876 ? '人防地下街' : '龙城地下街';
  return {
    letter,
    source: source && 1275168000 + source,
    name,
    badge,
    area,
    title,
    x,
    z,
    dx,
    dz,
    runs,
    apron,
    outline,
    bottom,
    color,
    mapName,
  };
}

// Single letters on old game-only links are retained for existing walking
// tours. Real-world stairs are identified by their side, not made-up numbers.
export const shafts = [
  shaft('A', 892, '解放南路北口', '南', 'east', -3, -111, west, north),
  shaft('B', 875, '中山中路西侧', '西', 'south', -104, -3, north, east),
  shaft('C', 876, '中山中路东侧', '东', 'south', -70, -3, north, west),
  shaft('D', null, '曙光中路', 'D', 'annex', -47, 108, north),
  shaft('E', null, '龙城路桥头', 'E', 'annex', -88, 86, north),
  shaft('F', null, '人民广场', 'F', 'square', -26, -155, south),
  shaft('G', 874, '龙城路南段西侧', '西', 'south', -92, -26, west, north),
  shaft('H', 873, '龙城路南段东侧', '东', 'south', -82, -26, east, north),
  shaft('I', 879, '公园路口西南', '西南', 'south', -93, -71, west, north),
  shaft('J', 877, '公园路口东南', '东南', 'south', -79, -71, east, north),
  shaft('K', 880, '公园路口西北', '西北', 'south', -91, -100, west, south),
  shaft('L', 878, '公园路口东北', '东北', 'south', -81, -100, east, south),
  shaft('M', 890, '龙城路北段西侧', '西', 'south', -88, -116, west, south),
  shaft('N', 889, '龙城路北段东侧', '东', 'south', -78, -116, east, south),
  shaft('O', 882, '五一路口西侧', '西', 'west', -117, -119, south, east),
  shaft('P', 883, '五一路口东侧', '东', 'east', -49, -119, south, west),
  shaft('Q', 887, '映山街口', '南', 'west', -136, -104, east, north),
  shaft('R', 886, '五一路西段北侧', '北', 'west', -112, -151, west, south),
  shaft('S', 893, '五一路东段北侧', '北', 'east', 37, -170, east, south),
  // Separate shop stairs, not an extra public Longcheng exit.
  shaft('T', null, '广惠大厦', 'B1', 'annex', -7.12, -29, north),
];
export type Shaft = (typeof shafts)[number];
export const flights = shafts.flatMap((s) => s.runs);
export const entries = shafts.map((s) => ({ x: s.x - s.dx, z: s.z - s.dz, y: 0, name: s.mapName }));
export const landings = shafts.map(({ bottom: s, mapName }) => ({
  x: s.x + 2 * s.dx,
  z: s.z + 2 * s.dz,
  y: depth,
  name: mapName,
}));

export function nearMouth(x: number, z: number) {
  return shafts.find((s) => {
    const u = (x - s.x) * s.dx + (z - s.z) * s.dz;
    return u >= -3.7 && u <= 1.5 && Math.abs((x - s.x) * s.dz - (z - s.z) * s.dx) < h + 0.87;
  });
}
export function slope(x: number, z: number) {
  // Cheap broad phase: nav quantises the entire city at startup and this
  // query is also used in every narrow movement test.
  if (x > 51 || x < -138 || z > 108 || z < -173) return null;
  for (const s of shafts) {
    if (Math.abs(x - s.x) > 16 || Math.abs(z - s.z) > 16) continue;
    const a = s.apron;
    if (a && Math.abs(x - a.x) <= h && Math.abs(z - a.z) <= h) return a.y;
    for (const f of s.runs) {
      const u = x - f.x;
      const v = z - f.z;
      const forward = u * f.dx + v * f.dz;
      if (forward < 0 || forward > f.length || Math.abs(u * f.dz - v * f.dx) > h) continue;
      return f.y - (f.drop * forward) / f.length;
    }
  }
  return null;
}
