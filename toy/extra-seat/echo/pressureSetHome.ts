import * as T from "three";
import { half } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { ease, flare, pool, rainWindow, type Palette, type SetTick } from "./pressureSetKit";
import { traces } from "./pressureSetTraces";
import { hatch, kitchen } from "./pressureSetKitchen";
import { landing } from "./pressureSetLanding";
import { winter } from "./pressureSetWindow";
import { threshold } from "./pressureSetThreshold";

const lacquer = 0x834b31;
const elm = 0x955b3a;
const seam = 0x432f29;
const brass = 0xc58a4d;
const ivory = 0xe7cea3;

function plaster(p: Palette) {
  const k = furnishing(1.45);
  const trim = furnishing(1.32);
  k.cuboid(0, 2.97, 0, 6.95, 0.08, 6.94, 0xede5ca);
  k.cuboid(0, -0.031, 0, 6.94, 0.062, 6.94, 0xbaa27b);
  // Older flats often have a change of paint at the shoulder and a narrow
  // skirting board made out of offcuts from the terrazzo floor.
  for (const s of [-1, 1]) {
    if (s > 0) {
      hatch(k, trim);
      for (const [a, b] of [[-3.365, -3.077], [-1.729, 3.365]]) {
        k.cuboid(3.39, 0.598, (a + b) / 2, 0.021, 1.196, b - a, 0x72988c);
      }
      k.cuboid(3.39, 0.519, -2.403, 0.021, 1.038, 1.348, 0x72988c);
    } else {
      k.cuboid(-3.46, 1.46, 0, 0.12, 2.94, 6.84, ivory);
      k.cuboid(-3.39, 0.598, 0, 0.021, 1.196, 6.73, 0x72988c);
      trim.cuboid(-3.368, 1.2, 0, 0.053, 0.055, 6.7, lacquer);
    }
    trim.cuboid(s * 3.355, 0.061, 0, 0.076, 0.122, 6.7, seam);
    k.cuboid(s * 3.34, 2.87, 0, 0.103, 0.118, 6.71, 0xd7c397);
    k.cuboid(s * 3.314, 2.82, 0, 0.132, 0.035, 6.71, 0xe2d1af);
    k.cuboid(0, 2.87, s * 3.29, 6.7, 0.119, 0.124, 0xdfcfa9);
    k.cuboid(0, 2.827, s * 3.255, 6.7, 0.038, 0.148, 0xf5e6c6);
    k.cuboid(s * 1.965, 1.46, -3.41, 2.87, 2.94, 0.12, ivory);
    k.cuboid(s * 1.965, 0.598, -3.341, 2.87, 1.196, 0.021, 0x72988c);
    trim.cuboid(s * 1.965, 1.2, -3.318, 2.87, 0.055, 0.054, lacquer);
    trim.cuboid(s * 1.965, 0.061, -3.3, 2.87, 0.122, 0.07, seam);
    k.cuboid(s * 2.445, 1.46, 3.41, 1.91, 2.94, 0.12, ivory);
    k.cuboid(s * 2.445, 0.598, 3.34, 1.91, 1.196, 0.021, 0x72988c);
    trim.cuboid(s * 2.445, 1.2, 3.318, 1.91, 0.055, 0.054, lacquer);
  }
  k.cuboid(0, 2.6, -3.41, 1.06, 0.8, 0.12, ivory);
  k.cuboid(0, 2.69, 3.41, 2.99, 0.62, 0.12, ivory);
  k.cuboid(0, 0.435, 3.41, 2.99, 0.87, 0.12, 0x72988c);
  trim.cuboid(0, 0.061, 3.302, 6.8, 0.122, 0.071, seam);
  threshold(k, trim);
  p.plaster(k);
  p.mount(trim, true);
}

