import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { ornament, shell } from './cosmetics';
import type { Part, V } from './fan-mesh';
import { anchor, cutters, parasol } from './loadout';
import type { Actor } from './entity';
import { moves } from './combat';
import { arts } from './arts';

const pi = Math.PI;
const sides = [-1, 1];
const milk = 0xfff5da;
const gold = 0xffb953;
const brass = 0xc38136;
const ink = 0x1a2239;
const steel = 0xb9cee4;
const rose = 0xfc437e;
const aqua = 0x62e5eb;
const ivory = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.2, roughness: 0.39, side: T.DoubleSide });

type Tint = Parameters<Part['add']>[1];
type Path = [number, number][];
// All three weapons share a frame: palm at the origin, edge above the
// thumb (+Y), shaft towards the target (+Z).
function plate(p: Part, c: Tint, at: V, points: Path, thick: number, r = 0.003) {
  p.badge(c, at, points, thick, r, [0, -pi / 2, 0]);
}
function block(p: Part, c: Tint, at: V, size: V, r = 0.006) {
  p.add(new RoundedBoxGeometry(...size, 2, r), c, at);
}
function sleeve(p: Part, c: Tint, z: number, length: number, r: number, base = r) {
  p.spool(c, [0, 0, z], [r, base, length], [pi / 2, 0, 0], 18);
}
function bow(p: Part, side: number, y: number, z: number, r: number, body: Tint, knot: Tint) {
  for (const d of sides) {
    plate(
      p,
      body,
      [side * 0.043, y, z],
      [
        [0, 0],
        [0.54 * d, 0.52],
        [0.87 * d, 0.56],
        [d, 0.31],
        [0.92 * d, -0.49],
        [0.45 * d, -0.33],
      ].map(([x, h]) => [x * r, h * r]),
      r * 0.224,
      r * 0.062,
    );
    plate(
      p,
      body,
      [side * 0.043, y, z],
      [
        [0, 0],
        [0.24 * d, -0.36],
        [0.85 * d, -0.85],
        [0.54 * d, -0.81],
        [0.49 * d, -1.18],
        [0.18 * d, -0.78],
      ].map(([x, h]) => [x * r, h * r]),
      r * 0.094,
      r * 0.035,
    );
    p.oval(knot, [side * (0.043 + 0.15 * r), y, z + d * r * 0.43], [r * 0.029, r * 0.079, r * 0.22], [0.13 * d, 0, 0]);
  }
  p.oval(knot, [side * 0.052, y, z], [r * 0.22, r * 0.29, r * 0.27]);
}
function knife(p: Part) {
  // Pink slide case and the two little bows from the user's illustration.
  block(p, [0xce3463, 0xff8db1], [0, 0, 0.024], [0.063, 0.139, 0.474], 0.024);
  block(p, 0x7e274d, [0, -0.003, 0.238], [0.065, 0.111, 0.092], 0.008);
  block(p, [0xfa619e, 0xffc5de], [0, 0, 0.27], [0.075, 0.139, 0.089], 0.012);
  block(p, [0x9f3368, 0xf85689], [0, 0, -0.195], [0.071, 0.135, 0.085], 0.015);
  for (const d of sides) {
    block(p, ink, [d * 0.033, 0.009, 0.017], [0.008, 0.05, 0.333], 0.004);
    block(p, [0xfaabc0, 0xffefdf], [d * 0.038, 0.01, 0.058], [0.009, 0.019, 0.234], 0.004);
    for (let i = 0; i < 7; i++) block(p, 0xf74589, [d * 0.042, 0.008, 0.151 - i * 0.03], [0.01, 0.043, 0.008], 0.002);
    block(p, 0x82264d, [d * 0.043, 0.01, 0.119], [0.023, 0.062, 0.067], 0.009);
    for (let i = -1; i <= 1; i++) block(p, milk, [d * 0.056, 0.011, 0.119 + i * 0.015], [0.005, 0.045, 0.006], 0.002);
    block(p, [0xffbccf, 0xffffff], [d * 0.034, 0.051, -0.001], [0.007, 0.008, 0.343], 0.002);
  }
  // Bevel and score lines stop at the steel edge. Keep the tip silver.
  plate(
    p,
    [0x899cbe, 0xe1f1ff],
    [0, 0, 0],
    [
      [0.29, -0.06],
      [0.661, -0.06],
      [0.744, 0.058],
      [0.29, 0.058],
    ],
    0.018,
    0.002,
  );
  for (const d of sides) {
    plate(
      p,
      0xf3fbff,
      [d * 0.011, 0, 0],
      [
        [0.3, 0.029],
        [0.716, 0.029],
        [0.74, 0.058],
        [0.3, 0.058],
      ],
      0.002,
      0.001,
    );
    for (let i = 0; i < 5; i++) {
      const z = 0.301 + i * 0.073;
      p.line(
        0x617190,
        [
          [d * 0.011, -0.056, z],
          [d * 0.011, -0.016, z + 0.028],
          [d * 0.011, 0.028, z + 0.058],
        ],
        0.0029,
      );
    }
    plate(
      p,
      0xffcfdf,
      [d * 0.012, 0, 0],
      [
        [0.296, -0.061],
        [0.658, -0.061],
        [0.664, -0.052],
        [0.296, -0.052],
      ],
      0.002,
      0.0005,
    );
    bow(p, d, 0.073, 0.253, 0.093, [0xec2566, 0xff9cbb], milk);
    bow(p, d, -0.017, -0.172, 0.063, [0x2f1535, 0x563a58], rose);
  }
  p.torus(gold, [0, -0.007, -0.244], 0.024, 0.006, [0, pi / 2, 0]);
  p.torus(gold, [0, -0.017, -0.275], 0.018, 0.005, [pi / 2, 0, 0]);
  p.spool(0xa16a39, [0, -0.025, -0.312], [0.047, 0.047, 0.023], [0, 0, pi / 2], 20);
  for (const d of sides) {
    p.spool(0xffc177, [d * 0.012, -0.025, -0.312], [0.043, 0.043, 0.005], [0, 0, pi / 2], 20);
    for (const [y, z] of [
      [-0.001, -0.327],
      [-0.025, -0.291],
      [-0.045, -0.326],
      [-0.019, -0.317],
    ]) {
      p.oval(0x91412c, [d * 0.014, y, z], [0.003, 0.007, 0.007]);
    }
  }
}

