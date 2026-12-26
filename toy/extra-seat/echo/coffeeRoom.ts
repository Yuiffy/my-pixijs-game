import type * as T from "three";
import { F, StudioBuild } from "./studioBuild";
import { corners } from "./coffeeRoomCorner";
import { shelves } from "./coffeeRoomShelves";
import { coffeeFixtures } from "./coffeeRoomCounter";
import { service } from "./coffeeRoomService";
import { paintedSigns } from "./coffeeRoomSigns";
import { roomLight } from "./coffeeRoomLight";
import { coffeeTables, walnut, brass, dark, green, tables } from "./coffeeTable";

function structure(b: StudioBuild) {
  b.box(0, -0.075, 4, 14, 0.15, 8, 0xdac5ae, F.wet);
  b.box(0, 3.71, 4, 14.26, 0.12, 8.14, 0xf3e5c4, F.plaster);
  b.box(0, 1.825, 8.064, 14.14, 3.65, 0.128, 0xeee1c1, F.plaster);
  for (const s of [-1, 1]) {
    const edge = 7 * s;
    b.box(edge + 0.064 * s, 1.825, 4, 0.128, 3.65, 8, 0xdfd2b2, F.plaster);
    b.box(edge, 0.639, 4, 0.071, 1.278, 8, green, F.tile);
    for (const y of [0.083, 1.227, 1.308, 3.532]) {
      b.box(edge, y, 4, 0.152, 0.067, 8, walnut, F.wood);
      b.box(edge, y + 0.029, 4, 0.158, 0.01, 8, brass, F.metal);
    }
  }
  b.box(0, 1.047, 7.979, 14, 2.094, 0.055, green, F.tile);
  b.box(0, 2.11, 7.972, 14, 0.046, 0.086, walnut, F.wood);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.3;
    b.box(x, 3.532, 4, 0.144, 0.229, 8, dark, F.wood);
    b.box(x, 3.414, 4, 0.165, 0.027, 8, walnut, F.wood);
  }
  for (const z of [0.224, 2.92, 5.28, 7.746]) {
    b.box(0, 3.486, z, 14, 0.264, 0.179, dark, F.wood);
    b.box(0, 3.33, z, 14, 0.058, 0.211, walnut, F.wood);
    b.box(0, 3.308, z, 14, 0.012, 0.224, brass, F.metal);
  }
  // A ribbed coir mat inset into the tiled threshold.
  b.box(-2.3, 0.005, 0.47, 1.572, 0.01, 0.785, 0x2d3327, F.cloth);
  b.box(-2.3, 0.011, 0.47, 1.489, 0.003, 0.702, 0x9f6936, F.cloth);
  for (let i = 0; i < 29; i++) b.box(-2.3, 0.013, 0.136 + i * 0.024, 1.472, 0.003, 0.011, 0x674521, F.cloth);
}

function pendant(b: StudioBuild, x: number, y: number, z: number, r: number) {
  b.rod([x, y + 0.047, z], [x, 3.59, z], 0.008, dark);
  b.cyl(x, 3.584, z, 0.076, 0.117, brass, F.metal);
  b.cyl(x, y + 0.164, z, 0.061, 0.117, brass, F.metal);
  b.cyl(x, y + 0.092, z, r, 0.139, green, F.glass, 0, 0, 0, true);
  b.cyl(x, y + 0.017, z, r * 0.996, 0.03, green, F.glass);
  b.cyl(x, y + 0.004, z, r * 1.021, 0.012, brass, F.metal);
  b.cyl(x, y - 0.004, z, r * 0.941, 0.009, 0xffdfa5, F.bulb);
  b.ball(x, y - 0.037, z, r * 1.174, 0.143, r * 1.174, 0xffdea1, F.bulb);
  const glow = b.glow(x, y - 0.084, z, r * 6.4, r * 4.7, 0xffce86, 0.266);
  return glow;
}

function counter(b: StudioBuild) {
  b.box(0, 0.507, 6.124, 13.94, 1.014, 0.704, walnut, F.wood);
  b.box(0, 1.016, 6.138, 14, 0.078, 0.836, 0x7b4428, F.oak);
  b.box(0, 0.991, 5.726, 14, 0.014, 0.012, brass, F.metal);
  b.box(0, 0.491, 5.768, 14, 0.741, 0.024, green, F.tile);
  for (let i = -5; i <= 5; i++) b.box(i * 1.26, 0.49, 5.753, 0.073, 0.898, 0.062, walnut, F.wood);
  for (const y of [0.109, 0.922]) {
    b.box(0, y, 5.75, 14, 0.088, 0.052, dark, F.wood);
    b.box(0, y + 0.034, 5.749, 14, 0.009, 0.056, brass, F.metal);
  }
  b.box(0, 0.469, 7.713, 13.946, 0.938, 0.557, walnut, F.wood);
  b.box(0, 0.966, 7.688, 14, 0.06, 0.581, 0xdbcead, F.red);
  for (let i = -9; i <= 9; i++) {
    b.box(i * 0.733, 0.487, 7.431, 0.692, 0.867, 0.042, 0x89522f, F.wood);
    b.box(i * 0.733, 0.816, 7.39, 0.183, 0.019, 0.072, brass, F.metal);
  }
}

export function coffeeRoom(scene: T.Scene) {
  const b = new StudioBuild(scene);
  const light = roomLight(b);
  structure(b);
  counter(b);
  coffeeTables(b);
  b.finish("山茶冰室 · 前厅");
  coffeeFixtures(b);
  shelves(b);
  b.finish("山茶冰室 · 吧台");
  const hands = paintedSigns(b);
  const lights = tables.map((x) => pendant(b, x, 2.421, 1.57, 0.256));
  for (let i = -2; i <= 2; i++) lights.push(pendant(b, i * 3.24, 2.761, 5.94, 0.201));
  b.finish("山茶冰室 · 室内");
  const attend = service(b);
  const spin = corners(b);
  return (
    time: number,
    warmth: number,
    seat: number,
    served: number,
    eye?: { x: number; z: number },
    nextWeek = false,
  ) => {
    light(time, warmth, seat, served);
    hands(time, nextWeek);
    attend(time, warmth, eye);
    spin(time);
    lights.forEach((s, i) => {
      s.material.opacity = 0.216 - 0.071 * warmth + (i === seat ? 0.085 : 0);
    });
  };
}
