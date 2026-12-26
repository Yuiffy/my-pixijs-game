import * as T from "three";
import { type PalmKit, type Knot, skin, joint, rosy, nail } from "./palmKit";

type Point = [number, number, number];
const warm = new T.Color(rosy);
const shadow = new T.Color(joint);
const plate = new T.Color(nail);
const edge = new T.Color(0xffdfc3);
const bell = (n: number) => Math.exp(-n * n);

// The heel turns into the wrist. The fingers fan from the metacarpals,
// with the first web much lower on the hand than the other three.
function palm(k: PalmKit, wave: boolean) {
  const g = k.tube(
    [
      [16, -20, 72, 30.75, 22.8],
      [12, -14, 55, 31.3, 22.6],
      [wave ? 7 : 5.5, -8, 39, 34.7, 21.6],
      [wave ? 2 : -3, -3, 21, wave ? 40 : 42, 19.6],
      [wave ? 0 : -10, 0, 3, wave ? 42 : 45.5, 17.8],
      [wave ? 0 : -14, 1, -15, wave ? 42 : 45, 16],
      [wave ? 0 : -15, 1.7, -27, wave ? 40 : 43, 14.2],
      [wave ? -2 : -13, 2, -34, wave ? 33 : 36, 11],
      [wave ? -6 : -9, 2, -39, 21, 7.7],
      [wave ? -8 : -6, 2, -41, 0.1, 0.1],
    ],
    skin,
    48,
  );
  const { position, uv, color } = g.attributes;
  const c = new T.Color();
  for (let i = 0; i < uv.count; i++) {
    const angle = uv.getX(i) * Math.PI * 2;
    const u = Math.cos(angle) * (wave ? 1 : -1);
    const t = uv.getY(i) * 9;
    const top = Math.max(0, -Math.sin(angle));
    const weight = top * bell((t - 4.8) / 2.45);
    // Round thenar eminence, heel of the little finger and a shallow
    // hollow for the water. Reverse the relief for the back of the hand.
    const thumbPad = bell((u + 0.57) / 0.39) * bell((t - 3.57) / 1.32);
    const heel = bell((u - 0.71) / 0.34) * bell((t - 4.21) / 1.96);
    const bowl = bell(u / 0.54) * bell((t - 4.78) / 1.44);
    const fold =
      bell((t - 5.44 + 0.38 * u + 0.28 * u * u) / 0.18) +
      bell((u + 0.19 + 0.114 * (t - 3.7) ** 2) / 0.095) * bell((t - 3.54) / 1.42);
    const tendon = Math.cos((u * (2.14 - 0.11 * (t - 5)) - 0.47) * 2 * Math.PI) * bell((t - 5.41) / 1.92);
    // Sweep the first web down against the thumb without leaving a shelf
    // under the index knuckle. Close the ulnar edges into a shallow bowl.
    const web = bell((t - 6.16) / 1.03) * T.MathUtils.smoothstep(-u, 0.43, 0.97);
    const inside = wave ? 0 : T.MathUtils.smoothstep(u, 0.18, 0.96) * bell((t - 4.68) / 2.15);
    position.setX(i, position.getX(i) + 0.001 * ((wave ? 1 : -1) * 6.1 * web - 5.78 * inside));
    position.setZ(i, position.getZ(i) + 0.001 * (6.9 * web - 1.4 * tendon * top));
    const lift = wave ? 2.8 * u * u + 1.46 * tendon : 11 * thumbPad + 10 * heel - 5 * bowl - 1.35 * fold;
    position.setY(i, position.getY(i) + 0.001 * lift * weight);
    c.setHex(skin).lerp(warm, top * (wave ? 0.24 * bell((t - 6) / 1.4) : 0.52 * (thumbPad + heel)));
    c.lerp(shadow, weight * (wave ? 0.23 - 0.22 * tendon : 0.18 * bowl + 0.73 * fold));
    color.setXYZ(i, c.r, c.g, c.b);
  }
  g.computeVertexNormals();
}

