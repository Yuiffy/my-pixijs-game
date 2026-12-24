import * as T from 'three';
import { kit } from './equipment';
import { tire, frame } from './scooter';
import { basic, blob, box, sign } from './materials';

const paint = '#f3e9d4';
const dark = '#182532';
const glass = '#234254';
const metal = '#b9c4ca';
const stripe = '#138477';
const pi = Math.PI;
const stamp = (
  parent: T.Object3D,
  label: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  angle: number,
  fg = '#f5ffe0',
  bg = '#135949',
) => {
  const plate = new T.Mesh(new T.PlaneGeometry(w, h), basic('#fff', sign(label, fg, bg, 512, Math.round((512 * h) / w))));
  plate.position.set(x, y, z);
  plate.rotation.y = angle;
  parent.add(plate);
};
let prototype: T.Group | undefined;
export function minibus() {
  if (prototype) return prototype.clone();
  const { panel, add, done } = kit();
  panel(dark, 0, 0.37, 0, 4.26, 0.25, 1.59, 0.1);
  panel(paint, 0.21, 0.77, 0, 3.94, 0.7, 1.7, 0.1);
  panel(paint, -1.86, 0.71, 0, 0.83, 0.65, 1.65, 0.14);
  panel(dark, 0.3, 1.39, 0, 3.57, 0.69, 1.54, 0.08);
  panel(paint, 0.31, 1.796, 0, 3.75, 0.16, 1.68, 0.075);
  panel(paint, 2.066, 1.41, 0, 0.18, 0.75, 1.62, 0.08);
  panel(glass, 2.158, 1.405, 0, 0.02, 0.52, 1.4);
  add(new T.BoxGeometry(0.055, 0.96, 1.52).rotateZ(-0.64), glass, -1.72, 1.396, 0);
  panel(dark, -2.279, 0.726, 0, 0.03, 0.32, 0.93);
  panel(dark, -2.22, 0.43, 0, 0.18, 0.17, 1.62, 0.058);
  panel(metal, 2.15, 0.42, 0, 0.14, 0.16, 1.66, 0.05);
  for (let i = 0; i < 3; i++) panel(metal, -2.302, 0.64 + i * 0.08, 0, 0.016, 0.023, 0.88);
  for (const s of [-1, 1]) {
    panel('#fff4c5', -2.263, 0.79, 0.62 * s, 0.068, 0.174, 0.282, 0.035, true);
    panel('#ff493b', 2.157, 1.03, 0.739 * s, 0.04, 0.58, 0.103, 0.015, true);
    panel('#ffc263', 2.162, 0.92, 0.739 * s, 0.048, 0.09, 0.105, 0.02, true);
    add(new T.BoxGeometry(0.073, 0.99, 0.082).rotateZ(-0.64), paint, -1.71, 1.393, 0.765 * s);
    panel(paint, 0.294, 1.39, 0.77 * s, 3.48, 0.72, 0.075, 0.03);
    for (const x of [-1.011, 0.144, 1.364]) panel(glass, x, 1.407, s * 0.812, x < 0 ? 0.8 : 1.09, 0.553, 0.036, 0.017);
    panel(stripe, 0.08, 0.638, 0.853 * s, 4.07, 0.112, 0.01);
    for (const x of [-0.508, 0.785]) {
      panel(dark, x, 1.1, s * 0.853, 0.012, 1.31, 0.015);
      panel(dark, x - 0.164, 1.022, s * 0.867, 0.182, 0.042, 0.032, 0.014);
    }
    panel(dark, -1.42, 1.207, 0.908 * s, 0.133, 0.146, 0.292, 0.061);
    panel(metal, 0.34, 1.907, 0.637 * s, 3.22, 0.055, 0.055);
    for (const x of [-1.41, 1.38]) {
      add(new T.CylinderGeometry(0.36, 0.36, 0.16, 26).rotateX(pi / 2), '#121a21', x, 0.36, 0.804 * s);
      add(new T.CylinderGeometry(0.22, 0.22, 0.03, 18).rotateX(pi / 2), metal, x, 0.36, 0.895 * s);
      for (let j = 0; j < 6; j++) add(
          new T.CylinderGeometry(0.039, 0.039, 0.03, 8).rotateX(pi / 2),
          dark,
          x + 0.145 * Math.cos((j * pi) / 3),
          0.36 + 0.145 * Math.sin((j * pi) / 3),
          0.91 * s,
        );
    }
  }
  // Black recess stays behind the sliding door.
  panel('#101a20', 0.143, 1.061, -0.881, 1.2, 1.22, 0.023);
  panel(metal, 0.143, 0.36, -0.903, 1.16, 0.043, 0.138);
  const body = done();
  const door = kit();
  door.panel(paint, 0, 1.09, 0, 1.23, 1.31, 0.06, 0.027);
  door.panel(glass, 0, 1.407, -0.034, 1.09, 0.553, 0.02);
  door.panel(stripe, 0, 0.638, -0.041, 1.22, 0.112, 0.01);
  door.panel(dark, -0.412, 0.969, -0.06, 0.172, 0.04, 0.044, 0.015);
  const slide = door.done();
  slide.name = 'slide';
  slide.position.set(0.14, 0, -0.924);
  body.add(slide);
  stamp(slide, '五 星 街', 0.728, 0.187, 0, 0.84, -0.039, pi, '#10635b', paint);
  stamp(body, '桂B·52077', 0.497, 0.144, -2.319, 0.514, 0, -pi / 2, '#fff', '#153e92');
  stamp(body, '桂B·52077', 0.497, 0.144, 2.197, 0.774, 0, pi / 2, '#fff', '#153e92');
  blob(body, '#071321', 6.82, 3.27, 0.84).position.y = 0.024;
  prototype = body;
  return body.clone();
}

