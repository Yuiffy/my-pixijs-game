import { beach, boat, islandHeight, paths, trailGap, zone } from './atlas';
import { dice, smooth } from './island';
import { Batch, blend, tau, type V } from './paint';
import { blockSize as size, fieldProps } from './stands';
import { riverNear } from './brook';

const { cos, sin, floor, hypot, min } = Math;

// Blend at a fixed world scale. A vertex on the edge of a tile gets the
// same dye from either side, even when the neighbouring mesh is coarser.
const borders = new Map<number, number[]>();
export function fieldInk(
  day: number,
  x: number,
  z: number,
  h: number,
  colors: number[][],
  steep: number,
  gap = trailGap(x, z),
) {
  const i = floor(x / 18);
  const j = floor(z / 18);
  const key = i * 8192 + j;
  let corners = borders.get(key);
  if (!corners) {
    const a = i * 18;
    const b = j * 18;
    corners = [zone(a, b), zone(a + 18, b), zone(a, b + 18), zone(a + 18, b + 18)];
    borders.set(key, corners);
  }
  const broad = sin(x * 0.039 + z * 0.066);
  const fold = sin(x * 0.138 - z * 0.071 + broad);
  const drift = cos(x * 0.254 + z * 0.313 + fold * 2);
  const light = 0.56 + broad * 0.239 + fold * 0.176 + drift * 0.094;
  const rock = smooth(0.34, 0.82, steep);
  const edge = 1 - smooth(2.65, 8 + fold, gap);
  const dye = (area: number) => {
    const c = colors[area];
    let ink = blend(c[0], c[1], area === 5 ? 0.35 + light * 0.72 : light);
    if (area === 0) ink = blend(0xf3da8c, ink, smooth(0.9, 6.6, h));
    if (Math.abs(z - beach.z) < 32) {
      const fade = smooth(14, 30, hypot((x - beach.x) * 0.74, z - beach.z));
      ink = blend(blend(0xecc078, 0xffdf9b, light), ink, fade);
    }
    if (area === 1) ink = blend(ink, 0xb0893b, smooth(0.22, 0.9, fold * drift) * 0.42);
    if (area === 2) ink = blend(0x3cbea6, ink, smooth(0.58, 3.25, h));
    if (area === 3) ink = blend(ink, 0xffbe6c, smooth(0.54, 1, sin(h * 1.66 + fold)) * 0.53);
    if (area === 4) ink = blend(ink, 0x9368b2, smooth(0.15, 0.87, broad * fold) * 0.63);
    if (edge) ink = blend(ink, c[3], edge * 0.19);
    return rock ? blend(ink, c[2], rock * 0.88) : ink;
  };
  const [a, b, c, d] = corners;
  if (a === day && b === day && c === day && d === day) return dye(day);
  const u = smooth(0, 1, x / 18 - i);
  const v = smooth(0, 1, z / 18 - j);
  return blend(blend(dye(a), dye(b), u), blend(dye(c), dye(d), u), v);
}

// The first two trails pick up the marigold and shell pink of their
// destinations. Follow the same patches of colour in either direction.
// Each row pairs two grass colours with three flower colours.
const meadow = [
  [0x71bc57, 0xe6d850, 0xffb838, 0xff8774, 0xfff7da],
  [0x56a24b, 0xb4c93a, 0xffb13e, 0xff7355, 0xffe990],
  [0x47bd87, 0xbedc49, 0xff99ac, 0xffe691, 0xfff9eb],
  [0xcc733b, 0xffca66, 0xfe6546, 0xffdd55, 0xfff9bf],
  [0x7077d3, 0x47c8c6, 0x79faff, 0xdbb1ff, 0xff98e8],
  [0x9cc6d9, 0xe1f8ff, 0xff734c, 0x86d9ff, 0xf1fdff],
];
type Verge = { x: number; z: number; accent: number };
const verges = new Map<number, Verge[]>();
function scatterVerges() {
  paths.forEach((path, id) => {
    const rand = dice(67287 + id * 4187);
    let step = 3 + 6 * rand();
    let bank = id % 2 === 0 ? -1 : 1;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const dx = path[i].x - a.x;
      const dz = path[i].z - a.z;
      const len = hypot(dx, dz);
      while (step < len) {
        if (rand() < 0.29) bank *= -1;
        const side = bank * (3.75 + rand() ** 2 * 2.38);
        const x = a.x + (step * dx + side * dz) / len;
        const z = a.z + (step * dz - side * dx) / len;
        const key = floor(x / size) * 2048 + floor(z / size);
        if (!verges.has(key)) verges.set(key, []);
        verges.get(key)!.push({ x, z, accent: id % 3 });
        step += 2.17 + rand() ** 2 * 7.4;
      }
      step -= len;
    }
  });
}

