import * as T from 'three';
import type { Save } from './game';
import { basic, box, sign, std } from './materials';
import { point } from './world';
import { electric, minibus } from './motor-pool';
import { bikeLimit } from './dispatch';

export const bays = Array.from({ length: bikeLimit }, (_, i) => point(-15.77 - i * 1.46, -3.43));

export function parkingSpace(s: Save, x: number, z: number, pad: number, camera: boolean) {
  if (!s.room || x < -24.34 + pad || Math.abs(z) > 5.27 - pad) return false;
  if (x > -14.69 - pad && Math.abs(z) > 1.37 - pad) return false;
  if (s.van && Math.abs(x + 19.4) < 2.28 + pad && Math.abs(z - 3.14) < 1 + pad) return false;
  return camera || !bays.some((b, i) => i < s.mopeds && Math.abs(b.x - x) < 0.39 + pad && Math.abs(b.z - z) < 0.86 + pad);
}
export function carport(parent: T.Group) {
  const g = new T.Group();
  parent.add(g);
  const grey = std('#aaa89e');
  const slate = std('#233642');
  const mint = std('#31877b');
  const cream = std('#f3eada');
  const lamp = basic('#fffbe8');
  const yellow = basic('#ffbd44');
  box(g, slate, -19.5, -0.09, 0, 10, 0.18, 11);
  box(g, grey, -19.5, 3.85, 0, 10, 0.12, 11.12);
  for (const side of [-1, 1]) {
    box(g, cream, -19.47, 1.9, 5.55 * side, 10, 3.8, 0.14);
    box(g, mint, -19.47, 0.56, 5.458 * side, 10, 1.12, 0.07);
    box(g, mint, -14.56, 1.9, 3.49 * side, 0.16, 3.8, 4.14);
    box(g, yellow, -14.46, 1.43, 1.45 * side, 0.066, 2.86, 0.073);
    box(g, lamp, -19.6, 3.701, side * 2.87, 7.88, 0.052, 0.157);
    box(g, cream, -19.4, 0.009, 3.14 + side * 1.38, 5.6, 0.016, 0.066);
  }
  box(g, mint, -14.55, 3.29, 0, 0.16, 1.04, 2.87);
  box(g, basic('#fff', sign('车 库\u3000P', '#073b3a', '#9bffcd', 384, 112)), -14.449, 3.23, 0, 0.035, 0.44, 1.53);
  box(g, grey, -24.55, 1.9, 0, 0.15, 3.8, 11);
  for (let k = 0; k < 18; k++) box(g, slate, -24.451, 0.11 + k * 0.179, 1.1, 0.071, 0.17, 6.74);
  box(g, basic('#fff', sign('五 星 街\u3000/\u3000夜 班', '#eeeddb', '#127568')), -24.395, 2.33, 0, 0.058, 0.649, 3.46);
  const light = new T.PointLight('#ffebc8', 33, 10, 1.36);
  light.position.set(-19.5, 3.41, 0);
  g.add(light);
  const bikes = bays.map((b, i) => {
    const bike = electric(i);
    g.add(bike);
    bike.position.set(b.x, 0, b.z);
    box(g, cream, b.x + 0.726, 0.01, b.z, 0.046, 0.017, 2.64);
    box(g, yellow, b.x, 0.01, b.z + 1.32, 0.47, 0.017, 0.046);
    box(g, mint, b.x, 1.21, -5.36, 0.37, 0.48, 0.16);
    box(g, lamp, b.x, 1.24, -5.26, 0.21, 0.06, 0.042);
    return bike;
  });
  const van = minibus();
  g.add(van);
  van.position.set(-19.4, 0, 3.14);
  return (s: Save) => {
    van.visible = s.van;
    bikes.forEach((b, i) => {
      b.visible = i < s.mopeds;
    });
  };
}
