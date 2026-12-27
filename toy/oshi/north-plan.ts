import type { Footprint, links } from './elevated';
import { type Avenue, onRoad, smooth } from './avenues';
import type { Point } from './world';

// The local OSM extract has 205658301 west, 205515113 east and the
// 434067129 podium north of plaza 9600586. Doorways, interiors, the
// stairs and service lanes are compact playable interpretations.
export const northEdge = -278;
export const northWidth = 128;
// West Passage turns toward Bayi behind the arts centre (195918680).
// East Passage forks before the museum (282509108/9, 1502839430).
// The eastern avenue bends towards the northeast beside park 205515114.
// These are compressed centre lines. Each one is shared by pavement,
// navigation labels and the map. One-way Wuyi traffic is further south.
export const squareRd: Avenue = {
  name: '广场路',
  width: 13.48,
  points: [
    [-126, -228],
    [126, -228],
  ],
};
export const bayi: Avenue = {
  name: '八一路',
  width: 10.44,
  points: smooth([
    [-108, -158.5],
    [-108, -189],
    [-108.9, -211],
    [-110, -228],
    [-112, -248],
    [-113, -276.5],
  ]),
};
export const jiefangNorth: Avenue = {
  name: '解放北路',
  width: 10.36,
  points: smooth([
    [108.7, -158.5],
    [107.5, -170],
    [107.3, -186.6],
    [108, -201],
    [111.2, -217],
    [114.56, -228],
    [117.6, -242],
    [120, -258],
    [121, -276.5],
  ]),
};
export const eastWay: Avenue = {
  name: '广场东通道',
  width: 7.71,
  points: [
    [55.53, -158.5],
    [55.53, -228],
  ],
};
export const eastTurn: Avenue = {
  name: eastWay.name,
  width: 6.16,
  points: [
    [55.53, -168.55],
    [107.5, -168.55],
  ],
};
export const westWay: Avenue = {
  name: '广场西通道',
  width: 6.16,
  points: smooth([
    [-55.5, -158.5],
    [-55.5, -168.6],
    [-69.5, -168.6],
    [-108, -168.6],
  ]),
};
export const northRoads = [squareRd, bayi, jiefangNorth, eastWay, eastTurn, westWay];
export const sideGalleries: Avenue[] = [-1, 1].map((k) => ({
  name: '地王商圈',
  width: 5.7,
  points: [
    [55.3 * k, -258.5],
    [k * 99.4, -258.5],
  ],
}));
export const cityLimit = (z: number) => (z < -157 ? northWidth : 132);
export const bridgeCentre = -12;
export const northern: Footprint[] = [];
export const northernStairs: typeof links = [];
const add = (l: number, n: number, r: number, s: number, h: number, t = 'civicWall', y = 0) => northern.push([l, n, r, s, h, t, y]);
const pier = (x: number, z: number, w: number, d: number, h: number, y = 0) => add(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'fixture', y);
const balcony = (l: number, n: number, r: number, s: number) => add(l, n, r, s, 0.38, 'slab', 4.12);
const rail = (l: number, n: number, r: number, s: number) => add(l, n, r, s, 1.08, 'rail', 4.5);
const stairs = (x: number, z: number, dx: number, dz: number, width: number) => {
  northernStairs.push({ x, z, dx, dz, width, y: 0 });
  for (const sign of [-1, 1]) for (let i = 0; i < 12; i++) {
      const j = i + 0.5;
      pier(
        x + dx * j + dz * sign * (width / 2 - 0.09),
        z + dz * j - dx * sign * (width / 2 - 0.09),
        dx ? 1 : 0.13,
        dz ? 1 : 0.13,
        1.3,
        0.375 * i,
      );
    }
};