function umbrella(p: Part) {
  sleeve(p, 0x634036, 0.012, 0.357, 0.026);
  for (let i = 0; i < 8; i++) sleeve(p, i % 2 ? 0x995c47 : brass, 0.152 - i * 0.038, 0.015, 0.027);
  p.line(
    [0xca8951, 0xffdf97],
    [
      [0, 0, -0.156],
      [0, 0, -0.239],
      [0, -0.047, -0.301],
      [0, -0.115, -0.309],
      [0, -0.168, -0.27],
      [0, -0.144, -0.21],
    ],
    0.022,
  );
  p.oval(aqua, [0, -0.141, -0.21], [0.028, 0.028, 0.034]);
  sleeve(p, brass, 0.193, 0.053, 0.04, 0.029);
  sleeve(p, [0x96682d, 0xffe9a5], 0.706, 1.02, 0.015);
  sleeve(p, gold, 0.353, 0.048, 0.036);
  sleeve(p, 0x0e5163, 0.346, 0.023, 0.038);
  sleeve(p, 0x125562, 1.196, 0.09, 0.028, 0.054);
  sleeve(p, gold, 1.233, 0.035, 0.033);
  sleeve(p, steel, 1.268, 0.073, 0.01, 0.025);
  for (const d of sides) {
    p.line(
      0x33c7c9,
      [
        [0.024 * d, 0, 0.335],
        [0.076 * d, -0.061, 0.318],
        [d * 0.079, -0.13, 0.281],
      ],
      0.006,
    );
    shell(p, [d * 0.079, -0.161, 0.28], 0.041);
  }
}

