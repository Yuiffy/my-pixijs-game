import { F, half, pi, type StudioBuild, type XYZ } from "./studioBuild";
import { stock } from "./studioSigns";

const { old, brass, steel, dark } = stock;

export function wire(b: StudioBuild, a: XYZ, end: XYZ, drop: number, radius = 0.012, color = 0x191a1c) {
  let v = a;
  for (let i = 1; i <= 10; i++) {
    const t = i * 0.1;
    const u: XYZ = [
      a[0] * (1 - t) + end[0] * t,
      a[1] * (1 - t) + end[1] * t - drop * 4 * t * (1 - t),
      a[2] * (1 - t) + end[2] * t,
    ];
    b.rod(v, u, radius, color);
    v = u;
  }
}

export function lantern(b: StudioBuild, x: number, y: number, z: number, size: number, roof: number) {
  const cap = 0.29 * size;
  const w = 0.643 * size;
  b.cyl(x, (y + roof) / 2, z, 0.011, roof - y, dark, F.metal);
  b.ball(x, y, z, w, 0.578 * size, w, 0xd13617, F.lantern);
  // Bent ribs follow the envelope of the red paper.
  for (let i = 0; i < 8; i++) b.rim(x, y, z, 0.662 * size, 0.587 * size, 0xc54617, F.cloth, (i * pi) / 8);
  for (const side of [-1, 1]) {
    b.cyl(x, y + side * cap, z, 0.116 * size, 0.065 * size, old, F.wood);
    b.cyl(x, y + side * (cap - 0.016), z, 0.123 * size, 0.027 * size, brass, F.metal);
  }
  b.cyl(x, y - 0.412 * size, z, 0.035 * size, 0.191 * size, 0xd32616, F.cloth, 0, 0, 0, true);
  b.cyl(x, y - 0.361 * size, z, 0.029 * size, 0.061 * size, brass, F.metal);
  b.glow(x, y, z - 0.319 * size, w * 3.5, w * 3.38, 0xfc4919, 0.48);
}

export function drain(b: StudioBuild, side: number, radius: number, z: number, d: number) {
  const x = (radius - 0.237) * side;
  b.box(x, 0.004, z, 0.247, 0.008, d, 0x2d3534, F.glass);
  b.box(x + side * 0.187, 0.034, z, 0.14, 0.068, d, 0x929484, F.plaster);
  for (let i = 0; i < d / 0.113; i++) b.box(x, 0.014, z - d / 2 + i * 0.113, 0.232, 0.026, 0.034, steel, F.metal);
}

export function shutter(
  b: StudioBuild,
  x: number,
  z: number,
  width: number,
  color: number,
  base = 0,
  height = 2.647,
) {
  const side = Math.sign(x);
  const u = x - side * 0.073;
  b.box(x, base + height / 2, z, 0.14, height, width, color, F.metal);
  for (let j = 0; j < height / 0.086; j++) {
    b.box(u, base + 0.048 + 0.086 * j, z, 0.032, 0.021, width, color, F.metal, 0, 0, side * 0.479);
  }
  for (const s of [-1, 1]) b.box(u, base + height / 2, z + (s * width) / 2, 0.077, height, 0.074, dark, F.metal);
  b.box(u, base + 0.083, z, 0.067, 0.093, width, dark, F.metal);
  b.box(u, base + height + 0.065, z, 0.169, 0.183, width + 0.096, 0x6c726a, F.metal);
}

export function apartment(
  b: StudioBuild,
  side: number,
  r: number,
  z: number,
  width: number,
  y: number,
  warm: number,
) {
  const x = side * (r - 0.051);
  const glass = 0x344755;
  b.box(x, y, z, 0.128, 1.56, width, old, F.wood);
  b.box(x - 0.07 * side, y, z, 0.027, 1.432, width - 0.132, warm || glass, warm ? F.safe : F.glass);
  for (let j = 1; j < 4; j++) b.box(x - 0.116 * side, y, z + (width * (j - 2)) / 4, 0.087, 1.439, 0.034, dark, F.metal);
  b.box(x - 0.116 * side, y + 0.32, z, 0.083, 0.036, width, dark, F.metal);
  b.box(x - 0.083 * side, y - 0.813, z, 0.376, 0.137, width + 0.192, 0x7e8073, F.plaster);
  b.box(x - 0.083 * side, y + 0.868, z, 0.427, 0.128, width + 0.329, 0x877c71, F.plaster);
  for (let j = 0; j < 9; j++) b.cyl(x - 0.253 * side, y - 0.363, z + (width * (j - 4)) / 8, 0.013, 0.784, 0x4b4c46, F.metal);
  b.rod(
    [x - 0.253 * side, y + 0.021, z - width / 2],
    [x - 0.253 * side, y + 0.021, z + width / 2],
    0.031,
    0x5c645b,
  );
}

export function compressor(b: StudioBuild, side: number, r: number, z: number, y: number) {
  const x = side * (r - 0.271);
  const face = x - 0.21 * side;
  b.box(x, y, z, 0.42, 0.621, 0.946, 0xb9b49a, F.metal);
  b.cyl(face, y, z - 0.109, 0.244, 0.019, 0x362f29, F.metal, half, half);
  for (let j = 1; j < 5; j++) b.rim(face - side * 0.032, y, z - 0.109, j * 0.108, j * 0.108, steel, F.metal, half);
  for (const s of [-1, 1]) {
    b.box(x, y - 0.349, z - s * 0.324, 0.581, 0.058, 0.057, old, F.metal);
    b.rod([side * r, y - 0.707, z - s * 0.324], [x, y - 0.347, z - s * 0.324], 0.026, old);
    b.box(face - side * 0.044, y, z - 0.109, 0.019, 0.538, 0.019, steel, F.metal, 0, s * 0.624);
  }
  b.box(face, y + 0.207, z + 0.283, 0.021, 0.043, 0.213, 0x76563d);
}

export function conduit(b: StudioBuild, side: number, r: number, z: number, h: number) {
  const x = side * (r - 0.081);
  b.cyl(x, h / 2, z, 0.058, h, 0x6e7868, F.metal);
  for (let j = 0; j < h / 1.216; j++) {
    const y = 0.514 + j * 1.216;
    b.cyl(x, y, z, 0.074, 0.075, dark, F.metal);
    b.box(x + side * 0.065, y, z, 0.109, 0.062, 0.257, steel, F.metal);
  }
}

export function remnants(b: StudioBuild, x: number, z: number, seed: number) {
  for (let i = 0; i < 49; i++) {
    const yaw = (i + seed) * 2.39;
    const d = 0.034 * i;
    const u = x + Math.sin(yaw) * d;
    const v = z + Math.cos(yaw) * d;
    b.box(
      u,
      0.004,
      v,
      0.023,
      0.005,
      0.058,
      [0xbf2315, 0xb34432, 0x872719, 0xc29c57][i % 4],
      F.cloth,
      i * 0.342,
      0.087 * Math.sin(i * 0.73),
    );
  }
}
