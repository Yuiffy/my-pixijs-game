import { depot } from "./alleyDepot";
import { facadePress } from "./alleyPress";
import { hallDetails, hallRooms } from "./alleyHall";
import { outside203 } from "./alleyVisibility";
import { alley, section } from "./alley";
import { olderRoom } from "./alleyRental";
import { block, doors, ground, walls } from "./plan";
import { box, floor, half, label, light, line, pi, scene, tube } from "./art";

const steel = 0x687878;
const black = 0x253032;
const red = 0x8b2d22;
const cream = 0xd3c9b3;
function pipe(
  x: number,
  y: number,
  z: number,
  d: number,
  side = false,
  color = red,
) {
  const a = side ? 0 : d / 2;
  const b = side ? d / 2 : 0;
  tube(x - a, y, z - b, x + a, y, z + b, 0.046, color);
  for (let i = -d / 2 + 0.3; i <= d / 2; i += 1.65) {
    box(
      x + (side ? 0 : i),
      y,
      z + (side ? i : 0),
      side ? 0.14 : 0.065,
      0.15,
      side ? 0.065 : 0.14,
      steel,
    );
  }
}
function wallsFor(zone: "street" | "stairs" | "hall") {
  for (const w of walls) {
    if (w.s > 45.3) continue;
    const outer = w.kind === "shop" || w.s > 29;
    const landing = !outer && w.s > 16.21;
    if (zone !== (outer ? "street" : landing ? "stairs" : "hall")) continue;
    const x = (w.l + w.r) / 2;
    const z = (w.n + w.s) / 2;
    const width = w.r - w.l;
    const d = w.s - w.n;
    const stair = w.kind === "stairs";
    const y = stair ? -3.6 : ground(z);
    const tall = w.kind === "shop";
    const h = stair ? 6.6 : w.h;
    box(x, y + h / 2, z, width, h, d, tall ? 0x979a8e : 0xc3bdaa, tall ? 3 : 0);
    if (!tall) {
      box(
        x,
        y + (stair ? 1.8 : 0.55),
        z,
        width + 0.021,
        stair ? 3.6 : 1.1,
        d + 0.024,
        0x4c807c,
        0,
      );
      box(x, y + 0.12, z, width + 0.036, 0.24, d + 0.036, 0x263d41, 1);
      box(x, y + 1.13, z, width + 0.038, 0.045, d + 0.038, 0x245454);
    }
  }
}
export function* build(requestShadow: () => void) {
  const room = olderRoom(requestShadow);
  yield 0.063;
  const wayfinding:ReturnType<typeof label>[] = [];
  const first = scene.children.length;
  // A continuous outer skin keeps the room's jambs and the mortar above
  // the sliding door in place when the interior is hidden.
  for (const s of [-1, 1]) {
    box(s * 1.461, 1.5, 4.123, 1.582, 3, 0.036, 0xc3bdaa, 0);
    box(s * 1.461, 0.559, 4.144, 1.582, 1.118, 0.018, 0x4c807c, 0);
    box(s * 1.461, 1.13, 4.151, 1.582, 0.045, 0.021, 0x245454);
    box(s * 1.461, 0.114, 4.149, 1.582, 0.228, 0.024, 0x263d41);
  }
  box(0, 2.636, 4.123, 1.349, 0.728, 0.036, 0xc3bdaa, 0);
  floor(0, 10, 24, 12, 0xa1a6a1, 3);
  wallsFor("hall");
  for (const s of [-1, 1]) {
    pipe(0, 2.73, s === 1 ? 4.45 : 15.68, 23.94);
    pipe(s * 11.67, 2.64, 10, 11.89, true);
    for (const x of hallRooms(s)) {
      const z = s === 1 ? 4.12 : 16;
      tube(x + 1, 0, z + s * 0.14, x + 1, 3, z + s * 0.14, 0.052, steel);
      for (let j = 0; j < 3; j++) {
        tube(
          x + 1,
          j + 0.06,
          z + s * 0.14,
          x + 1,
          j + 0.12,
          z + s * 0.14,
          0.071,
          black,
        );
      }
    }
    light(s * 6.1, 2.83, 5.54, 0x97e8ef, 2.88);
    light(s * 7.4, 2.83, 14.45, s < 0 ? 0xe0bd83 : 0xacfdf7, 3.6);
    light(s * 10, 2.83, 10, 0x77ab9c, 1.48, true);
    light(s * 5.4, 2.86, 10, 0xb6e9d8, 2.88, true);
    line(
      [
        [s * 11.69, 2.97, 5],
        [s * 11.75, 2.55, 7.4],
        [s * 11.89, 2.88, 10],
        [s * 11.55, 2.45, 14],
        [s * 11.69, 2.91, 15.94],
      ],
      0.017,
      black,
    );
    for (let i = 0; i < 7; i++) {
      const x = s * (2.91 + i * 1.14);
      const atLift = x > -7.35 && x < -4.65;
      if (atLift) box(x, 2.73, 4.45, 0.046, 0.116, 0.118, black);
      line(
        [
          atLift ? [x, 2.73, 4.45] : [x, 2.81, 4.13],
          [x + 0.04, 2.52, 5.44],
          [x - 0.22, 2.92, 6.92],
        ],
        0.012,
        black,
      );
    }
    wayfinding.push(label(
      s * 3.57,
      1.72,
      6.899,
      1.82,
      0.56,
      pi,
      s > 0 ? "←　乙 灯" : "甲 灯　→",
      "声控   /   同亮开闸",
      "#123733",
      "#dbdb9b",
    ));
    wayfinding.push(label(
      s * 3.57,
      1.72,
      13.099,
      1.82,
      0.56,
      0,
      s > 0 ? "乙 灯　→" : "←　甲 灯",
      "声控   /   同亮开闸",
      "#123733",
      "#dbdb9b",
    ));
    label(
      s * 11.976,
      s < 0 ? 2.683 : 2.25,
      s < 0 ? 5.975 : 6.11,
      s < 0 ? 1.396 : 1.16,
      s < 0 ? 0.432 : 0.5,
      -s * half,
      s < 0 ? "青禾缝补店" : "棠 下",
      s < 0 ? "改衣   ·   织补" : "南边二巷 · 2F",
      "#193446",
      "#abdfda",
    );
    label(
      s * 11.976,
      s < 0 ? 2.683 : 2.25,
      s < 0 ? 14.067 : 14.03,
      1.24,
      0.44,
      -s * half,
      s < 0 ? "青禾缝补店" : "楼梯间",
      s < 0 ? "店后门" : "STAIRS",
      "#15412f",
      "#afedbe",
    );
  }
  const directions = [-1, 1].flatMap(side => [
    label(side * 3.57, 1.72, 6.899, 1.82, 0.56, pi, side > 0 ? "洗衣房　→" : "←　洗衣房", "穿过洗衣房下楼", "#164338", "#b3f0d2"),
    label(side * 3.57, 1.72, 13.099, 1.82, 0.56, 0, side > 0 ? "←　楼梯" : "楼梯　→", "棠下站　B 口", "#164338", "#b3f0d2"),
  ]);
  const press = facadePress();
  hallDetails(press.put);
  press.print();
  box(-6, 0.45, 7.56, 1.29, 0.9, 0.73, cream, 2);
  block(-6.65, -5.35, 7.2, 7.93, 0.92);
  label(
    -5.7,
    1.78,
    7.11,
    1.56,
    0.59,
    0,
    "春 运 代 售",
    "广州南　⇄　棉川南",
    "#682425",
    "#ddc794",
  );
  label(
    5.7,
    1.78,
    7.11,
    1.62,
    0.65,
    0,
    "洗衣  3元 / 次",
    "找 零 请 到 一 楼",
    "#1e4b59",
    "#d7ecea",
  );
  for (const z of [5.45, 10, 14.7]) {
    light(0, 2.82, z, z === 10 ? 0x95fff6 : 0xf0cb8c, 3.73);
  }
  label(0, 2.56, 4.19, 0.66, 0.23, 0, "203", "", "#204350");
  for (const d of doors.slice(1, 3)) {
    box(d.x, 2.64, d.z, d.width, 0.72, 0.18, 0x99a698, 0);
    for (const s of [-1, 1]) {
      label(
        0,
        2.58,
        d.z + s * 0.101,
        1.63,
        0.39,
        s > 0 ? 0 : pi,
        d.z === 7 ? "自 助 洗 衣" : "安 全 出 口　↓",
        "",
        "#164338",
        "#a1ead1",
      );
    }
  }
  const hall = section("棠下 · 南边二巷", first);
  yield 0.128;
  const landing = scene.children.length;
  floor(0, 25.5, 10, 7, 0xc3b6a5, 1);
  wallsFor("stairs");
  depot(press.put);
  press.print();
  const parcels = section("一楼 · 驿站", landing);
  yield 0.163;
  const branches = alley();
  // Keep exterior walls in the later street batch. Its shop lighting has
  // yet to be registered when the apartment is built.
  wallsFor("street");
  return (
    t: number,
    z: number,
    haunted: boolean,
    stitch = 0,
    wash = 0,
    x?: number,
    pair = false,
  ) => {
    wayfinding.forEach((sign) => { sign.visible = !pair });
    directions.forEach((sign) => { sign.visible = pair });
    const outside = outside203(z, x);
    hall.visible = outside && z < 41.8;
    parcels.visible = outside && z < 66.5;
    room(t, z, haunted, x);
    branches(t, z, stitch, wash, x);
  };
}
