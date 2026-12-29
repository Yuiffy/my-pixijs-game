import * as T from 'three';
import { expressions } from './whale-face';
import { Batch, V, group, place, tau, tint, blend, pigment, Weather } from './paint';
import { clamp, dice, mix } from './island';
import { halfHeight, hood, ring } from './saddle';

// Based on the local 弥鲸 turnaround and the little peeking emote. Front is
// +z, as for the rest of the game. Face coordinates read left-to-right.
const { cos, sin, sqrt, PI, max, abs, sign } = Math;
const blue = 0x81bbff;
const white = 0xfffcff;
const ink = 0x211c39;
const hair = 0x27253f;
const peach = 0xffdfd4;
const origin: V = [0, 0, 0];

function suit(b: Batch) {
  const cols = 52;
  let prev: V[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = PI * (i / 40 - 0.5);
    const y = halfHeight * sin(a);
    const [w, d] = ring(y);
    const next = Array.from({ length: cols }, (_, j): V => [w * sin((j * tau) / cols), y, d * cos((j * tau) / cols)]);
    if (i) {
      const paint = blend(0x5395ed, 0x98cdff, (y + 9) / 20);
      for (let j = 0; j < cols; j++) {
        const k = (j + 1) % cols;
        b.quad(prev[j], prev[k], next[k], next[j], paint, origin);
      }
    }
    prev = next;
  }
  for (const s of [-1, 1]) {
    // These are the two white spots on the sides of the blue hood.
    b.oval(7.1 * s, 2.41, 1.39, 0.294, 0.987, 0.94, white, 16, 10);
  }

  // The bib curves around the belly. Follow its ribs from collar to hem so
  // even a side view reveals the grooves without a large image texture.
  const panel = (u: number, t: number, lift = 0): V => {
    const y = mix(0.559 - u * u * 0.63, -10.5 + u * u * 2.13, t);
    const x = u * (4.67 + 0.53 * sin(PI * t) - 1.13 * t ** 4);
    const z = hood(x, y);
    return [x, y, z + 0.132 + lift];
  };
  const ribs = [-1, -0.818, -0.615, -0.404, -0.2, 0, 0.2, 0.404, 0.615, 0.818, 1];
  for (let i = 0; i < 22; i++) {
    const t = i / 22;
    const a = (i + 1) / 22;
    ribs.forEach((u, k) => {
      if (k === 0) return;
      const v = ribs[k - 1];
      const c = blend(0xd9d8f7, white, t * 3);
      b.quad(panel(u, t), panel(v, t), panel(v, a), panel(u, a), c, origin);
      if (k < ribs.length - 1 && a < 0.887 - u * u * 0.223) {
        const l = 0.0154 * (1 - t ** 3);
        b.quad(
          panel(u - l, t, 0.033),
          panel(u + l, t, 0.033),
          panel(u + l, a, 0.033),
          panel(u - l, a, 0.033),
          blend(0x989acc, 0xbbc6ee, t),
          origin,
        );
      }
    });
  }
}

// Helical, bevelled growth ridges on the single ivory-gold tusk. Its
// centreline leans forward from the forehead, clear of both front riders.
function horn(b: Batch) {
  const at = (p: number, angle: number): V => {
    const a = p * tau * 4.32 - angle + 0.1;
    const phase = a / tau - Math.floor(a / tau);
    const bevel = mix(0.855, 1, clamp(Math.min(phase * 3.4, (1 - phase) * 10)));
    const r = 2.29 * (1 - p) ** 0.838 * bevel;
    return [r * sin(angle), 8.572 + p * 6.687 - 0.496 * r * cos(angle), 4.09 + p * 3.822 + 0.868 * r * cos(angle)];
  };
  const cols = 24;
  // Advancing phase along the cone also advances the edge one full turn.
  const pitch = 4.32;
  const steps = [0, 0.074, 0.148, 0.26, 0.53, 0.81, 0.945, 1];
  const shades = [0xba7740, 0xffce74, 0xffedaf, 0xffe19b, 0xffcf77, 0xffbc5b, 0xd58a3a];
  for (let j = 0; j < cols; j++) {
    const pt = (i: number, v: number) => at(clamp((v + i / cols - 0.1 / tau) / pitch), (i / cols) * tau);
    for (let i = -1; i <= 4; i++) {
      for (let k = 0; k < shades.length; k++) {
        const v = i + steps[k];
        const w = i + steps[k + 1];
        const u = clamp((v + j / cols) / pitch);
        const axis: V = [0, 8.572 + u * 6.687, 4.09 + u * 3.822];
        b.quad(pt(j, v), pt(j + 1, v), pt(j + 1, w), pt(j, w), shades[k], axis);
      }
    }
  }
}

