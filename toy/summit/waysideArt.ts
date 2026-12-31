import * as T from 'three';
import { Batch, group, place, tau, tint, type V } from './paint';
import { bearing, clamp, distance, ground, type Point } from './island';
import { chasePose, gustRadius, gustSeconds, hopSeconds, type Chase } from './wayside';
import type { Builder } from './garden';
import type { Session } from './session';
import { badgeColors, type Find, type Spring, type Voyage } from './routebook';
import { crystal } from './habitat';
import { capacity } from './walk';

const { cos, sin, PI } = Math;
const shell = 0xfff7d6;
const honey = 0xffbd28;
const coral = 0xff6433;
const jade = 0x268e56;
const citron = 0x98cd37;
export const echoColors = [0x43eed3, 0x83d2ff, 0xc19bff, 0xf19bea];

function slope({ x, z }: Point) {
  return {
    x: (ground(x + 2, z) - ground(x - 2, z)) / 4,
    z: (ground(x, z + 2) - ground(x, z - 2)) / 4,
  };
}

// Conform the base to the trail, keeping the updraft and crystal spires
// upright. A simple tilt would move the top of the lift off its trigger.
export function fitGround(at: T.Group, q: Point, yaw: number) {
  const incline = slope(q);
  at.matrixAutoUpdate = false;
  at.matrix.makeShear(incline.x, 0, 0, 0, 0, -incline.z);
  if (yaw) at.matrix.multiply(new T.Matrix4().makeRotationY(yaw));
  at.matrix.setPosition(at.position);
  at.matrixWorldNeedsUpdate = true;
}

// Pairs of fine, tapering ribbons are legible well before the individual
// seeds are. Their open axis leaves the lookout and landing spot visible.
export function updraft(b: Batch) {
  for (let j = 0; j < 2; j++) {
    const point = (k: number, side: number): V => {
      const f = k / 21;
      const a = 6.74 * f + PI * j;
      const r = 1.95 - 1.13 * f;
      return [cos(a) * r, 0.44 + 6.15 * f + side * 0.12 * sin(PI * f), sin(a) * r];
    };
    for (let i = 0; i < 21; i++) {
      const c = i < 7 ? 0xffdc73 : shell;
      b.quad(point(i, -1), point(i, 1), point(i + 1, 1), point(i + 1, -1), c);
    }
  }
}

export function distantSpring(q: Spring, yaw: number, color: number, mat: T.Material): Builder {
  return (at) => {
    const b = new Batch(true);
    if (q.type !== 'cap') fitGround(at, q, yaw);
    if (q.type === 'cap') {
      b.pole(0, -0.61, 0, 1.47, 0.55, 0.38, 0xffdd9b);
      b.oval(0, 0.87, 0, 2.09, 0.91, 2.1, 0xf24e29, 16, 7);
      for (let k = 0; k < 5; k++) {
        const a = (tau * k) / 5;
        b.pole(1.18 * cos(a), 1.35, 1.18 * sin(a), 0.18, 0.41, 0.29, shell, 5);
      }
    } else if (q.type === 'echo') {
      const hue = q.hue || 0;
      const ink = echoColors[hue % 4];
      b.pole(0, -0.48, 0, 0.71, 2.6, 2.1, ink);
      for (const side of [-1, 1]) {
        crystal(b, side * 2.29, -0.69, 0, 2.83 + (hue % 3), 0.56, 0.29 * side, ink);
        crystal(b, side * 2.91, -0.52, 0.94, 2.13, 0.44, 0.48 * side, 0xceb5ff);
      }
    } else {
      petals(b, [0, 0.08, 0], 2.98, 1.01, color, 10);
      b.oval(0, 0.46, 0, 1.23, 0.57, 1.23, shell);
      updraft(b);
    }
    const pad = b.mesh(mat, at);
    if (q.type !== 'air') return undefined;
    return (s, w, cam, t) => {
      pad.rotation.y = -t * 1.736;
    };
  };
}

