import type { Texture } from "three";
import { F, half, print, type StudioBuild } from "./studioBuild";
import { studioSink } from "./studioPlan";
import { proof, stock } from "./studioSigns";

const { old, brass, dark, steel, white } = stock;

// Keep the middle of the bench free for the actual trays and the portrait.
function bench(b: StudioBuild) {
  const z = 18.595;
  const { y } = studioSink;
  b.box(0, 0.406, z, 3.04, 0.801, 1.155, 0x29302b, F.wood);
  b.box(0, y - 0.081, z, 3.283, 0.067, 1.296, 0x7c7e75, F.metal);
  b.box(0, y - 0.025, z, 3.3, 0.05, 1.31, 0x34352f, F.tile);
  for (const side of [-1, 1]) {
    b.box(0, y - 0.064, z + side * 0.647, 3.279, 0.02, 0.022, 0xf49452, F.red);
    for (const x of [-1.421, 1.421]) b.box(x, 0.421, z + side * 0.565, 0.085, 0.842, 0.088, dark, F.metal);
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.527;
      b.box(x, 0.433, z + side * 0.574, 0.501, 0.61, 0.03, 0x694536, F.wood);
      b.box(x, 0.566, z + side * 0.601, 0.183, 0.037, 0.03, 0x968678, F.metal);
    }
    const x = side * 1.438;
    b.box(x, y + 0.012, 18.773, 0.272, 0.024, 0.631, 0x23232b, F.metal);
    for (const v of [18.627, 18.838, 18.996]) reagent(b, x + 0.056 * Math.sin(21 * v), y + 0.024, v, v === 18.838 ? 0.627 : 0.802, v === 18.996);
  }
  b.box(0, 3.189, z, 3.25, 0.074, 0.117, old, F.wood);
  for (const x of [-1.305, 1.305]) {
    b.cyl(x, 2.794, z, 0.012, 0.921, dark, F.metal);
    b.box(x, 2.348, z, 0.46, 0.103, 0.298, dark, F.metal);
    b.box(x, 2.29, z, 0.428, 0.022, 0.241, 0xff4f25, F.red);
    b.glow(x, 2.247, z, 0.983, 0.697, 0xeb3715, 0.49);
  }
}

function reagent(b: StudioBuild, x: number, y: number, z: number, scale: number, fixer = false) {
  const glass = fixer ? 0x423b2a : 0x6a3916;
  b.cyl(x, y + 0.127 * scale, z, 0.086 * scale, 0.252 * scale, glass, F.glass);
  b.cyl(x, y + 0.128 * scale, z, 0.0867 * scale, 0.116 * scale, fixer ? 0xd2c097 : 0xd7b285, F.cloth);
  b.cyl(x, y + 0.151 * scale, z, 0.0871 * scale, 0.014 * scale, fixer ? 0x731714 : 0x242121);
  b.cyl(x, y + 0.277 * scale, z, 0.086 * scale, 0.049 * scale, glass, F.glass, 0, 0, 0, true);
  b.cyl(x, y + 0.323 * scale, z, 0.044 * scale, 0.048 * scale, glass, F.glass);
  b.cyl(x, y + 0.355 * scale, z, 0.048 * scale, 0.041 * scale, 0x2c2b25, F.metal);
}

function enlarger(b: StudioBuild, side: number, z: number) {
  const x = side * 4.995;
  b.box(x, 0.973, z, 0.55, 0.041, 0.599, 0x918475, F.metal);
  b.box(x + side * 0.211, 1.654, z, 0.073, 1.34, 0.123, steel, F.metal);
  b.box(x, 1.924, z, 0.56, 0.112, 0.194, dark, F.metal);
  const u = x - side * 0.071;
  b.cyl(u, 2.021, z, 0.168, 0.197, dark, F.metal);
  b.cyl(u, 2.186, z, 0.165, 0.135, dark, F.metal, 0, 0, 0, true);
  for (let i = 0; i < 7; i++) {
    b.cyl(u, 1.89 - 0.04 * i, z, 0.145 - 0.009 * i, 0.062, 0x171812, F.cloth, 0, 0, 0, true);
  }
  b.cyl(u, 1.582, z, 0.072, 0.091, dark, F.metal);
  b.cyl(u, 1.546, z, 0.073, 0.016, steel, F.metal);
  b.cyl(u, 1.534, z, 0.06, 0.015, 0x713024, F.glass);
  b.box(u, 1.007, z, 0.253, 0.024, 0.335, 0xbcaf9a, F.cloth, 0.21);
}

