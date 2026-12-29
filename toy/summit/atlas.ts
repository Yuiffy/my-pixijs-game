import type { Point } from './island';

// The wide island lives in a separate coordinate band from the old saves.
export const OPEN = 7;
export const baseZ = -46000;
export const wide = (z: number) => z < -40000;
export const xy = (x: number, y: number): Point => ({ x, z: y + baseZ });
const { sin, cos, hypot, floor, min, max } = Math;
export const places = [
  '海鸟滩',
  '回音湾',
  '飞草坡',
  '巨杉林',
  '日晷坡',
  '松塔谷',
  '莲花宴',
  '涌泉岛',
  '白鹭洲',
  '赤岩台',
  '穿云门',
  '日落峰',
  '星砂滩',
  '萤火洞',
  '月石泉',
  '雪松巢',
  '最后一桌',
  '守夜峰',
];
export const hearths = ['贝壳湾', '树梢营地', '萤火洲', '落日台', '月石池', '望鲸峰'];
export const start = xy(0, -1450);
export const sites = [
  [-220, -1190],
  [555, -1550],
  [-1040, -1610],
  [-1270, -740],
  [-680, -190],
  [-1480, 410],
  [910, -940],
  [1350, -210],
  [330, -390],
  [-780, 770],
  [-1350, 1420],
  [-440, 1810],
  [735, 340],
  [1400, 900],
  [735, 1440],
  [80, 870],
  [250, 1990],
  [1160, 2140],
].map(([x, y]) => xy(x, y));
export const fires = [
  [-515, -1730],
  [-1150, -110],
  [940, -335],
  [-940, 1280],
  [1060, 1020],
  [0, 2490],
].map(([x, y]) => xy(x, y));
export const nodes = [...sites, ...fires, start];
export const peak = fires[5];
export const landmarks = [0, 3, 6, 10, 13, 17, 23].map((n, i) => ({
  x: nodes[n].x,
  z: nodes[n].z + 65,
  arch: i === 6 ? 51 : i === 0 || i === 3 ? 33 : 0,
  type: [0, 2, 3, 4, 5, 6, 0][i],
}));

// Outer coastal route, inland passes, the central junction and two traverses.
// A bend in metres controls which side of a ridge each path wraps around.
const links = [
  [24, 0, 48],
  [24, 1, -94],
  [24, 18, 64],
  [18, 2, -73],
  [18, 0, 71],
  [2, 3, 112],
  [0, 3, -145],
  [0, 4, 118],
  [0, 8, -108],
  [1, 6, 111],
  [1, 8, -86],
  [6, 20, 73],
  [6, 7, -128],
  [8, 20, -86],
  [7, 20, -41],
  [3, 19, 85],
  [3, 4, -78],
  [19, 4, 53],
  [19, 5, 66],
  [4, 8, -121],
  [4, 9, -92],
  [5, 9, -62],
  [5, 10, 126],
  [9, 21, 62],
  [10, 21, -74],
  [10, 11, 90],
  [9, 15, -120],
  [21, 11, -87],
  [11, 23, 76],
  [11, 16, -66],
  [7, 13, -144],
  [20, 12, 93],
  [8, 12, -94],
  [8, 15, 138],
  [12, 15, -74],
  [12, 13, 79],
  [12, 22, -103],
  [13, 22, -58],
  [13, 17, -112],
  [22, 14, 55],
  [14, 17, -128],
  [15, 14, 86],
  [15, 16, -102],
  [16, 14, -59],
  [16, 23, -61],
  [17, 23, 152],
  [14, 23, 108],
  [15, 11, 124],
];
export const paths = links.map(([a, b, bend]) => {
  const p = nodes[a];
  const q = nodes[b];
  const dx = q.x - p.x;
  const dz = q.z - p.z;
  const d = hypot(dx, dz);
  const n = Math.ceil(d / 23);
  return Array.from({ length: n + 1 }, (_, j) => {
    const f = j / n;
    const side = sin(Math.PI * f) * (bend + 19 * sin(f * 14 + a) + 7 * sin(f * 29 + b));
    return { x: p.x + dx * f + (dz * side) / d, z: p.z + dz * f - (dx * side) / d };
  });
});
export const midway = (i: number) => paths[i][floor(paths[i].length / 2)];
export const boat = [midway(11), midway(32)];
const segments = new Map<number, number[][]>();
for (const path of paths) for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const edge = [a.x, a.z, dx, dz, 1 / (dx * dx + dz * dz)];
    for (let x = floor((min(a.x, b.x) - 12) / 64); x <= floor((max(a.x, b.x) + 12) / 64); x++) for (let z = floor((min(a.z, b.z) - 12) / 64); z <= floor((max(a.z, b.z) + 12) / 64); z++) {
        const k = x * 2048 + z;
        if (!segments.has(k)) segments.set(k, []);
        segments.get(k)!.push(edge);
      }
  }