// Short stems have crossed faces. Closed caps point up, flower cups
// flare out, and the broadest heads have one notch to form lily pads.
function crown(
  b: Batch,
  x: number,
  y: number,
  z: number,
  h: number,
  angle: number,
  ink: number,
  kind: 'cup' | 'cap' | 'pad',
) {
  const pad = kind === 'pad';
  const cap = kind === 'cap';
  const at = pad ? 0.035 : y + h;
  const head: V = [x, at, z];
  const r = h * (pad ? 1 : cap ? 0.69 : 0.5);
  if (!pad) {
    const w = h * (cap ? 0.196 : 0.064);
    const stem = cap ? 0xffe0b1 : 0x478452;
    b.tri([x - w, y - 0.09, z], [x + w, y - 0.09, z], head, stem);
    b.tri([x, y - 0.09, z - w], [x, y - 0.09, z + w], head, stem);
    if (!cap) {
      const mid: V = [x, y + h * 0.38, z];
      const base: V = [x, y + h * 0.16, z];
      const u = r * cos(angle);
      const v = r * sin(angle);
      b.tri(base, mid, [x + u, y + h * 0.62, z + v], stem, undefined, 0xc9dc68);
      b.tri(base, mid, [x - u, y + h * 0.52, z - v], stem, undefined, 0x8dcc49);
    }
  }
  const n = pad ? 8 : cap ? 6 : 5;
  const point = (a: number): V => [
    x + r * cos(a),
    at + r * (pad ? 0.03 : cap ? -0.57 : 0.47 + sin(a + angle) * 0.46),
    z + r * sin(a),
  ];
  for (let k = 0; k < (pad ? n - 1 : n); k++) {
    const a = angle + (tau * k) / n;
    const next = a + (tau * (pad || cap ? 1 : 0.91)) / n;
    b.tri(point(a), point(next), head, ink, undefined, pad ? 0x258565 : cap ? 0xffc864 : 0xffefaa);
  }
}

// Fan-shaped leaves catch a stripe of light along the fold. Narrow reeds
// in the wetland, fleshy agaves in the sandstone and blue-grey juniper.
function fan(b: Batch, x: number, y: number, z: number, h: number, angle: number, day: number) {
  const dark = [0x488f4c, 0x267956, 0x30865a, 0x196f6c, 0x575aab, 0x26617a][day];
  const light = [0xc8d24e, 0x9cd747, 0xc6dc3a, 0x9be3a4, 0x69edf6, 0xc0e5ef][day];
  const foot: V = [x, y - 0.13, z];
  const r = h * [0.58, 1.13, 0.38, 0.96, 0.86, 0.75][day];
  const blades = [4, 7, 5, 6, 5, 5][day];
  for (let k = 0; k < blades; k++) {
    const a = angle + k * 2.4;
    const dx = r * cos(a);
    const dz = r * sin(a);
    const mid = y + h * ((day === 1 ? 0.5 : 0.26) + 0.09 * (k % 3));
    const rise = day === 1 ? 0.31 + 0.14 * (k % 3) : 0.5 + 0.24 * (k % 3);
    const tip: V = [x + dx, y + h * rise, z + dz];
    const left: V = [x + dx * 0.37 + dz * 0.17, mid, z + dz * 0.37 - dx * 0.17];
    const right: V = [x + dx * 0.37 - dz * 0.17, mid, z + dz * 0.37 + dx * 0.17];
    b.tri(left, right, foot, dark);
    b.tri(left, right, tip, dark, undefined, light);
    // Tiny buds attached to the same branch tips, never loose pickups.
    if ((day === 5 || day === 4) && k < 2) {
      const [u, v, w] = tip;
      const s = h * 0.134;
      const l: V = [u - s, v + s, w - s * 0.55];
      const m: V = [u + s, v + s, w - s * 0.55];
      const n: V = [u, v + s, w + s];
      const ink = day === 5 ? 0xef4e38 : 0x8cf9ff;
      b.tri(l, m, tip, ink);
      b.tri(m, n, tip, ink);
      b.tri(n, l, tip, ink);
      b.tri(l, m, n, day === 5 ? 0xffac74 : 0xf6faff);
    }
  }
  if (day === 0) {
    // Sea oats bend towards the east, away from the prevailing wind.
    const point = (f: number): V => [x + h * f * 0.32, y + h * f, z];
    b.tri([x - 0.04, y, z], [x + 0.04, y, z], point(1.39), 0xa49131);
    b.tri([x, y, z - 0.04], [x, y, z + 0.04], point(1.39), 0xa49131);
    for (let k = 0; k < 5; k++) {
      const f = 0.76 + k * 0.118;
      const a = angle + 2.4 * k;
      b.tri(
        point(f),
        point(f + 0.2),
        [x + h * (f * 0.32 + 0.13 * cos(a)), y + h * (f + 0.27), z + h * 0.13 * sin(a)],
        0xffbc3a,
        undefined,
        0xfff7ce,
      );
    }
  } else if (day === 2) {
    b.tri([x - 0.06, y, z], [x + 0.06, y, z], [x, y + h * 1.37, z], 0x848c31);
    b.tri([x, y, z - 0.06], [x, y, z + 0.06], [x, y + h * 1.37, z], 0x848c31);
    b.tube([x, y + h * 1.09, z], [x, y + h * 1.48, z], 0.068 * h, 0.04 * h, 0x9d4b28, 4, false);
  }
}

