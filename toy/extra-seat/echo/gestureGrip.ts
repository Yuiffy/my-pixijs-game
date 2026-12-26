import { Vector3 } from "three";
import { type PalmKit, type Knot, skin, joint, rosy, nail } from "./palmKit";

// The open and folded handles share the Y axis and a 22 mm radius.
// Each pad sits a little inside that radius where the grip compresses it.
const vertical = new Vector3(0, 1, 0);
const towardLens = new Vector3(0, 0, 1);
const degree = Math.PI / 180;
function curledFinger(k: PalmKit, i: number) {
  const y = [28.3, 9.1, -9.25, -26.35][i];
  const r = [10.1, 10.25, 9.55, 8.55][i];
  const pip = [78, 85, 83, 74][i];
  const dip = [139, 151, 148, 126][i];
  const end = [213, 223, 215, 199][i];
  const height = (a: number) => y + 1.6 * Math.sin((a - 24) * degree) - 3.3 * (a / end) ** 2;
  const section = (a: number, radius: number, width: number, depth = width): Knot => [
    radius * Math.cos(a * degree),
    height(a),
    -radius * Math.sin(a * degree),
    r * width,
    r * depth,
  ];
  // A broad metacarpal head leads to two slightly raised knuckles.
  // Vary the length, diameter and final rotation for each fingertip.
  k.tube(
    [
      [43, y * 0.78 - 2, 11, 3, 5],
      [39, y - 1, 1, r * 1.05, r * 1.17],
      section(26, 35.5, 1.22, 1.31),
      section(49, 32.6, 1.06, 1.12),
      section(pip - 9, 30.7, 0.99, 1),
      section(pip, 31.6, 1.025, 1.045),
      section(pip + 12, 30.85, 0.996, 0.98),
      section(dip - 15, 30.3, 0.948, 0.91),
      section(dip, 30.8, 0.965, 0.954),
      section(dip + 11, 30.0, 0.916, 0.879),
      section(end - 22, 29.8, 0.884, 0.828),
      section(end - 13, 29.3, 0.816, 0.773),
      section(end - 5, 28.9, 0.59, 0.55),
      section(end, 28.2, 0.005),
    ],
    skin,
    16,
    vertical,
  );

  for (const a of [pip, dip]) {
    const outer = a === pip ? 31.6 + r * 1.04 : 30.8 + r * 0.946;
    const crease = [-0.47, -0.22, 0.03, 0.28, 0.48].map((f) => {
      const angle = (a - 1.8 + 5.8 * f * f) * degree;
      const d = (outer - r * f * f * 0.56) * 0.001;
      return [d * Math.cos(angle), 0.001 * (height(a) + r * f), -d * Math.sin(angle)];
    });
    k.filament(crease, 0.00032, joint, 5);
  }
  // Follow the taper of the pad so the nail turns over with the finger.
  k.tube(
    [
      section(end - 31, 29.8 + 0.72 * r, 0.12, 0.015),
      section(end - 28, 29.8 + 0.746 * r, 0.447, 0.134),
      section(end - 22, 29.8 + 0.761 * r, 0.521, 0.14),
      section(end - 14, 29.5 + 0.721 * r, 0.504, 0.146),
      section(end - 11, 29.25 + 0.704 * r, 0.402, 0.147),
      section(end - 9, 29 + 0.63 * r, 0.19, 0.094),
      section(end - 8, 28.9 + 0.551 * r, 0.01, 0.01),
    ],
    nail,
    11,
    vertical,
  );
}

export function gripPose(k: PalmKit) {
  // The palm narrows where it turns into the row of knuckles, and its
  // heel reaches underneath the forearm so the wrist never pinches off.
  k.tube(
    [
      [66, -44, 61, 23.4, 28.5],
      [60, -35, 49, 24.8, 31],
      [54, -26, 37, 25, 32.5],
      [50, -18, 28, 24, 36],
      [44, -8, 17, 22.5, 41],
      [40, -3, 6, 19.5, 42],
      [37, -2, -7, 17, 40],
      [31, -2, -17, 14.5, 37],
      [27, 3, -22, 9, 29],
      [24, 4, -24, 0.1, 0.5],
    ],
    skin,
    32,
  );
  for (let i = 0; i < 4; i++) curledFinger(k, i);

  // The thumb crosses the near side and rests between index and middle.
  k.tube(
    [
      [59, -32, 42, 13, 17],
      [50, -20, 39, 17.3, 20.5],
      [41, -9, 34, 17.1, 20.5],
      [30, 7, 32, 16.3, 18.6],
      [20, 18, 32, 14.4, 15],
      [6, 24, 34, 12.8, 13.1],
      [-7, 21, 34, 11.9, 12],
      [-15, 16, 32, 12.4, 12],
      [-23, 10, 29, 10.9, 11.3],
      [-28, 5, 25, 9.4, 10.4],
      [-31, 2, 22, 6.7, 7.1],
      [-32, 0, 20, 0.015, 0.015],
    ],
    skin,
    22,
    towardLens,
  );
  k.tube(
    [
      [-22.9, 16.1, 39.35, 0.74, 1.82],
      [-24.8, 14.95, 39.05, 1.56, 5.42],
      [-29.1, 11.55, 37.45, 1.75, 6.55],
      [-33.1, 8.32, 34.35, 1.74, 5.9],
      [-34.8, 6.76, 32.72, 1.32, 4.12],
      [-34.9, 6.13, 31.88, 0.24, 1.45],
    ],
    nail,
    14,
    new Vector3(-0.571, 0.15, 0.808),
  );
  k.filament(
    [
      [-0.0152, 0.0111, 0.0433],
      [-0.0172, 0.0138, 0.0439],
      [-0.0191, 0.0166, 0.0436],
      [-0.0206, 0.0194, 0.0423],
      [-0.0217, 0.022, 0.0401],
    ],
    0.00032,
    joint,
  );
  k.filament(
    [
      [-0.0064, 0.0166, 0.045],
      [-0.0076, 0.0197, 0.0457],
      [-0.0088, 0.0229, 0.0455],
      [-0.0099, 0.0259, 0.0444],
    ],
    0.00027,
    rosy,
  );
}