export function trailGap(x: number, z: number) {
  const list = segments.get(floor(x / 64) * 2048 + floor(z / 64));
  if (!list) return 12;
  let best = 144;
  for (const e of list) {
    const u = x - e[0];
    const v = z - e[1];
    const t = min(1, max(0, (u * e[2] + v * e[3]) * e[4]));
    best = min(best, (u - e[2] * t) ** 2 + (v - e[3] * t) ** 2);
  }
  return Math.sqrt(best);
}
export function closestSite(x: number, z: number) {
  let n = 0;
  let best = Infinity;
  for (let i = 0; i < sites.length; i++) {
    const d = (x - sites[i].x) ** 2 + (z - sites[i].z) ** 2;
    if (d < best) {
      best = d;
      n = i;
    }
  }
  return n;
}
export function coast(x: number, z: number) {
  const y = z - baseZ;
  return min(
    1855 - Math.abs(x) + 56 * sin(y * 0.009) + 28 * cos(y * 0.027),
    y + 2100 + 81 * sin(x * 0.005),
    2910 - y + 112 * sin(x * 0.004),
  );
}

export const zone = (x: number, z: number) => {
  const y = z - baseZ + 74 * sin(x * 0.006) + 45 * cos(x * 0.012);
  if (y > 1675 + max(0, -x * 0.76)) return 5;
  if (y < -1080 + max(-410, min(205, -x * 0.41))) return 0;
  if (y < 270 - x * 0.14) return x < 90 + 130 * sin(y * 0.006) ? 1 : 2;
  if (x < -145 + 145 * sin(y * 0.007)) return 3;
  return x > 375 + 160 * sin(y * 0.006) || y < 630 ? 4 : 5;
};
const ramp = (v: number) => {
  const f = min(1, max(0, v));
  return f * f * (3 - 2 * f);
};
function ridge(x: number, y: number) {
  const h =
    32 +
    21 * sin(x * 0.007 + y * 0.004) +
    16 * cos(y * 0.012 - x * 0.002) +
    7 * sin(x * 0.024) * cos(y * 0.021) +
    2.6 * sin(x * 0.051 + y * 0.035);
  const marsh = ramp((x - 60) / 640) * ramp((270 - y) / 470);
  const snow = ramp((y - 580) / 2050);
  const crown = 155 * Math.exp(-((x / 500) ** 2 + ((y - 2480) / 510) ** 2));
  return (h + 28 + 39 * sin(0.003 * x) * cos(y * 0.004)) * (1 - 0.94 * marsh) + snow * 170 + crown;
}
export function islandHeight(x: number, z: number) {
  const y = z - baseZ;
  let h = ridge(x, y);
  let wet = 1;
  for (const p of nodes) {
    if (Math.abs(p.z - z) > 102 || Math.abs(p.x - x) > 102) continue;
    const f = ramp((hypot(x - p.x, z - p.z) - 37) / 65);
    wet = min(wet, f);
    h = h * f + ridge(p.x, p.z - baseZ) * (1 - f);
  }
  const shore = ramp((coast(x, z) - 10) / 285);
  const pools = ramp((x - 400) / 370) * ramp((-y + 140) / 360) * ramp((y + 1220) / 360);
  const water = pools * wet * ramp((cos(x * 0.021) + sin(y * 0.014) + 0.48) / 1.16) * ramp((trailGap(x, z) - 5) / 7);
  return max(1.15, h) * (1 - water) * shore - 0.23 * water - 8 * (1 - ramp(coast(x, z) / 45));
}
export const stopPoints = [
  start,
  ...fires.map((p) => ({ x: p.x, z: p.z - 9 })),
  ...sites.map((p) => ({ x: p.x, z: p.z - 33 })),
];
export const stopTitles = ['风起草坡', ...hearths, ...places];