// A continuous convex face beneath the fringe. All facial features use the
// local surface coordinates before the model is posed and lit.
const face = (x: number, y: number, lift: number): V => {
  const r = (x / 5.875) ** 2 + ((y - 3.19) / 5.02) ** 2;
  return [-x, y, hood(x, y) + lift + 0.46 * max(0, 1 - r)];
};
function patch(
  b: Batch,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  lift: number,
  power = 1,
  turn = 0,
  steps = 2,
) {
  const n = steps >= 10 ? 64 : w > 2 ? 42 : w > 0.5 ? 22 : 12;
  const curve = (k: number) => sign(k) * abs(k) ** power;
  const pt = (j: number, t: number) => {
    const angle = (j / n) * tau;
    const u = w * t * curve(cos(angle));
    const v = h * t * curve(sin(angle));
    return face(x + u * cos(turn) - v * sin(turn), y + v * cos(turn) + u * sin(turn), lift);
  };
  for (let i = 1; i <= steps; i++) {
    for (let j = 0; j < n; j++) {
      const l = (i - 1) / steps;
      const r = i / steps;
      b.quad(pt(j, l), pt(j, r), pt(j + 1, r), pt(j + 1, l), color, origin);
    }
  }
}

function bob(b: Batch) {
  patch(b, 0, 3.218, 5.77, 5.035, 0x4e80d6, 0.112, 1, 0, 6);
  patch(b, 0, 3.188, 5.628, 4.949, ink, 0.237, 1, 0, 6);
  // Asymmetrical swept fringe and tapered locks on either side of the face.
  const cut = [
    [-5.62, 3.12],
    [-5.56, 1.24],
    [-5.29, 0.194],
    [-4.92, -0.793],
    [-4.482, -1.437],
    [-3.893, -1.796],
    [-4.074, -0.729],
    [-4.15, 0.394],
    [-4.123, 2.395],
    [-3.974, 3.309],
    [-3.593, 4.259],
    [-3.29, 4.988],
    [-3.154, 4.129],
    [-2.891, 3.563],
    [-2.383, 3.331],
    [-1.838, 3.39],
    [-2.044, 4.165],
    [-1.697, 3.682],
    [-1.156, 3.17],
    [-0.377, 2.939],
    [0.421, 2.934],
    [0.824, 3.113],
    [0.955, 3.934],
    [1.19, 3.458],
    [1.575, 3.3],
    [2.333, 3.412],
    [2.15, 4.231],
    [2.604, 3.606],
    [3.057, 3.383],
    [3.584, 3.398],
    [3.441, 4.202],
    [3.786, 3.715],
    [4.137, 2.786],
    [4.205, 1.44],
    [4.048, -0.376],
    [3.68, -1.608],
    [4.438, -1.282],
    [5.022, -0.54],
    [5.412, 0.247],
    [5.652, 1.737],
    [5.62, 3.12],
  ];
  const point = (i: number, t: number) => {
    const [x, y] = cut[i];
    const u = mix(x, clamp(x, -5.61, 5.61), t);
    const top = 3.18 + 4.875 * sqrt(max(0, 1 - (u / 5.63) ** 2));
    const ridge = 6.12 - 0.049 * x * x + 0.105 * x;
    const part = clamp(ridge, y + 0.17, top - 0.18);
    const height = t <= 0.5 ? mix(y, part, t * 2) : mix(part, top, 2 * t - 1);
    return face(u, height, 0.569 + 0.129 * sin(t * PI));
  };
  for (let j = 1; j < cut.length; j++) {
    const bands = [0, 0.038, 0.25, 0.433, 0.5, 0.538, 0.74, 1];
    // Close the underside of the fringe against the forehead.
    const inner = (i: number) => face(cut[i][0], cut[i][1], 0.205);
    b.quad(point(j - 1, 0), point(j, 0), inner(j), inner(j - 1), ink, origin);
    for (let i = 0; i < bands.length - 1; i++) {
      const a = bands[i];
      const d = bands[i + 1];
      const shine = i === 3 && j >= 8 && j <= 34 && ![10, 15, 19, 23, 27, 31].includes(j);
      const c =
        i === 0 ? ink : shine ? (j % 4 === 0 ? 0xa19bde : 0x7d77b0) : i >= 4 ? 0x343150 : j % 5 === 1 ? 0x2d2a48 : hair;
      b.quad(point(j - 1, a), point(j, a), point(j, d), point(j - 1, d), c, origin);
    }
  }

  // One lilac fish-shaped clip, with a matching straight pin beneath.
  const clip = (points: number[][], color: number, z: number) => {
    const x0 = points.reduce((sum, q) => sum + q[0], 0) / points.length;
    const y0 = points.reduce((sum, q) => sum + q[1], 0) / points.length;
    const on = (x: number, y: number, h: number) => face(3.878 + x, 4.862 + y + x * 0.179, h);
    const center = on(x0, y0, z + 0.021);
    for (let j = 0; j < points.length; j++) {
      const [x, y] = points[j];
        const [u, v] = points[(j + 1) % points.length];
      const edge = (t: number, r: number, h: number) => on(x0 + (mix(x, u, t) - x0) * r, y0 + (mix(y, v, t) - y0) * r, h);
      for (let k = 0; k < 5; k++) {
        const at = k / 5;
          const next = (k + 1) / 5;
        const a = edge(at, 1, z);
          const d = edge(next, 1, z);
        const l = edge(at, 1.137, z - 0.03);
          const right = edge(next, 1.137, z - 0.03);
        b.tri(center, a, d, color, origin);
        b.quad(a, d, right, l, ink, origin);
        b.quad(l, right, edge(next, 1.137, 0.45), edge(at, 1.137, 0.45), ink, origin);
      }
    }
  };
  clip(
    [
      [-0.32, 0],
      [-1.19, 0.528],
      [-1.06, -0.378],
    ],
    0xc2a0f9,
    0.767,
  );
  clip(
    [
      [-0.621, 0],
      [0, 0.526],
      [0.694, 0],
      [0, -0.481],
    ],
    0xe2c3ff,
    0.798,
  );
  const eye = face(4.071, 4.956, 0.83);
  b.oval(...eye, 0.098, 0.102, 0.117, ink, 9, 6);
  const pin = (k: number, rise: number) => face(3.748 + k * 0.724, 3.817 - k * 0.06, rise);
  for (let j = 0; j < 8; j++) {
    const k = j / 4 - 1;
    b.tube(pin(k, 0.647), pin(k + 0.25, 0.647), 0.128, 0.128, ink, 8);
    b.tube(pin(k, 0.721), pin(k + 0.25, 0.721), 0.084, 0.084, 0xc7b6ff, 8);
  }
}
function cheeks(parent: T.Object3D, u: Weather) {
  const skin = new Batch();
  patch(skin, 0, 2.322, 4.467, 3.915, 0xffffff, 0.431, 0.721, 0, 11);
  // Use the surface gradient for a continuous cheek silhouette even in
  // close-up. The white vertex colour modulates only the light in pigment.
  for (let k = 0; k < skin.xyz.length; k += 3) {
    const x = skin.xyz[k];
    const y = skin.xyz[k + 1];
    const axisX = face(x - 0.01, y, 0)[2] - face(x + 0.01, y, 0)[2];
    const axisY = face(x, y - 0.01, 0)[2] - face(x, y + 0.01, 0)[2];
    const f = 127 / Math.hypot(axisX, axisY, 0.02);
    skin.normals[k] = Math.round(axisX * f);
    skin.normals[k + 1] = Math.round(axisY * f);
    skin.normals[k + 2] = Math.round(-0.02 * f);
  }
  const material = pigment(u, 'face', expressions());
  skin.mesh(material, parent);
  return material.uniforms.expression;
}

