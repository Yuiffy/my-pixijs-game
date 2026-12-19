import { box, half, pi, pool, tube } from "./art";
import { block } from "./plan";
import {
  arc,
  base,
  cushion,
  footprint,
  lathe,
  Prints,
  ring,
  tau,
  type XYZ,
} from "./insideCraft";
import { contact } from "./insideShade";
import { tapeDeck } from "./insideAlbum";
import { pantry } from "./insidePantry";
import type { Steam } from "./insideSteam";

const pine = 0x895336;
const shadowWood = 0x5a3427;
const cream = 0xe9d8b5;
const brass = 0xb18148;
const steel = 0x788784;
const ink = 0x293237;
const jade = 0x4a7566;
const red = 0x9b3528;
const white = 0xf4e3be;

function fixtures(sheet: Prints) {
  const tile = sheet.paint(529, 258, (c) => {
    c.fillStyle = "#6a8279";
    c.fillRect(0, 0, 529, 258);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        const x = i * 88 + 2;
        const y = j * 86 + 2;
        c.fillStyle = ["#acae94", "#b7b9a0", "#b7ac91"][(i * 37 + j * 17) % 3];
        c.fillRect(x, y, 85, 83);
        c.strokeStyle = "#587774";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x + 9, y + 64);
        c.bezierCurveTo(x + 21, y + 46, x + 61, y + 44, x + 71, y + 13);
        c.stroke();
        c.fillStyle = "#648774";
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.ellipse(
            x + 21 + k * 12,
            y + 49 - k * 5,
            10,
            4,
            k % 2 ? -0.91 : 0.71,
            0,
            tau,
          );
          c.fill();
        }
        c.fillStyle = "#92462e";
        c.beginPath();
        c.arc(x + 65, y + 19, 6, 0, tau);
        c.fill();
      }
    }
  });
  const labels = ["小宁　冬衣", "奖状 · 相册", "腊月寄出"].map((t) => sheet.paint(312, 116, (c) => {
      c.fillStyle = "#ddc39b";
      c.fillRect(0, 0, 312, 116);
      c.lineWidth = 2;
      c.strokeStyle = "#9f6d49";
      c.strokeRect(8, 8, 296, 100);
      c.fillStyle = "#453229";
      c.font = "bold 42px KaiTi";
      c.textAlign = "center";
      c.fillText(t, 156, 75);
    }),);
  const cloth = sheet.paint(359, 272, (c) => {
    c.fillStyle = "#a45335";
    c.fillRect(0, 0, 359, 272);
    for (let i = 0; i < 84; i++) {
      const x = (i % 12) * 30 + 15;
      const y = Math.floor(i / 12) * 39 + 15;
      c.save();
      c.translate(x, y);
      c.rotate(x * 0.81);
      c.fillStyle = "#c98455";
      for (let j = 0; j < 6; j++) {
        c.rotate(tau / 6);
        c.beginPath();
        c.ellipse(7, 0, 5, 3, 0, 0, tau);
        c.fill();
      }
      c.fillStyle = "#ebc276";
      c.fillRect(-3, -3, 6, 6);
      c.restore();
    }
  });
  return { tile, labels, cloth };
}

function cabinet(side: number) {
  const yaw = -side * half;
  const at = (u: number, h: number, d: number): XYZ => [
    side * (14.851 - d),
    base + h,
    155 + side * u,
  ];
  const part = (
    u: number,
    h: number,
    d: number,
    w: number,
    y: number,
    depth: number,
    color: number,
    index = 2,
    roll = 0,
  ) => {
    const [x, py, z] = at(u, h, d);
    box(x, py, z, w, y, depth, color, index, yaw, roll);
  };
  const plank = (u: number, h: number, w: number, d = 0.637) => part(u, h, d * 0.5, w, 0.061, d, pine);
  function door(
    u: number,
    h: number,
    w: number,
    height: number,
    color: number,
  ) {
    part(u, h, 0.596, w, height, 0.047, color);
    part(u, h, 0.624, w - 0.079, height - 0.067, 0.014, shadowWood);
    part(u, h, 0.637, w - 0.108, height - 0.093, 0.014, color);
    part(u, h + height * 0.291, 0.654, 0.139, 0.032, 0.026, brass, 5);
  }
  block(side * 14.54 - 0.38, side * 14.54 + 0.38, 151.64, 158.42, 2.74);
  part(0, 1.379, 0.035, 6.719, 2.672, 0.054, shadowWood);
  plank(0, 0.119, 6.706);
  plank(0, 2.673, 6.706);
  for (const s of [-1, 1]) part(3.325 * s, 1.406, 0.327, 0.067, 2.552, 0.637, pine);
  contact(side * 14.486, base + 0.014, 155, 1.697, 8.49, 0.772);
  return { at, part, plank, door, yaw };
}
export type Cabinet = ReturnType<typeof cabinet>;
type Trims = ReturnType<typeof fixtures>;

