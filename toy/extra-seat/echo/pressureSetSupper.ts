import * as T from "three";
import { half, pi } from "./art";
import { Steam } from "./insideSteam";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { bass, platter } from "./pressureSetBass";
import { ease, pool, type Palette, type SetTick } from "./pressureSetKit";

const top = 0.76;
const walnut = 0x76422b;
const enamel = 0xf2ebd7;
const cobalt = 0x354e6e;
const gold = 0xdca55c;

function woodwork(p: Palette) {
  const k = furnishing(1.33);
  k.cuboid(0, 0.726, 0.6, 2.48, 0.068, 1.26, 0xac7249, 0.017);
  k.cuboid(0, 0.691, 0.6, 2.462, 0.012, 1.246, 0x4c2d24, 0.005);
  k.cuboid(0, 0.679, 0.6, 2.476, 0.019, 1.258, 0x975734, 0.006);
  pool(p.root, 0, 0.004, 0.62, 4.013, 2.832, 0.76);
  for (const a of [-1, 1]) {
    k.cuboid(a * 1.118, 0.605, 0.6, 0.054, 0.148, 1.067, walnut);
    k.cuboid(0, 0.605, 0.6 + a * 0.514, 2.261, 0.148, 0.058, walnut);
    for (const b of [-1, 1]) {
      const x = a * 1.12;
      const z = 0.6 + b * 0.518;
      k.cuboid(x, 0.34, z, 0.094, 0.68, 0.095, walnut, 0.01);
      k.cuboid(x, 0.134, z, 0.103, 0.031, 0.102, 0xbc8547, 0.007);
    }
    const u = 0.57 * a;
    k.cuboid(u, 0.407, 1.51, 0.506, 0.06, 0.471, walnut, 0.014);
    k.cuboid(u, 0.438, 1.51, 0.474, 0.024, 0.454, 0x9e5b33, 0.011);
    for (const s of [-1, 1]) {
      const x = u + s * 0.202;
      k.cuboid(x, 0.192, 1.316, 0.042, 0.387, 0.04, 0x683423, 0, 0, -0.044);
      k.cuboid(x, 0.495, 1.728, 0.047, 1.001, 0.054, walnut, 0.006, 0, 0.063);
      k.cuboid(x, 0.174, 1.514, 0.034, 0.046, 0.428, walnut);
      k.cuboid(u + s * 0.081, 0.721, 1.744, 0.036, 0.438, 0.031, walnut, 0.004, 0, 0.071);
    }
    k.cuboid(u, 0.531, 1.734, 0.428, 0.061, 0.036, walnut, 0.009);
    k.cuboid(u, 0.959, 1.758, 0.509, 0.11, 0.064, 0x945335, 0.02);
    pool(p.root, u, 0.005, 1.515, 1, 1.13, 0.61);
  }
  p.mount(k, true);
}

function place(k: Furnishing, x: number) {
  const z = 0.887;
  k.vessel(x, top, z, [[0.04, 0], [0.043, 0.013], [0.053, 0.019], [0.077, 0.042], [0.089, 0.078], [0.089, 0.088], [0.086, 0.089], [0.083, 0.072], [0.069, 0.047], [0, 0.022]], enamel, 36);
  for (const h of [0.075, 0.084]) k.circlet(x, top + h, z, 0.089, 0.002, cobalt, half, 0, 36);
  k.circlet(x, top + 0.014, z, 0.045, 0.003, cobalt);
  for (let i = 0; i < 15; i++) {
    const angle = (i * pi * 2) / 15;
    k.shape(x + Math.sin(angle) * 0.084, top + 0.061, z + 0.084 * Math.cos(angle), 0.011, 0.015, 0.01, cobalt, angle, 0, 0.364, 6);
  }
  const u = x + 0.155;
  k.cuboid(u, 0.767, 0.827, 0.056, 0.014, 0.019, cobalt, 0.006);
  for (const s of [-1, 1]) {
    const j = u + 0.0081 * s;
    k.cuboid(j, 0.774, 0.894, 0.008, 0.008, 0.239, 0x7d4425, 0.002, 0.028 * s, 0.046);
    k.cuboid(j + 0.0025 * s, 0.769, 0.976, 0.0087, 0.0088, 0.052, 0x7d261a, 0, 0.028 * s, 0.046);
    for (const edge of [0.953, 0.966]) k.cuboid(j + 0.002 * s, 0.77, edge, 0.009, 0.01, 0.003, gold);
  }
}

