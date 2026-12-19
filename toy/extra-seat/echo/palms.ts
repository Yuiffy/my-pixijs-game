import * as T from "three";
import { pi, vec } from "./art";
import { furnishing } from "./reunionFurniture";
import { foldedRedUmbrella } from "./reunionUmbrella";
import { reunionActions } from "./reunionPlan";
import { dist } from "./plan";
import type { Play } from "./play";
import { ramp } from "./walker";

const skin = 0xe3ad91;
const blush = 0xdc9279;
const shade = 0xc08a72;
const thumb = 0xeba386;
const crease = 0xaf7361;
const shirt = 0x364240;
const sleeve = 0x273435;
const fabric = 0x526055;

// All pieces are shaped around a grip, in metres, looking down the -Z axis.
// Mirror the cupped palm for the other arm. The wrist remains below the lens.
function hands(closed: boolean) {
  const k = furnishing(1.53);
  const { shape, filament } = k;
  const segment = (from: number[], to: number[], radius: number, c: number) => {
    const a = vec(from[0], from[1], from[2]);
    const b = vec(to[0], to[1], to[2]);
    const dir = b.clone().sub(a);
    const mid = b.clone().lerp(a, 0.5);
    const bone = new T.CylinderGeometry(
      radius * 0.93,
      radius,
      dir.length(),
      12,
    );
    bone.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), dir.normalize()),
    );
    k.add(bone.translate(mid.x, mid.y, mid.z), c, 0.021);
    shape(
      ...(to as [number, number, number]),
      2 * radius,
      2 * radius,
      2 * radius,
      c,
    );
  };
  const base = closed ? [0.048, -0.019, 0.022] : [0, 0, 0.028];
  const wrist = closed ? [0.083, -0.074, 0.101] : [0.021, -0.032, 0.104];
  const elbow = closed ? [0.229, -0.308, 0.256] : [0.114, -0.17, 0.293];
  segment(base, wrist, 0.03, shade);
  segment(wrist, elbow, 0.052, sleeve);
  for (let i = 0; i < 9; i++) {
    const t = 0.022 + i * 0.027;
    const a = wrist.map((v, j) => v + t * (elbow[j] - v));
    const b = wrist.map((v, j) => v + (t + 0.024) * (elbow[j] - v));
    const g = new T.CylinderGeometry(
      0.045 + i * 0.00043,
      0.045 + i * 0.00043,
      0.0092,
      20,
    );
    const dir = vec(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), dir));
    k.add(
      g.translate(a[0], a[1], a[2]),
      i === 0 ? fabric : i % 2 ? shirt : sleeve,
      0.012,
    );
  }
  if (closed) {
    shape(
      0.04,
      -0.004,
      0.011,
      0.05,
      0.093,
      0.091,
      skin,
      -0.2,
      -0.19,
      -0.33,
      17,
    );
    for (let i = 0; i < 4; i++) {
      const y = 0.026 - i * 0.021;
      const r = 0.01085 - i * 0.00045;
      const a = [0.041, y, -0.006];
      const b = [0.015, y + 0.003, -0.032];
      const c = [-0.018, y + 0.002, -0.027];
      const d = [-0.029, y - 0.004, -0.008];
      segment(a, b, r, shade);
      segment(b, c, r, blush);
      segment(c, d, r, skin);
      shape(-0.035, y - 0.001, -0.012, 0.005, 0.013, 0.014, 0xe7b99d, -0.36);
      filament(
        [
          [0.013, y - 0.003, -0.04],
          [0.013, y + 0.004, -0.04],
        ],
        0.0006,
        crease,
      );
    }
    shape(0.029, 0.003, 0.033, 0.05, 0.065, 0.042, blush, 0, 0.31, -0.13, 14);
    segment([0.029, 0.003, 0.035], [0.004, 0.026, 0.032], 0.0134, thumb);
    segment([0.004, 0.026, 0.032], [-0.022, 0.011, 0.025], 0.0128, skin);
    shape(-0.018, 0.013, 0.037, 0.017, 0.014, 0.003, 0xf3c2a4, 0, 0, 0.5);
  } else {
    shape(0, 0.001, 0.006, 0.091, 0.036, 0.114, skin, 0, 0.17, 0, 18);
    shape(0.026, 0.004, -0.002, 0.039, 0.031, 0.086, shade, 0, 0.04, 0.06, 13);
    shape(
      -0.025,
      0.012,
      0.022,
      0.036,
      0.027,
      0.055,
      blush,
      0,
      -0.032,
      0.087,
      14,
    );
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.0202;
      const z = -[0.101, 0.114, 0.104, 0.082][i];
      const y = 0.044 + 0.004 * Math.abs(i - 1);
      const r = 0.01043 - i * 0.0005;
      const a = [x, 0.003, -0.032];
      const b = [x * 1.04, 0.009, z * 0.67];
      const c = [x * 1.03, y * 0.58, z * 0.88];
      const d = [x * 0.989, y, z];
      segment(a, b, r, skin);
      segment(b, c, r * 0.98, skin);
      segment(c, d, r * 0.965, blush);
      filament(
        [
          [b[0] - 0.006, b[1] + 0.008, b[2] + 0.002],
          [b[0] + 0.006, b[1] + 0.008, b[2]],
        ],
        0.00069,
        crease,
      );
    }
    segment([-0.027, 0.014, 0.017], [-0.047, 0.029, -0.008], 0.013, blush);
    segment([-0.047, 0.029, -0.008], [-0.045, 0.045, -0.039], 0.012, skin);
    filament(
      [
        [-0.029, 0.017, -0.02],
        [0.002, 0.019, -0.012],
        [0.027, 0.015, -0.019],
      ],
      0.00075,
      crease,
    );
    filament(
      [
        [-0.008, 0.018, 0.038],
        [-0.006, 0.019, 0.014],
        [-0.019, 0.017, -0.006],
      ],
      0.00068,
      crease,
    );
  }
  return new T.Mesh(
    k.finish(),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
}

