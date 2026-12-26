import { box, bright, glow, half, pi, piece, pool, scene, tube } from "./art";
import { serviceHall } from "./reunionRestaurant";
import { bronze, floorAt, textPlate, wall, walnut } from "./reunionCraft";

// The dinner is still in sight if the player turns around. A continuous
// runner and warm pools of light carry the eye out to the lift.
export function hotelHall() {
  const mid = 72.95;
  serviceHall();
  floorAt(100, mid, 3.46, 12.26, 3.02, 0xbcb19a, 3);
  wall(100, 79.12, 3.52, 0.16, 3.03, 0xa08967, 2);
  box(100, 0.007, mid, 1.89, 0.013, 12.25, 0x913e32, 0);
  for (const side of [-1, 1]) {
    const x = (width: number) => 100 + side * width;
    const angle = -side * half;
    wall(x(1.72), mid, 0.16, 12.26, 3.04, 0xe6d1ac, 0, walnut);
    box(x(1.63), 0.48, mid, 0.05, 0.96, 12.24, 0x6e4837, 2);
    box(x(1.6), 0.96, mid, 0.075, 0.037, 12.24, bronze);
    box(x(1.54), 2.91, mid, 0.34, 0.22, 12.26, 0x6f4535, 2);
    for (const w of [0.785, 0.883]) box(x(w), 0.016, mid, 0.023, 0.005, 12.24, 0xf6c378);
    for (let i = 0; i < 22; i++) {
      const z = 67.16 + i * 0.55;
      box(x(0.834), 0.017, z, 0.047, 0.005, 0.047, 0xe7b56c, pi / 4);
    }
    for (const [i, z] of [69.36, 73.46, 77.56].entries()) {
      box(x(1.57), 1.173, z, 0.11, 2.35, 1.43, 0x3d2921, 2);
      box(x(1.51), 1.138, z, 0.032, 2.275, 1.24, 0x945c40, 2);
      for (const y of [0.5, 1.545]) {
        box(x(1.484), y, z, 0.019, y < 1 ? 0.71 : 1.18, 1.015, bronze);
        box(x(1.472), y, z, 0.017, y < 1 ? 0.68 : 1.15, 0.986, 0x714233, 2);
      }
      tube(x(1.411), 0.93, z + 0.47, x(1.411), 1.36, z + 0.47, 0.022, bronze);
      for (const y of [0.952, 1.34]) tube(x(1.411), y, z + 0.47, x(1.51), y, z + 0.47, 0.019, bronze);
      textPlate(
        x(1.459),
        1.66,
        z,
        0.56,
        0.194,
        angle,
        (side > 0 ? ["海 棠", "木 棉", "玉 兰"] : ["丹 桂", "芙 蓉", "水 仙"])[i],
        "#f8dc99",
        "#452a20",
      );
      const lamp = z - 1.21;
      box(x(1.58), 1.824, lamp, 0.15, 0.49, 0.19, bronze);
      piece(scene, bright(0xffdea3), x(1.48), 1.824, lamp, 0.13, 0.38, 0.192, 2);
      glow(x(1.39), 1.82, lamp, 0xffab52, 0.71, 0.97, 0.38);
      pool(x(1.31), 1.81, lamp, 0xffbc76, 1.23, 2.4);
    }
    box(x(0.498), 1.214, 78.97, 0.982, 2.43, 0.073, 0xc0a685, 4);
  }
  for (const z of [67.82, 70.96, 74.1, 77.24]) {
    box(100, 2.988, z, 2.85, 0.088, 0.135, walnut, 2);
    piece(scene, bright(0xffedbf), 100, 2.929, z, 0.462, 0.06, 0.462, 2);
    pool(100, 2.66, z, 0xffdcad, 4.4, 4.76);
    glow(100, 2.889, z, 0xffcc89, 1.19, 0.55, 0.3);
  }
  textPlate(100, 2.655, 78.924, 1.51, 0.29, pi, "客 梯  ·  LIFT", "#fce2ac", "#3e302b");
  box(100, 2.605, 74.03, 1.18, 0.306, 0.073, 0x2e382c);
  textPlate(100, 2.606, 73.987, 1.1, 0.237, pi, "↑  大 堂 　客 梯", "#dcffe0", "#165b43");
  for (const dx of [-0.478, 0.478]) tube(100 + dx, 2.73, 74.03, 100 + dx, 3, 74.03, 0.012, bronze);
}
