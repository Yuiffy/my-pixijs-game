import { fires, mapStacks, OPEN } from './atlas';
import * as T from 'three';
import { Batch, group, tau, tint, place, type V } from './paint';
import { ground, distance, dice, bearing, smooth, clamp } from './island';
import { foldedMap, objectShape } from './craft';
import { held, drinks } from './things';
import { windLeaf } from './seedling';
import { party as diner } from './orders';
import { disposeObject } from './hikers';
import { camps, clearings } from './range';
import { glowSeconds, readyAt, wantsOf } from './wildplay';
import {
  badgeColors,
  hereBit,
  devices,
  springs,
  hub,
  isSolved,
  campReady,
  doneCount,
  type Voyage,
  type Find,
} from './routebook';
import { crystal, fungus, rosette, grass } from './habitat';
import { chases } from './wayside';
import { picnicGarden, track } from './supperArt';
import { spouts } from './brook';
import { shellSpring } from './spring';
import { twins } from './leaves';
import { leafPair } from './leafArt';
import { distantSpring, echoColors, fitGround, fruitGarden, plumes, silhouette, updraft } from './waysideArt';
import type { Session } from './session';

type Update = (s: Session, w: Voyage, cam: T.PerspectiveCamera, t: number, dt: number, reducedMotion: boolean) => void;
export type Builder = (anchor: T.Group) => Update | undefined;
const { PI, sin, cos, atan2, hypot } = Math;
const ivory = 0xfff5d5;
const gold = 0xffbc24;
const pink = 0xf05763;
const leaf = 0x379258;
const brown = 0x76422d;
const teal = 0x1fc9be;
const shellColors = [0xf05e36, 0x148e9b];
function loop(b: Batch, y: number, r: number, width: number, c: number, amount = 26, height = 0) {
  const at = (i: number): V => [
    cos((i * tau) / amount) * r,
    y + sin((i * tau * 3) / amount) * height,
    sin((i * tau) / amount) * r,
  ];
  for (let i = 0; i < amount; i++) b.tube(at(i), at(i + 1), width, width, c, 5, false);
}
function wreath(b: Batch, scale: number, index = -1) {
  const r = scale;
  b.oval(0, 0.126 * r, 0, 1.226 * r, 0.28 * r, 1.189 * r, 0xa56335, 11, 5, 0.15);
  for (let i = 0; i < 3; i++) loop(b, (0.22 + i * 0.13) * r, (0.93 + i * 0.143) * r, 0.173 * r, [0x884627, 0xedb356, 0xffd575][i], 23, 0.089 * r);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16;
    const pt = (f: number, y: number): V => [r * 1.34 * cos(a + f), r * y, r * 1.34 * sin(a + f)];
    b.tube(pt(-0.36, 0.41), pt(0.31, 0.65), 0.064 * r, 0.04 * r, i % 3 ? 0xa8652f : ivory, 6);
  }
  b.oval(0, 0.39 * r, 0, r, 0.21 * r, r, 0xffd882, 11, 4);
  if (index < 0) return;
  const c = shellColors[index];
  loop(b, 0.599 * r, 1.31 * r, 0.227 * r, c, 24);
  if (index === 0) {
    const at = (i: number): V => [
      1.52 * r * cos((i * tau) / 24),
      (0.604 + 0.111 * (i % 2 ? 1 : -1)) * r,
      1.52 * r * sin((i * tau) / 24),
    ];
    for (let i = 0; i < 24; i++) b.tube(at(i), at(i + 1), r * 0.051, r * 0.051, ivory, 5);
  } else {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      b.oval(1.49 * r * cos(a), 0.628 * r, 1.49 * r * sin(a), r * 0.104, r * 0.122, r * 0.104, ivory, 8, 5);
    }
  }
}
function flower(b: Batch, r: number, ink: number, n = 9, center = gold) {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n;
    const col = tint(ink, i % 2 ? 0.964 : 1.08);
    const p = (d: number, h: number, o = 0): V => [cos(a + o) * r * d, r * h, sin(a + o) * r * d];
    const base = p(0.18, 0.04);
    const top = p(1.02, 0.34);
    const mid = p(0.64, 0.152);
    for (const side of [-1, 1]) {
      const edge = p(0.71, 0.21, (side * 3.15) / n);
      b.tri(base, edge, mid, col);
      b.tri(mid, edge, top, col, undefined, ivory);
      b.tri(edge, p(0.94, 0.283, (side * 1.78) / n), top, col);
    }
  }
  b.oval(0, r * 0.151, 0, r * 0.428, r * 0.215, r * 0.417, center, 12, 5);
}
// A cleared glade should still read from the other side of the valley.
// All three flowers fit in one batch. Their cupped petals echo the field
// journal's white blossom, with the other heads facing the return trails.
function meadowCrown(b: Batch) {
  function stem(x: number, h: number, z: number, radius: number, yaw: number) {
    const width = 0.096 * radius;
    const stalk = (f: number): V => [
      x * (0.42 + 0.58 * f) + radius * 0.25 * sin(PI * f),
      h * f,
      z * f + 0.54 * sin(PI * f),
    ];
    let prev = stalk(-0.06);
    for (let k = 1; k <= 5; k++) {
      const to = stalk(k / 5);
      b.tube(prev, to, width * (1.2 - k * 0.07), width * (1.13 - k * 0.07), leaf, 7, false);
      if (k === 1 || k === 2) {
        const dir = k === 1 ? 1 : -1;
        const scale = k === 1 ? 1 : 0.77;
        const [u, v, w] = to;
        b.oval(
          u + dir * radius * 0.33 * scale,
          v + radius * 0.24 * scale,
          w,
          radius * 0.59 * scale,
          radius * 0.159 * scale,
          radius * 0.29 * scale,
          dir === 1 ? 0x86bb37 : 0x49ad65,
          8,
          4,
          0,
          dir * 0.66,
        );
      }
      prev = to;
    }
    const face = (u: number, v: number, d: number): V => [
      x + radius * (cos(yaw) * u + sin(yaw) * (d * 0.94 - v * 0.34)),
      h + radius * (v * 0.94 + d * 0.34),
      z + radius * (sin(yaw) * u - cos(yaw) * (d * 0.94 - v * 0.34)),
    ];
    for (let k = 0; k < 6; k++) {
      const a = (k * tau) / 6 + 0.28 + yaw;
      const petal = (f: number, w: number, d: number) => face(cos(a) * f - sin(a) * w, sin(a) * f + cos(a) * w, d);
      const mid = petal(0.62, 0, 0);
      const low = petal(0.55, 0, -0.19);
      const points = [petal(0.11, 0, -0.02)];
      for (let j = -4; j <= 4; j++) {
        const angle = j * 0.536;
        points.push(petal(0.66 + 0.39 * cos(angle), 0.31 * sin(angle), 0.098 + 0.051 * cos(angle)));
      }
      for (let j = 0; j < points.length; j++) {
        const p = points[j];
        const q = points[(j + 1) % points.length];
        b.tri(mid, p, q, 0xffe697, low, 0xfffff7);
        b.tri(low, p, q, 0xffefca, mid, 0xfffcdf);
      }
    }
    b.oval(x, h, z, radius * 0.318, radius * 0.318, radius * 0.318, 0xffa522, 11, 6);
    const tip = face(0, 0, 0.16);
    b.oval(...tip, radius * 0.217, radius * 0.217, radius * 0.217, 0xffdf45, 8, 5);
  }
  stem(-0.42, 6.53, 0.72, 2.36, -0.14);
  stem(2.27, 4.23, 0.17, 1.43, 1.02);
  stem(-2.04, 3.21, 1.03, 1.16, -2.1);
}
function roots(b: Batch, s: number) {
  for (let k = 0; k < 9; k++) {
    const a = (tau * k) / 9;
    const d = s * (1.139 + 0.21 * sin(2 * k));
    const base: V = [0, 0.061 * s, 0];
    for (const side of [-1, 1]) b.tri(
        base,
        [d * 0.53 * cos(a + 0.443 * side), s * 0.068, d * 0.53 * sin(a + 0.443 * side)],
        [d * cos(a), s * 0.336, d * sin(a)],
        k % 2 ? leaf : 0x88b536,
      );
  }
}
function baby(b: Batch, i: number) {
  const tone = [0xffaf42, 0xeda26d, 0xffdb7b][i];
  b.oval(0, 0.611, 0, 0.558, 0.607, 0.54, tone, 12, 8);
  b.oval(0, 0.498, 0.172, 0.51, 0.449, 0.437, 0xffebbe, 12, 7);
  b.oval(0, 0.655, 0.602, 0.13, 0.085, 0.109, 0xf26a21, 7, 5);
  for (const side of [-1, 1]) {
    b.oval(side * 0.182, 0.752, 0.541, 0.061, 0.066, 0.052, 0x361e26);
    b.oval(side * 0.188, 0.781, 0.592, 0.018, 0.021, 0.016, ivory);
    b.oval(side * 0.339, 0.658, 0.452, 0.071, 0.044, 0.043, pink);
    b.oval(side * 0.182, 0.058, 0.131, 0.141, 0.081, 0.181, 0xf88229);
    b.oval(side * 0.513, 0.553, 0.021, 0.121, 0.247, 0.217, tint(tone, 0.907), 7, 5, 0, side * 0.35);
  }
  b.oval(0.019, 1.238, 0, 0.062, 0.201, 0.067, leaf, 6, 4, 0, -0.78);
  b.oval(-0.076, 1.218, 0, 0.058, 0.107, 0.055, 0x9ac93a, 6, 4, 0, 0.88);
}
function tent(b: Batch, x: number, z: number, c: number) {
  const ridge = 3.05;
  for (const side of [-1, 1]) {
    const w = 2.66 * side;
    const fabric = side === 1 ? c : tint(c, 0.899);
    b.quad([x, ridge, z - 2.26], [x + w, 0.051, z - 2.26], [x + w, 0.051, z + 2.261], [x, ridge, z + 2.261], fabric);
    b.tri([x, ridge, z - 2.26], [x + w, 0, z - 2.26], [x + 1.39 * side, 0, z - 2.29], tint(c, 0.817));
    b.tube([x, ridge + 0.227, z - 2.241], [x + w, 0.15, z - 2.25], 0.08, 0.081, ivory, 6);
    b.tube([x, ridge, z - 2.21], [x + w * 1.57, 0.04, z - 3.41], 0.027, 0.026, ivory);
    b.pole(x + w * 1.57, -0.224, z - 3.41, 0.53, 0.061, 0.076, brown);
  }
  b.tri([x, ridge, z + 2.21], [x - 2.59, 0, z + 2.21], [x + 2.59, 0, z + 2.21], 0x433541);
  b.tube([x, ridge, z - 2.31], [x, ridge, z + 2.33], 0.067, 0.074, ivory);
  b.box(x, 0.071, z, 5.494, 0.103, 4.738, 0xdfc494);
  b.oval(x, 0.237, z, 0.722, 0.167, 1.618, 0x2d9d84, 9, 4);
  b.oval(x, 0.391, z + 0.99, 0.616, 0.138, 0.417, ivory, 9, 4);
}
function conch(b: Batch, ink: number) {
  let last: V = [0, 0.717, -0.021];
  for (let j = 1; j <= 27; j++) {
    const a = j * 0.417;
    const d = 0.053 * j;
    const to: V = [d * cos(a), 1.667 + d * sin(a), -0.031 * j];
    b.tube(last, to, 0.201 + j * 0.018, 0.214 + j * 0.018, j % 4 === 1 ? ink : ivory, 9, true);
    last = to;
  }
  const bell: V = [last[0] + 0.41, last[1] + 0.193, -1.573];
  b.tube(last, bell, 0.655, 0.931, ink, 12);
  b.tube(
    [bell[0], bell[1], bell[2] - 0.042],
    [bell[0] + 0.022, bell[1] + 0.019, bell[2] - 0.117],
    0.747,
    0.766,
    0x6b3342,
    12,
  );
}
export function wildGarden(
  parent: T.Group,
  mat: T.Material,
  cover: T.Material,
  bloom: T.Material,
  day: number,
  small: boolean,
) {
  const root = group(parent);
  const ferry = windLeaf(root, mat, bloom, day, small);
  const openWorld = day === OPEN;
  const props: {
    x: number;
    z: number;
    reach: number;
    detail: number;
    build: Builder;
    distant?: Builder;
    showing?: Builder;
    model?: T.Group;
    update?: Update;
  }[] = [];
  function add(x: number, z: number, detail: number, build: Builder, distant?: Builder, limit = 208) {
    const reach = openWorld && distant ? limit : detail;
    props.push({ x, z, reach, detail, build, distant });
  }
  const mesh = (where: T.Group, paint: (b: Batch) => void, m: T.Material = cover) => {
    const b = new Batch(small);
    paint(b);
    return b.mesh(m, where);
  };
  const couriers = openWorld ? picnicGarden(root, add, cover, bloom, small) : undefined;
  if (openWorld) {
    for (const spring of spouts) add(spring.x, spring.z, small ? 117 : 158, shellSpring(spring, cover, bloom, small));
    for (const pair of twins) add(pair.x, pair.z, small ? 109 : 145, leafPair(pair, cover, bloom, small));
    for (const [i, spot] of mapStacks.entries()) {
      const rack = devices[day].find((q) => q.device === 'chart' && q.slot === i)!;
      add(spot.x, spot.z, small ? 60 : 83, (at) => {
        mesh(at, (b) => {
          b.pole(0, -0.24, 0, 1.024, 0.85, 0.635, 0x75432b, 10);
          b.pole(0, 0.758, 0, 0.067, 0.62, 0.61, 0xeeb16d, 10);
          for (let j = 0; j < 3; j++) b.box(0, 0.854 + j * 0.044, 0, 1.21, 0.041, 0.598, j === 1 ? 0xaac9ae : 0xffe2a8, 0.18 - j * 0.149);
          b.oval(-0.009, 1.01, 0.159, 0.281, 0.158, 0.14, 0x635c50, 7, 4);
        });
        const copy = mesh(at, (b) => foldedMap(b, 1.436, -0.086, 1.26));
        copy.name = `paper-stack-${i}`;
        return (s, w) => {
          copy.visible = readyAt(w, rack) <= s.t.elapsed;
        };
      });
    }
    for (const q of chases) {
      const { x, z } = q.points[0];
      add(
        x,
        z,
        small ? 52 : 64,
        fruitGarden(q, cover, bloom, small, false),
        fruitGarden(q, cover, bloom, small, true),
        180,
      );
    }
  }
  function stock(q: Find) {
    add(q.x, q.z, 82, (at) => {
      const item = q.item!;
      const wanted = item === 'egg' || item === 'cone';
      const pedestal = q.area === -1;
      if (pedestal) {
        mesh(at, (b) => {
          b.pole(0, -0.68, 0, 1.15, 0.83, 0.708, 0x784c31, 10);
          b.pole(0, 0.47, 0, 0.034, 0.64, 0.628, 0xf3ca80, 10);
          b.oval(0.43, 0.519, -0.287, 0.18, 0.086, 0.29, 0x57852c, 6, 4);
        });
      } else if (item === 'ember') {
        mesh(at, (b) => {
          roots(b, 2.16);
          flower(b, 1.838, 0x399bdc, 11, teal);
        });
      } else if (item === 'stone' || item === 'cone') {
        mesh(at, (b) => {
          b.pole(0, -0.213, 0, 0.251, 1.31, 1.26, 0x847e64, 15);
          loop(b, 0.065, 1.01, 0.049, ivory, 13);
        });
      } else if (item === 'egg') {
        mesh(at, (b) => {
          roots(b, 1.49);
          b.oval(0, 0.042, 0, 0.969, 0.126, 0.984, 0xf9e8b3, 14, 4);
        });
      }
      const o = objectShape(held(item, item === 'egg' ? q.slot : 1), small).mesh(item === 'ember' ? bloom : mat, at);
      const size = pedestal ? 1.56 : wanted ? 2.138 : item === 'ember' ? 2.31 : 1.851;
      o.scale.setScalar(size);
      const glint = mesh(
        at,
        (b) => {
          for (let j = 0; j < 5; j++) b.oval(
              0.71 * cos(j * 2.4),
              1.589 + 0.899 * sin(j * 2.36),
              0.74 * sin(j * 2.4),
              0.04,
              0.097,
              0.04,
              0xfff683,
              5,
              3,
            );
        },
        bloom,
      );
      return (s, w, cam, t) => {
        const task = w.tasks[q.area];
        o.visible =
          readyAt(w, q) <= s.t.elapsed &&
          (q.area < 0 || !isSolved(w, q.area)) &&
          !(item === 'egg' && task.state[q.slot] === q.slot) &&
          !(item === 'cone' && hereBit(task.bits, q.slot));
        glint.visible = o.visible && item !== 'stone';
        glint.rotation.y = t * 1.93;
        o.rotation.y = t * 0.53 + q.id * 0.723;
        o.position.y =
          (pedestal ? 1.16 : item === 'ember' ? 1.281 : item === 'egg' ? 1.219 : item === 'cone' ? 0.893 : 0.689) +
          0.059 * sin(t * 1.96);
      };
    });
  }
  // The reward flowers share a colour with the party notebook. A pig-shaped
  // pair of seed pods remains in the centre when its whistle has left.
  for (const site of clearings[day]) {
    const { i, kind } = site;
    const loc = hub(day, i);
    const ink = badgeColors[i % 3];
    if (openWorld) {
      // Keep the whistle and the route through the middle clear. Build
      // the crown only after the party actually solves this puzzle.
      add(loc.x, loc.z + 2.45, 218, (at) => {
        let flowerHeads: T.Mesh | undefined;
        return (s, w, cam, t, dt, reducedMotion) => {
          if (!isSolved(w, i)) {
            if (flowerHeads) flowerHeads.visible = false;
            return;
          }
          flowerHeads ??= mesh(at, meadowCrown);
          const age = s.t.elapsed - w.tasks[i].win;
          const lift = reducedMotion ? 1 : smooth(0.17, 1.85, age);
          flowerHeads.visible = lift > 0;
          flowerHeads.scale.setScalar(lift * (1 + 0.11 * sin(PI * lift)));
          flowerHeads.rotation.z = reducedMotion ? 0 : sin(t * 1.39 + i) * 0.032;
        };
      });
    }
    add(
      loc.x,
      loc.z,
      openWorld ? (small ? 62 : 81) : 151,
      (at) => {
        // Repeat a few blooms, paw tracks and broken shell flecks outward
        // from the centre. The next cluster can be seen from the previous one.
        if (kind === 'nest' || kind === 'herd' || kind === 'flight' || kind === 'fire') {
          const rand = dice(day * 59321 + i * 1201 + 8541);
          const height = ground(loc.x, loc.z);
          mesh(
            at,
            (b) => {
              const pairs = devices[day].filter(
                (q) => q.area === i && (kind === 'nest' ? q.item === 'egg' : q.device === kind),
              );
              for (const q of pairs) {
                const color = kind === 'nest' ? shellColors[q.slot] : kind === 'fire' ? 0x6edbeb : badgeColors[q.slot];
                const span = distance(q, loc);
                for (let k = 0; k < 8; k++) {
                  const f = 0.217 + (0.689 * k) / 7;
                  const tx = (q.x - loc.x) * f;
                  const tz = (q.z - loc.z) * f - 5.11 * sin(f * PI);
                  const bend = Math.min(span * 0.13, 1.489);
                  for (let j = 0; j < 7; j++) {
                    const x = tx + (rand() - 0.5) * 2.327 * bend;
                    const z = tz + (rand() - 0.5) * 2.221 * bend;
                    const y = ground(loc.x + x, loc.z + z) - height;
                    if (j < 2) rosette(b, x, y, z, 0.638 + rand() * 0.738, rand(), 6, color, ivory);
                    else if (j < 5) grass(b, x, y, z, 0.28 + rand() * 0.57, rand(), day === 5 ? 0xb2dcde : 0x80b635);
                    else b.oval(x, y + 0.04, z, 0.194, 0.084, 0.124, ivory, 5, 3, 0.096);
                  }
                }
              }
            },
            mat,
          );
        }

        mesh(at, (b) => {
          if (kind === 'herd') wreath(b, 2.31);
          else roots(b, 2.92);
        });
        const bud = mesh(at, (b) => {
          flower(b, 1.797, ink, 8, 0x705145);
          for (let k = -1; k <= 1; k++) b.oval(k * 0.46, 0.731, 0, 0.386, 0.683, 0.396, ink, 7, 5, 0.057, k * 0.24);
        });
        const open = mesh(at, (b) => {
          flower(b, 2.23, ink, 10, 0xffed9f);
          b.oval(0, 0.76, 0, 0.693, 0.136, 0.486, 0xfb8295, 13, 6);
          for (const j of [-1, 1]) b.oval(0.238 * j, 0.886, 0, 0.093, 0.031, 0.159, 0x70293f, 7, 4);
        });
        const halo = mesh(
          at,
          (b) => {
            for (let k = 0; k < 11; k++) {
              const a = (tau * k) / 11;
              b.oval(cos(a) * 1.171, 1.885 + sin(k * 13) * 0.838, sin(a) * 1.171, 0.084, 0.171, 0.084, ink, 5, 3);
            }
          },
          bloom,
        );
        const seed = mesh(
          at,
          (b) => {
            for (let j = 0; j < 18; j++) {
              const a = (j * tau) / 18;
              b.oval(
                cos(a) * 2.6,
                1.27 + sin(j * 7.42) * 0.729,
                sin(a) * 2.6,
                0.126,
                0.302,
                0.123,
                j % 2 ? gold : ink,
                6,
                4,
                0.071,
                a,
              );
            }
          },
          bloom,
        );
        return (s, w, cam, t, dt, reducedMotion) => {
          const ok = isSolved(w, i);
          const age = s.t.elapsed - w.tasks[i].win;
          bud.visible = !ok && kind !== 'herd';
          open.visible = ok;
          open.scale.setScalar(reducedMotion ? 1 : smooth(0, 0.487, age));
          halo.visible = !ok;
          halo.rotation.y = t * 0.6;
          halo.position.y = 0.331 * sin(t * 1.5);
          const a = clamp(age / 2.32);
          seed.visible = ok && a < 1 && !reducedMotion;
          seed.position.y = sin(a * PI) * 6.12;
          seed.rotation.y = age * 1.67;
          seed.scale.setScalar(0.22 + 1.38 * sin(PI * a));
        };
      },
      (at) => {
        const b = new Batch(true);
        if (kind === 'herd') b.pole(0, -0.24, 0, 1.58, 2.21, 3.28, 0xd88042, 14);
        else {
          roots(b, 2.92);
          flower(b, 1.87, ink, 8, 0x705145);
          b.oval(0, 0.756, 0, 0.862, 0.73, 0.792, ink);
        }
        b.mesh(cover, at);
        return undefined;
      },
    );
  }

  function guest(q: Find): Builder {
    return (at) => {
      const i = q.slot;
      const ink = [0xdc5134, 0xfebe27, 0x3d86cc][i];
      mesh(at, (b) => {
        b.pole(0, -0.74, 0, 1.718, 1.09, 0.981, 0x814225, 11);
        b.pole(0, 0.967, 0, 0.108, 1.061, 1.056, 0xfecc8b, 11);
        b.pole(0, 1.076, 0, 0.04, 0.679, 0.675, ink, 13);
        b.pole(0, -0.26, 1.61, 0.975, 0.668, 0.639, brown);
      });
      const { body, expressions } = diner(i, cover, at);
      body.rotation.y = PI;
      body.scale.setScalar(1.166);
      const thought = mesh(at, (b) => {
        b.oval(0, 0, 0, 1.066, 1.049, 0.21, ink, 18, 8);
        b.oval(0, 0, 0, 0.996, 0.991, 0.228, ivory, 18, 8);
        b.oval(0.216, -1.006, 0, 0.194, 0.19, 0.158, ivory, 7, 5);
        b.oval(0.337, -1.278, 0, 0.118, 0.136, 0.096, ivory, 7, 4);
      });
      const heart = mesh(
        at,
        (b) => {
          for (const k of [-1, 1]) b.oval(0.203 * k, 0, 0, 0.28, 0.432, 0.146, pink, 10, 7, 0, -k * 0.62);
        },
        bloom,
      );
      const smallCups = drinks.map((v) => {
        const cup = objectShape(held(v), small).mesh(mat, thought);
        place(cup, 0, -0.146, -0.357);
        cup.scale.setScalar(1.57);
        return cup;
      });
      const placed = drinks.map((v) => {
        const cup = objectShape(held(v), small).mesh(mat, at);
        place(cup, 0, 1.596, 0);
        cup.scale.setScalar(1.41);
        return cup;
      });
      return (s, w, cam, t) => {
        const want = wantsOf(s.t, q.area)[i];
        const actual = w.tasks[q.area].state[i];
        const yes = actual === want;
        expressions[0].visible = !yes;
        expressions[1].visible = yes;
        place(body, 0, 0.731 + (yes ? 0.29 : 0.063) * Math.max(sin(t * 3 + i), 0), 1.598);
        body.rotation.z = sin(t * 1.636 + i) * (yes ? 0.153 : 0.062);
        thought.visible = !yes;
        heart.visible = yes;
        const icon = yes ? heart : thought;
        place(icon, 0, 4.826 + sin(t * 2.17 + i) * 0.124, 1.47);
        icon.rotation.y = atan2(cam.position.x - q.x, cam.position.z + q.z + 1.47);
        placed.forEach((o, k) => {
          o.visible = actual === k;
          smallCups[k].visible = want === k;
        });
      };
    };
  }
  function chick(q: Find): Builder {
    return (at) => {
      const chickBody = mesh(at, (b) => baby(b, q.slot), mat);
      chickBody.scale.setScalar(1.21);
      const home = hub(day, q.area);
      let { x } = q;
      let { z } = q;
      return (s, w, cam, t, dt) => {
        const a = w.tasks[q.area];
        const guide = s.players.find((p) => p.id === a.people[q.slot]);
        const ok = hereBit(a.bits, q.slot);
        const b = guide?.body;
        // Trot beside the near wing, keeping the centre of the camera
        // clear when the guide looks straight ahead.
        const side = q.slot === 1 ? -1.46 : 1.46;
        const tx = ok
          ? home.x + (q.slot - 1) * 1.46
          : b
            ? b.x - 1.12 * sin(b.facing) + side * cos(b.facing)
            : q.x + sin(t * 0.561 + q.slot) * 0.667;
        const tz = ok
          ? home.z + 0.741
          : b
            ? b.z - 1.12 * cos(b.facing) - side * sin(b.facing)
            : q.z + 0.41 * sin(t * 0.94);
        const gap = hypot(tx - x, tz - z);
        const speed = Math.min(1, (dt * (b ? 9.41 : 5.27)) / Math.max(0.132, gap));
        x += (tx - x) * speed;
        z += (tz - z) * speed;
        const bob = (gap > 0.301 ? 0.479 : 0.146) * Math.max(0, sin(t * (gap > 0.301 ? 13 : 4) + q.id));
        place(chickBody, x - q.x, ground(x, z) - at.position.y + bob + (ok ? 1.201 : 0), z - q.z);
        chickBody.rotation.y = ok
          ? PI + 0.282 * sin(t)
          : gap > 0.271
            ? -atan2(tx - x, tz - z)
            : -bearing({ x, z }, s.me.body);
        chickBody.rotation.z = 0.109 * sin(t * 6 + q.slot);
      };
    };
  }
  function nest(q: Find): Builder {
    return (at) => {
      mesh(at, (b) => {
        wreath(b, 1.45, q.slot);
        if (openWorld) plumes(b, shellColors[q.slot], q.slot);
      });
      const eggs = shellColors.map((c, i) => {
        const o = objectShape(held('egg', i), small).mesh(mat, at);
        o.scale.setScalar(2.514);
        o.position.y = 1.898;
        return o;
      });
      const petal = mesh(at, (b) => flower(b, 3.066, shellColors[q.slot], 9));
      return (s, w, cam, t) => {
        const put = w.tasks[q.area].state[q.slot];
        const ok = put === q.slot;
        petal.visible = ok;
        eggs.forEach((o, i) => {
          o.visible = put === i;
          o.rotation.z = ok ? 0 : sin(t * 6.65) * 0.267;
        });
      };
    };
  }
  function choir(q: Find): Builder {
    return (at) => {
      const ink = badgeColors[q.slot];
      mesh(at, (b) => {
        b.pole(0, -0.342, 0, 0.427, 2.371, 2.286, 0x617887, 18);
        b.pole(0, 0.087, 0, 0.046, 2.186, 2.173, 0xaecebc, 18);
      });
      const shell = mesh(at, (b) => conch(b, ink));
      const marks = [0, 1, 2].map((j) => mesh(at, (b) => loop(b, 0.171 + j * 0.025, 2.327, 0.075, ink, 22), bloom));
      place(shell, 0, 0.283, 2.69);
      return (s, w, cam, t) => {
        const a = w.tasks[q.area];
        const on = hereBit(a.bits, q.slot);
        shell.rotation.z = on ? 0.16 * sin(t * 5) : 0;
        for (const [j, o] of marks.entries()) {
          o.visible = on || j === 0;
          const progress = (t * 0.653 + j / 3) % 1;
          o.position.y = on ? progress * 2.17 : 0;
          o.scale.setScalar(on ? 1 - progress * 0.41 : 1);
        }
      };
    };
  }
  function mirror(q: Find): Builder {
    return (at) => {
      const flowerAt = hub(day, q.area);
      const target = bearing(q, flowerAt);
      const f = distance(q, flowerAt);
      mesh(at, (b) => {
        b.pole(0, -0.23, 0, 1.32, 1.89, 1.113, 0x8a7048, 8);
        b.pole(0, 1.08, 0, 0.41, 1.32, 1.343, 0xe18e25, 9);
      });
      const joint = group(at);
      mesh(joint, (b) => {
        b.oval(0, 2.796, 0, 1.18, 1.642, 0.33, 0xe88d11, 8, 5);
        b.oval(0, 2.796, 0.23, 0.96, 1.348, 0.251, 0x97fafd, 8, 5);
        b.oval(0, 2.796, 0.36, 0.42, 0.611, 0.176, ivory, 8, 4);
      });
      const ray = mesh(
        joint,
        (b) => {
          b.tube([0, 2.78, 0.52], [0, 1.37, f], 0.108, 0.059, 0xffcb48, 6);
          for (let k = 0; k < 12; k++) {
            const at0 = k / 12;
            b.oval(0, 2.78 - at0 * 1.41, 0.66 + f * at0, 0.128, 0.128, 0.125, ivory, 5, 3);
          }
        },
        bloom,
      );
      return (s, w, cam, t) => {
        const n = w.tasks[q.area].state[q.slot];
        joint.rotation.y = -target - (n * tau) / 6;
        ray.scale.z = n ? 0.666 + 0.077 * sin(t * 2) : 1;
      };
    };
  }

  function basket(q: Find): Builder {
    return (at) => {
      const c = badgeColors[q.slot];
      mesh(at, (b) => {
        roots(b, 1.954);
        b.pole(0, -0.291, 0, 2.19, 0.326, 0.192, leaf, 8);
        b.pole(0, 1.276, 0, 0.884, 0.476, 1.182, c, 14);
        b.pole(0, 2.16, 0, 0.025, 1.146, 1.137, 0x6c3026, 14);
        loop(b, 2.21, 1.24, 0.146, 0xffd96d);
        for (const j of [-1, 1]) {
          b.oval(0.42 * j, 1.75, -0.895, 0.142, 0.159, 0.164, 0x401734);
          b.oval(0.461 * j, 1.79, -1.031, 0.045, 0.059, 0.042, ivory);
        }
      });
      const open = mesh(at, (b) => flower(b, 2.79, c, 11, c));
      open.position.y = 1.235;
      const cone = objectShape(held('cone'), small).mesh(mat, at);
      cone.scale.setScalar(2.16);
      cone.position.y = 2.66;
      return (s, w, cam, t) => {
        cone.visible = hereBit(w.tasks[q.area].bits, q.slot);
        open.rotation.y = t * 0.373;
        open.scale.y = cone.visible ? 1.63 : 1 + 0.13 * sin(t * 2.51 + q.slot);
      };
    };
  }
  function springStone(q: Find): Builder {
    const colors = [0xff6443, 0xffb324, 0x83dadb, 0xf397db];
    const { slot } = q;
    return (at) => {
      const petalStone = mesh(at, (b) => {
        b.pole(0, -0.37, 0, 0.51, 2.59, 2.25, 0x665953, 11);
        b.pole(0, 0.124, 0, 0.056, 2.24, 2.12, 0xffdfa1, 11);
        for (const k of [-1, 1]) {
          track(b, 0.42 * k, 0.202, -0.93, 0.96, 0x763c29, 0.14 * k);
          // A pair of fossil flowers shows which two buds each stone moves.
          const n = (slot + (k > 0 ? 1 : 0)) % 4;
          const x = 0.72 * k;
          const petals = [4, 7, 5, 9][n];
          b.pole(x, 0.184, 0.84, 0.039, 0.688, 0.682, 0x604539, 11);
          for (let j = 0; j < petals; j++) {
            const a = (j * tau) / petals;
            b.oval(x + 0.346 * sin(a), 0.237, 0.84 + 0.346 * cos(a), 0.246, 0.051, 0.24, colors[n], 5, 3);
          }
          b.oval(x, 0.26, 0.84, 0.221, 0.053, 0.217, 0xfff1a6, 6, 3);
        }
      });
      mesh(at, (b) => {
        b.pole(0, -0.28, 3.36, 1.73, 0.18, 0.132, leaf);
        for (const d of [-1, 1]) b.oval(d * 0.73, 0.77, 3.36, 0.96, 0.22, 0.49, 0x62ab48, 8, 4, 0, d * 0.43);
        for (const d of [-1, 1]) b.oval(d * 1.23, 0.011, 3.49, 1.513, 0.255, 1, 0x388966, 8, 3, 0.16);
      });
      const bud = mesh(at, (b) => {
        b.oval(0, 1.92, 3.36, 0.59, 0.82, 0.58, colors[slot], 7, 5);
        for (const d of [-1, 1]) b.oval(0.28 * d, 1.62, 3.36, 0.32, 0.73, 0.6, leaf, 8, 4, 0, -d * 0.28);
      });
      const open = mesh(at, (b) => {
        flower(b, 2.2, colors[slot], [4, 7, 5, 9][slot]);
        for (let i = 0; i < 5; i++) {
          const a = (i * tau) / 5;
          const end: V = [cos(a) * 0.67, 1.64, sin(a) * 0.67];
          b.tube([0, 0.46, 0], end, 0.124, 0.049, 0x58d4eb, 5);
          b.oval(end[0], 1.89 + (i % 3) * 0.22, end[2], 0.154, 0.21, 0.154, 0xb4fcff, 5, 3);
        }
      });
      const water = mesh(at, (b) => {
        loop(b, 0.223, 2.17, 0.132, 0x48c8e4, 14, 0.025);
        b.oval(0, -0.177, 2.61, 2.16, 0.34, 1.1, 0x35aabe, 8, 4);
      });
      place(open, 0, 1.35, 3.36);
      return (s, w, cam, t, dt, less) => {
        const a = w.tasks[q.area];
        const yes = hereBit(a.bits, slot);
        bud.visible = !yes;
        open.visible = yes;
        water.visible = yes;
        const hit = less || a.state[0] !== slot ? 0 : sin(PI * clamp((s.t.elapsed - a.since) / 0.42));
        petalStone.position.y = -0.105 * hit;
        open.scale.y = 1 + 0.146 * sin(t * 3.6 + slot) + hit * 0.413;
        open.rotation.y = 0.22 * sin(t + slot);
        bud.position.y = 0.097 * sin(t * 2.7 + slot);
      };
    };
  }
  function sluice(q: Find): Builder {
    if (openWorld) return springStone(q);
    return (at) => {
      const i = q.slot;
      const curve: V[] =
        i === 3
          ? [
              [0, 0.096, 0],
              [0, 0.18, -5.6],
              [-27, 0.18, -5.6],
              [-27, 0.09, 0],
            ]
          : [
              [0, 0.094, 0],
              [9, 0.119, 0],
            ];
      const link = (b: Batch, d: number, c: number) => {
        for (let k = 1; k < curve.length; k++) b.tube(curve[k - 1], curve[k], d, d, c, 7);
      };
      mesh(at, (b) => {
        b.pole(0, -0.293, 0, 0.52, 2.518, 2.221, 0x636d76, 11);
        link(b, 0.234, 0x345369);
        b.pole(0, -0.215, 2.61, 0.78, 0.311, 0.227, leaf);
        roots(b, 1.988);
        b.oval(0, 0.716, 2.61, 0.396, 0.457, 0.407, 0x39844c);
      });
      const flow = mesh(
        at,
        (b) => {
          link(b, 0.27, 0x50e2f7);
          loop(b, 0.29, 2.02, 0.083, teal);
        },
        bloom,
      );
      const burst = mesh(at, (b) => flower(b, 2.06, [0xff695c, 0xffb113, 0x85e2e8, 0xff92dc][i]));
      place(burst, 0, 0.96, 2.613);
      const pond = mesh(at, (b) => b.pole(0, 0.276, 0, 0.076, 1.817, 1.784, 0x42b9f6, 12), bloom);
      return (s, w, cam, t) => {
        const a = w.tasks[q.area];
        const yes = hereBit(a.bits, i);
        burst.visible = yes;
        pond.visible = yes;
        flow.visible = hereBit(a.bits, (i + 1) % 4);
        burst.scale.y = 0.99 + 0.213 * sin(t * 3.22);
      };
    };
  }
  function beacon(q: Find): Builder {
    return (at) => {
      mesh(at, (b) => {
        roots(b, 2.281);
        b.tube([0, -0.37, 0], [0.27, 4.78, 0.28], 0.181, 0.136, leaf, 8);
        b.tube([0.27, 4.78, 0.28], [0, 5.05, -1.39], 0.141, 0.096, leaf, 7);
        b.tube([0, 5.05, -1.39], [0, 3.841, -1.39], 0.096, 0.104, leaf, 7);
        b.oval(0, 3.231, -1.39, 0.913, 1.263, 0.949, 0x29436b, 9, 5);
        b.oval(0, 4.268, -1.391, 0.912, 0.334, 0.901, leaf, 8, 5);
      });
      const flame = mesh(
        at,
        (b) => {
          b.oval(0, 3.231, -1.391, 0.977, 1.305, 0.988, 0x45e7ff, 11, 7);
          for (let i = 0; i < 7; i++) b.oval(
              0.677 * cos((i * tau) / 7),
              3.16,
              -1.39 + 0.677 * sin((i * tau) / 7),
              0.329,
              1.161,
              0.329,
              0xfffe83,
              7,
              5,
            );
        },
        bloom,
      );
      const embers = mesh(
        at,
        (b) => {
          for (let i = 0; i < 12; i++) {
            const a = (i * tau) / 12;
            b.oval(cos(a) * 1.521, i * 0.36, sin(a) * 1.521, 0.056, 0.16, 0.056, i % 2 ? teal : 0xffff95, 5, 4);
          }
        },
        bloom,
      );
      return (s, w, cam, t) => {
        const age = s.t.elapsed - w.tasks[q.area].times[q.slot];
        const ok = isSolved(w, q.area);
        flame.visible = ok || (age < glowSeconds && (age < glowSeconds - 8 || sin(t * 13) > -0.39));
        embers.visible = flame.visible;
        embers.rotation.y = t * -0.793;
        embers.position.y = 0.706 * sin(t * 1.34);
      };
    };
  }
  for (const q of devices[day]) {
    const { x, z, device } = q;
    const fixture = (reach: number, build: Builder) => {
      if (!openWorld) add(x, z, reach, build);
      else add(x, z, small ? 73 : 91, build, silhouette(q, cover, shellColors[q.slot]));
    };
    switch (device) {
      case 'stock':
        stock(q);
        break;
      case 'nest':
        fixture(95, nest(q));
        break;
      case 'choir':
        fixture(124, choir(q));
        break;
      case 'herd':
        add(x, z, openWorld ? 161 : 105, chick(q));
        break;
      case 'sun':
        fixture(126, mirror(q));
        break;
      case 'flow':
        fixture(101, sluice(q));
        break;
      case 'fire':
        fixture(124, beacon(q));
        break;
      case 'picnic':
        fixture(79, guest(q));
        break;
      case 'pitch':
        fixture(115, basket(q));
        break;
      default:
        break;
    }
  }

  const pads = springs[day];
  for (const [index, q] of pads.entries()) {
    // Align the crystal gate with the local tangent of the skating run.
    let yaw = 0;
    if (openWorld && q.type === 'echo') {
      const a = q.hue && pads[index - 1]?.type === 'echo' ? pads[index - 1] : q;
      const b = pads[index + 1]?.type === 'echo' && pads[index + 1].hue ? pads[index + 1] : q;
      yaw = -bearing(a, b);
    }
    const wind = q.type === 'air' && devices[day].find((o) => o.device === 'flight' && distance(q, o) < 0.1);
    const color = wind ? badgeColors[wind.slot] : 0xff8d43;
    add(
      q.x,
      q.z,
      openWorld ? (small ? 67 : 88) : 111,
      (at) => {
        if (openWorld && q.type !== 'cap') fitGround(at, q, yaw);
        if (q.type === 'cap') {
          const cap = mesh(at, (b) => {
            fungus(b, 0, -1.32, 0, 2.894, true);
            fungus(b, 1.47, -0.22, -1.552, 0.931, false, 0.81);
            fungus(b, -1.96, -0.19, 0.19, 0.74, false, 0.7);
          });
          const spray = mesh(
            at,
            (b) => {
              for (let i = 0; i < 15; i++) {
                const a = i * 2.39996;
                const r = 1.41 + sin(a * 2) * 0.55;
                b.oval(cos(a) * r, (i % 6) * 0.204, sin(a) * r, 0.074, 0.132, 0.091, i % 3 ? 0xffdf79 : ivory, 5, 3);
              }
            },
            bloom,
          );
          const to = q.to ?? q;
          const slope = ground(to.x, to.z) - at.position.y;
          let start = -99;
          return (s, w, cam, t) => {
            if (
              t - start > 0.68 &&
              s.players.some(
                (p) => p.here && p.body.air && !p.body.ride && distance(p.body, q) < 2.85 && p.body.y < at.position.y + 2.6,
              )
            ) start = t;
            const age = t - start;
            cap.scale.y = 1 - 0.286 * sin(Math.min(1, age / 0.255) * PI) + 0.073 * sin(Math.min(1, age / 0.37) * PI);
            cap.scale.x = 1.043 - 0.043 * cap.scale.y;
            cap.scale.z = cap.scale.x;
            if (age < 0.77) {
              spray.visible = true;
              place(spray, 0, 1.34 + age * 3.67, 0);
              spray.scale.setScalar(1 + age * 0.61);
            } else {
              // A handful of spores flies the route before anyone jumps.
              const f = (t * 0.353 + 0.41 * (1 + sin(q.x))) % 1;
              spray.visible = openWorld && f < 0.76;
              if (!spray.visible) return;
              const u = f / 0.76;
              const arc = 4 * u * (1 - u);
              place(spray, (to.x - q.x) * u, 1.39 + slope * u + arc * (q.to ? 4.78 : 6.48), (to.z - q.z) * u);
              spray.scale.setScalar(0.66 * Math.sqrt(arc));
            }
          };
        }
        if (q.type === 'echo') {
          const i = q.hue || 0;
          const hue = echoColors[i % 4];
          const blue = mesh(at, (b) => {
            b.oval(0, -0.167, 0, 2.6, 0.333, 2.211, 0x6863ae, 8, 4);
            b.oval(0, 0.073, 0, 1.968, 0.143, 1.88, hue, 8, 4);
            for (const side of [-1, 1]) {
              crystal(b, side * 2.29, -0.69, 0, 2.83 + (i % 3), 0.536, 0.29 * side, hue);
              crystal(b, side * 2.91, -0.52, 0.942, 2.13, 0.437, 0.48 * side, 0xceb5ff);
              crystal(b, side * 2.39, -0.48, -0.66, 1.6, 0.24, -0.12 * side, 0x89eeff);
            }
          });
          const gleam = mesh(
            at,
            (b) => {
              loop(b, 0.233, 1.861, 0.071, hue, 14);
              loop(b, 0.284, 0.77, 0.049, ivory, 16);
              for (let j = 0; j < 7; j++) b.oval(sin(2.648 * j) * 1.7, 0.23 + 0.12 * j, cos(2.648 * j) * 1.7, 0.09, 0.213, 0.11, hue, 5, 4);
            },
            bloom,
          );
          const glow = mesh(
            at,
            (b) => {
              for (const side of [-1, 1]) crystal(b, side * 2.29, -0.697, 0, 2.965 + (i % 3), 0.606, 0.29 * side, 0xfffedb);
              for (let j = 0; j < 3; j++) loop(b, j * 0.62, 0.87 + j * 0.69, 0.055, hue, 14, 0.021);
            },
            bloom,
          );
          let born = -12;
          return (s, w, cam, t) => {
            const touched = s.players.some((p) => p.here && !p.body.air && distance(p.body, q) < 2.94);
            if (touched) born = t;
            const v = 1 - smooth(0.14, 1.34, t - born);
            blue.scale.y = 1 + 0.124 * v;
            gleam.rotation.y = t * (0.617 + v * 2);
            gleam.position.y = 0.11 + 0.079 * sin(2.56 * t + i) + 0.92 * v;
            glow.visible = v > 0.01;
            glow.position.y = (1 - v) * 3.31;
            glow.scale.setScalar(0.36 + 0.664 * v);
          };
        }
        if (q.type === 'draft') {
          // Loose eddies of seeds show the upward air, including from above.
          mesh(at, (b) => {
            for (const side of [-1, 1]) {
              rosette(b, side * 1.274, 0, 0, 2.41, side * 0.11, 8, 0xff9d23, 0xffef8d);
              rosette(b, side * 0.67, 0, 1.48, 1.547, 0.72, 9, ivory, gold);
            }
          });
          const ribbons = mesh(
            at,
            (b) => {
              for (let j = 0; j < (small ? 2 : 3); j++) {
                const a = (tau * j) / 3;
                for (let i = 0; i < 20; i++) {
                  const u = a + i * 0.512;
                  const r = 3.37 + sin(i * 0.32) * 1.61;
                  const y = i * 1.037;
                  const tip = i % 4 === 3;
                  const c = tip ? 0xffca43 : 0xfff1b9;
                  const pt = (k: number, h: number, l: number): V => [
                    cos(u + k) * (r + l),
                    y + h,
                    sin(u + k) * (r + l),
                  ];
                  b.tri(pt(-0.079, -0.19, 0), pt(0.013, -0.039, 0.219), pt(0.119, 0.197, 0), c);
                  b.tri(pt(-0.079, -0.19, 0), pt(0.013, 0.042, -0.214), pt(0.119, 0.197, 0), c);
                }
              }
            },
            bloom,
          );
          return (s, w, cam, t) => {
            ribbons.rotation.y = -t * 1.41;
            ribbons.position.y = 0.448 + 0.43 * sin(t * 2.59 + q.x);
          };
        }
        mesh(at, (b) => {
          roots(b, 3.54);
          flower(b, 2.976, color, 12, ivory);
        });
        const ring =
          wind &&
          mesh(
            at,
            (b) => {
              for (let j = 0; j < 23; j++) {
                const a = (tau * j) / 23;
                b.oval(2.91 * cos(a), 0.127 * sin(3 * a), 2.91 * sin(a), 0.149, 0.149, 0.149, ivory, 6, 4);
              }
            },
            bloom,
          );
        const swirl = mesh(
          at,
          (b) => {
            if (openWorld) updraft(b);
            for (let i = 0; i < 4; i++) {
              for (let k = 0; k < 9; k++) {
                const a = k * 0.335 + (tau * i) / 4;
                const r = 2.571 - k * 0.076;
                b.oval(r * cos(a), 0.88 + k * 0.515, r * sin(a), 0.071, 0.192, 0.075, ivory, 5, 3, 0, -cos(a) * 0.508);
              }
            }
          },
          bloom,
        );
        const sparkle =
          wind &&
          mesh(
            at,
            (b) => {
              b.oval(0, 0, 0, 0.603, 0.916, 0.593, color, 9, 6);
              for (let i = 0; i < 7; i++) {
                const a = (i * tau) / 7;
                b.oval(0.94 * cos(a), 0.371, 0.94 * sin(a), 0.293, 0.721, 0.341, ivory, 7, 4, 0, -cos(a) * 0.83);
              }
            },
            bloom,
          );
        return (s, w, cam, t) => {
          if (wind && sparkle && ring) {
            sparkle.visible = !hereBit(w.tasks[wind.area].bits, wind.slot);
            sparkle.rotation.y = t;
            sparkle.position.y = 5.53 + 0.251 * cos(t * 3);
            ring.position.y = sparkle.visible ? 4.53 + 0.292 * sin(t * 3) : 0.729;
            ring.rotation.y = t * 1.271;
          }
          swirl.rotation.y = -t * 1.736;
          swirl.position.y = 0.237 * sin(t * 3.1);
        };
      },
      openWorld ? distantSpring(q, yaw, color, cover) : undefined,
      wind ? 208 : 178,
    );
  }
  for (const atCamp of openWorld ? fires : [camps[day]]) {
    const rest = openWorld && atCamp !== fires[5];
    add(atCamp.x, atCamp.z, openWorld ? 268 : 223, (at) => {
      const y = ground(atCamp.x, atCamp.z);
      mesh(at, (b) => {
        // Only the final fire accepts the whistle. A simple rest stop
        // mustn't invite players to bring it there.
        tent(b, -5.79, 5.67, 0xffb421);
        tent(b, 6.13, 7.16, 0xeb542a);
        for (let j = 0; j < 14; j++) {
          const a = (j * tau) / 14;
          b.oval(1.721 * cos(a), 0.203, 1.721 * sin(a), 0.47, 0.347, 0.441, 0x586374, 7, 4, 0.21);
        }
        for (let j = 0; j < 7; j++) {
          const a = (j * tau) / 7;
          b.tube(
            [1.33 * cos(a), 0.192, 1.33 * sin(a)],
            [0.196 * cos(a), 1.257, 0.196 * sin(a)],
            0.249,
            0.189,
            brown,
            7,
          );
        }
        for (const side of [-1, 1]) {
          b.tube([side * 3.13, 0.456, -0.78], [side * 3.74, 0.456, 1.721], 0.46, 0.46, 0x73452b, 8);
          if (rest) continue;
          b.pole(side * 1.687, 0.056, -2.56, 0.481, 0.846, 0.71, 0x556270);
          flowerOnStone(b, side * 1.687);
        }
        if (!rest) {
          b.oval(0, 0.37, -2.751, 0.974, 0.566, 0.707, 0xbd8991, 13, 6);
          for (const j of [-1, 1]) b.oval(j * 0.331, 0.527, -3.341, 0.149, 0.276, 0.114, 0x5e3643, 8, 5);
        }
        for (let k = 0; k < 6; k++) {
          const d = 9 + k * 3;
          const base = ground(atCamp.x, atCamp.z + d) - y;
          b.oval(0, base + 0.19, d, 1.14, 0.339, 0.968, 0x879393, 8, 5, 0.127);
        }
      });
      const flowers = rest
        ? []
        : [-1, 1].map((k) => {
            const o = mesh(at, (b) => flower(b, 0.893, gold), bloom);
            return place(o, 1.687 * k, 0.579, -2.54);
          });
      const m = rest ? undefined : objectShape(held('snout', 7), small).mesh(mat, at);
      if (m) {
        place(m, 0, 1.141, -2.731);
        m.rotation.y = PI;
      }
      const fire = mesh(
        at,
        (b) => {
          for (let j = 0; j < 5; j++) b.oval(
              cos(j * 2.39) * 0.36,
              1.173,
              sin(j * 2.39) * 0.361,
              0.516,
              1.132 + 0.429 * sin(3 * j),
              0.486,
              j % 2 ? gold : 0xff682e,
              6,
              5,
              0.134,
              0.341 * sin(j * 2.39),
            );
          b.oval(0, 1.181, 0, 0.612, 1.246, 0.58, ivory);
        },
        bloom,
      );
      const smoke = mesh(at, (b) => {
        const rand = dice(day + 776);
        for (let k = 0; k < 17; k++) {
          const r = 0.273 + rand() * 1.32;
          b.oval((rand() - 0.5) * 2.31, k * 1.14, (rand() - 0.5) * 2.371, r, r, r, 0xf1e7dc, 7, 4, 0.116);
        }
      });
      return (s, w, cam, t) => {
        fire.visible = rest || campReady(w);
        fire.scale.y = 0.96 + 0.171 * sin(t * 8.971);
        fire.rotation.y = t * 0.89;
        smoke.position.y = 4.346 + 0.761 * sin(t * 1.971);
        smoke.rotation.y = t * 0.334;
        smoke.scale.setScalar(fire.visible ? 1 : 0.454);
        if (m) m.visible = w.docked;
        flowers.forEach((v, i) => {
          v.visible = doneCount(w.marks) > i;
        });
      };
    });
  }
  return {
    update(s: Session, cam: T.PerspectiveCamera, dt: number, less: boolean) {
      const time = s.t.elapsed;
      const b = s.me.body;
      ferry?.(s.t, b);
      couriers?.(s, less ? time * 0.36 : time);
      for (const q of props) {
        const d2 = (q.x - b.x) ** 2 + (q.z - b.z) ** 2;
        if (d2 > q.reach ** 2) {
          if (q.model) {
            if (d2 > (q.reach + 39) ** 2) {
              disposeObject(q.model);
              q.model = undefined;
              q.update = undefined;
              q.showing = undefined;
            } else q.model.visible = false;
          }
          continue;
        }
        // Retain close detail a few more metres on the way out. Turning
        // around at the boundary shouldn't rebuild the meshes each frame.
        const outer = q.detail + (q.showing === q.build ? 8 : 0);
        const build = q.distant && d2 > outer ** 2 ? q.distant : q.build;
        if (!q.model || q.showing !== build) {
          if (q.model) disposeObject(q.model);
          q.model = group(root, q.x, ground(q.x, q.z), q.z);
          q.update = build(q.model);
          q.showing = build;
        }
        q.model.visible = true;
        q.update?.(s, s.t.trek!, cam, less ? time * 0.36 : time, dt, less);
      }
    },
    dispose() {
      disposeObject(root);
    },
  };
}
function flowerOnStone(b: Batch, x: number) {
  b.pole(x, 0.536, -2.561, 0.018, 0.558, 0.536, 0x363846, 10);
  for (let k = 0; k < 5; k++) b.oval(
      x + 0.368 * cos((k * tau) / 5),
      0.546,
      -2.561 + 0.368 * sin((k * tau) / 5),
      0.248,
      0.037,
      0.248,
      0x3c4c51,
      6,
      3,
    );
}