function kitchenware(t: Cabinet, steam: Steam) {
  for (let j = 0; j < 11; j++) {
    const u = -3.029 + j * 0.558;
    const h = 0.906;
    if (j === 3) {
      const [x, y, z] = t.at(u, h, 0.346);
      steam.add(x + 0.041, y + 0.261, z - 0.04, 0.223);
      contact(x, y + 0.002, z, 0.531, 0.529, 0.743);
      lathe(
        x,
        y,
        z,
        [
          [0.148, 0.001],
          [0.177, 0.034],
          [0.182, 0.094],
          [0.182, 0.193],
          [0.152, 0.234],
          [0.056, 0.241],
        ],
        white,
        16,
      );
      lathe(
        x,
        y,
        z,
        [
          [0.186, 0.199],
          [0.172, 0.231],
          [0.092, 0.266],
          [0.002, 0.268],
        ],
        jade,
        14,
      );
      ring(x, y + 0.042, z, 0.176, 0.01, steel, 14);
      arc(
        [
          t.at(u - 0.113, h + 0.248, 0.33),
          t.at(u - 0.095, h + 0.308, 0.33),
          t.at(u + 0.064, h + 0.309, 0.33),
          t.at(u + 0.104, h + 0.247, 0.33),
        ],
        0.013,
        ink,
      );
      t.part(u, h + 0.108, 0.532, 0.139, 0.092, 0.021, jade, 5);
      t.part(u, h + 0.119, 0.552, 0.053, 0.021, 0.026, red, 5);
      arc(
        [
          t.at(u, h + 0.073, 0.206),
          t.at(u + 0.167, h + 0.011, 0.149),
          t.at(u + 0.281, h + 0.014, 0.129),
          t.at(u + 0.301, h + 0.493, 0.092),
        ],
        0.007,
        ink,
        9,
      );
      t.part(u + 0.306, h + 0.505, 0.086, 0.136, 0.141, 0.017, cream, 5);
      continue;
    }
    if ([1, 5, 6, 7, 9].includes(j)) continue;
    if (j === 4) {
      const [x, y, z] = t.at(u, h, 0.429);
      lathe(
        x,
        y,
        z,
        [
          [0.061, 0],
          [0.084, 0.043],
          [0.091, 0.223],
          [0.102, 0.243],
          [0.099, 0.251],
          [0.093, 0.247],
          [0.09, 0.186],
        ],
        jade,
        12,
      );
      for (let i = 0; i < 11; i++) {
        const w = 0.041 * Math.sin(i * 3.74);
        const d = 0.044 * Math.cos(i * 3.74);
        const [px, py, pz] = t.at(
          u + 2 * w,
          h + 0.448 + 0.076 * Math.sin(i * 4.827),
          0.428 + 2 * d,
        );
        tube(
          x + d,
          y + 0.177,
          z - w,
          px,
          py,
          pz,
          0.0063,
          i % 3 ? shadowWood : brass,
        );
      }
      continue;
    }
    if (j === 8) {
      const [x, y, z] = t.at(u, h, 0.343);
      lathe(
        x,
        y,
        z,
        [
          [0.076, 0],
          [0.093, 0.027],
          [0.096, 0.318],
          [0.083, 0.356],
          [0.062, 0.374],
          [0.062, 0.417],
        ],
        red,
        14,
      );
      lathe(
        x,
        y,
        z,
        [
          [0.065, 0.374],
          [0.069, 0.407],
          [0.064, 0.445],
          [0, 0.446],
        ],
        cream,
        12,
      );
      arc(
        [
          t.at(u + 0.081, h + 0.282, 0.348),
          t.at(u + 0.146, h + 0.268, 0.348),
          t.at(u + 0.147, h + 0.114, 0.348),
          t.at(u + 0.081, h + 0.11, 0.348),
        ],
        0.015,
        red,
        8,
      );
      ring(x, y + 0.067, z, 0.095, 0.01, brass, 12);
      continue;
    }
    const [x, y, z] = t.at(u, h, 0.264 + 0.047 * Math.cos(j * 1.54));
    if (j < 3) {
      const color = [0x80452b, 0x754026, 0x657540][j];
      lathe(
        x,
        y,
        z,
        [
          [0.083, 0.001],
          [0.144, 0.067],
          [0.14, 0.147],
          [0.102, 0.233],
          [0.102, 0.247],
        ],
        color,
        12,
      );
      lathe(
        x,
        y,
        z,
        [
          [0.102, 0.243],
          [0.121, 0.258],
          [0.089, 0.276],
          [0.035, 0.287],
          [0.027, 0.305],
          [0, 0.308],
        ],
        red,
        12,
      );
      t.part(
        u,
        h + 0.13,
        0.414 + 0.047 * Math.cos(j * 1.54),
        0.106,
        0.103,
        0.009,
        0xc35629,
        5,
        pi * 0.25,
      );
    } else {
      for (let i = 0; i < 4; i++) {
        const yy = y + 0.034 * i;
        lathe(
          x,
          yy,
          z,
          [
            [0.058, 0],
            [0.063, 0.011],
            [0.114, 0.063],
            [0.119, 0.093],
            [0.112, 0.091],
            [0.049, 0.021],
            [0, 0.014],
          ],
          white,
          12,
        );
        ring(x, yy + 0.086, z, 0.118, 0.0035, jade, 12);
      }
    }
  }
}