// Lower entrances on both pavements. The north landing joins the upper
// shopping gallery. The south landing looks straight down on the fountain.
const bx = bridgeCentre;
balcony(bx - 2.5, -247, bx + 2.5, -215);
// Four metres over the bridge deck, with clearance for a running jump.
export const signY = 8.63;
pier(bx, -246.42, 4.94, 0.36, 1.07, signY - 0.535);
rail(bx - 2.48, -247, bx - 2.32, -219.7);
rail(bx + 2.32, -247, bx + 2.48, -242.7);
rail(bx + 2.32, -238.3, bx + 2.48, -215);
rail(bx - 2.46, -215.15, bx + 2.46, -215);
stairs(bx - 14.5, -217.35, 1, 0, 4.5);
stairs(bx + 14.5, -240.5, -1, 0, 4.28);
for (const z of [-219, -238.5]) pier(bx, z, 1.5, 1.6, 4.12);

// The shopping centre has a ground-floor east-west passage, a ring of
// galleries upstairs and a street exit on both ends of the passage.
add(-55, -281, 55, -272, 21);
add(-23, -272, 23, -247, 10, 'civicWall', 10);
for (const k of [-1, 1]) {
  const a = k < 0 ? -55 : 23;
  const b = a + 32;
  add(a, -272, b, -262, 21);
  add(a, -255, b, -247, 21);
  add(a, -262, b, -255, 16, 'civicWall', 5);
  const side = k < 0 ? -23 : 17;
  balcony(side, -264, side + 6, -251);
  const edge = 17 * k;
  rail(edge - 0.08, -264, edge + 0.08, -251);
  stairs(k * 11, -252, 0, -1, 4);
  for (const z of [-252.6, -263]) pier(k * 19.9, z, 0.66, 0.66, 10);
  for (const z of [-248.3, -268.3]) pier(k * 6, z, 0.56, 0.56, 10);
  pier(k * 4.85, -258.6, 2.9, 1.54, 0.92);
}
balcony(-23, -272, 23, -264);
balcony(-23, -251, 23, -247);
for (const [x, u] of [
  [-17, -13.15],
  [-8.85, 8.85],
  [13.15, 17],
]) rail(x, -264.15, u, -264);
rail(-17, -251, 17, -250.85);
rail(-23, -247.13, bx - 2.5, -247);
rail(bx + 2.5, -247.13, 23, -247);
for (const x of [-22.94, 22.94]) rail(x - 0.06, -262, x + 0.06, -255);
// Close the undercroft along the street except for the main doors.
add(-23, -247.3, -9, -247, 4.15);
add(9, -247.3, 23, -247, 4.15);

// Western arts centre forecourt and recessed foyer.
add(-99, -217, -74, -205, 13);
add(-99, -185, -74, -173, 13);
add(-99, -205, -88, -185, 19);
add(-88, -205, -73, -185, 12, 'civicWall', 7);
add(-88, -205, -71.2, -185, 1.2, 'slab', 0);
for (let i = 0; i < 8; i++) add(-68.4 - 0.4 * i, -205, -68 - 0.4 * i, -185, 0.15 * (i + 1), 'stair', 0);
for (const z of [-203.4, -197.8, -192.2, -186.6]) pier(-72.5, z, 0.32, 0.32, 7.8);
for (const z of [-201.9, -188.1]) pier(-79, z, 1.28, 1.28, 5.8, 1.2);

// Walk through the sheltered portico into a compressed exhibition hall.
// Keep a clear centre aisle and use the physical plinths as cover.
add(91, -217, 99, -173, 17);
add(74, -217, 91, -202, 17);
add(74, -188, 91, -173, 17);
add(74, -202, 91, -188, 12.6, 'civicWall', 4.4);
add(79.81, -202, 80.19, -197.75, 4.4);
add(79.81, -192.25, 80.19, -188, 4.4);
add(79.81, -197.75, 80.19, -192.25, 1.02, 'civicWall', 3.38);
pier(90.82, -195, 0.36, 13.99, 4.4);
pier(88.62, -195, 2.54, 4.68, 3.53);
for (const z of [-200.94, -189.06]) pier(85.22, z, 4.96, 1.86, 3.27);
for (const z of [-201.9, -188.1]) pier(73.15, z, 3, 1.7, 4.4);

