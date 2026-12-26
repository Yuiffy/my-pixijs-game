import * as T from "three";
import { type PalmKit, type Knot, skin, rosy, joint, nail } from "./palmKit";

// The bowl flares toward the lip. Fingers wrap a shorter arc higher up
// and the little finger supports the foot instead of intersecting the base.
export function toastGrip(k: PalmKit) {
  k.tube(
    [
      [69, -47, 68, 17, 18],
      [62, -39, 53, 24, 28],
      [54, -21, 36, 23, 36],
      [49, -13, 19, 21, 41],
      [48, -12, 6, 17, 40],
      [46, -11, -8, 15.6, 38],
      [40, -10, -19, 12, 35],
      [37, -11, -22, 0.2, 2],
    ],
    skin,
    24,
  );
  const up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 4; i++) {
    const y = [16, -3.7, -22.1, -38.6][i];
    const radius = [44.6, 42.5, 37.5, 31.6][i];
    const edge = [2.39, 2.67, 2.74, 2.59][i];
    const r = [10.1, 10, 9.37, 8.53][i];
    const jointAt = (t: number, w: number, d = 0): Knot => {
      const a = t * edge;
      const b = radius + d;
      return [
        b * Math.cos(a),
        y + 1.45 * Math.sin(3.79 * t) - 1.4 * t * t,
        -b * Math.sin(a),
        r * w,
        r * w * 1.05,
      ];
    };
    k.tube(
      [
        [50 - i * 1.37, y - 1.45, 4, 11, 13],
        jointAt(0.134, 1.13, 4),
        jointAt(0.37, 1),
        jointAt(0.49, 1.02, 0.48),
        jointAt(0.59, 0.97),
        jointAt(0.73, 0.9),
        jointAt(0.776, 0.945, 0.22),
        jointAt(0.88, 0.876),
        jointAt(0.96, 0.672),
        jointAt(1, 0.02),
      ],
      skin,
      18,
      up,
    );
    const [x, h, z] = jointAt(0.885, 1, r * 0.855);
    k.oval([x, h, z], [1.7, r * 0.53, r * 0.625], nail, 0, edge * 0.885);
  }
  // A thumb pad below the rim leaves the porcelain and tea visible.
  k.tube(
    [
      [54, -25, 42, 11, 15],
      [47, -15, 37, 15, 18],
      [34, -6, 37, 15, 16],
      [20, 5, 41, 13.5, 15],
      [8, 10, 44, 11.3, 11.8],
      [-3, 11, 45, 11.7, 11.8],
      [-13, 11, 43, 10.42, 11.3],
      [-20, 10, 40, 7.87, 8.14],
      [-23, 9, 38, 0.1, 0.1],
    ],
    rosy,
    22,
    new T.Vector3(0, 0, 1),
  );
  k.oval([-14.5, 12, 52.6], [8.7, 6.9, 2], nail, -0.22, -0.37, 0.06);
  k.filament(
    [
      [0.004, 0.0043, 0.055],
      [0.003, 0.009, 0.056],
      [0.004, 0.014, 0.055],
    ],
    0.00031,
    joint,
    8,
  );
}
