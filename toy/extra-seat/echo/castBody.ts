import * as T from "three";
import { flowerGuest } from "./castDateStyle";

export type CastKind =
  | "relative"
  | "camera"
  | "date"
  | "wraith"
  | "watcher"
  | "guest"
  | "self"
  | "commuter";
export interface CastPose {
  meeting?: import("./castDateAct").TableMotion;
  time: number;
  /** Gait intensity, 0 stationary and 1 running. Stride is metres travelled. */
  walk?: number;
  stride?: number;
  seated?: number;
  /** Tuck the bag away when posing for a picture. */
  posing?: number;
  /** Stand with toes together and the hem out of the station photograph. */
  shoes?: number;
  toast?: number;
  speak?: number;
  jawOpen?: number;
  /** Date only. Omission uses Lin's current outfit. */
  look?: number;
  smile?: number;
  annoyed?: number;
  eyelids?: number;
  tilt?: number;
  lookAtLens?: number;
  /** Seated, tapping the table with two fingers in thanks. */
  thanks?: number;
  knock?: number;
  /** Target in the character's local coordinates, independent of the table angle. */
  cup?: { point:T.Vector3, weight:number };
  targetYaw?: number;
  targetPitch?: number;
  attack?: number;
  /** Fold at the knees and listen over a sound on the floor. */
  stoop?: number;
  listen?: number;
  sneak?: number;
  reach?: number;
  /** Acknowledging a returned wave with a nod and a smaller wrist gesture. */
  waveReply?: { nod: number; accent: number; sway: number };
  /** Extend the right hand, curling the fingers around a vertical handle. */
  offer?: number;
  /** Bend to pick up a handle at local (-.29, .10, .36). Grip axis lies along +Z. */
  pickup?: number;
  /** Keep the handle upright in the right hand, including while chasing. */
  carrying?: number;
  distance?: number;
  alarm?: number;
  /** Linear exposure and tint. Warm = +1 for tungsten; -1 for blue midnight. */
  light?: number;
  warm?: number;
}

export const pi = Math.PI;
export const tau = pi * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const gauss = (x: number, m: number, w: number) => Math.exp(-(((x - m) / w) ** 2));
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export type XYZ = [number, number, number];
const red = (color: number) => Math.floor(color / 65536);
const green = (color: number) => Math.floor(color / 256) % 256;
export function shade(a: number, s: number) {
  return (
    clamp(Math.round(red(a) * s), 0, 255) * 65536 +
    clamp(Math.round(green(a) * s), 0, 255) * 256 +
    clamp(Math.round((a % 256) * s), 0, 255)
  );
}
export function blend(a: number, b: number, t: number) {
  const k = clamp(t);
  return (
    Math.round(mix(red(a), red(b), k)) * 65536 +
    Math.round(mix(green(a), green(b), k)) * 256 +
    Math.round(mix(a % 256, b % 256, k))
  );
}
export function profile(
  k: number,
  points: readonly (readonly [number, number, ...(number | undefined)[]])[],
  col = 1,
) {
  let i = 1;
  if (k <= points[0][0]) return points[0][col] || 0;
  while (i < points.length && k > points[i][0]) i++;
  if (i === points.length) return points[i - 1][col] || 0;
  const a = points[i - 1];
  const b = points[i];
  const f = (k - a[0]) / (b[0] - a[0]);
  const left = points[Math.max(0, i - 2)];
  const right = points[Math.min(points.length - 1, i + 1)];
  const p = a[col] || 0;
  const q = b[col] || 0;
  const d0 = ((q - (left[col] || 0)) / (b[0] - left[0])) * (b[0] - a[0]);
  const d1 = (((right[col] || 0) - p) / (right[0] - a[0])) * (b[0] - a[0]);
  return mix(p, q, smooth(f)) + f * (1 - f) * ((1 - f) * d0 - f * d1);
}
function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}
export function costume(kind: CastKind, variant: number, look = 0) {
  const i = Math.abs(Math.floor(variant)) % 12;
  const chen = kind === "date" && i === flowerGuest;
  const watcher = kind === "watcher";
  const wraith = kind === "wraith";
  const dead = watcher || wraith;
  const date = kind === "date" || wraith;
  const wedding = kind === "guest";
  const commuter = kind === "commuter";
  const female = date || (!watcher && i % 2 === 1);
  const elder = !date && !dead && !commuter && [0, 1, 6, 7, 10].includes(i);
  const mature = !date && !dead && !commuter && !elder && i !== 4 && i !== 5;
  const rand = seeded(78221 + 31 * i + (date ? 354 : 0));
  const height = watcher
    ? 2.178
    : wraith
      ? 1.973
      : date
        ? chen ? 1.617 : 1.661 + (i % 3) * 0.018
        : (female ? 1.622 : 1.739) +
          (rand() - 0.5) * 0.107 -
          (elder ? 0.042 : 0);
  const skin = watcher
    ? 0xbfb8a3
    : wraith
      ? 0xe6d9cb
      : wedding
        ? 0xb29a89
        : date
          ? 0xffd5bc
          : elder
            ? female
              ? 0xdca385
              : 0xc89070
            : female
              ? 0xe8b496
              : 0xd9a07b;
  const hair = dead
    ? 0x15121b
    : date
      ? [0x281b1a, 0x211c1b, 0x362019][i % 3]
      : elder
        ? [0x5e5751, 0x423633, 0x766d63][i % 3]
        : [0x251b19, 0x20191a, 0x15151b][i % 3];
  const coat = watcher
    ? 0x22222d
    : wraith
      ? [0xa1191b, 0xcbc2aa, 0x401424, 0x8c1714][i % 4]
      : date
        ? [0xd8c5a5, 0x57686a, 0x9e6347][i % 3]
        : wedding
          ? [0x34161a, 0x441d29, 0x181725][i % 3]
          : commuter
            ? [0x222632, 0x332733, 0x242628][i % 3]
            : [
                0x473d34, 0xa22221, 0x2e404b, 0x994554, 0x35364b, 0xc7a187,
                0x60453a, 0x74435c, 0x515745, 0x007370, 0x252b35, 0xa44920,
              ][i];
  const accent = date
    ? [0xbb2a25, 0x294844, 0xe8d8bc][i % 3]
    : watcher
      ? 0x80171d
      : elder
        ? 0xb4844b
        : female
          ? 0xdab892
          : 0x4e657b;
  const trousers = date
    ? [0x403538, 0x493736, 0x37353a][i % 3]
    : dead
      ? 0x191a22
      : maleTone(i);
  const torsoWidth = watcher
    ? 0.222
    : wraith
      ? 0.164
      : date
        ? chen ? 0.188 : 0.158
        : (female ? 0.177 : 0.202) * (elder ? 1.11 : 0.97 + rand() * 0.11);
  const leg = height * (dead ? 0.469 : 0.453);
  const ankle = dead ? 0.099 : 0.087;
  const hip = leg + ankle;
  const shoulder = height * (watcher ? 0.781 : 0.801);
  const neck = height * (watcher ? 0.824 : 0.848);
  const head = height - (dead ? 0.159 : 0.132);
  const upperArm = height * (dead ? 0.222 : 0.174);
  const lowerArm = height * (dead ? 0.204 : 0.153);
  const palm = height * (dead ? 0.065 : 0.053);
  return {
    kind,
    chen,
    look,
    i,
    rand,
    watcher,
    wraith,
    date,
    dead,
    wedding,
    commuter,
    female,
    elder,
    mature,
    height,
    skin,
    hair,
    coat,
    accent,
    trousers,
    torsoWidth,
    leg,
    ankle,
    hip,
    shoulder,
    head,
    neck,
    upperArm,
    lowerArm,
    palm,
  };
}
function maleTone(i: number) {
  return [0x282633, 0x2c2527, 0x38373c, 0x312932, 0x203446][i % 5];
}
export type Person = ReturnType<typeof costume>;

