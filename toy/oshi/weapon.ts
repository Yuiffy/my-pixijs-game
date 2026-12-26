import { signatureModel } from './signature-gear';
import { paired, signature } from './loadout';
import * as T from 'three';
import { basic, box, std } from './materials';
import { arts } from './arts';

const steel = std('#b4c3d3');
const gold = basic('#ffb650');
const carbon = std('#252c37');
const red = std('#c12d1f');
export const grip = std('#312b32');
const cache = new Map<number, T.Group>();
// Coordinates follow the character's hand. +Z is the piercing direction.
function form(g: T.Group, mat: T.Material, width: number, points: number[][]) {
  const shape = new T.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(-z, y) : shape.moveTo(-z, y)));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: width,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(Math.PI / 2);
  g.add(new T.Mesh(geo, mat));
}
export function weapon(n: number) {
  const last = cache.get(n);
  if (last) return last.clone();
  if (signature(n)) {
    const special = signatureModel(n);
    cache.set(n, special);
    return special.clone();
  }
  const g = new T.Group();
  const light = basic(arts[n].color);
  const l = [1.13, 1.12, 0.87, 1.6, 1.32, 0.78][n];
  // The grip sits between the palm and the curled inner fingers.
  box(g, grip, 0, 0, 0.018, 0.041, 0.041, 0.4);
  box(g, gold, 0, 0, -0.167, 0.067, 0.067, 0.049);
  for (let i = 0; i < 5; i++) box(g, carbon, 0, 0, -0.105 + i * 0.061, 0.045, 0.045, 0.027).rotation.z = 0.27;
  if (n === 4 || n === 1) {
    box(g, carbon, 0, 0, (l + 0.19) / 2, 0.069, 0.082, l - 0.19);
    box(g, n === 1 ? red : gold, 0, 0, l * 0.67, 0.078, 0.088, 0.25);
    box(g, steel, 0, 0, l * 0.87, 0.09, 0.102, 0.22);
    if (n === 1) {
      form(g, red, 0.113, [
        [0.9, -0.14],
        [1.25, -0.27],
        [1.18, -0.06],
        [1.24, 0.22],
        [0.86, 0.26],
        [1, 0.054],
      ]);
      form(g, light, 0.12, [
        [0.85, 0.258],
        [1.246, 0.218],
        [1.25, 0.29],
        [0.82, 0.36],
      ]);
      box(g, steel, 0, 0, 1.09, 0.132, 0.128, 0.108);
    } else {
      box(g, carbon, 0, 0, l - 0.06, 0.235, 0.62, 0.34);
      for (const s of [-1, 1]) {
        box(g, steel, 0, 0.32 * s, l - 0.06, 0.251, 0.14, 0.368);
        box(g, light, 0, 0.212 * s, l - 0.06, 0.243, 0.04, 0.35);
        box(g, red, 0.121 * s, 0, l - 0.06, 0.02, 0.23, 0.14).rotation.x = 0.43;
      }
    }
  } else if (n === 2) {
    for (let i = 0; i < 3; i++) {
      const r = 0.082 - 0.014 * i;
      box(g, i === 1 ? carbon : steel, 0, 0, 0.315 + i * 0.243, r, r, 0.26);
      box(g, light, 0, 0, 0.418 + i * 0.243, r + 0.007, r + 0.007, 0.039);
    }
    box(g, steel, 0, 0, 0.94, 0.083, 0.085, 0.067);
  } else {
    const h = n === 3 ? 0.049 : 0.075;
    const b = n === 3 ? -0.09 : 0;
    box(g, gold, 0, 0, 0.207, 0.105, n === 5 ? 0.178 : 0.254, 0.046);
    form(g, steel, 0.044, [
      [0.22, -h],
      [l * 0.81, b - h],
      [l, b - h * 0.74],
      [l * 0.84, b + h],
      [0.22, h],
    ]);
    form(g, light, 0.048, [
      [0.24, h * 0.77],
      [l * 0.838, b + h * 0.77],
      [l, b - h * 0.74],
      [l * 0.85, b + h + 0.015],
      [0.24, h + 0.015],
    ]);
    for (const s of [-1, 1]) {
      box(g, carbon, s * 0.032, -0.026, 0.28, 0.012, 0.046, 0.108);
      box(g, gold, s * 0.032, 0.026, 0.3, 0.012, 0.02, 0.085);
    }
  }
  cache.set(n, g);
  return g.clone();
}

// A small, centred exhibit for a street case. Use clones of the hand models
// so that their geometry stays shared and the folded parasol stays closed.
export function displayWeapon(n: number) {
  const group = new T.Group();
  const blade = weapon(n);
  const box3 = new T.Box3().setFromObject(blade);
  const length = Math.max(0.5, box3.max.z - box3.min.z);
  blade.position.copy(box3.getCenter(new T.Vector3())).negate();
  group.add(blade);
  if (paired(n)) {
    const second = blade.clone();
    blade.position.y -= 0.137 * length;
    second.position.y += 0.137 * length;
    second.position.z -= 0.13 * length;
    group.add(second);
  }
  group.scale.setScalar(0.98 / length);
  return group;
}
