import { box, half, label, light, line, pi, pool, tube } from "./art";
import { block, ground } from "./plan";
import type { FacadePress } from "./alleyPress";
import {
  bronze,
  coal,
  cream,
  dusk,
  metal,
  oak,
  pick,
  range,
  walnut,
  wine,
} from "./reunionCraft";

const blue = 0x45626a;
const cabinet = 0x8f9c95;

// Parcels are built to a common tape width so a small return envelope and
// a bulky carton do not look like differently scaled copies of one prop.
function parcel(
  put: FacadePress,
  side: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  recipient = false,
) {
  const c = pick([0x976843, 0x9d7e50, 0xb38a59, 0xb99577]);
  box(x, y + h * 0.5, z, w, h, d, c, 1);
  box(x, y + h * 0.5, z, w + 0.003, h + 0.004, 0.055, 0xc7aa71);
  box(x, y + h + 0.002, z, 0.004, 0.003, d, 0x65462f);
  for (const q of [-1, 1]) {
    box(
      x,
      y + h * 0.5,
      z + q * d * 0.36,
      w + 0.005,
      h + 0.006,
      0.019,
      0x6a5039,
    );
  }
  put(
    recipient ? "签收" : "柜门",
    x - side * (w * 0.5 + 0.006),
    y + 0.538 * h,
    z,
    Math.min(0.198, d * 0.69),
    Math.min(0.12, h * 0.734),
    -side * half,
    range(-0.05, 0.04),
  );
}
function lockers(put: FacadePress, s: number) {
  const face = -s * half;
  const x = s * 4.73;
  box(x, -2.52, 25.4, 0.51, 2.16, 4.86, blue);
  block(x - 0.31, x + 0.31, 22.96, 27.88, 2.16);
  for (let i = 0; i < 6; i++) {
    const z = 23.42 + i * 0.789;
    for (let j = 0; j < 5; j++) {
      const y = -3.32 + j * 0.397;
      const c = (s > 0 ? i + j : i + 5 - j) % 7 === 0 ? 0xb17b42 : cabinet;
      box(s * 4.451, y, z, 0.056, 0.369, 0.757, c);
      box(s * 4.414, y + 0.031, z + s * 0.19, 0.031, 0.059, 0.151, coal);
      box(s * 4.392, y + 0.039, z + s * 0.19, 0.017, 0.017, 0.113, metal);
      box(s * 4.419, y + 0.112, z - s * 0.222, 0.012, 0.056, 0.172, cream);
      box(s * 4.411, y + 0.12, z - s * 0.222, 0.005, 0.021, 0.083, blue);
      for (const q of [-1, 0, 1]) {
        box(
          s * 4.421,
          y - 0.113 + q * 0.024,
          z - s * 0.192,
          0.009,
          0.011,
          0.227,
          blue,
        );
      }
    }
  }
  for (const q of [-1, 1]) {
    tube(
      s * 4.43,
      -3.574,
      25.4 + q * 2.44,
      s * 4.43,
      -1.383,
      25.4 + q * 2.44,
      0.034,
      metal,
    );
    parcel(put, s, s * 4.72, -1.436, 25.4 + q * 2.09, 0.375, 0.271, 0.491);
    parcel(put, s, s * 4.71, -1.165, 25.4 + q * 2.151, 0.353, 0.164, 0.357);
  }
  box(s * 4.47, -1.117, 25.5, 0.124, 0.489, 3.345, dusk);
  label(
    s * 4.396,
    -1.11,
    25.5,
    3.28,
    0.43,
    face,
    s === 1 ? "菜 鸟 驿 站　·　夜 间 自 取" : "棉川老家　直达专线",
    "",
    "#214059",
    "#8acbd7",
  );
  for (const z of [24.348, 26.664]) {
    tube(s * 4.487, -0.888, z, s * 4.487, -0.605, z, 0.018, metal);
  }
  pool(s * 3.95, -1.24, 25.5, s > 0 ? 0xa2d4f1 : 0xb5ded4, 1.32, 2.716);
}

