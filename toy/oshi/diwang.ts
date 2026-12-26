import * as T from 'three';
import { type Kit, lettering } from './north-finish';
import { stairPanels, windows } from './mall-display';
import { basic, paint } from './materials';
import type { mall } from './mall';

const pi = Math.PI;
// Diamond-pattern cladding and a folded canopy over the open shopping atrium.
export function diwang(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { ivory, steel, slate, blue, gold, white, black, porcelain, glass, sand } = k;
  const metal = basic(
    '#fff',
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#536675';
      c.fillRect(0, 0, w, h);
      for (let y = -1; y <= 8; y++) for (let x = -1; x <= 8; x++) {
          const u = x * 64 + (y % 2) * 32;
          const v = y * 64;
          const b = 153 + Math.floor(21 * Math.sin(x + y * 0.71));
          c.fillStyle = `rgb(${b},${b + 13},${b + 20})`;
          c.beginPath();
          c.moveTo(u, v - 62);
          c.lineTo(u + 31, v);
          c.lineTo(u, v + 62);
          c.lineTo(u - 31, v);
          c.fill();
        }
    }),
  );
  metal.map!.wrapS = T.RepeatWrapping;
  metal.map!.wrapT = T.RepeatWrapping;
  const name = lettering('步步高广场', '#ff585b', '#78261d');
  const title = lettering('地王国际财富中心', '#ffdb9f');
  const words = ['茉莉茶室', '潮流百货', '银幕影城', '山水书局'];
  const colours = ['#0c645a', '#9d3339', '#233955', '#573e58'];
  const storefront = windows(k, quad);
  const shop = (x: number, y: number, z: number, w: number, yaw: number, i: number) => {
    const id = i + (y > 1 ? 5 : 0) + (x > 25 ? 3 : x < -25 ? 8 : 0);
    storefront(x, y + 1.99, z, w, 3.89, yaw, id);
    cube(black, x, y + 4.04, z, w + 0.08, 0.19, 0.26, yaw);
    cube(i % 3 ? white : gold, x, y + 3.94, z, w - 0.14, 0.041, 0.236, yaw);
    const j = w * 0.49;
    cube(steel, x + j * Math.cos(yaw), y + 1.98, z - j * Math.sin(yaw), 0.09, 3.92, 0.13, yaw);
  };
  stairPanels(k, cube, quad, pool, put);
  cube(steel, 0, 10.5, -276.5, 110, 21, 9);
  cube(steel, 0, 15, -259.5, 46, 10, 25);
  cube(metal, 0, 20.91, -264, 111, 0.27, 34.67);
  // Light from the glass lobby across the central floor.
  cube(sand, 0, 0.013, -259.5, 46, 0.026, 25);
  for (let x = -22; x <= 22; x += 2) cube(steel, x, 0.032, -259.5, 0.019, 0.007, 25);
  for (let z = -271; z <= -247; z += 2) cube(steel, 0, 0.032, z, 46, 0.007, 0.019);
  for (const r of [2.35, 2.56, 6.61]) {
    put(new T.RingGeometry(r - 0.068, r + 0.068, 64).rotateX(-pi / 2).translate(0, 0.043, -258.5), steel);
  }
  for (let i = 0; i < 12; i++) {
    const angle = (i * pi) / 6;
    cube(i % 3 ? k.stone : k.red, 2.04 * Math.sin(angle), 0.048, -258.5 + 2.04 * Math.cos(angle), 0.087, 0.01, i % 3 ? 0.28 : 0.46, angle);
  }
  for (const [length, angle] of [[1.31, -0.92], [1.81, 2.21]]) {
    cube(k.red, 0.5 * length * Math.sin(angle), 0.048, -258.5 + 0.5 * length * Math.cos(angle), 0.083, 0.01, length, angle);
  }

  for (let i = -5; i <= 5; i++) {
    const x = i * 4.14;
    shop(x, 0, -271.96, 4.04, 0, i + 5);
    shop(x, 4.5, -271.96, 4.04, 0, i + 7);
    cube(slate, x, 4.27, -271.95, 4.16, 0.38, 0.31);
    cube(blue, x, 8.64, -271.93, 4.18, 0.08, 0.185);
    cube(white, x, 9.93, -259.5, 0.064, 0.09, 25);
    for (const z of [-268, -249]) pool(x, 4.53, z, 4.87, 4.12, '#ffcd7a');
  }
  cube(ivory, 0, 9.52, -271.84, 46, 0.89, 0.46);
  quad(title, 0, 9.44, -271.59, 12.1, 1.37, 0);
  const logo = [basic('#ec4359'), basic('#8cc446'), basic('#f8b62f')];
  for (const s of [-1, 1]) {
    const x = s * 39;
    const a = (-s * pi) / 2;
    cube(steel, x, 10.5, -267, 32, 21, 10);
    cube(steel, x, 10.5, -251, 32, 21, 8);
    cube(steel, x, 13, -258.5, 32, 16, 7);
    quad(metal, x, 11.76, -246.93, 31.95, 14.38, 0, 1.33, 0.38);
    quad(glass, x, 19.64, -246.91, 31.91, 2.12, 0, 2, 0.38);
    cube(ivory, x, 21.26, -246.24, 32.11, 0.44, 3.58);
    cube(slate, x, 4.44, -246.44, 32.2, 0.44, 1.27);
    cube(gold, x, 4.38, -245.78, 32.22, 0.06, 0.079);
    for (let j = 0; j < 8; j++) {
      const sx = x - 14 + j * 4;
      shop(sx, 0, -246.97, 3.91, 0, j + (s > 0 ? 1 : 0));
      shop(sx, 0, -261.96, 3.91, 0, j + 5);
      shop(sx, 0, -255.04, 3.91, pi, j + 11);
      for (const dz of [-258.49, -244]) pool(sx, 0.042, dz, 5.5, 5.5, j % 2 ? '#c57d5b' : '#e7b370');
      cube(white, sx, 4.94, -258.5, 0.18, 0.08, 5.68);
    }
    for (const [z, d] of [
      [-271.5, 19],
      [-251, 8],
    ]) {
      quad(glass, s * 55.04, 10.5, z, d, 20.9, -a, 1.3, 1.8);
      for (const y of [4.5, 9, 13.5, 18]) cube(ivory, s * 55.11, y, z, 0.29, 0.29, d + 0.14);
    }
    for (let i = 0; i < 5; i++) {
      const z = -269.45 + i * 4.92;
      if (i !== 2) shop(s * 22.96, 0, z, 4.71, a, i + 1);
      shop(s * 22.96, 4.5, z, 4.7, a, i);
    }
    for (const z of [-252.6, -263]) {
      const p = s * 19.9;
      cube(steel, p, 5, z, 0.66, 10, 0.66);
      for (const y of [0.52, 3.69, 5.1, 9.19]) cube(white, p, y, z, 0.715, 0.083, 0.715);
    }
    for (const z of [-248.3, -268.3]) {
      cube(steel, 6 * s, 5, z, 0.56, 10, 0.56);
      for (const y of [1.2, 3.84, 5.73, 8.4]) cube(gold, 6 * s, y, z, 0.58, 0.085, 0.58);
    }
    cube(ivory, s * 4.85, 0.42, -258.6, 2.9, 0.84, 1.54);
    cube(slate, s * 4.85, 0.88, -258.6, 2.9, 0.08, 1.54);
    cube(gold, s * 4.85, 0.163, -258.6, 2.93, 0.055, 1.57);
    for (let j = -1; j <= 1; j++) put(new T.IcosahedronGeometry(0.46, 1).scale(1, 0.78, 1).translate(4.85 * s + j * 0.84, 1, -258.63), k.jade);
    // The main façade reaches across both sides of the entrance; the centre
    // remains open from the road and from the bridge above it.
    cube(metal, 16 * s, 2.07, -247.17, 14, 4.14, 0.29);
    quad(glass, 16 * s, 2.11, -246.98, 13.97, 4.12, 0, 1, 0.57);
    for (let j = 0; j < 5; j++) cube(steel, s * (9.2 + j * 3.35), 2.07, -246.86, 0.13, 4.14, 0.32);
    cube(steel, 22.21 * s, 9.96, -246.5, 1.37, 19.92, 1.11);
    quad(porcelain, 22.21 * s, 10, -245.91, 1.36, 19.84, 0, 0.16, 2);
    for (let j = 0; j <= 3; j++) {
      const u = s * (27.08 + j * 7.62);
      const bg = colours[(j + (s > 0 ? 2 : 0)) % 4];
      cube(slate, u, 11.16, -246.85, 6.86, 9.18, 0.38);
      const card = basic(
        '#fff',
        paint(384, 512, (c, w, h) => {
          c.fillStyle = bg;
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#ffffff19';
          c.beginPath();
          c.arc(170, 201, 187, 0, pi * 2);
          c.fill();
          c.strokeStyle = '#ffdf98';
          c.lineWidth = 2;
          for (let b = 0; b < 12; b++) {
            c.beginPath();
            c.ellipse(190, 200, 116, 60, (b * pi) / 12, 0, 2 * pi);
            c.stroke();
          }
          c.fillStyle = '#ffdfb2';
          c.font = '900 62px Microsoft YaHei';
          c.textAlign = 'center';
          c.fillText(words[(j + (s > 0 ? 2 : 0)) % 4], 192, 398);
          c.font = '600 18px Microsoft YaHei';
          c.fillText(`LIUZHOU    /    0${j + 1}F`, 192, 449);
        }),
      );
      quad(card, u, 11.16, -246.63, 6.44, 8.82, 0);
    }
  }
  quad(metal, 0, 15.41, -246.95, 45.97, 10.81, 0, 1.86, 0.71);
  cube(black, 0, 18.28, -246.56, 46, 0.44, 1.35);
  cube(metal, 0, 20.48, -246.51, 46, 3.78, 1.32);
  quad(name, 1.5, 20.15, -245.82, 15.24, 2.72, 0);
  for (let j = 0; j < 3; j++) {
    const x = -11.16 + 2.1 * j;
    put(new T.TorusGeometry(0.87, 0.248, 8, 28).translate(x, 20.14, -245.58), logo[j]);
    cube(logo[j], x + 0.853, 20.14, -245.58, 0.45, 2.05, 0.22);
  }
  quad(glass, 0, 14.01, -246.82, 42.4, 7.46, 0, 2.73, 1.05);
  // Shallow cantilever, sloping over the ground and first floor approaches.
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10;
    const z = -246.6 + u * 5.8;
    const y = 13.8 - 4.68 * Math.sin(u * pi * 0.46);
    const strip = new T.BoxGeometry(34 - 0.28 * i, 0.205, 0.602 * Math.hypot(1, 1.16 * Math.cos(u * pi * 0.46)));
    put(strip.rotateX(Math.atan(1.16 * Math.cos(u * pi * 0.46))).translate(0.29, y, z), i % 2 ? slate : steel);
  }
  cube(blue, 0.29, 9.145, -240.71, 31.52, 0.14, 0.14);
  for (const s of [-1, 1]) cube(gold, 3.19 * s, 0.042, -258.52, 0.072, 0.02, 24.91);
  for (let i = 0; i < 3; i++) {
    const z = -258.5;
    const y = 7.83 - 0.42 * i;
    const r = 3.75 - 0.84 * i;
    put(new T.TorusGeometry(r, 0.073, 6, 40).rotateX(pi / 2).translate(0, y, z), i === 1 ? blue : gold);
    for (let j = 0; j < 4; j++) cube(steel, r * Math.sin((j * pi) / 2), (y + 10) / 2, z + r * Math.cos((j * pi) / 2), 0.034, 10 - y, 0.034);
  }
}