function cupboard(p: Palette, s: number) {
  const wood = furnishing(1.48);
  const hardware = furnishing(1.54);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) wood.cuboid(a * 0.785, 0.103, b * 0.21, 0.066, 0.206, 0.066, seam);
    wood.cuboid(a * 0.417, 0.367, 0.263, 0.822, 0.417, 0.037, elm, 0.008);
    wood.cuboid(a * 0.417, 0.367, 0.281, 0.717, 0.318, 0.013, lacquer);
    for (let j = 0; j < 2; j++) {
      const h = 0.425 + 0.264 * j;
      const x = a * (j ? 0.41 : 0.067);
      hardware.cuboid(x, h, 0.29, 0.082, 0.063, 0.016, brass, 0.007);
      hardware.shape(x, h, 0.314, 0.047, 0.047, 0.053, brass);
      hardware.circlet(x, h - 0.032, 0.322, 0.034, 0.005, 0xba7534, 0);
    }
    wood.cuboid(a * 0.417, 0.692, 0.252, 0.822, 0.191, 0.056, 0x9c5d3a, 0.006);
    wood.cuboid(a * 0.417, 0.692, 0.284, 0.715, 0.119, 0.009, lacquer);
  }
  wood.cuboid(0, 0.471, 0, 1.67, 0.686, 0.507, seam, 0.008);
  wood.cuboid(0, 0.832, 0, 1.72, 0.056, 0.6, elm, 0.009);
  wood.cuboid(0, 0.797, 0, 1.695, 0.014, 0.586, 0xc3884e);
  wood.cuboid(0, 0.11, 0, 1.71, 0.067, 0.562, lacquer, 0.012);
  const set = new T.Group();
  set.position.set(3.08 * s, 0, -0.64);
  set.rotation.y = -s * half;
  p.root.add(set);
  p.mount(wood, true, set);
  p.mount(hardware, false, set);
  pool(set, 0, 0.003, 0, 2.37, 1.12, 0.68);
}

function entrance(p: Palette, rain: T.Texture | null) {
  const k = furnishing(1.21);
  for (const s of [-1, 1]) {
    k.cuboid(s * 0.583, 1.139, -3.36, 0.115, 2.278, 0.217, lacquer, 0.008);
    k.cuboid(s * 0.623, 1.129, -3.25, 0.026, 2.256, 0.029, 0xb47749, 0.004);
    k.cuboid(s * 0.545, 1.114, -3.25, 0.016, 2.228, 0.029, 0xc38d58);
  }
  k.cuboid(0, 2.258, -3.36, 1.303, 0.116, 0.237, lacquer, 0.011);
  k.cuboid(0, 2.303, -3.232, 1.34, 0.021, 0.039, 0xb57646);
  k.cuboid(0, 0.014, -3.373, 1.09, 0.028, 0.327, brass);
  p.mount(k, true);
  const slab = furnishing(1.52);
  slab.cuboid(0.527, 1.108, 0, 1.051, 2.157, 0.065, 0x813b2a, 0.006);
  for (const sign of [-1, 1]) {
    for (const [h, height] of [[0.521, 0.742], [1.534, 1.012]]) {
      slab.cuboid(0.525 + sign * 0.222, h, 0.035, 0.36, height, 0.03, 0xa0522e, 0.009);
      slab.cuboid(0.525 + sign * 0.222, h, 0.055, 0.306, height - 0.057, 0.016, 0x753221, 0.007);
      slab.cuboid(0.525 + sign * 0.222, h, 0.068, 0.274, height - 0.09, 0.012, 0x8b4629);
    }
  }
  const door = new T.Group();
  door.position.set(-0.53, 0, -3.35);
  p.root.add(door);
  p.mount(slab, true, door);
  const knob = furnishing(1.85);
  knob.cuboid(0.9, 1.013, 0.059, 0.086, 0.245, 0.036, 0x634a2f, 0.007);
  knob.cuboid(0.9, 1.013, 0.08, 0.069, 0.212, 0.014, brass);
  knob.cuboid(0.9, 1.04, 0.094, 0.039, 0.042, 0.051, brass, 0.006);
  knob.cuboid(0.845, 1.04, 0.113, 0.147, 0.031, 0.038, 0xddb262, 0.011);
  knob.shape(0.9, 0.945, 0.096, 0.029, 0.031, 0.012, 0x453221);
  knob.shape(0.53, 1.537, 0.072, 0.042, 0.042, 0.028, brass);
  knob.shape(0.53, 1.537, 0.082, 0.029, 0.027, 0.021, 0x232c27);
  p.mount(knob, false, door);
  const hall = landing(p.root, rain);
  const mat = furnishing(1.37);
  mat.cuboid(0, 0.008, -2.95, 1.029, 0.016, 0.563, 0x98271a, 0.007);
  for (const s of [-1, 1]) {
    mat.cuboid(0, 0.017, -2.95 + s * 0.231, 0.919, 0.004, 0.011, 0xd59b43);
    mat.cuboid(s * 0.46, 0.017, -2.95, 0.009, 0.004, 0.466, 0xd59b43);
  }
  p.mount(mat);
  // A little over 90 degrees leaves room for the near plane along the
  // hinge side, even when the player crouches and looks at the brass handle.
  return (open: number) => {
    door.rotation.y = 1.61 * ease(open);
    hall.visible = open > 0;
  };
}

