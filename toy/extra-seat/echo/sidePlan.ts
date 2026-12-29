import { block, type Point } from "./plan";

export const brackets = [
  { x: 18, z: 98, d: 2.1, name: "交付查验" },
  { x: 18, z: 109.1, d: 2.1, name: "交付通道" },
  { x: -15, z: 118.25, d: 2.2, name: "茶水间" },
  { x: -15, z: 125.3, d: 2.1, name: "员工通道" },
  { x: 15, z: 132.15, d: 2, name: "母婴室" },
  { x: 15, z: 139.7, d: 2.4, name: "休息区" },
];
export const inspection = [
  { x: 20.13, z: 97.96, label: "拿卷尺" },
  { x: 25.66, z: 97.96, label: "窗台" },
  { x: 25.66, z: 103.83, label: "墙角" },
  { x: 21.34, z: 103.83, label: "身高线" },
];
// The longest run is 5.87 m plus the 1.22 m reach at its far edge.
export const threadLimit = 7.1;
export const icebox = { x: -19.73, z: 115.29 };
export const oven = { x: -25.32, z: 120.1 };
// The low island and the return rail both pass an eye-level ray, but
// neither leaves enough room to carry a hot lunch straight through.
export const toOven = [
  { x: -24.64, z: 115.93, name: "绕过中岛" },
  { x: -20.1, z: 115.93, name: "冰箱旁" },
  brackets[2],
  { x: -13.5, z: 118.25, name: "茶水间门口" },
  { x: -18.33, z: 115.93, name: "冰箱旁" },
  { x: -18.33, z: 113.05, name: "冰箱旁" },
];
export const toHall = [
  { x: -13.5, z: 125.3, name: "员工通道" },
  brackets[3],
  brackets[2],
  { x: -16, z: 118.25, name: "茶水间门口" },
  { x: -24.85, z: 124.96, name: "靠窗过道" },
  { x: -24.85, z: 122.2, name: "吧台旁" },
];
export const cradle = { x: 19.33, z: 133.22 };
export const blanket = { x: 24.08, z: 141.85 };
export const quiltApproach = { x: 24.21, z: 140.51 };
export const cotPath = [
  { x: 21.9, z: 132.15 },
  { x: 24.71, z: 135.07 },
  { x: 21.47, z: 137.14 },
  { x: 19.99, z: 140.2 },
  { x: 23.46, z: 140.22 },
];
export type Zone = "window" | "office" | "nursery";
export type Parts = "outside" | "partition" | "glass" | "rail" | "tile";
export type Partition = Point & {
  width: number;
  depth: number;
  height: number;
  kind: Parts;
};
export const surfaces: Partition[] = [];
function edge(
  x: number,
  z: number,
  width: number,
  depth: number,
  kind: Parts = "partition",
  height = 3.07,
) {
  surfaces.push({ x, z, width, depth, height, kind });
  block(
    x - width / 2,
    x + width / 2,
    z - depth / 2,
    z + depth / 2,
    height,
    "side",
  );
}
function shell(
  start: number,
  end: number,
  front: number,
  back: number,
  kind: Parts = "glass",
) {
  const x = (start + end) / 2;
  const z = (front + back) / 2;
  const w = Math.abs(end - start);
  edge(x, front, w, 0.18, "outside");
  edge(x, back, w, 0.18, "outside");
  edge(end, z, 0.18, back - front, kind);
}
export const annexes = [
  [18, 29.41, 94.9, 111.95],
  [-15, -27.26, 112.1, 127.98],
  [15, 27.36, 128.11, 145.9],
];
for (const [a, b, n, s] of annexes) shell(a, b, n, s);
edge(21.05, 101.06, 6.1, 0.17, "outside");
edge(28.61, 101.06, 1.6, 0.17);
edge(20.46, 103.82, 0.16, 5.55);
edge(26.02, 106.51, 6.76, 0.16);
edge(25.95, 109.24, 2.35, 0.21, "rail", 1.12);
edge(-17.17, 121.28, 4.34, 0.17, "tile");
edge(-26.49, 122.85, 1.49, 0.16, "tile");
edge(-22.33, 123.46, 3.81, 0.12, "rail", 0.9);
edge(17.64, 135.5, 5.3, 0.15);
edge(21.2, 136.12, 1.95, 0.15, "rail", 1);
edge(26.19, 136.97, 2.35, 0.12, "glass");
edge(23.14, 138.67, 3.23, 0.13, "rail", 0.82);
edge(17.32, 142.44, 4.68, 0.15);
edge(17.17, 143.93, 0.11, 2.99);
edge(20.88, 144.44, 0.15, 2.95);

type Obstacle = Point & { width: number; depth: number; height: number };
export const furniture: Record<string, Obstacle> = {};
function prop(
  name: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
) {
  furniture[name] = { x, z, width, depth, height };
  block(
    x - width / 2,
    x + width / 2,
    z - depth / 2,
    z + depth / 2,
    height,
    "sideprop",
  );
}
prop("tool", 20.16, 96.97, 1.14, 0.61, 0.87);
prop("plaster", 21.34, 100.13, 2.73, 0.87, 1.36);
prop("lumber", 27.6, 95.77, 2.33, 1.12, 0.69);
prop("railing", 28.26, 104.57, 1.66, 0.64, 0.91);
prop("sink", 23.26, 111.28, 3.37, 1.02, 1.07);
prop("pot", 28.27, 109.38, 0.84, 0.86, 1.83);
prop("raw", 18.87, 105.46, 1.35, 2.48, 1.73);
prop("fridge", -19.73, 114.4, 1.43, 1.48, 2.16);
prop("cabinet", -23.52, 113.29, 5.78, 1.02, 1.08);
prop("water", -16.55, 112.86, 0.85, 0.91, 1.57);
prop("counter", -26.43, 119.06, 1.26, 6.21, 1.19);
prop("island", -22.19, 118.77, 1.29, 4.1, 0.99);
prop("stool", -21.05, 117.76, 0.64, 0.68, 0.72);
prop("table", -19.78, 126.51, 3.71, 1.51, 0.78);
prop("bench", -25.28, 126.73, 3.64, 1.58, 1.03);
prop("crib", 19.47, 134.34, 2.19, 1.31, 1.12);
prop("rocker", 16.39, 129.64, 1.53, 1.66, 1.26);
prop("cubby", 20.19, 128.74, 4.23, 0.86, 1.35);
prop("wardrobe", 26.51, 130.41, 1.08, 3.87, 2.33);
prop("tree", 22.14, 134.47, 0.92, 0.89, 1.41);
prop("benchB", 16.31, 137.16, 1.32, 2.51, 1);
prop("toyChest", 26.23, 139.6, 1.81, 2.13, 0.74);
prop("quilt", blanket.x, blanket.z, 2.9, 1.63, 0.98);
prop("stacks", 24.45, 145.09, 4.91, 1.18, 1.12);
export const handoverDoor = block(17.96, 18.06, 108.02, 110.18, 3, "sliding");
