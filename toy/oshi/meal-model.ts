import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { Sculpture, type Part, type V } from './fan-mesh';
import { inBowl, noodles } from './provisions';

// Held props share immutable vertex-coloured geometry, including separate
// servings for the chopsticks. No individual draw calls for grains of rice.
const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, emissive: 0x17100b });
const things = new Map<number, T.BufferGeometry>();
const white = 0xfff8e4;
const amber = 0xf88d1e;
const red = 0xe83639;
const green = 0x73b947;
const steel = 0xb2c4c9;
const pi = Math.PI;
const flat: V = [pi / 2, 0, 0];
const none: V = [0, 0, 0];
function tile(p: Part, tint: number, at: V, size: V, r = 0.004, angle: V = none) {
  p.add(new RoundedBoxGeometry(...size, 1, r), tint, at, angle);
}
function streetDish(p:Part, id:number) {
 if (id === 41 || id === 47) {
    const crust = id === 47;
    const skin = crust ? 0xdf8627 : 0xe7be74;
    p.oval(skin, none, [0.087, 0.056, 0.084]);
    if (crust) {
     for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
       const d = Math.hypot(i, j);
       if (d > 2.4) continue;
       tile(p, (i * j) % 2 ? 0xffbf52 : 0xf6aa40, [i * 0.03, 0.059 - 0.0056 * d * d, j * 0.029], [0.029, 0.011, 0.028], 0.004, [j * 0.204, 0, -i * 0.211]);
     }
    } else {
     for (let i = 0; i < 47; i++) {
       const r = 0.079 * Math.sqrt(i / 47);
       p.oval(i % 3 ? 0xffdf90 : 0xb98046, [r * Math.sin(i * 2.4), 0.056 * Math.sqrt(1 - (r / 0.085) ** 2), r * Math.cos(i * 2.4)], [0.004, 0.002, 0.004], none, 5);
     }
    }
    return;
 }
 const fill = id === 42 ? 0xe3b275 : id === 45 ? 0x442c27 : 0xd7994f;
 p.spool(white, [0, 0.054, 0], [0.149, 0.088, 0.092], none, 24);
 p.spool(white, [0, 0.011, 0], [0.085, 0.081, 0.02]);
 p.torus(0x155675, [0, 0.101, 0], 0.145, 0.007, flat);
 p.torus(0x155675, [0, 0.084, 0], 0.14, 0.003, flat);
 p.oval(fill, [0, 0.098, 0], [0.14, 0.012, 0.14]);
 if (noodles(id)) {
   for (let i = 0; i < 8; i++) {
     const z = (i - 4) * 0.013;
     p.line(0xfde599, [[-0.095, 0.105, z], [-0.061, 0.126, z + 0.023], [-0.011, 0.114, z], [0.087, 0.107, z + 0.015]], 0.005);
   }
   for (let i = 0; i < 4; i++) {
     const x = -0.072 + i * 0.04;
     if (id === 46)p.oval(0xffe5ab, [x, 0.113, 0.064], [0.023, 0.022, 0.027], [i, 0, 0], 7);
     else {
       tile(p, 0xb3482a, [x, 0.114, 0.067], [0.036, 0.012, 0.052], 0.006, [0, -0.26, 0.23]);
       tile(p, 0xf19c74, [x, 0.12, 0.067], [0.03, 0.008, 0.042], 0.004, [0, -0.26, 0.23]);
     }
   }
 } else if (id === 42 || id === 44) {
   for (let j = 0; j < 8; j++) {
     const at:V = [Math.sin(2.4 * j) * 0.087, 0.105, Math.cos(2.4 * j) * 0.085];
     if (id === 44)p.oval(white, at, [0.031, 0.031, 0.031]);
     else tile(p, white, at, [0.045, 0.016, 0.048], 0.007, [0, j, 0.14]);
   }
 }
 for (let j = 0; j < 16; j++)p.oval(
noodles(id) || id === 44 ? green : id === 42 ? 0xae5730 : 0xf5dda8,
  [0.055 * Math.sin(j * 3.62), 0.12, 0.042 * Math.cos(j * 1.2)],
[0.006, 0.004, 0.008],
[0, j, 0],
5
);
}
function soup(p: Part, id: number) {
  const rice = id === 7;
  const fill = id === 2 ? 0xffdf92 : rice ? 0xf0aa47 : 0xb42b0b;
  const pot = id === 2 ? 0xfde5c2 : rice ? 0xf7f3e0 : 0xc22b17;
  p.spool(pot, [0, 0.054, 0], [0.149, 0.088, 0.092], none, 24);
  p.spool(white, [0, 0.011, 0], [0.085, 0.081, 0.02]);
  p.torus(white, [0, 0.101, 0], 0.145, 0.008, flat);
  p.torus(rice ? 0x469ca2 : 0xf2bc45, [0, 0.084, 0], 0.14, 0.003, flat);
  p.oval(fill, [0, 0.098, 0], [0.14, rice ? 0.049 : 0.011, 0.14]);
  if (rice) {
    for (let i = 0; i < 84; i++) {
      const r = 0.135 * Math.sqrt(i / 85);
      const t = 2.4 * i;
      const y = 0.103 + 0.047 * Math.sqrt(1 - (r * r) / 0.0196);
      p.oval([green, 0xfa7411, 0xffdf70, 0xffb347, 0xffdf9d, 0xffd363][i % 6], [Math.cos(t) * r, y, Math.sin(t) * r], [0.011, 0.0075, 0.007], [t, t, 0], 6);
    }
  } else if (id === 2) {
    for (let i = 0; i < 7; i++) {
      const x = 0.081 * Math.sin(i * 2.69);
      const z = 0.092 * Math.cos(i * 2.69);
      if (i % 3) tile(p, i % 2 ? white : 0xf9bb72, [x, 0.111, z], [0.038, 0.036, 0.05], 0.01, [0.19, i, 0.27]);
      else p.oval(0xbc3826, [x, 0.107, z], [0.017, 0.021, 0.016]);
    }
    p.line(white, [[0.012, 0.104, -0.051], [0.034, 0.132, -0.016], [0.04, 0.11, 0.062]], 0.011);
    for (const j of [-1, 1]) p.torus(pot, [0.145 * j, 0.081, 0], 0.036, 0.007, flat);
  } else {
    for (let j = 0; j < 5; j++) {
      const z = j * 0.009;
      p.line(0xffe9c2, [[-0.098, 0.105, z], [-0.042, 0.131, z - 0.026], [-0.016, 0.121, z - 0.023], [0.047, 0.119, z]], 0.0056);
      p.oval(green, [0.07, 0.119, -0.076 + z], [0.047, 0.014, 0.023], [0, j, 0.56]);
      tile(p, 0xed932d, [-0.041, 0.112, 0.062 + z], [0.051, 0.021, 0.012], 0.005, [0, j * 0.61, j * 0.19]);
    }
    p.oval(white, [0.067, 0.115, 0.038], [0.045, 0.026, 0.063]);
    p.oval(0xff9a16, [0.067, 0.132, 0.038], [0.029, 0.014, 0.033]);
    p.spool(0xe63b27, [0, 0.053, 0], [0.118, 0.106, 0.021]);
  }
}
function cola(p: Part, fruit: boolean) {
  p.spool(fruit ? [0xd65516, 0xffb338] : [0xb6122f, 0xfc3e32], none, [0.081, 0.059, 0.208], none, 24);
  p.spool(white, [0, 0.108, 0], [0.081, 0.086, 0.018], none, 24);
  p.torus(white, [0, -0.1, 0], 0.058, 0.003, flat);
  p.spool(fruit ? 0x354254 : 0xff5c5f, [0, 0.17, 0], [0.008, 0.008, 0.112]);
  if (!fruit) {
    for (const side of [-1, 1]) for (const s of [-1, 1]) {
      p.line(0xffdb36, [[s * 0.037, -0.016, side * 0.059], [s * 0.032, 0.038, side * 0.067],
        [s * 0.0185, 0.055, side * 0.071], [s * 0.006, 0.038, side * 0.074], [0, -0.005, side * 0.071]], 0.005);
    }
  } else {
    for (let j = 0; j < 7; j++) {
      const a = j * 2.405;
      const citrus = atRing(j, 0.064);
      const d: V = [pi / 2, a, 0];
      p.spool(j % 2 ? green : amber, citrus, [0.034, 0.034, 0.014], d);
      p.torus(white, citrus, 0.028, 0.0033, d);
    }
    for (let j = 0; j < 5; j++) tile(p, j % 2 ? 0xf6fbcc : 0xffbb60, [0.047 * Math.sin(j * 3), 0.079, 0.049 * Math.cos(j * 3)], [0.042, 0.041, 0.043], 0.008, [0.53, 0.29, j]);
  }
  function atRing(j: number, r: number): V {
    const a = j * 2.405;
    return [r * Math.sin(a), (j - 3) * 0.018, r * Math.cos(a)];
  }
}