function kitchen(sheet: Prints, trim: Trims, steam: Steam) {
  const t = cabinet(-1);
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) * 0.819;
    t.door(u, 0.495, 0.805, 0.662, 0x925f3b);
    if (i % 2 === 0) t.part(u - 0.412, 2.188, 0.293, 0.047, 0.937, 0.516, pine);
    if (i < 2 || i > 5) t.door(u, 2.192, 0.811, 0.853, 0x95603c);
  }
  t.plank(0, 1.707, 6.621, 0.557);
  t.plank(0, 2.191, 3.29, 0.542);
  t.part(0, 0.86, 0.343, 6.71, 0.087, 0.68, 0xb5ad93, 5);
  for (let j = -2; j <= 2; j++) sheet.add(
      trim.tile,
      ...t.at(1.302 * j, 1.278, 0.071),
      1.304,
      0.755,
      t.yaw,
      0x958d6d,
    );
  kitchenware(t, steam);
  const [x, y, z] = t.at(0.051, 0.904, 0.359);
  footprint(x, y + 0.004, z, 0.459, 0.777, steel);
  footprint(x, y + 0.006, z, 0.394, 0.711, 0x384949);
  footprint(x, y + 0.008, z, 0.319, 0.611, 0x4b6162);
  arc(
    [
      t.at(0.117, 0.904, 0.151),
      t.at(0.117, 1.272, 0.151),
      t.at(0.117, 1.309, 0.329),
      t.at(0.117, 1.221, 0.338),
    ],
    0.015,
    steel,
    10,
  );
  t.part(-0.036, 0.971, 0.157, 0.09, 0.111, 0.082, steel, 5);
  t.part(-0.036, 1.032, 0.157, 0.127, 0.022, 0.044, red, 5);
  pantry(t);
  pool(-13.722, base + 1.713, 154.883, 0xffce87, 1.51, 3.841);
}

