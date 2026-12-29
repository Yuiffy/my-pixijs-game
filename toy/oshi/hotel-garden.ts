import * as T from 'three';
import { basic, paint, std } from './materials';
import { random, type Solid } from './world';
import { segment } from './street';
import { terraceFlowers } from './terrace-flowers';
import { compact } from './mobile-profile';
import type { mall } from './mall';

// Two public terraces separated by a crossing above the service lane.
// Local heights match the stair landings. city.put drapes both together.
export function hotelGarden(cube: Parameters<typeof mall>[0], pool: Parameters<typeof mall>[2], put: Parameters<typeof mall>[3]) {
  const flowers = terraceFlowers(put);
  const rand = random(55271);
  const pi = Math.PI;
  const bronze = std('#925731');
  const beam = std('#493331');
  const sand = std('#d9bc92');
  const iron = std('#293437');
  const moss = std('#1d442f');
  const glint = basic('#ffb461');
  const lamp = basic('#ffe59a');
  const brass = basic('#ab7141');

  // Oiled timber and honed stone share one texture at true plank/tile scale.
  const boards = paint(768, 768, (c, w, h) => {
    for (let i = 0; i < 24; i++) {
      const z = i * 16;
      c.fillStyle = ['#a96e4a', '#a36140', '#905331', '#975b3c', '#a56743'][Math.floor(rand() * 5)];
      c.fillRect(0, z, w, 16);
      for (let k = 0; k < 80; k++) {
        c.fillStyle = rand() < 0.53 ? '#49140f16' : '#ffe3af11';
        c.fillRect(rand() * (w + 100) - 100, z + rand() * 15, 6 + rand() * 185, 1);
      }
      c.fillStyle = '#503125';
      c.fillRect(0, z, w, 1);
      c.fillRect(183 + ((i * 131) % 426), z, 1, 16);
      c.fillRect(0, z, 1, 16);
    }
    c.fillStyle = '#524840';
    c.fillRect(0, h / 2, w, h / 2);
    for (let i = 0; i < 48; i++) {
      c.fillStyle = ['#aa9e86', '#978e7d', '#9b927f', '#a99b85', '#a49b88'][Math.floor(rand() * 5)];
      c.fillRect((i % 8) * 96 + 0.7, 384.7 + Math.floor(i / 8) * 64, 94.6, 62.6);
    }
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 2 ? '#080e2215' : '#ffeddd1a';
      c.fillRect(rand() * w, h / 2 + rand() * h * 0.5, rand() * 3, rand() * 2);
    }
  });
  const floor = new T.MeshStandardMaterial({ color: '#ede7da', map: boards, roughness: 0.57 });
  function surface(x: number, z: number, w: number, d: number, wood = false) {
    const nx = Math.max(1, Math.round(w / (wood ? 4.32 : 6.4)));
    const nz = Math.max(1, Math.round(d / 3.55));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const g = new T.PlaneGeometry(w / nx, d / nz).rotateX(-pi / 2);
      const uv = g.getAttribute('uv');
      for (let v = 0; v < 4; v++) uv.setY(v, (wood ? 0.505 : 0.005) + uv.getY(v) * 0.49);
      put(g.translate(x - w / 2 + ((i + 0.5) * w) / nx, (wood ? 9 : 4.5) + 0.018, z - d / 2 + ((j + 0.5) * d) / nz), floor);
    }
  }
  surface(102.85, 61.5, 17.7, 7, true);
  for (const [x, z, w, d] of [[119.5, 50, 7, 4], [106.5, 66, 9, 8]]) {
    surface(x, z, w, d);
    // The underside of the overhead streets used to be solid black.
    cube(beam, x, 4.089, z, w - 0.08, 0.06, d - 0.1);
    for (let k = -2; k <= 2; k++) {
      const u = x + k * w * 0.175;
      cube(bronze, u, 4.021, z, 0.18, 0.098, d - 0.1);
      cube(lamp, u, 3.969, z, 0.062, 0.012, d - 0.3);
      for (const dir of [-1, 1]) {
        cube(iron, u + dir * 0.33, 4.035, z, 0.056, 0.051, d - 0.1);
      }
    }
    pool(x, 0.033, z, w + 0.28, d + 0.41, '#ffc07f');
  }
  for (const z of [58.18, 64.74]) {
    cube(beam, 102.85, 9.03, z, 17.69, 0.021, 0.23);
    cube(brass, 102.85, 9.037, z < 60 ? z + 0.16 : z - 0.16, 17.69, 0.012, 0.026);
  }
  // Break the rail exactly over the stairs and at the south drop.
  for (const [from, to, z] of [[94, 96.5, 58.07], [101, 111.7, 58.07], [94, 101, 64.87], [103, 106.65, 64.87]]) {
    const x = (from + to) / 2;
    cube(iron, x, 9.907, z < 60 ? 57.963 : 64.996, to - from, 0.158, 0.171);
    cube(bronze, x, 10.047, z, to - from, 0.072, 0.11);
    cube(glint, x, 10.013, z, to - from, 0.018, 0.12);
    for (let u = from + 0.33; u <= to - 0.26; u += 0.47) {
      const v = z < 60 ? 57.955 : 65.016;
      flowers(u, 9.89, v, 0.35 + rand() * 0.52, rand() < 0.58 ? 2 : 0, true);
    }
  }
  // Paired vine pergolas at the short ends, clear of the two loot spawns.
  for (const dir of [-1, 1]) {
    const x = 102.85 + dir * 8.46;
    const mid = x - dir * 0.44;
    for (const z of [58.29, 64.65]) {
      cube(beam, x, 10.78, z, 0.14, 3.56, 0.14);
      for (const y of [9.26, 10.25, 12.31]) cube(bronze, x, y, z, 0.19, 0.091, 0.19);
      cube(glint, x, 11.36, z, 0.15, 0.65, 0.15);
    }
    for (const k of [-1, 1]) cube(beam, mid + 0.44 * k, 12.48, 61.47, 0.124, 0.21, 6.86);
    for (let i = 0; i < 16; i++) {
      const z = 58.25 + i * 0.43;
      cube(bronze, mid, 12.62, z, 1.71, 0.12, 0.088);
      for (const k of [-1, 1]) {
        flowers(mid + k * 0.42, 12.52, z, 0.83 + rand() * 0.36, rand() < 0.49 ? 2 : i % 2);
        flowers(mid + k * 0.55, 12.65, z, 0.49 + rand() * 0.45, i % 3, true);
      }
    }
    for (const z of [58.35, 64.61]) {
      for (let i = 0; i < 7; i++) flowers(x, 9.66 + i * 0.36, z, rand() * 0.32 + 0.56, i % 3);
    }
  }
  // Two festoons, with all fittings static and shared with the city batches.
  for (const z of [58.31, 64.62]) {
    const height = (t: number) => 12.51 - Math.sin(pi * t) * 0.394;
    for (let i = 1; i <= 28; i++) {
      const x = 94.39 + (16.92 * i) / 28;
      const y = height(i / 28);
      put(segment(x - 16.92 / 28, height((i - 1) / 28), z, x, y, z, 0.015), iron);
      if (i === 28) continue;
      const stem = i % 2 ? 0.074 : 0.153;
      cube(beam, x, y - stem / 2, z, 0.044, stem, 0.044);
      put(new T.IcosahedronGeometry(0.071, compact ? 0 : 1).scale(1, 1.17, 1).translate(x, y - stem - 0.049, z), i % 3 ? lamp : glint);
    }
  }
  // A hollow bronze moon, not a solid wall. Its legs are wholly inside the
  // planter. The north and south passages stay open between the stair heads.
  const rot = 0.356;
  const ring = (g: T.BufferGeometry, m: T.Material) => put(g.rotateY(rot).translate(103, 11, 62), m);
  ring(new T.TorusGeometry(1.16, 0.088, 6, 50), bronze);
  for (const side of [-1, 1]) {
    ring(new T.TorusGeometry(1.161, 0.034, 4, 50).translate(0, 0, side * 0.079), lamp);
    ring(new T.BoxGeometry(0.102, 0.48, 0.166).translate(side * 0.53, -1.11, 0), bronze);
  }
  for (let i = 0; i < 19; i++) {
    const a = -0.98 + i * 0.133;
    const u = Math.cos(a) * 1.122;
    flowers(103 + Math.cos(rot) * u, 11 + Math.sin(a) * 1.122, 62 - Math.sin(rot) * u, 0.45 + rand() * 0.26, i % 3, i < 5);
  }
  for (const [x, z] of [[95.5, 61.5], [110.2, 61.5], [103, 62]]) {
    pool(x, 9.048, z, x === 103 ? 4.25 : 2.89, x === 103 ? 5.72 : 6.06, '#ffb457');
  }

  return (s: Solid) => {
    const { x, z, y, w, d, h, type } = s;
    if (type === 'podium' && x >= 93) {
      cube(iron, x, 2.25, z, w, 4.5, d);
      surface(x, z, w, d);
      for (const dir of [-1, 1]) {
        cube(beam, x + dir * (w / 2 - 0.165), 4.522, z, 0.194, 0.01, d);
        cube(beam, x, 4.522, z + dir * (d / 2 - 0.165), w - 0.6, 0.01, 0.194);
      }
      return true;
    }
    if (type === 'vent' && x >= 93 && x < 116 && y === 4.5 && z > 39 && z < 62) {
      cube(iron, x, y + h / 2, z, w - 0.05, h, d - 0.05);
      for (const dir of [-1, 1]) {
        for (let i = 1; i < 13; i++) {
          const t = i / 13 - 0.5;
          cube(bronze, x + t * w, y + 0.76, z + dir * (d / 2 - 0.023), 0.098, 1.24, 0.05);
          cube(bronze, x + dir * (w / 2 - 0.023), y + 0.76, z + t * d, 0.066, 1.24, 0.073);
        }
      }
      cube(brass, x, y + h - 0.07, z, w, 0.055, d);
      cube(iron, x, y + h - 0.027, z, w + 0.03, 0.055, d + 0.03);
      for (const dir of [-1, 1]) {
        put(new T.CylinderGeometry(0.469, 0.469, 0.032, 16).translate(x + dir * 0.57, y + h + 0.012, z), beam);
        for (let i = 0; i < 6; i++) cube(iron, x + dir * 0.57, y + h + 0.04, z, 0.88, 0.024, 0.018, (pi * i) / 6);
      }
      return true;
    }
    if (type !== 'hotelBox') return false;
    cube(beam, x, y + 0.28, z, w - 0.19, 0.44, d - 0.19);
    cube(glint, x, y + 0.186, z, w - 0.16, 0.042, d - 0.16);
    cube(iron, x, y + 0.414, z, w - 0.044, 0.397, d - 0.044);
    cube(sand, x, y + 0.603, z, w, 0.105, d);
    cube(moss, x, y + 0.657, z, w - 0.187, 0.032, d - 0.187);
    for (const dir of [-1, 1]) {
      cube(bronze, x, y + 0.356, z + dir * (d / 2 - 0.019), w - 0.097, 0.034, 0.046);
      cube(bronze, x + dir * (w / 2 - 0.019), y + 0.356, z, 0.046, 0.034, d - 0.097);
    }
    const n = Math.ceil(w * 3.1);
    const count = Math.ceil(d * 2.75);
    for (let i = 0; i < n; i++) for (let j = 0; j < count; j++) {
      const u = x + ((i + 0.5) / n - 0.5) * (w - 0.14);
      const v = z + ((j + 0.5) / count - 0.5) * (d - 0.14);
      flowers(u, y + 0.63, v, (h - 0.554) * (0.67 + rand() * 0.43), (j * 2 + i) % 3);
    }
    return true;
  };
}
