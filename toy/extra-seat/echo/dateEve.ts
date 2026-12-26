import { pi } from "./art";
import { type Kit, lamp, leaf, cloth, metal, palette as p } from "./dateKit";
import { riverX } from "./datePlan";
import { posy } from "./datePlants";

// Red silk, bent bamboo ribs, brass caps and a short tassel. These flank the
// two ends of the walk; the colder middle of the pursuit is left open.
function lantern(k: Kit, x: number, top: number, z: number, size = 1) {
  const y = top - 0.62 * size - (z < 40 ? 0.414 : 0);
  k.pipe(x, top, z, x, y, z, 0.008, 0x60362e);
  k.oval(x, y, z, 0.49 * size, 0.441 * size, 0.49 * size, 0xe53a18, 13);
  const wire = 0xe47937;
  for (let i = 0; i < 12; i++) {
    const f = k.frame(x, z, (i * pi) / 6);
    let a = 0.099;
    let b = -0.195;
    for (let j = 1; j <= 6; j++) {
      const v = -0.195 + 0.065 * j;
      const u = 0.252 * Math.sqrt(1 - (v / 0.216) ** 2);
      f.rod(a * size, y + b * size, 0, u * size, y + v * size, 0, 0.006 * size, wire);
      a = u;
      b = v;
    }
  }
  for (const side of [-1, 1]) {
    k.cyl(x, y + side * 0.198 * size, z, 0.125 * size, 0.04 * size, p.brass, metal);
    k.cyl(x, y + side * 0.223 * size, z, 0.109 * size, 0.013 * size, 0xf7a843, lamp);
  }
  k.pipe(x, y - 0.222 * size, z, x, y - 0.39 * size, z, 0.008, 0x871721);
  k.oval(x, y - 0.32 * size, z, 0.061 * size, 0.076 * size, 0.061 * size, p.brass, metal);
  for (let j = -2; j < 3; j++) {
    k.pipe(
      x + 0.006 * j,
      y - 0.359 * size,
      z,
      x + size * (0.014 * j - 0.023),
      y - size * (0.578 + 0.023 * Math.sin(2.1 * j)),
      z + 0.02 * size,
      0.009,
      0xb01612,
      cloth,
    );
  }
  k.glow(x, y, z - 0.22 * size, 0xff7134, 1.291 * size, 1.284 * size, 0.43);
  k.light(x, z, 0xff8b56, 2.68 * size, 0.45);
}

function tableLamp(k: Kit, x: number, z: number) {
  const h = 0.819;
  k.cyl(x, h, z, 0.097, 0.023, p.charcoal, metal);
  k.cyl(x, h + 0.017, z, 0.087, 0.019, p.brass, metal);
  k.cyl(x, h + 0.124, z, 0.054, 0.184, 0xffc583, lamp);
  k.cyl(x, h + 0.223, z, 0.079, 0.023, p.copper, metal);
  k.cyl(x, h + 0.245, z, 0.044, 0.029, p.brass, metal);
  for (const side of [-1, 1]) {
    k.pipe(x + 0.066 * side, h, z, x + 0.066 * side, h + 0.221, z, 0.007, p.iron);
    k.pipe(x + 0.052 * side, h + 0.221, z, x + 0.052 * side, h + 0.303, z, 0.006, p.brass);
  }
  k.pipe(x - 0.052, h + 0.303, z, x + 0.052, h + 0.303, z, 0.006, p.brass);
  k.light(x, z, 0xffbd75, 2.38, 0.77);
  k.glow(x, h + 0.117, z, 0xffdb83, 0.63, 0.57, 0.38);
}