const bikes: T.Group[] = [];
export function electric(i: number) {
  const k = i % 3;
  if (!bikes[k]) {
    const b = frame(['#ffb644', '#6be0c9', '#ed695b'][k]);
    for (const z of [0.61, -0.6]) {
      const wheel = tire();
      wheel.position.set(0, 0.249, z);
      b.add(wheel);
    }
    blob(b, '#091721', 1.7, 3.14, 0.9).position.y = 0.021;
    bikes[k] = b;
  }
  return bikes[k].clone();
}

export function telephone() {
  const { panel, done } = kit();
  for (const x of [-0.705, 0.705]) {
    for (const z of [-0.625, 0.625]) panel(stripe, x, 1.24, z, 0.09, 2.48, 0.09);
    panel(stripe, x, 0.35, 0, 0.086, 0.7, 1.21);
    panel(paint, x, 0.721, 0, 0.09, 0.062, 1.18);
  }
  panel(stripe, 0, 1.19, 0.64, 1.4, 2.38, 0.075);
  panel(dark, 0, 0.06, 0, 1.49, 0.12, 1.38);
  panel(stripe, 0, 2.447, 0, 1.591, 0.432, 1.47, 0.09);
  panel('#eaffea', 0, 2.232, 0, 1.23, 0.032, 1.23, 0, true);
  panel(metal, 0, 1.331, 0.429, 0.674, 0.87, 0.327, 0.04);
  panel(dark, 0, 1.333, 0.26, 0.578, 0.732, 0.03);
  panel('#85f1af', 0, 1.57, 0.231, 0.413, 0.12, 0.02, 0, true);
  panel('#e24e2c', 0.348, 1.394, 0.208, 0.087, 0.411, 0.102, 0.037);
  for (const y of [1.19, 1.6]) panel('#e24e2c', 0.348, y, 0.208, 0.15, 0.116, 0.123, 0.046);
  for (let i = 0; i < 12; i++) panel(metal, ((i % 3) - 1) * 0.091, 1.424 - 0.098 * Math.floor(i / 3), 0.228, 0.076, 0.057, 0.026);
  const root = done();
  const clear = new T.MeshBasicMaterial({ transparent: true, opacity: 0.24, color: '#79ffed', depthWrite: false });
  for (const x of [-0.707, 0.707]) box(root, clear, x, 1.488, 0, 0.032, 1.48, 1.225);
  stamp(root, '☎   公用电话', 1.31, 0.302, 0, 2.443, -0.74, pi, '#074539', '#beffdd');
  stamp(root, '☎   公用电话', 1.31, 0.302, 0, 2.443, 0.74, 0, '#074539', '#beffdd');
  blob(root, '#51ffc8', 4, 4, 0.38, true).position.y = 0.025;
  return root;
}
