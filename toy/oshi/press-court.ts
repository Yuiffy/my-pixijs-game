import * as T from 'three';
import { basic, paint, std, sign } from './materials';
import type { mall } from './mall';
import { pressTables, printColumns, printRows } from './east-plan';
import { random } from './world';

// Tiny two-colour prints hung from the beams. They show silhouettes visible
// in this district, and carry no claims about the location of an old shop.
function prints() {
  const rng = random(2065);
  return basic(
    '#fff7ed',
    paint(1024, 512, (c) => {
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(i * 256, 0);
        c.beginPath();
        c.rect(0, 0, 256, 512);
        c.clip();
        const paper = ['#efddba', '#cecda6', '#b44532', '#356362'][i];
        const ink = ['#2e5656', '#223948', '#ffe4ae', '#ebdb9f'][i];
        c.fillStyle = paper;
        c.fillRect(0, 0, 256, 512);
        c.strokeStyle = ink;
        c.lineWidth = 4;
        c.strokeRect(12, 11, 232, 490);
        c.fillStyle = i < 2 ? '#c73f31' : ink;
        c.beginPath();
        c.arc(i % 2 ? 74 : 181, 152, 37, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = ink;
        c.font = 'bold 52px KaiTi,serif';
        c.textAlign = 'center';
        c.fillText(['江 月', '桥 影', '东 门', '山 水'][i], 128, 84);
        c.save();
        c.beginPath();
        c.rect(19, 98, 218, 314);
        c.clip();
        for (let j = 0; j < 6; j++) {
          c.globalAlpha = 0.23 + 0.13 * j;
          const h = 124 + rng() * 96 - j * 11;
          const x = -23 + 60 * j;
          c.beginPath();
          c.moveTo(x - 80, 342);
          c.bezierCurveTo(x - 22, 360 - h, x - 35, 339 - h, x, 336 - h);
          c.bezierCurveTo(x + 45, 339 - h, x + 22, 342, x + 106, 342);
          c.fill();
        }
        c.globalAlpha = 1;
        if (i === 2) {
          c.fillRect(0, 286, 256, 59);
          c.fillRect(73, 219, 110, 72);
          for (let j = 0; j < 2; j++) {
            const y = 268 - j * 42;
              const w = 101 - j * 23;
            c.beginPath();
            c.moveTo(128 - w, y - 32);
            c.quadraticCurveTo(128, y + 5, 128 + w, y - 32);
            c.lineTo(128 + w - 18, y);
            c.lineTo(128 - w + 18, y);
            c.fill();
          }
          c.fillStyle = paper;
          c.beginPath();
          c.arc(128, 319, 20, Math.PI, 2 * Math.PI);
          c.lineTo(148, 359);
          c.lineTo(108, 359);
          c.fill();
        }
        if (i === 1) {
          c.lineWidth = 11;
          c.beginPath();
          c.arc(128, 316, 116, Math.PI, 2 * Math.PI);
          c.stroke();
          c.fillRect(12, 303, 230, 14);
          for (let j = 1; j < 10; j++) {
            const d = (j - 5) * 23;
              const y = 316 - Math.sqrt(116 * 116 - d * d);
            c.fillRect(126 + d, y, 4, 316 - y);
          }
        }
        c.fillStyle = ink;
        for (let j = 0; j < 68; j++) c.fillRect(rng() * 255, 343 + rng() * 67, rng() * 86 + 6, 1 + rng() * 4);
        c.restore();
        c.font = 'bold 26px serif';
        c.fillText('柳 州  ·  江 声', 128, 461);
        for (let j = 0; j < 1900; j++) {
          c.fillStyle = j % 2 ? '#121d301d' : '#fff9e61f';
          c.fillRect(rng() * 256, rng() * 512, 1 + rng() * 6, 1.55);
        }
        c.restore();
      }
    }),
  );
}

