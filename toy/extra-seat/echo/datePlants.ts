import * as T from "three";
import { pi } from "./art";
import { Kit, ceramic, leaf, metal, palette as p, plaster, wood } from "./dateKit";

function cutLeaf() {
  const shape = new T.BufferGeometry();
  // Folded midrib and curling tip. Let the rasterizer shade both faces.
  shape.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        0, 0, 0, -0.47, 0.055, 0.27, 0.47, 0.055, 0.27, 0, 0.147, 0.42, -0.4, 0.094, 0.64, 0.366, 0.104,
        0.68, 0, 0.018, 1,
      ],
      3,
    ),
  );
  const top = [0, 1, 3, 0, 3, 2, 1, 4, 3, 2, 3, 5, 4, 6, 3, 5, 3, 6];
  shape.setIndex(top);
  shape.userData.foliage=true;
  // Both windings use the same broad upper leaf shading.
  shape.setAttribute(
    "normal",
    new T.Float32BufferAttribute(
      [
        0, 0.96, -0.26, -0.36, 0.92, -0.08, 0.36, 0.92, -0.08, 0, 1, 0, -0.38, 0.91, 0.08, 0.38, 0.91,
        0.08, 0, 0.94, 0.36,
      ],
      3,
    ),
  );
  return shape;
}
const blade = cutLeaf();
const foliage = [0x327551, 0x204e43, 0x40845d, 0x496937, 0x849744, 0x446347, 0x789755];
const blossoms = [0xffbfb0, 0xffdac2, 0xf58876, 0xef715a, 0xdf464e, 0xd65464, 0xf5c9bc];
export function herbs(k: Kit, x: number, y: number, z: number, r: number, n: number) {
  for (let j = 0; j < n; j++) {
    const angle = k.random() * pi * 2;
    const len = r * (0.37 + 0.75 * k.random());
    const tilt = -0.05 - k.random() * 1.12;
    const gap = r * 0.16 * k.random();
    k.shape(
      blade,
      x + gap * Math.sin(angle),
      y,
      z + gap * Math.cos(angle),
      len * (0.12 + 0.24 * k.random()),
      len,
      len,
      k.pick(foliage),
      leaf,
      k.rot(angle, tilt, k.random() - 0.5),
    );
  }
}
function rose(k: Kit, x: number, y: number, z: number, r: number, tint: number) {
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4;
    const l = r * (0.35 + 0.084 * i);
    k.shape(
      blade,
      x,
      y,
      z,
      l * 1.33,
      l,
      l,
      tint,
      ceramic,
      k.rot(angle, -1.19 + i * 0.118, k.random() * 0.4),
    );
  }
  k.bud(x, y + r * 0.3, z, r * 0.53, r * 0.63, r * 0.54, tint, ceramic);
}
export function posy(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  count: number,
  tone = 0,
) {
  herbs(k, x, y, z, r * 1.9, Math.max(7, count));
  const tint = tone || k.pick(blossoms);
  for (let j = 0; j < count; j++) {
    const angle = j * 2.398;
    const offset = r * Math.sqrt(j / count);
    const px = x + Math.sin(angle) * offset;
    const pz = z + Math.cos(angle) * offset;
    const elevation = y + h * (1.04 - (j / count) * 0.27 + 0.19 * k.random());
    k.pipe(x, y, z, px, elevation, pz, h * 0.012, 0x415e2c, leaf);
    rose(k, px, elevation, pz, Math.min(r * 0.39, h * 0.3), k.random() > 0.8 ? k.pick(blossoms) : tint);
  }
}
export function potted(k: Kit, x: number, z: number) {
  k.pot(x, 0.343, z, 0.326, 0.676, p.teal, ceramic);
  k.cyl(x, 0.647, z, 0.34, 0.062, p.brass, metal);
  k.cyl(x, 0.68, z, 0.297, 0.041, p.rosewood, plaster);
  k.shadow(x, z, 1.37, 1.34, 0.85);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const d = 0.17 + 0.19 * k.random();
    const u = x + d * Math.sin(a);
    const v = z + d * Math.cos(a);
    const h = 1.01 + 0.61 * k.random();
    const len = 0.3 + 0.31 * k.random();
    k.pipe(x, 0.654, z, u, h, v, 0.01, 0x56733e, leaf);
    k.shape(
      blade,
      u,
      h,
      v,
      0.24,
      len,
      len,
      k.pick(foliage),
      leaf,
      k.rot(a, -0.54 + k.random() * 0.7, k.random() - 0.5),
    );
    k.shape(
      blade,
      u,
      h,
      v,
      0.22,
      len * 0.85,
      len * 0.85,
      k.pick(foliage),
      leaf,
      k.rot(a + 1.12, -1.22, 0.24),
    );
  }
  herbs(k, x, 0.691, z, 0.41, 22);
}