export const grasp = () => hands(true);

export function dailyGestures(camera: T.Camera) {
  const right = hands(false);
  const left = right.clone();
  left.scale.x = -1;
  const closed = grasp();
  const red = foldedRedUmbrella();
  const hold = new T.Group();
  hold.add(red, closed);
  const splash = new T.Group();
  const bead = new T.SphereGeometry(1, 7, 5);
  const pearl = new T.MeshBasicMaterial({
    color: 0xcde4f5,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
  });
  for (let i = 0; i < 31; i++) splash.add(new T.Mesh(bead, pearl));
  camera.add(right, left, hold, splash);
  return (p: Play) => {
    const s = p.story;
    const home = s.homeLife;
    const wet = home.sink;
    const age = 3 - wet;
    const h =
      ramp((age - 0.19) / 0.86) *
      ramp((wet - 0.67) / 0.81) *
      ramp((1.9 - dist(p, reunionActions.sink)) / 0.61);
    right.visible = h > 0.02;
    left.visible = right.visible;
    splash.visible = right.visible;
    if (right.visible) {
      for (const sign of [-1, 1]) {
        const palm = sign > 0 ? right : left;
        palm.position.set(
          sign * (0.061 + 0.035 * (1 - h)),
          -0.347 + 0.243 * h + 0.004 * Math.cos(age * 8 + sign),
          -0.42 + 0.094 * h,
        );
        palm.rotation.set(0.16 + 0.43 * h, -sign * 0.073, sign * 0.322);
      }
      splash.children.forEach((o, i) => {
        const a = (age * 1.67 + i * 0.391) % 1;
        o.position.set(
          0.094 * Math.sin(i * 3.785) * a,
          -0.308 + 0.295 * h + 0.114 * a - 0.22 * a * a,
          -0.342 + 0.121 * a + 0.029 * Math.sin(i),
        );
        o.scale.set(0.0021, 0.0032 + 0.003 * a, 0.0021);
      });
    }
    // A glimpse at the door and again when she comes into view on the last bridge.
    const hook = home.pickup;
    const sway = p.walking * Math.sin(p.stride * 4.4);
    const carrying = s.last && !s.kind && home.umbrella && !s.chase;
    const lift = s.second
      ? ramp((1.79 - hook) / 0.38) * ramp(hook / 0.64)
      : carrying
        ? ramp((s.time - 0.13) / 0.53)
        : 0;
    hold.visible = lift > 0.003;
    if (hold.visible) {
      hold.position.set(
        0.287 + 0.073 * (1 - lift) + 0.007 * sway,
        -0.55 + lift * (carrying ? 0.337 : 0.411) + 0.012 * sway,
        -0.48 + 0.018 * Math.sin(p.clock),
      );
      hold.rotation.set(
        0.071 + 0.045 * sway,
        -0.13,
        -0.1 - 0.106 * Math.sin(p.clock * 0.6),
      );
      red.rotation.set(-pi * 0.618 - 0.14 * (1 - lift), 0.21, 0.689, "YXZ");
      red.rotateY(0.55);
      // Carry with the thumb towards the crook. The fingers stay wrapped
      // around the handle as the folded canopy swings away from the body.
      const up = vec(0, -1, 0).applyQuaternion(red.quaternion);
      const side = vec(0, 0, 0).crossVectors(up, vec(0, 0, 1)).normalize();
      const back = vec(0, 0, 0).crossVectors(side, up);
      closed.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, back));
    }
  };
}
