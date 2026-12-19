import * as T from 'three';
import { Solid, random } from './world';
import { links } from './elevated';
import { basic, sign, std, texture } from './materials';

type M = T.Material;
type Cube = (m: M, x: number, y: number, z: number, w: number, h: number, d: number, rot?: number) => void;
type Quad = (
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rot?: number,
  rx?: number,
  ry?: number,
  ox?: number,
  oy?: number,
) => void;
type Pool = (x: number, y: number, z: number, w: number, d: number, c: string) => void;
type Put = (g: T.BufferGeometry, m: M) => void;
export function mall(cube: Cube, quad: Quad, pool: Pool, put: Put) {
  const rnd = random(4711);
  const pi = Math.PI;
  const lamp = basic('#fff1c7');
  const blue = basic('#70f6f7');
  const warm = basic('#ffc46b');
  const red = basic('#ff544d');
  const brass = std('#a68152');
  const chrome = std('#939ea5');
  const iron = std('#263640');
  const black = std('#1a2029');
  const cream = std('#cfcbbe');
  const slate = std('#505a62');
  const stores = basic('#f5f5f1', texture('boutique.png'));
  const tile = new T.MeshStandardMaterial({
    color: '#aab2b5',
    map: texture('concrete_floor_02_diff_1k.jpg'),
    normalMap: texture('concrete_floor_02_nor_gl_1k.jpg', false),
  });
  const glass = new T.MeshBasicMaterial({ color: '#9ce6eb', transparent: true, opacity: 0.19, depthWrite: false });
  const atlas = new Map<string, M>();
  function board(t: string, bg = '#142130', c = '#fcd69b') {
    const key = t + bg + c;
    if (!atlas.has(key)) atlas.set(key, basic('#ffffff', sign(t, c, bg)));
    return atlas.get(key)!;
  }
  const horizontal = (x: number, y: number, z: number, w: number, d: number) => {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, y, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) * w) / 4 + x / 4, (uv.getY(i) * d) / 4 - z / 4);
    put(g, tile);
  };
  // Matte indoor floor with inlaid borders. Light rails outline the circulation route.
  horizontal(-34, 0.011, -39, 46, 26);
  for (const x of [-55, -13]) cube(brass, x, 0.021, -39, 0.07, 0.01, 25);
  for (const z of [-50, -28]) cube(brass, -34, 0.021, z, 43, 0.01, 0.08);
  for (const x of [-54, -40, -27, -15]) for (const z of [-49, -31]) {
      cube(lamp, x, 4.11, z, 4.2, 0.06, 0.085);
      pool(x, 0.038, z, 8, 8, '#f7d38e');
    }
  for (const [x, z, yaw, name] of [
    [-10.72, -39.5, pi / 2, '五 星 百 货\u3000★\u3000东 门'],
    [-57.31, -39.5, -pi / 2, '五 星 百 货\u3000★\u3000西 门'],
    [-31.5, -52.27, pi, '五 星 百 货\u3000★\u3000北 门'],
    [-34.5, -25.69, 0, '五 星 百 货\u3000★\u3000南 门'],
    [-17, -25.69, 0, '2F\u3000空 中 连 廊'],
  ] as const) {
    const upper = x === -17;
    const y = upper ? 7.72 : 3.64;
    cube(iron, x, y, z, 8.36, 1.21, 0.44, yaw);
    quad(board(name), x + 0.23 * Math.sin(yaw), y, z + 0.23 * Math.cos(yaw), 8.25, 1.11, yaw);
    cube(warm, x, y - 0.72, z, 8.5, 0.053, 0.68, yaw);
  }
  for (const l of links) {
    const { x, z, dx, dz, width, y } = l;
    if (z === 0) continue;
    const a = dx ? 0 : pi / 2;
    const dir = Math.sign(dx + dz);
    for (const s of [-1, 1]) {
      const ox = x + dz * s * (width / 2 - 0.035);
      const oz = z + dx * s * (width / 2 - 0.035);
      for (let i = 0; i < 13; i++) cube(chrome, ox + i * dx, y + i * 0.375 + 0.48, oz + i * dz, 0.061, 0.94, 0.061);
      for (const elev of [0.18, 0.93]) {
        const bar = new T.BoxGeometry(12.81, 0.07, 0.07);
        if (dx) bar.rotateZ(dir * Math.atan(0.375));
        else bar.rotateZ(-dir * Math.atan(0.375)).rotateY(a);
        put(bar.translate(ox + dx * 6, y + elev + 0.02, oz + dz * 6), elev > 0.5 ? warm : iron);
      }
    }
    const heading = Math.atan2(-dx, -dz);
    const bx = x + dx;
    const bz = z + dz;
    if (z !== -14 && x !== 36) {
      cube(black, bx, y + 3.18, bz, 3.38, 0.62, 0.15, heading);
      quad(
        board(y > 0 ? '↑\u30003F\u3000天台金库' : '↑\u30002F\u3000环廊', '#123632', '#91fff5'),
        bx - 0.085 * dx,
        y + 3.18,
        bz - 0.085 * dz,
        3.31,
        0.55,
        heading,
      );
    }
  }
  // Atrium chandelier, lit concentric rings.
  for (let i = 0; i < 4; i++) {
    const r = 1.25 + i * 0.52;
    put(
      new T.TorusGeometry(r, 0.069, 6, 46).rotateX(pi * 0.5).translate(-35, 6.3 + i * 0.6, -39),
      i % 2 ? lamp : warm,
    );
  }
  for (const x of [-39, -35, -31]) cube(iron, x, 9.6, -39, 0.14, 0.18, 9);
  for (let i = 0; i < 4; i++) cube(chrome, -33, 9.72, -43.5 + i * 3, 26, 0.15, 0.09);
  cube(glass, -33, 9.76, -39, 25.9, 0.047, 8.94);
  pool(-35, 0.04, -39, 17, 16, '#ffab43');
  for (const f of [-1, 1]) {
    quad(
      board('P\u3000五 星 街 停 车 场', '#163646', '#8de6ff'),
      26,
      3.76,
      -16 + f * 6.08,
      8,
      0.68,
      f > 0 ? 0 : pi,
    );
    cube(blue, 26, 3.36, -16 + f * 6.09, 8, 0.05, 0.08);
  }
  for (let x = 14; x < 42; x += 6) cube(cream, x, 0.015, -15, 0.11, 0.02, 6.6);
  for (let x = 13; x < 42; x += 5) cube(lamp, x, 4.09, -15, 0.19, 0.05, 3.57);
  const carPaint = [std('#863d31'), std('#c2c7c1'), std('#354552')];
  return (s: Solid) => {
    const { x, y, z, w, h, d, type } = s;
    if (type === 'marketHall') {
      cube(iron, x, y + h * 0.5, z, w, h, d);
      for (let i = 0; i < Math.floor(w); i++) cube(i % 2 ? slate : chrome, x - w / 2 + i + 0.5, y + h, z, 1.03, 0.1, d);
      for (const side of [-1, 1]) {
        cube(lamp, x, y - 0.062, z + side * (d / 2 - 0.42), w, 0.052, 0.12);
        quad(
          board(x < -70 ? '青 云 菜 市' : '柳 堤 码 头', '#12543f', '#f8ffed'),
          x,
          y + 0.19,
          z + side * (d / 2 + 0.06),
          8.27,
          1.41,
          side < 0 ? pi : 0,
        );
      }
    } else if (type === 'bus') {
      const a = w > d ? 0 : pi / 2;
      cube(cream, x, 1.94, z, 10.4, 3.06, 2.91, a);
      cube(black, x, 2.33, z, 10.43, 1.43, 2.94, a);
      cube(iron, x, 1.14, z, 10.48, 0.5, 2.97, a);
      cube(blue, x, 1.45, z, 10.54, 0.11, 2.98, a);
      for (const side of [-1, 1]) {
        const u = x + side * (w > d ? 5.26 : 0);
        const v = z - side * (d > w ? 5.26 : 0);
        quad(
          board('五星街\u3000·\u3000江滨公园', '#151518', '#ffd477'),
          u,
          3.12,
          v,
          2.35,
          0.4,
          a + (side * pi) / 2,
        );
        for (let i = -4; i <= 4; i++) {
          const xx = x + (w > d ? i * 1.06 : side * 1.49);
          const zz = z + (w > d ? side * 1.49 : -i * 1.06);
          cube(chrome, xx, 2.32, zz, 0.087, 1.36, 0.055, a);
        }
        for (const e of [-1, 1]) {
          const xx = x + (w > d ? e * 3.63 : side * 1.42);
          const zz = z + (w > d ? side * 1.42 : -e * 3.63);
          put(
            new T.CylinderGeometry(0.54, 0.54, 0.31, 16)
              .rotateX(pi / 2)
              .rotateY(a)
              .translate(xx, 0.56, zz),
            black,
          );
          put(
            new T.CylinderGeometry(0.31, 0.31, 0.35, 16)
              .rotateX(pi / 2)
              .rotateY(a)
              .translate(xx, 0.56, zz),
            chrome,
          );
        }
      }
    } else if (type === 'freight') {
      const mat = carPaint[Math.floor(Math.abs(x)) % 3];
      cube(mat, x, 1.32, z, w, 2.64, d);
      for (let i = 0; i < 21; i++) cube(mat, x + (0.046 * i - 0.46) * w, 1.31, z, 0.134, 2.41, d + 0.091);
      for (const side of [-1, 1]) {
        for (const e of [-1, 1]) cube(iron, x + side * (w / 2 - 0.054), 1.32, z + e * 1.23, 0.135, 2.65, 0.14);
        quad(
          board(`LIU  ·  ${String(Math.abs(x) * 1357)}`, '#1f343e', '#d4d4be'),
          x,
          2.07,
          z + side * 1.321,
          2.12,
          0.48,
          side < 0 ? pi : 0,
        );
      }
    } else if (type === 'planter') {
      cube(iron, x, 0.36, z, w, 0.72, d);
      cube(chrome, x, 0.705, z, w + 0.16, 0.092, d + 0.1);
      cube(brass, x, 0.21, z, w + 0.08, 0.061, d + 0.08);
      for (let i = 0; i < 16; i++) cube(i % 2 ? iron : slate, x - 3.75 + i * 0.49, 0.791, z, 0.451, 0.11, 3.23);
    } else if (type === 'mallWall') {
      const along = w > d;
      const span = Math.max(w, d);
      cube(iron, x, y + h / 2, z, w, h, d);
      for (let level = y; level < y + h - 0.5; level += 4.5) {
        const n = Math.max(1, Math.round(span / 6.9));
        for (const f of [-1, 1]) {
          const yaw = along ? (f === 1 ? 0 : pi) : (f * pi) / 2;
          for (let i = 0; i < n; i++) {
            const k = Math.floor(rnd() * 4);
            const u = (span / n) * (i + 0.5) - span * 0.5;
            const xx = x + (along ? u : (w / 2 + 0.031) * f);
            const zz = z + (along ? (d / 2 + 0.031) * f : u);
            quad(
              stores,
              xx,
              level + 2.02,
              zz,
              span / n - 0.12,
              3.96,
              yaw,
              0.492,
              0.49,
              0.004 + (k % 2) * 0.5,
              k < 2 ? 0.505 : 0.005,
            );
          }
        }
        cube(brass, x, level + 4.19, z, w + 0.14, 0.34, d + 0.14);
        cube(warm, x, level + 4.04, z, w + 0.19, 0.04, d + 0.19);
      }
    } else if (type === 'slab' || type === 'podium') {
      cube(type === 'podium' ? slate : iron, x, y + h * 0.5, z, w, h, d);
      horizontal(x, y + h + 0.009, z, w, d);
      cube(y > 6 ? warm : blue, x, y + h - 0.17, z, w + 0.024, 0.044, d + 0.024);
      if (type === 'podium') {
        for (const f of [-1, 1]) {
          for (let i = 0; i < 6; i++) {
            const k = i % 4;
            quad(
              stores,
              x - w / 2 + (w / 6) * (i + 0.5),
              2.01,
              z + f * (d / 2 + 0.025),
              w / 6 - 0.095,
              3.92,
              f < 0 ? pi : 0,
              0.493,
              0.49,
              0.003 + (k % 2) * 0.5,
              k < 2 ? 0.505 : 0.005,
            );
          }
        }
      }
    } else if (type === 'rail') {
      cube(glass, x, y + 0.48, z, w, 0.91, d);
      cube(chrome, x, y + 0.98, z, w + 0.014, 0.07, d + 0.014);
      const n = Math.ceil(Math.max(w, d) / 2);
      for (let i = 0; i <= n; i++) cube(
          iron,
          x + (w > d ? w * (i / n - 0.5) : 0),
          y + 0.5,
          z + (d > w ? d * (i / n - 0.5) : 0),
          0.061,
          1,
          0.061,
        );
    } else if (type === 'stair') {
      cube(slate, x, y + h * 0.5, z, w, h, d);
      cube(chrome, x, y + h - 0.015, z, w + 0.008, 0.023, d + 0.008);
    } else if (type === 'pier') {
      cube(cream, x, y + h * 0.5, z, w, h, d);
      for (let b = y; b < y + h; b += 4.5) {
        cube(iron, x, b + 0.55, z, w + 0.06, 1.1, d + 0.06);
        cube(warm, x, b + 1.12, z, w + 0.07, 0.06, d + 0.07);
      }
    } else if (type === 'vent') {
      cube(chrome, x, y + h * 0.5, z, w, h, d);
      for (let i = 0; i < 9; i++) cube(iron, x, y + (h * (i + 1)) / 10, z, w * 0.86, 0.059, d + 0.03);
      put(new T.CylinderGeometry(0.71, 0.71, 0.14, 22).translate(x, y + h + 0.068, z), black);
    } else if (type === 'car') {
      const mat = carPaint[Math.abs(Math.round(x)) % 3];
      cube(mat, x, 0.71, z, w, 0.71, d);
      cube(black, x + 0.12, 1.25, z, w * 0.57, 0.52, d * 0.92);
      cube(mat, x + 0.12, 1.54, z, w * 0.6, 0.08, d * 0.96);
      for (const f of [-1, 1]) for (const e of [-1, 1]) {
          cube(f === 1 ? lamp : red, x + f * w * 0.5, 0.74, z + e * 0.71, 0.05, 0.19, 0.45);
          put(
            new T.CylinderGeometry(0.34, 0.34, 0.28, 18)
              .rotateX(pi / 2)
              .translate(x + f * 1.52, 0.38, z + e * 0.966),
            black,
          );
          put(
            new T.CylinderGeometry(0.19, 0.19, 0.31, 14)
              .rotateX(pi / 2)
              .translate(x + f * 1.52, 0.38, z + e * 0.966),
            chrome,
          );
        }
    } else if (type === 'island') {
      cube(black, x, 0.68, z, w, 1.36, d);
      cube(warm, x, 1.3, z, w + 0.02, 0.04, d + 0.02);
      for (let i = 0; i < 3; i++) put(new T.OctahedronGeometry(0.78).rotateY(i * 0.72).translate(x, 2.12 + i * 0.33, z), brass);
    } else if (type === 'counter' || type === 'shelf') {
      cube(black, x, y + h * 0.36, z, w, h * 0.72, d);
      cube(glass, x, y + h * 0.84, z, w, 0.34 * h, d);
      cube(glass, x, y + h, z, w + 0.03, 0.052, d + 0.03);
      cube(warm, x, y + h - 0.032, z, w + 0.047, 0.022, d + 0.045);
      for (let i = 0; i < 7; i++) cube(
          i % 2 ? warm : chrome,
          x + (w > d ? w : 0) * (0.12 * i - 0.36),
          y + h * 0.8,
          z + (w < d ? d : 0) * (0.12 * i - 0.36),
          0.21,
          0.19,
          0.19,
        );
    } else return false;
    return true;
  };
}
