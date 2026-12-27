import { type Corner, smooth } from './avenues';
import type { Footprint } from './elevated';
import type { Point } from './world';

// North stays up. Simplified from the archived OSM loops 205515114/117,
// 1044328381 and 1274445931. Keep the west spur, the crook by the east
// gate, and the separate pond east of the shrine. Widen narrow dry land
// to leave space for the shoulder camera, two combatants and a railing.
export const gardenWest = 128;
export const gardenEast = 252;
export const gardenNorth = -278;
export const gardenSouth = -96;
export const lake: Corner[] = [
  [138, -228],
  [139, -236],
  [144, -244],
  [145, -252],
  [157, -265],
  [165, -270],
  [173, -270],
  [180, -266],
  [185, -258],
  [191, -258],
  [199, -268],
  [205, -267],
  [206, -261],
  [199, -255],
  [198, -248],
  [202, -239],
  [200, -224],
  [211, -222],
  [216, -216],
  [216, -207],
  [221, -204],
  [222, -196],
  [229, -190],
  [235, -189],
  [242, -180],
  [244, -173],
  [242, -165],
  [236, -161],
  [224, -165],
  [214, -163],
  [207, -159],
  [211, -154],
  [210, -149],
  [203, -148],
  [197, -153],
  [198, -161],
  [205, -167],
  [214, -170],
  [226, -173],
  [229, -178],
  [225, -183],
  [218, -186],
  [206, -186],
  [199, -183],
  [195, -185],
  [196, -193],
  [193, -202],
  [188, -212],
  [187, -224],
  [185, -233],
  [181, -241],
  [172, -249],
  [161, -253],
  [156, -251],
  [151, -244],
  [148, -233],
  [144, -227],
  [141, -225],
];
export const luochi: Corner[] = [
  [201, -140],
  [205, -139],
  [209, -134],
  [208, -130],
  [210, -127],
  [208, -122],
  [203, -120],
  [198, -121],
  [196, -125],
  [195, -131],
  [197, -137],
];
export const ponds = [lake, luochi];
// Outside of this outline lie adjoining blocks. The forecourt on the
// hospital side and both approaches from Jiefang remain pedestrian space.
export const outline: Corner[] = [
  [128, -278],
  [236, -278],
  [236, -222],
  [252, -206],
  [252, -159],
  [239, -154],
  [236, -119],
  [222, -96],
  [174, -96],
  [163, -108],
  [163, -157],
  [128, -157],
];
export function contains(loop: Corner[], x: number, z: number) {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[j];
    const b = loop[i];
    if (a[1] > z !== b[1] > z && x < a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])) inside = !inside;
  }
  return inside;
}
export function inGarden(x: number, z: number) {
  return x >= gardenWest && x < gardenEast && z < gardenSouth && z > gardenNorth;
}
export const gardenBridges = [
  { x: 193, z: -235, span: 24, width: 5.3, rise: 1.72, across: true, roof: true },
  { x: 210, z: -199, span: 34, width: 5.5, rise: 2.15, across: true, roof: false },
  { x: 218, z: -167, span: 14, width: 3.8, rise: 0.86, across: false, roof: false },
];
export type Crossing = (typeof gardenBridges)[number];
export const bridgeHeight = (b: Crossing, u: number) => Math.max(0, b.rise * (1 - ((2 * u) / b.span) ** 2));
export function bridgeAt(x: number, z: number) {
  for (const b of gardenBridges) {
    const dx = x - b.x;
    const dz = z - b.z;
    if (Math.abs(b.across ? dx : dz) <= b.span / 2 && Math.abs(b.across ? dz : dx) <= b.width / 2) return b;
  }
}
export function gardenHeight(x: number, z: number) {
  const b = bridgeAt(x, z);
  return b ? bridgeHeight(b, b.across ? x - b.x : z - b.z) : 0;
}
// Clip the camera / sight ray to the deck footprint first. The deck is
// parabolic in u, so y(t) - deck(t) is convex and its first zero suffices.
// In particular, opposite approaches cannot fire through a bridge crest.
export function gardenTrace(a: Point, b: Point, pad: number) {
  if (
    Math.max(a.x, b.x) < 180 ||
    Math.min(a.x, b.x) > 228 ||
    Math.max(a.z, b.z) < -239 ||
    Math.min(a.z, b.z) > -159 ||
    Math.min(a.y, b.y) > 2.19 + pad
  ) return 1;
  let hit = 1;
  for (const arch of gardenBridges) {
    const { x, z, span, width, rise, across } = arch;
    const u = across ? a.x - x : a.z - z;
    const v = across ? a.z - z : a.x - x;
    const du = across ? b.x - a.x : b.z - a.z;
    const dv = across ? b.z - a.z : b.x - a.x;
    const half = span / 2;
    const edge = width / 2 + pad;
    if ((du === 0 && Math.abs(u) > half) || (dv === 0 && Math.abs(v) > edge)) continue;
    const p = du ? (-half - u) / du : 0;
    const q = du ? (half - u) / du : 1;
    const r = dv ? (-edge - v) / dv : 0;
    const s = dv ? (edge - v) / dv : 1;
    const start = Math.max(0, Math.min(p, q), Math.min(r, s));
    const end = Math.min(hit, Math.max(p, q), Math.max(r, s));
    if (end < start) continue;
    const k = rise / (half * half);
    const A = du * du * k;
    const B = b.y - a.y + 2 * u * du * k;
    const C = a.y - pad - 0.018 - rise + k * u * u;
    if ((A * start + B) * start + C <= 0) {
      hit = start;
      continue;
    }
    if (2 * A * start + B >= 0) continue;
    const determinant = B * B - 4 * A * C;
    if (determinant < 0) continue;
    const root = (2 * C) / (-B + Math.sqrt(determinant));
    if (root >= start && root <= end) hit = root;
  }
  return hit;
}
export function gardenLand(x: number, z: number) {
  return contains(outline, x, z) && (!!bridgeAt(x, z) || (!contains(lake, x, z) && !contains(luochi, x, z)));
}
// A continuous park path can cross the latitude of the Wuyi speedway.
// Keep route previews on the undiscovered side of the crossing until
// the player has found a way there, including the southernmost gate.
export const beyondWuyi = (p: Point) => p.z < -124 || inGarden(p.x, p.z);
export const gardenPaths: Corner[][] = [
  [
    [126, -218],
    [135, -218],
    [152, -214],
    [165, -208],
    [181, -202],
    [188, -199],
    [237, -199],
    [252, -196],
  ],
  [
    [126, -167],
    [150, -167],
    [166, -170],
    [184, -184],
    [188, -199],
    [184, -213],
    [179, -235],
    [206, -235],
    [216, -236],
    [228, -229],
    [232, -210],
    [233, -199],
    [244, -189],
    [248, -174],
    [244, -162],
  ],
  [
    [166, -170],
    [171, -160],
    [172, -146],
    [173, -122],
    [183, -112],
    [204, -111],
    [206, -96],
  ],
  [
    [135, -218],
    [132, -230],
    [140, -250],
    [150, -263],
    [159, -273],
    [182, -273],
    [190, -264],
    [200, -274],
    [218, -272],
    [224, -259],
    [218, -236],
  ],
  [
    [151, -214],
    [151, -227],
    [155, -242],
    [163, -246],
    [176, -240],
    [179, -235],
  ],
  [
    [183, -112],
    [185, -118],
    [185, -133],
  ],
  [
    [204, -111],
    [217, -119],
    [218, -137],
    [214, -149],
    [218, -158],
    [218, -177],
    [209, -180],
    [191, -176],
    [187, -165],
    [190, -147],
    [193, -134],
    [193, -117],
    [204, -111],
  ],
  [
    [179, -235],
    [165, -231],
    [153, -228],
  ],
  [
    [165, -208],
    [165, -231],
    [163, -246],
  ],
  [
    [172, -146],
    [190, -147],
    [203, -144],
    [219, -145],
    [227, -133],
    [224, -112],
    [204, -111],
  ],
  [
    [188, -199],
    [187, -181],
    [191, -176],
  ],
  [
    [171, -160],
    [187, -165],
  ],
  [
    [218, -158],
    [233, -156],
    [243, -161],
  ],
  [
    [220, -235],
    [208, -248],
    [216, -259],
    [224, -259],
  ],
];
export const paths = gardenPaths.map(smooth);
export const gardenExit = { x: 240, z: -198, y: 0, name: '柳湖东岸' };
export const gardenPins = [
  { x: 138, z: -217, y: 0, name: '柳侯公园', icon: '园' },
  { x: 193, z: -235, y: 1.72, name: '柳湖廊桥', icon: '廊' },
  { x: 210, z: -199, y: 2.15, name: '清风桥', icon: '桥' },
  { x: 185, z: -116, y: 0, name: '柳侯祠', icon: '祠' },
  { x: 215, z: -130, y: 0, name: '罗池', icon: '池' },
];
export function gardenZone(x: number, z: number) {
  const bridge = bridgeAt(x, z);
  if (bridge === gardenBridges[0]) return '柳湖廊桥';
  if (bridge === gardenBridges[1]) return '清风桥';
  if (bridge) return '柳湖';
  if (x > 192 && z > -143 && z < -116) return x > 216 && x < 224 && z < -126 && z > -136 ? '柑香亭' : '罗池';
  if (x > 175 && x <= 192 && z > -142 && z < -114) return '柳侯祠';
  if (x >= 228 && z < -181 && z >= -213) return gardenExit.name;
  if (x >= 155 && x < 175 && z < -221 && z > -243) return '柳湖 · 林间高地';
  if (x > 196 && x < 218 && z >= -105) return '柳侯公园南门';
  if (x < 151 && z > -207 && z < -174) return '解放北路 · 柳侯院区';
  return '柳侯公园';
}
export const shrineLanding = (x: number, z: number) => (Math.abs(x - 185) < 7.3 && z <= -121.8 && z >= -133.4 ? 1.35 : 0);
export const gardenCaches: Corner[] = [
  [165, -232],
  [139, -219],
  [179, -235],
  [216, -243],
  [211, -229],
  [185, -207],
  [231, -199],
  [218, -180],
  [217, -157],
  [172, -153],
  [185, -130],
  [222, -131],
  [172, -127],
  [197, -108],
  [209, -111],
  [227, -251],
  [206, -274],
  [156, -168],
];
export const gardenFixtures: Footprint[] = [];
function box(x: number, z: number, w: number, d: number, h: number, y = 0, type = 'fixture') {
  gardenFixtures.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, type, y]);
}
// Only solid edges get cover. Shoreline itself is a contour, so it does
// not mask views across the water or leave a stair-stepped invisible wall.
export const westWalls: [number, number][] = [
  [-278, -222],
  [-213, -207],
  [-162, -157],
];
for (const [a, b] of westWalls) box(128.4, (a + b) / 2, 0.78, b - a, 2.38);
box(145.5, -157.3, 35, 0.6, 2.21);
box(163.4, -132.5, 0.8, 49, 2.21);
box(144, -192, 24, 28, 18, 0, 'civicWall');
box(159, -185, 6, 14, 10, 0, 'civicWall');
box(132, -192, 0.76, 10, 3.5);
for (const z of [-222.06, -213.94, -170.56, -162.44]) box(128.6, z, 0.91, 1, 3.1);
box(194.68, -123.92, 0.9, 0.8, 1.97);
box(130.7, -192, 2.8, 11, 0.46, 3.5);
// Colonnade rests on the arch. Handrails follow the same deck profile.
for (const b of gardenBridges) {
  const n = b.span / 2;
  for (const sign of [-1, 1]) {
    for (let j = 0; j < n; j++) {
      const u = 2 * j + 1 - n;
      const v = sign * (b.width / 2 - 0.12);
      const y = bridgeHeight(b, u);
      box(b.x + (b.across ? u : v), b.z + (b.across ? v : u), b.across ? 2 : 0.2, b.across ? 0.2 : 2, 1.27, y - 0.23);
    }
    if (b.roof) for (let j = -2; j <= 2; j++) box(b.x + 4 * j, b.z + sign * 2.15, 0.32, 0.32, 4.94, bridgeHeight(b, 4 * j));
  }
  if (b.roof) box(b.x, b.z, 18.3, 5.4, 1.78, 5.41);
}
// Shrine stair, landing and recessed inner court, facing south.
box(185, -136.7, 14.6, 6.6, 7.6, 0, 'civicWall');
box(185, -127.6, 14.6, 11.6, 1.35, 0, 'gardenStep');
for (let i = 0; i < 9; i++) box(185, -118.4 - i * 0.4, 6.4, 0.4, (i + 1) * 0.15, 0, 'gardenStep');
for (const sign of [-1, 1]) {
  box(185 + sign * 4.89, -122.22, 4.82, 0.72, 5);
  box(185 + sign * 7.11, -127.7, 0.38, 11.82, 4.72);
  box(185 + sign * 4.87, -127.92, 0.34, 0.34, 5.18);
}
box(185, -122.26, 5.12, 0.8, 1.41, 4.74);
box(185, -136.65, 15.3, 7, 3.44, 5.5);
box(206, -97.6, 32, 0.21, 1.04);
for (const sign of [-1, 1]) {
  box(206 + sign * 3.2, -97.45, 1.78, 2.42, 6.98);
  box(206 + sign * 7.3, -97.45, 1.32, 1.74, 6.2);
  box(206 + sign * 11.99, -97.45, 8.65, 0.81, 2.94);
  box(206 + sign * 5.31, -97.45, 3.48, 1.71, 3.31, 2.92);
}
box(206, -97.4, 9.6, 1.7, 7.1, 4.65);
export const pavilion = { x: 220, z: -131, r: 3.18 };
for (let k = 0; k < 6; k++) {
  const a = (k * Math.PI) / 3;
  box(pavilion.x + Math.cos(a) * pavilion.r, pavilion.z + Math.sin(a) * pavilion.r, 0.28, 0.28, 3.92);
}
box(pavilion.x, pavilion.z, 6, 5.85, 2.54, 3.9);
export const boulders = [
  [148, -220, 2.3, 2, 1.7],
  [175, -212, 2.8, 2.3, 1.9],
  [179, -226, 2.4, 2, 1.31],
  [152, -211, 1.56, 1.31, 1.68],
  [179, -188, 3.6, 2.2, 1.64],
  [191, -179, 1.7, 1.6, 2.4],
  [213, -229, 2.2, 2.32, 1.37],
  [225, -210, 2.08, 2.6, 1.78],
  [230, -193, 2.4, 2, 1.46],
  [180, -161, 2.6, 2.7, 1.37],
  [197, -142, 3.33, 1.49, 1.48],
  [226, -144, 1.95, 2.52, 1.87],
  [208, -118, 1.83, 1.35, 1.49],
  [192, -111, 1.75, 1.51, 1.69],
  [171, -133, 1.97, 2.6, 2.1],
  [215, -256, 3.1, 2.36, 1.97],
  [164, -225, 1.8, 1.47, 1.06],
  [160, -236, 2.39, 2, 1.12],
];
for (const [x, z, w, d, h] of boulders) box(x, z, w, d, h);
export const copses: Corner[] = [
  [132, -208],
  [139, -211],
  [148, -211],
  [156, -211],
  [159, -217],
  [145, -221],
  [135, -232],
  [138, -246],
  [153, -234],
  [158, -222],
  [168, -223],
  [172, -229],
  [168, -240],
  [158, -248],
  [175, -243],
  [184, -221],
  [186, -205],
  [194, -193],
  [183, -195],
  [171, -202],
  [168, -191],
  [165, -183],
  [172, -177],
  [179, -172],
  [130, -175],
  [138, -172],
  [144, -162],
  [154, -174],
  [160, -162],
  [171, -164],
  [181, -153],
  [194, -156],
  [176, -143],
  [187, -144],
  [194, -122],
  [174, -121],
  [188, -116],
  [200, -114],
  [197, -101],
  [214, -105],
  [212, -125],
  [224, -138],
  [229, -129],
  [225, -119],
  [230, -146],
  [230, -158],
  [212, -160],
  [226, -176],
  [227, -202],
  [231, -207],
  [239, -186],
  [248, -184],
  [247, -165],
  [231, -224],
  [220, -229],
  [207, -237],
  [211, -251],
  [227, -247],
  [231, -268],
  [221, -276],
  [209, -265],
  [154, -268],
  [178, -274],
  [188, -269],
];
for (const [x, z] of copses) box(x, z, 0.6, 0.6, 5.3);
export const benches: Corner[] = [
  [141, -214],
  [168, -211],
  [180, -199],
  [152, -170],
  [181, -168],
  [177, -148],
  [215, -141],
  [216, -113],
  [226, -242],
  [188, -203],
  [164, -243],
];
for (const [x, z] of benches) box(x, z, 3.08, 0.72, 0.95);

