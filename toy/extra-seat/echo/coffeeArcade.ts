import * as T from "three";
import { F, half, pi, type StudioBuild } from "./studioBuild";
import { stock } from "./studioSigns";
import { blade, marquee, fanlight, menu, plaque } from "./coffeeArcadeSign";
import type { Pane } from "./coffeeStreetLight";

const oak = 0x643c27;
const tea = 0x275244;
const brass = 0xc1924e;
const { dark } = stock;

function slidingPanel(b: StudioBuild, pane: Pane) {
  const center = -2.3;
  const z = -0.119;
  const first = b.scene.children.length;
  pane(center, 1.221, z, 1.596, 2.282);
  for (const s of [-1, 1]) {
    const x = center + s * 0.804;
    b.box(x, 1.205, z, 0.073, 2.391, 0.067, tea, F.metal);
    b.box(x, 1.21, z - 0.036, 0.019, 2.371, 0.012, brass, F.metal);
  }
  for (const y of [0.074, 2.345]) {
    b.box(center, y, z, 1.682, 0.116, 0.069, tea, F.metal);
    b.box(center, y, z - 0.037, 1.671, 0.021, 0.011, brass, F.metal);
  }
  // The pull and its mounting plates travel on the same rail as the panel.
  const pull = center + 0.732;
  b.cyl(pull, 1.134, z - 0.106, 0.022, 0.618, brass, F.metal);
  for (const level of [0.857, 1.404]) {
    b.rod([pull, level, z], [pull, level, z - 0.106], 0.019, brass);
    b.cyl(pull, level, z - 0.035, 0.047, 0.033, brass, F.metal, 0, half);
  }
  for (const s of [-1, 1]) {
    b.rod([center, 2.289, z - 0.047], [center + s * 0.154, 2.014, z - 0.05], 0.004, oak, F.wood);
  }
  b.box(center, 1.906, z - 0.053, 0.442, 0.225, 0.027, oak, F.wood);
  b.panel(plaque(false), center, 1.906, z - 0.068, 0.42, 0.207, pi, 0xe8e1c8);
  b.panel(plaque(true), center, 1.906, z - 0.038, 0.42, 0.207, 0, 0xe4d7bf);
  b.finish("冰室 · 外滑门");
  const slider = new T.Group();
  slider.add(...b.scene.children.slice(first));
  b.scene.add(slider);
  return slider;
}

function entrance(b: StudioBuild) {
  // All metal strips sit outside the player clearance at x -3.14 to -1.46.
  b.box(-2.3, 0.016, 0, 1.68, 0.032, 0.367, dark, F.metal);
  for (let i = 0; i < 7; i++) b.box(-2.3, 0.034, 0.138 - i * 0.046, 1.68, 0.006, 0.029, i === 4 ? brass : 0x86765c, F.metal);
  b.box(-3.121, 2.407, -0.115, 3.514, 0.147, 0.181, oak, F.wood);
  b.box(-3.121, 2.431, -0.221, 3.519, 0.021, 0.035, brass, F.metal);
  b.box(-2.311, 2.292, -0.118, 0.274, 0.055, 0.136, dark, F.metal);
  b.box(-2.311, 2.282, -0.193, 0.039, 0.021, 0.014, 0x96eb8c, F.safe);
  b.box(-2.302, 2.544, -0.134, 1.843, 0.041, 0.241, brass, F.metal);
}

