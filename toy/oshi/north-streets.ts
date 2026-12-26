import * as T from 'three';
import type { Kit } from './north-finish';
import type { mall } from './mall';
import { windows } from './mall-display';

const pi = Math.PI;
export function northStreets(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { black, slate, steel, porcelain, white, sand, ivory, gold, blue, flats, glass, stone, jade } = k;
  // These two lanes are through routes, not extensions of the mall itself.
  // Build storefronts on their inner faces and wrap the glazed upper floors
  // around the corners so both the bridge and the avenue have a street wall.
  const storefront = windows(k, quad);
  const shopfront = (x: number, z: number, w: number, yaw: number, i: number) => {
    storefront(x, 1.94, z, w - 0.06, 3.81, yaw, i + (x < 0 ? 4 : 12));
    cube(black, x, 4.22, z, w, 0.74, 0.19, yaw);
    cube(i % 2 ? gold : blue, x, 3.9, z, w - 0.06, 0.052, 0.41, yaw);
    const d = w * 0.49;
    cube(steel, x + d * Math.cos(yaw), 1.94, z - d * Math.sin(yaw), 0.11, 3.86, 0.17, yaw);
  };
  for (const f of [-1, 1]) {
    const arcadeX = f * 82.5;
    const a = f * pi * 0.5;
    cube(steel, arcadeX, 11.4, -263, 33, 13.2, 38);
    cube(steel, arcadeX, 2.4, -249.5, 33, 4.8, 11);
    cube(steel, arcadeX, 2.4, -272, 33, 4.8, 20);
    cube(slate, arcadeX, 4.84, -258.5, 33.35, 0.13, 7.6);
    for (const d of [-1, 1]) {
      const u = f * (82.5 + 16.5 * d);
      const yaw = d * a;
      quad(glass, u + f * d * 0.03, 11.42, -263, 37.99, 13.11, yaw, 2.7, 1.06);
      cube(black, u, 4.9, -263, 0.9, 0.58, 38);
      cube(blue, u, 5.07, -263, 0.935, 0.052, 38);
      cube(white, u, 17.91, -263, 0.23, 0.12, 38.08);
      for (const z of [-254.87, -262.13]) {
        cube(stone, u, 2.33, z, 0.25, 4.66, 0.24);
        cube(gold, u, 2.4, z, 0.29, 3.86, 0.27);
      }
      for (const y of [8, 12.3, 16.6]) cube(steel, u, y, -263, 0.26, 0.47, 38);
      for (let j = 0; j < 7; j++) {
        const z = j < 3 ? -245.83 - j * 3.666 : -264.5 - (j - 3) * 5;
        shopfront(u + d * f * 0.055, z, j < 3 ? 3.666 : 5, yaw, j + (d < 0 ? 1 : 4));
        cube(steel, u, 11.46, z, 0.18, 13.04, 0.28);
      }
    }
    quad(f > 0 ? flats : glass, arcadeX, 11.5, -243.95, 32.98, 13.13, 0, 2.1, 1.15);
    cube(black, arcadeX, 4.86, -243.56, 33, 0.53, 1.02);
    cube(gold, arcadeX, 4.91, -243, 33, 0.077, 0.13);
    for (let j = 0; j < 8; j++) {
      const u = arcadeX + (j - 3.5) * 4.125;
      shopfront(u, -243.96, 4.125, 0, j + 2);
      shopfront(u, -261.958, 4.125, 0, j);
      shopfront(u, -255.042, 4.125, pi, j + 3);
      cube(steel, u, 11.36, -243.91, 0.31, 12.99, 0.13);
      for (const z of [-261.07, -255.93]) cube(j % 2 ? white : gold, u, 4.746, z, 3.68, 0.095, 0.12);
      if (j % 2) pool(u, 0.029, -258.5, 7.2, 7.2, '#ffa865');
    }
    for (const t of [-1, 1]) cube(blue, arcadeX, 4.714, -258.5 + t * 1.79, 32.96, 0.06, 0.07);
    cube(slate, f * 61, 9, -280, 12, 18, 4);
    quad(flats, f * 60.5, 10.65, -277.93, 10.9, 14.66, 0, 0.67, 1.04);
    quad(glass, f * 60.5, 1.84, -277.88, 10.9, 3.55, 0, 0.81, 0.48);
    cube(steel, f * 60.5, 3.69, -277.57, 10.96, 0.33, 0.94);
    cube(white, f * 60.5, 3.64, -277.06, 10.96, 0.075, 0.077);
    cube(steel, f * 61, 3.32, -277.31, 11.62, 0.28, 0.47);
    // Residential block backing the garage.
    quad(flats, f * 99.06, 9.67, -147, 19.95, 10.52, a, 0.87, 0.89);
    quad(glass, f * 99.07, 2.43, -147, 19.95, 4.95, a, 1.32, 0.68);
    cube(slate, f * 99.08, 4.86, -147, 0.95, 0.46, 20.02);
    // Rear facades of the two cultural venues. The second storey is
    // recessed behind sun fins, with a warm line of light under the eaves.
    const base = f < 0 ? -99.25 : 99.045;
    const eaves = f < 0 ? 12.97 : 16.92;
    cube(f < 0 ? ivory : sand, base, eaves * 0.5, -195, 0.23, eaves, 43.94);
    for (const z of [-210.1, -195, -179.9]) {
      const center = z === -195;
      const w = center ? 16.98 : 9.53;
      quad(glass, base + f * 0.133, 2.43, z, w, 4.51, a, w / 10, 0.52);
      quad(glass, base + f * 0.133, 8.43, z, w, 5.99, a, w / 10, 0.74);
      for (let j = -2; j <= 2; j++) {
        cube(f < 0 ? porcelain : stone, base + f * 0.16, 8.73, z + j * w * 0.232, 0.73, 7.65, 0.36);
      }
      cube(steel, base, 4.82, z, 1.44, 0.46, w + 0.35);
      cube(gold, base + f * 0.76, 4.78, z, 0.09, 0.07, w + 0.32);
      pool(101.55 * f, 0.03, z, 6.8, 10, '#e2abd0');
    }
    cube(steel, base, eaves - 0.27, -195, 1.16, 0.57, 44.4);
    cube(white, base + f * 0.62, eaves - 0.21, -195, 0.092, 0.099, 44.33);
    // Slim lamp arms face traffic and keep the pavements unobstructed.
    for (const z of [-175.7, -192.5, -213, -240, -251, -269.8]) {
      const u = f * (z < -232 ? 101.28 : 100.5);
      put(new T.CylinderGeometry(0.069, 0.114, 6.44, 8).translate(u, 3.22, z), steel);
      cube(steel, u + f * 1.14, 6.28, z, 2.42, 0.124, 0.12);
      cube(white, u + f * 2.24, 6.16, z, 1.19, 0.14, 0.45);
      cube(gold, u, 0.87, z, 0.25, 0.33, 0.25);
      pool(u + f * 2, 0.028, z, 11, 10, '#ffba77');
    }
    // A low barrier around the playable perimeter with open sight lines.
    const border = (u: number, z: number, len: number, yaw: number) => {
      for (const y of [0.26, 0.94]) {
        cube(steel, u, y, z, len, 0.108, 0.153, yaw);
      }
      cube(sand, u, 1.06, z, len, 0.087, 0.184, yaw);
      const m = Math.ceil(len / 3.2);
      for (let i = 0; i <= m; i++) {
        const off = (i / m - 0.5) * len;
        cube(slate, u + Math.cos(yaw) * off, 0.54, z - Math.sin(yaw) * off, 0.147, 1.08, 0.145);
      }
    };
    border(127.65 * f, -217.5, 121, pi * 0.5);
    for (const z of f < 0 ? [-277.73] : [-277.73, -157.27]) border(113.5 * f, z, 28.3, 0);
    // The roads visually continue under the fog beyond their playable ends.
    const sideX = f < 0 ? -113.21 : 121.07;
    const pave = (u: number, z: number, length: number, width: number, yaw: number) => {
      cube(steel, u, -0.066, z, 52, 0.106, length, yaw);
      cube(slate, u, 0.014, z, width, 0.018, length, yaw);
      for (const d of [-1, 1]) {
        const x = u + d * 0.13 * Math.cos(yaw);
        const v = z - d * 0.13 * Math.sin(yaw);
        cube(sand, x, 0.033, v, 0.097, 0.01, length, yaw);
        const step = d * (width / 2 + 1.7);
        for (let i = 1; i * 17 < length; i++) {
          const gap = i * 17 - length / 2;
          const xx = u + step * Math.cos(yaw) + gap * Math.sin(yaw);
          const zz = z - step * Math.sin(yaw) + gap * Math.cos(yaw);
          cube(steel, xx, 3.06, zz, 0.148, 6.12, 0.148);
          cube(white, xx, 6.15, zz, 0.65, 0.15, 0.65);
        }
      }
    };
    pave(sideX, -346.5, 141, 10.36, 0);
    if (f > 0) pave(108.83, -141, 35, 10.36, 0);
    else {
      // Stop the road paint at the west return, clear of the R stair.
      cube(slate, -106.2, 0.013, -147.42, 8.6, 0.016, 21.94);
      for (const dx of [-0.13, 0.13]) cube(sand, -106.2 + dx, 0.029, -147.42, 0.096, 0.01, 21.0);
    }
    pave(193 * f, -228, 134, 13.48, pi / 2);
    // North face of the existing block beyond the Wuyi carriageway.
    // Carry lights and glazing around the bend instead of a blank skyline wall.
    if (f > 0) {
    quad(flats, 102 * f, 20.85, -125.07, 95.97, 33.95, pi, 4.64, 2.82);
    quad(glass, 102 * f, 2.2, -125.095, 95.96, 4.39, pi, 6.45, 0.58);
    cube(slate, 102 * f, 4.42, -125.22, 96, 0.41, 1.04);
    cube(gold, 102 * f, 4.29, -125.81, 96, 0.105, 0.145);
    for (const z of [-129.36, -134.75]) cube(steel, 101 * f, 0.012, z, 96, 0.02, 4.76);
    cube(sand, 101 * f, 0.03, -132.07, 96, 0.04, 0.18);
    } else {
      // South facade of the block lining the newly open Wuyi pavement.
      quad(flats, -76.5, 9.58, -136.96, 45, 10.8, 0, 2, 0.98);
      quad(glass, -76.5, 2.27, -136.94, 45, 4.54, 0, 3, 0.71);
      cube(gold, -76.5, 4.56, -136.89, 45, 0.086, 0.18);
      quad(flats, -99.04, 9.58, -147, 20, 10.8, -pi / 2, 1, 0.98);
      quad(glass, -99.06, 2.27, -147, 20, 4.54, -pi / 2, 1.44, 0.71);
    }
    // Staggered lots, leaving a continuous sight line between them.
    for (let i = 0; i < 5; i++) {
      for (const d of [-1, 1]) {
        const z = -248 + d * 0.3 + (d > 0 ? 39.8 : 0);
        const u = (164 + i * 18.36) * f;
        const top = 16 + ((i + d + 7) % 3) * 5.32;
        cube(steel, u, top / 2, z, 18.21, top, 18.34);
        quad(flats, u, top / 2, z - 9.195 * d, 18.22, top, d > 0 ? pi : 0, 1, top / 12);
        if (i === 0) quad(flats, u - 9.16 * f, top / 2, z, 18.33, top, -a, 1, top / 12);
      }
    }
    for (let j = 0; j < 6; j++) {
      if (f > 0 && j < 4) continue;
      const z = j < 4 ? -157 - 17 * j : -248 - 17 * (j - 4);
      const h = 18 + (j % 3) * 5.56;
      const u = 143 * f;
      cube(steel, u, h / 2, z, 22, h, 16.7);
      quad(flats, u - 11.03 * f, (h + 4) / 2, z, 16.71, h - 4, -a, 1, h / 14);
      quad(glass, u - 11.04 * f, 2, z, 16.71, 4, -a, 1, 0.5);
      cube(black, u - 11 * f, 4.2, z, 1.06, 0.65, 16.75);
      cube(gold, u - 11.55 * f, 4.2, z, 0.11, 0.094, 16.7);
      if (j === 4 || j === 3) quad(flats, u, h / 2, z + (j === 4 ? 8.41 : -8.41), 22, h, j === 4 ? 0 : pi, 1.09, h / 12);
    }
    for (let j = 0; j < 5; j++) {
      const u = 70 + f * 3.1 + j * 17.44;
      if (Math.abs(u * f - sideX) < 16) continue;
      const h = 21 + (j % 2) * 9;
      cube(steel, u * f, h / 2, -304, 17.2, h, 18);
      quad(flats, u * f, h / 2, -294.97, 17.16, h, 0, 0.94, h / 12);
    }
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
        const x = sideX + side * 23;
        const z = -321 - 20.3 * j;
        const top = 17 + (j % 2) * 7;
        cube(steel, x, top / 2, z, 22, top, 20);
        quad(flats, x - side * 11.06, top / 2, z, 20, top, -side * pi * 0.5, 1.21, top / 12);
        if (j === 0) quad(flats, x, top / 2, z + 10.03, 22, top, 0, 1.18, top / 12);
      }
  }
  // A glimpse of the wooded edge opposite the museum, not a park entrance.
  cube(jade, 148, 0.35, -185, 37, 0.73, 73);
  // A layered hedge breaks up the long view through the fence.
  for (let i = 0; i < 28; i++) {
    const z = -152 - 2.45 * i;
    const y = 1.79 + 0.5 * Math.sin(i * 1.376);
    const w = 3.9 + 1.47 * Math.sin(i * 2.21);
    put(new T.IcosahedronGeometry(1, 1).scale(4.7, y, 5.4).translate(136.27 + w, 1.15, z), jade);
    put(new T.IcosahedronGeometry(1, 1).scale(6.4, w * 1.38, 7.21).translate(151.61 - y, 2, z), jade);
  }
  cube(slate, 130, 0.44, -185, 1.17, 0.9, 73);
  cube(stone, 130, 0.925, -185, 1.28, 0.12, 73);
  for (let j = 0; j < 15; j++) {
    const z = -150 - j * 5;
    cube(sand, 130, 1.21, z, 0.96, 2.42, 0.96);
    cube(slate, 130, 2.47, z, 1.24, 0.14, 1.24);
    cube(white, 130, 2.26, z, 1.01, 0.17, 1.01);
    if (j < 14) {
      for (let m = 1; m <= 13; m++) cube(jade, 130, 1.48, z - (m * 5) / 14, 0.08, 1.03, 0.074);
      cube(steel, 130, 1.99, z - 2.5, 0.107, 0.112, 5);
    }
    if (j % 2 === 0) pool(127.04, 0.034, z, 5.1, 5.6, '#fbb4bd');
  }
}
