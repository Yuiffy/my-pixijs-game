import * as T from 'three';
import {
  Point,
  ground,
  distance,
  dice,
  bearing,
  drums,
  launchers,
  cables,
  cablePoint,
  bells,
  tones,
  lifts,
  bridge,
  mix,
  half,
  spine,
} from './island';
import { Batch, V, tau, group, place, tint, blend } from './paint';
import { chimeClock } from './things';
import type { Trip } from './walk';

const { sin, cos, PI } = Math;
const dark = 0x33434b;
const red = 0xde4329;
const terra = 0xeb5e34;
const yellow = 0xffbe3c;
const white = 0xfff2d0;
const walnut = 0x57382d;
const oak = 0xb5713d;
const pine = 0xe6ad65;
const green = 0x208e71;
const alt = (p: Point) => ground(p.x, p.z);
function tent(b: Batch, x: number, z: number, c: number) {
  const y = ground(x, z);
  const apex: V = [x, y + 3.06, z - 2.03];
  const foot: V = [x, y + 3.06, z + 2.2];
  b.tri([x - 2.3, y - 0.29, z + 2.2], [x + 2.3, y - 0.29, z + 2.2], foot, c);
  b.tri([x - 2.28, y - 0.29, z - 2.03], [x + 2.28, y - 0.29, z - 2.03], apex, tint(c, 0.94));
  b.tri([x - 1.14, y - 0.15, z - 2.08], [x + 1.14, y - 0.15, z - 2.08], [x, y + 2.48, z - 2.076], 0x3f3a3d);
  for (const s of [-1, 1]) {
    b.quad(apex, foot, [x + s * 2.31, y - 0.29, z + 2.2], [x + s * 2.31, y - 0.29, z - 2.03], c);
    b.tube([x, y + 3.25, z - 2.12], [x + s * 2.34, y - 0.28, z - 2.12], 0.081, 0.072, pine);
    b.tube([x + s * 1.16, y + 1.6, z - 1.7], [x + s * 3.44, y - 0.11, z - 2.98], 0.028, 0.028, white, 4);
    b.tube([x + s * 2.35, y + 0.108, z + 2.2], [x + s * 2.35, y + 0.108, z - 2.03], 0.167, 0.167, white, 4);
    b.pole(x + s * 3.44, y - 0.389, z - 2.98, 0.62, 0.086, 0.086, walnut);
    b.box(x + s * 1.6, y + 1.13, z - 0.19, 0.08, 0.82, 1.21, 0xe2d8b4, 0, s * 0.59);
    b.box(x + s * 1.645, y + 1.14, z - 0.19, 0.08, 0.702, 1.07, 0x405460, 0, s * 0.59);
  }
  b.tube([x, y + 3.11, z - 2.26], [x, y + 3.11, z + 2.32], 0.077, 0.077, walnut);
}
function camp(b: Batch) {
  tent(b, -8, 0, 0xf99627);
  tent(b, 7, 3, green);
  const y = ground(0, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * tau;
    b.oval(-2.93 + cos(a) * 1.13, y + 0.149, -2.26 + sin(a) * 1.13, 0.34, 0.26, 0.39, 0x85766b, 6, 4, 0.14);
    b.tube([-2.93 + cos(a) * 0.74, y + 0.1, -2.26 + sin(a) * 0.74], [-2.9, y + 0.84, -2.26], 0.12, 0.11, oak, 6);
    b.oval(
      -2.93 + cos(a) * 0.421,
      y + 0.36,
      -2.26 + sin(a) * 0.41,
      0.224,
      0.454,
      0.22,
      i % 2 ? yellow : red,
      6,
      4,
      0.26,
      a,
    );
  }
  for (const [x, z, c] of [
    [-5.67, -2.76, red],
    [-5.1, -2.61, green],
    [5.1, 4.78, 0xffc452],
  ]) {
    b.box(x, y + 0.34, z, 0.8, 0.81, 0.81, c);
    b.box(x, y + 0.741, z, 0.93, 0.094, 0.9, white);
    b.box(x, y + 0.326, z - 0.42, 0.33, 0.17, 0.032, white);
  }
}
function greatOak(b: Batch) {
  const x = -22;
  const z = 134;
  const y = ground(x, z);
  b.tube([x, y - 1.3, z], [x + 0.4, y + 7, z - 0.9], 1.43, 0.938, 0x624032, 10);
  for (let i = 0; i < 9; i++) {
    const k = i * 2.4;
    const r = 5.4 + 1.22 * cos(i * 1.641);
    const px = x + r * sin(k);
    const pz = z + r * cos(k);
    const py = y + 9.55 + 0.428 * i;
    b.tube([x + 0.37, y + 5.08, z - 0.66], [px, py, pz], 0.677, 0.235, 0x6d4637, 8);
    b.tube([x, y + 0.728, z], [x + sin(k) * 2.97, y - 0.024, z + cos(k) * 2.97], 0.613, 0.202, 0x6d4637, 7);
    b.oval(px, py, pz, 4.521, 3.18, 4.823, [0x439763, 0x6ca848, 0x8bb34a][i % 3], 9, 6, 0.141, 0.12 * sin(k));
    b.oval(px - 0.57, py + 1.957, pz, 3.59, 2.267, 3.993, i % 2 ? 0x96c450 : 0x87bb5d, 8, 5, 0.123, 0.16 * cos(k));
  }
  b.oval(x, y + 15.08, z, 6.54, 4.98, 6.12, 0x8ebd4f, 12, 8);
}
function tower(scene: T.Scene, b: Batch) {
  const x = 7;
  const y = ground(7, 686);
  const z = 686;
  b.pole(x, y - 2, z, 4.32, 5.67, 5.22, 0x65647a, 18);
  for (let k = 0; k < 6; k++) {
    const h = y + 2.2 + k * 4.35;
    b.pole(x, h, z, 4.361, 5.17 - 0.376 * k, 5.17 - 0.376 * (k + 1), k % 2 === 0 ? white : red, 18);
    for (let j = 0; j < 4; j++) {
      const a = k + (j * PI) / 2;
      b.box(
        x + sin(a) * (5.04 - 0.376 * k),
        h + 2.14,
        z + cos(a) * (5.04 - 0.376 * k),
        0.846,
        1.71,
        0.303,
        0x224552,
        a,
      );
    }
  }
  b.pole(x, y + 28.17, z, 0.941, 3.89, 4.55, dark, 18);
  b.pole(x, y + 29, z, 4.7, 2.884, 2.784, 0xffda77, 14);
  b.pole(x, y + 33.48, z, 0.51, 3.71, 3.62, dark, 15);
  b.pole(x, y + 33.96, z, 3.36, 3.72, 0.11, red, 15);
  b.pole(x, y + 37.26, z, 1.49, 0.132, 0.119, walnut);
  for (let j = 0; j < 14; j++) {
    const a = (j / 14) * tau;
    b.pole(x + sin(a) * 2.9, y + 29, z + cos(a) * 2.9, 4.58, 0.122, 0.102, dark);
    b.pole(x + sin(a) * 4.07, y + 29, z + cos(a) * 4.07, 1.53, 0.063, 0.063, dark);
    b.box(x + sin(a) * 4.07, y + 30.47, z + cos(a) * 4.07, 1.92, 0.074, 0.101, dark, a);
  }
  const light = group(scene, x, y + 31.2, z);
  const beam = new Batch();
  beam.tube([0, 0, 0], [0, 0, 133], 1.16, 16, 0xfff0aa, 22, false);
  beam.tube([0, 0, 0], [0, 0, -133], 1.16, 16, 0xfff0aa, 22, false);
  const shell = new T.MeshBasicMaterial({
    color: 0xffde8b,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  });
  beam.mesh(shell, light);
  const glow = new Batch();
  glow.oval(0, 0, 0, 3.38, 2.92, 3.38, white);
  glow.mesh(new T.MeshBasicMaterial({ color: 0xfff8bb }), light);
  return (t: Trip) => {
    light.visible = t.lit;
    light.rotation.y = t.elapsed * 0.72;
  };
}

