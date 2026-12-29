import * as T from 'three';
import { basic, std } from './materials';
import { bridgeSeal, riverPrint, riversidePrints } from './river-art';
import { terraceFlowers } from './terrace-flowers';
import type { Works } from './waterfront';

// The two wings flank an open sightline over the floating landing. The
// cable carriages take off at (-6,142) and (15,142) on the very same level.
// No new posts in either lane or beneath the span: pick up the existing
// quay piers, then fan out above the pedestrian and camera envelope.
export function riverTerrace(works: Works, granite: T.Material) {
  const { cube, put, pool, warm, graphite, pearl, steel, cyan } = works;
  const bronze = std('#9f754d');
  const enamel = std('#174449');
  const gold = basic('#ffcc78');
  const light = basic('#ffe7ae');
  const flowers = terraceFlowers(put);
  const pi = Math.PI;
  const inlay = riversidePrints();
  function plate(x: number, y: number, z: number, dir: number, second: boolean) {
    const g = new T.PlaneGeometry(5.31, 0.885).rotateY(dir).translate(x, y, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) {
      uv.setXY(i, 0.002 + uv.getX(i) * 0.996, (uv.getY(i) * 0.986 + (second ? 0.007 : 1.007)) / 6);
    }
    put(g, inlay);
  }

  // Three nonoverlapping slabs, with identical grout spacing on each.
  for (const [x, z, w, d] of [[5.5, 120, 57, 5.8], [5, 129.95, 8, 14.1], [5, 140.5, 26, 7]]) {
    cube(graphite, x, 4.31, z, w, 0.38, d);
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, 4.509, z);
    const p = g.getAttribute('position');
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, p.getX(i) / 9, -p.getZ(i) / 9);
    put(g, granite);
  }
  // Face the mosaic towards the approach from the north.
  const medallion = new T.CircleGeometry(2.59, 54).rotateX(-pi / 2).rotateY(pi).translate(5, 4.523, 140.4);
  put(bridgeSeal(medallion), inlay);
  for (const side of [-1, 1]) {
    const x = 5 + 3.6 * side;
    cube(bronze, x, 4.524, 129.95, 0.118, 0.025, 14.1);
    cube(gold, 5 + side * 3.44, 4.525, 129.95, 0.033, 0.027, 14.1);
    cube(enamel, 5 + side * 3.991, 4.273, 129.95, 0.087, 0.383, 14.107);
    cube(warm, 5 + side * 4.043, 4.194, 129.95, 0.023, 0.052, 14.119);
    for (const [a, b] of [[-23, 1], [9, 34]]) {
      const u = (a + b) / 2;
      cube(enamel, u, 4.31, 120 + side * 2.888, b - a, 0.406, 0.112);
      cube(gold, u, 4.252, 120 + side * 2.952, b - a, 0.042, 0.042);
      cube(bronze, u, 4.521, 120 + side * 2.513, b - a, 0.023, 0.087);
    }
  }
  cube(bronze, 5, 4.515, 143.47, 25.77, 0.029, 0.187);
  cube(gold, 5, 4.528, 143.313, 25.91, 0.026, 0.031);
  cube(enamel, 5, 4.117, 143.956, 26.018, 0.741, 0.18);
  cube(bronze, 5, 4.394, 144.064, 26.08, 0.094, 0.094);
  cube(gold, 5, 3.846, 144.067, 26.091, 0.067, 0.072);
  for (const [a, b] of [[-7.83, 1], [9, 17.9]]) {
    cube(bronze, (a + b) / 2, 4.52, 137.37, b - a, 0.031, 0.101);
    cube(enamel, (a + b) / 2, 4.297, 137.1, b - a, 0.443, 0.229);
  }

  // The two public stairs face opposite ways. Use a stepped plinth
  // under the run, not a slope extending above the actual treads.
  for (const [toe, direction] of [[-35, 1], [46, -1]]) {
    for (const normal of [-1, 1]) {
      const z = 120 + normal * 2.9;
      const back = toe + direction * 12;
      const points = [
        new T.Vector3(toe, 0.007, z + 0.021 * normal),
        new T.Vector3(back, 0.007, z + 0.021 * normal),
        new T.Vector3(back, 4.5, z + 0.021 * normal),
      ];
      const panel = new T.BufferGeometry().setFromPoints(points);
      panel.setIndex(direction === normal ? [0, 1, 2] : [0, 2, 1]);
      panel.computeVertexNormals();
      put(panel, enamel);
      const diagonal = (offset: number, height: number, m: T.Material) => {
        put(new T.BoxGeometry(12.446, height, 0.102).rotateZ(direction * Math.atan(0.375))
          .translate(toe + 6.148 * direction, 2.3055 + offset, z + 0.067 * normal), m);
      };
      diagonal(-0.07, 0.17, bronze);
      diagonal(-0.194, 0.05, light);
      cube(graphite, toe + direction * 6.48, 0.162, z + 0.073 * normal, 11.04, 0.321, 0.185);
      cube(bronze, toe + direction * 6.64, 0.337, z + 0.084 * normal, 10.72, 0.049, 0.182);
      for (let j = 0; j < 12; j++) {
        const a = 1.937 + j * 0.902;
        const high = 0.375 * a - 0.292;
        const x = toe + a * direction;
        if (j < 5 || j > 10) {
          cube(steel, x, (high + 0.358) / 2, z + 0.055 * normal, 0.082, high - 0.358, 0.053);
        }
        if (j % 3 === 2) cube(gold, x, 0.45, z + 0.089 * normal, 0.443, 0.071, 0.052);
      }
      const x = toe + direction * 9.026;
      cube(graphite, x, 1.332, z + 0.074 * normal, 5.452, 1.03, 0.118);
      plate(x, 1.332, z + 0.15 * normal, normal < 0 ? pi : 0, false);
      pool(x, 0.043, z + normal * 0.481, 6.24, 3.203, '#ffad63');
    }
    // Return the end facing the passage beneath the platform. The two
    // flights are read from opposite directions, so keep both murals upright.
    const end = toe + direction * 12;
    cube(enamel, end + direction * 0.035, 2.055, 120, 0.121, 4.11, 5.793);
    for (const side of [-1, 1]) {
      for (const dz of [1.87, 2.23, 2.59, 2.81]) {
        cube(bronze, end + direction * 0.123, 2.12, 120 + side * dz, 0.109, 3.86, 0.094);
      }
      cube(warm, end + direction * 0.153, 2.09, 120 + side * 2.4, 0.08, 3.15, 0.053);
    }
    cube(graphite, end + direction * 0.123, 0.198, 120, 0.176, 0.391, 5.783);
    cube(bronze, end + direction * 0.135, 0.391, 120, 0.164, 0.064, 5.799);
    const roundel = new T.CircleGeometry(1.589, 36).rotateY((direction * pi) / 2).translate(end + 0.137 * direction, 2.196, 120);
    put(bridgeSeal(roundel), inlay);
    pool(end + direction * 0.644, 0.053, 120, 4.6, 4.56, '#f7b665');
    for (let j = 0; j < 30; j += 3) {
      for (const side of [-1, 1]) {
        cube(light, toe + direction * (0.4 * j - 0.014), (j + 0.46) * 0.15, 120 + side * 2.416, 0.033, 0.057, 0.416);
      }
    }
  }

  // Splayed steel brackets carry both cantilevers. Follow the existing
  // support axes, clear of the passage underneath and the hop-off zone.
  const beam = (x: number, y: number, z: number, length: number, rise: number, depth: number, m: T.Material) => {
    put(new T.BoxGeometry(Math.hypot(length, rise), depth, depth)
      .rotateZ(Math.atan2(rise, length)).translate(x + length / 2, y + rise / 2, z), m);
  };
  for (const z of [130, 142]) {
    const span = z === 142 ? 25.966 : 7.994;
    const low = z === 142 ? -4.5 : -2.25;
    cube(enamel, 5, 3.829, z, span, 0.652, 1.052);
    cube(bronze, 5, 3.537, z, span, 0.102, 1.15);
    for (const side of [-1, 1]) {
      const x = 5 + side * 3;
      cube(enamel, x, 2.344, z, 0.998, 2.913, 0.997);
      cube(bronze, x, 0.973, z, 1.06, 0.144, 1.059);
      cube(graphite, x, low + 0.21, z, 1.041, 0.45, 1.041);
      cube(bronze, x, low + 0.458, z, 1.05, 0.068, 1.05);
      for (const dir of [-1, 1]) {
        cube(steel, x, low / 2 + 0.75, z + dir * 0.493, 0.36, 1.32 - low, 0.099);
        cube(warm, x, low / 2 + 0.72, z + dir * 0.55, 0.087, 0.89 - low, 0.022);
        beam(x, 1.284, z + dir * 0.307, -2.624 * side, 2.34, 0.335, bronze);
        if (z !== 142) continue;
        beam(x, -0.19, z + dir * 0.317, side * 8.288, 3.79, 0.367, enamel);
        beam(x, 1.276, z + dir * 0.317, side * 3.474, 2.34, 0.337, bronze);
        beam(x, 0.075, z + dir * 0.317, side * 8.289, 3.79, 0.055, warm);
      }
      pool(x, low + 0.049, z, 4.92, 3.464, '#ffc179');
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = -7.52 + i * 1.57;
    cube(steel, x, 4.086, 140.5, 0.089, 0.104, 6.803);
    cube(light, x, 4.047, 138.865, 0.093, 0.051, 2.48);
    cube(light, x, 4.047, 143.124, 0.093, 0.051, 1.1);
  }
  for (const x of [1.64, 8.36]) {
    cube(graphite, x, 3.949, 129.96, 0.559, 0.369, 14.291);
    cube(cyan, x, 3.76, 129.956, 0.076, 0.043, 14.284);
    for (let i = 0; i < 6; i++) {
      // Wrap lights around the actual posts of the glass guard rail.
      const z = 125 + 2 * i;
      const post = x < 5 ? 1.11 : 8.9;
      cube(steel, post, 4.647, z, 0.193, 0.263, 0.168);
      cube(pearl, post, 4.798, z, 0.191, 0.041, 0.17);
    }
  }
  for (const x of [-21, -7, 9, 24]) {
    cube(steel, x, 3.914, 120, 1.249, 0.511, 5.72);
    for (const z of [118, 122]) {
      cube(enamel, x, 3.143, z, 0.87, 1.064, 0.87);
      cube(bronze, x, 2.63, z, 0.922, 0.086, 0.92);
      for (const side of [-1, 1]) beam(x, 2.675, z, side * 1.854, 1.402, 0.177, enamel);
    }
  }
  for (const z of [117.72, 122.28]) {
    cube(enamel, 5.5, 4.023, z, 57, 0.222, 0.322);
    cube(light, 5.5, 3.905, z, 57, 0.058, 0.082);
  }
  cube(graphite, 5, 3.821, 144.132, 5.502, 1.08, 0.189);
  plate(5, 3.821, 144.232, 0, true);
  cube(graphite, 5, 3.993, 117.04, 5.561, 1.085, 0.237);
  plate(5, 3.998, 116.913, pi, false);
  // End wall of the eastern stairs, facing the riverside footpath.
  const picture = riverPrint(3.29).rotateY(-pi / 2).translate(17.935, -0.242, 142);
  cube(enamel, 17.985, -0.07, 142, 0.054, 8.869, 3.902);
  cube(bronze, 17.957, -0.242, 142, 0.034, 6.706, 3.402);
  put(picture, inlay);
  for (const side of [-1, 1]) {
    cube(bronze, 17.958, -0.07, 142 + side * 1.889, 0.048, 8.865, 0.119);
    cube(warm, 17.933, -0.19, 142 + side * 1.788, 0.044, 7.478, 0.033);
    cube(steel, 17.953, -0.242 + side * 3.47, 142, 0.121, 0.177, 3.45);
    cube(light, 17.903, -0.242 + side * 3.47, 142, 0.054, 0.044, 2.92);
  }
  cube(graphite, 17.972, -4.179, 142, 0.115, 0.644, 3.901);
  pool(17.704, -4.457, 142, 3.682, 4.117, '#f5b673');
  // Stay outside the existing handrail. The middle and the two take-off
  // platforms are open, with matching strips of flowers on both wings.
  for (const [a, b] of [[-5.11, 0.94], [9.06, 14.02]]) {
    const mid = (a + b) / 2;
    cube(bronze, mid, 4.59, 144.144, b - a, 0.299, 0.356);
    cube(enamel, mid, 4.628, 144.178, b - a + 0.059, 0.192, 0.411);
    for (let x = a + 0.34; x < b - 0.22; x += 0.325) {
      flowers(x, 4.689, 144.23, 0.598, x < 3 ? 0 : 1);
      flowers(x, 4.716, 144.38, 0.469, 2, true);
    }
  }
}