function folds(k: Furnishing, side: number) {
  const g = new T.PlaneGeometry(1, 1, 32, 14);
  const a = g.getAttribute("position");
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i);
    const v = 0.5 - a.getY(i);
    const phase = u * 32 + Math.sin(3.82 * v) * 1.56;
    const tie = Math.exp(-((v - 0.64) ** 2) * 18.6);
    const w = 0.529 + v * 0.137 - tie * 0.438;
    a.setXYZ(i, side * (1.411 + tie * 0.136) - w * u, 2.506 - 1.811 * v + 0.02 * Math.cos(phase) * v, 3.116 + (0.049 - tie * 0.02) * Math.cos(phase));
  }
  g.computeVertexNormals();
  k.add(g, 0xa94b30);
  k.cuboid(side * 1.543, 1.363, 3.052, 0.238, 0.078, 0.058, brass, 0.012);
  for (let i = 0; i < 6; i++) k.circlet(side * 1.423 + 0.093 * (i - 2.5), 2.516, 3.138, 0.047, 0.008, brass, 0, half, 12);
}

function lamp(p: Palette) {
  const k = furnishing(2.23);
  k.disk(0, -0.051, 0, 0.089, 0.094, brass);
  k.disk(0, -0.285, 0, 0.006, 0.421, 0x372f22);
  k.disk(0, -0.515, 0, 0.047, 0.103, brass);
  k.vessel(0, -0.821, 0, [[0.336, 0], [0.35, 0.029], [0.314, 0.057], [0.223, 0.193], [0.162, 0.241], [0.071, 0.256], [0.062, 0.288], [0, 0.291]], 0x387267, 40);
  k.circlet(0, -0.801, 0, 0.344, 0.008, brass, half, 0, 42);
  const bulb = new T.Mesh(new T.SphereGeometry(0.329, 40, 14), new T.MeshBasicMaterial({ color: 0xffdfab }));
  bulb.scale.y = 0.25;
  bulb.position.y = -0.799;
  const group = p.mount(k);
  group.position.set(0, 2.93, 0.61);
  group.add(bulb);
  const glow = flare(group, 0, -0.89, 0, 1.52, 1.22, 0xffc172, 0.2);
  return (clock: number, heat: number, fight: number) => {
    const impact = Math.max(0, fight - 5.44);
    const force = 0.139 * Math.sin(impact * 5.4) * Math.exp(-impact * 0.65);
    const sway = 0.013 * Math.sin(2.1 * clock) + 0.015 * heat * Math.sin(3 * clock) + force;
    group.rotation.z = sway;
    p.key.x = 1.36 * sway;
    glow.material.opacity = 0.186 + 0.016 * Math.sin(2 * clock) + 0.3 * Math.abs(force);
  };
}

export function house(p: Palette): SetTick {
  plaster(p);
  kitchen(p);
  cupboard(p, -1);
  cupboard(p, 1);
  const glass = rainWindow(p, 0, 1.625, 3.347, 2.99, 1.526);
  const door = entrance(p, glass.map);
  const lampshade = lamp(p);
  const family = traces(p);
  const drapes = furnishing(1.66);
  drapes.cuboid(0, 2.543, 3.141, 3.462, 0.034, 0.042, 0xaf7b3d);
  winter(p, drapes);
  folds(drapes, 1);
  folds(drapes, -1);
  p.mount(drapes);
  return s => {
    door(s.door);
    family(s);
    lampshade(s.clock, s.heat, s.scene === "fight" ? s.film : 0);
    const pressure = Math.max(s.heat, s.scene === "fight" ? 0.88 : 0);
    const mute = s.year * 0.084 + 0.17 * pressure;
    const blue = s.mood === "soft" ? 0.18 : 0;
    p.tint.setRGB(1.36 + pressure * 0.19, 1.19 - mute, 0.88 - mute * 0.73);
    p.fill.setRGB(0.31 - mute * 0.42, 0.425 - mute * 0.59 + blue * 0.43, 0.528 - mute * 0.46 + blue);
    glass.color.setRGB(0.79 - mute, 0.96 - mute + blue, 1.07 - mute + blue);
  };
}
