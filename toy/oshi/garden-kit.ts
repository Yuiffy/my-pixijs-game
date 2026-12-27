import * as T from 'three';
import { basic, paint, std } from './materials';
import { segment } from './street';
import type { mall } from './mall';

const pi = Math.PI;
type V = [number, number, number];
export function gardenKit(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const ash = std('#938e82');
  const pale = std('#ded8bc');
  const stone = std('#b8bbb2');
  const clay = std('#a24b33');
  const wall = std('#ebd5a1');
  const brick = std('#474e51');
  const wood = std('#683021');
  const red = std('#ab3622');
  const rail = std('#815235');
  const tile = std('#2a3e42');
  const rib = std('#536466');
  const dark = std('#25272e');
  const gold = std('#b58946');
  const teal = std('#226961');
  const rim = basic('#ffdb96');
  const glow = basic('#fff5be');
  const amber = basic('#ff5427');
  const light = basic('#ffac54');
  const rod = (m: T.Material, p: V, q: V, r: number, end = r) => put(segment(...p, ...q, r, end), m);
  const pole = (m: T.Material, x: number, y: number, z: number, h: number, r: number, top = r) => {
    put(new T.CylinderGeometry(top, r, h, 10).translate(x, y + h / 2, z), m);
  };
  function lamp(x: number, y: number, z: number, s = 1) {
    pole(dark, x, y, z, s * 0.58, s * 0.025);
    put(new T.SphereGeometry(0.36 * s, 10, 6).scale(1.08, 1, 1.08).translate(x, y, z), amber);
    for (const k of [-1, 1]) pole(gold, x, y + 0.302 * s * k - 0.04 * s, z, s * 0.09, s * 0.231);
    pole(light, x, y - s * 0.61, z, s * 0.26, s * 0.055, s * 0.034);
    for (let j = 0; j < 10; j++) {
      const a = (j * pi) / 5;
      const dx = s * Math.cos(a);
      const dz = s * Math.sin(a);
      for (const f of [-1, 1]) rod(light, [x + 0.39 * dx, y, z + 0.39 * dz], [x + 0.19 * dx, y + f * 0.31 * s, z + 0.19 * dz], 0.012 * s);
    }
    pool(x, 0.032, z, s * 5, s * 5, '#ff8020');
  }
  const plaques = new Map<string, T.MeshBasicMaterial>();
  const plank = (text: string, w: number, h: number, base: string, color: string, vertical: boolean) => {
    const key = text + base + color + vertical;
    let m = plaques.get(key);
    if (m) return m;
    const W = vertical ? 128 : Math.min(1024, Math.max(384, Math.round((160 * w) / h)));
    const H = vertical ? 768 : 160;
    const art = paint(W, H, (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = color;
      c.globalAlpha = 0.66;
      c.lineWidth = 3;
      c.strokeRect(5, 5, W - 10, H - 10);
      c.lineWidth = 1.4;
      c.strokeRect(11, 11, W - 22, H - 22);
      for (const u of [10, W - 24]) for (const v of [10, H - 24]) c.strokeRect(u, v, 14, 14);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.globalAlpha = 1;
      c.shadowBlur = 6;
      c.shadowColor = '#ffb53573';
      c.fillStyle = color;
      c.font = 'bold 105px STKaiti,KaiTi,SimSun,serif';
      const letters = Array.from(text);
      if (vertical) {
        const d = (H - 55) / letters.length;
        c.font = `bold ${Math.min(89, Math.round(d * 0.93))}px KaiTi,SimSun,serif`;
        letters.forEach((v, i) => c.fillText(v, W / 2, 28 + (i + 0.55) * d, W * 0.8));
      } else {
        const step = Math.min(140, (W - 64) / letters.length);
        letters.forEach((v, i) => c.fillText(v, W / 2 + (i - letters.length * 0.5 + 0.5) * step, 85, step * 0.93));
      }
    });
    m = basic('#fff', art);
    plaques.set(key, m);
    return m;
  };
  function board(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw = 0,
    base = '#221c1c',
    color = '#ffcc66',
  ) {
    cube(wood, x, y, z, w + 0.13, h + 0.15, 0.14, yaw);
    quad(plank(text, w, h, base, color, h > w), x + 0.079 * Math.sin(yaw), y, z + 0.079 * Math.cos(yaw), w, h, yaw);
  }
  function lattice(x: number, y: number, z: number, w: number, h: number, yaw = 0) {
    const at = (u: number, v: number, a: number, b: number, m = wood) => cube(
        m,
        x + Math.cos(yaw) * u + 0.06 * Math.sin(yaw),
        y + v,
        z - Math.sin(yaw) * u + 0.06 * Math.cos(yaw),
        a,
        b,
        0.11,
        yaw,
      );
    cube(brick, x, y, z, w, h, 0.12, yaw);
    for (const d of [-1, 1]) {
      at(d * w * 0.48, 0, 0.085, h);
      at(0, d * h * 0.48, w, 0.085);
      at(0, d * h * 0.35, w, 0.044);
      at(d * w * 0.28, 0, 0.038, h);
      at(d * w * 0.19, 0, 0.041, h * 0.36);
      at(0, d * h * 0.18, w * 0.41, 0.043);
      at(d * w * 0.34, 0, w * 0.29, 0.038);
      for (const k of [-1, 1]) {
        at(d * w * 0.1, k * h * 0.26, 0.046, h * 0.175);
        at(d * w * 0.39, k * h * 0.28, 0.045, h * 0.157);
        at(d * w * 0.39, k * h * 0.2, 0.161, h * 0.027);
      }
    }
  }
  // Sample both the ridge and the concave pitch. Quad strips meet on
  // hips, leaving a dark timber ceiling and a continuous raised eave.
  function canopy(x: number, y: number, z: number, w: number, d: number, h: number, colour = tile, yaw = 0) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const to = (u: number, v: number, t: number): V => [x + c * u + s * t, y + v, z - s * u + c * t];
    const lift = (u: number) => Math.abs(u) ** 4 * 0.47 * Math.min(d / 4, 1.24);
    const ridge = Math.max(w * 0.25, w * 0.5 - d * 0.25);
    const at = (u: number, t: number, k: number) => to(
        u * (w / 2 + (ridge - w / 2) * t),
        h * (t * 0.47 + t * t * 0.53) + lift(u) * (1 - 0.65 * t),
        ((k * d) / 2) * (1 - t),
      );
    const vs: number[] = [];
    function face(a: V, b: V, q: V, e: V) {
      vs.push(...a, ...b, ...e, ...e, ...b, ...q);
    }
    const n = Math.max(10, Math.round(w * 2.4));
    for (const k of [1, -1]) {
      for (let j = 0; j < n; j++) {
        const u = (2 * j) / n - 1;
        const v = (2 * (j + 1)) / n - 1;
        for (let i = 0; i < 4; i++) {
          const t = i / 4;
          const q = (i + 1) / 4;
          face(at(u, t, k), at(v, t, k), at(v, q, k), at(u, q, k));
        }
        const a = at(u, 0, k);
        const b = at(v, 0, k);
        rod(rib, a, b, 0.116);
        rod(wood, [a[0], a[1] - 0.153, a[2]], [b[0], b[1] - 0.153, b[2]], 0.083);
        if (j % 2 === 0) rod(gold, [a[0], a[1] - 0.073, a[2]], [b[0], b[1] - 0.073, b[2]], 0.025);
        const m = at(u, 0.41, k);
        rod(rib, at(u, 0, k), m, 0.048, 0.039);
        rod(rib, m, at(u, 1, k), 0.039);
      }
      for (const f of [1, -1]) {
        for (let i = 0; i < 4; i++) {
          const a = i / 4;
          const b = (i + 1) / 4;
          const p = at(f, a, k);
          const q = at(f, b, k);
          face(p, q, at(f, b, 0), at(f, a, 0));
          rod(rib, p, q, 0.142);
        }
        const p = at(f, 0, k);
        rod(rib, p, at(f, 0, 0), 0.13);
        rod(rib, p, to(f * (w / 2 + 0.21), lift(1) + 0.29, k * (d / 2 + 0.09)), 0.16, 0.048);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vs, 3));
    g.computeVertexNormals();
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((vs.length / 3) * 2), 2));
    const m = colour.clone();
    m.side = T.DoubleSide;
    put(g, m);
    cube(wood, x, y - 0.089, z, w - 0.86, 0.18, d - 0.78, yaw);
    cube(teal, x, y - 0.284, z, w - 1.32, 0.23, d - 1.28, yaw);
    cube(gold, x, y - 0.427, z, w - 1.24, 0.068, d - 1.21, yaw);
    rod(brick, to(-ridge, h + 0.064, 0), to(ridge, h + 0.064, 0), 0.18);
    for (const k of [-1, 1]) {
      rod(rib, to(k * ridge, h + 0.068, 0), to(k * (ridge + 0.38), h + 0.49, 0), 0.177, 0.1);
      for (let j = 0; j <= Math.floor(w - 2); j++) {
        const u = (w - 2) * (j / Math.floor(w - 2) - 0.5);
        cube(red, ...to(u, -0.305, k * (d / 2 - 0.57)), 0.13, 0.3, 0.55, yaw);
      }
    }
  }
  return {
    cube,
    quad,
    pool,
    put,
    rod,
    pole,
    board,
    lamp,
    lattice,
    canopy,
    ash,
    pale,
    stone,
    clay,
    wall,
    brick,
    wood,
    red,
    rail,
    tile,
    rib,
    dark,
    gold,
    teal,
    rim,
    glow,
    amber,
    light,
  };
}
export type GardenKit = ReturnType<typeof gardenKit>;
