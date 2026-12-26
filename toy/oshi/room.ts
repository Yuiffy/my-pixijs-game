import { bundle, panel as softBox } from './joinery';
import { cookingSteam } from './loft-details';
import { furnishBelow } from './apartment-details';
import { HomeMaterials } from './home-materials';
import { homeRiver } from './home-river';
import { carport } from './carport';
import * as T from 'three';
import { basic, blob, box, paint, sign, std, texture } from './materials';
import { random } from './world';
import { jobs } from './industry';
import type { RecHall } from './rec-hall';
import { rise, stairZ } from './loft';
import { upperFloor } from './loft-room';
import type { Save } from './game';

const pi = Math.PI;
const leafGeometry = new T.SphereGeometry(1, 9, 8);
const foliage = std('#47633b');
const amberSky = new T.Color('#ffb388');
const rods = new Map<string, T.CylinderGeometry>();
const wood = std('#c28456');
const steel = std('#45535a');
const black = std('#22272b');
const cream = std('#ede4d1');
const green = std('#40715d');
const mint = basic('#78ffe0');
const warm = basic('#ffe9b8');
const orange = basic('#ff7945');
function surface(file: string, x: number, y: number, color: string) {
  const name = `${file}.jpg`;
  const tex = (kind: string) => {
    const t = texture(name.replace('diff', kind), kind === 'diff');
    t.repeat.set(x, y);
    return t;
  };
  return new T.MeshStandardMaterial({
    map: tex('diff'),
    normalMap: tex('nor_gl'),
    roughnessMap: tex('rough'),
    color,
  });
}
const lumber = surface('wood_table_001_diff_1k', 1, 1, '#f0cdab');
function cushion(
  group: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0.06,
) {
  const m = new T.Mesh(softBox(w, h, d, r), mat);
  m.position.set(x, y, z);
  group.add(m);
  return m;
}
function cylinder(group: T.Object3D, mat: T.Material, x: number, y: number, z: number, r: number, h: number, top = r) {
  const key = [top, r, h].join('/');
  if (!rods.has(key))rods.set(key, new T.CylinderGeometry(top, r, h, 24));
  const m = new T.Mesh(rods.get(key)!, mat);
  m.position.set(x, y, z);
  group.add(m);
  return m;
}
function panel(group: T.Object3D, mat: T.Material, x: number, y: number, z: number, w: number, h: number, yaw = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  group.add(m);
  return m;
}
function label(
  g: T.Object3D,
  t: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg = '#162830',
  col = '#ffe1ae',
  angle = 0,
) {
  return panel(g, basic('#fff', sign(t, col, bg, 512, Math.round((512 * h) / w))), x, y, z, w, h, angle);
}
function lamp(g: T.Object3D, x: number, y: number, z: number, color: string, power: number, reach: number) {
  const a = new T.PointLight(color, power, reach, 1.65);
  a.position.set(x, y, z);
  g.add(a);
  return a;
}
function shade(g: T.Object3D, x: number, z: number, w: number, d: number) {
  blob(g, '#160d0b', w, d, 0.85).position.set(x, 0.012, z);
}
function plant(g: T.Object3D, x: number, z: number, s = 1) {
  const p = new T.Group();
  p.position.set(x, 0, z);
  p.scale.setScalar(s);
  g.add(p);
  cylinder(p, cream, 0, 0.23, 0, 0.17, 0.46, 0.235);
  cylinder(p, black, 0, 0.46, 0, 0.219, 0.022);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4;
    const h = 0.37 + (i % 6) * 0.11;
    const stem = cylinder(p, green, Math.sin(a) * 0.088, 0.44 + h * 0.5, Math.cos(a) * 0.088, 0.012, h, 0.006);
    stem.rotation.set(Math.cos(a) * 0.24, 0, -Math.sin(a) * 0.24);
    const leaf = new T.Mesh(leafGeometry, i % 2 ? green : foliage);
    leaf.position.set(Math.sin(a) * 0.24, 0.4 + h, Math.cos(a) * 0.24);
    leaf.scale.set(0.115, 0.026, 0.25);
    leaf.rotation.set(i * 0.3 - 0.8, a, 0.1, 'YXZ');
    p.add(leaf);
  }
  shade(g, x, z, 1.7, 1.4);
}
function rug(g: T.Object3D, x: number, z: number, w: number, d: number, m:HomeMaterials) {
  const fleece = paint(512, 512, (c) => {
    const rnd = random(313);
    c.fillStyle = '#dfd9ca';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 25000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#eeeeee16' : '#17131142';
      c.fillRect(rnd() * 512, rnd() * 512, 5, 1.4);
    }
    c.strokeStyle = '#fffaf2';
    c.lineWidth = 3;
    for (const l of [10, 17, 44]) c.strokeRect(l, l, 512 - l * 2, 512 - l * 2);
    c.lineWidth = 1;
    for (let i = 0; i < 18; i++) for (let j = 0; j < 6; j++) {
        c.save();
        c.translate(i * 25 + 45, j * 76 + 67);
        c.rotate(0.785);
        c.strokeRect(-6, -6, 12, 12);
        c.restore();
      }
  });
  const mat = new T.MeshStandardMaterial({ map: fleece, roughness: 1 });
  const carpet = panel(g, mat, x, 0.008, z, w, d);
  carpet.rotation.x = -pi / 2;
  m.tick(() => { mat.color.copy(m.trim.color); });
}
function windows(g: T.Object3D, cx: number, w: number, m:HomeMaterials) {
  box(g, wood, cx, 0.37, -5.51, w, 0.74, 0.23);
  box(g, lumber, cx, 0.752, -5.51, w, 0.071, 0.205);
  box(g, black, cx, 3.59, -5.51, w, 0.38, 0.22);
  for (let i = 0; i <= 6; i++) box(g, black, cx + w * (i / 6 - 0.5), 2, -5.48, 0.059, 2.77, 0.093);
  for (const y of [0.83, 2.91, 3.38]) box(g, steel, cx, y, -5.49, w, 0.052, 0.11);
  m.window(g, cx, -5.31, w - 0.08, 3.51);
}
function kitchen(g: T.Object3D) {
  box(g, wood, -3.13, 0.49, 4.98, 3.85, 0.98, 0.82);
  box(g, cream, -3.13, 0.99, 4.95, 3.99, 0.082, 0.94);
  for (let i = 0; i < 6; i++) {
    const x = -4.745 + i * 0.64;
    for (const y of [0.48, 2.36]) {
      box(g, lumber, x, y, 4.568, 0.616, 0.77, 0.057);
      box(g, steel, x, y + 0.24, 4.49, 0.236, 0.023, 0.046);
    }
  }
  box(g, wood, -3.13, 2.36, 4.98, 3.85, 0.85, 0.82);
  box(g, warm, -3.13, 1.907, 4.65, 3.77, 0.02, 0.07);
  lamp(g, -3.3, 1.57, 4.16, '#ffc581', 2, 4);
  box(g, steel, -3.75, 1.046, 4.96, 1.16, 0.027, 0.61);
  box(g, black, -3.75, 1.07, 4.96, 1.02, 0.021, 0.51);
  cylinder(g, steel, -3.78, 1.28, 5.21, 0.03, 0.49);
  box(g, steel, -3.78, 1.52, 5.08, 0.06, 0.066, 0.32);

  cushion(g, cream, 4.59, 1, 4.91, 1.09, 2, 0.94);
  box(g, black, 4.59, 1.33, 4.428, 1.05, 0.032, 0.038);
  for (let i = 0; i < 3; i++) box(g, i === 1 ? orange : mint, 4.5 + i * 0.13, 1.655 - i * 0.08, 4.436, 0.113, 0.13, 0.018).rotation.z = 0.22 * i;
}
function bed(g: T.Object3D, m:HomeMaterials) {
  const blanket = m.fabric;
  const pillow = std('#e3d9c8');
  shade(g, 3.9, 3.4, 4, 4);
  box(g, lumber, 3.64, 0.2, 2.58, 3, 0.36, 2.16);
  cushion(g, pillow, 3.64, 0.46, 2.58, 3.05, 0.27, 2.18, 0.11);
  cushion(g, blanket, 3.13, 0.632, 2.58, 2.09, 0.21, 2.23, 0.1);
  cushion(g, m.trim, 3.94, 0.71, 2.58, 0.42, 0.19, 2.26);
  for (const z of [2.09, 3.11]) cushion(g, pillow, 4.68, 0.723, z, 0.62, 0.24, 0.91, 0.118).rotation.z = 0.1;
  box(g, lumber, 5.22, 0.56, 2.58, 0.21, 1.09, 2.2);
}
function command(g: T.Object3D) {
  box(g, lumber, 3.49, 0.81, -4.49, 3.22, 0.09, 1.2);
  for (const x of [2.03, 4.97]) box(g, steel, x, 0.4, -4.49, 0.094, 0.8, 1.07);
  box(g, black, 3.49, 1.14, -4.72, 0.15, 0.7, 0.13);
  box(g, black, 3.49, 1.46, -4.69, 1.58, 0.86, 0.096);
  const screen = paint(768, 400, (c, w, h) => {
    c.fillStyle = '#10212c';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#28525b';
    for (let i = 0; i < 32; i++) {
      c.strokeRect(i * 32, 0, 32, h);
      c.strokeRect(0, i * 32, w, 32);
    }
    c.fillStyle = '#9afbf3';
    c.font = 'bold 32px Microsoft YaHei';
    c.fillText('五星街   /   行动终端', 35, 60);
    c.fillStyle = '#e9b954';
    c.fillRect(35, 84, 330, 5);
    c.fillRect(35, 320, 232, 41);
    c.fillStyle = '#101d24';
    c.font = 'bold 25px Microsoft YaHei';
    c.fillText('▷   准 备 出 击', 57, 350);
    for (let i = 0; i < 17; i++) {
      c.fillStyle = i % 3 === 0 ? '#85ebe7' : '#44737b';
      c.fillRect(425 + i * 18, 286, 9, -(34 + Math.sin(i) * 22) * 3);
    }
    c.fillStyle = 'white';
    c.font = 'bold 61px Consolas';
    c.fillText('02:00', 35, 220);
  });
  panel(g, basic('#fff', screen), 3.49, 1.46, -4.633, 1.49, 0.78);
  box(g, black, 3.45, 0.879, -4.16, 1.07, 0.048, 0.34);
  for (let x = 0; x < 14; x++) for (let z = 0; z < 4; z++) box(g, z === 3 ? mint : steel, 2.97 + x * 0.074, 0.906, -4.27 + z * 0.07, 0.065, 0.017, 0.057);
  cushion(g, black, 4.24, 0.9, -4.17, 0.13, 0.085, 0.22);
  for (const x of [2.39, 4.55]) {
    box(g, black, x, 1.12, -4.68, 0.29, 0.52, 0.3);
    for (const y of [1, 1.25]) cylinder(g, steel, x, y, -4.511, 0.09, 0.05).rotation.x = pi / 2;
  }
  lamp(g, 3.4, 1.39, -4.06, '#68c8fd', 2.85, 4);
  shade(g, 3.52, -4.3, 5, 2.5);
}
function miner(g: T.Object3D, x: number, z: number) {
  const drum = new T.Group();
  drum.position.set(x, 1.1, z);
  g.add(drum);
  box(g, black, x, 0.25, z, 2.76, 0.5, 1.34);
  for (let i = 0; i < 12; i++) box(g, steel, x - 1.16 + i * 0.21, 0.28, z + 0.691, 0.045, 0.29, 0.026);
  for (const side of [-1, 1]) {
    box(g, steel, x + side * 1.22, 1.23, z, 0.28, 1.94, 1.33);
    box(g, mint, x + side * 1.22, 1.24, z + 0.673, 0.04, 1.44, 0.034);
  }
  box(g, black, x, 2.14, z, 2.84, 0.24, 1.4);
  label(g, '01   /   自 动 矿 机', x, 2.12, z + 0.72, 1.69, 0.26);
  cylinder(drum, steel, 0, 0, 0, 0.43, 2.1).rotation.z = pi / 2;
  for (let i = 0; i < 10; i++) {
    const theta = (i * pi) / 5;
    for (const side of [-1, 1]) box(
        drum,
        i % 3 ? black : orange,
        side * 0.53,
        0.44 * Math.sin(theta),
        0.44 * Math.cos(theta),
        1,
        0.098,
        0.12,
      ).rotation.x = -theta;
  }
  for (let i = 0; i < 17; i++) box(g, black, x - 0.83 + i * 0.098, 1.86, z + 0.61, 0.058, 0.24, 0.13);
  box(g, warm, x, 1.74, z + 0.61, 1.84, 0.037, 0.11);
  lamp(g, x, 1.32, z + 1.08, '#ffaa54', 2.3, 3.4);
  shade(g, x, z, 4.9, 3.26);
  return drum;
}
function forge(g: T.Object3D) {
  const x = -11.75;
  const z = -4.52;
  cylinder(g, steel, x, 0.31, z, 1.08, 0.62);
  cylinder(g, black, x, 1.37, z, 0.92, 1.75);
  for (let i = 0; i < 6; i++) cylinder(g, i % 2 ? steel : orange, x, 0.63 + 0.25 * i, z, 0.94, 0.082);
  cylinder(g, steel, x, 2.42, z, 1.05, 0.54, 0.51);
  cylinder(g, black, x, 3.21, z, 0.45, 1.23);
  label(g, '03   /   熔 炉', x, 1.61, z + 1, 1.38, 0.34);
  lamp(g, x, 1.6, z + 1.44, '#ff6633', 5, 4);
  const belt = new T.Group();
  g.add(belt);
  box(g, black, -8.64, 0.42, -4.32, 4.22, 0.5, 1.02);
  for (let i = 0; i < 22; i++) cylinder(g, steel, -10.59 + i * 0.19, 0.7, -4.32, 0.089, 0.89).rotation.x = pi / 2;
  for (let i = 0; i < 9; i++) {
    const ore = new T.Mesh(new T.DodecahedronGeometry(0.21), i % 3 ? steel : orange);
    ore.position.set(-6.9 - i * 0.43, 0.96, -4.32);
    belt.add(ore);
  }
  for (const corner of [-1, 1]) box(g, orange, -8.64, 0.56, -4.32 + corner * 0.52, 4.22, 0.052, 0.072);
  box(g, lumber, -11.44, 0.49, 4.69, 4.3, 0.98, 1.16);
  box(g, steel, -11.44, 1.04, 4.69, 4.45, 0.13, 1.22);
  box(g, black, -11.44, 1.96, 5.31, 4.27, 1.84, 0.11);
  for (let i = 0; i < 9; i++) {
    const a = -13.25 + i * 0.45;
    box(g, i % 2 ? orange : mint, a, 2.03, 5.17, 0.12, 0.54, 0.06);
    box(g, steel, a, 2.42, 5.17, 0.211, 0.32, 0.068);
  }
  label(g, '04   /   装备工坊', -11.44, 1.35, 5.14, 2.25, 0.32, '#102932', '#f7d389', pi);
  return belt;
}