function stairs() {
  for (let i = 0; i < 20; i++) {
    const z = 16.15 + i * 0.3;
    box(0, ground(z) - 0.2, z, 3.2, 0.4, 0.301, 0xc3bdb0, 1);
    box(0, ground(z) + 0.003, z + 0.121, 3.2, 0.008, 0.045, 0xe5bb69);
    if (i % 5 === 1) {
      for (const s of [-1, 1]) {
        tube(
          s * 1.41,
          ground(z),
          z,
          s * 1.41,
          ground(z) + 0.93,
          z,
          0.026,
          metal,
        );
        box(s * 1.48, ground(z) + 0.264, z, 0.173, 0.058, 0.036, metal);
      }
    }
  }
  box(0, 1.32, 19, 3.22, 0.21, 7.1, 0x727060, 0, 0, 0, 0.54);
  for (const z of [17.2, 20.8]) {
    light(0, ground(z) + 2.79, z, z < 18 ? 0xf28553 : 0x9ff8ed, 4.12);
    for (const q of [-1, 1]) {
      tube(
        q * 0.337,
        ground(z) + 2.797,
        z,
        q * 0.337,
        ground(z) + 3.085,
        z,
        0.012,
        metal,
      );
    }
  }
  for (const s of [-1, 1]) {
    tube(s * 1.41, 0.95, 16, s * 1.41, -2.65, 22, 0.048, wine);
    tube(s * 1.55, 2.706, 16, s * 1.55, -0.894, 22, 0.022, coal);
    tube(s * 1.55, 1.19, 16, s * 1.55, -2.41, 22, 0.022, dusk);
    box(s * 1.565, -0.034, 19, 0.022, 0.803, 1.241, blue);
    label(
      s * 1.548,
      ground(19) + 1.75,
      19,
      1.18,
      0.75,
      -s * half,
      "1F",
      "地 铁 口",
      "",
      "#efc581",
    );
    for (const z of [16.68, 17.85, 20.15, 21.32]) {
      box(s * 1.558, ground(z) + 2.704, z, 0.073, 0.109, 0.049, metal);
    }
  }
}

function counter(put: FacadePress) {
  // The centre of the counter belongs to the live thermos pickup. Preserve
  // its original top height, line of sight and footprint.
  const x = 3.57;
  const z = 25.51;
  block(2.84, 4.3, 24.98, 26.04, 0.99);
  box(x, -3.132, z, 1.409, 0.933, 0.997, walnut, 2);
  box(x, -2.643, z, 1.45, 0.046, 1.03, oak, 2);
  for (const q of [-1, 1]) {
    box(2.85, -3.133, z + 0.238 * q, 0.041, 0.729, 0.463, 0xb1875d, 2);
    box(2.821, -2.888, z + 0.076 * q, 0.031, 0.224, 0.041, bronze);
  }
  parcel(put, 1, 4.022, -2.62, z - 0.181, 0.37, 0.213, 0.561, true);
  parcel(put, 1, 4.011, -2.407, z - 0.169, 0.316, 0.146, 0.493);
  parcel(put, 1, 4.048, -2.62, z + 0.267, 0.341, 0.324, 0.261);
  box(3.192, -2.61, z - 0.261, 0.327, 0.017, 0.264, walnut, 5, -0.041);
  box(3.188, -2.599, z - 0.26, 0.316, 0.008, 0.244, cream, 5, -0.041);
  put("签收", 3.185, -2.593, z - 0.259, 0.237, 0.164, -half, 0.031, -half);
  tube(3.183, -2.58, z - 0.144, 3.227, -2.58, z - 0.308, 0.008, dusk);
  pool(3.41, -1.97, z, 0xffc46f, 0.824, 1.864);
}

export function depot(put: FacadePress) {
  stairs();
  counter(put);
  for (const s of [-1, 1]) {
    lockers(put, s);
    // Posts for the street opening stay outside the playable width.
    box(s * 1.762, -2.483, 28.725, 0.127, 2.241, 0.113, metal);
    box(s * 1.828, -2.496, 28.688, 0.068, 2.207, 0.067, dusk);
    box(s * 3.312, -1.318, 22.105, 1.238, 0.612, 0.171, metal);
    put("透气", s * 3.312, -1.319, 22.198, 1.102, 0.452, 0);
    line(
      [
        [s * 4.761, -0.931, 22.147],
        [s * 3.794, -0.96, 22.182],
        [s * 3.142, -1.109, 22.162],
      ],
      0.023,
      dusk,
    );
    tube(s * 2.49, -0.851, 21.948, s * 2.49, -0.851, 28.842, 0.033, wine);
    for (const z of [22.611, 24.452, 26.293, 28.134]) {
      box(s * 2.49, -0.725, z, 0.107, 0.257, 0.058, metal);
    }
  }
  light(0, -0.86, 25.2, 0xffcd8c, 4.9);
  light(3, -0.83, 25.2, 0x98d4f8, 3.7);
  light(-3, -0.83, 25.3, 0xa2c4b4, 2.372);
  label(
    0,
    -1,
    28.79,
    3.28,
    0.45,
    pi,
    "棠下  ·  南边二巷",
    "",
    "#233d42",
    "#d7efed",
  );
  box(0, -0.97, 28.9, 3.4, 0.69, 0.2, coal);
  box(0, -1.329, 28.807, 3.495, 0.047, 0.245, metal);
  box(0, -1.351, 28.722, 3.36, 0.034, 0.035, cream);
  pool(0, -1.414, 28.471, 0x8bbed2, 1.337, 3.891);
}