// A tapered, trailing stem and two soft leaf-shaped flukes, joined to the
// lower back. The tail follows the swimming motion independently of the feet.
function flukes(b: Batch) {
  type Slice = [number, number, number, number, number];
  function loft(sections: Slice[], s: number) {
    const count = 18;
    let prev: V[] = [];
    let previous: V = [0, 0, 0];
    for (const [x, y, z, w, h] of sections) {
      const mid: V = [s * x, y, z];
      const next = Array.from(
        { length: count },
        (_, j): V => [s * x + w * cos((j * tau) / count), y + h * sin((j * tau) / count), z],
      );
      if (prev.length) {
        const inside: V = [(mid[0] + previous[0]) / 2, (mid[1] + previous[1]) / 2, (z + previous[2]) / 2];
        for (let j = 0; j < count; j++) {
          const k = (j + 1) % count;
          const c = j < count / 2 ? blue : s === 0 ? 0xc0ddff : 0x60a0f5;
          b.quad(prev[j], prev[k], next[k], next[j], c, inside);
        }
      }
      previous = mid;
      prev = next;
    }
  }
  loft(
    [
      [0, 1.84, 2, 4.544, 2.862],
      [0, 0.687, -0.42, 3.516, 2.212],
      [0, -0.41, -2.05, 2.837, 1.429],
      [0, -1.145, -3.98, 1.844, 0.982],
      [0, -1.24, -5.582, 1.227, 0.606],
      [0, -0.97, -7.228, 0.88, 0.54],
      [0, -0.34, -8.46, 1.45, 0.556],
      [0, 0.123, -9.88, 0.067, 0.027],
    ],
    0,
  );
  for (const s of [-1, 1]) {
    loft(
      [
        [0.14, -1.016, -7.323, 0.561, 0.313],
        [0.74, -0.609, -8.359, 0.977, 0.577],
        [1.468, 0.29, -9.668, 1.431, 0.716],
        [2.639, 1.25, -10.949, 1.689, 0.689],
        [3.795, 2.117, -12.186, 1.382, 0.598],
        [4.945, 2.974, -13.255, 0.852, 0.462],
        [5.68, 3.739, -14.094, 0.336, 0.258],
        [6.07, 4.493, -14.572, 0, 0],
      ],
      s,
    );
  }
}

