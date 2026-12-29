import { fqMall, fqStairs } from './fq-plan';
import { inPress } from './lianhua-plan';
import { tastingFixtures } from './tastings';
import { gardenZone, inGarden, bridgeAt, gardenTrace } from './garden-plan';
import { westArch } from './market-plan';
import { jiefang, starWalk, sidestreets, onRoad, marketWest, marketFork, marketWay } from './avenues';
import { northZone } from './north-plan';
import { easternZone, gateX, gateZ } from './east-plan';
import { altitude, bridgeStart, bridgeEnd, bridgeRise, datum, reliefTrace } from './relief';
import { arcadeWalls } from './arcade-plan';
import { shore } from './river-ground';
import { foodGate, promenadePlan } from './promenade-plan';
import { bookWalls, bookRamps, bookName } from './book-plan';
import { nearMouth, slope } from './underground-plan';
import { level, inside, edges, underground, surfaceTrace, undergroundName, shops as basementShops } from './tunnel';
import { parts, tiny, origin, bedroomName } from './mini-plan';
import { district, outerBoxes, outerSpawn, outerZones, onLand } from './district';
import { expansion, links } from './elevated';
// Metres. North is -Z, east is +X, heading increases clockwise from north.
export type Point = { x: number; z: number; y: number };
export const point = (x: number, z: number, y = 0): Point => ({ x, z, y });
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const range = (a: Point, b: Point) => Math.hypot(a.x - b.x, altitude(a) - altitude(b), a.z - b.z);
export const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z);
export const delta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
export function mixSeeds(seed: number, stream: number) {
  // The stream identifier is XORed into the seed so legacy replays stay reproducible.
  // eslint-disable-next-line no-bitwise
  return seed ^ stream;
}
export function random(seed: number) {
  seed = ((seed % 4294967296) + 4294967296) % 4294967296;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
export const half = 292;
export type Solid = Point & { w: number; d: number; h: number; type: string };
export const solids: Solid[] = [];
function rect(l: number, t: number, r: number, b: number, h: number, type = 'block', y = 0) {
  solids.push({ ...point((l + r) / 2, (t + b) / 2, y), w: r - l, d: b - t, h, type });
}
// Orthogonalised, compressed street plan. Jiefang runs north/south, Zhongshan across, Wuxing hooks east.
for (const r of district) rect(...r);
rect(-65, -84, -51, -61, 23);
rect(-84, -67, -65, -61, 17);
rect(-81, -83, -75, -75, 12);
rect(-44, -84, -10, -61, 25);
rect(7, -84, 48, -64, 17);
rect(48, -84, 84, -52, 26);
rect(-84, -52, -65, -40, 15);
rect(-83, -40, -76, -30, 12);
rect(-68, -40, -65, -26, 15);
rect(-84, -21, -65, -17, 11);
rect(8, -47, 30, -30, 20);
rect(30, -41, 42, -36, 20);
rect(50, -43, 60, -30, 11);
// The lit passage under the gallery continues into Zhongshan East Road.
rect(69, -44, 84, -22.8, 23, 'cinema');
rect(69, -16.2, 84, -9, 23, 'cinema');
rect(69, -22.8, 84, -16.2, 18.35, 'cinema', 4.65);
rect(50, -21, 60, -10, 13);
for (const f of tastingFixtures) rect(...f);
for (const r of fqMall) rect(...r);
links.push(...fqStairs);
// Offset passages break the long line of fire from the east-west road.
// Players can slip through either arcade or cut across the open stalls.
rect(-53, 9, -49, 24, 11);
rect(-43, 9, -34, 24, 11);
rect(-49, 9, -43, 24, 6.4, 'eatRoof', 4.6);
rect(-37, 31, -34, 40, 14);
rect(-43, 31, -37, 40, 9.4, 'eatRoof', 4.6);
for (const [x, z] of [
  [-48.36, 14],
  [-43.64, 20],
  [-42.36, 36],
  [-51.25, 24.7],
  [-37.25, 30.31],
]) {
  rect(x - 0.64, z - 1.17, x + 0.64, z + 1.17, 1.15, 'foodBar');
}
for (const r of bookWalls) rect(...r);
links.push(...bookRamps);
rect(-84, 49, -55, 84, 20);
rect(-48, 49, -9, 69, 12);

rect(32, 10, 54, 25, 23);
rect(62, 8, 84, 25, 14);
for (const r of arcadeWalls) rect(...r);
rect(10, 45, 23, 69, 11);
// North terrace of Taihua, with a through lane to Xinhua underneath.
// Two stairs keep a player who stops at the tea house from being trapped.
rect(6.37, 39.86, 26.45, 45, 0.34, 'slab', 4.16);
for (const x of [8.18, 24.74]) {
  links.push({ x, z: 57, dx: 0, dz: -1, width: 3.25, y: 0 });
  for (const d of [40.33, 44.44]) rect(x - 0.212, d - 0.212, x + 0.212, d + 0.212, 4.16, 'pier');
  const side = x < 10 ? 6.43 : 26.39;
  rect(side - 0.066, 39.88, side + 0.066, 44.97, 1.01, 'rail', 4.5);
}
rect(6.38, 39.86, 26.43, 40.02, 1.01, 'rail', 4.5);
// Frontages use one local frame for the sign, model, interaction and map.
// Yaw zero faces +Z. x/z is the public side of the counter, not the wall.
function storefront(
  name: string,
  hint: string,
  bonus: string,
  color: string,
  x: number,
  z: number,
  y: number,
  yaw: number,
  width: number,
) {
  const dx = Math.round(Math.sin(yaw));
  const dz = Math.round(Math.cos(yaw));
  const face = dx || dz;
  return { ...point(x + dx * 1.84, z + dz * 1.84, y), name, hint, bonus, color, face, yaw, width, wall: point(x, z, y) };
}
const bookseller = basementShops.find((s) => s.specialty)!;
export const stores = [
  storefront('带宝螺蛳粉', '公园路口东南 · 聚宝大厦旁', '加辣加蛋 · 生命上限 +35，回血 65', '#ff8966', -51, -72.5, 0, Math.PI / 2, 7.62),
  storefront('好特电玩', '解放南路 · 广惠大厦 B1', '满格开局 · 战技充满，普攻击中多攒 6 点', '#65edff', -16.58, -53, -6, 0, 10.38),
  storefront('东篱田居', '新华书店往南 · 泰华大厦 2F', '茶歇 · 体力回满，恢复加快', '#ffcf73', 16.5, 45, 4.5, Math.PI, 9.82),
  storefront('银菲女仆咖啡厅', '公园路以北 · 金鱼巷', '下午茶 · 补给 +2，每份多回 12', '#ffa9d6', 30.5 + 41 / 12, -115, 0, 0, 6.78),
  storefront('看看书店', '解放南路北口 · 地下街东区', '街巷图册 · 侦察延长 120 秒', '#8affc8', bookseller.x, bookseller.z, -6, bookseller.yaw, bookseller.w - 0.08),
];
for (const s of stores) {
  const x = (s.wall.x + s.x) / 2;
  const z = (s.wall.z + s.z) / 2;
  const dx = s.x === s.wall.x ? 1.276 : 0.391;
  const dz = s.x === s.wall.x ? 0.391 : 1.276;
  rect(x - dx, z - dz, x + dx, z + dz, 1.043, 'shopDesk', s.y);
  // Side jambs are in front of the facade. Test the real footprints so
  // neither a sideways dodge nor a returning camera clips through them.
  for (const side of [-1, 1]) {
    const along = (s.width / 2 - 0.129) * side;
    const ux = Math.round(Math.cos(s.yaw));
    const uz = -Math.round(Math.sin(s.yaw));
    const cx = s.wall.x + ux * along - uz * 0.38;
    const cz = s.wall.z + uz * along + ux * 0.38;
    const a = ux ? 0.123 : 0.374;
    const b = ux ? 0.374 : 0.123;
    rect(cx - a, cz - b, cx + a, cz + b, 3.114, 'shopDesk', s.y);
  }
  if (s === stores[1]) for (const k of [-1, 1]) {
    const center = s.wall.x + 3.104 * k;
    rect(center - 0.916, s.wall.z + 0.094, center + 0.916, s.wall.z + 1.31, 2.626, 'shopDesk', s.y);
  }
  if (s === stores[2]) for (const k of [-1, 1]) {
    const center = s.wall.x + 5.777 * k;
    rect(center - 0.534, 44.062, center + 0.534, 44.806, 1.338, 'shopDesk', s.y);
  }
}
// Skywalk, stairs rise towards x=0 from either side, clear pedestrian underpass.
export const ramps = links;
links.push({ x: -35, z: 0, y: 0, dx: 1, dz: 0, width: 4.8 }, { x: 35, z: 0, y: 0, dx: -1, dz: 0, width: 4.8 });
// Two separate overlooks free up the view across the square. The crossing
// along the north side also leaves an open view of the street gate.
for (const x of [-23, 9.7]) rect(x, -2.4, x + 13.3, 2.4, 0.48, 'bridge', 4.02);
// Stepped circle for the fountain surround. A jump can land on the rim.
function poolRing(radius: number, y: number, h: number, type: string, bands: number) {
  const size = radius / bands;
  for (let i = -bands; i < bands; i++) {
    const halfWidth = Math.sqrt(radius * radius - ((i + 0.5) * size) ** 2);
    rect(-halfWidth, i * size, halfWidth, (i + 1) * size, h, type, y);
  }
}
poolRing(4.17, 0, 0.47, 'basin', 7);
poolRing(2.83, 0.47, 1.76, 'fixture', 5);
rect(-2.72, -0.71, 2.96, 0.71, 5.63, 'fixture', 2.23);
for (const r of expansion) rect(...r);
promenadePlan(solids, links);
for (const r of links) for (let i = 0; i < 30; i++) {
    const x = r.x + (i + 0.5) * 0.4 * r.dx;
    const z = r.z + (i + 0.5) * 0.4 * r.dz;
    const w = r.dx ? 0.2 : r.width / 2;
    const d = r.dz ? 0.2 : r.width / 2;
    rect(x - w, z - d, x + w, z + d, (i + 1) * 0.15, 'stair', r.y);
  }
for (const x of [-21, -12.25, 12.25, 21]) for (const z of [-1.9, 1.9]) rect(x - 0.34, z - 0.34, x + 0.34, z + 0.34, 4.02, 'column');
for (const [x, z] of [
  [-4, -51],
  [4, -16],
  [48, -14],
  [-42, 5],
  [-42, -5],
  [29, 5],
  [46, 5],
  [-5, 26],
  [5, 32],
  [-3, 57],
  [11, 41],
  [57, 44],
  [-36, 44],
  [-59, -37],
  [-63, 44],
  [28, 25],
  [65, -35],
]) rect(x - 1.55, z - 0.94, x + 1.55, z + 0.94, 2.48, 'stall');
for (const [x, z] of [
  [-5, 15],
  [5, 20],
  [-24, 8],
  [-11, -5],
  [38, 5],
  [37, -5],
  [-60, 4],
  [63, 4],
  [63, -48],
  [7.65, 61],
  [-59, 17],
  [27, 50],
  [57, -3],
]) rect(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree');
export const zones = [
  ...outerZones,
  ['步行街北段', 0, -55],
  ['广场南侧', 0, 24],
  ['广场西侧', -44, 0],
  ['东街口', 53, 0],
  ['风情港内街', -36, 44],
  ['星环百货', -37, -39],
  ['步行街东段', 46, -27],
  ['骑楼里', 57, 30],
  ['南口', 0, 76],
  ['广场外侧', 0, 0],
] as const;
export const exits = [
  { ...point(-78, 0), name: '中山中路西段' },
  { ...point(78, 0), name: '东街口' },
  { ...point(0, 79), name: '南口车站' },
  { ...point(0, -79), name: '北口车站' },
];
export const spawns = [
  point(0, 48),
  point(-38, 0),
  point(0, -43),
  point(46, 0),
  point(-60, 28),
  point(27, 42),
  point(65, -26),
  point(0, 68),
  point(-31, -56),
  point(-6, -5),
  point(58, 59),
  point(33, -54),
];
export const caches = [
  point(-5, 38),
  point(3, 54),
  point(-4, 66),
  point(6, -44),
  point(9, -52),
  point(-4, -62),
  point(14, 0, 4.5),
  point(-16, 0, 4.5),
  point(-24, 6),
  point(-46, -5),
  point(44, -5),
  point(-57, 27),
  point(-48, 27),
  point(-36, 46),
  point(-17, 43),
  point(-51, 74),
  point(-68, 46),
  point(-65, -3),
  point(-60, -39),
  point(-47, -23),
  point(-31, -55),
  point(-47, -78),
  point(29, -53),
  point(49, -47),
  point(64, -38),
  point(46, -24),
  point(18, -26),
  point(27, 21),
  point(57, 30),
  point(71, 29),
  point(59, 55),
  point(32, 59),
  point(26, 68),
  point(70, 76),
  point(-4, 10),
  point(5, -10),
  point(-28, 19),
  point(14, 38),
  point(21, 6),
  point(-8, -25),
];
export const outerCaches = outerBoxes.map(([x, z, y]) => point(x, z, y ?? shore(z, x)));
export const outposts = outerSpawn.map(([x, z]) => point(x, z, shore(z, x)));
export const within = (p: Point, s: Solid, pad = 0) => Math.abs(p.x - s.x) < s.w / 2 + pad && Math.abs(p.z - s.z) < s.d / 2 + pad;
// Local broadphase for surface and collider queries.
const bins = new Map<number, Solid[]>();
const bin = (x: number, z: number) => Math.floor(x / 5) + Math.floor(z / 5) * 256;
const above = [...solids, ...edges];
const below = [...above, ...underground];
for (const s of [...below, ...parts]) {
  for (let u = Math.floor((s.x - s.w / 2 - 1.5) / 5); u <= Math.floor((s.x + s.w / 2 + 1.5) / 5); u++) {
    for (let v = Math.floor((s.z - s.d / 2 - 1.5) / 5); v <= Math.floor((s.z + s.d / 2 + 1.5) / 5); v++) {
      const k = u + v * 256;
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k)!.push(s);
    }
  }
}
export const candidates = (x: number, z: number) => bins.get(bin(x, z)) || [];
export function walkable(s: Solid) {
  return (
    s.type === 'gardenStep' ||
    s.type === 'marketWalk' ||
    s.type === 'arcWalk' ||
    s.type === 'rampart' ||
    s.type === 'basin' ||
    s.type === 'slab' ||
    s.type === 'bridge' ||
    s.type === 'stair' ||
    s.type === 'podium'
  );
}
// Keep support and collision footprints identical at slab edges. Stair treads
// still use their own narrow run and wider crosswise margin.
export const footRadius = 0.37;
const onAbutment = (x: number, z: number) => x > 226.07 && x < 237.93 && z >= bridgeStart - 0.001 && z <= bridgeEnd;
export function floor(x: number, z: number, y: number) {
  let ground = tiny(x) ? 0 : level(x, z, y);
  for (const s of candidates(x, z)) {
    const height = s.y + s.h;
    const step = s.type === 'stair' || s.type === 'gardenStep';
    const margin = step ? 0.0001 : footRadius;
    const edge = step ? 0.371 : margin;
    if (
      height > ground &&
      height <= y + 0.31 &&
      walkable(s) &&
      Math.abs(x - s.x) <= s.w / 2 + (s.w > 1 ? edge : margin) &&
      Math.abs(z - s.z) <= s.d / 2 + (s.d > 1 ? edge : margin)
    ) ground = height;
  }
  // Collision boxes below the bridge are discretised for the broad phase.
  // The actual walkable top is the same continuous surface as the asphalt.
  if (onAbutment(x, z) && ground > 0) {
    const deck = bridgeRise(z);
    if (deck <= y + 0.31) return deck;
  }
  return ground;
}
export function clear(p: Point, r = footRadius, h = 1.65) {
  if (p.y < 0 && ((p.x < 150 && p.z < 119 && !inside(p.x, p.z)) || level(p.x, p.z, p.y) > p.y + 0.31)) return false;
  for (const s of candidates(p.x, p.z)) {
    if (p.y >= s.y + s.h - 0.01 || p.y + h <= s.y) continue;
    if (walkable(s) && p.y + 0.31 >= s.y + s.h) continue;
    if (within(p, s, r)) return false;
  }
  return tiny(p.x) ? Math.abs(p.x - origin) <= 56 && Math.abs(p.z) <= 52 : onLand(p.x, p.z);
}
export function move(p: Point & { jumping?: boolean }, dx: number, dz: number, r = footRadius) {
  const test = point(p.x, p.z, p.y);
  // A basement approach to the back of a ramp also samples the street above.
  // Limit the total rise before changing levels, including a two-axis turn.
  // Applying the walking step to a jump would boost its arc on every tread.
  const top = p.y + 0.31;
  for (const k of ['x', 'z'] as const) {
    test[k] += k === 'x' ? dx : dz;
    const shift = p.jumping ? datum(p.x, p.z) - datum(test.x, test.z) : 0;
    // A dash can clear the lip from more than 9 cm below street level.
    // Sample the pavement only on that last step out, never from a B1
    // corridor beneath the same street or during a jump.
    const leavingStairs = !p.jumping && p.y < -0.09 && top >= 0 &&
      slope(p.x, p.z) !== null && slope(test.x, test.z) === null;
    const y = floor(test.x, test.z, leavingStairs ? 0 : p.y + shift);
    // Returning north on the level bridge decreases local Y. Treating
    // that as a fall would lift a runner above the surface every few steps.
    const followingDeck = !p.jumping && y < p.y && (onAbutment(p.x, p.z) || onAbutment(test.x, test.z)) &&
      Math.abs(p.y - bridgeRise(p.z)) < 0.001 && Math.abs(y - bridgeRise(test.z)) < 0.001;
    const arch = !p.jumping && p.z < -152 && p.x > 178 && (bridgeAt(p.x, p.z) || bridgeAt(test.x, test.z)) &&
      Math.abs(p.y - floor(p.x, p.z, p.y)) < 0.001 && Math.abs(p.y - y) <= 0.31;
    test.y = followingDeck || arch ? y : Math.max(y, p.y + shift);
    if (y <= (p.jumping ? p.y + shift : top) && clear(test, r)) {
      p[k] = test[k];
      p.y = test.y;
    } else test[k] = p[k];
  }
}
// Slab ray intersection shared by camera and combat.
export function trace(a: Point, b: Point, pad = 0) {
  return reliefTrace(a, b, pad, tracePlane);
}
function tracePlane(a:Point, b:Point, pad:number) {
  let best = Math.min(surfaceTrace(a, b), gardenTrace(a, b, pad));
  for (const s of Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1
    ? candidates(a.x, a.z)
    : tiny(a.x)
      ? parts
      : a.y < 0 || b.y < 0
        ? below
        : above) {
    const x = s.x - s.w / 2 - pad;
    const z = s.z - s.d / 2 - pad;
    const u = s.x + s.w / 2 + pad;
    const v = s.z + s.d / 2 + pad;
    if ((a.x < x && b.x < x) || (a.x > u && b.x > u) || (a.z < z && b.z < z) || (a.z > v && b.z > v)) continue;
    const dx = b.x - a.x || 1e-8;
    const dz = b.z - a.z || 1e-8;
    const dy = b.y - a.y || 1e-8;
    const ax = (x - a.x) / dx;
    const bx = (u - a.x) / dx;
    const az = (z - a.z) / dz;
    const bz = (v - a.z) / dz;
    const ay = (s.y - pad - a.y) / dy;
    const by = (s.y + s.h + pad - a.y) / dy;
    const near = Math.max(Math.min(ax, bx), Math.min(az, bz), Math.min(ay, by), 0);
    if (near < best && near <= Math.min(Math.max(ax, bx), Math.max(az, bz), Math.max(ay, by))) best = near;
  }
  return best;
}
export const eye = (p: Point, h = 1.25) => point(p.x, p.z, p.y + h);
export const visible = (a: Point, b: Point) => trace(eye(a), eye(b)) >= 1;
export function zone(p: Point) {
  if (tiny(p.x)) return bedroomName(p.x, p.z, p.y);
  if (p.z >= 108 && p.z <= 153 && Math.abs(p.x + 88) <= 4.4 && p.y > 0.1) return '柳江大桥';
  if (p.y < -0.1 && p.x < 150 && p.z < 119) return undergroundName(p.x, p.z);
  const mouth = p.y < 2.7 && nearMouth(p.x, p.z);
  if (mouth && mouth.letter === 'T') return mouth.name;
  if (p.y > 0.15 && p.x >= 6.3 && p.x <= 26.5 && p.z >= 39.78 && p.z <= 57) return '泰华大厦 · 二楼';
  if (p.x >= -65 && p.x <= -44 && p.z < -62 && p.z >= -84) return '聚宝大厦旁';
  if (mouth) return mouth.source ? mouth.name : `${mouth.name} · ${mouth.letter}口`;
  if (inGarden(p.x, p.z)) return gardenZone(p.x, p.z);
  if (p.z < -137) return northZone(p);
  if (p.z < -120) return '五一路';
  // Street names are reserved for verified blocks. The nearest generic
  // neighbourhood below is deliberately not used to extrapolate a road.
  if (p.z > 136 && p.z < 148 && Math.abs(p.x) < 22 && p.y > 2.7) return '观江平台';
  if (p.y < 2.8 && p.z >= -30 && p.z <= -24 && p.x > 94 && p.x < 108) return '中山东路 · 美意的茶';
  if (p.y < 2.8 && p.z >= 10 && p.z <= 25 && p.x > 54 && p.x < 59) return '老潘广州风味面食';
  if (p.y > 2.9 && p.x >= -62.1 && p.x <= -48 && p.z >= 31 && p.z <= 52) return '风情港天街';
  if (p.x > -84.07 && p.x <= -62 && p.z >= 8.86 && p.z <= 39.08) return p.y > 2.9 ? '风情港 · 电器二楼' : '风情港 · 京东电器';
  if (inPress(p.x, p.z)) return p.y > 2.8 ? '联华印刷厂旧址 · 二楼' : '联华印刷厂旧址';
  if (p.x > 10 && p.x < 23.9 && p.z > -22 && p.z < -7.45) return p.y > 2 ? '东都 · 二楼餐厅' : '东都百货';
  if (p.x > -51.2 && p.x < -13 && p.z > -20.631 && p.z < -5.42) return p.y > 7.45 ? '工贸楼顶花园' : p.y > 2.75 ? '工贸 · 二层连廊' : '工贸大厦';
  if (p.x > -41.89 && p.x < -38.11 && p.z >= -26 && p.z <= -20.6 && p.y > 7.45) return '天台连桥';
  const eastern = easternZone(p);
  if (eastern) return eastern;
  if (p.z >= 140 && p.x > 70 && p.x < 99 && p.y < 0) return '柳江水上喷泉';
  if (p.z >= 140 && p.x > 100 && p.y < 0) return '步道东段';
  if (Math.abs(p.x + 88) <= 6 && p.z >= 68 && p.z < 120) return '龙城路桥头';
  if (Math.abs(p.x + 88) <= 6 && p.z >= 120 && p.z <= 153) return '柳江大桥下';
  if (p.y < 3 && p.z >= 85 && p.z <= 111 && p.x > -43.09 && p.x < -16.82) return '风情港夜市';
  if (p.y < 3 && p.z >= 91 && p.z < 112 && p.x > 8 && p.x < 19.5) return '沿江小巷';
  if (p.y < 3 && p.z >= 112 && p.z < 123 && p.x > -42 && p.x < 48.5) return '滨江步道入口';
  if (p.z >= 123 && p.z <= 153 && p.x > -84 && p.x < -25 && p.y < 0) return '滨江步道';
  if (p.z >= -120 && p.z < 68 && onRoad(sidestreets[2], p.x, p.z, 1.2)) return '龙城路';
  if (p.z >= 113 && p.z <= 124 && p.x > 87) return '滨江东路';
  if (p.y < 3 && p.z > 75 && p.z < 80.8 && p.x >= -11.5 && p.x <= 1.5) return '南口车站';
  if (p.z >= 78 && p.z <= 91 && p.x > -84 && p.x < 86 && p.y < 3) return p.x < 48.5 ? '曙光中路' : '曙光东路';
  if (p.z >= 111 && p.z <= 119 && p.x >= -83 && p.x < -42) return '曙光中路';
  if (p.x >= 31 && p.x <= 79 && p.z >= 33 && p.z <= 84) return '骑楼里';
  if (p.x >= 30 && p.x <= 39 && p.z > -107 && p.z < -90) return '金鱼巷口';
  if (p.y < 3 && Math.abs(p.x - foodGate.x) < foodGate.half && Math.abs(p.z - foodGate.z) < 5) return foodGate.name;
  if (p.y < 3 && p.x >= 49 && p.x < 65 && p.z > -26.7 && p.z < -21.8) return '中山东路';
  if (p.x >= 62 && p.x <= 87 && p.z >= -48 && p.z <= -23) return '星光影城外';
  const bookstore = bookName(p);
  if (bookstore) return bookstore;
  if (p.z > -84 && p.z < -72 && p.x >= 39 && p.x <= 47) return '步行街北巷';
  if (p.y > 2.7 && Math.abs(p.z) <= 2.6 && Math.abs(p.x) < 28 && Math.abs(p.x) > 9) return p.x < 0 ? '西观景台' : '东观景台';
  if (p.x >= 80 && p.x <= 123 && p.z > 31 && p.z < 80) return p.y > 7.5 ? '酒店天台' : p.y > 3 ? '酒店平台' : '观景酒店';
  if (p.x >= -61 && p.x <= -30 && p.z >= 9 && p.z <= 47) return '风情港内街';
  if (p.z <= -107 && p.x >= 7 && p.x <= 58) return '金鱼巷';
  if (p.z >= -94 && p.z <= -83 && p.y < 3 && onRoad(sidestreets[0], p.x, p.z, 1.26)) return '公园路';
  if (
    p.x > 7 &&
    p.x < 62 &&
    p.z <= -25.6 &&
    p.z >= -71 &&
    Math.abs(Math.hypot(Math.max(0, p.x - 14), p.z + 26) - 34) < 11
  ) return p.y > 3 ? '五星环廊' : '五星街';
  if (p.x < -93 && p.z >= -3 && p.z <= 89 && p.y < 2.71) {
    if (p.x < -106 && Math.abs(p.z) <= 3.18) return '中山西路';
    if (Math.abs(p.x - westArch.x) < westArch.pier && Math.abs(p.z - westArch.z) < 4) return '曙光西街牌坊';
    if (onRoad(marketWest, p.x, p.z, 1.06)) return marketWest.name;
    if (p.z < 43 && (onRoad(marketWay, p.x, p.z, 1.61) || onRoad(marketFork, p.x, p.z, 1.82))) return marketWay.name;
    if (p.z >= 39.1 && p.z < 48.1 && p.x <= -116 && p.x >= -125.5) return '螺神巷 · 螺之神韵';
  }
  if (p.x >= -128 && p.x <= -100 && p.z >= 43 && p.z < 82) return p.y > 3 ? '菜市晒台' : '青云菜市';
  if (p.x >= -57 && p.x <= -11 && p.z >= -52 && p.z <= -26) return p.y > 7.5 ? '百货天台' : p.y > 2.6 ? '百货二楼' : '百货中庭';
  if (p.y < 2.7 && p.x > 9 && p.x < 47 && p.z > -23 && onRoad(starWalk, p.x, p.z, 0.65)) return starWalk.name;
  if (p.z >= -22 && p.z <= -10 && p.x > 11 && p.x < 42) return p.y > 2 ? '东侧停车楼顶' : '五星街停车场';
  if (Math.abs(p.x) < 8 && p.z >= -68 && p.z <= -12 && p.y < 3) return '解放南路';
  if (Math.abs(p.x) < 11 && Math.abs(p.z) < 12) return '五星广场';
  if (p.z >= 12 && p.z < 78 && p.y < 3 && onRoad(jiefang, p.x, p.z, 2.56)) return '解放南路';
  if (Math.abs(p.z) <= 7 && p.x <= -11 && p.x > -83) return '中山中路';
  if (p.y > 3 && p.z < -3) return p.x < -14 ? '西侧连廊' : '空中步道';
  let result = '';
  let best = Infinity;
  for (const [name, x, z] of zones) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) {
      best = d;
      result = name;
    }
  }
  return result;
}

export const circuits = [
  { ...point(-26, -39), name: '百货中庭' },
  { ...point(24, -14), name: '东停车楼' },
  { ...point(-42, -17, 4.5), name: '西侧机房' },
];
export const vault = { ...point(-35, -30, 9), name: '天台金库' };
export const premium = [
  point(-41, -36),
  point(-47, -29),
  point(-31, -47),
  point(-50, -33, 4.5),
  point(-37, -50.7, 4.5),
  point(-15, -42, 4.5),
  point(-54, -30, 9),
  point(-33, -17, 4.5),
  point(-9, -20, 4.5),
  point(13, -17, 4.5),
  point(39, -13, 4.5),
  point(32, -18),
  point(17, -19),
  point(97, 61, 9),
  point(109, 60, 9),
  point(101, 75, 4.5),
  point(-115, 76, 4.5),
  point(-110, 53, 4.5),
  point(31, -62, 4.5),
  point(52, -39, 4.5),
  point(11, 14, 4.5),
  point(20, 32, 4.5),
  point(15, 26),
  point(gateX - 9, gateZ, 4.5),
  point(gateX + 8, gateZ + 0.5, 4.5),
];
