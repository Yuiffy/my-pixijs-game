import { openLand } from './openland';
import { brookArt } from './brookArt';
import { zone as biomeAt } from './atlas';
import * as T from 'three';
import { dice, ground } from './island';
import { Batch, tau, blend, tint, pigment, type V, type Weather } from './paint';
import {
  local,
  origin,
  iceLine,
  center,
  spanWidth,
  split,
  wear,
  lengths,
  siteMeters,
  slopeHeight,
  ease,
} from './range';
import { blockSize, stands } from './stands';
import { wild } from './routebook';
import { boulder, specimen, fungus, lily, stack, grass, rosette, crystal } from './habitat';
import { disposeObject } from './hikers';
import { shadeMap } from './understory';
import { wildGarden } from './garden';
import type { Session } from './session';

const { sin, cos, abs, min, max, floor, hypot } = Math;
const colors = [
  // shadow meadow, sun meadow, crags, trail, blades, roadside blooms
  [0x589c55, 0xbadc52, 0x788c82, 0xf3ce80, 0xa6d445, 0xffffdf, 0xffae13, 0xff6d49],
  [0x235d49, 0x82ae47, 0x51625a, 0xc69655, 0x8abf2c, 0xffab43, 0xfd6357, 0xfde888],
  [0x26a076, 0xadcd43, 0x6b8969, 0xe4d283, 0xb6d93f, 0xff7194, 0xfffcf2, 0xffe054],
  [0x9b4d35, 0xef954d, 0xbc593c, 0xffdd8c, 0xe8aa48, 0xffb013, 0xfff2aa, 0xff4736],
  [0x293c65, 0x4e7491, 0x454168, 0x68d6d4, 0x49c1b0, 0x48effe, 0xb4a1ff, 0xf28dec],
  [0x94b6d2, 0xffffff, 0x597698, 0x85b5d7, 0x86bbd5, 0xffb441, 0xe8feff, 0x95e8fe],
];
type Swatch = (typeof colors)[number];
function shade(day: number, x: number, z: number, y: number, c: Swatch) {
  const size =
    0.48 + 0.254 * sin(x * 0.041 + z * 0.071) + 0.218 * sin(0.111 * x - 0.083 * z) + 0.106 * cos(z * 0.318 - x * 0.208);
  let meadow = blend(c[0], c[1], day === 5 ? 0.4 + size * 0.8 : size);
  if (day === 0) meadow = blend(0xd8d577, meadow, ease(1.24, 4.8, y));
  return meadow;
}
// Signed distances at vertices produce an unbroken ribbon even on a
// coarse mobile mesh, without a full valley-sized texture or a road decal.
function landBand(day: number, j: number, m: T.Material, small: boolean) {
  const b = new Batch();
  const start = origin(day);
  const color = colors[day];
  const steps = small ? 24 : 36;
  const side = small ? 34 : 45;
  const uv: number[] = [];
  const ice: number[] = [];
  const width = side * 2 + 1;
  let prev: V[] = [];
  for (let k = 0; k <= steps; k++) {
    const d = blockSize * (j + k / steps);
    const z = start + d;
    const mid = center(day, d);
    const half = spanWidth(day, d) + 23;
    const row: V[] = [];
    for (let i = -side; i <= side; i++) {
      const f = abs(i / side);
      const dx = Math.sign(i) * half * (0.34 * f + 0.66 * f * f);
      const x = mid + dx;
      row.push([x, ground(x, z), z]);
    }
    if (prev.length) {
      const back = d - blockSize / steps;
      const u = center(day, back);
      const branch = split(day, d);
      const path = split(day, back);
      const g = hypot(1, ((mid - u) * steps) / blockSize);
      const cut = day === 5 ? iceLine(d) : Infinity;
      const prevCut = day === 5 ? iceLine(back) : Infinity;
      const g2 = hypot(1, ((mid + branch - u - path) * steps) / blockSize);
      const paint = (a: V, l: V, r: V) => {
        const x = (a[0] + l[0] + r[0]) / 3;
        const y = (a[1] + l[1] + r[1]) / 3;
        const rough = abs((l[1] - a[1]) / (l[0] - a[0]));
        let c = shade(day, x, z, y, color);
        const cliff = ease(0.62, 1.43, rough);
        c = blend(c, color[2], cliff);
        b.tri(a, l, r, c);
        for (const point of [a, l, r]) {
          const f = point[2] === z;
          const off = point[0] - (f ? mid : u);
          uv.push(off / g, (off - (f ? branch : path)) / g2);
          if (day === 5) {
            const x0 = f ? cut : prevCut;
            const x1 = point[0] - (Number.isFinite(x0) ? x0 : f ? prevCut : cut);
            ice.push(!Number.isFinite(x1) ? 96 : Number.isFinite(x0) ? x1 : x1 >= 0 ? 8 : -8);
          }
        }
      };
      for (let i = 0; i < width - 1; i++) {
        const a = prev[i];
        const l = prev[i + 1];
        const r = row[i];
        const q = row[i + 1];
        if ((i + k) % 2) {
          paint(a, l, r);
          paint(r, q, l);
        } else {
          paint(a, l, q);
          paint(r, q, a);
        }
      }
    }
    prev = row;
  }
  const geo = b.mesh(m);
  geo.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const frost =
    day === 5
      ? new T.Float32BufferAttribute(ice, 1)
      : new T.Uint8BufferAttribute(new Uint8Array(uv.length / 2).fill(96), 1);
  geo.geometry.setAttribute('channel', frost);
  return geo;
}
function ridge(b: Batch, x: number, z: number, h: number, y: number, r: number, day: number, rnd: () => number) {
  const count = 9;
  const c = [0x538282, 0x31685b, 0x4a8d7c, 0xbc6144, 0x434075, 0x526c99][day];
  const foot: V = [x, y + h * 0.21, z];
  const bend = r * (rnd() - 0.5);
  let prev: V[] = [];
  for (let i = 0; i <= 4; i++) {
    const row: V[] = [];
    const f = i / 4;
    for (let k = 0; k < count; k++) {
      const a = (k * tau) / count;
      const size = r * (1 - f ** 1.32) * (0.7 + 0.36 * rnd());
      row.push([
        x + cos(a) * size + bend * f,
        i === 0 ? -13 : y + f * h * (i === 4 ? 1 : 0.79 + 0.217 * rnd()),
        z + sin(a) * size,
      ]);
    }
    if (i) for (let k = 0; k < count; k++) {
        const n = (k + 1) % count;
        const shade0 = tint(c, 0.8 + rnd() * 0.34);
        const ink = day === 5 && i >= 3 ? 0xe1f0ff : day === 0 && i === 4 ? 0x7da451 : shade0;
        b.tri(prev[k], prev[n], row[k], i === 3 && day === 5 && rnd() < 0.5 ? shade0 : ink, foot);
        b.tri(prev[n], row[n], row[k], ink, foot);
      }
    prev = row;
  }
}
function vistas(b: Batch, day: number, j: number) {
  const rand = dice(27171 + day * 14197 + (j + 27) * 1363);
  const d = (j + 0.5) * blockSize;
  const z = origin(day) + d;
  const mid = center(day, d);
  const y = slopeHeight(day, d);
  const before = d < -106 || d > lengths[day] + 133;
  const snowy = day === 5;
  for (const dir of [1, -1]) {
    const shore = dir * (sin(0.0061 * d + day) + 0.45 * cos(d * 0.011 + day));
    const exposed = (day === 0 && shore > -0.27) || (day === 2 && shore < -0.36);
    for (let i = 0; i < 3; i++) {
      const x = mid + (before ? (rand() - 0.5) * 363 : dir * (272 + rand() * 163));
      const depth = z + (rand() - 0.5) * 129;
      const h = (before ? 1.43 : 1) * (exposed ? 17 : day === 4 ? 165 : snowy ? 165 : 59) * (1 + rand() * 1.49);
      if (day === 3) {
        stack(b, x, -7, depth, h + y, 24 + rand() * 41, rand(), day);
        continue;
      }
      ridge(b, x, depth, h, max(0, y * (exposed ? 0.033 : snowy ? 0.68 : 0.21)), 36 + rand() * 57, day, rand);
    }
    if (day === 0) {
      const x = mid + dir * (193 + 41 * rand());
      if (rand() > 0.3) stack(b, x, -4, z + rand() * 20, 14 + rand() * 49, 10 + rand() * 16, rand(), 0);
    }
    if (day === 4) {
      // A vaulted roof with gaps for the starry sky. Never hide the trail.
      const x = mid + dir * 131;
      b.oval(x, 185, z, 101 + rand() * 78, 51, 96, 0x303057, 9, 5, 0.19);
      for (let k = 0; k < 7; k++) {
        const dx = dir * (58 + rand() * 145);
        const h = 31 + rand() * 52;
        b.pole(mid + dx, 162 - h, z + rand() * 67, h, 0, 14 + rand() * 12, 0x464676, 7);
      }
    }
  }
  if (day === 1 && [3, 11, 16, 22, 28, 34, 42].includes(j) && siteMeters[1].every((v) => Math.abs(d - v) > 73)) {
    // Old timber over the path. One end rests high on the uphill trunk,
    // the other tapers to a broken snag. No boards, railings or signs.
    const lean = j % 2 ? -1 : 1;
    const log: V[] = [];
    for (let k = 0; k < 6; k++) {
      const side = (k - 2.5) * lean;
      const p: V = [mid + side * 7.58, y + 14.9 + side * 2.73 + sin(k * 1.24), z + side * 3.722];
      if (k) {
        b.tube(log[k - 1], p, 2.01 - 0.122 * k, 1.94 - 0.122 * k, k % 2 ? 0x613724 : 0x784125, 10);
        b.tube(
          [log[k - 1][0], log[k - 1][1] + 1.26, log[k - 1][2]],
          [p[0], p[1] + 1.31, p[2]],
          1.32 - 0.09 * k,
          1.14 - 0.066 * k,
          0x6a9335,
          9,
        );
      }
      for (let i = 0; i < (k === 5 ? 3 : 6); i++) {
        const x = p[0] + (rand() - 0.5) * 6;
        const h = p[1] + (x - p[0]) * 0.418;
        const zz = p[2] + (x - p[0]) * 0.425;
        b.oval(x, h + 1.61, zz, 1.48, 0.926, 1.34, i % 3 ? 0x6d9422 : 0x9ab326, 7, 4, 0.226);
        const length = 1.68 + rand() * 5.11;
        let a: V = [x, h + 0.651, zz - 1.239];
        for (let r = 1; r <= 4; r++) {
          const t: V = [x + sin(r * 0.727 + i) * 0.436, h - r * 0.25 * length, zz - 1.626];
          b.tube(a, t, 0.124, 0.089, 0x3e742e, 4, false);
          if (r % 2 === 1) b.oval(
              t[0] + (i % 2 ? -0.31 : 0.31),
              t[1],
              t[2],
              0.52,
              0.199,
              0.228,
              0x93be38,
              5,
              4,
              0,
              i % 2 ? 0.58 : -0.58,
            );
          a = t;
        }
      }
      log.push(p);
    }
    for (const [i, h] of [
      [0, 37],
      [5, 61],
    ]) {
      const [x, top, tz] = log[i];
      b.tube([x, y - 37, tz], [x, top + h * 0.28, tz], 5.84, 2.639, 0x754529, 11);
      for (let k = 0; k < 5; k++) b.pole(
          x,
          top + h * (k * 0.143 - 0.049),
          tz,
          h * 0.331,
          13.23 - 1.83 * k,
          0.081,
          k % 2 ? 0x29633f : 0x28523c,
          12,
        );
    }
  }
  // Natural arch spans occasional bends. Height clear of a gliding bird.
  if (
    (day === 3 || day === 0 || day === 5) &&
    j >= 1 &&
    d < lengths[day] - 75 &&
    j % (day === 3 ? 5 : 13) === (day === 0 ? 1 : 3) &&
    siteMeters[day].every((s) => abs(s - d) > 86)
  ) {
    const color = day === 3 ? 0xc9643d : day === 0 ? 0x79898b : 0x86bfdb;
    const head = y + 44;
    for (const side of [-1, 1]) {
      let base: V = [mid + side * 44, y - 27, z];
      for (let k = 1; k <= 7; k++) {
        const a = (k * Math.PI) / 14;
        const q: V = [mid + 44 * side * cos(a), y + min(44, 44 * sin(a)), z + sin(a) * 2.74];
        b.tube(
          base,
          q,
          k === 1 ? 18 : k === 2 ? 11 : 8,
          k === 1 ? 11 : 8,
          tint(color, 0.896 + rand() * 0.182),
          9,
          true,
        );
        b.oval(q[0], q[1] - 0.42, q[2], 8.47, 8.34, 9.55, color, 7, 4, 0.118);
        base = q;
      }
    }
    b.oval(mid, head + 5, z, 15, 4.4, 9.28, day === 0 ? 0x98b747 : day === 5 ? 0xf5ffff : 0xe19d55, 9, 5, 0.142);
  }
}
function groundCover(day: number, j: number, small: boolean, m: T.Material, gm: T.Material) {
  const foliage = new Batch(small);
  const blades = new Batch();
  const rand = dice(81651 + day * 1702 + (j + 8) * 3053);
  const c = colors[day];
  // Natural clusters with long blank intervals. Flowers at a fork follow
  // the smaller turning so the alternative remains visible without arrows.
  const patches = small ? 55 : 94;
  for (let i = 0; i < patches; i++) {
    const d = (j + rand()) * blockSize;
    const a = rand() * tau;
    const side = rand() > 0.5 ? -1 : 1;
    const middle = center(day, d) + (i % 4 === 1 ? split(day, d) : 0);
    const x = middle + side * (3.69 + rand() ** 1.51 * (i % 7 === 0 ? 80 : 25));
    const z = origin(day) + d;
    const y = ground(x, z);
    const value = rand();
    if (y < 0.01) {
      if (day === 2 && y > -0.51 && value < 0.79) lily(foliage, x, 0.056, z, 1 + 2 * rand(), value < 0.43, rand());
      continue;
    }
    if (wear(x, z) < 0.2) continue;
    if (day === 1 && i % 9 === 0) fungus(foliage, x, y, z, 0.77 + rand() * 1.04, false, value);
    if (day === 4 && value < 0.14) crystal(foliage, x, y - 0.13, z, 0.56 + value * 12, 0.21, value * 3 - 0.2, 0x90d0ff);
    const groupSize = small ? 4 : 7;
    for (let l = 0; l < groupSize; l++) {
      const ang = l * 2.399 + a;
      const r = l * 0.62;
      const u = x + r * cos(ang);
      const v = z + sin(ang) * r;
      const soil = ground(u, v);
      if (soil < 0.01 || wear(u, v) < 0.057) continue;
      if (l === 1 && value < 0.23) {
        boulder(foliage, u, soil - 0.06, v, 0.22 + rand() * 0.433, day, value);
      } else if (l < 4 && value > 0.706) {
        rosette(foliage, u, soil, v, 0.42 + rand() * 0.52, value, 5, c[5 + (i % 3)], 0xffbf2d);
      } else if (day === 5 && value < 0.66) {
        if (!l) boulder(foliage, u, soil - 0.12, v, 0.517, day, value);
      } else {
        const h = day === 2 && soil < 1.21 ? 1.61 : 0.247 + rand() * 0.314;
        grass(blades, u, soil, v, h, value, c[4]);
      }
    }
  }
  if (day === 2) for (let i = 0; i < 83; i++) {
      const d = (j + rand()) * blockSize;
      const x = center(day, d) + (rand() - 0.5) * 237;
      const z = origin(day) + d;
      const y = ground(x, z);
      if (y < 0 && y > -0.95) lily(foliage, x, 0.059, z, 1.41 + rand() * 3.261, rand() < 0.37, rand());
    }
  if (day === 5) for (let k = 0; k < 45; k++) {
      const d = (j + rand()) * blockSize;
      const mid = iceLine(d);
      if (!Number.isFinite(mid)) continue;
      const x = mid + (k % 2 ? 1 : -1) * (3.69 + rand() * 0.921);
      const z = origin(day) + d;
      const y = ground(x, z);
      if (k % 5 === 0) crystal(foliage, x, y - 0.41, z, 1.69 + rand() * 0.74, 0.393, 0.34 * sin(k), 0x8abee3);
      else foliage.oval(x, y - 0.068, z, 1.18, 0.214 + rand() * 0.347, 0.843, 0xf7ffff, 7, 4, 0.139);
    }
  // Small, half-buried track gravel breaking up the dirt.
  for (let jx = 0; jx < (small ? 38 : 74); jx++) {
    const d = (j + rand()) * blockSize;
    const z = origin(day) + d;
    const x = center(day, d) + (rand() - 0.5) * 5.73;
    const h = ground(x, z);
    const size = 0.028 + 0.127 * rand();
    foliage.oval(
      x,
      h + 0.007,
      z,
      size * 1.33,
      size * 0.283,
      size * 0.671,
      tint(c[3], rand() * 0.42 + 0.71),
      5,
      3,
      0.23,
    );
  }
  return [foliage.mesh(m), blades.mesh(gm)];
}
export function wilds(world: T.Scene, u: Weather, m: T.Material, cover: T.Material, small: boolean) {
  const root = new T.Group();
  world.add(root);
  const occlusion = shadeMap(u, small);
  const soil = pigment(u, 'trail', occlusion.map);
  const blade = pigment(u, 'grass');
  const horizon = pigment(u, 'far');
  const bloom = pigment(u, 'bloom');
  const terrain = new Map<number, T.Group>();
  const details = new Map<number, T.Group>();
  let garden: ReturnType<typeof wildGarden> | undefined;
  let stream: ReturnType<typeof brookArt> | undefined;
  const land = openLand(root, soil, cover, blade, small, colors);
  let current = -1;
  let lastX = Infinity;
  let lastZ = Infinity;
  const unload = () => {
    stream?.dispose();
    stream = undefined;
    land.clear();
    for (const map of [terrain, details]) {
      for (const mesh of map.values()) disposeObject(mesh);
      map.clear();
    }
    garden?.dispose();
    garden = undefined;
  };
  const build = (day: number, j: number) => {
    const zone = new T.Group();
    const background = new Batch(small);
    vistas(background, day, j);
    background.mesh(horizon, zone);
    if (j >= -1 && blockSize * j < lengths[day] + 75) {
      zone.add(landBand(day, j, soil, small));
      const canopy = new Batch(small);
      for (const patch of stands(day, j)) specimen(canopy, patch, day);
      canopy.mesh(cover, zone);
    }
    terrain.set(j, zone);
    root.add(zone);
  };
  return (s: Session, cam: T.PerspectiveCamera, quality: number, dt: number, less: boolean) => {
    const w = s.t.trek;
    u.horizon.value = w?.day === 7 ? (quality === 0 ? 405 : 492) : 0;
    if (!wild(w)) {
      if (current !== -1) unload();
      current = -1;
      root.visible = false;
      return;
    }
    const { day } = w;
    root.visible = true;
    if (day !== current) {
      unload();
      current = day;
      garden = wildGarden(root, m, cover, bloom, day, small);
      lastX = Infinity;
      const c = colors[day === 7 ? 0 : day][3];
      u.trailColor.value.set(floor(c / 65536) / 255, (floor(c / 256) % 256) / 255, (c % 256) / 255);
    }
    occlusion.update(day, s.me.body);
    if (day === 7) {
      const { x, z } = s.me.body;
      const c = colors[biomeAt(x, z)][3];
      const tr = u.trailColor.value;
      const fade = Math.abs(x - lastX) + Math.abs(z - lastZ) > 47 ? 1 : 1 - Math.exp(-dt * 1.24);
      lastX = x;
      lastZ = z;
      tr.x += (floor(c / 65536) / 255 - tr.x) * fade;
      tr.y += ((floor(c / 256) % 256) / 255 - tr.y) * fade;
      tr.z += ((c % 256) / 255 - tr.z) * fade;
      land.update(s.me.body, quality);
      stream ??= brookArt(root, u);
      stream.update(w, s.t.elapsed, less);
      garden!.update(s, cam, dt, less);
      return;
    }
    const here = local(s.me.body.z) / blockSize;
    const mid = floor(here);
    const far = quality === 0 ? 3 : quality === 1 ? 4 : 5;
    const near = quality === 0 ? 1 : 2;
    for (const [j, zone] of terrain) {
      if (abs(j - mid) > far + 1) {
        disposeObject(zone);
        terrain.delete(j);
      } else zone.visible = abs(j - mid) <= far;
    }
    for (const [j, zone] of details) {
      if (abs(j - mid) > near + 1) {
        disposeObject(zone);
        details.delete(j);
      } else zone.visible = abs(here - (j + 0.5)) < near + 0.5;
    }
    for (let j = mid - far; j <= mid + far; j++) if (!terrain.has(j)) build(day, j);
    for (let j = mid - near; j <= mid + near; j++) if (j >= -1 && j * blockSize < lengths[day] + 75 && !details.has(j)) {
        const zone = new T.Group();
        zone.add(...groundCover(day, j, small, m, blade));
        details.set(j, zone);
        root.add(zone);
      }
    garden!.update(s, cam, dt, less);
  };
}
