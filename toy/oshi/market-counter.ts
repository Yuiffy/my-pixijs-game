import * as T from 'three';
import { basic, std } from './materials';
import type { mall } from './mall';
import { segment } from './street';
import { random } from './world';

import { counters } from './market-plan';

// All props go into the existing colour batches. Use shallow shapes for the
// contents, with taller silhouettes where they are visible from across the lane.
export function counterFood(cube: Parameters<typeof mall>[0], put: Parameters<typeof mall>[3]) {
  const rng = random(34348);
  const iron = std('#384241');
  const tray = std('#acb5ac');
  const clay = std('#7c3524');
  const bamboo = std('#d9a76b');
  const edge = std('#8b5424');
  const cream = std('#fff3cb');
  const pale = std('#efdb96');
  const honey = std('#da7d2b');
  const roast = std('#ae4020');
  const green = std('#699d50');
  const sprout = std('#becb5b');
  const berry = std('#923956');
  const bowl = std('#eee8dc');
  const rim = std('#2e5c6c');
  const bulb = basic('#ffe1a7');
  const medley = [cream, honey, berry, sprout, std('#514266')];
  const cuts = [honey, green, pale, berry, sprout, roast];
  const tongs = std('#3c332c');
  const pi = Math.PI;
  for (const [id, { x, z, side, name }] of counters.entries()) {
    const box = (m: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) => cube(m, x + u * side, y, z + v * side, w, h, d);
    const pot = (m: T.Material, u: number, y: number, v: number, r: number, h: number, top = r, n = 12) => put(new T.CylinderGeometry(top, r, h, n).translate(x + u * side, y, z + v * side), m);
    const round = (m: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) => put(new T.SphereGeometry(1, 7, 4).scale(w, h, d).translate(x + u * side, y, z + v * side), m);
    // Ventilated wood battens and metal kick-plate. The panel faces the player.
    for (let k = -5; k <= 5; k++) box(k % 2 ? edge : bamboo, 1.558, 0.484, k * 0.151, 0.03, 0.646, 0.101);
    box(iron, 1.569, 0.116, 0, 0.06, 0.171, 1.87);
    box(bulb, 1.509, 0.847, 0, 0.101, 0.038, 1.82);
    box(iron, 0.877, 2.217, 0, 0.409, 0.071, 1.274);
    box(bulb, 0.877, 2.177, 0, 0.359, 0.037, 1.199);
    // Spare bowls, small chopping board and a crock of chopsticks.
    for (const v of [-0.49, 0, 0.49]) {
      const count = 3 + Math.floor(rng() * 6);
      for (let i = 0; i < count; i++) pot(bowl, -1.14, 0.986 + i * 0.048, v, 0.109, 0.105, 0.188, 9);
      pot(rim, -1.14, 1.034 + (count - 1) * 0.048, v, 0.192, 0.022);
    }
    box(bamboo, 0.154, 0.968, 0.515, 0.601, 0.061, 0.612);
    pot(rim, 0.178, 1.122, 0.579, 0.119, 0.264);
    for (let i = -3; i <= 3; i++) {
      put(segment(x + 0.178 * side, 1.201, z + 0.579 * side, x + (0.178 + i * 0.057) * side, 1.491 + rng() * 0.111, z + (0.579 + Math.sin(i) * 0.124) * side, 0.014), i % 2 ? edge : tongs);
    }
    const steamer = (u: number, v: number, tiers: number, r: number) => {
      for (let k = 0; k < tiers; k++) {
        const y = 1.024 + k * 0.178;
        pot(bamboo, u, y, v, r, 0.18);
        pot(edge, u, y - 0.069, v, r + 0.006, 0.033);
      }
      const top = 0.94 + tiers * 0.178;
      pot(green, u, top, v, r - 0.024, 0.011);
      return top;
    };
    const frontTray = (v: number, depth: number) => {
      box(tray, 0.941, 0.995, v, 1.043, 0.138, depth);
      box(iron, 0.941, 1.071, v, 0.991, 0.022, depth - 0.049);
    };
    if (name === '五色糯米饭') {
      const y = steamer(0.831, 0, 2, 0.616);
      for (let j = 0; j < 5; j++) {
        const a = j * pi * 0.4;
        const u = 0.831 + 0.337 * Math.cos(a);
        const v = 0.337 * Math.sin(a);
        round(medley[j], u, y + 0.035, v, 0.222, 0.144, 0.222);
        for (let k = 0; k < 7; k++) round(medley[j], u + Math.cos(k) * 0.092, y + 0.152, v + Math.sin(k) * 0.092, 0.035, 0.03, 0.031);
      }
      round(cream, 0.83, y + 0.091, 0, 0.155, 0.103, 0.155);
    } else if (name === '熟食烧卤') {
      box(iron, 0.061, 1.915, 0, 0.069, 0.068, 1.776);
      for (const v of [-0.791, 0.791]) box(iron, 0.061, 1.437, v, 0.066, 0.961, 0.065);
      for (let i = -1; i <= 1; i++) {
        const v = i * 0.49;
        pot(tray, 0.061, 1.828, v, 0.018, 0.19);
        round(roast, 0.061, 1.503, v, 0.214, 0.286, 0.154);
        round(honey, 0.061, 1.721, v, 0.086, 0.091, 0.085);
        for (const e of [-1, 1]) round(edge, 0.157, 1.357, v + e * 0.13, 0.097, 0.142, 0.067);
        frontTray(v, 0.46);
        for (let k = 0; k < 6; k++) box(k % 2 ? honey : roast, 0.61 + k * 0.139, 1.147, v, 0.125, 0.131, 0.338);
      }
    } else if (name === '五彩木薯羹' || name === '鸭脚煲') {
      const sweet = name === '五彩木薯羹';
      const u = 0.814;
      pot(iron, u, 1.012, 0, 0.485, 0.158);
      pot(sweet ? tray : clay, u, 1.262, 0, 0.37, 0.388, 0.509);
      pot(sweet ? rim : iron, u, 1.457, 0, 0.526, 0.051);
      pot(sweet ? cream : roast, u, 1.483, 0, 0.501, 0.022);
      for (const side0 of [-1, 1]) box(iron, u, 1.361, side0 * 0.544, 0.227, 0.091, 0.22);
      for (let i = 0; i < 17; i++) {
        const k = Math.sqrt(rng()) * 0.39;
        round(sweet ? medley[i % 5] : [clay, honey, green][i % 3], u + Math.cos(i * 2.4) * k, 1.491, Math.sin(i * 2.4) * k, 0.06, 0.044, 0.072);
      }
      put(segment(x + 0.679 * side, 1.451, z - 0.31 * side, x + 0.42 * side, 1.864, z - 0.59 * side, 0.024), tray);
    } else if (name === '粉饺' || name === '鲜肉卷粉') {
      const roll = name === '鲜肉卷粉';
      for (const v of [-0.429, 0.429]) {
        const u = 0.931;
        const y = steamer(u, v, v < 0 ? 4 : 2, 0.394);
        for (let k = 0; k < 5; k++) {
          if (roll) {
            put(new T.CylinderGeometry(0.049, 0.049, 0.47, 8).rotateZ(pi / 2)
              .translate(x + u * side, y + 0.047, z + (v + (k - 2) * 0.106) * side), cream);
          } else {
            const b = k * pi * 0.4;
            round(cream, u + Math.cos(b) * 0.221, y + 0.066, v + Math.sin(b) * 0.221, 0.107, 0.087, 0.094);
          }
        }
      }
    } else if (name === '酸嘢' || name === '凉拌牛杂') {
      for (let j = 0; j < 6; j++) {
        const fresh = name === '酸嘢';
        const u = j % 2 ? 1.14 : 0.531;
        const v = (Math.floor(j / 2) - 1) * 0.555;
        pot(fresh ? tray : clay, u, 1.079, v, 0.169, 0.292, 0.262);
        for (let k = 0; k < 6; k++) {
          round(fresh ? cuts[j] : [roast, honey, edge][j % 3], u + Math.sin(k) * 0.129, 1.247 + rng() * 0.045, v + Math.cos(k) * 0.129, 0.085, 0.071, 0.081);
        }
        round(fresh ? cuts[j] : green, u, 1.326, v, 0.083, 0.096, 0.101);
      }
    } else {
      for (const v of [-0.402, 0.402]) {
        frontTray(v, 0.787);
        for (let j = 0; j < 12; j++) {
          const u = 0.597 + (j % 4) * 0.227;
          const w = v + (Math.floor(j / 4) - 1) * 0.222;
          if (name === '水油堆') round(j % 2 ? honey : pale, u, 1.18, w, 0.109, 0.101, 0.109);
          else {
            box(cream, u, 1.124, w, 0.204, 0.073, 0.189);
            box(pale, u, 1.197, w, 0.204, 0.074, 0.189);
          }
        }
      }
    }
    if (id % 2) pot(edge, -0.411, 1.118, -0.37, 0.286, 0.389, 0.226);
    else steamer(-0.449, -0.329, 3, 0.327);
  }
}
