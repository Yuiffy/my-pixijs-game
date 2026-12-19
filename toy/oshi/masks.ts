import * as T from 'three';
import { basic, box, std } from './materials';
import { shades } from './patrol';
import type { Actor } from './game';

const rubber = std('#293140');
const steel = std('#8997ac');
const gold = std('#b37b39');
const lights = shades.map((s) => basic(s));
const cache = new Map<number, T.Group>();
function tube(g: T.Group, m: T.Material, x: number, y: number, z: number, r: number, h: number) {
  const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function headwear(a: Actor) {
  const n = a.boss ? 6 : a.guard === 3 || a.guard === 4 ? (a.guard === 3 ? 1 : 2) : a.breed;
  if (!n) return null;
  const model = cache.get(n);
  if (model) return model.clone();
  const g = new T.Group();
  const light = lights[n === 6 ? 0 : n];
  if (a.boss) {
    // A broken neon crown for the street patrol.
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      const high = i % 2 ? 0.18 : 0.37;
      const row = new T.Group();
      row.rotation.y = t;
      g.add(row);
      box(row, gold, 0, 3.37, 0.68, 0.379, 0.21, 0.093);
      box(row, gold, 0, 3.45 + high * 0.43, 0.7, 0.15, high, 0.112).rotation.x = 0.38;
      box(row, light, 0, 3.44 + high, 0.76, 0.122, 0.092, 0.11);
      box(row, lights[1], 0, 3.37, 0.743, 0.09, 0.082, 0.056).rotation.z = Math.PI / 4;
    }
  } else if (n === 1) {
    tube(g, rubber, 0, 1.066, 0, 0.27, 0.166);
    tube(g, light, 0, 1.205, 0, 0.133, 0.171);
    tube(g, steel, 0, 1.303, 0, 0.158, 0.035);
    for (const s of [-1, 1]) tube(g, light, s * 0.23, 0.654, -0.4, 0.16, 0.6);
  } else if (n === 2) {
    for (const s of [-1, 1]) {
      box(g, rubber, s * 0.461, 0.87, 0.08, 0.143, 0.22, 0.256);
      box(g, steel, s * 0.471, 1.069, 0.081, 0.029, 0.39, 0.029);
      box(g, light, s * 0.471, 1.27, 0.081, 0.091, 0.105, 0.091);
    }
    box(g, rubber, 0, 0.85, 0.427, 0.46, 0.15, 0.111);
    box(g, light, 0, 0.872, 0.489, 0.4, 0.058, 0.034);
  } else if (n === 3) {
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(new T.IcosahedronGeometry(0.148, 1), light);
      m.position.set((i - 2) * 0.17, 1.18 - Math.abs(i - 2) * 0.05, 0.049);
      g.add(m);
    }
    for (const s of [-1, 1]) box(g, light, s * 0.381, 0.39, 0.22, 0.08, 0.221, 0.235).rotation.z = -s * 0.37;
  } else {
    tube(g, rubber, 0, 0.37, 0.47, 0.367, 0.116).rotation.x = Math.PI * 0.5;
    tube(g, steel, 0, 0.37, 0.53, 0.307, 0.03).rotation.x = Math.PI * 0.5;
    tube(g, light, 0, 0.37, 0.553, 0.115, 0.04).rotation.x = Math.PI * 0.5;
    tube(g, rubber, 0, 1.011, 0, 0.406, 0.13);
    tube(g, steel, 0, 1.128, 0, 0.28, 0.123);
  }
  cache.set(n, g);
  return g.clone();
}
