import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { basic, blob, box, paint, std } from './materials';
import type { HomeMaterials } from './home-materials';
import { random } from './world';

const pi = Math.PI;
const orb = new T.SphereGeometry(1, 18, 12);
const cylinder = new T.CylinderGeometry(1, 1, 1, 24);
const jug = new T.CylinderGeometry(1, 0.73, 1, 24);
const leafGeo = new T.SphereGeometry(1, 9, 6);
const torus = new T.TorusGeometry(1, 0.065, 6, 36);
const leafy = [std('#205748'), std('#75914c'), std('#416c37'), std('#93ad68')];
export const porcelain = std('#fff6df');
export const rim = std('#b88050');
export const bark = std('#603e2a');
export const coal = std('#222f37');
const muted = std('#51413b');
const tea = std('#713512');
export const cherry = std('#c66457');
export const yolk = std('#e8a73b');
const green = std('#526851');
const pages = std('#fbedd1');
const paper = [cherry, coal, porcelain, muted, yolk, green, rim];
export function at(parent: T.Object3D, x: number, y: number, z: number, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
const panels = new Map<string, RoundedBoxGeometry>();
export function panel(w: number, h: number, d: number, r: number) {
  const key = [w, h, d, r].join('/');
  let geometry = panels.get(key);
  if (!geometry) {
    geometry = new RoundedBoxGeometry(w, h, d, 2, r);
    panels.set(key, geometry);
  }
  return geometry;
}
export function tile(
  g: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0.045,
) {
  const o = new T.Mesh(panel(w, h, d, r), mat);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function shape(
  g: T.Object3D,
  geo: T.BufferGeometry,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const o = new T.Mesh(geo, mat);
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function round(
  g: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  flared = false,
) {
  return shape(g, flared ? jug : cylinder, mat, x, y, z, r, h, r);
}
export function oval(g: T.Object3D, mat: T.Material, x: number, y: number, z: number, w: number, h = w, d = w) {
  return shape(g, orb, mat, x, y, z, w, h, d);
}
export function loop(g: T.Object3D, mat: T.Material, x: number, y: number, z: number, w: number, h = w) {
  return shape(g, torus, mat, x, y, z, w, h, w);
}
function leaf(g: T.Object3D, x: number, y: number, z: number, a: number, lean: number, size: number, index: number) {
  const o = shape(g, leafGeo, leafy[index % 4], x, y, z, size * 0.5, size * 0.081, size);
  o.rotation.set(lean, a, Math.sin(a * 2.814) * 0.47, 'YXZ');
}
export function shadow(g: T.Object3D, x: number, y: number, z: number, w: number, d: number, power = 0.57) {
  const o = blob(g, '#261207', w, d, power);
  o.position.set(x, y, z);
  return o;
}
export function books(g: T.Object3D, x: number, y: number, z: number, n: number, size = 1) {
  const row = at(g, x, y, z);
  row.scale.setScalar(size);
  const rnd = random(55 + n * 13);
  for (let i = 0; i < n; i++) {
    const h = 0.19 + rnd() * 0.112;
    const w = 0.033 + rnd() * 0.029;
    const dx = (i - (n - 1) * 0.5) * 0.067;
    const spine = at(row, dx, 0, rnd() * 0.03);
    if (i === n - 1) spine.rotation.z = -0.31;
    const base = paper[(i * 19 + n) % paper.length];
    box(spine, base, 0, h / 2, 0, w, h, 0.173);
    box(spine, pages, 0, h - 0.013, 0, w * 0.73, 0.027, 0.154);
    for (const j of [0.21, 0.77]) box(spine, i % 3 ? porcelain : rim, 0, h * j, 0.087, w * 0.81, 0.011, 0.004);
  }
}
export function pot(g: T.Object3D, x: number, y: number, z: number, size = 1, flower = false) {
  const p = at(g, x, y, z);
  p.scale.setScalar(size);
  round(p, porcelain, 0, 0.106, 0, 0.114, 0.206, true);
  round(p, bark, 0, 0.214, 0, 0.103, 0.018);
  round(p, rim, 0, 0.196, 0, 0.114, 0.017);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.396;
    const w = 0.045 + (0.124 * (i % 5)) / 5;
    const h = 0.272 + 0.171 * (1 - w / 0.16) + 0.027 * Math.sin(i);
    leaf(p, w * Math.sin(a), h, w * Math.cos(a), a, -0.3 - (0.17 - w) * 8, 0.166, i);
    if (flower && i % 3 === 0) {
      const dx = 0.083 * Math.sin(a);
      const dz = 0.083 * Math.cos(a);
      round(p, green, dx, 0.358, dz, 0.004, 0.27);
      for (let k = 0; k < 5; k++) oval(
          p,
          i % 2 ? porcelain : cherry,
          dx + 0.028 * Math.cos(1.257 * k),
          0.493,
          dz + 0.028 * Math.sin(1.257 * k),
          0.027,
          0.023,
          0.027,
        );
      oval(p, yolk, dx, 0.505, dz, 0.018);
    }
  }
  shadow(p, 0, 0.005, 0, 0.64, 0.45, 0.82);
}
export function vines(g: T.Object3D, x: number, y: number, z: number, drop: number) {
  for (let i = 0; i < 5; i++) {
    const dx = x + 0.112 * (i - 2);
    const h = drop * (1 + 0.265 * Math.sin(i * 2.69));
    round(g, leafy[1], dx, y - h * 0.5, z, 0.008, h);
    for (let k = 0; k < h / 0.083; k++) {
      const side = k % 2 ? 1 : -1;
      leaf(g, dx + side * 0.046, y - 0.082 * k, z + 0.024, i * 0.46 + side * 0.65, 0.61, 0.092, k + i);
    }
  }
}
export function mug(g: T.Object3D, x: number, y: number, z: number, mat: T.Material = porcelain, s = 1) {
  const cup = at(g, x, y, z);
  cup.scale.setScalar(s);
  round(cup, mat, 0, 0.067, 0, 0.073, 0.133, true);
  round(cup, tea, 0, 0.134, 0, 0.066, 0.004);
  loop(cup, mat, 0.069, 0.082, 0, 0.047, 0.042).scale.z = 0.17;
  round(cup, mat, 0, 0.006, 0, 0.045, 0.012);
  shadow(cup, 0, 0.004, 0, 0.34, 0.27);
  return cup;
}
export function pleats(
  g: T.Object3D,
  m: HomeMaterials,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  vertical = true,
) {
  box(g, m.trim, x, y, z, w, h, 0.042);
  const n = Math.ceil((vertical ? w : h) / 0.086);
  const step = (vertical ? w : h) / n;
  for (let i = 0; i < n; i++) {
    const b = (i - n / 2 + 0.5) * step;
    box(
      g,
      m.oak,
      x + (vertical ? b : 0),
      y + (vertical ? 0 : b),
      z + 0.031,
      vertical ? step * 0.69 : w,
      vertical ? h : step * 0.69,
      0.039,
    );
  }
}
export function pendant(g: T.Object3D, m: HomeMaterials, x: number, y: number, z: number, r: number, top = 3.786) {
  round(g, coal, x, top - 0.029, z, 0.12, 0.057);
  round(g, coal, x, (top + y) * 0.5, z, 0.012, top - y);
  oval(g, m.warm, x, y, z, r, r * 0.84, r);
  round(g, m.metal, x, y + r * 0.79, z, r * 0.294, 0.075);
  for (const i of [-1, 1]) round(g, m.metal, x, y + r * 0.47 * i, z, r * 0.833, 0.017);
  const o = blob(g, '#ffca79', r * 6.44, r * 6.44, 0.48, true);
  o.position.set(x, y, z + 0.067);
  o.rotation.x = 0;
  m.tick((a) => {
    o.material.opacity = 0.42 * a.lamp;
  });
}
// Merge only non-moving meshes with shared geometries, separately per
// furniture assembly so hidden rooms and locked upgrades still cull.
export function bundle(group: T.Group) {
  const groups = new Map<string, T.Mesh[]>();
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert();
  const local = new T.Matrix4();
  group.traverse((part) => {
    if (
      !(part instanceof T.Mesh) ||
      part instanceof T.InstancedMesh ||
      Array.isArray(part.material) ||
      part.material.transparent ||
      part.userData.mobile
    ) return;
    const key = `${part.geometry.id}/${part.material.id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(part);
  });
  for (const parts of Array.from(groups.values())) {
    if (parts.length < 3) continue;
    const { geometry, material } = parts[0];
    const row = new T.InstancedMesh(geometry, material, parts.length);
    parts.forEach((o, i) => {
      row.setMatrixAt(i, local.multiplyMatrices(inverse, o.matrixWorld));
      o.removeFromParent();
    });
    row.receiveShadow = true;
    row.castShadow = material instanceof T.MeshStandardMaterial;
    group.add(row);
  }
}

export function wallClock(g: T.Object3D, m: HomeMaterials, x: number, y: number, z: number, r = 0.45) {
  const face = paint(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = '#f9e8ce';
    c.fillRect(-256, -256, 512, 512);
    c.fillStyle = '#42382f';
    c.font = '500 41px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((pi * i) / 30);
      c.fillRect(-2, -237, 4, i % 5 ? 9 : 24);
      c.restore();
      if (i % 5 === 0) c.fillText(String(i / 5 || 12), Math.sin((pi * i) / 30) * 176, -Math.cos((pi * i) / 30) * 176);
    }
    c.font = 'italic 24px Georgia';
    c.fillText('Liujiang', 0, 81);
  });
  const centre = at(g, x, y, z);
  round(centre, m.metal, 0, 0, 0, r, 0.099).rotation.x = pi / 2;
  const dial = new T.Mesh(new T.CircleGeometry(0.94 * r, 48), basic('#fff', face));
  dial.position.z = 0.052;
  centre.add(dial);
  const hands = [0.42, 0.71, 0.82].map((a, i) => {
    const hand = at(centre, 0, 0, 0.062 + i * 0.006);
    const part = box(
      hand,
      i === 2 ? cherry : coal,
      0,
      r * (a - 0.12) * 0.5,
      0,
      i === 2 ? 0.006 : 0.021,
      r * (a + 0.12),
      0.006,
    );
    part.userData.mobile = true;
    return hand;
  });
  oval(centre, m.metal, 0, 0, 0.087, 0.028);
  m.tick(() => {
    const date = new Date();
    const minutes = date.getMinutes() + date.getSeconds() / 60;
    hands[0].rotation.z = (-pi * (date.getHours() + minutes / 60)) / 6;
    hands[1].rotation.z = (-pi * minutes) / 30;
    hands[2].rotation.z = (-pi * date.getSeconds()) / 30;
  });
}
// A pair of fine botanical panels, drawn as an ink relief. No false windows.
export function leavesArt(
  g: T.Object3D,
  m: HomeMaterials,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  type = 0,
) {
  const rnd = random(862 + type);
  const art = paint(432, 554, (c, width, height) => {
    c.fillStyle = type % 2 ? '#274742' : '#e4d5b8';
    c.fillRect(0, 0, width, height);
    c.fillStyle = type % 2 ? '#c87447' : '#b14a35';
    c.beginPath();
    c.arc(154 + (type % 2) * 109, 175, 101, 0, pi * 2);
    c.fill();
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.moveTo(-5, 364 + i * 26);
      c.bezierCurveTo(182, 516 + i * 19, 320, 192 + i * 22, 460, 348 + i * 22);
      c.strokeStyle = type % 2 ? '#d4b273' : '#b89e6c';
      c.lineWidth = 2;
      c.stroke();
    }
    c.translate(type % 2 ? 11 : 390, 610);
    c.rotate(type % 2 ? 0.38 : -0.36);
    for (let j = 0; j < 4; j++) {
      c.save();
      c.rotate(j * 0.28 - 0.42);
      const l = 320 + rnd() * 270;
      const col =
        type % 2 ? ['#566f55', '#cda563', '#e9d2a0', '#96a17b'][j] : ['#5b7671', '#2d5548', '#9a885c', '#41524a'][j];
      c.fillStyle = col;
      c.strokeStyle = col;
      c.lineWidth = 3.1;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -l);
      c.stroke();
      for (let k = 0; k < 8; k++) {
        c.save();
        c.translate(0, -l * (0.38 + k * 0.082));
        c.rotate((k % 2 === 0 ? 1 : -1) * (0.64 + rnd() * 0.52));
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-21, -31, -9, -55, 0, -95);
        c.bezierCurveTo(5, -51, 22, -43, 0, 0);
        c.fill();
        c.restore();
      }
      c.restore();
    }
  });
  box(g, bark, x, y, z, w, h, 0.07);
  box(g, m.metal, x, y, z + 0.034, w - 0.045, h - 0.045, 0.019);
  box(g, porcelain, x, y, z + 0.043, w - 0.083, h - 0.083, 0.016);
  const pictured = new T.Mesh(
    new T.PlaneGeometry(w - 0.164, h - 0.164),
    new T.MeshStandardMaterial({ map: art, roughness: 1 }),
  );
  pictured.position.set(x, y, z + 0.053);
  g.add(pictured);
}
