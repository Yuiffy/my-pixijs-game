import type { Texture } from "three";
import { F, half, pi, type StudioBuild } from "./studioBuild";
import { proof, stock } from "./studioSigns";
import { wire } from "./studioStreet";
import { fern } from "./studioProps";

const { old, teal, dark, brass, white, steel } = stock;

function clothes(b: StudioBuild, side: number) {
  const x = 5.031 * side;
  const z = 12.512;
  b.rod([x, 2.188, 11.391], [x, 2.188, 13.652], 0.021, steel);
  for (const j of [-1, 1]) {
    b.cyl(x, 1.148, z + j * 1.051, 0.023, 2.168, steel, F.metal);
    b.box(x, 0.071, z + j * 1.051, 0.577, 0.068, 0.043, dark, F.metal);
    b.cyl(x, 2.218, z + j * 1.051, 0.033, 0.052, brass, F.metal);
  }
  for (let i = 0; i < 7; i++) {
    const v = z + (i - 3) * 0.24;
    const color = [0x203133, 0x484249, 0x403d2e, 0x695246, 0x79352e, 0x896059, 0xb2a08c][
      side > 0 ? i : 6 - i
    ];
    const height = i % 2 ? 0.911 : 1.197;
    const y = 1.944 - height / 2;
    b.rim(x, 2.147, v, 0.122, 0.137, brass, F.metal, 0.14);
    b.cyl(x, 2.071, v, 0.011, 0.119, brass, F.metal);
    for (const j of [-1, 1]) {
      b.rod([x, 2.004, v], [x + j * 0.232, 1.914, v], 0.019, 0x8d4e28, F.wood);
      b.ball(
        x + 0.184 * j,
        y + 0.034 * height,
        v,
        0.136,
        height * 0.94,
        0.212,
        color,
        F.cloth,
        0,
        0,
        0.139 * j,
      );
      b.box(x + j * 0.073, 1.809, v + 0.088, 0.036, 0.305, 0.037, 0xd2b493, F.cloth, 0, 0, -0.436 * j);
    }
    b.box(x, y, v, 0.352, height, 0.172, color, F.cloth);
    b.ball(x, 1.914, v, 0.492, 0.166, 0.179, color, F.cloth);
    b.cyl(x, 1.991, v, 0.091, 0.043, white, F.cloth);
  }
}

function drawers(b: StudioBuild, side: number) {
  const x = 5.048 * side;
  b.box(x, 0.407, 9.157, 0.627, 0.814, 4.089, 0x513122, F.wood);
  b.box(x, 0.856, 9.157, 0.693, 0.084, 4.177, 0x955f37, F.wood);
  for (let i = 0; i < 5; i++) {
    const v = 7.559 + i * 0.799;
    for (let j = 0; j < 3; j++) {
      const y = 0.212 + 0.231 * j;
      b.box(x - 0.318 * side, y, v, 0.048, 0.208, 0.759, 0x734328, F.wood);
      b.box(x - 0.348 * side, y, v, 0.018, 0.07, 0.162, brass, F.metal);
      b.box(x - 0.364 * side, y, v, 0.022, 0.028, 0.113, old, F.metal);
    }
  }
  fern(b, x, 0.898, 7.444, 0.681, 0xac7761);
  for (let i = 0; i < 4; i++) {
    const y = 0.956 + 0.107 * i;
    const color = [0xb29369, 0x647376, 0x836667, 0xc8ae91][i];
    b.box(x, y, 8.29, 0.511, 0.106, 0.721, color, F.cloth, Math.sin(i * 4.281) * 0.06);
    b.cyl(x - 0.236 * side, y, 8.29, 0.051, 0.716, color, F.cloth, 0, half);
  }
  for (let i = 0; i < 3; i++) {
    const v = 9.014 + i * 0.599;
    b.box(x, 0.996, v, 0.377, 0.196, 0.499, teal, F.wood, 0.033 * i);
    b.box(x, 1.112, v, 0.401, 0.064, 0.534, 0x32555a, F.wood, 0.033 * i);
    b.box(x - side * 0.194, 1.012, v, 0.023, 0.082, 0.169, 0xcaa879, F.cloth);
  }
  for (let i = 0; i < 4; i++) {
    const v = 10.611 + i * 0.143;
    const h = 0.121 + Math.sin(3 * i) * 0.082;
    b.cyl(x, 0.898 + h / 2, v, 0.044, h, 0x7a4f35, F.glass);
    b.cyl(x, 0.919 + h, v, 0.024, 0.043, brass, F.metal);
  }
}

function gels(b: StudioBuild, side: number) {
  const x = side * 3.452;
  const z = 6.318;
  b.rod([x - 1.098, 2.844, z], [x + 1.098, 2.844, z], 0.035, brass);
  for (const s of [-1, 1]) b.rod([x + s * 0.962, 2.844, z], [x + s * 0.962, 2.844, 6.08], 0.023, dark);
  for (let i = 0; i < 18; i++) {
    const u = x + (i - 8.5) * 0.117;
    const color = i % 2 === 0 ? 0x2e4740 : 0x223130;
    b.cyl(u, 1.481, z, 0.073, 2.673, color, F.cloth);
    b.rim(u, 2.816, z, 0.098, 0.147, brass, F.metal, half);
  }
}

export function stageRoom(b: StudioBuild, prints: Texture) {
  for (const side of [-1, 1]) {
    drawers(b, side);
    clothes(b, side);
    gels(b, side);
    for (let i = 0; i < 2; i++) proof(b, prints, side > 0 ? i : i + 4, 5.318 * side, 1.996, 8.212 + i * 1.801, 1.161, -side * half);
    b.rod([side * 5.03, 3.003, 7.06], [side * 5.03, 3.003, 13.771], 0.023, dark);
    for (const v of [7.391, 10.721, 13.591]) {
      b.cyl(side * 5.03, 3.131, v, 0.019, 0.227, steel, F.metal);
      b.cyl(side * 5.03, 2.945, v, 0.084, 0.119, dark, F.metal);
      b.cyl(side * 5.03, 2.881, v, 0.065, 0.011, 0xf6c88e, F.bulb);
    }
    b.cyl(side * 1.292, 3.284, 12.781, 0.035, 0.15, dark, F.metal);
    b.cyl(side * 1.292, 3.317, 12.781, 0.093, 0.068, old, F.metal);
    wire(b, [side * 4.961, 3.004, 13.71], [side * 1.292, 3.232, 12.781], 0.433, 0.014);
    wire(b, [side * 4.99, 3.081, 8.681], [side * 2.105, 3.219, 7.47], 0.287, 0.009);
    b.box(side * 2.676, 0.003, 14.141, 0.051, 0.006, 2.3, 0xb28a4e, F.cloth, pi * 0.016 * side);
  }
  b.finish("光记 · 影棚侧廊");
}