// Tall feathers repeat the colour of the corresponding eggs even when
// looking across the slope at a shallow angle.
export function plumes(b: Batch, color: number, slot: number) {
  const s = slot ? 1 : -1;
  for (let k = 0; k < 3; k++) {
    const lean = k * 0.43;
    const point = (f: number, w = 0): V => [
      s * (0.81 + f * lean * 1.84 + w),
      0.45 + (3.63 - k * 0.69) * f - w * lean,
      1.57 + f * 0.98 - k * 0.24 + w * 0.58,
    ];
    b.tube(point(0), point(0.75), 0.098, 0.049, 0xffd67b, 5, false);
    for (const j of [-1, 1]) {
      const mid = point(0.54, j * 0.394);
      const shoulder = point(0.8, j * 0.28);
      b.tri(point(0.199), mid, point(0.54), color);
      b.quad(point(0.54), mid, shoulder, point(0.8), color);
      b.tri(point(0.8), shoulder, point(1), shell);
    }
  }
}

// Far silhouettes keep the same footprint as the working props but omit
// all tiny moving parts, hit effects, dishes and individual nest twigs.
export function silhouette(q: Find, material: T.Material, eggColor: number): Builder {
  return (at) => {
    const b = new Batch(true);
    const ink = badgeColors[q.slot];
    switch (q.device) {
      case 'nest':
        b.pole(0, -0.21, 0, 1.09, 1.56, 2.17, 0xcf7934);
        b.pole(0, 0.62, 0, 0.53, 2.23, 2.19, eggColor, 13);
        b.pole(0, 1.15, 0, 0.03, 1.84, 1.83, 0xffd882, 13);
        plumes(b, eggColor, q.slot);
        break;
      case 'choir':
        b.pole(0, -0.29, 0, 0.49, 2.4, 2.33, ink, 13);
        b.oval(0, 1.83, 2.1, 1.64, 1.78, 0.87, shell, 15, 8);
        b.oval(-0.05, 1.8, 1.57, 0.98, 1.05, 0.69, ink, 14, 7);
        b.tube([-0.85, 0.98, 2.04], [1.01, 0.83, 1.03], 0.47, 0.94, ink);
        break;
      case 'sun':
        b.pole(0, -0.25, 0, 1.71, 1.87, 1.31, 0xbb752b);
        b.oval(0, 2.8, 0, 1.22, 1.67, 0.78, honey, 12, 8);
        b.oval(0, 2.8, 0, 0.93, 1.31, 0.91, 0x97fafd, 12, 8);
        break;
      case 'flow':
        b.pole(0, -0.29, 0, 0.52, 2.52, 2.21, 0x636d76, 11);
        b.oval(0, 0.513, 2.61, 0.52, 0.72, 0.52, jade);
        if (q.slot !== 3) b.tube([0, 0.14, 0], [9, 0.14, 0], 0.24, 0.24, 0x345369, 5, false);
        break;
      case 'fire':
        b.tube([0, -0.27, 0], [0, 5.03, 0.19], 0.21, 0.17, jade);
        b.tube([0, 5.03, 0.19], [0, 4.36, -1.43], 0.156, 0.104, jade);
        b.oval(0, 3.23, -1.39, 0.97, 1.29, 0.98, 0x29436b, 12, 7);
        b.oval(0, 4.268, -1.39, 0.91, 0.36, 0.91, jade);
        break;
      case 'picnic':
        b.pole(0, -0.53, 0, 1.61, 1.09, 1.04, 0x914325, 9);
        b.pole(0, -0.28, 1.61, 1.02, 0.68, 0.62, 0x793626);
        b.oval(0, 1.85, 1.59, 1.13, 1.17, 1.08, [0xff8561, 0xffd776, 0x91bddd][q.slot]);
        break;
      case 'pitch':
        b.pole(0, -0.36, 0, 2.19, 0.32, 0.19, jade);
        b.pole(0, 1.276, 0, 0.86, 0.48, 1.21, ink);
        petals(b, [0, 1.24, 0], 2.77, 0.98, ink, 10);
        break;
      default:
        return undefined;
    }
    b.mesh(material, at);
    return undefined;
  };
}

// Repeat the fruit's white-tipped wing shape on the flowers it visits.
function petals(b: Batch, base: V, radius: number, rise: number, color: number, n: number) {
  for (let j = 0; j < n; j++) {
    const a = (tau * j) / n;
    const p = (r: number, h: number, offset = 0): V => [
      base[0] + cos(a + offset) * radius * r,
      base[1] + rise * h,
      base[2] + sin(a + offset) * radius * r,
    ];
    const ridge = p(0.68, 0.32);
    const tip = p(1, j % 2 ? 0.92 : 1.07);
    const c = j % 2 ? color : tint(color, 0.91);
    for (const s of [-1, 1]) {
      const edge = p(0.67, 0.49, (s * 3.1) / n);
      b.tri(base, edge, ridge, c);
      b.tri(ridge, edge, tip, color, undefined, shell);
      b.tri(edge, p(0.91, 0.85, (s * 2.2) / n), tip, shell);
    }
  }
}