function shopSigns(b: StudioBuild) {
  const top = marquee();
  const wing = fanlight();
  const gold = 0xbb8a49;
  b.box(0, 3.004, -0.135, 5.671, 0.942, 0.203, tea, F.wood);
  b.box(0, 3.004, -0.25, 5.615, 0.879, 0.035, gold, F.metal);
  b.panel(top, 0, 3.004, -0.269, 5.556, 0.843, pi);
  for (const s of [-1, 1]) {
    const x = 4.86 * s;
    b.box(x, 2.968, 0.002, 4.016, 0.929, 0.046, tea, F.wood);
    for (const side of [-1, 1]) b.panel(wing, x, 2.978, side * 0.038, 3.935, 0.869, side < 0 ? pi : 0, 0xdacda8);
    for (const edge of [-1, 1]) b.box(x + edge * 1.978, 2.951, 0, 0.065, 1, 0.131, oak, F.wood);
    for (let i = 0; i < 4; i++) {
      const u = s * (0.481 + 0.623 * i);
      b.cyl(u, 3.441, -0.292, 0.021, 0.216, brass, F.metal);
      b.box(u, 3.361, -0.342, 0.245, 0.039, 0.136, tea, F.metal);
      b.box(u, 3.337, -0.343, 0.2, 0.012, 0.132, 0xffe5a1, F.bulb);
    }
  }
  // A ribbed transom on the interior side of the centre sign hides the
  // hardware but still reads as daylight from the tables.
  b.box(0, 2.975, 0.011, 5.724, 0.943, 0.067, oak, F.wood);
  b.panel(wing, 0, 2.972, 0.052, 5.606, 0.836, 0, 0xb98861);
  for (const side of [-1, 1]) b.box(side * 1.414, 2.953, 0.064, 0.041, 0.934, 0.097, oak, F.wood);
  const sign = blade();
  const x = 6.867;
  b.box(x, 2.525, -0.877, 0.181, 1.394, 0.93, tea, F.metal);
  for (const s of [-1, 1]) {
    b.box(x + 0.094 * s, 2.526, -0.877, 0.028, 1.34, 0.868, gold, F.metal);
    b.panel(sign, x + 0.111 * s, 2.526, -0.877, 0.838, 1.297, s * half);
  }
  for (const y of [3.093, 2.028]) b.box(x, y, -0.227, 0.074, 0.061, 0.47, tea, F.metal);
  // Printed breakfast specials sit well to one side of the line of sight.
  b.box(6.29, 1.359, -0.046, 0.564, 0.842, 0.023, oak, F.wood);
  const specials = menu();
  b.panel(specials, 6.29, 1.359, -0.061, 0.533, 0.796, pi, 0xe8d9c0);
  b.panel(specials, 6.29, 1.359, -0.032, 0.533, 0.796, 0, 0xe8d9c0);
  for (const s of [-1, 1]) {
    b.rod([6.29, 2.39, -0.03], [6.29 + s * 0.222, 1.776, -0.057], 0.005, brass);
    b.box(6.29, 1.354 + s * 0.394, -0.062, 0.575, 0.022, 0.024, brass, F.metal);
  }
}

export function coffeeArcade(b: StudioBuild, pane: Pane) {
  for (const x of [-6.94, -3.195, -1.405, 2.3, 6.94]) {
    b.box(x, 1.753, 0, 0.11, 3.506, 0.131, oak, F.wood);
    for (const side of [-1, 1]) {
      b.box(x + side * 0.045, 1.75, -0.066, 0.013, 3.5, 0.017, brass, F.metal);
      b.box(x, 1.75, 0.064 * side, 0.051, 3.497, 0.017, tea, F.metal);
      b.box(x, 0.103, side * 0.064, 0.103, 0.206, 0.019, brass, F.metal);
    }
  }
  for (const [a, u] of [
    [-6.884, -3.25],
    [-1.35, 2.245],
    [2.355, 6.884],
  ]) {
    const x = (a + u) / 2;
    const w = u - a;
    pane(x, 1.396, 0, w, 2.012);
    b.box(x, 0.175, 0, w, 0.35, 0.122, tea, F.tile);
    b.box(x, 0.354, 0, w + 0.017, 0.092, 0.163, oak, F.wood);
    b.box(x, 0.388, 0, w + 0.014, 0.025, 0.183, brass, F.metal);
    b.box(x, 0.046, 0, w, 0.08, 0.151, dark, F.metal);
    b.box(x, 0.286, 0, w, 0.016, 0.15, brass, F.metal);
    for (const edge of [-1, 1]) b.box(x + edge * (w / 2 - 0.009), 1.396, 0, 0.017, 2, 0.059, brass, F.metal);
  }
  for (const y of [2.45, 3.473]) {
    b.box(0, y, 0, 14, 0.11, 0.145, oak, F.wood);
    b.box(0, y, -0.083, 14, 0.022, 0.022, brass, F.metal);
  }
  b.box(0, 3.581, 0, 14, 0.163, 0.19, tea, F.wood);
  b.box(0, 3.628, -0.09, 14, 0.066, 0.32, oak, F.wood);
  entrance(b);
  shopSigns(b);
  b.finish("冰室 · 木窗铜边");
  return slidingPanel(b, pane);
}