function dishes(p: Palette) {
  const k = furnishing(1.2);
  for (const x of [-0.57, 0.57]) {
    place(k, x);
    pool(p.root, x, top + 0.001, 0.89, 0.371, 0.346, 0.6);
  }
  // A faded ring where Dad always rests the same enamel cup.
  k.circlet(0.7, top + 0.0003, 1.12, 0.037, 0.0013, 0x78442d, half, 0, 22);
  platter(k);
  pool(p.root, 0, top + 0.001, 0.723, 0.796, 0.413, 0.67);
  for (const [x, z, r] of [[0.943, 0.725, 0.154], [-0.401, 0.603, 0.104], [0.385, 0.612, 0.113]]) {
    k.vessel(x, top, z, [[0.53 * r, 0], [0.62 * r, 0.009], [r, 0.048], [r, 0.054], [0.94 * r, 0.051], [0.64 * r, 0.018], [0, 0.015]], enamel, 36);
    k.circlet(x, top + 0.049, z, r * 0.95, 0.0026, cobalt, half, 0, 32);
    k.disk(x, top + 0.025, z, 0.757 * r, 0.013, 0x9c5a32, 30);
    pool(p.root, x, top + 0.001, z, r * 2.83, r * 2.72, 0.57);
  }
  for (let j = 0; j < 13; j++) {
    const a = j * 1.544;
    k.shape(0.39 + 0.051 * Math.cos(a), 0.797 + j * 0.0026, 0.609 + 0.044 * Math.sin(a), 0.034, 0.023, 0.072, j % 2 ? 0x526636 : 0x86a146, a, 0.12, 0, 7);
    k.shape(-0.401 + 0.053 * Math.sin(a), 0.804, 0.598 + 0.045 * Math.cos(a), 0.022, 0.017, 0.018, j % 2 ? 0x8d3222 : 0xc29544, 0, 0, 0, 7);
  }
  for (let j = 0; j < 4; j++) {
    const x = 0.943 + 0.076 * Math.cos(j * 1.57);
    const z = 0.725 + 0.076 * Math.sin(j * 1.57);
    k.shape(x, 0.833, z, 0.118, 0.108, 0.112, 0xe78022, 0, 0, 0, 15);
    k.shape(x, 0.885, z, 0.019, 0.008, 0.019, 0x75642e);
    k.shape(x - 0.014, 0.899, z, 0.034, 0.009, 0.061, 0x5b7529, j * 2.3, 0.38);
  }
  p.mount(k);
  const meal = [false, true].map(left => {
    const dishesKit = furnishing(1.07);
    bass(dishesKit, left);
    for (const x of [-0.57, 0.57]) {
      const h = left ? 0.8 : 0.833;
      dishesKit.shape(x, h, 0.887, left ? 0.136 : 0.155, 0.057, 0.15, 0xfff5d7, 0, 0, 0, 16);
      for (let i = 0; i < 53; i++) {
        const r = 0.067 * Math.sqrt(i / 52);
        dishesKit.shape(x + r * Math.cos(i * 2.4), h + 0.029 - r * r * 3.6, 0.887 + r * Math.sin(i * 2.4), 0.006, 0.004, 0.011, i % 3 ? 0xebe0b8 : 0xfffce5, 0.81 * i, 0.127 * i, 0, 5);
      }
    }
    return p.mount(dishesKit);
  });
  const steam = new Steam();
  const wisps = [-0.57, 0, 0.57].map(x => steam.add(x, 0.866, x ? 0.887 : 0.721, x ? 0.206 : 0.379));
  steam.mount(p.root);
  return (time: number, year: number, cold: boolean) => {
    meal[0].visible = year < 2;
    meal[1].visible = year === 2;
    steam.time(time);
    for (const index of wisps) steam.set(index, cold ? 0 : [1, 0.45, 0.12][year]);
  };
}

