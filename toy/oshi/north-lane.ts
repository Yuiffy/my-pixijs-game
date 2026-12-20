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
  for (const [x, z, w, s] of [
    [30.5, -115, 41, 1],
    [20, -107, 20, -1],
    [45, -107, 12, -1],
  ]) {
    const rot = s === 1 ? 0 : pi;
    const runs = Math.round(w / 5);
    for (let i = 0; i < runs; i++) {
      const u = x - w / 2 + (w / runs) * (i + 0.5);
      const span = w / runs - 0.09;
      const canopy = new T.BoxGeometry(span, 0.064, 1.4).rotateX(0.3 * s).translate(u, 4.37, z + s * 0.91);
      put(canopy, stripe);
      cube(frame, u, 4.08, z + s * 1.58, span, 0.24, 0.073);
      cube(gold, u, 3.96, z + s * 1.58, span, 0.03, 0.091);
      pool(u, 0.014, z + 1.6 * s, 6, 5, i % 2 ? '#ff8124' : '#f84132');
    }
    if (s === 1) continue;
    for (let i = 0; i < runs; i++) {
      const t = ['老友粉', '酸嘢', '糖水', '云吞', '糯米饭', '卷粉'][(i + (x > 30 ? 4 : 0)) % 6];
      const u = x - w / 2 + (w / runs) * (i + 0.5);
      quad(
        basic('#ffffff', sign(t, '#ffedb9', i % 2 ? '#772c20' : '#116054', 384, 112)),
        u,
        3.46,
        z + s * 0.36,
        w / runs - 0.36,
        0.98,
        rot,
      );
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
