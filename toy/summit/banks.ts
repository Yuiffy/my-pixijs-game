import { channel, riverAt, shoreExit, spouts } from './brook';
import { trailGap } from './atlas';
import { dice } from './island';
import { type Batch, type V, blend, tau } from './paint';

const { sin, cos, floor } = Math;

// Root plants in the visible triangles, with a discontinuous bank of cobbles.
// Keep the pedestrian crossings and the complete skimming corridor clear.
export function riverBanks(
  b: Batch,
  i: number,
  j: number,
  size: number,
  near: boolean,
  groundAt: (x: number, z: number) => number,
) {
  if (i < -1 || i > 8 || j * size < -46860 || j * size > -45340) return;
  const source = channel[0];
  if (near && floor(source.x / size) === i && floor(source.z / size) === j) {
    const rand = dice(71619);
    for (let a = -7; a <= 7; a++) {
      if (Math.abs(a) < 2) continue;
      const side = a + rand() * 0.67 - 0.35;
      const { x, z } = riverAt(0.052 * side ** 2, side);
      const r = 0.45 + 0.57 * rand();
      b.oval(x, groundAt(x, z), z, r, r * 0.48, r * 0.91, blend(0x655c90, 0x9ab6d9, rand()), 6, 3);
    }
  }
  for (let n = 1; n < channel.length; n++) {
    const reach = channel[n];
    if (reach.s > shoreExit + 29) break;
    if (
      Math.abs(reach.x - (i + 0.5) * size) > size * 0.5 + 17 ||
      Math.abs(reach.z - (j + 0.5) * size) > size * 0.5 + 17
    ) continue;
    const high = reach.s < 635;
    const shore = reach.s > 1715;
    for (const k of [-1, 1]) {
      const rand = dice(57129 + n * 7183 + 1559 * k);
      const cluster = sin(reach.s * 0.213 + k) + 0.73 * cos(reach.s * 0.437 - k);
      const span = 0.57 + rand() * 1.16 + Math.max(0, cluster) * 0.56;
      const side = (reach.width + span * (0.54 + 0.6 * rand()) - 0.61) * k;
      const { x, z } = riverAt(reach.s, side);
      if (floor(x / size) !== i || floor(z / size) !== j || trailGap(x, z) < 3.56) continue;
      if (spouts.some((p) => Math.hypot(x - p.x, z - p.z) < p.size * 3.71)) continue;
      const y = groundAt(x, z);
      const warm = shore ? 0xc4895c : high ? 0x60588b : 0x516e71;
      const cool = shore ? 0xffdc95 : high ? 0x9ab6d9 : 0xb7b699;
      if (cluster > -0.57 && (near || span > 1.54)) {
        b.oval(x, y - 0.12, z, span, span * (0.46 + 0.15 * rand()), span * 0.93, blend(warm, cool, rand()), 6, 3, 0.21);
      }
      if (!near) continue;
      for (let a = 0; a < 3; a++) {
        const u = x + 3.51 * (rand() - 0.5);
        const v = z + 3.51 * (rand() - 0.5);
        const r = 0.14 + 0.44 * rand();
        b.oval(u, groundAt(u, v) + 0.026, v, r, r * 0.56, r * 0.93, blend(warm, cool, rand()), 5, 3, 0.18);
      }
      const tuft = riverAt(reach.s, k * (reach.width + 1.32 + rand() * 2.25));
      const h = groundAt(tuft.x, tuft.z) - 0.12;
      const tall = 0.48 + rand() * 1.47;
      const color = high ? 0x62bebe : shore ? 0x9db570 : 0x76aa42;
      const tip = high ? 0xc1ecff : 0xe2e477;
      for (let a = 0; a < 9; a++) {
        const theta = a * 2.4;
        const dx = cos(theta);
        const dz = sin(theta);
        const f = tall * (0.56 + 0.66 * rand());
        const ox = tuft.x + dx * 0.48;
        const oz = tuft.z + dz * 0.48;
        const leaf: V = [ox + dx * 0.6 * f, h + f, oz + dz * 0.6 * f];
        b.tri([ox - dz * 0.21, h, oz + dx * 0.21], [ox + dz * 0.21, h, oz - dx * 0.21], leaf, color, undefined, tip);
      }
      if (rand() < 0.38) {
        const x0 = tuft.x;
        const z0 = tuft.z;
        if (high) {
          const f = 0.35 + 0.3 * rand();
          b.tube([x0, h, z0], [x0 + f, h + tall * 1.91, z0 - f], f, 0, 0x7b98ec, 5);
        } else if (!shore) {
          for (let l = 0; l < 3; l++) {
            const a = (l * tau) / 3;
            const u = x0 + cos(a) * 0.44;
            const v = z0 + sin(a) * 0.44;
            const top = h + 1.64 + rand() * 1.48;
            b.tube([x0, h, z0], [u, top, v], 0.061, 0.039, 0x538757, 4);
            b.oval(u, top, v, 0.132, 0.45, 0.132, 0x944725, 5, 3);
          }
        }
      }
    }
  }
}
