import * as T from 'three';
import type { mall } from './mall';
import { std, basic, paint } from './materials';
import { shafts, shaftHalfWidth as h, zoneTint } from './underground-plan';

const pi = Math.PI;
type Build = Parameters<typeof mall>;
export function staircases(
  cube: Build[0],
  quad: Build[1],
  pool: Build[2],
  put: Build[3],
  black: T.Material,
  steel: T.Material,
  white: T.Material,
  stained: T.Material,
) {
  const trim = std('#a5b5b7');
  const pale = std('#92a5ab');
  const stone = std('#bed0cc');
  const rail = std('#686c74');
  const antiSlip = std('#40474b');
  const brass = basic('#ffca6e');
  const glass = basic(
    '#ffffff',
    paint(512, 128, (c, w, d) => {
      const g = c.createLinearGradient(0, 0, 82, d);
      g.addColorStop(0, '#7d999d');
      g.addColorStop(0.47, '#456978');
      g.addColorStop(0.5, '#567581');
      g.addColorStop(1, '#233b4b');
      c.fillStyle = g;
      c.fillRect(0, 0, w, d);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = '#b8c8ca';
        c.fillRect(i * 64, 0, 2, d);
        c.fillStyle = '#eff8f767';
        c.fillRect(i * 64 + 3, 0, 2, d);
      }
    }),
  );
  const colors = new Map<string, T.Material>();
  for (const tint of [...Object.values(zoneTint), ...shafts.map((s) => s.color)]) if (!colors.has(tint)) colors.set(tint, basic(tint));
  const lights = shafts.map((s) => colors.get(s.color)!);
  for (const [i, s] of Array.from(shafts.entries())) {
    const { x, z, dx, dz, apron, outline, bottom } = s;
    const yaw = Math.atan2(dx, dz);
    const neon = lights[i];
    for (const run of s.runs) {
      const { x: a, z: b, dx: u, dz: v, y, drop, length } = run;
      const r = Math.atan2(u, v);
      const stairs = Math.round(drop / 0.15);
      const stride = length / stairs;
      for (let j = 0; j < stairs; j++) {
        const t = y - 0.15 * j;
        const f = (j + 0.5) * stride;
        const marked = j === 0 || j === stairs - 1;
        cube(j % 2 === 0 ? pale : stone, a + u * f, t - 0.245, b + v * f, 4.33, 0.486, stride + 0.003, r);
        cube(
          marked ? brass : antiSlip,
          a + u * (f + stride * 0.28),
          t + 0.001,
          b + v * (f + stride * 0.28),
          4.13,
          0.012,
          marked ? 0.085 : 0.037,
          r,
        );
      }
      for (const k of [-1, 1]) {
        const mx = a + (u * length) / 2;
        const mz = b + (v * length) / 2;
        const inner = k * (h - 0.245);
        const bar = (m: T.Material, up: number, w: number, thick: number, inside: number) => {
          const g = new T.BoxGeometry(w, thick, Math.hypot(length, drop))
            .rotateX(Math.atan2(drop, length))
            .rotateY(r)
            .translate(mx + v * inside, y + up - drop * 0.5, mz - u * inside);
          put(g, m);
        };
        bar(trim, 0.985, 0.12, 0.102, inner);
        bar(neon, 0.781, 0.05, 0.047, inner + k * 0.083);
        for (let j = 0.65; j < length; j += 2.16) cube(
            rail,
            a + u * j + v * inner,
            y + 0.85 - (drop * j) / length,
            b + v * j - u * inner,
            0.126,
            0.28,
            0.061,
            r,
          );
      }
    }
    if (apron) {
      const { x: a, z: b } = apron;
      cube(stone, a, -3.146, b, h * 2, 0.288, h * 2);
      // Textured warning bands just before the two changes of grade.
      for (const [u, v] of [
        [-dx, -dz],
        [bottom.dx, bottom.dz],
      ]) {
        for (let j = -7; j <= 7; j++) cube(brass, a + 1.85 * u + 0.245 * j * v, -2.99, b + 1.85 * v - 0.245 * j * u, 0.128, 0.026, 0.12);
      }
      // Continue both outside rails round the landing without a free end
      // that would stick out into the line of sight at a right-angle turn.
      for (const [u, v] of [
        [dx, dz],
        [-bottom.dx, -bottom.dz],
      ]) {
        cube(trim, a + u * (h - 0.245), -2.02, b + v * (h - 0.245), 4.21, 0.1, 0.133, Math.atan2(u, v));
        cube(neon, a + u * (h - 0.16), -2.22, b + v * (h - 0.16), 4.21, 0.05, 0.05, Math.atan2(u, v));
      }
    }
    // Clad the blind back of the upper riser where another B1 hall runs
    // behind an entrance, leaving the street threshold and treads untouched.
    cube(stone, x + dx * 0.15, -3.2, z + dz * 0.15, 2 * h, 5.6, 0.16, yaw);
    // The casing follows the perimeter, leaving only the two open ends.
    for (let j = 1; j < outline.length; j++) {
      if (j === (apron ? 3 : 2)) continue;
      const [a, b] = outline[j];
      const [c, d] = outline[(j + 1) % outline.length];
      const l = Math.abs(c - a) + Math.abs(d - b);
      const cx = (a + c) / 2;
      const cz = (b + d) / 2;
      const dir = s.runs[apron && (j === 2 || j === 4) ? 1 : 0];
      const side = (cx - dir.x) * dir.dz - (cz - dir.z) * dir.dx > 0 ? 1 : -1;
      const u = dir.dz * side;
      const v = -dir.dx * side;
      const out = Math.atan2(u, v);
      quad(stained, cx - 0.142 * u, -2.49, cz - 0.142 * v, l, 6.994, out + pi, l / 6);
      cube(black, cx, 1.047, cz, l + 0.19, 0.1, 0.32, out);
      cube(rail, cx + 0.16 * u, 0.44, cz + 0.16 * v, l, 0.89, 0.072, out);
      quad(glass, cx + 0.199 * u, 0.455, cz + 0.199 * v, l - 0.11, 0.76, out);
      cube(neon, cx, 0.884, cz, l, 0.043, 0.413, out);
      cube(black, cx, 0.09, cz, l, 0.18, 0.412, out);
    }
    const b = bottom;
    cube(steel, b.x + b.dx * 0.11, -1.16, b.z + b.dz * 0.11, 4.6, 2.76, 0.32, Math.atan2(b.dx, b.dz));
    pool(b.x + b.dx * 2, -5.98, b.z + b.dz * 2, 7, 7, s.color);
    cube(black, x, 3.41, z, 4.96, 1.04, 0.36, yaw);
    for (const side of [-1, 1]) {
      const px = x + dz * side * h;
      const pz = z - dx * side * h;
      cube(black, px + dx * 0.12, 1.84, pz + dz * 0.12, 0.28, 3.69, 0.36, yaw);
      cube(neon, px + dx * 0.12, 2.17, pz + dz * 0.12, 0.29, 1.97, 0.21, yaw);
    }
    if (!apron) continue;
    // A shallow ribbed canopy, with the street name readable from the rear.
    cube(steel, x + dx * 2.5, 3.876, z + dz * 2.5, 5.03, 0.18, 5.54, yaw);
    cube(black, x + dx * 5.13, 3.61, z + dz * 5.13, 5.03, 0.52, 0.21, yaw);
    cube(neon, x + dx * 5.13, 3.35, z + dz * 5.13, 5.03, 0.039, 0.23, yaw);
    for (const side of [-1, 1]) {
      const px = x + dz * side * h;
      const pz = z - dx * side * h;
      cube(steel, px + dx * 4.94, 2.39, pz + dz * 4.94, 0.19, 2.78, 0.21, yaw);
      cube(black, px + dx * 2.5 + dz * 0.23 * side, 3.63, pz + dz * 2.5 - dx * 0.23 * side, 0.17, 0.48, 5.42, yaw);
      cube(neon, px + dx * 2.5 + dz * 0.23 * side, 3.39, pz + dz * 2.5 - dx * 0.23 * side, 0.19, 0.053, 5.42, yaw);
      cube(white, x + dx * 2.73 + dz * 1.49 * side, 3.783, z + dz * 2.73 - dx * 1.49 * side, 0.116, 0.054, 4.33, yaw);
    }
    for (let j = 0; j < 9; j++) cube(
        trim,
        x + dx * 2.5 + dz * (j - 4) * 0.589,
        3.97,
        z + dz * 2.5 - dx * (j - 4) * 0.589,
        0.051,
        0.046,
        5.47,
        yaw,
      );
  }
  return lights;
}