function handheld(p: Part, id: number) {
  if (id === 0) {
    p.spool([0x08738a, 0x33e2bd], none, [0.058, 0.052, 0.136], none, 18);
    p.spool(white, [0, 0.078, 0], [0.028, 0.058, 0.033]);
    p.spool(0x52aeaa, [0, 0.104, 0], [0.027, 0.026, 0.03]);
    p.torus(white, [0, 0.119, 0], 0.026, 0.004, flat);
    for (const j of [-1, 1]) {
      tile(p, white, [0, 0, 0.054 * j], [0.061, 0.021, 0.009]);
      tile(p, white, [0, 0, 0.055 * j], [0.022, 0.061, 0.01]);
    }
  } else if (id === 1) {
    p.spool([0x9d461a, 0xffc250], none, [0.089, 0.063, 0.059], none, 28);
    p.oval(0xffca38, [0, 0.027, 0], [0.077, 0.014, 0.077]);
    for (let i = 0; i < 22; i++) {
      const a = (Math.PI * i) / 11;
      const x = Math.sin(a);
      const z = Math.cos(a);
      p.oval(i % 3 ? 0xed8a23 : 0xf5aa37, [x * 0.084, 0.028, z * 0.084], [0.017, 0.009, 0.011], [0, a, 0]);
      if (i % 3 === 0) p.oval(i % 2 ? 0x85350e : 0xaa4f14, [x * 0.046, 0.038, z * 0.046], [0.014, 0.002, 0.007], [0, a, 0]);
    }
    p.spool(steel, [0, -0.024, 0], [0.075, 0.068, 0.022], none, 24);
  } else if (id === 5) {
    p.spool(white, [0, -0.052, 0], [0.016, 0.011, 0.135]);
    p.oval(white, [0, -0.117, 0], [0.023, 0.016, 0.021]);
    p.oval([0xb3360b, 0xe48414], [0, 0.028, 0], [0.054, 0.097, 0.058], [0.12, 0, 0.24]);
    for (let i = 0; i < 60; i++) {
      const t = i * 2.4;
      const f = (i - 30) / 32;
      const r = Math.sqrt(1 - f * f) * 0.052;
      p.oval(
        [0xc65a1d, 0xf69820, 0xffbc41, 0xc84f08][i % 4],
        [Math.cos(t) * r - 0.02 * f, f * 0.091 + 0.029, Math.sin(t) * r + 0.012 * f],
        [0.009, 0.017, 0.013],
        [t, 0.3, t * 3],
        6,
      );
    }
  } else {
    tile(p, 0xd5a55c, [0, -0.078, 0], [0.028, 0.135, 0.009]);
    tile(p, 0x88efc8, [0, 0.043, 0], [0.112, 0.177, 0.064], 0.03);
    tile(p, 0x613227, [0, 0.063, 0], [0.117, 0.15, 0.069], 0.03);
    for (let j = 0; j < 23; j++) p.oval(j % 2 ? 0x864327 : 0xecbb7f, [0.045 * Math.sin(j), 0.119 - 0.005 * j, 0.034 * (j % 2 ? 1 : -1)], [0.004, 0.008, 0.004], [0, 0, j], 6);
  }
}
// Utensils pivot at the food end. The right hand is farther along -X.
function utensil(p: Part, id: number) {
  if (noodles(id)) {
    for (const s of [-1, 1]) p.line(0x812c19, [[0, 0, 0.008 * s], [-0.162, 0.081, 0.017 * s], [-0.262, 0.132, 0.023 * s]], 0.005);
    for (const s of [-1, 1]) p.line(amber, [[-0.229, 0.115, s * 0.021], [-0.248, 0.125, s * 0.022]], 0.006);
  } else {
    p.oval(steel, none, [0.047, 0.012, 0.029]);
    p.line(steel, [[-0.032, 0, 0], [-0.086, 0.014, 0], [-0.239, 0.081, 0]], 0.01);
  }
}
function bite(p: Part, id: number) {
  if (noodles(id)) {
    for (let j = -1; j < 2; j++) {
      const x = j * 0.009;
      p.line(0xffe89d, [[x - 0.006, -0.17 + 0.039 * j, -0.017], [x - 0.011, -0.079, -0.016],
        [x, 0.006, -0.012], [x, 0.008, 0.015], [x, -0.064, 0.021], [x + 0.018, -0.157 - 0.019 * j, 0.037]], 0.004);
    }
  } else {
    p.oval(id === 45 ? 0x442c27 : id === 44 || id === 42 ? white : id === 2 ? 0xffe0a9 : 0xfab33c, [0, 0.016, 0], [0.033, 0.017, 0.024]);
    p.oval(green, [-0.012, 0.031, 0], [0.008, 0.005, 0.014]);
  }
}
function takeaway(p: Part) {
  const kraft = 0xd79b61;
  tile(p, kraft, [0, 0.129, 0], [0.279, 0.258, 0.159]);
  tile(p, 0xe7be8a, [0, 0.265, 0], [0.29, 0.043, 0.169]);
  for (const s of [-1, 1]) {
    const z = 0.057 * s;
    p.line(0x966241, [[-0.069, 0.278, z], [-0.057, 0.352, z], [0.057, 0.352, z], [0.069, 0.278, z]], 0.005);
    tile(p, red, [-0.052, 0.147, 0.08 * s], [0.121, 0.115, 0.005]);
    for (const j of [-1, 1]) p.line(0xffd646, [[-0.052 + 0.04 * j, 0.112, 0.085 * s], [-0.052 + 0.023 * j, 0.181, 0.085 * s], [-0.052, 0.13, 0.085 * s]], 0.006);
    tile(p, white, [0.058, 0.188, s * 0.089], [0.075, 0.156, 0.003]);
    for (let j = 0; j < 6; j++) tile(p, 0x705a4e, [0.058, 0.23 - j * 0.017, s * 0.092], [j % 2 ? 0.037 : 0.059, 0.004, 0.002]);
  }
}
function make(key: number, build: (p: Part) => void) {
  if (!things.has(key)) {
    const s = new Sculpture();
    build(s.joint('meal', none));
    const g = s.bake().geometry;
    g.deleteAttribute('skinIndex');
    g.deleteAttribute('skinWeight');
    things.set(key, g);
  }
  return new T.Mesh(things.get(key)!, material);
}
export const edible = (id: number) => make(id, (p) => {
  if (id >= 41 && id <= 47)streetDish(p, id);
  else if (inBowl(id)) soup(p, id);
  else if (id === 4 || id === 6) cola(p, id === 4);
  else handheld(p, id);
});
export function serving(id: number, home: boolean) {
  const group = new T.Group();
  group.name = `serving-${id}`;
  const dish = edible(id);
  const tool = inBowl(id) ? make(10 + id, (p) => utensil(p, id)) : id === 0 ? make(10, (p) => p.spool(white, none, [0.033, 0.033, 0.037])) : undefined;
  const mouthful = inBowl(id) ? make(20 + id, (p) => bite(p, id)) : undefined;
  const bag = home && (id === 5 || id === 6) ? make(30, takeaway) : undefined;
  group.add(dish);
  if (tool) group.add(tool);
  if (mouthful) group.add(mouthful);
  if (bag) group.add(bag);
  return { id, home, group, dish, tool, mouthful, bag };
}
