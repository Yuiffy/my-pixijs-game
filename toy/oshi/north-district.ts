import * as T from 'three';
import type { mall } from './mall';
import { basic, sign } from './materials';
import type { Kit } from './north-finish';
import { artsCentre, museum } from './arts-centre';
import { avenueLamps, northernStairs, bridgeCentre, signY } from './north-plan';
import { northStreets } from './north-streets';
import { diwang } from './diwang';

const pi = Math.PI;

export function northDistrict(k: Kit, ...args: Parameters<typeof mall>) {
  const [cube, quad, pool, put] = args;
  const { gold, blue, white, steel, slate, stone, flats, glass, black } = k;
  artsCentre(k, ...args);
  museum(k, ...args);
  diwang(k, ...args);

  northStreets(k, ...args);
  for (const f of [-1, 1]) {
    // The garage is entirely behind the eastern edge of the junction.
    const q = f * 76.5;
    const a = (-f * pi) / 2;
    cube(steel, q, 10, -147, 45, 10, 20);
    cube(slate, q, 2.5, -145.94, 45, 5, 17.88);
    cube(slate, q, 2.5, -155.95, 45, 5, 2.1);
    quad(flats, q, 9.58, -157.03, 45, 10.8, pi, 2, 0.98);
    quad(glass, q, 2.27, -157.05, 45, 4.54, pi, 3, 0.71);
    quad(flats, 53.97 * f, 9.93, -147, 20, 9.6, a, 0.89, 0.82);
    cube(gold, q, 4.56, -157.13, 45, 0.086, 0.18);
    cube(black, q, 4.88, -157.05, 45, 0.49, 0.86);
    for (let i = -5; i <= 5; i++) cube(steel, q + i * 4.04, 2.24, -157.11, 0.17, 4.48, 0.25);
    for (const z of [-161, -170, -217, -239]) pool(f * 60, 0.04, z, 15, 11, '#eab283');
  }
  const garage = basic('#fff', sign('P　地下车库', '#ecf5ff', '#135090'));
  cube(black, 64, 2.5, -151, 1, 5, 10);
  cube(black, -54.1, 2.5, -151, 0.2, 5, 10);
  cube(stone, 54, 2.5, -153.98, 0.7, 5, 3.74);
  cube(stone, 54, 2.5, -149, 0.7, 5, 1.7);
  cube(steel, 54, 4.49, -151, 1.36, 1.1, 5.42);
  quad(garage, 53.28, 4.46, -151, 4.1, 0.87, -pi / 2);
  for (const v of [54, 58, 62]) {
    cube(blue, v, 3.86, -151, 0.18, 0.13, 1.6);
    cube(gold, v, 0.82, -152.18, 0.28, 1.65, 0.25);
    cube(gold, v, 0.82, -149.82, 0.28, 1.65, 0.25);
  }
  pool(52, 0.03, -151, 9, 6, '#72d2ec');

  // Street lamps, crossing poles and direction signs on both pavements.
  const road = basic('#fff', sign('广 场 路', '#fff', '#156b86', 512, 128));
  for (const x of avenueLamps) {
    for (const z of [-220, -238]) {
      const f = z === -220 ? -1 : 1;
      cube(steel, x, 3, z, 0.23, 6, 0.23);
      cube(steel, x, 5.78, z + 0.99 * f, 0.16, 0.185, 2.26);
      cube(white, x, 5.62, z + 1.82 * f, 0.42, 0.14, 1.17);
      cube(gold, x, 0.89, z, 0.32, 0.38, 0.32);
      pool(x, 0.04, z + 1.32 * f, 10, 10, '#ffce8a');
      if (Math.abs(x) === 32) {
        for (const s of [-1, 1]) quad(road, x, 3.37, z + 0.17 * s, 3.81, 0.93, s === 1 ? 0 : pi);
      }
    }
  }
  // Place the bridge name on the overpass itself. Keep the views up
  // both lower stairs clear instead of hanging a storey sign in midair.
  const crossing = basic('#fff', sign('广场路天桥', '#fbf8de', '#285d66', 512, 96));
  for (const s of [-1, 1]) {
    cube(steel, -12 + s * 2.56, 4.02, -228, 0.16, 1.08, 6.36);
    quad(crossing, -12 + s * 2.65, 4.02, -228, 6.29, 1.01, (s * pi) / 2);
  }
  // Pedestrian overpass. Underside bearings, light bars, stainless rails.
  const bx = bridgeCentre;
  for (const z of [-219, -238.5]) {
    cube(stone, bx, 1.99, z, 1.5, 4.06, 1.6);
    cube(k.sand, bx, 3.69, z, 4.46, 0.78, 1.66);
    cube(gold, bx, 3.55, z, 4.52, 0.099, 1.72);
  }
  for (const f of [-1, 1]) {
    cube(blue, bx + f * 2.51, 4.35, -231, 0.064, 0.097, 32);
    cube(steel, bx + f * 1.79, 3.99, -231, 0.24, 0.31, 32);
  }
  for (const { x, z, dx, dz, width } of northernStairs) {
    for (const side of [-1, 1]) {
      const u = x + dz * side * (width / 2 - 0.09);
      const v = z - dx * side * (width / 2 - 0.09);
      for (let j = 0; j <= 10; j++) {
        const t = j * 1.2;
        cube(steel, u + t * dx, 0.375 * t + 0.58, v + t * dz, 0.084, 1.08, 0.084);
      }
      for (const h of [0.54, 1.08]) {
        const g = new T.BoxGeometry(0.108, 0.09, Math.hypot(12, 4.5));
        put(
          g.lookAt(new T.Vector3(12 * dx, 4.5, 12 * dz)).translate(u + dx * 6, 2.25 + h, v + dz * 6),
          h > 1 ? gold : steel,
        );
      }
    }
  }
  const direction = basic('#fff', sign('↑　步步高　二楼', '#feffeb', '#175968', 512, 108));
  const square = basic('#fff', sign('↑　人民广场', '#feffeb', '#175968', 512, 108));
  cube(steel, bx, signY, -246.42, 4.94, 1.07, 0.36);
  for (const u of [-2.2, 2.2]) cube(steel, bx + u, 9.43, -246.46, 0.09, 1.39, 0.08);
  quad(direction, bx, signY, -246.2, 4.51, 0.89, 0);
  quad(square, bx, signY, -246.64, 4.51, 0.89, pi);
}
