import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, sign, std } from './materials';

// The west stair faces the market; on the other side of the fountain
// the blue stair faces the eastern blocks. The landings have open ends.
export function overlooks(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const steel = std('#284151');
    const timber = std('#905232');
    const copper = std('#ba8c5b');
  const pearl = basic('#ffe9b6');
    const ice = basic('#73e9ff');
    const pi = Math.PI;
  const pavement = basic(
    '#ffffff',
    paint(768, 142, (c, w, h) => {
      c.fillStyle = '#28303b';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#dfb973';
      c.lineWidth = 4;
      c.strokeRect(9, 9, w - 18, h - 18);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 72px Microsoft YaHei';
      c.fillStyle = '#ffe7b5';
      c.fillText('★   五 星 广 场', w / 2, h * 0.52);
    }),
  );
  for (const side of [-1, 1]) {
    const accent = side < 0 ? pearl : ice;
    const rail = side < 0 ? copper : steel;
    const board = basic(
      '#fff',
      sign(
        side < 0 ? '西 观 景 台' : '东 观 景 台',
        side < 0 ? '#ffde96' : '#c5fffa',
        side < 0 ? '#51261c' : '#16374b',
        512,
        94,
      ),
    );
    const dir = side < 0 ? 1 : -1;
    const start = side * 35;
    for (let i = 0; i < 30; i++) {
      const x = start + dir * i * 0.4;
      const y = i * 0.15;
      for (const edge of [-1, 1]) {
        cube(accent, x - dir * 0.012, y + 0.104, edge * 1.89, 0.029, 0.043, 0.62);
        cube(steel, x + dir * 0.196, y + 0.084, edge * 2.36, 0.415, 0.19, 0.09);
      }
      if (i % 6 === 2) cube(accent, x - dir * 0.007, y + 0.069, 0, 0.016, 0.035, 3.14);
    }
    for (const e of [-1, 1]) {
      const z = e * 2.31;
      for (let i = 0; i <= 12; i++) {
        cube(steel, start + i * dir, i * 0.375 + 0.48, z, 0.08, 0.96, 0.08);
        cube(rail, start + i * dir, i * 0.375 + 0.07, z, 0.17, 0.14, 0.16);
      }
      for (const height of [0.17, 0.81, 0.94]) put(
          new T.BoxGeometry(12.83, 0.057, 0.076)
            .rotateZ(dir * Math.atan(0.375))
            .translate(side * 29, 2.25 + height, z),
          height === 0.81 ? accent : rail,
        );
      for (const x of [21, 12.25]) {
        cube(steel, x * side, 2.01, e * 1.9, 0.69, 4.02, 0.69);
        for (let i = 0; i < 4; i++) cube(rail, x * side + (i - 1.5) * 0.165, 2.2, e * 2.25, 0.074, 2.96, 0.052);
        for (const y of [0.33, 0.87, 3.6]) {
          cube(rail, x * side, y, e * 1.9, 0.77, 0.16, 0.77);
          cube(accent, x * side, y + 0.115, e * 1.9, 0.73, 0.046, 0.73);
        }
        for (const d of [-1, 1]) put(
            new T.BoxGeometry(2.31, 0.19, 0.22).rotateZ(d * 0.394).translate(x * side + d * 0.97, 3.59, e * 1.9),
            rail,
          );
        pool(x * side, 0.021, e * 1.96, 5, 5, side < 0 ? '#ff9521' : '#51cdfc');
      }
      // Handrail breaks line up with the northern access galleries.
      for (let i = 10; i <= 23; i++) if (e === 1 || Math.abs(i - 17) >= 2) cube(steel, side * i, 5, z, 0.074, 1, 0.078);
      for (const [x, w] of e === 1
        ? [[16.36, 13.26]]
        : [
            [21, 4],
            [12.35, 5.3],
          ]) {
        for (const h of [4.61, 4.85, 5.47]) cube(rail, side * x, h, z, w, 0.075, 0.084);
        cube(accent, side * x, 5.39, z, w, 0.026, 0.044);
      }
      cube(steel, side * 16.35, 4.18, e * 2.42, 13.36, 0.54, 0.094);
      for (const y of [3.96, 4.42]) cube(accent, side * 16.35, y, e * 2.48, 13.36, 0.052, 0.05);
      quad(board, side * 16.35, 4.19, e * 2.5, 3.42, 0.39, e < 0 ? pi : 0);
      // Porcelain side panels break up the long triangular stair cheek.
      for (let j = 0; j < 10; j++) {
        const h = (10 - j) * 0.33;
        cube(rail, side * (23.59 + j * 1.17), h * 0.5, e * 2.42, 1.125, h, 0.047);
      }
      quad(pavement, side * 26.02, 1.18, e * 2.456, 5.01, 0.94, e < 0 ? pi : 0);
    }
    for (let i = 0; i < 33; i++) cube(timber, side * (9.91 + i * 0.403), 4.503, 0, 0.39, 0.009, 4.56);
    for (let i = 0; i < 18; i++) {
      const x = side * (9.96 + i * 0.744);
      cube(steel, x, 3.96, 0, 0.11, 0.13, 4.8);
      if (i % 4 === 0) cube(pearl, x, 3.876, 0, 0.063, 0.043, 2.68);
    }
    cube(steel, side * 9.67, 4.2, 0, 0.12, 0.59, 4.966);
    quad(board, side * 9.59, 4.2, 0, 3.12, 0.54, (-side * pi) / 2);
  }
}