for (const z of [-203.46, -186.54]) pier(70.9, z, 1.65, 1.65, 2.87);
for (const z of [-202.41, -187.59]) pier(-87, z, 0.98, 3, 5.82, 1.2);
// Same garage mouth at z=-151 for the rescue vehicles.
for (const sign of [-1, 1]) {
  const u = sign < 0 ? -99 : 54;
  add(u, -157, u + 45, -137, 15);
  const a = sign < 0 ? -99 : 66;
  // Continue the ground-floor arcade straight through to the next avenue.
  add(a, -282, a + 33, -262, 18);
  add(a, -255, a + 33, -244, 18);
  add(a, -262, a + 33, -255, 13.2, 'civicWall', 4.8);
  add(sign < 0 ? -67 : 55, -282, sign < 0 ? -55 : 67, -278, 18);
  // A low roadside railing at the playable edge, with scenery beyond it.
  if (sign < 0) pier(-127.65, -217.5, 0.28, 121, 1.06);
  pier(sign * 113.5, -277.73, 28.3, 0.24, 1.06);
  if (sign > 0) pier(sign * 113.5, -157.27, 28.3, 0.24, 1.06);
  for (const z of [-175.7, -192.5, -213, -240, -251, -269.8]) {
    const x = sign * (z < -232 ? 101.28 : 100.5);
    pier(x, z, 0.24, 0.24, 6.5);
  }
  for (const z of [-162.8, -179, -211, -241, -250, -270]) {
    const x = sign * (z < -243 ? 63 : 65.5);
    add(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree');
  }
  for (const x of [32, 48, 77, 91]) {
    for (const z of [-220, -238]) pier(sign * x, z, 0.23, 0.23, 6);
  }
}
export const avenueLamps = [-32, 32, -48, 48, -77, 77, -91, 91];
// Low barriers continue as pavement and distant scenery, not indoor walls.
export const shade = [-161.5, -173.2, -180, -185, -200.7, -214.4];
for (const z of shade) {
  const x = z < -210 ? 122 : 119.7;
  add(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree');
  pier(x, z, 0.38, 0.38, 3.88);
}
for (const z of [-162, -176.5, -191, -206.5, -217.6, -241.5, -254, -269]) {
  const x = z < -230 ? -122 : -119.35;
  add(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree');
}
export function northZone(p: Point) {
  const { x, y, z } = p;
  if (x < -99 && z >= -146) return '五一路';
  if (z < -213 && z >= -247 && y > 0.34 && Math.abs(x - bridgeCentre) < 15.1) return '广场路天桥';
  if (z <= -247 && Math.abs(x) <= 55.5) return y > 2.6 ? '步步高 · 二楼连廊' : '地王 · 步步高';
  if (z < -217.1 && z >= -243.6 && Math.abs(x) < 102) return '广场路';
  if (x <= -99) return bayi.name;
  if (x >= 99) return jiefangNorth.name;
  if (z < -243.6) return '地王商圈';
  if (z < -157) {
    if (x > 50 && (onRoad(eastWay, x, z, 1.67) || onRoad(eastTurn, x, z, 0.76))) return eastWay.name;
    if (x < -50 && onRoad(westWay, x, z, 1.14)) return westWay.name;
  }
  if (x < -50 && z <= -172) return '柳州文化艺术中心';
  if (x > 61 && z <= -172) return '柳州博物馆';
  return '人民广场';
}
export const northStops = [
  { x: -76, z: -195, y: 1.2, name: '柳州文化艺术中心', icon: '艺' },
  { x: -12, z: -228, y: 4.5, name: '广场路天桥', icon: '桥' },
  { x: 0, z: -258.5, y: 0, name: '地王 · 步步高', icon: '购' },
  { x: 84.3, z: -195, y: 0, name: '柳州博物馆', icon: '博' },
];