// The ribs rotate around the tip. The two radial scales and the axial
// length change together, so the open and folded states share one outline.
function canopy(p: Part) {
  const count = 10;
  const step = (pi * 2) / count;
  for (let i = 0; i < count; i++) {
    const angle = i * step;
    const at = (r: number, u: number): V => {
      const a = angle + u * step;
      const arch = Math.sin(u * pi);
      const width = (0.746 + 0.054 * arch * r * r) * r;
      return [Math.sin(a) * width, Math.cos(a) * width, -0.115 * r - 0.23 * r * r + arch * 0.041 * r];
    };
    const panel = (lo: number, hi: number, color: Tint) => {
      const pts: number[] = [];
      const idx: number[] = [];
      for (let k = 0; k <= 4; k++) for (let j = 0; j <= 6; j++) {
          pts.push(...at(lo + ((hi - lo) * k) / 4, j / 6));
          if (k && j) {
            const n = k * 7 + j;
            idx.push(n - 8, n - 1, n, n - 8, n, n - 7);
          }
        }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      p.add(geo, color, [0, 0, 0]);
    };
    panel(0.012, 0.74, i % 2 ? [0x25a0a6, 0x6fdfd4] : [0xffd3b3, 0xfff5dc]);
    panel(0.74, 0.78, gold);
    panel(0.78, 0.95, i % 2 ? [0x167385, 0x25b4b4] : [0x48adbd, 0xa8ece5]);
    panel(0.95, 1, milk);
    const rim = at(1, 0);
    p.oval(brass, rim, [0.018, 0.018, 0.025]);
    const rib = [0.02, 0.35, 0.67, 0.9, 1].map((v) => at(v, 0));
    p.line(0x804638, rib, 0.009);
    p.line(
      0xffc56e,
      [0.075, 0.3, 0.6].map((v) => at(v, 0.5)),
      0.004,
    );
    p.line(gold, [[0, 0, -0.327], at(0.27, 0).map((x, j) => (j === 2 ? x - 0.119 : x)) as V, at(0.65, 0)], 0.006);
    p.oval(milk, at(0.86, 0.5), [0.025, 0.025, 0.018]);
  }
}

