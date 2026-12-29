import { recoveryGraphics } from './mobile-profile';
import { slope } from './underground-plan';
import { lampPosts } from './avenues';
import * as T from 'three';
import { random, Solid, solids } from './world';
import { basic, std, texture, gradient, paint } from './materials';

const pi = Math.PI;
type Mat = T.Material;
type Cube = (m: Mat, x: number, y: number, z: number, w: number, h: number, d: number, rot?: number) => void;
type Put = (g: T.BufferGeometry, m: Mat) => void;
type Pool = (x: number, y: number, z: number, w: number, d: number, color: string) => void;
const up = new T.Vector3(0, 1, 0);
export function segment(x: number, y: number, z: number, u: number, v: number, w: number, r: number, end = r) {
  const p = new T.Vector3(x, y, z);
  const q = new T.Vector3(u, v, w);
  const m = p.clone().lerp(q, 0.5);
  // The fine twigs end inside the leaves and the bamboo picks inside
  // the fruit. Their end caps used to cost more than the foliage itself.
  const g = new T.CylinderGeometry(end, r, p.distanceTo(q), r < 0.035 ? 4 : 7, 1, r < 0.075);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, q.sub(p).normalize()));
  return g.translate(m.x, m.y, m.z);
}
export function street(cube: Cube, put: Put, pool: Pool) {
  const seed = random(530076);
  const branch = texture('branch.png');
  const leaves = ['#75af93', '#a0c68b', '#97bfa3'].map(
    (color) => new T.MeshLambertMaterial({ map: branch, color, alphaTest: 0.44, side: T.DoubleSide }),
  );
  const bark = std('#635141');
  const brown = std('#613225');
  const iron = std('#293541');
  const silver = std('#747d87');
  const rubber = std('#20252a');
  const cream = std('#ddd6c3');
  const red = std('#912318');
  const bronze = std('#997544');
  const hot = basic('#ffd098');
  const led = basic('#fffdea');
  const lime = std('#94a647');
  const tomato = std('#bd3420');
  const mustard = std('#e09524');
  const shade = new T.MeshBasicMaterial({
    map: gradient(),
    color: '#00040c',
    transparent: true,
    opacity: 0.87,
    depthWrite: false,
  });
  const shadow = (x: number, z: number, w: number, d: number, y = 0.023) => put(new T.PlaneGeometry(w, d).rotateX(-pi * 0.5).translate(x, y, z), shade);
  // Contact darkening at the base of facades, kiosks, balustrades and pillars.
  for (const s of solids) {
    if (s.y > 0 || s.type === 'stair') continue;
    shadow(s.x, s.z, s.w * 1.7 + 1.9, s.d * 1.7 + 1.9);
    if (s.type === 'block' || s.type === 'westRow') {
      for (const sign of [-1, 1]) {
        for (let i = 0; i <= s.w; i += 5) shadow(s.x + i - s.w / 2, s.z + (sign * s.d) / 2, 9, 3.45);
        for (let i = 0; i <= s.d; i += 5) shadow(s.x + (sign * s.w) / 2, s.z + i - s.d / 2, 3.45, 9);
      }
    }
  }
  function canopy(s: Solid) {
    const { x, z } = s;
    const h = 3.21 + seed() * 0.49;
    put(segment(x, 0.5, z, x - 0.18, h * 0.65, z + 0.04, 0.173, 0.119), bark);
    put(segment(x - 0.18, h * 0.65, z + 0.04, x, h, z, 0.125, 0.1), bark);
    for (let j = 0; j < 8; j++) {
      const t = j * 2.4 + seed() * 0.65;
      const r = 0.86 + seed() * 0.76;
      const u = x + Math.sin(t) * r;
      const v = h + seed() * 1.45;
      const w = z + Math.cos(t) * r;
      put(segment(x - 0.08, h - 0.64, z, u, v, w, 0.072, 0.022), bark);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4 + seed() * 0.56;
        const b = 0.53 + seed() * 0.37;
        const endX = u + Math.sin(a) * b;
        const endY = v + 0.07 + seed() * 0.97;
        const endZ = w + Math.cos(a) * b;
        // In recovery mode keep the silhouette with fewer thin branches.
        // Consume every random roll so this never relocates another tree.
        const sparse = recoveryGraphics && k % 2 === 1;
        if (!sparse) put(segment(u, v, w, endX, endY, endZ, 0.023, 0.009), bark);
        for (let m = 0; m < 2; m++) {
          const l = 1.03 + seed() * 0.86;
          const roll = (seed() - 0.5) * pi;
          const pitch = (seed() - 0.5) * pi;
          if (sparse) continue;
          const g = new T.PlaneGeometry(l, l);
          g.rotateZ(roll);
          g.rotateX(pitch);
          g.rotateY(a + m * 1.57);
          g.translate(endX, endY, endZ);
          put(g, leaves[(j + k + m) % 3]);
        }
      }
    }
    for (let i = 0; i < 23; i++) {
      const g = new T.PlaneGeometry(0.72, 0.68);
      g.rotateZ(seed());
      g.rotateX(-0.5);
      g.rotateY(i * 2.4);
      g.translate(x + (seed() - 0.5) * 1.84, 0.77, z + (seed() - 0.5) * 1.84);
      put(g, leaves[i % 3]);
    }
    for (let i = 0; i < 11; i++) for (const side of [-1, 1]) {
        cube(brown, x - 0.99 + i * 0.198, 0.615, z + side * 1.01, 0.17, 0.105, 0.26);
        cube(brown, x + side * 1.01, 0.615, z - 0.99 + i * 0.198, 0.26, 0.11, 0.17);
      }
    shadow(x + 0.25, z + 0.27, 8.6, 8.2);
  }
  const panel = paint(768, 192, (c, w, h) => {
    c.fillStyle = '#98291d';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f1cf8b';
    c.font = 'bold 48px Microsoft YaHei';
    c.textAlign = 'center';
    c.fillText('时令鲜果   ·   现切现拌', w / 2, 74);
    c.font = '31px Microsoft YaHei';
    c.fillText('青芒\u3000\u3000番石榴\u3000\u3000杨桃\u3000\u3000菠萝', w / 2, 142);
    c.strokeStyle = '#e2bd7b';
    c.lineWidth = 3;
    c.strokeRect(12, 12, w - 24, h - 24);
  });
  const food = basic('#ffecd4', panel);
  function cart(x: number, z: number) {
    for (const side of [-1, 1]) {
      put(new T.PlaneGeometry(2.89, 0.68).rotateY(side < 0 ? pi : 0).translate(x, 0.52, z + side * 0.949), food);
      cube(bronze, x, 0.92, z + side * 0.967, 3.08, 0.064, 0.062);
    }
    for (let i = 0; i < 7; i++) {
      const u = x - 1.24 + i * 0.412;
      cube(silver, u, 1, z, 0.39, 0.075, 1.13);
      for (let k = 0; k < 6; k++) {
        const a = i === 0 ? cream : i < 3 ? lime : i < 5 ? tomato : mustard;
        const w = z + (k - 2.5) * 0.164;
        put(new T.SphereGeometry(0.086, 7, 5).scale(1.22, 0.83, 1).translate(u - 0.074, 1.11, w), a);
        put(new T.SphereGeometry(0.081, 7, 5).translate(u + 0.075, 1.12, w + 0.04), a);
        put(segment(u - 0.068, 1.138, w, u - 0.068, 1.138, w + 0.33, 0.009), brown);
      }
    }
    for (const s of [-1, 1]) {
      const u = x + 1.19 * s;
      put(new T.CylinderGeometry(0.19, 0.091, 0.21, 12).translate(u, 1.93, z), bronze);
      put(new T.SphereGeometry(0.114, 10, 8).translate(u, 1.82, z), hot);
    }
    for (let j = 0; j < 16; j++) cube(j % 2 === 0 ? red : cream, x - 1.57 + j * 0.21, 2.54, z, 0.212, 0.063, 2.18);
    shadow(x, z, 6.2, 4.8);
  }
  function lantern(x: number, y: number, z: number, emit: Put) {
    emit(new T.SphereGeometry(0.296, 14, 11).scale(1, 1.21, 1).translate(x, y, z), basicRed);
    for (let j = 0; j < 10; j++) {
      const r = (j * pi) / 5;
      emit(
        new T.TorusGeometry(0.296, 0.005, 4, 14, pi)
          .rotateZ(pi / 2)
          .scale(1, 1.21, 1)
          .rotateY(r)
          .translate(x, y, z),
        hot,
      );
    }
    for (const s of [-1, 1]) emit(new T.CylinderGeometry(0.124, 0.124, 0.086, 12).translate(x, y + s * 0.331, z), bronze);
    emit(segment(x, y - 0.33, z, x, y - 0.6, z, 0.036, 0.063), mustard);
  }
  const basicRed = basic('#fc3923');
  // Street lamps, road paint and drainage details
  for (const [x, z] of lampPosts) {
    const dir = x > 0 ? -1 : 1;
    put(segment(x, 0.01, z, x, 5.34, z, 0.102, 0.063), iron);
    put(segment(x, 4.7, z, x + dir * 1.25, 5.34, z, 0.055), iron);
    cube(iron, x + dir * 0.88, 5.34, z, 1.86, 0.14, 0.2);
    cube(led, x + dir * 1.62, 5.25, z, 0.81, 0.058, 0.22);
    pool(x + dir * 1.7, 0.031, z, 8, 8, '#ffd590');
    shadow(x, z, 1.68, 1.66);
  }
  for (let i = 0; i < 76; i++) {
    const z = -76 + i * 2;
    for (const offset of [-7.72, 7.72]) {
      const drift = offset > 0 && z >= 40 ? 0.083 : 0;
      const x = offset + drift * (z - 39);
      // The drain and its grating share the pavement cut at each stairwell.
      if ([-0.99, 0, 0.99].some(d => slope(x + drift * d, z + d) !== null)) continue;
      cube(iron, x, 0.009, z, 0.14, 0.016, 1.98, drift);
      if (i % 2 === 0) for (let j = 0; j < 14; j++) {
        const d = -0.5 + j * 0.071;
        cube(silver, x + d * drift, 0.021, z + d, 0.15, 0.014, 0.026, drift);
      }
    }
  }
  for (const [x, z] of [
    [0, -13],
    [4, 17],
    [-3, 37],
    [3, -51],
    [-32, 2],
    [26, -3],
  ]) {
    put(new T.CylinderGeometry(0.49, 0.49, 0.024, 28).translate(x, 0.013, z), rubber);
    for (const k of [0.1, 0.21, 0.35, 0.46]) put(new T.TorusGeometry(k, 0.009, 4, 26).rotateX(pi / 2).translate(x, 0.028, z), silver);
    for (let i = 0; i < 10; i++) cube(silver, x, 0.028, z, 0.904, 0.009, 0.01, i * 0.314);
  }
  return { canopy, cart, lantern };
}
