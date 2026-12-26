import * as T from "three";
import { half, pi, vec } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";

const finish = new T.MeshBasicMaterial({ vertexColors: true });
export function prop(kit: Furnishing) {
  return new T.Mesh(kit.finish(), finish);
}

// Millimetres from the middle of a fingertip. These close-ups need curved
// palms and actual joints, especially on the hand that steadies the tape.
type Ring = [number, number, number, number, number];
function section(k: Furnishing, rings: Ring[], tone: number, slices = 18) {
  const steps = 4 * (rings.length - 1);
  const line = new T.CatmullRomCurve3(rings.map(([x, y, z]) => vec(x, y, z)));
  const radius = new T.CatmullRomCurve3(rings.map(([, , , a, b], i) => vec(i, a, b)));
  const pos: number[] = [];
  const tri: number[] = [];
  for (let j = 0; j <= steps; j++) {
    const t = j / steps;
    const p = line.getPoint(t);
    const r = radius.getPoint(t);
    const dir = line.getTangent(t);
    const up = vec(0, 0, 1).cross(dir).normalize();
    const side = dir.cross(up);
    for (let i = 0; i < slices; i++) {
      const a = i * ((2 * pi) / slices);
      const point = p
        .clone()
        .addScaledVector(up, r.y * Math.cos(a))
        .addScaledVector(side, r.z * Math.sin(a));
      pos.push(point.x / 1000, point.y / 1000, point.z / 1000);
      if (j === steps) continue;
      const m = j * slices + i;
      const n = j * slices + ((i + 1) % slices);
      tri.push(m, n, m + slices, n, n + slices, m + slices);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(tri);
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new T.BufferAttribute(new Float32Array((steps + 1) * slices * 2), 2));
  geometry.computeVertexNormals();
  k.add(geometry, tone, 0.014);
}

type Gesture = "place" | "hold" | "press" | "hang" | "serve" | "thanks";
export function hand(action: Gesture) {
  const k = furnishing(1.32);
  const dad = action === "press";
  const mom = action === "serve";
  const skin = dad ? 0xc99273 : mom ? 0xe5aa8d : 0xe4a886;
  const nail = dad ? 0xdbae98 : 0xedb99e;
  const thread = dad ? 0x334869 : mom ? 0x972d2e : 0x304648;
  const light = dad ? 0x6f879d : mom ? 0xcd654d : 0x59685e;
  const shadow = dad ? 0x202d43 : mom ? 0x752024 : 0x263537;
  const lifted = action === "hold" ? 39 : 0;
  const base = dad ? 0 : 25;
  const pad = lifted + base;
  section(
    k,
    [
      [action === "hang" ? -1400 : -814, 170 + pad, 10, 75, 78],
      [-435, 145 + pad, 6, 65, 65],
      [-302, 109 + pad, 3, 55, 54],
      [-261, 95 + pad, 0, 60, 63],
      [-244, 88 + pad, 0, 56, 57],
      [-237, 88 + pad, 0, 40, 41],
      [-226, 82 + pad, 0, 53, 53],
      [-213, 78 + pad, 0, 46, 48],
      [-191, 72 + pad, 0, 40, 42],
      [-190, 72 + pad, 0, 27, 32],
    ],
    thread,
    26,
  );
  for (let i = 0; i < 11; i++) {
    const x = -0.218 + i * 0.0025;
    const r = 0.048 - 0.0007 * i;
    const arc = new T.TorusGeometry(r, 0.0016, 5, 24).rotateY(half).rotateZ(-0.256);
    k.add(
      arc.translate(x, 0.079 + pad * 0.001 - i * 0.00067, 0),
      i === 8 ? light : i % 2 ? thread : shadow,
      0.009,
    );
  }
  section(
    k,
    [
      [-217, 83 + pad, 0, 21, 28],
      [-179, 68 + pad, 0, 23, 32],
      [-139, 55 + pad, 1, 24, 30],
      [-113, 47 + pad, 4, 23, 39],
      [-88, 38 + pad, 4, 21, 43],
      [-71, 34 + pad, 7, 17, 39],
      [-55, 35 + pad, 6, 10, 27],
      [-54, 34 + pad, 6, 1, 21],
    ],
    skin,
    28,
  );
  if (dad || mom) {
    // Worn watchband or a thin jade bracelet, recognisable before the fingers enter.
    const ring = (x: number, r: number, width: number, c: number) => {
      const arc = new T.TorusGeometry(r, width, 9, 28).scale(1, 0.83, 1).rotateY(half).rotateZ(-0.33);
      k.add(arc.translate(x, 0.065 + pad * 0.001 - 0.3 * (x + 0.171), 0), c, 0.076);
    };
    if (dad) {
      for (let j = 0; j < 5; j++) ring(-0.178 + 0.004 * j, 0.033, 0.003, j % 2 ? 0x503529 : 0x734b36);
      k.disk(-0.17, 0.095, -0.009, 0.019, 0.006, 0xc7ae73, 32);
      k.disk(-0.17, 0.098, -0.009, 0.016, 0.002, 0x1e3441, 32);
      k.filament(
        [
          [-0.17, 0.1, -0.021],
          [-0.17, 0.1, -0.009],
          [-0.162, 0.1, -0.009],
        ],
        0.00071,
        0xead7ab,
      );
    } else {
      ring(-0.17, 0.036, 0.0052, 0x769e89);
      ring(-0.16, 0.035, 0.0018, 0xe9c470);
    }
  }
  if (action === "place") {
    // The lacquered ends lie along Z between thumb and index.
    // The fingertip is the local reference, in millimetres.
    const grip: Ring[][] = [
      [[-85, 63, -23, 12, 11], [-53, 61, -25, 12, 10], [-21, 50, -21, 10, 10], [8, 43, -14, 11, 10], [24, 33, -10, 11, 10], [29, 15, -9, 9, 9], [28, 0, -8, 9, 9], [27, -6, -8, 5, 6], [27, -8, -8, 1, 1]],
      [[-85, 65, -3, 13, 12], [-53, 62, -3, 12, 11], [-21, 51, 3, 11, 10], [7, 43, 5, 10, 10], [23, 29, 8, 10, 10], [28, 10, 10, 9, 9], [27, 1, 10, 8, 8], [26, -4, 10, 3, 4], [26, -5, 10, 1, 1]],
      [[-89, 62, 15, 13, 12], [-60, 58, 19, 11, 11], [-35, 48, 24, 10, 10], [-27, 32, 24, 10, 10], [-31, 16, 25, 9, 9], [-43, 13, 24, 8, 8], [-49, 14, 23, 1, 1]],
      [[-91, 56, 32, 12, 11], [-67, 54, 36, 10, 10], [-49, 42, 42, 9, 9], [-46, 31, 42, 9, 9], [-56, 21, 41, 8, 8], [-67, 21, 39, 6, 7], [-71, 23, 38, 1, 1]],
      [[-127, 71, -10, 21, 16], [-103, 49, -34, 18, 16], [-76, 27, -36, 14, 14], [-52, 17, -29, 13, 13], [-37, 9, -15, 13, 13], [-32, 6, -3, 12, 12], [-31, 4, 6, 9, 10], [-31, 4, 11, 2, 2]]
    ];
    for (const points of grip) section(k, points, skin, 16);
    for (const z of [-0.008, 0.01]) k.shape(0.036, 0.007, z, 0.004, 0.014, 0.013, nail, 0, 0, -0.014, 14);
    k.shape(-0.037, 0.008, -0.021, 0.014, 0.012, 0.003, nail, 0.12, 0.33);
    return prop(k);
  }
  if (action === "thanks") {
    // The index and middle fingers meet the tabletop at the same instant.
    // The others are tucked loosely under the palm.
    const fingers: Ring[][] = [
      [
        [-89, 62, -22, 13, 11],
        [-54, 64, -23, 13, 11],
        [-29, 54, -24, 11, 10],
        [-15, 31, -24, 10, 10],
        [-12, 12, -23, 9, 9],
        [-13, 3, -23, 7, 7],
        [-15, 0, -23, 1, 2],
      ],
      [
        [-91, 65, -3, 14, 12],
        [-54, 67, -4, 13, 11],
        [-25, 54, -4, 12, 10],
        [-13, 32, -4, 11, 10],
        [-11, 12, -4, 10, 10],
        [-13, 3, -4, 7, 7],
        [-14, 0, -4, 1, 2],
      ],
      [
        [-90, 61, 16, 13, 12],
        [-59, 58, 18, 12, 11],
        [-45, 46, 18, 11, 10],
        [-44, 29, 16, 10, 10],
        [-55, 23, 15, 9, 9],
        [-69, 26, 14, 7, 7],
        [-73, 27, 13, 1, 2],
      ],
      [
        [-90, 54, 32, 13, 11],
        [-67, 54, 36, 11, 10],
        [-58, 44, 36, 10, 9],
        [-57, 34, 34, 9, 8],
        [-66, 28, 32, 7, 8],
        [-77, 32, 27, 6, 6],
        [-80, 33, 25, 1, 2],
      ],
      [
        [-131, 76, -12, 20, 16],
        [-110, 68, -29, 18, 16],
        [-97, 49, -44, 14, 14],
        [-78, 37, -48, 13, 12],
        [-63, 33, -46, 11, 12],
        [-56, 35, -42, 7, 8],
        [-53, 36, -41, 1, 1],
      ],
    ];
    for (const digit of fingers) section(k, digit, skin, 16);
    for (const z of [-0.023, -0.004]) {
      k.shape(-0.0024, 0.012, z, 0.0036, 0.014, 0.014, nail, 0.027, 0, 0.007);
      for (const y of [0.0275, 0.03]) {
        k.filament(
          [
            [-0.0052, y, z - 0.004],
            [-0.003, y - 0.001, z],
            [-0.0052, y, z + 0.004],
          ],
          0.00051,
          0xb9785a,
        );
      }
    }
    k.shape(-0.065, 0.036, -0.055, 0.014, 0.009, 0.004, nail, -0.32);
    return prop(k);
  }
  if (mom) {
    // Thumb and first two fingers move the upper stick. The base of the
    // ring finger steadies the other, clear of the bowl below the wrist.
    const digits: Ring[][] = [
      [
        [-86, 61, -24, 13, 11],
        [-56, 54, -29, 12, 10],
        [-33, 45, -34, 11, 10],
        [-17, 24, -36, 10, 9],
        [-13, 10, -37, 8, 9],
        [-14, 3, -37, 7, 7],
        [-15, 0, -37, 1, 2],
      ],
      [
        [-85, 64, -4, 14, 12],
        [-56, 62, -7, 12, 11],
        [-26, 51, -11, 11, 10],
        [-18, 29, -10, 10, 10],
        [-21, 12, -10, 9, 9],
        [-24, 6, -12, 7, 7],
        [-26, 3, -12, 1, 2],
      ],
      [
        [-86, 60, 16, 13, 11],
        [-57, 56, 20, 11, 10],
        [-38, 48, 19, 10, 10],
        [-31, 31, 13, 9, 9],
        [-40, 17, 5, 8, 9],
        [-50, 9, 3, 7, 7],
        [-55, 8, 2, 1, 1],
      ],
      [
        [-91, 54, 33, 13, 11],
        [-65, 51, 36, 10, 10],
        [-55, 42, 37, 9, 9],
        [-51, 26, 31, 8, 9],
        [-61, 16, 25, 7, 8],
        [-70, 12, 19, 6, 6],
        [-74, 13, 16, 1, 2],
      ],
      [
        [-126, 77, -8, 21, 15],
        [-111, 63, -29, 17, 16],
        [-95, 44, -44, 14, 14],
        [-73, 37, -44, 12, 12],
        [-59, 33, -36, 11, 11],
        [-52, 32, -33, 9, 9],
        [-49, 33, -31, 1, 1],
      ],
    ];
    for (const finger of digits) section(k, finger, skin, 16);
    k.shape(-0.0051, 0.011, -0.038, 0.0039, 0.015, 0.013, nail, 0.12, 0, -0.16);
    k.shape(-0.012, 0.012, -0.01, 0.004, 0.015, 0.014, nail, 0.18, 0, -0.41);
    k.shape(-0.06, 0.036, -0.046, 0.014, 0.011, 0.0042, nail, -0.316);
    return prop(k);
  }
  const contact = action === "hold" ? 0.064 : 0.009;
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.38) * 21.6 + 5;
    const end = (dad ? [1, -6, -21, -39] : [-3, -4, -14, -26])[i];
    const offset = dad ? [0, 4, 10, 17][i] : [0, 4, 7, 12][i];
    const radius = [9.9, 10.3, 9.44, 8.3][i];
    const h = contact * 1000 + offset;
    const z1 = z + (i - 1.5) * (dad ? 5.3 : 0.52);
    const bend = dad ? 0 : 15;
    section(
      k,
      [
        [-95, 40 + pad, z * 0.79, 14, 11],
        [-74, 39 + pad, z, 13.5, radius + 2],
        [-54 + end * 0.32, h + 22 + bend, z, 10.7, radius + 0.7],
        [-36 + end * 0.58, h + 17 + bend, z1 * 0.967, 11.3, radius + 0.8],
        [-24 + end * 0.72, h + 9 + bend * 0.63, z1, radius, radius],
        [-13 + end, h + 3.5, z1, radius * 0.94, radius],
        [end - 3, h, z1, radius * 0.93, radius * 0.94],
        [end + 2.5, h + 0.2, z1, 7, 7.3],
        [end + 6, h + 1, z1, 0.2, 0.4],
      ],
      skin,
      14,
    );
    k.shape(
      (end - 4) / 1000,
      (h + radius * 0.97) / 1000,
      z1 / 1000,
      0.013,
      0.0034,
      radius * 0.00128,
      nail,
      0,
      0,
      -0.261,
      14,
    );
    if (dad) for (const j of [0, 2.5]) {
        const x = (-36 + end * 0.58 + j) * 0.001;
        k.filament(
          [
            [x, (h + 27) / 1000, (z1 - 5) / 1000],
            [x + 0.0012, (h + 28.18 - j * 0.51) / 1000, z1 / 1000],
            [x, (h + 27) / 1000, (z1 + 5) / 1000],
          ],
          0.00052,
          0x9f6548,
        );
      }
  }
  section(
    k,
    [
      [-134, 52 + pad, -7, 19, 16],
      [-107, 37 + pad, -26, 17, 17],
      [-83, 26 + pad * 0.61, -46, 13, 14],
      [-69, 17 + pad * 0.52, -54, 12, 12],
      [-51, 15 + pad * 0.41, -59, 12, 11],
      [-43, 15 + pad * 0.41, -59, 7, 8],
      [-40, 15 + pad * 0.41, -59, 1, 1],
    ],
    skin,
    17,
  );
  k.shape(-0.052, 0.022 + pad * 0.00041, -0.067, 0.016, 0.003, 0.011, nail, 0, -0.51);
  const model = prop(k);
  if (dad) model.scale.x = -1;
  return model;
}