function grove(b: Batch, q: Chase, y: number, far: boolean) {
  const origin = q.points[0];
  const color = [coral, 0xf9507c, 0xe263ac, 0xff8421, 0x458dff, 0xe660ac][q.biome] ?? coral;
  q.points.forEach((p, index) => {
    const x = p.x - origin.x;
    const z = p.z - origin.z;
    const h = ground(p.x, p.z) - y;
    // Keep the cup shallow so the reward stays visible after it lands.
    const start = b.xyz.length;
    const incline = slope(p);
    petals(b, [x, h + 0.06, z], 2.27, 0.52, color, 8);
    b.oval(x, h + 0.065, z, 1.02, 0.125, 1.02, honey, 11, 4);
    if (!far) {
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9 + 0.24;
        const d = 2.36 + 0.37 * sin(4 * j);
        const dx = cos(a) * d;
        const dz = sin(a) * d;
        const top: V = [x + dx, h + 0.27, z + dz];
        for (const s of [-1, 1]) b.tri(
            [x, h, z],
            [x + 0.68 * dx - s * dz * 0.22, h + 0.15, z + 0.68 * dz + s * dx * 0.22],
            top,
            j % 2 ? jade : 0x66ae2d,
          );
        if (j % 3 === 1) petals(b, top, 0.55, 0.35, honey, 5);
      }
    }
    // These three footprints share one mesh. Batch uses -Z for north.
    for (let i = start; i < b.xyz.length; i += 3) {
      b.xyz[i + 1] += (b.xyz[i] - x) * incline.x - (b.xyz[i + 2] + z) * incline.z;
    }
    // A tall, asymmetric pair flags the start from a distance. Shorter
    // seed heads on the following two beds leave a clear flight corridor.
    const axis = bearing(origin, q.points[1]) + PI * 0.5;
    for (const side of [-1, 1]) {
      const a = axis + (index ? 0.65 * index : 0.11 * side);
      const dx = sin(a) * side;
      const dz = cos(a) * side;
      const r = index ? 2.17 : 2.69;
      const height = index ? 1.02 + 0.32 * side : 4.12 + 1.17 * side;
      const base = ground(p.x + dx * r, p.z + dz * r) - y;
      const stem = (f: number, width: number): V => [x + dx * (r + width), base + height * f, z + dz * (r + width)];
      const mid = stem(0.63, height * 0.186);
      const bud = stem(1, height * 0.109);
      b.tube(stem(-0.33, 0), mid, 0.147, 0.094, jade, 5, false);
      b.tube(mid, bud, 0.094, 0.071, 0x76a52d, 5, false);
      const scale = index ? 0.51 : side > 0 ? 1.02 : 0.79;
      petals(b, bud, 1.33 * scale, scale, color, 7);
      b.oval(bud[0], bud[1] + 0.57 * scale, bud[2], 0.65 * scale, 0.77 * scale, 0.65 * scale, honey, 8, 5);
      if (!far) {
        for (const s of [-1, 1]) {
          const leaf = stem(0.56 + s * 0.22, height * 0.137 + s * scale);
          const root = stem(0.28 + s * 0.16, height * 0.081);
          for (const k of [-1, 1]) b.tri(
              root,
              [
                (root[0] + leaf[0]) / 2 + dz * k * scale * 0.52,
                root[1] + scale * 0.29,
                (root[2] + leaf[2]) / 2 - dx * k * scale * 0.52,
              ],
              leaf,
              k === 1 ? citron : jade,
            );
        }
      }
    }
  });
}

function wing(b: Batch, side: number, far: boolean) {
  for (let j = 0; j < (far ? 1 : 3); j++) {
    const x = (0.58 - 0.089 * j + (far ? 0.72 : 0)) * side;
    const y = (far ? 0.24 : 0.36) - 0.274 * j;
    b.oval(x, y, 0, 0.852 - j * 0.122, far ? 0.38 : 0.219, 0.159, shell, 10, 5, 0, (0.58 - 0.25 * j) * side);
  }
}