function span(b: Batch) {
  const { x, a, b: crossEnd } = bridge;
  const rand = dice(450);
  for (let i = 0; i < 75; i++) {
    const z = a + ((i + 0.5) / 75) * (crossEnd - a);
    const h = ground(x, z);
    const angle = Math.atan((ground(x, z + 0.21) - ground(x, z - 0.21)) / 0.42);
    b.box(x, h - 0.136, z, 5.38 + rand() * 0.27, 0.26, 0.643, blend(oak, pine, rand()), 0, 0, -angle);
    for (const s of [-1, 1]) {
      const px = x + s * 2.52;
      if (i % 4 === 1) {
        b.pole(px, h - 0.41, z, 2, 0.105, 0.115, walnut);
      }
      b.pole(px, h, z, 0.051, 0.067, 0.067, dark, 5);
    }
  }
  for (const s of [-1, 1]) {
    const px = x + s * 2.56;
    const rope = (j: number, high: boolean): V => {
      const z = mix(a, crossEnd, j / 20);
      return [px, ground(x, z) + (high ? 6.51 - sin((j * PI) / 20) * 4.96 : 1.28), z];
    };
    for (let j = 0; j < 20; j++) {
      b.tube(rope(j, true), rope(j + 1, true), 0.123, 0.123, dark, 6);
      b.tube(rope(j, false), rope(j + 1, false), 0.081, 0.081, oak, 6);
      b.tube(rope(j, true), rope(j, false), 0.039, 0.039, walnut, 5);
    }
    for (const z of [a, crossEnd]) {
      b.pole(px, 26, z, 9.43, 0.402, 0.36, walnut);
      b.pole(px, 34.21, z, 0.37, 0.431, 0.443, red);
      b.pole(px, 34.87, z, 0.42, 0.45, 0.44, white);
      b.box(x, 34.26, z, 6.77, 0.526, 0.53, oak);
      b.tube([px, 34.66, z], [px + s * 2.94, 27, z + (z === a ? -5 : 5)], 0.083, 0.084, dark);
    }
  }
}
function zipTower(b: Batch) {
  cables.forEach(([a, q], i) => {
    for (const [j, v] of [a, q].entries()) {
      const y = alt(v);
      const top = cablePoint(i, j).y + 0.33;
      const dx = Math.cos(bearing(a, q)) * 1.74;
      const dz = -Math.sin(bearing(a, q)) * 1.74;
      for (const side of [-1, 1]) {
        b.pole(v.x + dx * side, y - 1, v.z + dz * side, top - y + 1.3, 0.187, 0.176, dark, 8);
        for (let k = 0; k < 4; k++) {
          b.pole(v.x + dx * side, y + 0.55 * k, v.z + dz * side, 0.32, 0.207, 0.209, k % 2 ? yellow : terra, 8);
        }
      }
      b.tube([v.x - dx * 1.18, top, v.z - dz * 1.18], [v.x + dx * 1.18, top, v.z + dz * 1.18], 0.174, 0.174, terra, 8);
      b.pole(v.x, top, v.z, 2.21, 0.052, 0.052, dark);
      b.tri([v.x, top + 2.1, v.z], [v.x + 1.84, top + 1.69, v.z], [v.x, top + 1.32, v.z], red);
      b.pole(v.x, y - 0.42, v.z, 0.545, 1.82, 1.84, terra, 10);
      b.pole(v.x, y + 0.11, v.z, 0.027, 1.4, 1.42, yellow, 10);
      b.tube([v.x - 0.81, y + 1.69, v.z], [v.x + 0.81, y + 1.69, v.z], 0.088, 0.09, dark, 8);
      b.tube([v.x, y + 1.71, v.z], [v.x, top, v.z], 0.037, 0.036, dark, 5);
      b.box(v.x, y + 1.79, v.z, 0.62, 0.35, 0.33, yellow);
    }
    let prev: V | undefined;
    for (let j = 0; j <= 36; j++) {
      const v = cablePoint(i, j / 36);
      const qv: V = [v.x, v.y, v.z];
      if (prev) {
        b.tube(prev, qv, 0.061, 0.061, 0x43383a, 5, false);
      }
      prev = qv;
      if (j % 3 === 1) {
        b.oval(v.x, v.y, v.z, 0.216, 0.216, 0.216, j % 2 === 0 ? red : yellow, 6, 4);
      }
    }
  });
}
function toys(b: Batch) {
  launchers.forEach((o) => {
    const h = alt(o);
    const a = bearing(o, o.to);
    // A bent stalk and trumpet blossom point toward the landing.
    const stem: V = [o.x, h - 0.4, o.z];
    const stemTip: V = [o.x + 0.25 * sin(a), h + 1.08, o.z + 0.25 * cos(a)];
    b.tube(stem, stemTip, 0.31, 0.21, 0x4a873b, 7);
    for (let j = 0; j < 6; j++) {
      const f = (j * tau) / 6 + a;
      const leaf = (r: number, t: number, up: number): V => [
        o.x + sin(f) * r + cos(f) * t,
        h + up,
        o.z + cos(f) * r - sin(f) * t,
      ];
      for (const side of [-1, 1]) b.quad(
          leaf(0, 0, 0.29),
          leaf(0.81, side * 0.458, 0.483),
          leaf(2, 0, 0.31 + (j % 2) * 0.39),
          leaf(0.98, 0, 0.7),
          side === 1 ? 0x599a45 : 0x8aba48,
        );
    }
    const flower = (j: number, r: number, k: number): V => {
      const f = (j * tau) / 24;
      const bend = k * 0.65 + sin(f) * r * 0.76;
      return [
        stemTip[0] + cos(a) * cos(f) * r + sin(a) * bend,
        stemTip[1] + 0.76 * k - sin(f) * r * 0.65,
        stemTip[2] - sin(a) * cos(f) * r + cos(a) * bend,
      ];
    };
    const petal = (j: number) => flower(j, 1.047 + 0.164 * cos((j * PI) / 2), 1.44 + 0.156 * cos((j * PI) / 2));
    for (let j = 0; j < 24; j++) {
      b.quad(
        flower(j, 0.288, 0),
        flower(j + 1, 0.288, 0),
        flower(j + 1, 0.692, 1.063),
        flower(j, 0.692, 1.063),
        j % 2 ? 0xdd5340 : 0xe66838,
      );
      b.quad(flower(j, 0.692, 1.063), flower(j + 1, 0.692, 1.063), petal(j + 1), petal(j), j % 2 ? 0xffba4a : 0xff9e3b);
      b.tube(petal(j), petal(j + 1), 0.055, 0.056, 0xffe195, 5, false);
    }
    b.tube(stemTip, flower(0, 0, 0.71), 0.27, 0.493, 0xffc733);
    for (let j = 0; j < 5; j++) {
      const q = flower(5 * j, 0.382, 1.27);
      b.tube(stemTip, q, 0.038, 0.036, 0xffcf38, 5, false);
      b.oval(...q, 0.097, 0.114, 0.107, 0xffe671, 6, 4);
    }
  });
  drums.forEach(({ x, z }) => {
    const h = ground(x, z);
    b.oval(x, h - 0.18, z, 1.42, 0.667, 1.42, 0xffdbac, 12, 5);
    b.oval(x, h + 0.119, z, 1.838, 0.422, 1.838, 0xd85432, 15, 6);
    for (let j = 0; j < 7; j++) {
      const a = (j / 7) * tau;
      b.oval(x + sin(a) * 1.26, h + 0.41, z + cos(a) * 1.26, 0.209, 0.062, 0.226, 0xffdda0, 7, 4);
    }
    b.oval(x, h + 0.548, z, 0.394, 0.05, 0.42, 0xffedcc, 8, 4);
  });
}
function chimes(parent: T.Scene, b: Batch, m: T.Material) {
  // Repeat the three coloured chimes in their west-to-east order on
  // every beam. One illuminated notch fades each second of the chord.
  const bands = tones.map(() => new Batch(true));
  const rings = bells.map(({ x, z }, i) => {
    const y = ground(x, z);
    for (const s of [-1, 1]) {
      b.pole(x + s * 2.42, y - 1, z, 6.09, 0.19, 0.17, walnut);
      b.pole(x + s * 2.42, y + 0.235, z, 1, 0.224, 0.227, red);
    }
    b.box(x, y + 5.45, z, 6.71, 0.22, 1.46, 0x355764);
    b.box(x, y + 4.946, z, 5.593, 0.924, 0.94, 0x234653);
    b.box(x, y + 4.55, z, 5.44, 0.28, 0.37, red);
    for (const [j, color] of tones.entries()) {
      const cx = x + (j - 1) * 1.705;
      for (const k of [-1, 1]) {
        const side = z + k * 0.516;
        b.pole(cx, y + 4.858, side, 0.358, 0.273, 0.129, color, 10);
        b.pole(cx, y + 4.837, side, 0.083, 0.298, 0.292, color, 10);
        b.oval(cx, y + 5.218, side, 0.067, 0.082, 0.067, yellow, 6, 4);
        b.oval(cx, y + 4.803, side, 0.064, 0.061, 0.063, yellow, 6, 4);
      }
      b.box(cx, y + 4.64, z, 1.409, 0.141, 0.992, 0x132832);
    }
    const bell = new Batch();
    bell.pole(0, -0.6, 0, 0.6, 0.096, 0.09, yellow);
    bell.pole(0, -2.47, 0, 1.95, 1.19, 0.563, tones[i], 14);
    bell.pole(0, -2.57, 0, 0.213, 1.34, 1.34, yellow, 14);
    bell.pole(0, -3.81, 0, 1.54, 0.088, 0.078, white, 7);
    bell.oval(0, -3.93, 0, 0.256, 0.277, 0.24, red);
    return place(bell.mesh(m, parent), x, y + 4.61, z);
  });
  // Build one mesh per note, grouping each tenth across all three
  // gates. The draw range expresses time left without per-frame uploads.
  const counters = bands.map((band, j) => {
    const width = 1.38 / chimeClock;
    for (let sec = 0; sec < chimeClock; sec++) {
      for (const p of bells) {
        const dx = p.x + (j - 1) * 1.705 + (sec + 0.5 - chimeClock / 2) * width;
        band.box(dx, alt(p) + 4.64, p.z, width * 0.847, 0.128, 1.012, sec < 3 ? 0xff7938 : 0xffec78);
      }
    }
    return band.mesh(m, parent);
  });
  const lights = new Batch();
  const random = dice(5237);
  for (let i = 0; i < 76; i++) {
    const x = 80 * random() - 40;
    const z = 465 + random() * 66;
    const y = random() * 11;
    lights.pole(x, y, z, 1.16, 0.43, 0.6, i % 2 ? 0xff965c : 0xffcd7b, 6);
    lights.pole(x, y - 0.1, z, 0.13, 0.36, 0.36, 0xffefb1);
  }
  const show = lights.mesh(new T.MeshBasicMaterial({ color: 0xffc466 }), parent);
  return (t: Trip) => {
    rings.forEach((r, j) => {
      const age = t.elapsed - t.chimes[j];
      r.rotation.z = 0.53 * Math.exp(-Math.max(0, age) * 0.55) * sin(age * 6);
      const duration = t.chimeSeconds || chimeClock;
      const n = t.elapsed - t.festival < 3 ? chimeClock : Math.min(chimeClock, Math.ceil(chimeClock * (1 - age / duration)));
      const bar = counters[j];
      bar.visible = n > 0;
      if (bar.visible) bar.geometry.setDrawRange(0, (n * bar.geometry.getAttribute('position').count) / chimeClock);
    });
    const dt = t.elapsed - t.festival;
    show.visible = dt >= 0 && dt < 49;
    show.position.y = 74 + dt * 2.3;
    show.position.x = dt * 0.39;
  };
}
export function landmarks(parent: T.Scene, m: T.Material, compact = false) {
  const b = new Batch(compact);
  camp(b);
  greatOak(b);
  const beacon = tower(parent, b);
  const ring = chimes(parent, b, m);
  span(b);
  toys(b);
  zipTower(b);
  const rand = dice(1677);
  for (let i = 0; i < 280; i++) {
    const z = rand() * 733 - 28;
    const side = rand() > 0.5 ? 1 : -1;
    const x = spine(z) + side * (half(z) + rand() * 27 - 6);
    const s = rand() * 7 + 1;
    b.oval(x, 0, z, s, s * rand() * 1.41, s * 1.43, blend(0x607687, 0xada18c, rand()), 6, 4, 0.34);
  }
  b.zones(m, parent, 285);
  const up = new Batch();
  for (let j = 0; j < 8; j++) {
    const angle = (j % 3) * 2.07 + 2;
    const x = sin(angle) * 2.04;
    const z = cos(angle) * 2.04;
    const h = 2.32 + (j % 4) * 1.4;
    up.tube([x, 0, z], [x * 0.81, h, z * 0.83], 0.069, 0.009, 0xf4fff2, 4);
  }
  const airs = lifts.map((p) => place(up.mesh(m, parent), p.x, alt(p), p.z));
  return (t: Trip, player: Point) => {
    const time = t.elapsed;
    beacon(t);
    ring(t);
    airs.forEach((o, i) => {
      o.visible = distance(lifts[i], player) < 110;
      o.position.y = alt(lifts[i]) + 0.1 + ((time * 2.6) % 1.7);
      o.rotation.y = time * 1.19;
    });
  };
}
