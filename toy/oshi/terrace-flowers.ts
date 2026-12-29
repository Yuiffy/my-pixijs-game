import * as T from 'three';
import { paint } from './materials';
import { random } from './world';
import { compact } from './mobile-profile';
import type { mall } from './mall';

// Two bougainvillea sprays and a trailing vine. Each grows upwards from the
// bottom centre, so the same atlas can face down from an arbour or out over
// a balustrade. Alpha cutouts share one opaque batch and cast no shadow map.
function foliageMaterial() {
  const seed = random(8354);
  const map = paint(1152, 384, (c, w, h) => {
    const pi = Math.PI;
    function leaf(x: number, y: number, a: number, l: number, b: number, col: string) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(l * 0.3, -b, l * 0.83, -b, l, -1);
      c.quadraticCurveTo(l * 0.63, b * 1.56, 0, 0);
      c.fill();
      c.strokeStyle = '#faffe433';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(l * 0.85, 0);
      c.stroke();
      c.restore();
    }
    for (let i = 0; i < 3; i++) {
      c.save();
      c.beginPath();
      c.rect(i * h + 1, 0, h - 2, h);
      c.clip();
      c.translate(i * h + h / 2, h - 1);
      const blossoms = [];
      for (let j = 0; j < 19; j++) {
        const a = (seed() - 0.5) * 2.7 - pi / 2;
        const radius = (0.46 + seed() * 0.54) * (j < 6 ? 0.67 : 1);
        const x = Math.cos(a) * 168 * radius;
        const y = Math.sin(a) * 281 * radius - 34;
        const mid = x * 0.38 + 50 * seed() - 25;
        c.strokeStyle = '#61472b';
        c.lineWidth = seed() * 3 + 1;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(mid, y * 0.81, x, y);
        c.stroke();
        for (let f = 1; f <= 18; f++) {
          const t = f / 18;
          const d = 2 * (1 - t) * t;
          const u = d * mid + t * t * x;
          const v = (d * 0.81 + t * t) * y;
          const l = 20 + seed() * 29 - t * 6;
          const angle = a + (f % 2 ? -1 : 1) * (seed() * 1.2 + 0.63);
          const palette = ['#143735', '#164939', '#206140', '#488147', '#789450', '#acc969'];
          leaf(u, v, angle, l, l * 0.46, palette[Math.floor(1.9 * t + seed() * 3.8)]);
        }
        if (i !== 2 && j > 7) blossoms.push([x, y]);
      }
      const pink = i === 0 ? ['#962346', '#d73469', '#ff668b', '#ff9ea8'] : ['#802559', '#c93280', '#f068a4', '#ffc5d9'];
      for (const [x, y] of blossoms) {
        for (let k = 0; k < 7; k++) {
          const a = 2 * pi * seed();
          const u = x + Math.cos(a) * seed() * 38;
          const v = y + Math.sin(a) * seed() * 31;
          const l = seed() * 10 + 8;
          for (let b = 0; b < 3; b++) leaf(u, v, a + (2 * pi * b) / 3, l, l * 0.77, pink[Math.floor(seed() * 2 + k * 0.23)]);
          c.fillStyle = '#ffdf99';
          c.fillRect(u - 2, v - 2, 4.2, 4.2);
        }
      }
      c.restore();
    }
  });
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.38 });
}
// A single atlas per city build. Never pin a previous renderer or its
// texture data across a switch to the dorm and back into the street.
const gardens = new WeakMap<Parameters<typeof mall>[3], T.MeshBasicMaterial>();
export function terraceFlowers(put: Parameters<typeof mall>[3]) {
  const seed = random(531);
  if (!gardens.has(put)) gardens.set(put, foliageMaterial());
  const foliage = gardens.get(put)!;
  return (x: number, y: number, z: number, size: number, col: number, droop = false) => {
    const start = seed() * Math.PI;
    const blades = compact ? 2 : 3;
    for (let i = 0; i < blades; i++) {
      const k = size * (0.94 + seed() * 0.26);
      const card = new T.PlaneGeometry(1.1 * k, k);
      const uv = card.getAttribute('uv');
      const index = i === 2 && !droop ? 2 : col;
      for (let v = 0; v < 4; v++) uv.setX(v, (index + 0.005 + uv.getX(v) * 0.99) / 3);
      put(card.translate(0, k / 2, 0)
        .rotateX((droop ? Math.PI : 0) + seed() * 0.68 - 0.34)
        .rotateY(start + (i * Math.PI) / blades).translate(x, y, z), foliage);
    }
  };
}