// Every bone works in local coordinates with an unrotated bind pose. We only
// upload one matrix palette and issue one draw for the body, eyes and fabric.
export class Joint extends T.Group {
  bind = new T.Vector3();
  rest = new T.Vector3();
  inverseBind = new T.Matrix4();
  parentIndex = -1;
  index = -1;
}
export function skeleton(p: Person) {
  const root = new T.Group();
  const joints: Joint[] = [];
  function bone(parent: Joint | null, x: number, y: number, z: number) {
    const node = new Joint();
    node.position.set(x, y, z);
    node.rest.copy(node.position);
    node.bind.copy(node.position);
    if (parent) {
      node.bind.add(parent.bind);
      node.parentIndex = parent.index;
      parent.add(node);
    } else root.add(node);
    node.index = joints.length;
    node.inverseBind.makeTranslation(-node.bind.x, -node.bind.y, -node.bind.z);
    joints.push(node);
    return node;
  }
  const hips = bone(null, 0, p.hip, 0);
  const chest = bone(hips, 0, 0.089, 0);
  const head = bone(chest, 0, p.neck - p.hip - 0.089, 0.009);
  const jaw = bone(head, 0, p.head - p.neck - 0.044, 0.034);
  const locks = bone(head, 0, p.head - p.neck + 0.078, -0.045);
  const fringe = bone(head, 0, p.head - p.neck + 0.082, 0.061);
  const eyes = bone(
    head,
    0,
    p.head - p.neck + (p.dead ? 0.012 : 0.0049),
    0.091,
  );
  const gaze = bone(eyes, 0, 0, 0);
  const hem = bone(hips, 0, 0, 0);
  const limbs = [-1, 1].map((s) => {
    const thigh = bone(hips, s * p.torsoWidth * 0.465, 0, 0);
    const shin = bone(thigh, 0, -p.leg * 0.516, 0);
    const foot = bone(shin, 0, -p.leg * 0.484, 0);
    const arm = bone(
      chest,
      s * p.torsoWidth * 0.917,
      p.shoulder - p.hip - 0.089,
      0,
    );
    const elbow = bone(arm, 0, -p.upperArm, 0);
    const hand = bone(elbow, 0, -p.lowerArm, 0);
    const prop =
      p.date && s < 0
        ? bone(hand, 0.013, -p.palm - 0.01, 0)
        : p.kind === "relative" && s < 0
          ? bone(hand, 0.046, -p.palm * 0.924, 0.011)
          : bone(hand, -s * 0.039, -p.palm * 0.71, 0.012);
    return { s, thigh, shin, foot, arm, elbow, hand, prop };
  });
  // Keep the phone separate from the finger curl and retain one shared shader
  // layout for the whole cast.
  const held = bone(limbs[0].hand, 0.035, -p.palm * 1.144, 0.024);
  const palette = joints.map(() => new T.Matrix4());
  const world = joints.map(() => new T.Matrix4());
  function sync() {
    for (const joint of joints) {
      const k = joint.index;
      joint.updateMatrix();
      if (joint.parentIndex === -1) world[k].copy(joint.matrix);
      else world[k].multiplyMatrices(world[joint.parentIndex], joint.matrix);
      palette[k].multiplyMatrices(world[k], joint.inverseBind);
    }
  }
  return {
    root,
    hips,
    chest,
    head,
    jaw,
    locks,
    fringe,
    eyes,
    gaze,
    hem,
    held,
    limbs,
    joints,
    palette,
    sync,
  };
}
export type Rig = ReturnType<typeof skeleton>;