function hook(p: Part) {
  sleeve(p, [0x122a47, 0x339ecd], 0.476, 1.204, 0.048, 0.035);
  sleeve(p, ink, 0.035, 0.423, 0.041);
  for (let i = 0; i < 9; i++) sleeve(p, 0x91644b, 0.209 - 0.047 * i, 0.03, 0.043);
  sleeve(p, 0xff8f39, -0.152, 0.048, 0.052);
  sleeve(p, 0xff8f39, 0.254, 0.048, 0.052);
  p.torus(gold, [0, 0, -0.22], 0.047, 0.013, [0, pi / 2, 0]);
  for (let i = 0; i < 4; i++) p.torus(
      i % 2 ? gold : milk,
      [0, -0.009 - i * 0.024, -0.27 - i * 0.037],
      0.026,
      0.007,
      [i % 2 ? 1.07 : 0.48, i % 2 ? 0 : pi / 2, 0],
      [1, 1.36, 1],
    );
  sleeve(p, milk, 0.541, 0.286, 0.058);
  for (let i = 0; i < 3; i++) sleeve(p, 0x139cc4, 0.464 + 0.072 * i, 0.044, 0.061);
  sleeve(p, gold, 0.689, 0.081, 0.072);
  p.spool(ink, [0, 0, 0.628], [0.046, 0.046, 0.548]);
  for (const d of sides) {
    p.spool(0xffa039, [0, d * 0.249, 0.628], [0.059, 0.059, 0.048]);
    p.oval(steel, [0, d * 0.296, 0.628], [0.059, 0.058, 0.061]);
    const edge: Path = [
      [1.024, 0],
      [1.33, 0],
      [1.235, 0.231 * d],
      [1.099, 0.382 * d],
      [1.096, 0.421 * d],
      [0.832, 0.396 * d],
      [0.967, 0.239 * d],
      [1.004, 0.287 * d],
      [1.093, 0.164 * d],
    ];
    plate(p, [0x13457d, 0x48c7ed], [0, 0, 0], edge, 0.087, 0.009);
    plate(
      p,
      [0xdeedfb, 0x8da6be],
      [0, 0, 0],
      [
        [1.346, 0],
        [1.235, d * 0.236],
        [1.095, d * 0.385],
        [0.84, d * 0.398],
        [1.097, d * 0.319],
        [1.189, d * 0.191],
        [1.237, 0],
      ],
      0.103,
      0.005,
    );
    plate(
      p,
      aqua,
      [0, 0, 0],
      [
        [0.841, 0.395 * d],
        [0.968, 0.24 * d],
        [0.997, 0.28 * d],
      ],
      0.107,
      0.004,
    );
  }
  p.spool(ink, [0, 0, 1.031], [0.191, 0.191, 0.146], [0, 0, pi / 2], 28);
  // Shark and life ring on both cheeks of the anchor.
  for (const d of sides) {
    p.torus(0xff723a, [d * 0.092, 0, 1.031], 0.163, 0.032, [0, pi / 2, 0]);
    for (let j = 0; j < 4; j++) p.torus(milk, [0.092 * d, 0, 1.031], 0.163, 0.033, [0, pi / 2, 0.57 + pi * 0.5 * j], [1, 1, 1], 0.41);
    p.oval([0x1677ce, 0x41dfff], [0.131 * d, 0, 1.045], [0.046, 0.099, 0.136]);
    plate(
      p,
      0x199fc5,
      [0.14 * d, 0, 0],
      [
        [0.961, 0.068],
        [0.963, 0.142],
        [1.05, 0.073],
      ],
      0.038,
      0.005,
    );
    plate(
      p,
      0x1389c9,
      [0.157 * d, 0, 0],
      [
        [0.981, 0.01],
        [0.905, 0.076],
        [0.919, 0],
        [0.902, -0.062],
      ],
      0.021,
      0.005,
    );
    p.oval(milk, [0.151 * d, -0.037, 1.074], [0.031, 0.054, 0.104]);
    p.oval(ink, [0.175 * d, 0.027, 1.095], [0.009, 0.021, 0.017]);
    p.oval(milk, [0.184 * d, 0.034, 1.097], [0.005, 0.007, 0.007]);
    for (const j of [-1, 0, 1]) p.oval(0x126ca4, [0.177 * d, 0.007, 0.993 + j * 0.014], [0.004, 0.018, 0.004], [-0.24, 0, 0]);
  }
}

function sculpt(builder: (p: Part) => void) {
  return new T.Mesh(ornament(builder), ivory);
}
export function signatureModel(n: number) {
  const g = new T.Group();
  if (n === cutters) g.add(sculpt(knife));
  if (n === parasol) {
    g.add(sculpt(umbrella));
    const fabric = sculpt(canopy);
    fabric.name = 'canopy';
    fabric.position.z = 1.177;
    g.add(fabric);
    fold(g, 0);
  }
  if (n === anchor) g.add(sculpt(hook));
  return g;
}
export function fold(group: T.Group, amount: number) {
  const fabric = group.children[1];
  if (!fabric) return;
  const k = 0.14 + 0.86 * amount;
  fabric.scale.set(k, k, 2.34 - 1.34 * amount);
}

const { smoothstep: ease } = T.MathUtils;
export function openParasol(weapon: T.Group, a: Actor) {
  const guard = a.act === 'block' || a.act === 'parry';
  const counter = a.id !== 0 && (a.act === 'heavy' || a.act === 'light') && a.tech === 'counter';
  const strike = a.act === 'art' || counter;
  const t = a.elapsed;
  const end = counter ? moves[a.tech].wind : arts[parasol].times[0];
  const opening = strike ? ease(t, 0, 0.113) * (1 - ease(t, end - 0.096, end + 0.11)) : guard ? ease(t, 0, 0.096) : 0;
  fold(weapon, opening);
}
