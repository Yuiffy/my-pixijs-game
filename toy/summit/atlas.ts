import type { Point } from './island';
import { baseZ, bed } from './brook';

export { baseZ };

// The wide island lives in a separate coordinate band from the old saves.
export const OPEN = 7;
// Only the open island needs a shared coordinate revision.
export const chartVersion = 4;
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
export const start = xy(0, -660);
export const beach = xy(15, -725);
// The first overlook frames two playable shores. The three coastal loops
// meet again at the wetlands and up on the lower saddle. Node indices are
// part of the save format, even when the coastline changes.
export const sites = [
  [-17, -580],
  [84, -540],
  [-400, -770],
  [-520, -324],
  [-231, -94],
  [-600, 148],
  [379, -411],
  [576, -54],
  [133, -197],
  [-360, 332],
  [-540, 625],
  [-200, 768],
  [294, 141],
  [581, 394],
  [334, 613],
  [14, 407],
  [112, 860],
  [490, 910],
].map(([x, y]) => xy(x, y));
export const fires = [
  [-122, -742],
  [-486, -49],
  [406, -150],
  [-361, 555],
  [455, 489],
  [0, 1101],
].map(([x, y]) => xy(x, y));
export const nodes = [...sites, ...fires, start];
export const peak = fires[5];
// Spare copies are printed on paper. A map remembers where it was picked
// up, never where its owner or any of their companions are standing.
export const mapStacks = [
  // Leave two complete pickup radii between this sheet and the megaphone.
  { x: start.x + 4.17, z: start.z + 13.32 },
  ...fires.map((p) => ({ x: p.x + 5.8, z: p.z - 2.6 })),
];

