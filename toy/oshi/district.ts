import { nightWalls } from './night-plan';
import { pressStair, pressWalls } from './lianhua-plan';
import { gardenExit, gardenFixtures, gardenLand, inGarden } from './garden-plan';
import type { Point } from './world';
import { altitude, bankSkew } from './relief';
import { signCorners } from './avenues';
import { northern, northernStairs, northEdge, cityLimit } from './north-plan';
import { eastern, eastCache, easternStairs, eastLand } from './east-plan';
import { shore, waterline } from './river-ground';
import { counters, marketPlan, marketStairs } from './market-plan';
import { links, Footprint } from './elevated';
import { outingWalls } from './outing-plan';

// Freely compressed extension around the original pedestrian blocks.
// The plan leaves several lines of retreat at each choke point.
export const district: Footprint[] = [];
const block = (x: number, z: number, u: number, v: number, h = 22, t = 'block', y = 0) => district.push([x, z, u, v, h, t, y]);
const deck = (x: number, z: number, u: number, v: number, y = 4.5) => block(x, z, u, v, 0.38, 'slab', y - 0.38);
const rail = (x: number, z: number, u: number, v: number, y = 4.5) => block(x, z, u, v, 1.04, 'rail', y);
function prop(x: number, z: number, t = 'stall', w = 3.1, d = 1.88, h = 2.48, y = shore(z)) {
  block(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, h, t, y);
}
const tree = (x: number, z: number) => prop(x, z, 'tree', 2.2, 2.2, 0.68);
const ramp = (x: number, z: number, dx: number, dz: number, width = 4, y = 0) => links.push({ x, z, dx, dz, width, y });
// Outer edge, with no gap through the backdrop.
block(-155, -124, -150, -23, 36);
block(-155, -23, -150, -9, 16, 'westRow');
block(-155, -9, -150, 8, 11, 'westRow');
block(-155, 8, -150, 21, 8.8, 'westRow');
block(-155, 21, -150, 32, 12.7, 'westRow');
block(-155, 32, -150, 46, 9.6, 'westRow');
block(-155, 46, -150, 64, 13.1, 'westRow');
block(-155, 64, -150, 154, 36);
block(150, -124, 155, -85, 29);
// Open the west part of Wuyi Road to the actual Longcheng junction.
// The shop fronts stop short of the stairs. The through lanes stay one-way.
block(-150, -125, -133, -117, 24);
block(-136, -157, -132, -136, 23);
block(54, -125, 150, -120, 38);
// Open the axial view from Jiefang towards the fountain. The road
// continues into underpasses, so vehicles never spawn in the open.
for (const x of [-136, 58]) {
  block(x - 4, -137, x + 4, -124, 10, 'fixture', 5);
}
block(-79.59, -123.76, -79.41, -123.58, 4.52, 'fixture');
district.push(...northern, ...gardenFixtures);
links.push(...northernStairs);
block(-15, -213, 15, -205, 1.12, 'fixture');
block(-3, -212, 3, -206, 14, 'fixture');
block(9.25, -147.7, 10.75, -146.3, 2.7, 'callbox');
district.push(...outingWalls);
export const pearlGardens: number[][] = [];
for (const k of [-1, 1]) {
  block(8.1 * k - 0.17, -139.74, 8.1 * k + 0.17, -139.4, 5.58, 'fixture');
  block(5.6 * k - 0.09, -123.76, 5.6 * k + 0.09, -123.58, 4.52, 'fixture');
  for (const x of k < 0 ? [15, 31, 47, 60, 81, 105, 126] : [15, 31, 47]) block(x * k - 0.07, -136.99, x * k + 0.07, -136.85, 6.84, 'fixture');
  for (const z of [-161, -174, -187, -200]) {
    if (k === 1 && z === -161) pearlGardens.push([40, -161, 5, 7]);
    else if (k === 1 && z === -174) pearlGardens.push([46, -176, 5.8, 6.3]);
    else pearlGardens.push([46 * k, z, 5.8, 9.2]);
  }
  for (const x of [22, 34, 46]) pearlGardens.push([x * k, -209, 9.4, 5]);
  pearlGardens.push([38 * k, -143.5, 11, 4.2]);
}
for (const [x, z, w, d] of pearlGardens) {
  block(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.68, 'fixture');
  block(x - 0.27, z - 0.27, x + 0.27, z + 0.27, 4.36, 'fixture');
}
// Northern pedestrian plaza and bus terminus. Split approaches to the boss.
// Three blocks west of the bus stop. The outer bends of the stairs
// sit in the cut-back corners instead of running through shop fronts.
block(-150, -117, -140, -81, 28);
block(-140, -100, -106, -81, 26);
block(-114, -106, -105, -102, 16);
block(-113, -120, -102, -113, 21);
block(-94, -112, -90, -104, 12);
block(-76, -112, -72, -104, 17);
block(-64, -105, -55, -101, 14);
block(-64, -120, -53, -113, 23);
block(-44, -120, -17, -102, 38);
// Jinyu Lane is one block north of Gongyuan Road, separate from Wuxing.
block(10, -120, 51, -115, 14);
block(10, -107, 30, -101, 12);
block(39, -107, 51, -101, 9);
block(22, -94, 30, -90, 9);
block(39, -94, 43, -90, 9);
block(59, -120, 91, -94, 24);
block(100, -120, 150, -86, 32);
block(-97, -94, -91, -91, 8);
block(-82, -94, -76, -91, 9);
block(-67, -96, -57, -90, 8);
block(-42, -95, -23, -90, 11);