// Bunches share a root and lean into the prevailing wind. Keep the
// bases shaded so the grass shader can sway the brighter tips.
function tuft(b: Batch, x: number, y: number, z: number, h: number, angle: number, root: number, tip: number) {
  for (let k = -1; k <= 1; k++) {
    const a = angle + 2.4 * k;
    const dx = h * cos(a);
    const dz = h * sin(a);
    const u = x + dx * 0.12;
    const v = z + dz * 0.12;
    b.tri(
      [u + dz * 0.135, y - 0.14, v - dx * 0.135],
      [u - dz * 0.135, y - 0.14, v + dx * 0.135],
      [x + dx * 0.5 + 0.13 * h, y + h * (k ? 0.57 : 1), z + dz * 0.5],
      root,
      undefined,
      tip,
    );
  }
}

export function drawFieldPatch(
  blades: Batch,
  flowers: Batch,
  i: number,
  j: number,
  small: boolean,
  groundAt = islandHeight,
) {
  if (!verges.size) scatterVerges();
  const key = i * 2048 + j;
  const nearby = fieldProps(i, j);
  const seed = 5369251 + key * 103;
  function patch(x: number, z: number, id: number, accent = -1) {
    if (riverNear(x, z, 10.6)) return;
    if (Math.abs(z - beach.z) < 17 && Math.abs(x - beach.x) < 19) return;
    const day = zone(x, z);
    const rand = dice(seed + id * 39217);
    const track = accent >= 0;
    if (trailGap(x, z) < (track ? 3.2 : 5.1)) return;
    if (boat.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 14 ** 2)) return;
    if (nearby.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 8)) return;
    const c = meadow[day];
    const y = groundAt(x, z);
    const a = rand() * tau;
    const pool = day === 2 && y < 0.02 && y > -0.36;
    if (y < 0.12 && !pool) return;
    const spring = sin(x * 0.077 + z * 0.14) + cos(x * 0.109 - z * 0.065);
    const reach = (0.73 + rand() * 0.37) * (track ? 0.91 : 1 + spring * 0.134);
    const shade = blend(c[0], c[1], 0.46 + spring * 0.24 + rand() * 0.22);
    const root = [0x2d571e, 0x214628, 0x1e623d, 0x642921, 0x2a427b, 0x447593][day];
    const suit = track ? accent : floor(rand() * 3);
    const bloom = c[2 + suit];
    if (pool) {
      crown(flowers, x, y, z, reach, a, shade, 'pad');
      if (rand() < 0.54) crown(flowers, x, 0.03, z, reach * 0.34, a, c[2], 'cup');
      return;
    }
    const cluster = rand();
    const fungi = day === 1 && cluster < 0.52;
    if (track || cluster < 0.36) {
      crown(flowers, x, y, z, reach * 0.79, a, bloom, fungi ? 'cap' : 'cup');
    } else if (cluster < 0.82 || day === 3) {
      fan(flowers, x, y, z, reach, a, day);
    }
    const n = small ? 4 : 6;
    for (let k = 1; k <= n; k++) {
      const turn = a + 2.4 * k;
      const d = k * (track ? 0.21 : 0.45) + rand() * 0.26;
      const u = x + d * cos(turn);
      const v = z + d * sin(turn);
      if (track && trailGap(u, v) < 2.83) continue;
      const h = groundAt(u, v);
      if (h < 0.13 || riverNear(u, v, 10)) continue;
      const f = reach * (0.47 + rand() * 0.52) * (day === 5 ? 0.73 : 1);
      if (k === 2 && (track || cluster < 0.19)) {
        crown(
          flowers,
          u,
          h,
          v,
          reach * 0.54,
          turn,
          fungi ? 0xf89b37 : track && day === 0 ? c[4] : bloom,
          fungi ? 'cap' : 'cup',
        );
      } else tuft(blades, u, h, v, f, rand() * tau, root, shade);
    }
  }
  // Keep the roadside groups on both detail levels. Thin the grassland
  // by skipping whole clumps so that surviving plants stay in place.
  const line = verges.get(key) || [];
  const n = min(line.length, small ? 26 : 43);
  for (let k = 0; k < n; k++) {
    const idx = floor((k * line.length) / n);
    const q = line[idx];
    patch(q.x, q.z, 128 + idx, q.accent);
  }
  const rand = dice(seed);
  for (let k = 0; k < 121; k++) {
    const x = (i + ((k % 11) + rand()) / 11) * size;
    const z = (j + (floor(k / 11) + rand()) / 11) * size;
    if (!small || k % 2 === 0) patch(x, z, k);
  }
}
