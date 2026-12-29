export type Point = { x: number; z: number };
export const angleDelta = (v:number) => Math.atan2(Math.sin(v), Math.cos(v));
export const facing = (a:Point, b:Point) => Math.atan2(b.x - a.x, b.z - a.z);
export const turn = (yaw:number, goal:number, dt:number, rate = 8) => yaw + angleDelta(goal - yaw) * (1 - Math.exp(-dt * rate));
export type Rect = {
  l: number;
  r: number;
  n: number;
  s: number;
  h: number;
  kind: string;
};
export type Lamp = Point & {
  name: string;
  group: number;
  time: number;
  max: number;
};
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
// The city, the family dinner and the terrace are separated along X.
// They deliberately share the same collision and line-of-sight code.
export const district = (x: number) => (x < 50 ? 0 : x < 160 ? 1 : 2);
export const ground = (z: number, x = 0) => (x >= 50 ? 0 : -3.6 * (clamp((z - 16) / 6) + clamp((z - 45) / 6)));
export const zone = (z: number) => (z < 22
    ? 0
    : z < 46
      ? 1
      : z < 67
        ? 2
        : z < 89
          ? 3
          : z < 112
            ? 4
            : z < 128
              ? 5
              : z < 146
                ? 6
                : 7);
export const blocks: Rect[] = [];
const sectors = new Map<number, Rect[]>();
const districts: Rect[][] = [[], [], []];
const sectorOf = (z: number, x: number) => district(x) * 1000 + Math.floor(z / 4);
export const nearBlocks = (z: number, x = 0) => sectors.get(sectorOf(z, x)) || districts[district(x)];
export const machine = { x: -15.86, z: 9.82, height: 1.03 };
export const dryer = { x: 23.35, z: 34.12, name: "烘干机", height: 1.04 };
export const decoys = [
  { x: 2, z: 8.16, name: "洗衣机", height: 0.89 },
  { x: -2, z: 11.84, name: "洗衣机", height: 0.89 },
  ...[-5, 5].flatMap((x) => [30.18, 43.82].map((z) => ({
      x: x - 0.8,
      z,
      name: "电动车",
      height: 1.22,
    })),),
  dryer,
];
export function block(
  l: number,
  r: number,
  n: number,
  s: number,
  h = 3,
  kind = "prop",
) {
  const box = { l, r, n, s, h, kind };
  blocks.push(box);
  districts[district(l)].push(box);
  for (let k = sectorOf(n - 1.1, l); k <= sectorOf(s + 1.1, l); k++) {
    if (!sectors.has(k)) sectors.set(k, []);
    sectors.get(k)!.push(box);
  }
  return box;
}
export const walls: Rect[] = [];
function wall(
  l: number,
  r: number,
  n: number,
  s: number,
  kind = "hall",
  h = 3,
) {
  walls.push(block(l, r, n, s, h, kind));
}
export const doors = [
  { x: 0, z: 4.04, width: 1.34, progress: 0, open: false, name: "203" },
  { x: 0, z: 7, width: 2.2, progress: 0, open: false, name: "洗衣房" },
  { x: 0, z: 13, width: 2.2, progress: 0, open: false, name: "洗衣房" },
  { x: -14, z: 89, width: 1.88, progress: 0, open: false, name: "1804" },
];
export const gates = [
  { x: 0, z: 16, width: 3.2, progress: 0, open: false, name: "楼梯间" },
  { x: 0, z: 45, width: 4, progress: 0, open: false, name: "地铁口" },
  { x: 0, z: 67, width: 4, progress: 0, open: false, name: "双人闸" },
];
export const plates = [
  { x: -5, z: 60 },
  { x: 5, z: 60 },
];
export const lamps: Lamp[] = [];
function lamp(group: number, name: string, x: number, z: number, max: number) {
  lamps.push({ x, z, name, group, max, time: 0 });
}
lamp(0, "甲", -11.77, 10, 11);
lamp(0, "乙", 11.77, 10, 11);
lamp(1, "壹", -15.7, 31, 16);
lamp(1, "贰", 15.7, 31, 16);
lamp(1, "叁", 8, 44.84, 16);
// Habitable space and furniture of the original room.
block(-2.3, -2.16, -4, 4);
block(2.16, 2.3, -4, 4);
block(-2.3, 2.3, -4, -3.62);
for (const z of [-1.6, 1.6]) block(-2.2, -0.92, z - 0.93, z + 0.93, 1.4);
block(0.89, 2.2, -1.52, 1.28, 1.05);
block(0.85, 2.2, 1.72, 3.25, 1.12);
block(-2.2, 2.2, -3.4, -3.1);
block(-2.25, -0.67, 4, 4.14);
block(0.67, 2.25, 4, 4.14);
wall(-12.2, -7.35, 3.9, 4.12);
wall(-4.65, -2.24, 3.9, 4.12);
// Rear doors of the through-car lift, from the rooftop dining floor to 2F.
block(-9.3, -9.11, -0.61, 4.02, 3, "lobby");
block(-3.19, -3.02, -0.61, 4.02, 3, "lobby");
block(-9.3, -7.04, -0.71, -0.55, 3, "lobby");
block(-4.96, -3.02, -0.71, -0.55, 3, "lobby");
block(-7.63, -7.47, -3.76, -0.55, 3, "lobby");
block(-4.53, -4.37, -3.76, -0.55, 3, "lobby");
block(-7.63, -4.37, -3.78, -3.61, 3, "lobby");
block(-9.11, -8.66, 0.22, 2.98, 2, "letterboxes");
block(-3.77, -3.19, 1.01, 3.37, 1.18, "seat");
block(-8.98, -8.29, 3.13, 3.78, 1.48, "pot");
export const liftDoor = block(-7.065, -4.935, -0.72, -0.53, 0, "carDoor");
export const mailbox = { x: -8.645, z: 1.751 };
export const lobbySpawn = { x: -6, z: -2.43, yaw: 0 };
export const inLobby = (x:number, z:number) => x < -2.79 && x > -9.55 && z < 4.14;
wall(2.24, 12.2, 3.9, 4.12);
wall(-12.2, -12, 4, 5.08);
wall(-12.2, -12, 6.87, 13.18);
wall(-12.2, -12, 14.96, 16);
wall(12, 12.2, 4, 16);
wall(-12, -1.6, 16, 16.2);
wall(1.6, 12, 16, 16.2);
for (const z of [7, 13]) {
  wall(-8, -1.1, z - 0.08, z + 0.08, "wash");
  wall(1.1, 8, z - 0.08, z + 0.08, "wash");
}
for (const x of [-8, -4, 4, 8]) {
  wall(x - 0.09, x + 0.09, 7, 8.94, "wash");
  wall(x - 0.09, x + 0.09, 11.06, 13, "wash");
}
wall(-1.8, -1.6, 16, 22, "stairs");
wall(1.6, 1.8, 16, 22, "stairs");
wall(-5, -1.6, 21.8, 22);
wall(1.6, 5, 21.8, 22);
wall(-5.2, -5, 22, 29);
wall(5, 5.2, 22, 29);
wall(-16, -1.7, 28.8, 29, "shop", 14);
wall(1.7, 16, 28.8, 29, "shop", 14);
wall(-16.2, -16, 29, 45, "shop", 16);
wall(16, 16.2, 29, 32.7, "shop", 16);
wall(16, 16.2, 35.5, 40.1, "shop", 16);
wall(16, 16.2, 42.9, 45, "shop", 16);
wall(-16, -2, 45, 45.2, "shop", 15);
wall(2, 16, 45, 45.2, "shop", 15);
for (const x of [-8, 8]) {
  // Shops shelter a crosscut linking the two sides of the street.
  for (const z of [33.2, 40.8]) {
    wall(x - 4, x - 1.4, z - 0.1, z + 0.1, "shop", 11);
    wall(x + 1.4, x + 4, z - 0.1, z + 0.1, "shop", 11);
  }
  for (const u of [x - 4, x + 4]) {
    wall(u - 0.1, u + 0.1, 33.2, 35.7, "shop", 11);
    wall(u - 0.1, u + 0.1, 38.3, 40.8, "shop", 11);
  }
}
// Register the counters and low tables with the floor, even before
// the shop meshes have been streamed in (and only once on re-entry).
for (const side of [-1, 1]) for (const end of [-1, 1]) {
  const tx = side * 5.31;
  const z = 37 + end * 2.87;
  block(tx - 1.17, tx + 1.17, z - 0.63, z + 0.63, 1.1);
  const dx = side * 10.36;
  const dz = 37 + end * 2.34;
  block(dx - 1.16, dx + 1.16, dz - 0.62, dz + 0.62, 0.96);
}
wall(-1.3, 1.3, 34.5, 39.5, "poster", 3.6);
wall(-2.2, -2, 45, 51, "subSteps");
wall(2, 2.2, 45, 51, "subSteps");
wall(-15, -2, 50.8, 51, "station");
wall(2, 15, 50.8, 51, "station");
wall(-15.2, -15, 51, 67, "station");
wall(15, 15.2, 51, 67, "station");
wall(-18, -2, 67, 67.2, "station");
wall(2, 18, 67, 67.2, "station");
for (const x of [-9, 9]) {
  for (const z of [55, 64]) wall(x - 0.77, x + 0.77, z - 0.77, z + 0.77, "station");
}
wall(-18.2, -18, 67, 77, "station");
wall(18, 18.2, 67, 77, "station");
wall(-18, 12.7, 72.9, 73.11, "car");
wall(15.3, 18, 72.9, 73.11, "car");
wall(-18, -15.3, 76.9, 77.11, "car");
wall(-12.7, 18, 76.9, 77.11, "car");
wall(-18.2, -18, 77, 83, "station");
wall(-18, -16, 83, 83.2, "station");
wall(-12, 18, 83, 83.2, "station");
wall(18, 18.2, 77, 83, "station");
wall(-16.2, -16, 83, 89);
wall(-12, -11.8, 83, 89);
// The showroom, co-working floor and banquet hall are one connected interior.
wall(-18, -14.94, 88.86, 89.08, "sales");
wall(-13.06, 18, 88.86, 89.08, "sales");
for (const s of [-1, 1]) {
  if (s === 1) {
    for (const [a, b] of [[89, 96.95], [99.05, 108.05], [110.15, 112]])wall(17.9, 18.1, a, b, "sales");
  } else wall(-18.1, -17.9, 89, 112, "sales");
  wall(s * 6 - 0.1, s * 6 + 0.1, 95, 98.4, "sales");
  wall(s * 6 - 0.1, s * 6 + 0.1, 101.6, 105, "sales");
  if (s === -1) {
    for (const [a, b] of [[112, 117.15], [119.35, 124.25], [126.35, 128]])wall(-15.1, -14.9, a, b, "work");
  } else wall(14.9, 15.1, 112, 128, "work");
  if (s === 1) {
    for (const [a, b] of [[128, 131.15], [133.15, 138.5], [140.9, 146]])wall(14.9, 15.1, a, b, "dinner");
  } else wall(-15.1, -14.9, 128, 146, "dinner");
  wall(s * 15 - 0.1, s * 15 + 0.1, 146, 165, "old");
}
wall(-18, -13.6, 94.9, 95.1, "sales");
wall(-10.4, 10.4, 94.9, 95.1, "sales");
wall(13.6, 18, 94.9, 95.1, "sales");
function gap(z: number, kind: string, w = 15) {
  wall(-w, -1.65, z - 0.1, z + 0.1, kind);
  wall(1.65, w, z - 0.1, z + 0.1, kind);
}
gap(105, "sales", 18);
gap(112, "work", 18);
gap(128, "work");
gap(146, "dinner");
wall(-15, -13.3, 164.95, 165.1, "old");
wall(-10.7, -1.3, 164.95, 165.1, "old");
wall(1.3, 10.7, 164.95, 165.1, "old");
wall(13.3, 15, 164.95, 165.1, "old");
for (const x of [-12, 0, 12]) {
  for (const s of [-1, 1]) wall(x + 1.3 * s - 0.06, x + 1.3 * s + 0.06, 165, 170, "old");
  wall(x - 5, x - 1.3, 169.9, 170.1, "dawn");
  wall(x + 1.3, x + 5, 169.9, 170.1, "dawn");
  for (const s of [-1, 1]) wall(x + s * 5 - 0.1, x + s * 5 + 0.1, 170, 181, "dawn");
  wall(x - 5, x + 5, 181, 181.2, "dawn");
}
for (const x of [-7, 7]) {
  wall(x - 3.6, x + 3.6, 150.9, 151.1, "old");
  wall(x - 3.6, x + 3.6, 159.9, 160.1, "old");
  wall(x - 0.1, x + 0.1, 151, 154, "old");
  wall(x - 0.1, x + 0.1, 157, 160, "old");
}
export const partition = (
  x: number,
  z: number,
  phase: number,
  across = false,
) => {
  const w = across ? 0.12 : 1.64;
  const d = across ? 1.64 : 0.12;
  return {
    x,
    z,
    phase,
    across,
    box: block(x - w, x + w, z - d, z + d),
    slide: 0,
  };
};
export const panels = [
  partition(-12, 95, 0),
  partition(12, 95, 1),
  partition(-6, 100, 1, true),
  partition(6, 100, 0, true),
  partition(0, 105, 2),
  partition(0, 128, 3),
  partition(0, 146, 4),
  partition(-12, 165, 5),
  partition(0, 165, 6),
  partition(12, 165, 7),
];
export const bells = [
  { x: 0, z: 94.51 },
  { x: -17.5, z: 100 },
  { x: 17.5, z: 100 },
  { x: 2.44, z: 104.5 },
];
export const prices = ["178", "162", "148"];
// Leave both diagonal walks to the middle of the aisle clear of chairs.
// Guests, places, voices and coins all use the same table centres.
export const banquetTables = { x: 5.34, front: 132.02, rear: 142.18 };
function tableAt(x: number, z: number, radius: number, chairs: number) {
  // Register these while loading the floor plan so a headless walk and
  // a rendered walk encounter exactly the same chairs.
  const edge = radius + 0.39;
  block(x - edge, x + edge, z - edge, z + edge, 1.1);
  return { x, z, radius, chairs };
}
export const weddingTables = [-1, 1].flatMap(s => [
  tableAt(s * banquetTables.x, banquetTables.front, 1.32, 6),
  tableAt(s * banquetTables.x, banquetTables.rear, 1.29, 6),
  tableAt(s > 0 ? 11.46 : -12.35, 131.07, 1.22, 5),
]);
export const supperTable = tableAt(0, 155.4, 1.55, 3);