for (const x of [-50, -14, 14, 49]) tree(x, -91);
for (const x of [-6, 6]) prop(x, -103, 'bus', 3, 10.5, 3.5);
prop(4.2, -115, 'island', 4, 2, 1.4);
// West market. Access from the roofs via the west stair.
block(-150, -72, -126, -35, 18);
block(-119, -78, -107, -57, 14);
block(-107, -67, -93, -57, 14);
block(-97, -83, -92, -75, 12);
block(-119, -51, -106, -28, 11);
block(-106, -51, -94, -40, 11);
block(-98, -39, -94, -30, 11);
block(-150, -27, -134, -9, 21);
block(-127, -21, -107, -9, 18);
block(-100, -22, -91, -17, 13);
// Qingyun branches behind the Zhongshan frontage. Preserve the shortcut
// through the older hall and the narrow outer lane past its west stair.
block(-141, 10, -131, 20, 11.4, 'westRow');
block(-141, 28.5, -131, 38, 9.1, 'westRow');
block(-125, 10, -117.4, 23, 14.6);
block(-108.6, 10, -103.2, 23, 12.7);
block(-97, 10, -91, 39, 17);
block(-125, 31, -114.8, 39, 13);
block(-105.2, 31, -101.2, 39, 10.8);
block(-150, 49, -133, 78, 16);
block(-99, 54, -93, 81, 12);
district.push(...marketPlan);
links.push(...marketStairs);
block(-150, 85, -127, 113, 19);
block(-120, 88, -95, 111, 22);
for (const { x, z } of counters) prop(x, z);
for (const x of [-126, -91.7]) tree(x, 44);
for (const x of [-146, -130, -109, -95]) prop(x, -4);
for (const z of [-66, -38, -16, 20]) tree(z === 20 ? -89.65 : -91.5, z);
// East: service lanes and rooftop hotel gardens.
block(92, -78, 124, -58, 25);
block(131, -80, 150, -43, 21);
block(94, -50, 108, -30, 37);
district.push(...pressWalls);
links.push(pressStair);
block(116, -15, 124, -8, 10);
block(131, -34, 150, -27, 19);
block(131, -14, 150, -9, 10);
block(94, -15, 109, -9, 19);
block(94, 10, 113, 25, 21);
block(93, 39, 116, 62, 4.5, 'podium');
// The hotel terrace overlooks the southern arch. Two stairs climb
// to the ninth-metre terrace, with a covered return path beneath it.
block(123, 40, 150, 77, 36, 'hotelTower');
block(95, 70, 112, 79, 4.5, 'podium');
deck(102, 62, 111, 70);
ramp(83, 74, 1, 0, 3.8);
ramp(98.6, 46, 0, 1, 3.6, 4.5);
ramp(109, 77, 0, -1, 3.6, 4.5);
deck(94, 58, 111.7, 65, 9);
for (const [x, z] of [
  [95, 59],
  [105, 60],
  [110, 60],
  [103, 64],
]) prop(x, z, 'hotelPost', 0.43, 0.43, 4.12, 4.5);
for (const [a, b, z] of [
  [94, 96.5, 58],
  [101, 111.7, 58],
  [94, 101, 64.8],
  [103, 106.65, 64.8],
]) rail(a, z, b, z + 0.15, 9);
rail(94, 58.2, 94.15, 64.8, 9);
rail(111.55, 58.2, 111.7, 64.8, 9);
rail(102, 62, 102.17, 70);
rail(110.83, 62, 111, 70);
rail(95, 78.84, 99, 79);
rail(104, 78.84, 112, 79);
prop(103, 62, 'hotelBox', 2.44, 1.24, 1.25, 9);
for (const x of [94.63, 111.07]) prop(x, 61.48, 'hotelBox', 0.89, 6.34, 1.2, 9);
prop(99, 72, 'hotelBox', 2.32, 1.7, 1.36, 4.5);
prop(103, 76.6, 'hotelBox', 1.96, 1.4, 1.16, 4.5);
ramp(104, 27, 0, 1);
ramp(81, 53, 1, 0);
deck(116, 48, 123, 52);
for (const [x, z] of [
  [98, 43],
  [111, 57],
  [112, 43],
]) prop(x, z, 'vent', 2.3, 1.7, 1.45, 4.5);
for (const z of [39.1, 61.86]) for (const x of [97.4, 111.6]) rail(x - 4.1, z, x + 4.1, z + 0.15);
for (const z of [-54, -26, 3, 34, 63]) tree(88, z);
prop(125, -3, 'bus', 10.5, 3, 3.5);
prop(104, 6);
prop(137, 6);
prop(114.3, 17);
// Shuguang Road, short blocks between the pedestrian zone and the riverfront.
block(-84, 91, -51, 112, 27);
district.push(...nightWalls);
block(-9, 94, 8, 111, 14);
block(19, 91, 43, 106, 23);
block(54, 91, 78, 112, 19);
for (const [x, z] of signCorners) prop(x, z, 'fixture', 0.235, 0.235, 3.99);
district.push(...eastern);
links.push(...easternStairs);
for (const x of [-79, -48, -24, 26, 50, 76, 104, 132]) tree(x, x === -24 || x === 26 ? 115.17 : x > 45 ? 121 : 119);
for (const x of [-73, -41, 8, 34, 83, 123]) prop(x, x > 45 ? 113.3 : 115, 'car', 4.8, 2.1, 1.51);
for (const [x, z] of [[-60, 81], [-21, 77.3], [14, 77.7], [61, 81], [114.3, 79.7]]) prop(x, z);
prop(16.92, 98.4);
prop(-14, 103);
prop(-1.62, 89, 'bus', 10.5, 3, 3.5);
// The stop faces the crossing. Cover the bench, rear panel and uprights.
// The playable escape circle at (0, 79) stays clear in both directions.
block(-9.8, 76.76, -3.2, 77.01, 2.84, 'fixture');
block(-8.35, 77, -4.65, 77.59, 0.81, 'fixture');
block(-10.08, 76.4, -2.92, 78.62, 0.27, 'fixture', 2.74);
block(-10.87, 78.25, -10.61, 78.51, 3.44, 'fixture');
// North abutment. Two independent routes to the bridge and an open underpass.
ramp(-88, 108, 0, 1, 8);
block(-90.52, 76.5, -85.48, 86.65, 0.32, 'fixture', 3.98);
prop(-90.1, 128, 'fixture', 2.8, 3.6, 1.16, 4.5);
prop(-86, 142, 'fixture', 2.5, 2.9, 1.16, 4.5);
deck(-92, 120, -84, 152);
rail(-91.98, 120, -91.83, 140);
rail(-91.98, 144, -91.83, 152);
rail(-84.17, 120, -84.02, 152);
block(-92, 151.4, -84, 152, 1.66, 'fixture', 4.5);
for (const z of [130.5, 149.5]) {
  for (const x of [-90.25, -85.75]) prop(x, z, 'fixture', 1.8, 2.3, 4.12 - shore(z));
}
ramp(-117.5, 142, 1, 0, 3.9, -4.5);
deck(-105.5, 140.05, -104, 143.95, 0);
block(-105.5, 140.05, -104, 143.95, 4.12, 'fixture', -4.5);
ramp(-104, 142, 1, 0, 3.9);
block(-104, 140.05, -92, 143.95, 4.5, 'fixture', -4.5);
// Elevated parking approach, bridge deck with a pedestrian overlook.
ramp(-35, 120, 1, 0, 5.8);
deck(-23, 117.1, 34, 122.9);
ramp(46, 120, -1, 0, 5.8);
for (const x of [-21, -7, 9, 24]) for (const z of [118, 122]) prop(x, z, 'pier', 0.79, 0.79, 4.1);
for (const z of [117.12, 122.73]) {
  rail(-23, z, 1, z + 0.15);
  rail(9, z, 34, z + 0.15);
}
deck(1, 122.9, 9, 144);
deck(-8, 137, 18, 144);
ramp(30, 142, -1, 0, 3.9);
ramp(43.5, 142, -1, 0, 3.9, -4.5);
deck(30, 140.05, 31.5, 143.95, 0);
block(30, 140.05, 31.5, 143.95, 4.12, 'fixture', -4.5);
block(18, 140.05, 30, 143.95, 4.5, 'fixture', -4.5);
rail(1.04, 123, 1.18, 137);
rail(8.83, 123, 8.97, 137);
rail(-8, 143.79, 17.98, 143.94);
rail(-7.93, 137, -7.78, 143.71);
for (const x of [2, 8]) for (const z of [130, 142]) prop(x, z, 'pier', 0.9, 0.9, 4.1 - shore(z));
// Stone garden beds interrupt the descent. Openings on either side frame the stairs.
export const gardens = [
  [-126, 123, -118],
  [-81, 123, -73],
  [-40, 123, -32],
  [-9, 123, -2],
  [23, 123, 30],
  [55, 123, 66],
  [91, 123, 102],
  [128, 123, 133],
  [-141, 134, -135],
  [-108, 134, -101],
  [-72, 134, -62],
  [-23, 134, -18],
  [8, 134, 13],
  [56, 134, 63],
  [94, 134, 101],
  [129, 134, 139],
];
for (const [x, z, u] of gardens) block(x, z, u, z + 6, 2.93, 'fixture', shore(z + 6));
// Riverside garden seating, cargo terminal and water bus entrance.
for (const x of [-144, -132, -110, -96, -73, -51, -38, -19, 36, 57, 73, 85, 103, 128, 143]) {
  tree(x, 132);
  tree(x === -19 ? -22.54 : x + 1, 149.3);
}
for (const x of [-132, -123, -67, -40, 70, 108, 139]) {
  prop(x, 142, 'planter', 8.3, 3.4, 0.88);
}
for (const [x, z] of [
  [-79, 132],
  [-82, 142],
  [-79, 149.6],
  [52, 132],
  [50, 149.6],
  [62, 142],
  [122, 142],
]) {
  prop(x, z, 'freight', 6.06, 2.5, 2.64);
}
block(-30, 128, -11, 134, 0.43, 'marketHall', 2.42);
for (const x of [-29, -12]) for (const z of [129.3, 133.6]) prop(x, z, 'pier', 0.37, 0.37, 4.67);
prop(-14, 130);
prop(-25, 130);
prop(-20, 130);
for (const x of [-54, 20, 82, 121]) prop(x, 130.5);
rail(-150, 152.6, -20, 152.8, waterline);
rail(-12, 152.6, 12, 152.8, waterline);
rail(20, 152.6, 150, 152.8, waterline);
// Two long piers and a connecting floating landing, walkable at the low promenade.
for (const x of [-20, -12, 12, 20]) rail(x - 0.08, 153, x + 0.08, 165, waterline);
rail(-24, 165, -20, 165.17, waterline);
rail(-12, 165, 12, 165.17, waterline);
rail(20, 165, 24, 165.17, waterline);
rail(-24, 165, -23.81, 176, waterline);
rail(23.81, 165, 24, 176, waterline);
rail(-24, 175.83, -5, 176, waterline);
rail(5, 175.83, 24, 176, waterline);
prop(-8, 169, 'freight', 6, 2.5, 2.64);
prop(9, 172, 'freight', 6, 2.5, 2.64);
export const booths = [
  [-16, 150, waterline],
  [16, 150, waterline],
  [-114, 66, 0],
  [105, 45, 4.5],
  [0, -100, 0],
];
export const offset = (x: number) => x + (x < 0 ? -1.57 : 1.57);
for (const [x, z, y] of booths) prop(offset(x), z, 'fixture', 1.26, 0.73, 1.83, y);
export const onLand = (x: number, z: number) => {
  if (inGarden(x, z)) return gardenLand(x, z);
  if (x >= 150) return eastLand(x, z);
  if (x <= -150 || z <= northEdge || z > 175.85) return false;
  if (z <= -120) return x > -cityLimit(z) && x < (z < -157 ? cityLimit(z) : 54);
  if (z < 153) return true;
  const a = Math.abs(x);
  return z >= 165 ? a < 24 : a > 12 && a < 20;
};
export const outerZones = [
  ['北广场', 0, -98],
  ['西市口', -92, -49],
  ['市场街', -121, 0],
  ['菜市外街', -114, 64],
  ['东里', 108, -47],
  ['东街口', 120, 0],
  ['观景酒店', 104, 53],
  ['南口街区', -14, 87],
  ['江边骑楼', 109, 98],
  ['东门街区', 185, 48],
  ['桥西绿地', -106, 128],
  ['观江平台', 0, 119],
  ['桥西步道', -104, 141],
  ['桥头街区', -64, 115],
  ['客运码头', 0, 157],
  ['集装箱场', 57, 140],
  ['步道东段', 123, 132],
] as const;
export const outerBoxes = [
  [-51, -96],
  [-20, -99],
  [19, -111],
  [54, -87],
  [47, -109],
  [-90, -77],
  [-90, -33],
  [-107, -25],
  [-102, 3],
  [-123, 27],
  [-140, 44],
  [-112, 48],
  [-114, 57],
  [-116, 72],
  [-89, 67],
  [-122, 82],
  [89, -69],
  [125, -55],
  [112, -36],
  [128, -18],
  [135, 2],
  [119, 21],
  [97, 36],
  [102, 51, 4.5],
  [115, 59, 4.5],
  [117, 72],
  [-139, 117],
  [-119, 114],
  [-90, 107],
  [-59, 87],
  [-68, 116],
  [-44, 101],
  [-29, 78],
  [-11, 89],
  [12, 107],
  [29, 112],
  [48, 97],
  [72, 81],
  [82, 105],
  [114, 94],
  [123, 119],
  [135, 124],
  [-99, 148],
  [-88, 136, 4.5],
  [-74, 141],
  [-48, 146],
  [-30, 136],
  [-17, 131],
  [-9, 131],
  [5, 135, 4.5],
  [-6, 140, 4.5],
  [4, 120, 4.5],
  [31, 134],
  [51, 141],
  [60, 147],
  [89, 140],
  [119, 146],
  [146, 149],
  [-17, 159],
  [17, 156],
  [-20, 171],
  [6, 169],
  ...eastCache,
];
export const outerSpawn = [
  [-3, -88],
  [-88, 7],
  [-115, 80],
  [84, -48],
  [88, 46],
  [-50, 114],
  [12, 85],
  [43, 130],
  [-97, 149],
  [115, 119],
  [199, 72],
  [178, -24],
];
export const bridgeWalkExit = { x: 239, z: 86, y: waterline, name: '桥下步道' };
export const outerDoors = [
  { x: -145, z: 2, y: 0, name: '西市公交' },
  { x: 144, z: -3, y: 0, name: '东侧车站' },
  { x: 138, z: 150.27, y: waterline, name: '步道东口' },
  { x: -138, z: 131.5, y: shore(131.5), name: '步道西口' },
  bridgeWalkExit,
];