export function pressCourt(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const ink = std('#2b4240');
    const oak = std('#613830');
    const red = std('#8c392c');
    const cream = std('#c0ad8b');
  const brass = std('#c29254');
    const paper = std('#f6deb3');
    const gold = basic('#ffca76');
    const iron = std('#2d3335');
  const art = prints();
  const pi = Math.PI;
  for (const [x, z] of [...printColumns.flatMap((u) => printRows.map((v) => [u, v])), [158.4, 14.45], [174.6, 13.22]]) {
    cube(red, x, 2.02, z, 0.392, 4.04, 0.392);
    cube(cream, x, 0.28, z, 0.52, 0.56, 0.52);
    for (const h of [0.58, 3.05, 3.69]) cube(brass, x, h, z, 0.447, 0.105, 0.447);
    cube(oak, x, 3.83, z, 0.59, 0.59, 0.59);
  }
  for (let i = 0; i <= 16; i++) cube(oak, 158.5 + i, 4.01, 14.16, 0.094, 0.215, 10.24);
  for (const [i, z] of printRows.entries()) {
    const dir = i ? 1 : -1;
    cube(ink, 166.5, 3.91, z, 17.36, 0.398, 0.54);
    cube(cream, 166.5, 4.26, z + 0.32 * dir, 17.21, 0.31, 0.26);
    cube(gold, 166.5, 3.71, z + 0.293 * dir, 17.09, 0.046, 0.05);
    for (let j = 0; j < 4; j++) {
      const x = (printColumns[j] + printColumns[j + 1]) * 0.5;
      const arch = new T.Shape();
      arch.moveTo(-1.99, 3.91);
      arch.lineTo(-1.99, 2.69);
      arch.lineTo(-1.78, 2.69);
      arch.quadraticCurveTo(-1.56, 3.51, 0, 3.51);
      arch.quadraticCurveTo(1.56, 3.51, 1.78, 2.69);
      arch.lineTo(1.99, 2.69);
      arch.lineTo(1.99, 3.91);
      arch.closePath();
      put(
        new T.ExtrudeGeometry(arch, { depth: 0.264, curveSegments: 7, bevelEnabled: false }).translate(x, 0, z - 0.132),
        ink,
      );
      for (const side of [-1, 1]) {
        const u = x + side * 1.51;
        cube(brass, u, 3.27, z + dir * 0.149, 0.186, 0.186, 0.035, 0.04);
        cube(gold, u, 2.979, z + dir * 0.14, 0.051, 0.285, 0.053);
      }
      if (j === (i ? 0 : 3) || j === 2) {
        for (const [k, off] of [-1.16, 0, 1.16].entries()) {
          const u = x + off;
            const y = 2.916 + (k % 2) * 0.123;
          const id = (j + k + 2 * i) % 4;
          cube(oak, u, y, z, 0.877, 1.28, 0.04);
          for (const side of [-1, 1]) quad(art, u, y, z + side * 0.024, 0.85, 1.253, side === 1 ? 0 : pi, 0.246, 0.986, id * 0.25 + 0.002, 0.006);
          cube(brass, u, y - 0.662, z, 0.954, 0.059, 0.066);
        }
      }
    }
  }
  for (const [i, [x, z]] of pressTables.entries()) {
    cube(oak, x, 0.52, z, 2.72, 0.99, 1.01);
    cube(cream, x, 1.05, z, 2.91, 0.107, 1.17);
    for (const side of [-1, 1]) {
      cube(ink, x, 0.52, z + side * 0.515, 2.61, 0.797, 0.031);
      for (let j = 0; j < 6; j++) cube(brass, x - 1.21 + j * 0.48, 0.52, z + side * 0.555, 0.055, 0.794, 0.065);
    }
    for (let j = 0; j < 8; j++) cube(j % 2 ? paper : cream, x - 0.88, 1.124 + j * 0.044, z, 0.714, 0.045, 0.892, ((j % 3) - 1) * 0.075);
    cube(iron, x + 0.45, 1.179, z, 1.36, 0.152, 1.03);
    for (const side of [-1, 1]) cube(brass, x + 0.45 + side * 0.56, 1.32, z, 0.096, 0.38, 0.894);
    put(new T.CylinderGeometry(0.178, 0.178, 1.04, 12).rotateZ(pi / 2).translate(x + 0.45, 1.36, z), ink);
    const shade = i ? '#ffc387' : '#ffffcf';
    cube(iron, x, 3.59, z, 0.057, 0.795, 0.057);
    put(new T.CylinderGeometry(0.124, 0.43, 0.21, 12).translate(x, 3.14, z), ink);
    put(new T.CylinderGeometry(0.401, 0.403, 0.073, 12).translate(x, 3.012, z), gold);
    pool(x, 0.032, z, 7.7, 7.7, shade);
  }
  const fascia = basic('#fff2c7', sign('印 画 廊', '#ffe8aa', '#184343', 512, 128));
  for (const [x, dir] of [
    [158, -1],
    [175, 1],
  ]) {
    cube(ink, x, 3.84, 14.2, 0.34, 0.66, 10.4);
    cube(cream, x, 4.25, 14.2, 0.36, 0.18, 10.4);
    cube(oak, x + dir * 0.18, 3.48, 16.74, 0.196, 0.842, 3.7);
    quad(fascia, x + dir * 0.29, 3.49, 16.74, 3.48, 0.804, (dir * pi) / 2);
  }
  for (const [x, z, dx, dz, width] of [
    [164, -3, 0, 1, 4],
    [187, 13, -1, 0, 4],
  ]) {
    for (const side of [-1, 1]) {
      const ox = x + side * dz * (width / 2 + 0.027);
      const oz = z - side * dx * (width / 2 + 0.027);
      for (let j = 1; j <= 6; j++) {
        const h = 0.75 * j;
        const u = ox + (2 * j - 0.86) * dx;
          const v = oz + (2 * j - 0.86) * dz;
        cube(ink, u, (h - 0.36) / 2, v, dx ? 1.94 : 0.086, h - 0.36, dx ? 0.086 : 1.94);
        cube(brass, u, h - 0.48, v, dx ? 1.89 : 0.095, 0.082, dx ? 0.095 : 1.89);
      }
      cube(oak, ox + dx * 9, 1.23, oz + dz * 9, dx ? 4.7 : 0.182, 1.85, dx ? 0.182 : 4.7);
      for (const k of [-1, 0, 1]) quad(
          art,
          ox + dx * (9 + 1.46 * k) + side * dz * 0.11,
          1.235,
          oz + dz * (9 + 1.46 * k) - side * dx * 0.11,
          1.092,
          1.708,
          Math.atan2(side * dz, -side * dx),
          0.248,
          0.988,
          (k + 1) * 0.25 + 0.001,
          0.006,
        );
    }
  }
}
