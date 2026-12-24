import * as T from 'three';
import { basic, blob, box, paint, std, texture } from './materials';

const pi = Math.PI;
const shell = std('#663b2d');
const walnut = std('#512b21');
const bronze = std('#edb271');
const cream = basic('#fff2c9');
const rice = basic('#ffce76');

function woodenFloor() {
  const boards = paint(1024, 1024, (c) => {
    for (let row = 0; row < 16; row++) {
      const y = row * 64;
      for (let j = -1; j < 2; j++) {
        const x = 512 * j + ((row * 117) % 512);
        c.fillStyle = ['#dcac7a', '#d1a378', '#d9a671', '#d7a675'][(row * 3 + j + 1) % 4];
        c.fillRect(x, y, 512, 64);
        c.fillStyle = '#71472b88';
        c.fillRect(x, y, 512, 2);
        c.fillRect(x, y, 2, 64);
        c.fillStyle = '#ffe6a388';
        c.fillRect(x, y + 2, 512, 1);
        for (let i = 0; i < 21; i++) {
          c.beginPath();
          c.strokeStyle = i % 2 ? '#ae764225' : '#fff1ae1c';
          const h = y + i * 3 + 3;
          c.moveTo(x, h);
          c.bezierCurveTo(x + 135, h - 11 * Math.sin(i), x + 321, h + 5, x + 512, h);
          c.stroke();
        }
      }
    }
  });
  boards.wrapS = T.RepeatWrapping;
  boards.wrapT = T.RepeatWrapping;
  boards.repeat.set(2.2, 3.35);
  const normal = texture('wood_table_001_nor_gl_1k.jpg', false);
  normal.repeat.copy(boards.repeat);
  return new T.MeshStandardMaterial({
    map: boards,
    normalMap: normal,
    normalScale: new T.Vector2(0.56, 0.56),
    roughness: 0.6,
  });
}
function wall() {
  const map = texture('rough_plaster_03_diff_1k.jpg');
  map.repeat.set(2, 1);
  return new T.MeshStandardMaterial({ map, color: '#ffe3be', roughness: 0.84 });
}
function halo(g: T.Object3D, x: number, y: number, z: number, w: number, h: number) {
  const glow = blob(g, '#ffbe64', w, h, 0.38, true);
  glow.rotation.x = 0;
  glow.position.set(x, y, z);
}
function sconces(g:T.Group) {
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
export function finishes(g: T.Object3D, wings: number[]) {
  const masonry = wall();
  const parquet = woodenFloor();
  const runner = std('#204e50');
  const view = basic('#d5e8ff', texture('river.png'));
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
            for (const a of [-1, 1]) {
              box(p, shell, 1.046 * a, 2.265, 0.03, 1.82, 1.934, 0.06);
              box(p, view, 1.046 * a, 2.265, 0.064, 1.71, 1.83, 0.02);
              for (const k of [-1, 0, 1]) {
                box(p, walnut, 1.046 * a + k * 0.546, 2.265, 0.088, 0.034, 1.86, 0.043);
              }
              box(p, walnut, 1.046 * a, 2.74, 0.087, 1.71, 0.037, 0.041);
            }
          }
          const shadow = blob(p, '#200e05', 1.843, 7, 0.64);
          shadow.position.set(0, 0.016, 0.08);
          shadow.rotation.z = pi / 2;
        }
    }
    const south = panel(g, x, 6.82, pi, w - 0.25, 1.404);
    if (i === 0) {
      sconces(south);
      panel(g, x, -6.789, 0, w - 0.28, 1.842);
    }
    if (i === 2) {
      for (let k = 0; k <= 12; k++) box(g, masonry, x - w / 2 + (k * w) / 12, 0, 0, 0.017, 0.008, 13.8);
      for (let k = 0; k < 22; k++) box(g, masonry, x, 0, -6.7 + k * 0.64, w, 0.009, 0.016);
    }
  }
  const key = new T.PointLight('#ffd89e', 9, 10, 1.63);
  key.position.set(28.47, 2.64, 2.9);
  g.add(key);
  return { parquet, masonry };
}