function books(
  t: Cabinet,
  start: number,
  h: number,
  width: number,
  row: number,
) {
  let u = start;
  for (let j = 0; j < 18; j++) {
    const key = row * 7 + j;
    const w = 0.078 + 0.034 * Math.abs(Math.cos(key * 2.153));
    const height = 0.25 + 0.124 * Math.abs(Math.cos(key * 1.934));
    const x = u + w * 0.5;
    const d = 0.341 + 0.058 * Math.cos(j * 3.745);
    const cover = [0x365955, 0x837042, 0x733a2e, 0x664e3d, 0x334c5d, 0xa17e4b][
      key % 6
    ];
    t.part(x, h + height * 0.5, d, w, height, 0.241, cover, 5);
    t.part(x, h + height * 0.776, d + 0.122, w * 0.866, 0.018, 0.004, brass, 5);
    if (j % 3 !== 1) t.part(
        x,
        h + height * 0.26,
        d + 0.124,
        w * 0.493,
        0.064,
        0.004,
        cream,
        5,
      );
    u += w + 0.004;
    if (u + 0.119 > start + width) break;
  }
}

function memories(t: Cabinet, sheet: Prints, trim: Trims, photos: number[]) {
  for (let i = 0; i < 3; i++) {
    const u = 1.547 + i * 0.659;
    t.part(u, 1.112, 0.354, 0.606, 0.388, 0.494, 0xa4794d, 2);
    t.part(u, 1.313, 0.354, 0.623, 0.039, 0.503, 0xb98248, 2);
    t.part(u, 1.123, 0.604, 0.089, 0.413, 0.009, 0xb9996f, 5);
    sheet.add(
      trim.labels[i],
      ...t.at(u, 1.128, 0.612),
      0.36,
      0.14,
      t.yaw,
      0xdab493,
    );
  }
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 0.779;
    t.part(u, 2.291, 0.327, 0.71, 0.511, 0.041, shadowWood);
    t.part(u, 2.291, 0.353, 0.683, 0.484, 0.017, brass, 5);
    sheet.add(
      photos[i],
      ...t.at(u, 2.291, 0.364),
      0.65,
      0.454,
      t.yaw,
      0xc4a785,
    );
  }
  for (let j = 0; j < 3; j++) {
    const [x, y, z] = t.at(2.193, 1.513 + 0.154 * j, 0.309);
    cushion(
      x,
      y,
      z,
      0.547,
      0.186,
      1.798,
      [0xaa764b, 0x57746f, 0x9e4837][j],
      0,
      0,
      16,
    );
  }
  sheet.add(
    trim.cloth,
    ...t.at(2.2, 1.797, 0.592),
    1.567,
    0.116,
    t.yaw,
    0xaa7058,
  );
  for (let j = 0; j < 2; j++) {
    const [x, y, z] = t.at(1.706 + j * 0.85, 2.274, 0.346);
    cushion(
      x,
      y,
      z,
      0.474,
      0.471,
      0.771,
      j ? 0x766a45 : 0x885437,
      0,
      0.051,
      16,
    );
    t.part(1.706 + j * 0.85, 2.289, 0.595, 0.548, 0.058, 0.019, cream, 5);
    arc(
      [
        t.at(1.533 + j * 0.85, 2.37, 0.336),
        t.at(1.699 + j * 0.85, 2.575, 0.336),
        t.at(1.902 + j * 0.85, 2.378, 0.336),
      ],
      0.019,
      shadowWood,
      8,
    );
  }
}