// When looking at the exit the left pad is on +x. Keep object IDs for
// the guests and save data, but read every sign from left to right.
export const shiftDisplay = [[0, 1], [0, 2, 1]];
export const shifts = [
  [
    { x: 9, z: 121, name: "公司" },
    { x: -9, z: 121, name: "家里" },
  ],
  [
    { x: 10, z: 135, name: "上班" },
    { x: -10, z: 135, name: "赴宴" },
    { x: 0, z: 142, name: "带娃" },
  ],
];
export const exits = [
  { x: -12, z: 165, name: "认购", place: "云岸里", unit: "1804" },
  { x: 0, z: 165, name: "续租", place: "南边二巷", unit: "203" },
  { x: 12, z: 165, name: "回家", place: "棉川", unit: "周家" },
];

export const memories = [
  {
    x: -6,
    z: 7.65,
    name: "两张车票",
    clue: "棉川南 → 广州南　　两位老人 · 未检票",
  },
  { x: 3.5, z: 25.5, name: "保温壶", clue: "瓶底的胶布写着「小宁，汤趁热」。" },
  {
    x: 6.15,
    z: 39.96,
    name: "一串钥匙",
    clue: "钥匙牌上，老家的门牌号被划掉了。",
  },
  {
    x: -13.2,
    z: 53,
    name: "过期的工牌",
    clue: "工牌套里夹着一截工资条。周宁　/　实发 7,600。",
  },
  { x: 13.4, z: 80, name: "红色信封", clue: "落款是爸。里面只有一把门钥匙。" },
  {
    x: 15,
    z: 107.58,
    name: "银行回单",
    clue: "提前支取十五万。回单折了四折，日期正好是我去看房那天。",
  },
  { x: -13.2, z: 116.3, name: "没寄出的家书", clue: "「妈，七千六扣掉五千零三十九，还剩……」\n写到这儿，笔尖把纸戳破了。" },
  { x: 12.94, z: 142.2, name: "红鸡蛋", clue: "壳上只写了你的出生日期。" },
  {
    x: -5.4,
    z: 158.49,
    name: "旧录音机",
    clue: "磁带的这一面，录着你小时候学会的第一句话。",
  },
];
export const spawn = [
  { x: 0, z: 0.25, yaw: Math.PI + 0.24 },
  { x: 0, z: 23.6, yaw: 0 },
  { x: 0, z: 52, yaw: 0 },
  { x: 0, z: 69, yaw: 1.47 },
  { x: -14, z: 90.9, yaw: 0 },
  { x: 0, z: 113.23, yaw: 0 },
  { x: 0, z: 129.46, yaw: 0 },
  { x: 0, z: 147.31, yaw: 0 },
];
export const patrol: Point[][] = [
  [
    { x: 0, z: 14.5 },
    { x: -10, z: 14.5 },
    { x: -10, z: 5.6 },
    { x: 10, z: 5.6 },
    { x: 10, z: 14.5 },
  ],
  [
    { x: 0, z: 42 },
    { x: -14, z: 42 },
    { x: -14, z: 31 },
    { x: 14, z: 31 },
    { x: 14, z: 42 },
  ],
  [
    { x: 0, z: 65 },
    { x: -12, z: 60 },
    { x: -5, z: 53 },
    { x: 12, z: 58 },
    { x: 8, z: 65 },
  ],
  [],
  [
    { x: 0, z: 91.5 },
    { x: -14, z: 91.5 },
    { x: 14, z: 91.5 },
    { x: 0, z: 100 },
  ],
  [],
  [],
  [
    { x: 0, z: 162.3 },
    { x: 13, z: 162.5 },
    { x: 13, z: 148.5 },
    { x: -13, z: 148.5 },
    { x: -13, z: 162.5 },
  ],
];
export const movable = [...doors, ...gates].map((door) => ({
  box: block(
    door.x - door.width / 2,
    door.x + door.width / 2,
    door.z - 0.06,
    door.z + 0.06,
  ),
  door,
}));
export function inside(x: number, z: number, b: Rect, r: number) {
  return x > b.l - r && x < b.r + r && z > b.n - r && z < b.s + r;
}
export function clear(x: number, z: number, r = 0.25) {
  return !nearBlocks(z, x).some((b) => b.h > 0 && inside(x, z, b, r));
}
export function visible(a: Point, b: Point, r = 0.03, height = 1.35) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  // Most pathfinding steps miss the entire wall. Leave room for the tiny
  // positive direction used below when a ray runs parallel to an axis.
  const padding = r + 1e-8;
  const minX = Math.min(a.x, b.x) - padding;
  const maxX = Math.max(a.x, b.x) + padding;
  const minZ = Math.min(a.z, b.z) - padding;
  const maxZ = Math.max(a.z, b.z) + padding;
  for (const w of Math.abs(dz) < 0.78 ? nearBlocks(a.z, a.x) : districts[district(a.x)]) {
    if (w.h < height || w.r < minX || w.l > maxX || w.s < minZ || w.n > maxZ) continue;
    const x1 = (w.l - r - a.x) / (dx || 1e-9);
    const x2 = (w.r + r - a.x) / (dx || 1e-9);
    const z1 = (w.n - r - a.z) / (dz || 1e-9);
    const z2 = (w.s + r - a.z) / (dz || 1e-9);
    if (
      Math.max(0, Math.min(x1, x2), Math.min(z1, z2)) <
      Math.min(1, Math.max(x1, x2), Math.max(z1, z2))
    ) return false;
  }
  return true;
}
