import * as T from 'three';
import { bridgeHeight, gardenBridges, type Crossing } from './garden-plan';
import type { GardenKit } from './garden-kit';

const pi = Math.PI;
type Vec = [number, number, number];
export function gardenBridges3D(k: GardenKit) {
  const {
    put,
    cube,
    rod,
    rail,
    pale,
    ash,
    stone,
    red,
    wall,
    dark,
    gold,
    wood,
    teal,
    rim,
    glow,
    brick,
    pool,
    lamp,
    board,
    pole,
    canopy,
  } = k;
  function bridge(b: Crossing, index: number) {
    const { x, z, span, width, across } = b;
    const yaw = across ? 0 : -pi / 2;
    const n = span / 2;
    const h = (u: number) => bridgeHeight(b, u);
    const at = (u: number, v: number, d: number): Vec => (across ? [x + u, v, z + d] : [x - d, v, z + u]);
    const granite = index === 1 ? pale : stone;
    // One continuous curved deck for the tread centres and all the
    // carved fascias. Narrow anti-slip strips run right across the span.
    const strip = (m: T.Material, d: number, w: number, top: number, depth: number) => {
      const deck = new T.BoxGeometry(span, depth, w, span * 2, 1, 1);
      const p = deck.getAttribute('position');
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + h(p.getX(i)));
      deck.computeVertexNormals();
      put(deck.rotateY(yaw).translate(...at(0, top - depth / 2, d)), m);
    };
    strip(granite, 0, width, 0.018, 0.255);
    strip(ash, 0, width + 0.12, -0.237, 0.15);
    const count = index === 1 ? 5 : index === 0 ? 3 : 1;
    // Five voussoir arches on the eastern bridge, a single open bay at
    // the narrow crossing. The centre opening is visibly wider.
    const joints = count === 5 ? [-17, -12, -5, 5, 12, 17] : count === 3 ? [-12, -6, 6, 12] : [-n, n];
    for (let i = 0; i < joints.length - 1; i++) {
      const start = joints[i];
      const end = joints[i + 1];
      const opening = end - start;
      const clear = h((start + end) / 2) - 0.42;
      const soffit = (u: number) => Math.min(
          h(u) - 0.4,
          Math.max(-0.27, Math.sqrt(Math.max(0, 1 - ((2 * (u - start)) / opening - 1) ** 2)) * (clear + 0.4) - 0.4),
        );
      // Curved masonry shell with no filled-in rectangle below the arch.
      const arch = new T.Shape();
      arch.moveTo(start, h(start) - 0.23);
      for (let j = 1; j <= 20; j++) {
        const u = start + (opening * j) / 20;
        arch.lineTo(u, h(u) - 0.23);
      }
      for (let j = 20; j >= 0; j--) {
        const u = start + (opening * j) / 20;
        arch.lineTo(u, soffit(u));
      }
      arch.closePath();
      const shell = new T.ExtrudeGeometry(arch, { depth: width - 0.14, bevelEnabled: false });
      put(
        shell
          .translate(0, 0, -width / 2 + 0.07)
          .rotateY(yaw)
          .translate(x, 0, z),
        stone,
      );
      for (const side of [-1, 1]) for (let j = 0; j < 14; j++) {
          const u = start + (j * opening) / 14;
          const v = start + ((j + 1) * opening) / 14;
          const d = side * (width / 2 - 0.042);
          rod(j % 2 === 0 ? ash : granite, at(u, soffit(u), d), at(v, soffit(v), d), 0.115);
          if (i * 2 === joints.length - 2) rod(rim, at(u, soffit(u) - 0.076, d), at(v, soffit(v) - 0.076, d), 0.021);
        }
      if (i > 0) {
        const y = Math.max(0.2, h(start) - 0.18);
        cube(ash, ...at(start, y / 2 - 0.1, 0), 0.59, y + 0.2, width + 0.01, yaw);
        cube(stone, ...at(start, 0.08, 0), 0.98, 0.22, width + 0.53, yaw);
      }
    }
    for (let j = 1; j < span * 2; j++) {
      const u = j / 2 - n;
      cube(j % 4 === 0 ? ash : brick, ...at(u, h(u) + 0.014, 0), j % 4 === 0 ? 0.07 : 0.024, 0.011, width - 0.52, yaw);
    }
    for (const sign of [-1, 1]) {
      const d = (width / 2 - 0.133) * sign;
      strip(granite, d, 0.31, 0.18, 0.21);
      const panels = span / 2;
      for (let i = 0; i <= panels; i++) {
        const u = i * 2 - n;
        const post = at(u, h(u), d);
        const cap = index === 2 ? rail : granite;
        cube(cap, post[0], post[1] + 0.6, post[2], 0.222, 1.13, 0.22, yaw);
        cube(cap, post[0], post[1] + 1.12, post[2], 0.28, 0.105, 0.28, yaw);
        pole(granite, post[0], post[1] + 1.16, post[2], 0.161, 0.13, 0.064);
        if (i === 0 || i === panels) {
          pole(gold, post[0], post[1] + 1.29, post[2], 0.11, 0.094, 0.16);
          pole(glow, post[0], post[1] + 1.4, post[2], 0.26, 0.13, 0.17);
          pole(dark, post[0], post[1] + 1.66, post[2], 0.15, 0.28, 0.048);
        }
        if (i === panels) continue;
        for (const height of [0.32, 0.89, 0.975]) {
          rod(
            height > 0.96 ? cap : granite,
            at(u, h(u) + height, d),
            at(u + 2, h(u + 2) + height, d),
            height > 0.96 ? 0.086 : 0.062,
          );
        }
        for (const f of [-1, 1]) {
          const l = u + 1 + f * 0.61;
          rod(cap, at(l, h(l) + 0.29, d), at(l, h(l) + 0.9, d), 0.061);
          rod(cap, at(u + 1, h(u + 1) + 0.31, d), at(u + 1 + 0.43 * f, h(u + 1.0 + 0.43 * f) + 0.59, d), 0.055);
          rod(cap, at(u + 1, h(u + 1) + 0.89, d), at(u + 1 + 0.43 * f, h(u + 1.0 + 0.43 * f) + 0.59, d), 0.055);
        }
      }
    }
    if (!b.roof) return;
    for (let i = -2; i <= 2; i++) {
      const u = i * 4;
      for (const sign of [-1, 1]) {
        const zz = z + sign * 2.15;
        const top = 5.67 + (Math.abs(i) < 2 ? 0.16 : 0);
        pole(stone, x + u, h(u), zz, 0.26, 0.24, 0.21);
        pole(red, x + u, h(u) + 0.26, zz, top - h(u) - 0.29, 0.168);
        for (const y of [h(u) + 0.3, top - 0.48, top - 0.34]) pole(gold, x + u, y, zz, 0.07, 0.187);
        for (const side of [-1, 1]) rod(wood, [x + u, top - 0.77, zz], [x + u + side * 0.81, top - 0.14, zz], 0.09, 0.142);
      }
      cube(wood, x + u, 5.42, z, 0.22, 0.29, 5.62);
      cube(teal, x + u, 5.59, z, 0.32, 0.24, 5.95);
    }
    for (const sign of [-1, 1]) {
      const u = x + 6.61 * sign;
      canopy(u, 5.94, z, 6.24, 6.05, 1.34);
      canopy(x + sign * 9.07, 5.82, z, 5.91, 1.95, 1.22, brick, pi / 2);
      for (const side of [-1, 1]) lamp(x + 6.05 * side, 4.68, z + sign * 2.14, 0.89);
      cube(wood, x, 5.23, z + sign * 2.21, 16, 0.3, 0.19);
      cube(gold, x, 5.11, z + sign * 2.33, 16.03, 0.039, 0.048);
      for (const t of [-1, 1]) {
        cube(wall, x + t * 5.12, 5.05, z + sign * 2.24, 0.54, 0.12, 0.13);
        cube(rim, x + t * 5.12, 5.1, z + sign * 2.35, 2.54, 0.042, 0.08);
      }
      board('柳 湖', x + sign * 8.34, 4.94, z, 2.28, 0.62, (sign * pi) / 2, '#173735');
    }
    // The eaves step up at the central bay, with a closed timber soffit.
    cube(teal, x, 5.69, z, 16.35, 0.43, 4.58);
    cube(wood, x, 5.43, z, 16.63, 0.15, 4.43);
    for (let i = -7; i <= 7; i++) cube(wood, x + i * 1.083, 5.32, z, 0.087, 0.16, 4.49);
    canopy(x, 6.32, z, 9.38, 7.03, 1.92, teal);
    for (let i = -1; i <= 1; i++) {
      cube(rim, x + i * 5.4, 5.19, z, 0.96, 0.05, 0.94);
      pool(x + i * 5.4, h(i * 5.4) + 0.057, z, 4, 4, '#ffb44f');
    }
  }
  gardenBridges.forEach(bridge);
}
