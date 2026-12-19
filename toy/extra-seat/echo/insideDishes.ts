import { steamedCarp } from "./insideCarp";
import { fruit, greens, jiaozi, prawns } from "./insideBites";
import { arc, footprint, lathe, oval, porcelain, ring } from "./insideCraft";
import { contact } from "./insideShade";
import type { Steam } from "./insideSteam";

const glaze = 0xf3e5cc;
const brass = 0xb88942;

// A shallow, flared serving plate with a narrow coloured lip.
function platter(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  band: number,
) {
  contact(x, y + 0.002, z, w * 1.31, d * 1.31, 0.77);
  const r = w * 0.5;
  porcelain(
    x,
    y,
    z,
    [
      [0.45 * r, 0, 0xb9a786],
      [0.57 * r, 0.007, 0xd4c6af],
      [r, 0.036, glaze],
      [r, 0.043, glaze],
      [0.953 * r, 0.0435, band],
      [0.922 * r, 0.043, band],
      [0.889 * r, 0.038, glaze],
      [0.723 * r, 0.022, 0xe5d6bf],
      [0.438 * r, 0.017, 0xb9a793],
      [0, 0.017, 0xa38c72],
    ],
    w > 0.5 ? 30 : 21,
    d / w,
  );
}

function soup(x: number, y: number, z: number, steam: Steam) {
  contact(x, y + 0.002, z, 0.57, 0.48);
  lathe(
    x,
    y,
    z,
    [
      [0.119, 0],
      [0.132, 0.018],
      [0.181, 0.031],
      [0.213, 0.118],
      [0.198, 0.181],
      [0.175, 0.192],
      [0.165, 0.176],
      [0.17, 0.096],
    ],
    0xa16539,
    19,
  );
  ring(x, y + 0.177, z, 0.192, 0.009, 0x714025, 20);
  for (const s of [-1, 1]) arc(
      [
        [x + s * 0.2, y + 0.104, z - 0.072],
        [x + s * 0.272, y + 0.132, z],
        [x + s * 0.2, y + 0.104, z + 0.072],
      ],
      0.019,
      0x6e402b,
      6,
    );
  footprint(x, y + 0.154, z, 0.338, 0.338, 0xae6429);
  for (let i = 0; i < 11; i++) {
    const r = 0.039 + 0.084 * Math.abs(Math.cos(i * 1.827));
    oval(
      x + Math.sin(i * 2.399) * r,
      y + 0.156,
      z + Math.cos(i * 2.399) * r,
      0.069,
      0.032,
      0.045,
      [0x78883b, 0xeec26d, 0xcb9a59][i % 3],
      i * 3.78,
      0,
      6,
    );
  }
  steam.add(x, y + 0.172, z, 0.427);
}

export function dinnerSpread(
  x: number,
  y: number,
  z: number,
  home: boolean,
  steam: Steam,
) {
  if (home) soup(x, y, z, steam);
  else {
    platter(x, y, z, 0.613, 0.328, brass);
    steamedCarp(x, y, z);
  }
  platter(x - 0.496, y, z, 0.344, 0.32, 0x315564);
  greens(x - 0.496, y, z);
  platter(x + 0.496, y, z, 0.351, 0.337, brass);
  fruit(x + 0.496, y, z, !home && x < 0);
  platter(x, y, z + 0.423, 0.358, 0.321, 0x315564);
  jiaozi(x, y, z + 0.423);
  platter(x, y, z - 0.425, 0.384, 0.339, brass);
  prawns(x, y, z - 0.425);
  if (!home) steam.add(x - 0.041, y + 0.11, z, 0.252);
}