// Outer coastal route, inland passes, the central junction and two traverses.
// A bend in metres controls which side of a ridge each path wraps around.
export const links = [
  [24, 0, 22],
  [24, 1, -35],
  [24, 18, 47],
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
  const n = Math.ceil(d / 12);
  return Array.from({ length: n + 1 }, (_, j) => {
    const f = j / n;
    const arch = sin(Math.PI * f);
    const wobble = (7 * sin(f * 14 + a) + 3 * sin(f * 29 + b)) * min(1, d / 260);
    const side = arch * (bend * min(0.42, d / 850) + wobble * arch);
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
// Positive on land. The coves on each side give a different outline when
// viewed from above, and the river mouths stop short of the hiking loops.
export function coast(x: number, z: number) {
  const y = z - baseZ;
  const edge = Math.abs(x);
  const east = 786 - x - max(0, (y - 960) * 0.67) + 52 * sin(y * 0.011) - 27 * cos(y * 0.033);
  const west = 795 + x - max(0, (y - 750) * 0.55) + 58 * cos(y * 0.012) + 33 * sin(y * 0.023);
  const north = 1345 - y - edge * 0.42 + 46 * sin(x * 0.019) + 25 * cos(x * 0.033);
  const south = y + 914 - max(x * 0.52, -x * 0.026) + 52 * sin(x * 0.017) - 31 * cos(x * 0.032);
  return min(
    east,
    west,
    north,
    south,
    // A narrow inlet beside the sheltered starting beach.
    Math.hypot(x * 1.44 - 31, (y + 858) * 0.75) - 71 + sin(x * 0.082) * 5,
    Math.hypot(x - 698, (y - 162) * 1.28) - 135 + sin(y * 0.07) * 9,
    Math.hypot(x + 746, (y - 361) * 1.15) - 102 + sin(y * 0.057) * 13,
  );
}

export const zone = (x: number, z: number) => {
  const y = z - baseZ + 29 * sin(x * 0.014) + 18 * cos(x * 0.027);
  if (y > 713 + max(0, -x * 0.76)) return 5;
  if (y < -457 + max(-175, min(94, -x * 0.41))) return 0;
  if (y < 111 - x * 0.14) return x < 36 + 51 * sin(y * 0.014) ? 1 : 2;
  if (x < -60 + 58 * sin(y * 0.017)) return 3;
  return x > 157 + 68 * sin(y * 0.014) || y < 265 ? 4 : 5;
};
const ramp = (v: number) => {
  const f = min(1, max(0, v));
  return f * f * (3 - 2 * f);
};
function ridge(x: number, y: number) {
  const swell =
    19 +
    10 * sin(x * 0.016 + y * 0.008) +
    8 * cos(y * 0.022 - x * 0.006) +
    4 * sin(x * 0.035) * cos(y * 0.039) +
    1.2 * sin(x * 0.084 + y * 0.051);
  // An airy first drop towards the shore, with flanks that rise into
  // vantage points when circling back. No invisible walls on the flats.
  const bowl = ramp((238 - Math.abs(x - 10)) / 130) * ramp((-y - 369) / 109);
  const shoreSlope = 4.6 + 12.7 * ramp((-y - 600 - x * 0.13) / 58) + 1.35 * sin(x * 0.032) + 0.63 * cos(y * 0.041);
  const marsh = ramp((x - 60) / 262) * ramp((225 - y) / 276);
  const woods = ramp((y + 563) / 258) * ramp((275 - x) / 532);
  const heights = ramp((y - 25) / 570) * ramp((181 - x) / 592);
  const snow = ramp((y - 235) / 866);
  const crown = 82 * Math.exp(-((x / 266) ** 2 + ((y - 1101) / 245) ** 2));
  const mesa = 29 * Math.exp(-(((x + 396) / 152) ** 2 + ((y - 361) / 197) ** 2));
  return (
    ((swell + woods * 14 + heights * 24) * (1 - bowl) + shoreSlope * bowl) * (1 - 0.88 * marsh) + snow * 86 + crown + mesa
  );
}

// Flatten only the usable part of each clearing. Cache the height and
// spatial index since terrain and the movement solver sample this constantly.
const glades = new Map<number, { x: number; z: number; h: number; inner: number; slope: number }[]>();
[...nodes, ...boat].forEach(({ x, z }, i) => {
  const inner = i > 24 ? 10 : i === 24 ? 6 : i < 2 ? 29 : i >= 18 ? 16 : 37;
  const slope = i >= 24 ? 18 : i < 2 ? 23 : 46;
  const radius = inner + slope;
  const patch = { x, z, h: ridge(x, z - baseZ), inner, slope };
  for (let a = floor((x - radius) / 64); a <= floor((x + radius) / 64); a++) for (let b = floor((z - radius) / 64); b <= floor((z + radius) / 64); b++) {
      const key = a * 2048 + b;
      if (!glades.has(key)) glades.set(key, []);
      glades.get(key)!.push(patch);
    }
});
export function islandHeight(x: number, z: number) {
  const y = z - baseZ;
  const edge = coast(x, z);
  if (edge < -15) return -8;
  let h = ridge(x, y);
  let wet = 1;
  const list = glades.get(floor(x / 64) * 2048 + floor(z / 64));
  if (list) for (const p of list) {
      const d2 = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (d2 > (p.slope + p.inner) ** 2) continue;
      const f = ramp((Math.sqrt(d2) - p.inner) / p.slope);
      wet = min(wet, f);
      h = h * f + p.h * (1 - f);
    }
  const shore = ramp((edge - 4) / (y < -350 ? 79 : 116));
  let water = 0;
  if (x > 176 && y < 120 && y > -527 && wet) {
    const pools = ramp((x - 176) / 145) * ramp((120 - y) / 184) * ramp((y + 527) / 127);
    water = pools * wet * ramp((cos(x * 0.045) + sin(y * 0.033) + 0.4) / 1.13) * ramp((trailGap(x, z) - 5) / 7);
  }
  const height = bed(x, z, max(1.15, h) * (1 - water) * shore - 0.23 * water - 8 * (1 - ramp((edge + 15) / 31)));
  // A shelf in the sand, clear of the high-water line. Keep the original
  // collision coastline and ease back into the dunes behind the blanket.
  if (y < -690 && y > -756 && x > -24 && x < 55) {
    const f = ramp(max((Math.abs(x - beach.x) - 17) / (x > beach.x ? 8 : 18), (Math.abs(z - beach.z) - 12) / 17));
    return 4.35 + (height - 4.35) * f;
  }
  return height;
}
export const stopPoints = [
  start,
  ...fires.map((p) => ({ x: p.x, z: p.z - 9 })),
  ...sites.map((p) => ({ x: p.x, z: p.z - 33 })),
];
export const stopTitles = ['风起草坡', ...hearths, ...places];