function fruit(b: Batch, q: Chase, far: boolean) {
  const c = { juice: 0xff9616, milk: 0xffc443, tea: 0xff7731, cloud: 0xff705e }[q.treat];
  b.oval(0, 0, 0, 0.958, 0.885, 0.93, c, 20, 13);
  b.oval(-0.34, 1.02, 0, 0.474, 0.197, 0.212, jade, 10, 5, 0, -0.48);
  b.oval(0.293, 1.11, 0, 0.477, 0.213, 0.206, citron, 10, 5, 0, 0.79);
  if (far) {
    for (const side of [-1, 1]) wing(b, side, true);
    return;
  }
  b.oval(0, -0.305, 0.592, 0.69, 0.483, 0.339, 0xffde71, 14, 8);
  for (const side of [-1, 1]) {
    b.oval(side * 0.334, 0.092, 0.856, 0.106, 0.146, 0.077, 0x492632, 10, 6);
    b.oval(side * 0.334 - 0.02, 0.14, 0.918, 0.036, 0.043, 0.027, shell, 7, 4);
    b.oval(side * 0.531, -0.098, 0.749, 0.129, 0.075, 0.087, 0xf65743, 9, 5);
    b.oval(side * 0.079, 0.824, 0.156, 0.096, 0.085, 0.093, 0x688328);
  }
  b.oval(0, -0.108, 0.928, 0.151, 0.113, 0.133, 0xd6471a, 8, 5);
  b.oval(0, -0.068, 0.947, 0.159, 0.078, 0.143, coral, 8, 5);
  b.oval(-0.346, 0.554, 0.591, 0.08, 0.154, 0.077, shell, 8, 5, 0, -0.87);
}

const grainVertices = 8 * 3;
function dust(b: Batch, p: V, r: number, c: number) {
  const [x, y, z] = p;
  const ring: V[] = [
    [x - r, y, z],
    [x, y, z - r],
    [x + r, y, z],
    [x, y, z + r],
  ];
  for (let k = 0; k < 4; k++) {
    for (const s of [-1, 1]) b.tri(ring[k], ring[(k + 1) % 4], [x, y + s * r * 1.83, z], c);
  }
}

// A single temporary draw for the ground wave and all rewarded players.
// Follow the replicated jump buff so late or distant players don't flash.
const pulseTime = 1.32;
function tailwind(at: T.Group, center: Point, bloom: T.Material, small: boolean) {
  const ring = small ? 42 : 68;
  const perPlayer = small ? 6 : 9;
  const b = new Batch();
  for (let k = 0; k < ring + capacity * perPlayer; k++) dust(b, [0, 0, 0], 1, k % 3 ? honey : shell);
  const wave = b.mesh(bloom, at);
  const base = ground(center.x, center.z);
  place(wave, center.x - at.position.x, base - at.position.y, center.z + at.position.z);
  wave.frustumCulled = false;
  const { geometry } = wave;
  const vertices = geometry.getAttribute('position') as T.BufferAttribute;
  vertices.setUsage(T.DynamicDrawUsage);
  const unit = b.xyz.slice(0, grainVertices * 3);
  let count = 0;
  const scatter = (x: number, y: number, z: number, r: number) => {
    for (let i = 0; i < unit.length; i += 3) {
      vertices.setXYZ(count++, x + r * unit[i], y + r * unit[i + 1], -z + r * unit[i + 2]);
    }
  };
  return (s: Session, age: number) => {
    wave.visible = age < pulseTime;
    if (!wave.visible) return;
    const f = age / pulseTime;
    const lift = sin(f * PI);
    const radius = gustRadius * (1 - (1 - f) ** 2);
    count = 0;
    for (let k = 0; k < ring; k++) {
      const a = (k * tau) / ring + 0.16 * f;
      const r = radius * (0.97 + 0.03 * sin(11 * a));
      const x = r * cos(a);
      const z = r * sin(a);
      const h = ground(center.x + x, center.z + z) - base;
      scatter(x, h + 0.22 + (0.47 + 0.28 * sin(k * 4.13)) * lift, z, 0.123 * lift);
    }
    for (const { here, body } of s.players) {
      if (!here || body.ride || body.rush < s.t.elapsed - age + gustSeconds - 0.12) continue;
      if (distance(body, center) > gustRadius + age * 14) continue;
      for (let k = 0; k < perPlayer; k++) {
        const a = (k * tau) / perPlayer + f * 2.72;
        const r = 0.91 + 0.313 * lift;
        scatter(
          body.x - center.x + r * cos(a),
          body.y - base + 0.42 + f * 2.1 + 0.29 * sin(2 * a),
          body.z - center.z + r * sin(a),
          0.141 * lift,
        );
      }
    }
    vertices.needsUpdate = true;
    geometry.setDrawRange(0, count);
  };
}

