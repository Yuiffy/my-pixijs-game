import * as T from 'three';
import { random } from './world';
import { paint, std, texture } from './materials';
import type { mall } from './mall';
import { segment } from './street';

export const flowering = (x: number, z: number) => (x > 114 && z < -156) || (x >= 218 && z > -85 && z < 45);
const pi = Math.PI;
// Five petals with a dark standard, a slim central vein and a paired leaf.
// Draw small sprays once and distribute them on split, irregular branches.
function flowerSpray() {
  const rng = random(14615);
  const art = paint(512, 512, (c) => {
    for (let j = 0; j < 8; j++) {
      const dir = 2.394 * j;
      const u = 256 + Math.cos(dir) * (87 + rng() * 62);
      const v = 261 + Math.sin(dir) * (92 + rng() * 64);
      c.strokeStyle = '#7b6243';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(257, 299);
      c.quadraticCurveTo(251, v, u, v);
      c.stroke();
      for (let i = 0; i < 16; i++) {
        c.save();
        c.translate(u + (rng() - 0.5) * 112, v + (rng() - 0.5) * 111);
        c.rotate(rng() * 2 * pi);
        const r = 0.56 + rng() * 0.75;
        c.scale(r, r * (0.6 + rng() * 0.4));
        if (i < 8) {
          for (const d of [-1, 1]) {
            c.beginPath();
            c.fillStyle = i % 2 ? '#547544' : '#365b3c';
            c.ellipse(6 * d, 0, 9, 18, 0.44 * d, 0, 2 * pi);
            c.fill();
          }
        } else {
          const fill = ['#ffdae4', '#f497bc', '#f8b6d6', '#ed7fa8'][Math.floor(rng() * 4)];
          for (let k = 0; k < 5; k++) {
            c.rotate((2 * pi) / 5);
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(-19, -22, -1, -31, 6, -23);
            c.bezierCurveTo(12, -14, 3, -8, 0, 0);
            c.fillStyle = k ? fill : '#c45186';
            c.fill();
            c.strokeStyle = '#eff1d7';
            c.lineWidth = 0.8;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -11);
            c.stroke();
          }
        }
        c.restore();
      }
    }
  });
  return new T.MeshLambertMaterial({ map: art, emissive: '#48202d', alphaTest: 0.39, side: T.DoubleSide });
}

export function bauhinia(put: Parameters<typeof mall>[3]) {
  const rng = random(450200);
  const bark = std('#70513f');
  const flowers = flowerSpray();
  const leaf = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    color: '#799a67',
    alphaTest: 0.41,
    side: T.DoubleSide,
  });
  const scatter = (m: T.Material, x: number, y: number, z: number, span: number, yaw: number) => {
    const g = new T.PlaneGeometry(span, span);
    g.rotateZ(rng() * pi)
      .rotateX((rng() - 0.5) * 2.44)
      .rotateY(yaw)
      .translate(x, y, z);
    put(g, m);
  };
  return (x: number, z: number, scale = 1, blossom = 0.74) => {
    const h = (3.26 + rng() * 0.61) * scale;
    const side = (rng() - 0.5) * 0.45;
    put(segment(x, 0, z, x + side, h * 0.62, z + 0.075, 0.226 * scale, 0.164 * scale), bark);
    put(segment(x + side, h * 0.62, z + 0.075, x, h, z, 0.172 * scale, 0.11 * scale), bark);
    for (let j = 0; j < 10; j++) {
      const dir = j * 2.42 + rng() * 0.6;
      const k = scale * (1.39 + rng() * 1.11);
      const u = x + Math.sin(dir) * k;
      const v = h + (0.22 + rng() * 1.68) * scale;
      const w = z + Math.cos(dir) * k;
      const y0 = h * (0.72 + 0.28 * rng());
      put(
        segment(x + side * 0.5, y0, z, (u + x) / 2, v - 0.73 * scale, (w + z) / 2, 0.098 * scale, 0.07 * scale),
        bark,
      );
      put(segment((u + x) / 2, v - 0.73 * scale, (w + z) / 2, u, v, w, 0.071 * scale, 0.039 * scale), bark);
      scatter(leaf, u, v, w, 2.13 * scale, dir);
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4 + rng() * 0.36;
        const b = scale * (0.27 + rng() * 0.78);
        const xx = u + Math.sin(a) * b;
        const yy = v + (0.21 + rng() * 0.83) * scale;
        const zz = w + Math.cos(a) * b;
        if (scale <= 1.15) put(segment(u, v, w, xx, yy, zz, 0.027, 0.009), bark);
        for (let n = 0; n < 2; n++) scatter(rng() < blossom ? flowers : leaf, xx, yy, zz, (1.29 + rng() * 0.83) * scale, a + n * pi * 0.5);
      }
    }
  };
}