export const pathLights: Corner[] = [
  [138, -216],
  [148, -213],
  [160, -211],
  [181, -204],
  [177, -233],
  [209, -232],
  [230, -203],
  [234, -203],
  [245, -202],
  [173, -168],
  [152, -164],
  [175, -154],
  [174, -131],
  [192, -124],
  [218, -148],
  [224, -155],
  [181, -108],
  [213, -112],
  [218, -181],
  [232, -243],
  [157, -253],
  [182, -216],
  [161, -227],
];
for (const [x, z] of pathLights) box(x, z, 0.27, 0.27, 0.87);
box(249.86, -199, 0.68, 3.38, 2.28);
const pi = Math.PI;
export const trailSigns = [
  [145, -214, -pi / 2, '← 柳湖廊桥', '清风桥 →'],
  [183, -202.98, -pi / 2, '清风桥 ↑', '柳侯祠 →'],
  [225, -204, pi, '清风桥 →', '← 柳湖东岸'],
  [169, -164.5, -pi / 2, '柳侯祠 →', '罗池 →'],
  [192.79, -145, pi, '柳侯祠 ↗', '← 柑香亭'],
  [221, -178.5, 0, '清风桥 ↖', '罗池 ↓'],
] as const;
for (const [x, z, yaw] of trailSigns) {
  box(x, z, 0.17, 0.17, 2.96);
  const side = Math.abs(Math.sin(yaw)) > 0.5;
  box(x + Math.sin(yaw) * 0.14, z + Math.cos(yaw) * 0.14, side ? 0.14 : 2.49, side ? 2.49 : 0.14, 1.36, 1.44);
}