// Bake the arc once on take-off, then move a short wisp along that path.
// It helps players find the next flower after a sharp turn in portrait.
const samples = 38;
function wake(w: Voyage, q: Chase, launch: number, base: number) {
  const b = new Batch();
  for (let k = 0; k < samples; k++) {
    const p = chasePose(w, q, launch + (hopSeconds * k) / samples);
    dust(
      b,
      [
        p.x - q.points[0].x + 0.32 * sin(7 * k),
        p.y - base + 0.23 * sin(4 * k),
        p.z - q.points[0].z + 0.31 * cos(6 * k),
      ],
      k % 4 ? 0.088 : 0.17,
      k % 3 ? honey : shell,
    );
  }
  return b;
}

export function fruitGarden(q: Chase, cover: T.Material, bloom: T.Material, small: boolean, far: boolean): Builder {
  return (at) => {
    const p = q.points[0];
    const { y } = at.position;
    const bushes = new Batch(small || far);
    grove(bushes, q, y, far);
    bushes.mesh(cover, at);
    const toy = group(at);
    const body = new Batch(small || far);
    fruit(body, q, far);
    body.mesh(cover, toy);
    const wings = far
      ? []
      : [-1, 1].map((s) => {
          const b = new Batch(small);
          wing(b, s, false);
          return place(b.mesh(cover, toy), s * 0.731, 0, -0.092);
        });
    const pollen = new Batch();
    for (let k = 0; k < 15; k++) {
      const a = k * 2.39996;
      const r = 1.307 + 0.576 * cos(k * 7);
      dust(pollen, [cos(a) * r, 1.27 * sin(k * 5.29), sin(a) * r], k % 4 ? 0.089 : 0.138, k % 2 ? honey : shell);
    }
    const sparks = pollen.mesh(bloom, at);
    const trails: T.Mesh[] = [];
    let gust: ReturnType<typeof tailwind> | undefined;
    return (s, w, cam, t) => {
      const { elapsed } = s.t;
      const pos = chasePose(w, q, elapsed);
      const { phase, age } = pos;
      const done = phase === 3;
      if (done && age < pulseTime && !gust) gust = tailwind(at, q.points[2], bloom, small);
      gust?.(s, done ? age : pulseTime);
      const airborne = age < hopSeconds && !done;
      const x = pos.x - p.x;
      const z = pos.z - p.z;
      const h = pos.y - y;
      toy.visible = !done;
      if (!done) {
        place(toy, x, h, z);
        toy.rotation.y = -bearing(pos, s.me.body);
        toy.rotation.z = 0.115 * sin(t * 3.1 + q.id);
        const squash = 0.205 * sin(PI * clamp((age - hopSeconds) / 0.272));
        toy.scale.set(1 + squash, 1 - squash, 1 + squash);
        const flap = (airborne ? 0.62 : 0.355) * sin(t * (airborne ? 24 : 13));
        wings.forEach((o, i) => {
          o.rotation.z = i ? flap : -flap;
        });
      }
      const burst = clamp(age / 1.16);
      sparks.visible = done ? burst < 1 : !far;
      place(sparks, x, done ? h + 2.79 * sin(PI * burst) : h - 0.46, z);
      sparks.rotation.y = t * (done ? 2.46 : 0.817);
      sparks.scale.setScalar(done ? 0.34 + 1.54 * burst : 1 + 0.092 * sin(t * 2.8));
      if (!far) {
        const active = phase === 1 || phase === 2;
        if (active && !trails[phase]) trails[phase] = wake(w, q, elapsed - age, y).mesh(bloom, at);
        trails.forEach((trail, i) => {
          trail.visible = active && i === phase;
          if (!trail.visible) return;
          const linger = age - hopSeconds - 2.36;
          const drift = (linger % 3.71) / 1.89;
          const start = Math.floor(samples * clamp(linger < 0 ? 1 + linger / 2.36 : drift - 0.19));
          const end = Math.ceil(samples * clamp(linger < 0 ? age / hopSeconds : drift));
          trail.visible = end > start;
          trail.geometry.setDrawRange(start * grainVertices, (end - start) * grainVertices);
        });
      }
    };
  };
}