function parcel(k: Kit, x: number, y: number, z: number, angle: number, tint: number) {
  const f = k.frame(x, z, angle);
  f.box(0, y + 0.154, 0, 0.29, 0.308, 0.148, tint, cloth);
  f.box(0, y + 0.305, 0, 0.28, 0.008, 0.14, 0x392624, cloth);
  for (const s of [-1, 1]) {
    f.box(0, y + 0.167, 0.074 * s, 0.29, 0.289, 0.006, tint, cloth);
    f.box(0, y + 0.29, 0.078 * s, 0.29, 0.012, 0.002, p.brass, metal);
    f.box(0, y + 0.148, 0.079 * s, 0.099, 0.099, 0.003, 0x9c2a23, cloth, 0, 0, pi / 4);
    f.box(0, y + 0.148, 0.082 * s, 0.061, 0.061, 0.003, p.brass, metal, 0, 0, pi / 4);
    let u = 0.072;
    let v = 0.261;
    for (let j = 1; j < 9; j++) {
      const a = (j * pi) / 8;
      const b = 0.072 * Math.cos(a);
      const c = 0.261 + 0.159 * Math.sin(a);
      f.rod(u, y + v, 0.083 * s, b, y + c, 0.083 * s, 0.005, 0xedb771, cloth);
      u = b;
      v = c;
    }
  }
}

// A single stem can be wrapped, as the florist promises. Its paper sleeve
// and cuttings make a different waiting place from the second café.
function flowerCounter(k: Kit) {
  const x = riverX - 9.4;
  const z = 28.25;
  for (const s of [-1, 1]) {
    k.box(x, 0.995, z, 0.261, 0.015, 0.535, 0xe6b79c, cloth, 0.16 * s);
    k.box(x, 1.003, z + 0.025, 0.027, 0.013, 0.522, 0xaa3d48, cloth, 0.16 * s);
  }
  k.pot(x, 1.064, z, 0.08, 0.154, 0x855542, cloth);
  k.pot(x, 1.174, z, 0.15, 0.161, 0xf8cba4, cloth);
  posy(k, x, 1.187, z, 0.109, 0.236, 5, 0xcb3545);
  parcel(k, riverX - 8.145, 0.982, 26.73, -0.06, 0xe3ba7e);
  parcel(k, riverX - 7.796, 0.982, 26.998, 0.21, 0x84382f);
  const tones = [0xcb4341, 0xad2524, 0xffada3, 0xe67a60, 0xffb8ba];
  for (const [u, v, dx, dz] of [
    [-13.63, 25.05, 1.49, 0.69],
    [-12.68, 27.8, 1.33, 1.76],
    [-10.07, 19.48, 0.88, 2.36],
    [-10.24, 26.48, 0.81, 1.32],
  ]) {
    for (let i = 0; i < 22; i++) {
      const px = riverX + u + dx * (k.random() - 0.5) * 1.51;
      const pz = v + dz * (k.random() - 0.5) * 1.54;
      const a = k.random() * pi * 2;
      k.bud(
        px,
        0.009,
        pz,
        0.029 + k.random() * 0.028,
        0.014,
        0.043 + k.random() * 0.031,
        k.pick(tones),
        leaf,
        a,
        0.1,
      );
      if (i % 6 === 0) k.bud(px + 0.023, 0.011, pz - 0.023, 0.031, 0.017, 0.049, 0x968251, leaf, a + 0.13);
    }
  }
}

export function newYearEve(k: Kit) {
  for (const side of [-1, 1]) {
    const x = riverX + side * 2.64;
    lantern(k, x, 3.571, 5.96, 0.91);
    lantern(k, riverX + side * 2.55, 3.569, 14.513, 0.77);
    lantern(k, riverX + side * 2.71, 3.692, 77.46, 1.04);
    for (const u of [7.5, 12.9]) {
      tableLamp(k, riverX + side * u - side * 0.303, 10.045);
    }
    tableLamp(k, riverX + side * 5.64 - side * 0.303, 75.805);
  }
  tableLamp(k, riverX + 14.442, 19.13);
  tableLamp(k, riverX + 14.467, 27.88);
  tableLamp(k, riverX - 4.5, 57.43);
  parcel(k, riverX + 9.62, 0.947, 17.282, pi * 0.5 + 0.05, 0xb5804b);
  parcel(k, riverX + 9.317, 0.947, 17.277, pi * 0.5 - 0.14, 0xe2af75);
  parcel(k, riverX - 3.602, 0.947, 50.915, 0.03, 0xb67b43);
  flowerCounter(k);
}
