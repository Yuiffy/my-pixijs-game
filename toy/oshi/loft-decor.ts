import type { HomeMaterials } from './home-materials';
import * as T from 'three';
import { basic, blob, box, std } from './materials';
import { at, loop, oval, round } from './joinery';

const pi = Math.PI;
const shell = std('#663b2d');
const walnut = std('#512b21');
const bronze = std('#edb271');
const cream = basic('#fff2c9');
const rice = basic('#ffce76');

function halo(g: T.Object3D, x: number, y: number, z: number, w: number, h: number) {
  const glow = blob(g, '#ffbe64', w, h, 0.38, true);
  glow.rotation.x = 0;
  glow.position.set(x, y, z);
}
function sconces(g: T.Group) {
  for (const side of [-1, 1]) {
    const x = side * 1.98;
    box(g, walnut, x, 2.17, 0.029, 0.18, 0.979, 0.062);
    box(g, bronze, x, 2.17, 0.066, 0.13, 0.73, 0.064);
    box(g, cream, x, 2.17, 0.102, 0.098, 0.602, 0.048);
    halo(g, x, 2.17, 0.136, 1.34, 2.8);
  }
}
function panel(parent: T.Object3D, x: number, z: number, yaw: number, width: number, h: number) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  for (const y of [0.09, h, 3.57]) box(g, y === 3.57 ? shell : walnut, 0, y, 0.015, width, 0.121, 0.091);
  box(g, bronze, 0, h + 0.078, 0.026, width, 0.036, 0.083);
  box(g, rice, 0, 3.476, 0.02, width, 0.032, 0.046);
  for (let a = -width / 2 + 0.1; a < width / 2; a += 0.215) box(g, shell, a, h / 2, 0.023, 0.029, h, 0.028);
  for (const i of [-1, 1]) box(g, walnut, i * (width / 2 - 0.078), 1.88, 0.034, 0.123, 3.76, 0.07);
  return g;
}
// Narrow built-ins only. Leave the floor and the whole west bay available
// to the furniture planner, including its seat and aisle clearances.
function landing(g:T.Object3D, m:HomeMaterials) {
  const wall = at(g, 20.106, 0, 0, pi / 2);
  for (const [center, width] of [[2.685, 8.16], [-5.435, 2.914]]) {
    for (const y of [0.131, 3.684])box(wall, m.oak, center, y, 0.031, width, 0.095, 0.059);
    box(wall, m.lamp, center, 3.606, 0.025, width, 0.022, 0.035);
    for (const d of [-1, 1]) {
      const axis = center + d * (width / 2 - 0.125);
      box(wall, walnut, axis, 1.89, 0.031, 0.145, 3.64, 0.052);
      box(wall, m.metal, axis, 1.89, 0.057, 0.017, 3.64, 0.017);
    }
  }
  for (const [center, count] of [[-5.43, 9], [2.781, 19]]) {
    for (let i = -count; i <= count; i++) {
      box(wall, i % 2 ? m.oak : shell, center + i * 0.137, 1.882, 0.021, 0.069, 3.392, 0.037);
    }
  }
  // A backlit magnolia in turned brass, visible from the top step.
  const seal = at(wall, 2.881, 2.035, 0.045);
  round(seal, m.trim, 0, 0, 0.007, 0.941, 0.026).rotation.x = pi / 2;
  loop(seal, m.metal, 0, 0, 0.023, 0.884).scale.z = 0.243;
  loop(seal, m.lamp, 0, 0, 0.031, 0.759).scale.z = 0.19;
  for (let i = 0; i < 5; i++) {
    const petal = at(seal, 0, 0, 0.052);
    petal.rotation.z = (2 * pi * i) / 5;
    oval(petal, m.metal, 0, 0.364, 0, 0.175, 0.319, 0.022).rotation.z = 0.176;
    oval(petal, m.trim, 0.012, 0.379, 0.019, 0.106, 0.248, 0.019).rotation.z = 0.108;
    oval(petal, m.lamp, 0, 0.283, 0.034, 0.033, 0.148, 0.009);
  }
  oval(seal, m.metal, 0, 0, 0.062, 0.169, 0.169, 0.033);
  oval(seal, m.warm, 0, 0, 0.093, 0.108, 0.108, 0.02);
  for (const zz of [-5.426, 0.212, 5.46]) {
    box(wall, m.metal, zz, 2.13, 0.056, 0.128, 1.32, 0.062);
    box(wall, m.warm, zz, 2.13, 0.083, 0.066, 1.207, 0.049);
    halo(wall, zz, 2.13, 0.102, 1.364, 2.63);
  }
  const south = at(g, 25.5, 0, 6.888, pi);
  for (const j of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const y = 2.431 + 0.185 * Math.sin(i * 0.278);
      const h = 0.135 + (0.5 + 0.5 * Math.cos(i * 1.482)) * 0.29;
      const x = j * (0.103 + 0.167 * i);
      round(south, m.metal, x, y, 0, 0.016, h);
      oval(south, i % 4 === 1 ? m.lamp : m.metal, x, y - h * 0.5, 0.014, 0.034);
    }
  }
}
export function finishes(g: T.Object3D, wings: number[], m: HomeMaterials) {
  const masonry = m.wall;
  const parquet = m.floor;
  const runner = m.trim;
  for (let i = 0; i < 5; i++) {
    const x = (wings[i] + wings[i + 1]) / 2;
    const w = wings[i + 1] - wings[i];
    box(g, runner, x, 0.003, 0, w, 0.008, 1.87);
    for (const j of [-1, 1]) {
      box(g, bronze, x, 0.008, j * 0.811, w, 0.008, 0.032);
      box(g, shell, x, 3.76, 1.84 * j, w, 0.13, 0.17);
      const wash = blob(g, '#ffe3ac', 5, 5, 0.25, true);
      wash.position.set(x, 0.015, j * 3.8);
      const fade = blob(g, '#230f0c', w * 1.5, 1.84, 0.76);
      fade.position.set(x, 0.013, j * 6.82);
    }
    for (let k = 0; k < 3; k++) {
      const a = x + (k - 1) * (w / 3);
      box(g, shell, a, 3.76, 0, 0.14, 0.136, 3.57);
      box(g, bronze, a, 3.657, 0, 0.49, 0.114, 0.49);
      box(g, cream, a, 3.576, 0, 0.39, 0.055, 0.39);
    }
    if (i < 4) {
      for (const side of [-1, 1]) for (const j of [-1, 1]) {
          const p = panel(g, wings[i + 1] + side * 0.105, j * 4.37, (side * pi) / 2, 5.19, 1.086);
          if ((i === 0 && side === -1) || j === (i % 2 ? 1 : -1)) {
            sconces(p);
          } else {
            box(p, m.oak, 0, 1.94, 0.052, 3.13, 0.084, 0.24);
            for (let c = -7; c <= 7; c++) box(p, m.trim, c * 0.22, 2.7, 0.042, 0.04, 1.39, 0.05);
            box(p, m.lamp, 0, 3.412, 0.073, 3.25, 0.035, 0.066);
          }
          const shadow = blob(p, '#200e05', 1.843, 7, 0.64);
          shadow.position.set(0, 0.016, 0.08);
          shadow.rotation.z = pi / 2;
        }
    }
    const south = panel(g, x, 6.82, pi, w - 0.25, 1.404);
    if (i === 0) {
      sconces(south);
      panel(g, x, -6.827, 0, w - 0.28, 0.894);
      landing(g, m);
    }
    if (i === 2) {
      for (let k = 0; k <= 12; k++) box(g, masonry, x - w / 2 + (k * w) / 12, 0, 0, 0.017, 0.008, 13.8);
      for (let k = 0; k < 22; k++) box(g, masonry, x, 0, -6.7 + k * 0.64, w, 0.009, 0.016);
    }
  }
  const key = new T.PointLight('#ffd89e', 9, 10, 1.63);
  key.position.set(28.47, 2.64, 2.9);
  m.tick((a) => {
    key.intensity = 10.5 * a.lamp;
  });
  g.add(key);
  return { parquet, masonry };
}
