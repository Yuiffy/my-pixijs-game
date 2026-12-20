import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, sign, std } from './materials';
import type { Solid } from './world';

// Two short, offset passages link the night market to the boulevards.
export const coveredFood = (x: number, z: number) => (x >= -49 && x <= -43 && z >= 9 && z <= 24) || (x >= -43 && x <= -37 && z >= 31 && z <= 40);
// In foodBar order. Match the five counters to the shop bays immediately behind them.
export const foodBays = [
  { x: -49, z: 12.75, id: 7, face: 1, width: 7.5, name: '螺蛳鸭脚煲' },
  { x: -43, z: 20.25, id: 14, face: -1, width: 7.5, name: '炒田螺' },
  { x: -43, z: 35.5, id: 8, face: 1, width: 9, name: '豆腐花' },
  { x: -51, z: 24, id: 14, face: 0, width: 4, name: '烤生蚝' },
  { x: -35.5, z: 31, id: 10, face: 2, width: 3, name: '酸梅汤' },
];
export function food(
  ...[cube, quad, pool, put, lamp, balcony]: [
    ...Parameters<typeof mall>,
    (x: number, y: number, z: number, part: Parameters<typeof mall>[3]) => void,
    T.Material,
  ]
) {
  const pi = Math.PI;
  const black = std('#312628');
    const brass = std('#bc8641');
    const wood = std('#803b28');
  const warm = basic('#ffcb6b');
    const red = basic('#ff3521');
  const heads = basic(
    '#fff',
    paint(1024, 256, (c, w, h) => {
      c.fillStyle = '#561615';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#cc7636';
      c.lineWidth = 5;
      c.strokeRect(14, 14, w - 28, h - 28);
      c.strokeStyle = '#ffc97f';
      c.lineWidth = 2;
      c.strokeRect(23, 23, w - 46, h - 46);
      c.shadowColor = '#ff4626';
      c.shadowBlur = 17;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffe2aa';
      c.font = 'bold 186px KaiTi,serif';
      c.fillText('夜   市', w / 2, h * 0.53);
      c.font = 'bold 36px Georgia';
      for (const [x, t] of [
        [126, 'NIGHT'],
        [898, 'MARKET'],
      ] as const) {
        c.fillText(t, x, h * 0.52, 172);
        for (const y of [65, 191]) c.fillRect(x - 86, y, 172, 3);
      }
    }),
  );
  const small = basic('#fff', sign('烧 烤    ·    砂 锅    ·    宵 夜', '#ffd681', '#68251c', 896, 128));
  const bars = foodBays.map(({ x, z, face, width, name }, i) => {
    const m = basic('#fff', sign(name, '#ffe4ab', ['#8e271c', '#482727', '#106357', '#8e271c', '#823448'][i], 768, 186));
    const a = (face * pi) / 2;
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    cube(wood, x + dx * 0.08, 3.71, z + dz * 0.08, width - 0.08, 1.12, 0.12, a);
    quad(m, x + dx * 0.15, 3.71, z + dz * 0.15, Math.min(5, width - 0.24), 0.96, a);
    return m;
  });
  const awning = basic(
    '#ffffff',
    paint(512, 256, (c, w, h) => {
      c.fillStyle = '#a5311e';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ec9b56';
      for (let i = 0; i < 12; i++) c.fillRect((i * w) / 12, 0, 4, h);
      c.fillRect(0, h - 18, w, 10);
    }),
  );
  const map = basic('#ffffff', sign('出巷右转   五星广场  →', '#fff099', '#163336', 768, 136));
  // Shade frames carry the sign, so no new pillars intrude on the aisle.
  for (const [x, z, n, orientation] of [
    [-46, 9, 1, pi],
    [-40, 40, -1, 0],
    [-46, 24, -1, 0],
    [-40, 31, 1, pi],
  ]) {
    cube(black, x, 4.59, z - n * 0.17, 6.85, 1.47, 0.44);
    const edge = z === 9 || z === 40;
    quad(edge ? heads : small, x, 4.57, z - n * 0.407, 6.74, edge ? 1.43 : 1.05, orientation);
    for (const h of [3.82, 5.37]) cube(brass, x, h, z - n * 0.35, 7, 0.106, 0.54);
    for (const u of [-2.83, 2.83]) {
      cube(wood, x + u, 3.85, z, 0.155, 1.8, 0.15);
      lamp(x + u, 3.35, z - n * 0.65, put);
    }
    pool(x, 0.023, z, 8.68, 6, '#ff5235');
  }
  for (const x of [-52.98, -34.08]) {
    const signX = x < -40 ? -1 : 1;
    // Clear the projecting cornices on the two adjacent shop blocks.
    cube(black, x, 4.69, 27.5, 0.8, 1.8, 7.21);
    quad(heads, x + signX * 0.41, 4.69, 27.5, 6.99, 1.65, (signX * pi) / 2);
    for (const y of [3.74, 5.62]) {
      cube(brass, x, y, 27.5, 0.82, 0.16, 7.47);
      cube(warm, x + signX * 0.42, y, 27.5, 0.019, 0.041, 7.38);
    }
    pool(x, 0.024, 27.5, 7, 8, '#e15425');
  }
  for (let i = 0; i < 7; i++) {
    const x = -51.3 + 2.57 * i;
    const wire = new T.CatmullRomCurve3([
      new T.Vector3(x, 6.91, 24),
      new T.Vector3(x, 5.96, 27.5),
      new T.Vector3(x, 6.91, 31),
    ]);
    put(new T.TubeGeometry(wire, 16, 0.026, 5, false), black);
    for (let j = 1; j <= 9; j++) {
      const q = wire.getPointAt(j / 10);
      if (j % 3 === 2) lamp(x, q.y - 0.347, q.z, put);
      else put(new T.SphereGeometry(0.057, 6, 4).translate(x, q.y - 0.066, q.z), warm);
    }
  }
  for (const [x, z, dir, len] of [
    [-51, 24, 1, 3.75],
    [-38.5, 24, 1, 8.86],
    [-48, 31, -1, 9.88],
    [-35.5, 31, -1, 2.86],
  ]) {
    put(new T.BoxGeometry(len, 0.074, 1.37).rotateX(dir * 0.27).translate(x, 3.97, z + dir * 0.77), awning);
    cube(red, x, 3.72, z + dir * 1.42, len, 0.07, 0.078);
  }
  for (const [x, z] of [
    [-57.5, 16],
    [-57.5, 31.5],
    [-57.5, 36.5],
  ]) {
    const wire = new T.CatmullRomCurve3([
      new T.Vector3(-62, 7.6, z),
      new T.Vector3(x, 6.88, z),
      new T.Vector3(-53, 7.6, z),
    ]);
    put(new T.TubeGeometry(wire, 16, 0.022, 5, false), black);
    for (let j = 1; j < 10; j += 2) {
      const q = wire.getPointAt(j / 10);
      lamp(q.x, q.y - 0.34, z, put);
    }
  }
  // The west-facing tea shop has a double-height blade sign.
  const blade = basic(
    '#fff',
    paint(192, 672, (c, w, h) => {
      c.fillStyle = '#922321';
      c.fillRect(0, 0, w, h);
      c.lineWidth = 5;
      c.strokeStyle = '#ffc37a';
      c.strokeRect(11, 11, w - 22, h - 22);
      c.fillStyle = '#ffeaba';
      c.font = 'bold 132px KaiTi,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      Array.from('夜市入口').forEach((s, i) => c.fillText(s, w / 2, 105 + i * 156));
    }),
  );
  cube(black, -53.7, 5.58, 31.89, 1.37, 4.62, 0.24);
  for (const f of [-1, 1]) quad(blade, -53.7, 5.58, 31.89 + f * 0.134, 1.31, 4.54, f === 1 ? 0 : pi);
  for (const z of [36.8, 34.7, 32.7]) {
    lamp(-53.7, 3.11, z, put);
    pool(-54.6, 0.023, z, 6, 5, '#ff6a32');
  }
  quad(map, -46, 4.05, 9.75, 3.95, 0.55, 0);
  let counter = 0;
  return ({ x, y, z, w, d, h, type }: Solid) => {
    if (type === 'eatRoof') {
      cube(black, x, y + h * 0.5, z, w, h, d);
      // Apartments above the passage follow the adjacent facades, two windows per floor.
      const floors = Math.round(h / 3.2);
      for (const edge of [-1, 1]) {
        const v = z + edge * (d * 0.5 + 0.018);
        quad(balcony, x, y + h * 0.5, v, w, h, edge === 1 ? 0 : pi, 0.5, floors * 0.25, edge === 1 ? 0 : 0.5, 0);
        cube(brass, x, y + h, z + edge * d * 0.5, w, 0.15, 0.18);
      }
      for (let i = 0; i < d; i += 2.5) {
        // Keep the final light strip inside the short arcade and off its sign.
        const span = Math.min(2.5, d - i);
        const v = z - d * 0.5 + i + span * 0.5;
        cube(wood, x, y - 0.07, v, w, 0.14, 0.16);
        for (const f of [-1, 1]) cube(warm, x + f * 2.56, y - 0.14, v, 0.076, 0.048, span);
        if (i % 5 === 0) pool(x, 0.021, v, 8, 5, '#ee8436');
      }
      return true;
    }
    if (type !== 'foodBar') return false;
    const i = counter++ % bars.length;
    const m = bars[i];
    cube(wood, x, 0.55, z, w, 1.1, d);
    cube(brass, x, 1.13, z, w + 0.04, 0.041, d + 0.03);
    for (const f of [-1, 1]) quad(m, x + f * (w / 2 + 0.022), 0.64, z, d - 0.07, 0.62, (f * pi) / 2);
    const { face } = foodBays[i];
    if (face === 0 || face === 2) quad(m, x, 0.64, z + (face === 0 ? 1 : -1) * (d / 2 + 0.022), w - 0.07, 0.45, (face * pi) / 2);
    for (let j = -1; j <= 1; j++) {
      const v = z + j * 0.68;
      put(new T.CylinderGeometry(0.264, 0.237, 0.166, 12).translate(x, 1.23, v), black);
      put(new T.CylinderGeometry(0.23, 0.226, 0.031, 12).translate(x, 1.31, v), wood);
      for (let k = -1; k < 2; k++) put(new T.SphereGeometry(0.075, 6, 5).translate(x + 0.128 * k, 1.325, v), brass);
    }
    return true;
  };
}
