import * as T from 'three';
import type { mall } from './mall';
import { koi } from './koi';
import { basic, paint, sign, std } from './materials';

// Jinyu is the narrow east-west lane behind Gongyuan Road. Keep all
// street names out of the random storefront generator.
export function northLane(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const frame = std('#332926');
  const white = basic('#fff1ce');
  const gold = basic('#ffbd62');
  const blue = basic('#9ce3fc');
  const pi = Math.PI;
  const stripe = basic(
    '#f1caaf',
    paint(512, 128, (c, w, h) => {
      c.fillStyle = '#ffc283';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#99452c';
      for (let i = 0; i < 16; i += 2) c.fillRect((i * w) / 16, 0, w / 16, h);
    }),
  );
  const panel = basic(
    '#ffffff',
    paint(1024, 256, (c, w, h) => {
      c.fillStyle = '#0b3036';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#25625c';
      c.lineWidth = 3;
      for (let i = -1; i <= 14; i++) for (let j = 0; j < 8; j++) {
          c.beginPath();
          c.arc((i + (j % 2) / 2) * 80, j * 39, 39, pi, 2 * pi);
          c.stroke();
        }
      c.fillStyle = '#ffd890';
      c.font = 'bold 155px KaiTi,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('金 鱼 巷', w / 2, h * 0.43);
      c.font = 'bold 27px Georgia';
      c.fillText('J I N Y U     L A N E', w / 2, h * 0.85);
    }),
  );
  const word = basic('#ffffff', sign('公 园 路', '#ffffff', '#155c9d', 512, 140));
  for (const x of [12, 44, 82]) {
    const z = -84;
    cube(frame, x, 4.53, z - 0.28, 3.68, 1, 0.18);
    quad(word, x, 4.54, z - 0.4, 3.6, 0.94, pi);
    pool(x, 0.019, z - 1, 6, 5, '#76c9fa');
  }
  for (const [x, z, rot] of [
    [26, -90, 0],
    [41, -90, 0],
    [69, -94, 0],
    [30, -104, pi / 2],
    [39, -104, -pi / 2],
  ]) {
    const dx = Math.sin(rot);
    const dz = Math.cos(rot);
    cube(frame, x + dx * 0.37, 4.43, z + dz * 0.37, 3.7, 1, 0.24, rot);
    quad(z === -104 ? panel : word, x + dx * 0.51, 4.43, z + dz * 0.51, 3.64, 0.94, rot);
  }
  // The two sides developed one bay at a time. Leave the cafe's own
  // scalloped frontage exposed instead of hanging a second fascia over it.
  const wine = std('#883930');
  const pine = std('#11514b');
  const linen = std('#e8bc8b');
  const hanging = ['寄', '甜', '煲', '茶', '酸', '卷'];
  const print = basic('#fff4dd', paint(768, 128, (c) => {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 90px KaiTi, STKaiti, serif';
    hanging.forEach((ch, index) => {
      const x = 128 * index;
      c.fillStyle = index === 1 ? '#753549' : index % 2 ? '#963020' : '#1d5649';
      c.fillRect(x, 0, 128, 128);
      c.strokeStyle = '#fcbd6b';
      c.lineWidth = 4;
      c.strokeRect(x + 6, 5, 116, 118);
      c.fillStyle = '#ffe6b2';
      c.fillText(ch, x + 64, 65, 99);
    });
  }));
  for (const [x, z, w, s, count] of [
    [30.5, -115, 41, 1, 6],
    [20, -107, 20, -1, 4],
    [45, -107, 12, -1, 2],
  ]) {
    for (let i = 0; i < count; i++) {
      if (s === 1 && i === 3) continue;
      const n = s === 1 ? i : i + (x === 20 ? 6 : 10);
      const u = x - w / 2 + (w / count) * (i + 0.5);
      const span = w / count - (n % 3 === 1 ? 0.29 : 0.093);
      const deep = [1.39, 1.08, 1.72, 0, 0.78, 1.18, 1.73, 1.28, 1.51, 1.21, 1.43, 1.57][n];
      const cloth = [pine, stripe, wine, pine, linen, pine, stripe, wine, pine, stripe, linen, wine][n];
      const trim = cloth === linen ? wine : cloth;
      const end = z + s * deep;
      const drop = [0.31, 0.52, 0.344, 0.27][n % 4];
      const height = 4.578 - drop;
      const roof = new T.BoxGeometry(span, 0.063, Math.hypot(deep, drop));
      put(roof.rotateX(s * Math.atan2(drop, deep)).translate(u, 4.578 - drop * 0.5, z + s * deep * 0.5), cloth);
      cube(trim, u, height - 0.107, end, span, 0.231, 0.071);
      cube(n % 3 ? gold : white, u, height - 0.217, end, span, 0.031, 0.083);
      for (const side of [-1, 1]) {
        const a = u + (span * 0.5 - 0.083) * side;
        const pole = new T.BoxGeometry(0.042, 0.055, Math.hypot(deep, 0.512));
        put(pole.rotateX(-s * Math.atan2(0.512, deep)).translate(a, height - 0.34, z + s * deep * 0.5), frame);
      }
      const letter = [0, 1, 2, 5, 7, 11].indexOf(n);
      if (letter >= 0) {
        const a = u + (n % 2 ? -1 : 1) * (span / 2 - 0.494);
        const line = z + s * (deep - 0.063);
        cube(frame, a, height - 0.367, line, 0.052, 0.697, 0.067);
        cube(frame, a, height - 0.764, line, 0.096, 0.803, 0.791);
        for (const side of [-1, 1]) {
          quad(print, a + side * 0.051, height - 0.764, line, 0.746, 0.746, (side * pi) / 2, 0.164, 0.984, letter / 6 + 0.001, 0.008);
        }
      }
      pool(u, 0.014, z + 1.6 * s, 6, 5, trim === pine ? '#ffbf63' : '#fc6432');
    }
  }
  // The hanging fish is an original landmark, at the end of the sightline
  // from the northbound passage. It is not a claim about an actual sign.
  cube(frame, 34.5, 6.67, -114.55, 15.2, 4, 0.28);
  quad(panel, 37.15, 6.66, -114.39, 9.74, 3.9);
  koi(put, 29.45, 6.94, -114.36, 0, 0.74);
  for (const y of [4.72, 8.67]) cube(gold, 34.5, y, -114.31, 15.2, 0.047, 0.055);
  for (const x of [10, 51]) {
    const e = x === 10 ? -1 : 1;
    cube(frame, x + e * 0.12, 5.22, -111, 0.14, 1.63, 8.6);
    for (const f of [-1, 1]) quad(panel, x + e * 0.12 + f * 0.08, 5.22, -111, 7.9, 1.57, (f * pi) / 2);
    cube(white, x + e * 0.12, 4.39, -111, 0.17, 0.06, 8.62);
  }
  for (const x of [15, 22, 29, 40, 47]) {
    const cable = new T.CatmullRomCurve3([
      new T.Vector3(x, 6.2, -115),
      new T.Vector3(x, 5.54, -111),
      new T.Vector3(x, 6.2, -107),
    ]);
    put(new T.TubeGeometry(cable, 16, 0.028, 5, false), frame);
    for (let j = 1; j < 10; j++) {
      const q = cable.getPoint(j / 10);
      put(
        new T.SphereGeometry(j === 5 ? 0.145 : 0.078, 8, 6).translate(q.x, q.y - 0.096, q.z),
        j % 4 ? gold : blue,
      );
    }
  }
}
