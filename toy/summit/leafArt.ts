import type * as T from 'three';
import type { Builder } from './garden';
import { type twins } from './leaves';
import { Batch, group, place, tau, type V } from './paint';
import { ground, mix } from './island';
import { hereBit } from './flags';
import { track } from './supperArt';

type Pair = (typeof twins)[number];
const { cos, sin, PI, exp } = Math;
const ivory = 0xfff7c0;
const green = 0x4a8a36;

function seed(b: Batch, x: number, y: number, z: number, r: number) {
  b.oval(x, y, z, r * 0.114, r * 0.269, r * 0.106, 0xd9984b, 5, 3);
  b.tube([x, y, z], [x, y + r * 0.876, z], 0.031, 0.023, ivory, 4, false);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    const wing = (d: number): V => [x + cos(a + d) * r * 0.64, y + r * 1.17, z + sin(a + d) * r * 0.64];
    b.tri([x, y + r * 0.879, z], wing(-0.36), wing(0.36), ivory, undefined, 0xffffff);
  }
}

// Keep the centre under the feet. The curled rim rises when the far leaf
// is pressed. A seed plume shows where the next jump will carry a bird.
function cup(b: Batch, hue: number) {
  const n = 20;
  const rim = (i: number, edge: number): V => {
    const a = (i * tau) / n;
    const u = 1.6 + edge * (1.32 + 0.18 * (i % 2) + 0.41 * cos(a));
    const lift = edge * (0.32 + 0.13 * (i % 2) + 0.261 * cos(a) + 0.116 * cos(a * 3));
    return [u * sin(a), lift, u * cos(a)];
  };
  for (let j = 0; j < n; j++) {
    const a = rim(j, 0);
    const c = rim(j + 1, 0);
    const d = rim(j, 1);
    const e = rim(j + 1, 1);
    const under: V = [0, -0.69, 0];
    b.tri(a, c, d, j % 2 ? 0xadcf38 : hue, undefined, 0xe1db52);
    b.tri(c, e, d, j % 2 ? hue : 0xa8cc32, undefined, 0xffeb6d);
    b.tri(d, e, under, 0x479755);
    if (j % 2 === 0) b.tube(a, d, 0.053, 0.019, 0xffec83, 4, false);
  }
}
export function leafPair(pair: Pair, cover: T.Material, bloom: T.Material, small: boolean): Builder {
  return (anchor) => {
    const base = ground(pair.x, pair.z);
    const body = group(anchor);
    body.rotation.y = -pair.angle;
    const fork = new Batch(small);
    fork.oval(0, -0.13, 0, 1.19, 0.96, 1.31, 0x758a75, 8, 4, 0.14);
    const sides = pair.leaves.map((p, i) => {
      const k = i ? 1 : -1;
      const dy = ground(p.x, p.z) - base;
      const pad = group(body, 0, dy + 0.152, k * 4.85);
      pad.rotation.y = i ? 0 : PI;
      const disk = new Batch(small);
      disk.pole(0, -0.547, 0, 0.57, 1.8, 1.73, 0x34794f, 13);
      disk.pole(0, 0.017, 0, 0.057, 1.66, 1.53, 0xc7da44, 13);
      for (const d of [-1, 1]) track(disk, d * 0.44, 0.097, -0.36, 0.98, 0x43763c, 0.16 * d);
      // The same pale ring and faceted pebble as the stone on the path.
      disk.pole(0, 0.05, 0.86, 0.023, 0.55, 0.55, ivory, 10);
      disk.pole(0, 0.075, 0.86, 0.038, 0.445, 0.39, 0x485d70, 7);
      disk.oval(-0.077, 0.106, 0.88, 0.284, 0.039, 0.21, 0x8396a2, 5, 3);
      disk.mesh(cover, pad);
      const blade = new Batch(small);
      cup(blade, i ? 0x68b64e : 0x84c355);
      const leaf = blade.mesh(cover, pad);
      fork.tube([0, 0.64, 0], [0, dy + 0.076, k * 3.51], 0.317, 0.211, green, 7);
      for (const d of [-1, 1]) fork.oval(d * 0.603, 0.451, k * 0.92, 0.95, 0.162, 0.467, 0xa4ca4a, 7, 4, 0, d * 0.456);
      const lever = group(body, 0, 0.664, 0);
      const sprig = new Batch(small);
      sprig.tube([0, 0, 0], [0, 2.97, k * 0.7], 0.18, 0.086, green, 7);
      sprig.oval(0, 2.91, k * 0.69, 0.581, 0.616, 0.58, 0xffb82d, 8, 4);
      for (let m = 0; m < 18; m++) {
        const v = 1 - (2 * m + 1) / 18;
        const f = Math.sqrt(1 - v * v);
        const crown = (r: number): V => [r * cos(m * 2.4) * f, 2.93 + r * v, k * 0.69 + r * sin(m * 2.4) * f];
        sprig.tube(crown(0.53), crown(1.17), 0.048, 0.032, ivory, 4, false);
        sprig.oval(...crown(1.21), 0.394, 0.373, 0.37, 0xfff9dd, 6, 3);
      }
      sprig.mesh(cover, lever);
      const tufts = new Batch(true);
      for (let j = 0; j < 7; j++) seed(tufts, 1.26 * sin(j * 2.4), j * 0.633, 1.41 * cos(j * 2.4), 0.517 + (j % 3) * 0.114);
      const plume = tufts.mesh(bloom, pad);
      let power = 0;
      return (mask: number, time: number, dt: number, less: boolean) => {
        const ready = hereBit(mask, p.other);
        const down = hereBit(mask, p.id);
        power = mix(power, Number(ready), less ? 1 : 1 - exp(-dt * 9));
        leaf.scale.y = 0.71 + 1.49 * power;
        pad.position.y = dy + 0.158 - (down ? 0.087 : 0);
        lever.rotation.x = k * (-0.52 - 0.34 * power + (less ? 0 : 0.054 * sin(time * 1.38 + k)));
        lever.scale.y = 1 + 0.31 * power;
        plume.visible = power > 0.03;
        if (plume.visible) {
          const age = less ? 0.5 : (time * 0.96) % 1;
          const reach = sin(age * PI);
          place(plume, 0, 0.86 + age * 4.1, 0);
          plume.scale.setScalar(power * reach);
          plume.rotation.y = less ? 0 : time * 2.1;
        }
      };
    });
    fork.mesh(cover, body);
    return (s, w, cam, time, dt, less) => {
      for (const update of sides) update(w.pressedLeaves ?? 0, time, dt, less);
    };
  };
}
