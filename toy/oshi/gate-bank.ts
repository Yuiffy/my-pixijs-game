import { terraceFlowers } from './terrace-flowers';
import * as T from 'three';
import { bankZ, gateBeds } from './east-plan';
import type { mall } from './mall';
import { compact } from './mobile-profile';
import { std, basic } from './materials';
import { random } from './world';

// A sloping bank parallel to the bend of the river. "r" runs south down
// the grade. Only the lights are solid. Keep the ground cover ankle high
// so that dodging through a flower bed is always an option in a fight.
export function terraces(...[cube, , pool, put]: Parameters<typeof mall>) {
  const rng = random(7516);
  const stone = std('#85847d');
  const shade = std('#58595a');
  const soil = std('#38352f');
  const iron = std('#3c4344');
  const gold = std('#b3864a');
  const pearl = basic('#ffcf86');
  const green = ['#355633', '#456234', '#4c682c', '#28432f', '#465d31'].map(std);
  const flowers = terraceFlowers(put);
  function strip(x: number, r: number, y: number, w: number, d: number, h: number, m: T.Material) {
    const g = new T.BoxGeometry(w, h, d);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = x + p.getX(i);
      p.setXYZ(i, u, p.getY(i) + y, bankZ(u, r + p.getZ(i)));
    }
    g.computeVertexNormals();
    put(g, m);
  }
  for (const [left, right, top, foot] of gateBeds) {
    const width = right - left;
    const mid = (left + right) * 0.5;
    const off = (top + foot) * 0.5;
    strip(mid, off, 0.029, width, foot - top, 0.072, soil);
    strip(mid, foot, 0.08, width, 0.268, 0.21, shade);
    for (const side of [-1, 1]) {
      const x = mid + (width * 0.5 - 0.112) * side;
      strip(x, off, 0.055, 0.224, foot - top, 0.166, shade);
      strip(x, off, 0.163, 0.242, foot - top, 0.063, stone);
    }
    const rows = Math.ceil((foot - top) / 2.14);
    const rise = (foot - top) / rows;
    for (let i = 0; i <= rows; i++) {
      const pos = top + i * rise;
      strip(mid, pos, 0.061, width - 0.39, 0.203, 0.148, stone);
      if (i === rows) break;
      const count = Math.ceil((width - 0.38) / (compact ? 0.798 : 0.578));
      const dr = compact ? 2 : 3;
      for (let j = 0; j < count; j++) for (let k = 0; k < dr; k++) {
        const x = left + 0.19 + ((j + 0.5) * (width - 0.38)) / count;
        const r = pos + ((k + 0.46) * rise) / dr;
        const z = bankZ(x, r);
        const span = (width - 0.38) / count;
        const lush = 0.064 + 0.043 * rng();
        put(new T.IcosahedronGeometry(1, 0).rotateY(rng() * 5)
          .scale(span * 0.815, lush, (rise * 0.976) / dr).translate(x, 0.119, z), green[(i + j + k) % 5]);
        const blooming = Math.cos(j * 0.41 + i * 1.21 + k) > -0.24;
        const size = 0.464 + rng() * 0.143;
        flowers(x, 0.155, z, size, blooming ? (i + j) % 2 : 2);
        if (!compact) flowers(x + span * (rng() - 0.5), 0.146, z + 0.22, size * 0.81, k === 0 ? 2 : i % 2);
      }
    }
    for (const r of [top, foot]) {
      const x = right - 0.125;
      const z = bankZ(x, r);
      cube(shade, x, 0.13, z, 0.399, 0.285, 0.399);
      cube(iron, x, 0.409, z, 0.267, 0.391, 0.267);
      cube(pearl, x, 0.69, z, 0.218, 0.212, 0.218);
      for (const dx of [-0.106, 0.106]) for (const dz of [-0.106, 0.106]) cube(iron, x + dx, 0.694, z + dz, 0.024, 0.227, 0.024);
      cube(gold, x, 0.808, z, 0.308, 0.028, 0.308);
      put(new T.ConeGeometry(0.267, 0.156, 4).rotateY(Math.PI / 4).translate(x, 0.9, z), iron);
      pool(x, 0.026, z, 4.6, 4.6, '#ffb965');
    }
  }
}