export function miJing(scene: T.Object3D, m: T.Material, u: Weather) {
  const root = group(scene);
  const b = new Batch();
  suit(b);
  horn(b);
  bob(b);
  b.mesh(m, root);
  const expression = cheeks(root, u);
  const f = new Batch();
  flukes(f);
  const tail = place(f.mesh(m, root), 0, -7.487, -3.389);
  const limbs = [-1, 1].map((s) => {
    const arm = new Batch();
    arm.tube([0, 0, 0], [s * 4.134, 0, 0], 1.111, 0.883, peach, 15, false);
    arm.oval(0, 0, 0, 1.112, 1.102, 1.102, peach, 14, 9);
    arm.oval(4.102 * s, 0, 0, 1.036, 0.914, 0.914, peach, 14, 9);
    arm.oval(3.829 * s, 0.645, 0.332, 0.493, 0.485, 0.532, peach, 10, 7);
    const foot = new Batch();
    foot.tube([0, 0, 0], [0, -3.074, 0], 1.493, 1.165, peach, 14, false);
    foot.oval(0, 0, 0, 1.502, 1.507, 1.51, peach, 16, 9);
    foot.oval(0, -3.014, 0.339, 1.186, 0.936, 1.553, peach, 16, 9);
    return {
      s,
      arm: place(arm.mesh(m, root), s * 5.292, -1.511, 4.479),
      foot: place(foot.mesh(m, root), s * 2.834, -8.126, 3.1),
    };
  });
  const dust = new Batch();
  const r = dice(45);
  for (let i = 0; i < 53; i++) {
    const a = r() * tau;
    const z = -8 - r() * 27;
    const x = (4 - z * 0.086) * cos(a) + z * 0.29;
    const y = -5.04 - z * 0.267 + (3 - z * 0.055) * sin(a);
    const s = 0.041 + r() ** 2 * 0.259;
    const c = tint(i % 4 === 0 ? 0xffc653 : 0xf5f7ff, 1.22);
    dust.oval(x, y, z, s, s * (i % 6 ? 1 : 2.736), s, c, 5, 4);
    if (i % 6 === 0) dust.oval(x, y, z, 2.28 * s, s, s, c, 5, 4);
  }
  const sparkles = dust.mesh(m, root);
  return {
    root,
    pose(x: number, y: number, z: number, yaw: number, time: number) {
      place(root, x, y, z);
      root.rotation.y = -yaw;
      const t = time % 7.4;
      expression.value = (t > 2.6 && t < 2.83) || (t > 5.71 && t < 6.346) ? 0.5 : 0;
      tail.rotation.x = -0.11 + 0.174 * sin(time * 1.67);
      tail.rotation.z = -0.758 + 0.182 * sin(time * 1.13 + 0.71);
      tail.rotation.y = -0.372 + 0.115 * sin(time * 0.886);
      for (const { arm, foot, s } of limbs) {
        const wave =
          s < 0 && t > 4.73 && t < 6.72 ? sin(((t - 4.73) * PI) / 1.99) * (0.91 + 0.175 * sin(time * 14)) : 0;
        arm.rotation.z = s * (-0.127 + 0.165 * sin(time * 2.38 + s * 0.7) + wave);
        arm.rotation.y = s * (0.25 + 0.13 * cos(time * 2.5 + s));
        foot.rotation.z = s * 0.122;
        foot.rotation.x = 0.492 + s * 0.296 * sin(time * 2.386);
      }
      sparkles.rotation.z = 0.187 * sin(time * 0.731);
      sparkles.position.y = 0.865 * sin(time * 1.58);
    },
  };
}