function television(t: Cabinet) {
  const black = 0x1d2628;
  t.part(-0.073, 1.377, 0.364, 1.31, 0.811, 0.532, 0x573d2e);
  t.part(-0.191, 1.368, 0.631, 0.962, 0.691, 0.036, black, 5);
  t.part(-0.191, 1.368, 0.648, 0.887, 0.616, 0.014, steel, 5);
  t.part(0.402, 1.367, 0.629, 0.203, 0.681, 0.041, black, 5);
  for (let k = 0; k < 2; k++) {
    const h = 1.552 - 0.167 * k;
    const a = t.at(0.403, h, 0.646);
    const b = t.at(0.403, h, 0.681);
    tube(...a, ...b, 0.063, jade);
    t.part(0.404, h, 0.689, 0.077, 0.011, 0.018, cream, 5, 0.74 * k - 0.321);
  }
  for (let j = 0; j < 10; j++) t.part(0.401, 1.081 + 0.023 * j, 0.65, 0.155, 0.006, 0.011, steel, 5);
  for (const s of [-1, 1]) {
    t.part(-0.072 + 0.521 * s, 0.94, 0.312, 0.152, 0.064, 0.355, shadowWood);
    t.part(-0.071 + 0.969 * s, 1.353, 0.337, 0.338, 0.718, 0.417, 0x54392a);
    for (const [h, r] of [
      [1.23, 0.131],
      [1.547, 0.073],
    ]) {
      tube(
        ...t.at(-0.071 + 0.969 * s, h, 0.533),
        ...t.at(-0.071 + 0.969 * s, h, 0.566),
        r,
        black,
      );
      tube(
        ...t.at(-0.071 + 0.969 * s, h, 0.566),
        ...t.at(-0.071 + 0.969 * s, h, 0.572),
        r * 0.768,
        steel,
      );
      tube(
        ...t.at(-0.071 + 0.969 * s, h, 0.572),
        ...t.at(-0.071 + 0.969 * s, h, 0.582),
        r * 0.683,
        ink,
      );
    }
  }
  t.part(0, 1.815, 0.433, 0.828, 0.081, 0.322, cream, 5);
  t.part(0, 1.863, 0.435, 0.421, 0.011, 0.321, 0x68402e);
  t.part(0, 0.681, 0.368, 1.236, 0.224, 0.484, black, 5);
  t.part(-0.184, 0.681, 0.609, 0.709, 0.093, 0.014, steel, 5);
  t.part(-0.184, 0.685, 0.617, 0.654, 0.026, 0.012, ink, 5);
  for (let i = 0; i < 4; i++) t.part(
      0.22 + 0.099 * i,
      0.664,
      0.616,
      0.073,
      0.041,
      0.017,
      i === 0 ? red : steel,
      5,
    );
  for (let j = 0; j < 6; j++) {
    const u = j % 2 ? 0.787 : -0.863;
    t.part(
      u,
      0.569 + Math.floor(j / 2) * 0.063,
      0.421,
      0.378,
      0.059,
      0.268,
      j % 3 === 0 ? steel : ink,
      5,
    );
    t.part(
      u,
      0.569 + Math.floor(j / 2) * 0.063,
      0.556,
      0.24,
      0.031,
      0.004,
      cream,
      5,
    );
  }
}

function bookshelf(sheet: Prints, trim: Trims, photos: number[]) {
  const t = cabinet(1);
  t.plank(0, 0.874, 6.629);
  for (const s of [-1, 1]) {
    t.part(s * 1.214, 1.383, 0.324, 0.059, 2.579, 0.635, pine);
    for (let j = 0; j < 3; j++) t.door(s * (1.598 + 0.671 * j), 0.504, 0.656, 0.691, pine);
    t.plank(2.288 * s, 1.381, 2.07);
    t.plank(2.288 * s, 1.949, 2.07);
  }
  t.plank(0, 1.949, 2.396);
  t.plank(0, 0.498, 2.396, 0.597);
  for (const s of [-1, 1]) t.door(0.598 * s, 0.306, 1.165, 0.291, shadowWood);
  [0.909, 1.415, 1.979].forEach((h, n) => books(t, -3.218, h, 1.915, n));
  memories(t, sheet, trim, photos);
  television(t);
  pool(13.161, base + 1.679, 154.729, 0xffce87, 1.09, 4.03);
  pool(13.962, base + 1.468, 154.863, 0x78ccf6, 0.353, 1.652);
  return tapeDeck();
}
export function cupboards(sheet: Prints, photos: number[], steam: Steam) {
  const trim = fixtures(sheet);
  kitchen(sheet, trim, steam);
  return bookshelf(sheet, trim, photos);
}