export function planter(k: Kit, x: number, z: number, w: number, d: number, tall: boolean) {
  const narrow = Math.min(w, d);
  const wide = Math.max(w, d);
  const angle = w > d ? 0 : pi / 2;
  const f = k.frame(x, z, angle);
  const stone = 0x506769;
  f.box(0, 0.35, 0, wide, 0.584, narrow, stone, plaster);
  f.box(0, 0.083, 0, wide - 0.125, 0.15, narrow - 0.089, p.iron, metal);
  f.box(0, 0.627, 0, wide - 0.091, 0.054, narrow - 0.069, p.rosewood, wood);
  for (const side of [-1, 1]) {
    f.box(0, 0.64, (narrow * 0.5 - 0.04) * side, wide, 0.069, 0.087, p.brass, metal);
    f.box((wide * 0.5 - 0.04) * side, 0.64, 0, 0.086, 0.067, narrow, p.brass, metal);
  }
  const count = Math.floor(wide / 0.376);
  for (let j = 0; j < count; j++) {
    const [xx, zz] = f.point(((j + 0.5) / count - 0.5) * (wide - 0.17), 0.16 * (j % 2 ? 1 : -1));
    if (j % 3 === 1 && !tall) posy(k, xx, 0.65, zz, 0.196, 0.31, 6);
    else herbs(k, xx, 0.65, zz, 0.386 + k.random() * 0.23, 15);
  }
  k.shadow(x, z, w * 1.55, d * 1.63, 0.88);
  if (!tall) return;
  for (let j = 0; j < 2; j++) {
    const [xx, zz] = f.point((j - 0.5) * 1.47, 0);
    const top = 2.19 + k.random() * 0.47;
    const tipX = xx + 0.24 * k.random() - 0.12;
    const tipZ = zz + 0.25 * k.random() - 0.12;
    k.pipe(xx, 0.61, zz, tipX, top, tipZ, 0.063, p.rosewood, wood);
    for (let v = 0; v < 12; v++) {
      const a = v * 2.4;
      const r = 0.18 + 0.44 * k.random();
      const tx = tipX + r * Math.sin(a);
      const tz = tipZ + r * Math.cos(a);
      const height = top + (k.random() - 0.32) * 0.68;
      k.pipe(tipX, top - 0.54, tipZ, tx, height, tz, 0.017, p.rosewood, wood);
      herbs(k, tx, height, tz, 0.437, 27);
      if (v % 2 === 0) rose(k, tx + 0.11, height + 0.15, tz - 0.16, 0.118, p.coral);
    }
    for (let i = 0; i < 22; i++) {
      const a = i * 0.84;
      const tx = xx + 0.091 * Math.sin(a);
      const tz = zz + 0.09 * Math.cos(a);
      k.bud(tx, 0.721 + i * 0.064, tz, 0.03, 0.041, 0.03, p.cream, 4);
    }
    k.light(xx, zz, 0xffc470, 2.83, 0.4);
    k.glow(xx, 1.31, zz, 0xffb752, 1.84, 2.14, 0.12);
  }
}