function lounge(g: T.Object3D, m:HomeMaterials) {
  rug(g, 10.69, 0.36, 6.27, 5.37, m);
  for (let i = 0; i < 3; i++) {
    const x = 12.7;
    const z = -1.24 + i * 1.16;
    cushion(g, m.trim, x, 0.42, z, 1.11, 0.41, 1.15, 0.15);
    cushion(g, m.fabric, x + 0.46, 0.89, z, 0.36, 0.78, 1.15, 0.14).rotation.z = -0.16;

  }
  for (let i = 0; i < 2; i++) {
    const x = 8.12 + i * 4.33;
    box(g, wood, x, 0.51, -4.69, 3, 1, 1.1);
    box(g, black, x, 1.4, -4.81, 2.04, 0.82, 0.095);
    label(g, i ? '零件分拣' : '街区侦察', x, 1.4, -4.75, 1.9, 0.7, '#13342f', '#65f3d4');
    for (let j = 0; j < 5; j++) box(g, j === 0 ? orange : steel, x - 0.89 + j * 0.4, 1.03, -4.23, 0.32, 0.081, 0.13);
  }
  for (let i = 0; i < 6; i++) box(g, steel, 13.88, 1.61, 3.35 + i * 0.3, 0.12, 3.21, 0.034);
  box(g, black, 9.89, 1.03, 4.55, 5.7, 2.06, 1.28);
  for (let i = 0; i < 6; i++) {
    const x = 7.65 + 0.91 * i;
    box(g, steel, x, 1.05, 3.91, 0.86, 1.96, 0.065);
    for (let j = 0; j < 5; j++) box(g, black, x, 1.61 + 0.058 * j, 3.87, 0.52, 0.023, 0.018);
    box(g, mint, x + 0.27, 1.08, 3.85, 0.051, 0.13, 0.019);
  }
  plant(g, 13.54, -3.09);
}
export function apartment(scene: T.Scene, games: RecHall) {
  scene.background = new T.Color('#344968');
  const m = new HomeMaterials(scene);
  const atmosphere = m.a;
  const river = homeRiver(scene, atmosphere);
  const { wall } = m;
  const { floor } = m;
  const workers: Record<string, T.Group> = {};
  const sections = [new T.Group(), new T.Group(), new T.Group()];
  const endWall = new T.Group();
  const stairs = new T.Group();
  const hall = new T.Group();
  scene.add(stairs, hall);
  sections[2].add(endWall);
  // Even before the east wing is leased, the stairs have their own access hall.
  box(hall, floor, 10, -0.09, 0, 9, 0.18, 11);
  box(hall, cream, 10, 3.85, 0, 9, 0.12, 11.2);
  for (const sideDir of [-1, 1]) {
    box(hall, wall, 10, 1.9, sideDir * 5.59, 9, 3.8, 0.18);
    box(hall, wall, 5.49, 1.9, sideDir * 3.32, 0.15, 3.8, 4.38);
    box(hall, green, 10, 0.58, sideDir * 5.45, 9, 1.16, 0.12);
    box(hall, wood, 10, 1.18, sideDir * 5.45, 9, 0.06, 0.15);
  }
  box(hall, wall, 5.49, 3.28, 0, 0.15, 1.04, 2.28);
  rug(hall, 9.9, 0, 6, 2.32, m);
  lamp(hall, 10, 3.45, 0, '#ffcc91', 18, 9);
  for (const sideDir of [-1, 1]) {
    const edge = stairZ + sideDir * 1.23;
    box(stairs, wall, 14.55, 1.9, (edge + sideDir * 5.5) / 2, 0.16, 3.8, 5.5 - sideDir * edge);
    box(stairs, wood, 14.5, 1.9, edge, 0.24, 3.8, 0.12);
    const slant = Math.atan2(rise, 5.5);
    const length = Math.hypot(rise, 5.5);
    for (let k = 0; k < 22; k++) box(stairs, green, 14.625 + k * 0.25, 1.81 + (k + 0.5) * (rise / 22), edge, 0.251, 4.26, 0.16);
    box(stairs, wood, 17.25, 0.95 + rise / 2, edge - sideDir * 0.15, length, 0.085, 0.093).rotation.z = slant;
    box(stairs, warm, 17.25, 0.83 + rise / 2, edge - sideDir * 0.094, length, 0.033, 0.034).rotation.z = slant;
    for (let i = 0; i <= 10; i++) box(stairs, steel, 14.5 + i * 0.55, 0.87 + i * (rise / 10), edge - sideDir * 0.14, 0.05, 0.17, 0.17);
  }
  box(stairs, cream, 17.25, 3.84 + rise / 2, stairZ, Math.hypot(5.5, rise), 0.16, 2.52).rotation.z = Math.atan2(rise, 5.5);
  for (let i = 0; i < 22; i++) {
    const x = 14.625 + i * 0.25;
    const y = (i + 1) * (rise / 22);
    box(stairs, wood, x, y - 0.175, stairZ, 0.25, 0.32, 2.46);
    box(stairs, floor, x, y - 0.022, stairZ, 0.268, 0.044, 2.46);
    box(stairs, warm, x - 0.133, y - 0.035, stairZ, 0.016, 0.018, 2.25);
  }
  lamp(stairs, 17.25, 5.13, stairZ, '#ffdb9f', 9, 6);
  label(stairs, '2 F   ↗', 14.43, 2.15, 0.72, 1.14, 0.36, '#174238', '#f5d898', -pi / 2);
  label(stairs, '2 F   →', 5.38, 2.31, 1.84, 1.12, 0.33, '#174238', '#f5d898', -pi / 2);
  const gates = [new T.Group(), new T.Group()];
  for (let i = 0; i < 3; i++) {
    const g = sections[i];
    const cx = [0, -10, 10][i];
    const w = i ? 9 : 11;
    scene.add(g);
    box(g, floor, cx, -0.09, 0, w, 0.18, 11);
    box(g, wall, cx, 1.9, 5.59, w, 3.8, 0.18);
    box(g, cream, cx, 3.85, 0, w, 0.12, 11.2);
    m.cove(g, cx, 5.493, w, pi);
    for (const side of [-1, 1]) for (const z of [-3.32, 3.32]) {
       const inside = cx - side * (w * 0.5 - (i ? 0.052 : 0.107));
       m.cove(g, inside, z, 4.265, (side * pi) / 2);
    }
    windows(g, cx, w, m);
    if (i > 0) {
      const side = i === 1 ? -1 : 1;
      if (i === 2) box(endWall, wall, side * 14.55, 1.9, 0, 0.16, 3.8, 11);
      for (const z of [-3.32, 3.32]) box(g, wall, side * 5.49, 1.9, z, 0.15, 3.8, 4.38);
      box(g, wall, side * 5.49, 3.28, 0, 0.15, 1.04, 2.28);
      const gate = gates[i - 1];
      scene.add(gate);
      box(gate, wall, side * 5.5, 1.9, 0, 0.18, 3.8, 11);
      box(gate, lumber, side * 5.36, 1.28, 0, 0.09, 2.56, 1.64);
      label(
        gate,
        i === 1 ? '扩租工坊' : '扩租客厅',
        side * 5.29,
        1.85,
        0,
        1.19,
        0.38,
        '#34251d',
        '#ffe093',
        (-side * pi) / 2,
      );
      cylinder(gate, steel, side * 5.27, 1.14, 0.53, 0.077, 0.15).rotation.z = pi / 2;
    }
    const light = new T.SpotLight('#ffe3b4', 49, 14, 1.12, 0.64, 1.5);
    light.position.set(cx, 3.61, 0);
    light.target.position.set(cx, 0, 0);
    light.castShadow = false;
    m.tick(a => {
      light.color.copy(a.light);
      light.intensity = 24 * a.lamp;
    });
    g.add(light, light.target);

    const cold = lamp(g, cx, 2.55, -4.3, '#9ac5ff', 4.12, 8);
    m.tick(a => {
      cold.intensity = 2.27 + 4.73 * a.daylight;
      cold.color.set('#9ecaff').lerp(amberSky, a.warmth);
    });
    for (const z of [5.43, -5.39]) box(g, lumber, cx, 0.085, z, w, 0.17, 0.12);
  }
  const main = sections[0];
  kitchen(main);
  command(main);
  bed(main, m);
  rug(main, 0, 0.6, 4.15, 3.94, m);
  plant(main, 1.25, -4.66, 1.03);
  plant(main, -4.94, 3.26);
  box(main, lumber, 0, 1.31, 5.39, 1.87, 2.62, 0.158);
  box(main, black, 0, 2.25, 5.296, 1.38, 0.34, 0.045);
  label(main, '五 星 街   →', 0, 2.25, 5.261, 1.32, 0.29, '#1a4339', '#a6ffe3', pi);
  cylinder(main, steel, 0.65, 1.16, 5.24, 0.074, 0.12).rotation.x = pi / 2;
  box(main, mint, 0, 0.031, 5.18, 1.76, 0.036, 0.14);
  plant(main, -4.91, -4.5);
  const drum = miner(main, -2.72, -4.57);
  const belt = forge(sections[1]);
  lounge(sections[2], m);
  for (let i = 1; i < jobs.length; i++) {
    const g = new T.Group();
    workers[jobs[i]] = g;
    sections[i === 3 || i === 4 ? 1 : i > 5 ? 2 : 0].add(g);
  }
  // Compact storage and medicine cabinets.
  box(main, cream, -4.91, 1.05, 2.64, 1.02, 2.1, 1.04);
  for (let i = 0; i < 4; i++) box(main, steel, -4.39, 0.31 + i * 0.51, 2.64, 0.026, 0.019, 0.95);
  label(main, '＋', -4.35, 1.57, 2.64, 0.38, 0.38, '#176364', '#d1fff0', pi / 2);
  for (let i = 0; i < 5; i++) {
    const x = -4.93 + (i % 2) * 0.69;
    const y = 0.31 + Math.floor(i / 2) * 0.64;
    box(main, lumber, x, y, -2.33, 0.667, 0.61, 0.87);
    box(main, steel, x, y, -2.33, 0.31, 0.62, 0.875);
  }
  // Keep the moving assemblies and the pieces excluded from the indoor
  // shadow map in their own groups. Batch repeated opaque parts locally.
  drum.removeFromParent();
  belt.removeFromParent();
  bundle(drum);
  for (const area of [...sections, stairs]) {
    area.traverse(o => {
      if (o instanceof T.Mesh && (o.position.y >= 3.41 || o.scale.y >= 3.7))o.userData.mobile = true;
    });
    bundle(area);
  }
  main.add(drum);
  sections[1].add(belt);
  const beltGlow = box(sections[1], mint, -8.64, 0.47, -3.79, 4.22, 0.054, 0.04);
  furnishBelow(m, sections, gates, stairs);
  const steam = cookingSteam(main, -2.102, 1.26, 4.856);
  const fleet = carport(sections[1]);
  const loft = upperFloor(scene, games, m);
  return (save: Save, t: number, occupied?: ReadonlySet<string>, px = 0) => {
    m.update(save, t, px);
    river(t);
    steam(t, !!occupied?.has('homeCook'));
    fleet(save);
    loft(save, t, occupied, px);
    stairs.visible = !!save.homeTech.loft;
    hall.visible = stairs.visible && save.room < 2;
    endWall.visible = !stairs.visible;
    sections[1].visible = save.room >= 1;
    sections[2].visible = save.room >= 2;
    gates[0].visible = save.room < 1;
    gates[1].visible = save.room < 2 && !stairs.visible;
    drum.rotation.x = t * (save.worker === 'cookie' ? 0.34 : 2.7 + 0.22 * save.rig);
    beltGlow.visible = save.belt > 0;
    belt.children.forEach((o, i) => {
      o.position.x = -6.82 - ((i * 0.43 + t * (0.58 + save.belt * 0.36)) % 3.8);
      o.rotation.z = t * 1.13 + i;
    });
  };
}