// Intersect the tilted cup with a horizontal liquid surface. Once the low
// side of the rim reaches it, the face contracts into a crescent.
function teaSurface(p: Palette, glass: T.Object3D) {
  const water = new T.MeshBasicMaterial({ color: 0x9d5927, side: T.DoubleSide });
  const liquid = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 23), water);
  const ribbon = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 14), new T.MeshBasicMaterial({
    color: 0xd08439, side: T.DoubleSide, opacity: 0.85, transparent: true, depthWrite: false,
  }));
  liquid.frustumCulled = false;
  ribbon.frustumCulled = false;
  glass.add(liquid);
  p.root.add(ribbon);
  let previous = -1;
  return (t: number) => {
    const theta = glass.rotation.z;
    if (theta === previous && (t < 5.44 || t > 6.2)) return;
    previous = theta;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const level = Math.min(0.081 * c, 0.103 * c - 0.043 * s);
    const near = Math.max(-0.044, (level - 0.103 * c) / Math.max(s, 0.001));
    const far = Math.min(0.044, (level - 0.012 * c) / Math.max(s, 0.001));
    liquid.visible = far - near > 0.006 && t < 5.81;
    if (liquid.visible) {
      const q = liquid.geometry.getAttribute("position");
      for (let j = 0; j < 24; j++) {
        const x = near + (far - near) * (j / 23);
        const y = (level - s * x) / c;
        const z = Math.sqrt(Math.max(0, (0.0379 + y * 0.066) ** 2 - x * x));
        q.setXYZ(j * 2, x, y, -z);
        q.setXYZ(j * 2 + 1, x, y, z);
      }
      q.needsUpdate = true;
    }
    const start = ease((t - 5.55) / 0.123);
    const end = ease((t - 5.758) / 0.223);
    ribbon.visible = start > 0 && end < 1;
    if (ribbon.visible) {
      const x = -(0.045 * c + 0.103 * s);
      const h = glass.position.y + 0.103 * c - 0.045 * s - top;
      const q = ribbon.geometry.getAttribute("position");
      for (let i = 0; i < 15; i++) {
        const u = (i / 14) * start;
        const w = (0.013 + 0.003 * Math.cos(i * 1.33 + t * 46)) * (1 - end);
        const px = glass.position.x + x * Math.cos(glass.rotation.y) - 0.058 * u;
        const pz = glass.position.z - x * Math.sin(glass.rotation.y) + 0.029 * u;
        const py = top + Math.max(h, 0.006) * (1 - u * u);
        q.setXYZ(i * 2, px, py, pz - w);
        q.setXYZ(i * 2 + 1, px, py, pz + w);
      }
      q.needsUpdate = true;
    }
  };
}

function cup(p: Palette) {
  const k = furnishing(1.34);
  k.vessel(0, 0, 0, [[0, 0], [0.038, 0], [0.042, 0.01], [0.048, 0.103], [0.044, 0.104], [0.038, 0.013], [0, 0.01]], enamel, 34);
  for (const d of [0.099, 0.091, 0.033]) k.circlet(0, d, 0, d < 0.06 ? 0.044 : 0.048, 0.0018, cobalt, half, 0, 34);
  for (let j = 0; j < 8; j++) k.shape(0.046 * Math.cos(j * (pi / 4)), 0.062, 0.046 * Math.sin(j * (pi / 4)), 0.009, 0.022, 0.009, cobalt, j, 0, 0);
  const glass = p.mount(k);
  glass.rotation.order = "YXZ";
  const tea = teaSurface(p, glass);
  const spill = furnishing(1.54);
  spill.shape(0, 0, 0, 0.334, 0.0028, 0.213, 0x713d1c, -0.19, 0, 0, 29);
  for (let j = 0; j < 3; j++) {
    spill.shape(0.082 + 0.009 * j, 0.0018, 0.009 - j * 0.027, 0.096 - 0.012 * j, 0.0006, 0.0032, 0xd4a368, -0.19, 0, 0, 9);
  }
  for (let j = 0; j < 12; j++) {
    const r = 0.139 + (j % 5) * 0.019;
    const w = 0.004 + (j % 4) * 0.009;
    spill.shape(0.71 * r * Math.cos(j * 2.47), 0.002, r * Math.sin(j * 2.47), w, 0.005, w, 0x764329);
  }
  const wet = p.mount(spill);
  wet.position.set(-1.047, top + 0.002, 0.702);
  const shade = new T.Group();
  p.root.add(shade);
  pool(shade, 0, top + 0.001, 0, 0.247, 0.24, 0.59);
  return (t: number) => {
    const roll = ease((t - 5.44) / 0.347);
    const slide = ease((t - 5.42) / 0.736);
    const wobble = Math.max(0, t - 5.76);
    const thud = Math.exp(-wobble * 8) * Math.sin(wobble * 33);
    glass.rotation.z = roll * 1.504 - 0.134 * thud;
    glass.position.set(-0.885 - slide * 0.198, top + 0.042 * Math.sin(glass.rotation.z) + 0.012 * Math.abs(thud), 0.67 - 0.029 * slide);
    glass.rotation.y = slide * -0.26;
    shade.position.set(glass.position.x - 0.046 * roll, 0, glass.position.z);
    shade.scale.x = 1 + roll * 0.42;
    tea(t);
    wet.visible = t > 5.668;
    const flow = ease((t - 5.664) / 0.811);
    wet.position.x = -1.094 + 0.047 * flow;
    wet.position.z = 0.658 + 0.035 * flow;
    wet.scale.set(0.2 + flow * 0.8, 1, 0.074 + 0.926 * flow);
  };
}

export function dinner(p: Palette): SetTick {
  woodwork(p);
  const food = dishes(p);
  const control = cup(p);
  return s => {
    food(s.clock, s.year, s.scene === "fight");
    control(s.scene === "fight" ? s.film : 0);
  };
}