function wetSide(b: StudioBuild, side: number) {
  const x = side * 5.046;
  b.box(x, 0.478, 18.87, 0.623, 0.944, 4.801, 0x45413b, F.wood);
  for (let i = 0; i < 8; i++) {
    const z = 16.792 + 0.592 * i;
    b.box(x - side * 0.314, 0.487, z, 0.023, 0.677, 0.564, 0x382d29, F.wood);
    b.box(x - side * 0.343, 0.708, z, 0.039, 0.035, 0.192, steel, F.metal);
  }
  b.box(x, 0.927, 18.87, 0.69, 0.05, 4.88, steel, F.metal);
  b.rod([5.248 * side, 1.156, 16.47], [5.248 * side, 1.156, 21.206], 0.038, 0x82613e);
  for (const v of [16.613, 21.116]) b.cyl(5.248 * side, 1.658, v, 0.04, 3.316, 0x82613e, F.metal);
  const v = 18.726;
  for (const j of [-1, 1]) {
    b.box(x + 0.24 * j, 0.996, v, 0.037, 0.085, 1.34, steel, F.metal);
    b.box(x, 0.996, v + j * 0.662, 0.516, 0.085, 0.033, steel, F.metal);
    b.cyl(5.25 * side, 1.306, v + j * 0.373, 0.032, 0.318, steel, F.metal);
    b.rod([5.25 * side, 1.464, v + j * 0.373], [x, 1.464, v + j * 0.373], 0.027, steel);
    b.cyl(x, 1.422, v + j * 0.373, 0.033, 0.081, steel, F.metal);
    b.box(5.25 * side, 1.288, v + j * 0.373, 0.189, 0.023, 0.028, 0xbb4736, F.metal);
  }
  b.box(x, 0.991, v, 0.449, 0.02, 1.289, 0x1f2729, F.glass);
  enlarger(b, side, 20.817);
  for (let i = 0; i < 6; i++) {
    reagent(
      b,
      x - 0.088 * Math.sin(8 * i),
      0.952,
      16.798 + 0.211 * i,
      0.894 + 0.164 * Math.sin(5 * i),
      i > 2,
    );
  }
  for (const y of [1.627, 2.449]) {
    b.box(x, y, 17.166, 0.586, 0.067, 1.374, old, F.wood);
    for (const z of [16.735, 17.622]) b.rod([x, y - 0.036, z], [side * 5.345, y - 0.304, z], 0.019, brass);
  }
  for (let i = 0; i < 6; i++) {
    const count = i < 3 ? 3 - i : 1;
    for (let j = 0; j < count; j++) {
      b.box(x, 1.744 + 0.167 * j, 16.641 + 0.205 * i, 0.353, 0.166, 0.193, i % 3 ? 0xa96335 : old, F.cloth);
      b.box(x - 0.178 * side, 1.739 + 0.167 * j, 16.641 + 0.205 * i, 0.013, 0.061, 0.129, white);
    }
  }
  b.box(x, 1.571, 17.166, 0.067, 0.041, 1.214, 0xe5381b, F.red);
}

// A row of still-wet strips and proof prints. Keep them against the walls,
// leaving both escape routes visibly open.
function negatives(b: StudioBuild, prints: Texture) {
  const strip = print(80, 752, (c, w, h) => {
    c.fillStyle = "#170f10";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5d3730";
    for (let j = 0; j < 9; j++) c.fillRect(13, 9 + j * 82, 54, 78);
    for (let j = 0; j < 48; j++) {
      c.clearRect(3, 8 + j * 15.4, 6, 8);
      c.clearRect(w - 9, 8 + j * 15.4, 6, 8);
    }
  });
  for (const s of [-1, 1]) {
    const x = 5.03 * s;
    b.rod([x, 2.431, 17.51], [x, 2.431, 20.766], 0.008, brass);
    for (const z of [17.51, 20.766]) b.rod([x, 2.431, z], [s * 5.378, 2.431, z], 0.023, dark);
    for (let i = 0; i < 8; i++) {
      const z = 17.707 + 0.363 * i;
      b.box(x, 2.401, z, 0.047, 0.114, 0.031, 0xb97c48, F.wood, -0.142);
      if (i === 3 || i === 4 || i === 6) {
        const h = 0.679 + 0.193 * Math.sin(i * 4);
        const ribbon = b.panel(strip, x, 2.412 - h / 2, z, 0.068, h, -s * half, 0xf87758, 0, i * 0.005);
        ribbon.material.alphaTest = 0.5;
        b.animate((time) => {
          ribbon.rotation.z = 0.016 * Math.sin(1.5 * time + i);
        });
      } else {
        b.box(x, 2.241, z, 0.01, 0.318, 0.276, 0xd8c4bc, F.cloth);
        const off = proof(b, prints, (i + (s === 1 ? 1 : 4)) % 6, x, 2.251, z, 0.239, -s * half, false);
        off.material.color.setHex(0xec6242);
      }
    }
  }
}

export function darkroom(b: StudioBuild, prints: Texture) {
  bench(b);
  for (const side of [-1, 1]) wetSide(b, side);
  negatives(b, prints);
  b.finish("光记 · 暗房");
}