// Existing route codes rank the quay exits from their original survey
// points, before centering the rings on the flat part of the promenade.
export function doorSeedPoint(d:Point) {
  if (d === outerDoors[2]) return { x: 139, z: 149, y: d.y };
  if (d === outerDoors[3]) return { x: -140, z: 132, y: d.y };
  return d;
}
// The lower terraces are only 5 m wide. Fit the ring to the walkway, and
// use that same local coordinate frame for E, cancellation and AI exits.
const streetPad = { yaw: 0, scale: 1 };
const bankPad = { yaw: 0, scale: 0.52 };
const bendPad = { yaw: Math.atan(bankSkew), scale: 0.44 };
export function exitPad(d:Point) {
  return d.y >= 0 ? streetPad : d.x > 150 ? bendPad : bankPad;
}
export function padDistance(q:Point, d:Point) {
  const { yaw, scale } = exitPad(d);
  const dx = q.x - d.x;
  const dz = q.z - d.z;
  const height = altitude(q) - altitude(d);
  if (!yaw) return Math.hypot(dx, dz / scale, height);
  const along = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  const side = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / scale;
  return Math.hypot(along, side, height);
}

// Always open. Keep them outside the old random draw so saved route codes
// retain their original objectives, loot, opponents and six earlier exits.
export const districtDoors = [
  { x: 0, z: -254, y: 0, name: '步步高中庭' },
  { x: -63, z: -190, y: 0, name: '艺术中心前庭' },
  { x: 64, z: -190, y: 0, name: '博物馆前庭' },
  { x: 188, z: 43, y: 0, name: '东门城楼北侧' },
  { x: 228, z: -45, y: 0, name: '文惠路街口' },
  gardenExit,
];
