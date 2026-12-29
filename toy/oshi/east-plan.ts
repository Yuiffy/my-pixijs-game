import { avenues, eastLane, onRoad, wenhuiRd } from './avenues';
import type { Footprint, links } from './elevated';
import { inland, bend, bankSkew, bridgeStart, bridgeEnd } from './relief';
import { shore } from './river-ground';
import type { Point } from './world';

// OSM 196166785, 205650886, 205650897, 583908579 and 143833786.
// Local coordinates preserve the order of junctions, not a cadastral scale.
export const eastLimit = 244;
export const eastBackdrop = 310;
export const gateX = 190;
export const gateZ = 59.5;
export const bankZ = (x: number, r: number) => r - bankSkew * Math.max(x - bend, 0);
export const wenhui = { x: 232, z: 81, y: 4.5 };
export const eastern: Footprint[] = [];
export const easternStairs: typeof links = [];
const block = (x: number, z: number, u: number, v: number, h: number, t = 'oldRow', y = 0) => eastern.push([x, z, u, v, h, t, y]);
const ramp = (x: number, z: number, dx: number, dz: number, width: number) => easternStairs.push({ x, z, dx, dz, width, y: 0 });
function tree(x: number, z: number) {
  block(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree', shore(z, x));
}
function home(x: number, z: number, u: number, v: number, h: number) {
  block(x, z, u, v, h, 'block');
}

// An open market court, not a second copy of the city gate. Two lanes
// here carry the old hotel zip and the walking route into the east ward.
block(89, 89, 104, 109, 9);
block(119, 89, 133, 106, 12);
block(139, 88, 149, 98, 7);
block(139, 103, 155, 111, 9);
tree(106, 91);
tree(134, 109);
tree(143, 79);

// Zhongshan East Road runs from the arcade under the cinema to Wenhui Road.
home(150, -86, 244, -81, 24);
home(157, -81, 178, -63, 20);
home(185, -81, 207, -63, 23);
home(215, -81, 220.8, -61, 16);
home(157, -56, 181, -35, 16);
block(188, -54, 201, -37, 9);
block(207, -55, 219, -37, 12);
home(237, -81, 247, -35, 23);
home(237, -35, 247, 38, 16);
// Narrow plots, angled into a lane rather than one sealed superblock.
block(123, 10.3, 135, 25.35, 10.45, 'printHouse');
block(136.2, 8.5, 149.5, 22.66, 9);
block(124, 34, 135, 39, 7);
block(135.2, 32.25, 149.5, 39, 7);
block(158, -17, 168, -7, 9);
block(180.3, -19, 185.85, -9.5, 9);
block(186, -20, 211, -7, 12);
block(215, -20, 220, 1, 7);
block(194, 6, 202, 25, 9);
block(209, 9, 220, 24, 12);
block(152, 32, 158, 46, 12);
block(174, 29, 184, 35.8, 7);
block(198, 33, 209, 41, 7);
for (const [x, z] of [
  [152, -41],
  [164, -18.25],
  [180, -32],
  [217, -33],
  [169, 4],
  [184, 25.2],
  [213, 31],
  [219, 49],
  [154.1, 56],
  [163, 77],
  [181, 73],
  [166.56, 82.9],
  [167.08, 68.02],
  [213.4, 57.46],
  [216.15, 51.38],
  [170, 77],
  [172.7, 69.5],
  [213, 51],
  [221.9, -11],
  [222.1, -45.45],
  [222.14, -61],
  [234.71, -43.45],
  [234.74, -27.32],
  [235.25, -9.36],
  [235.64, 5.5],
  [222.17, 13.48],
  [235.67, 21.65],
  [180.44, 81.61],
]) tree(x, z);

// Gaps in these planted bands connect the stairs to the river road.
export const gateBeds = [
  [158.1, 161.4, 107.43, 113.25],
  [168.88, 173.52, 107.4, 113.23],
  [180.87, 182.74, 107.88, 113.46],
  [196.28, 200.57, 107.58, 113.59],
  [208.58, 211.68, 107.68, 113.72],
];
for (const [, right, top, foot] of gateBeds) {
  const x = right - 0.125;
  for (const r of [top, foot]) {
    const z = bankZ(x, r);
    block(x - 0.146, z - 0.146, x + 0.146, z + 0.146, 0.93, 'fixture');
  }
}
// Low interpretive stone and clipped hedge west of the arch.
block(176.14, 66.33, 179.46, 67.45, 1.48, 'fixture');
block(172.91, 65.05, 183.2, 66.28, 0.716, 'fixture');
block(196.08, 65.05, 201.27, 65.75, 0.87, 'fixture');
block(165.24, 69.71, 166.14, 76.41, 0.91, 'fixture');
// Extra high route between courtyards with a cross alley below the walkway.
// A covered printing court. A lane under the balcony and two separate
// stairs allow a chase to change levels without passing through a wall.
block(158, 9, 175, 19.36, 0.38, 'slab', 4.12);
export const printColumns = [158.44, 162.46, 166.5, 170.54, 174.56];
export const printRows = [9.41, 18.94];
export const pressTables = [[161.68, 12.06], [169.72, 16.48]];
for (const x of printColumns) for (const z of printRows) block(x - 0.26, z - 0.26, x + 0.26, z + 0.26, 4.12, 'fixture');
for (const [x, z] of pressTables) block(x - 1.45, z - 0.58, x + 1.45, z + 0.58, 1.47, 'fixture');
for (const [x, z] of [[158.4, 14.45], [174.6, 13.22]]) block(x - 0.28, z - 0.28, x + 0.28, z + 0.28, 4.12, 'fixture');
ramp(164, -3, 0, 1, 4);
ramp(187, 13, -1, 0, 4);
for (const z of [9.1, 19.11]) for (const [x, u] of [
    [158, 161.5],
    [166.5, 175],
  ]) block(x, z, u, z + 0.15, 1, 'rail', 4.5);
block(160, 15, 162, 16.4, 1.1, 'vent', 4.5);
block(168.5, 11, 170.5, 12.4, 1.1, 'vent', 4.5);

const firstGateFlight = easternStairs.length;
// Dongmen, facing the river. Two independent stairs, arch and side alleys.
{
  const x = gateX;
  const z = gateZ;
  block(x - 26, z - 4.5, x - 2.4, z + 4.5, 4.5, 'rampart');
  block(x + 2.4, z - 4.5, x + 19.55, z + 4.5, 4.5, 'rampart');
  block(x - 2.4, z - 4.5, x + 2.4, z + 4.5, 0.62, 'rampart', 3.88);
  for (const dx of [-8, -4, 4, 8]) for (const dz of [-3.1, 3.1]) block(x + dx - 0.24, z + dz - 0.24, x + dx + 0.24, z + dz + 0.24, 4.38, 'lacquer', 4.5);
  block(x - 9, z - 4.5, x + 9, z + 4.5, 5.2, 'pavilion', 8.88);
  for (const [a, b, k] of [
    [-26, -21, -4.5],
    [-15, -10, -4.5],
    [10, 19.55, -4.5],
    [-26, -10, 4.05],
    [10, 11.5, 4.05],
    [17.5, 19.55, 4.05],
  ]) {
    block(x + a, z + k, x + b, z + k + 0.45, 0.95, 'merlon', 4.5);
  }
  ramp(x - 18, z - 16.5, 0, 1, 5);
  ramp(x + 14.5, z + 16.5, 0, -1, 5);
}
export const gateFlights = easternStairs.slice(firstGateFlight);
export const eastLamps = [
  [109, -16],
  [158, 31],
  [173, -31],
  [221, 21],
  [169, 71],
  [213.4, 67.4],
  [153, 98],
  [137, 86],
];
for (const [u, v] of eastLamps) block(u - 0.125, v - 0.125, u + 0.125, v + 0.125, 4.4, 'fixture');
for (const side of [-1, 1]) {
  for (let i = 0; i < 3; i++) {
    const q = gateX + side * (4.18 + i * 1.36);
    block(q - 0.23, 65.77, q + 0.23, 66.23, 0.96, 'fixture');
  }
}
// A short playable north approach to Wenhui Bridge. Enough headroom under
// the deck to follow the riverside path. The far bank stays scenery.
ramp(wenhui.x, bridgeStart, 0, 1, 11.8);
for (const x of [226.3, 237.7]) {
  for (let j = 0; j < 12; j++) block(x - 0.07, bridgeStart + j, x + 0.07, bridgeStart + 1 + j, 1.21, 'fixture', j * 0.375);
}
block(226.1, bridgeStart, 237.9, bridgeEnd, 2.4, 'fixture', -2.4);
block(226, bridgeEnd, 238, 92, 0.48, 'slab', 4.02);
for (const side of [226.08, 237.77]) block(side, bridgeEnd, side + 0.15, 92, 1.12, 'rail', 4.5);
block(226, 90, 238, 91, 1.95, 'fixture', 4.5);
for (const x of [227.1, 236.9]) {
  for (const z of [68.9, 87.7]) block(x - 0.09, z - 0.09, x + 0.09, z + 0.09, 5.52, 'fixture', 4.5);
}
for (const x of [227.5, 236.5]) {
  const y = shore(74, x);
  block(x - 0.72, 73.1, x + 0.72, 74.9, 4.02 - y, 'fixture', y);
}
for (const x of [155, 168, 179, 201, 217]) {
  tree(x, bankZ(x, 131.5));
  if (x < 200) tree(x + 3, bankZ(x + 3, 141.9));
}
// Low embankment houses continue beyond the final playable lane.
for (let x = 254; x < eastBackdrop; x += 13) {
  home(x - 6.5, bankZ(x, 65), x + 6, bankZ(x, 89), 9 + (x % 4) * 3);
  tree(x - 3, bankZ(x - 3, 104));
  tree(x, bankZ(x, 131.5));
  tree(x + 6, bankZ(x + 6, 142));
}
export function eastLand(x: number, z: number) {
  if (x >= eastLimit || z <= -85) return false;
  return inland(x, z) < 152.56;
}
export function easternZone(p: Point) {
  const { x, z, y } = p;
  if (x < 45) return '';
  if (x > 225 && x < 239 && z >= bridgeStart && y > 0.05) return '文惠桥北端';
  if (x >= 150 && inland(x, z) > 122) return x > 223 ? '文惠桥下' : '滨江东路 · 亲水步道';
  if (y < 1 && z < bridgeStart && x >= 222 && onRoad(wenhuiRd, x, z, 1.01)) return wenhuiRd.name;
  if (y < 1 && x >= 45 && z < 122) {
    for (const road of avenues) if (onRoad(road, x, z, 0.98)) return road.name;
    if (z > -24 && z < 35 && onRoad(eastLane, x, z, 1.26)) return eastLane.name;
  }
  if (x < 60) return '';
  if (x >= 150 && inland(x, z) > 110) return '滨江东路';
  if (x >= 163 && x < 219 && z >= 42 && z <= 77) return y > 3 ? '东门城墙' : '东门城楼';
  if (x >= 221 && z <= 55) return '文惠路';
  if (x >= 68 && x < 85 && z >= -23 && z <= -16) return '影城穿廊';
  if (x >= 150 && x < 158 && z >= -60 && z <= 61) return '东门西侧';
  if (x >= 157.6 && x < 175.4 && z >= 8.8 && z <= 19.5) return y > 2.7 ? '骑楼晒台' : '印画廊';
  if (x >= 145 && x < 217 && z >= -5 && z <= 31) return '东门里巷';
  if (x > 86 && x < 165 && z >= 78 && z <= 87) return '曙光东路';
  if (x > 86 && x < 150 && z > 87 && z < 113) return '江边骑楼';
  if (x > 148) return z < -32 ? '东街北巷' : '东门街区';
  return '';
}
export const eastCache = [
  [140, 100],
  [154, -19],
  [194, -30],
  [183, -4],
  [193, 30],
  [223, 7],
  [165, 16, 4.5],
  [172, 17.5, 4.5],
  [165, 53],
  [211, 47],
  [190, 66],
  [174, 79],
  [183, 100],
  [203, 106],
  [233, 83, 4.5],
  [218, 91],
  [229, -57],
];