function between(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function digit(
  k: PalmKit,
  wave: boolean,
  r: number,
  start: Point,
  base: Point,
  pip: Point,
  dip: Point,
  end: Point,
  thumb = false,
) {
  const ring = (p: Point, w: number, h: number): Knot => [...p, w * r, h * r];
  const knots: Knot[] = [
    ring(start, 0.56, 0.57),
    ring(base, thumb ? 1.32 : 1.09, thumb ? 1.23 : 1.1),
    ring(between(base, pip, 0.53), thumb ? 1.09 : 0.972, thumb ? 1.09 : 0.99),
    ring(between(base, pip, 0.83), 0.985, 0.947),
    ring(pip, 1, 0.98),
    ring(between(pip, dip, 0.3), 0.91, 0.918),
    ring(between(pip, dip, 0.72), 0.87, 0.89),
    ring(dip, 0.89, 0.86),
    ring(between(dip, end, 0.3), 0.836, 0.804),
    ring(between(dip, end, 0.58), 0.81, 0.784),
    ring(between(dip, end, 0.8), 0.73, 0.69),
    ring(between(dip, end, 0.94), 0.487, 0.46),
    ring(end, 0.006, 0.006),
  ];
  const g = k.tube(knots, skin, 24);
  const { position, normal, uv, color } = g.attributes;
  const c = new T.Color();
  const dorsal = wave ? -Math.PI / 2 : Math.PI / 2;
  for (let i = 0; i < uv.count; i++) {
    const t = uv.getY(i) * (knots.length - 1);
    const a = uv.getX(i) * Math.PI * 2 - dorsal + (thumb ? 0.88 : 0);
    const knuckles = bell((t - 4) / 1.15) + bell((t - 7) / 0.82);
    const crease = bell((t - 4) / 0.19) + bell((t - 7) / 0.17);
    c.setHex(skin).lerp(warm, 0.57 * knuckles + 0.68 * bell((t - 10) / 2));
    c.lerp(shadow, 0.53 * crease + 0.13 * bell((t - 1.29) / 0.76));
    // The nail is part of the distal phalanx. Its curved bed, cuticle and
    // narrow free edge follow the same rings, including the rotated thumb.
    if (t >= 7.5 && Math.cos(a) > 0) {
      const across = Math.sin(a) / (thumb ? 0.77 : 0.716);
      const field = across ** 4 + ((t - 9.16) / 1.48) ** 4;
      const coverage = T.MathUtils.smoothstep(1.29 - field, 0, 0.57);
      c.lerp(plate, 0.86 * coverage);
      c.lerp(edge, coverage * T.MathUtils.smoothstep(t, 9.75, 10.36));
      const relief = 0.00035 * coverage;
      position.setXYZ(
        i,
        position.getX(i) + normal.getX(i) * relief,
        position.getY(i) + normal.getY(i) * relief,
        position.getZ(i) + normal.getZ(i) * relief,
      );
    }
    color.setXYZ(i, c.r, c.g, c.b);
  }
  g.computeVertexNormals();
}

export function openPose(k: PalmKit, waving: boolean) {
  palm(k, waving);
  if (waving) {
    // Knuckles rise into a small arc. Relax the last two fingers slightly
    // towards Lin so the open hand is never a flat, rigid fan.
    digit(k, true, 9.84, [-24, 0, -7], [-30.4, 2.1, -28], [-35, 3, -66], [-40, 0, -90], [-44, -5, -110]);
    digit(k, true, 10.08, [-8, 0, -12], [-9, 3, -34], [-10, 4, -73], [-11, 1, -100], [-12, -4, -122]);
    digit(k, true, 9.43, [9, 0, -12], [11, 2, -33], [16, 1, -68], [20, -3, -92], [23, -9, -111]);
    digit(k, true, 8.5, [22, 0, -8], [29, 0, -27], [39, -1, -53], [45, -5, -71], [50, -12, -87]);
    digit(k, true, 12.26, [7, -6, 36], [-19, -7, 21], [-44, -8, 1], [-62, -9, -15], [-76, -16, -36], true);
  } else {
    // Right palm up. The little fingers meet under the stream, leaving
    // both thumbs free on the outside when this mesh is mirrored.
    digit(k, false, 10.1, [7, 0, -10], [12, 4, -30], [10.1, 14, -64], [8.6, 28, -84], [5.8, 45, -97]);
    digit(
      k,
      false,
      10.36,
      [-10, 0, -11],
      [-9, 3, -34],
      [-10.3, 13, -70],
      [-11.5, 28, -92],
      [-12.5, 45, -106],
    );
    digit(k, false, 9.87, [-25, 1, -10], [-29, 3, -32], [-31, 14, -66], [-31, 29, -86], [-32, 46, -98]);
    digit(k, false, 8.9, [-39, 1, -8], [-48, 5, -26], [-50, 17, -52], [-49, 31, -67], [-49, 46, -77]);
    digit(k, false, 12.16, [2, -7, 39], [18, 1, 22], [34, 13, 1], [41, 27, -21], [37, 45, -43], true);
  }
}
