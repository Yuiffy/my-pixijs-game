import * as T from "three";
import { palmKit, type Knot, skin, nail, joint } from "./palmKit";

// Millimetres from the bottom corner of the paper. Keep the thumb and
// forefinger on opposite faces, with a small hollow behind the other pads.
export function ticketHands() {
  const k = palmKit();
  const normal = new T.Vector3(0, 0, 1);
  k.tube(
    [
      [82, -124, 81, 24, 25],
      [63, -98, 59, 26, 26],
      [52, -77, 36, 30, 26],
      [44, -60, 16, 37, 23],
      [36, -45, -5, 39, 21],
      [28, -32, -18, 38, 15],
      [21, -25, -20, 31, 11],
      [17, -23, -17, 19, 4],
      [14, -23, -17, 1, 1],
    ],
    skin,
    24,
  );
  for (let i = 0; i < 4; i++) {
    const x = 4 + 16.7 * i;
    const y = [12, 8, -4, -21][i];
    const r = [9.3, 9.5, 8.8, 7.8][i];
    const z = i < 2 ? -8.58 : -13 - i;
    const end = x - 11 - 2 * i;
    k.tube(
      [
        [x + 7, -45, -9, 11.2, 13],
        [x, -31, -16, 10.2, 11.4],
        [x - 5, -19 - i * 3, -17, r + 0.9, r + 0.7],
        [end + 2, y - 14, z - 4, r, r],
        [end, y - 6, z, r * 0.94, r * 0.94],
        [end, y, z, r * 0.807, r * 0.84],
        [end + 1, y + 4, z - 2, 5.8, 5.3],
        [end + 2, y + 6, z - 3, 0.1, 0.1],
      ],
      skin,
      14,
    );
    k.oval([end, y - 2, z - 7], [5.5, 6.4, 1.7], nail, 0.05, 0.07, 0.13);
  }
  const tip = palmKit();
  tip.tube(
    [
      [56, -69, 24, 6, 7],
      [50, -57, 21, 14, 12],
      [39, -42, 22, 17, 19],
      [28, -31, 21, 17, 17],
      [14, -21, 17, 12.8, 13.6],
      [7, -11, 13, 11.4, 12.4],
      [1, -4, 11.4, 11.7, 12],
      [-4, 1.6, 10.1, 10.75, 11.3],
      [-9, 6, 9, 9.4, 10.1],
      [-13, 9, 8.1, 6, 7.7],
      [-15.7, 11, 8, 0.02, 0.02],
    ],
    skin,
    20,
    normal,
  );
  tip.tube(
    [
      [0.65, -3.1, 21.2, 0.5, 2],
      [-1.7, -1.57, 21.34, 1.7, 5.41],
      [-5.5, 1.7, 20.43, 1.83, 6.73],
      [-9.56, 5.33, 18.31, 1.74, 6.18],
      [-11.24, 6.71, 16.6, 1.27, 4.56],
      [-12, 7.4, 15.3, 0.1, 1.6],
    ],
    nail,
    14,
    new T.Vector3(-0.28, 0.25, 0.928),
  );
  tip.filament(
    [
      [0.0009, -0.0122, 0.0245],
      [0.0041, -0.0087, 0.0241],
      [0.0072, -0.0054, 0.022],
    ],
    0.0003,
    joint,
    6,
  );
  // Knit cuff, sleeve and forearm share the same centre line. A long
  // sleeve stays out of the lower frame even at full reach.
  const cuff = (offset: number, r: number): Knot => [
    70 + 0.41 * offset,
    -108 - 0.84 * offset,
    69 + 0.35 * offset,
    r,
    r * 0.925,
  ];
  k.tube(
    [cuff(-5, 22), cuff(-3, 33), cuff(0.1, 38), cuff(19, 40), cuff(32, 42), cuff(44, 41)],
    0x364847,
    24,
  );
  for (const n of [4, 8, 26, 31]) {
    const a = n < 20 ? 38.4 : 41.1;
    k.tube(
      [cuff(n - 1, a - 0.8), cuff(n, a + 1), cuff(n + 1, a - 0.55)],
      n === 8 ? 0x76817a : 0x1e3131,
      22,
    );
  }
  k.tube(
    [
      cuff(36, 38),
      cuff(43, 47),
      cuff(55, 49),
      cuff(64, 46),
      cuff(89, 51),
      cuff(135, 53),
      cuff(183, 58),
      cuff(296, 62),
      cuff(450, 68),
    ],
    0x263638,
    24,
  );
  const body = k.bake();
  const thumb = tip.bake();
  // Start opening the thumb before pulling the hand away from the stub.
  return (side: -1 | 1) => {
    const palm = new T.Group();
    const hinge = new T.Group();
    hinge.position.set(0.028, -0.031, 0.021);
    const digit = thumb.clone();
    digit.position.copy(hinge.position).negate();
    hinge.add(digit);
    palm.add(body.clone(), hinge);
    palm.scale.x = side;
    return { palm, hinge };
  };
}
