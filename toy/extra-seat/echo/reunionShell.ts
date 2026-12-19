import { box, pool } from "./art";
import {
  bronze,
  coal,
  cream,
  dusk,
  floorAt,
  lacquer,
  metal,
  oak,
  sconce,
  solid,
  walnut,
  wall,
} from "./reunionCraft";
import { reunionEmpty, reunionSeats, reunionTable } from "./reunionPlan";

const ivory = 0xded6bf;
export function flatPlan() {
  floorAt(100, 0.85, 8.08, 9.3, 3, 0xba8e64, 2, 0xd5d5c4);
  // A continuous plank run gives the room a direction, even at night.
  for (let j = 0; j <= 45; j++) {
    const z = j * 0.205 - 3.78;
    box(100, 0.002, z, 7.98, 0.004, 0.005, 0x704833, 2);
    for (let i = 0; i < 4; i++) {
      box(
        96.42 + i * 1.98 + ((j * 529) % 971) * 0.001,
        0.002,
        z + 0.103,
        0.004,
        0.003,
        0.202,
        0x704833,
        2,
      );
    }
  }
  for (const s of [-1, 1]) {
    wall(100 + 4.04 * s, 0.85, 0.16, 9.33, 3, ivory, 0, walnut);
    box(100 + 3.915 * s, 2.903, 0.85, 0.093, 0.194, 9.24, cream);
    box(100 + 3.851 * s, 2.846, 0.85, 0.057, 0.045, 9.24, oak);
    box(100 + 3.495 * s, 1.5, -3.81, 1.132, 3, 0.158, ivory, 0);
  }
  // Sill and lintel leave the complete run of windows transparent.
  solid(100, -3.8, 8.23, 0.167);
  box(100, 0.383, -3.804, 8.15, 0.762, 0.15, ivory, 0);
  box(100, 2.81, -3.804, 8.15, 0.38, 0.15, ivory, 0);
  box(100, 0.767, -3.67, 6.29, 0.083, 0.369, 0x92897b, 1);
  box(100, 0.723, -3.616, 6.1, 0.147, 0.181, 0x75664e, 2);
  wall(97.26, 1.197, 2.566, 0.136, 3, 0xd3dbd1, 3, walnut);
  for (const [z, d] of [
    [1.425, 0.543],
    [4.352, 2.268],
  ]) {
    wall(98.52, z, 0.147, d, 3, 0xced6cd, 3, dusk);
  }
  box(98.52, 2.692, 2.457, 0.156, 0.62, 1.633, ivory, 0);
  for (const z of [1.724, 3.188]) {
    box(98.523, 1.195, z, 0.211, 2.391, 0.089, dusk);
    box(98.632, 1.195, z, 0.012, 2.33, 0.03, metal);
  }
  box(98.524, 2.392, 2.451, 0.22, 0.079, 1.52, dusk);
  box(98.524, 0.026, 2.451, 0.19, 0.049, 1.52, dusk);
  box(97.232, 0.014, 3.334, 2.481, 0.03, 4.174, 0x8e9f95, 3);
  box(96.061, 1.495, 3.33, 0.061, 2.99, 4.127, 0xdde8e3, 3);
  box(97.221, 1.603, 5.385, 2.392, 2.77, 0.073, 0xdde8e3, 3);
  // A slatted headboard screens the bed without dividing the apartment in two.
  wall(102.198, 1.198, 3.546, 0.154, 1.171, walnut, 2, coal);
  box(102.198, 1.217, 1.2, 3.55, 0.073, 0.205, oak, 2);
  box(102.198, 2.943, 1.2, 3.55, 0.114, 0.209, walnut, 2);
  for (let i = 0; i <= 21; i++) {
    if (i > 13 && i < 20) continue;
    box(
      100.487 + i * 0.162,
      2.081,
      1.206,
      0.067,
      1.714,
      0.107,
      walnut,
      2,
      0.21,
    );
  }
  pool(99.425, 2.185, -3.223, 0x87e0ec, 4.87, 5.19);
  pool(102.158, 1.78, -3.31, 0x65adc8, 2.84, 4.24);
  pool(96.753, 2.1, -1.59, 0xd29368, 0.97, 3.43);
  pool(99.543, 2.61, 3.76, 0xf5cb9f, 0.61, 3.64);
  sconce(97.42, 2.908, 2.21, 0xd7f1e7, 1.67, 3.15);
  sconce(97.42, 2.908, 4.46, 0x89d4d2, 1.18, 2.11);
  sconce(102.35, 2.91, 3.57, 0xffcca4, 1.41, 2.73);
  sconce(100.06, 2.908, 4.57, 0xf5c698, 0.67, 2.09);
}
const hallPlaster = 0xabaf9f;
const trim = 0x2c4545;
const hallY = 3.02;
function runnerWall(x: number, z: number, w: number, d: number) {
  wall(x, z, w, d, hallY, hallPlaster, 0);
  box(x, 0.561, z, w + 0.018, 1.12, d + 0.018, 0x38605d, 0);
  box(x, 0.104, z, w + 0.032, 0.208, d + 0.032, 0x233637, 1);
  box(x, 1.117, z, w + 0.035, 0.038, d + 0.035, trim);
  box(x, 1.157, z, w + 0.024, 0.013, d + 0.024, 0x8b9174);
  box(x, 2.932, z, w + 0.073, 0.177, d + 0.073, 0x878f80, 1);
}
function runner(x: number, a: number, b: number, w: number) {
  const z = (a + b) / 2;
  const d = b - a;
  floorAt(x, z, w, d, hallY, 0x888b85, 3, 0x888b83);
  for (const s of [-1, 1]) {
    const bx = x + (w * 0.5 - 0.24) * s;
    box(bx, 0.002, z, 0.073, 0.007, d, 0x273c3c, 1);
    box(bx - s * 0.082, 0.004, z, 0.013, 0.006, d, 0xb69359);
  }
}
export function corridorPlan() {
  runner(100, 5.5, 14.84, 2.91);
  runner(100, 14.84, 26.05, 7.82);
  runner(100, 26.05, 46, 2.91);
  for (const s of [-1, 1]) {
    runnerWall(100 + s * 1.374, 10.168, 0.169, 9.35);
    runnerWall(100 + s * 1.374, 36.013, 0.169, 19.971);
    runnerWall(100 + s * 2.576, 14.844, 2.521, 0.168);
    runnerWall(100 + s * 2.576, 26.047, 2.521, 0.168);
    // The lift core divides the route into two connected loops.
    runnerWall(100 + s * 1.322, 20.437, 0.158, 5.954);
  }
  runnerWall(100, 17.493, 2.71, 0.16);
  runnerWall(100, 23.409, 2.71, 0.16);
  solid(100, 20.42, 2.65, 5.86);
  // Open laundry balcony above the alley on the east side.
  solid(103.828, 20.447, 0.164, 11.32);
  runnerWall(103.82, 15.958, 0.16, 2.261);
  runnerWall(103.82, 24.73, 0.16, 2.651);
  box(103.82, 0.46, 20.201, 0.164, 0.92, 6.483, 0x50716a, 0);
  box(103.82, 2.806, 20.201, 0.164, 0.434, 6.483, hallPlaster, 0);
  box(103.801, 0.944, 20.202, 0.282, 0.06, 6.54, trim, 1);
  // Recessed mail bay and maintenance closet to the west.
  runnerWall(96.18, 16.242, 0.16, 2.811);
  runnerWall(96.18, 23.936, 0.16, 4.231);
  floorAt(94.61, 19.72, 3.18, 4.247, hallY, 0x7b857c, 3, 0x727b76);
  runnerWall(94.588, 17.626, 3.268, 0.16);
  runnerWall(94.588, 21.804, 3.268, 0.16);
  runnerWall(92.986, 19.716, 0.166, 4.296);
  pool(100, 2.55, 8.3, 0x90c4ce, 1.29, 4.22);
  pool(100, 2.4, 15.34, 0x71b1b1, 1.31, 4.12);
  pool(97.15, 2.4, 20.36, 0x9fb4aa, 1.12, 4.47);
  pool(102.97, 2.11, 19.36, 0x3e8f9f, 1.85, 4.57);
  pool(100, 2.53, 25.13, 0x78bbcb, 0.95, 4.38);
  pool(100, 2.46, 32.61, 0xad9675, 0.86, 4.32);
  pool(100, 2.39, 39.38, 0x6a909e, 0.83, 4.26);
}
export function powderPlan() {
  const h = 3.13;
  floorAt(100, 48.32, 4.384, 4.64, h, 0xd1c1ac, 3, 0xe5dac1);
  for (const s of [-1, 1]) {
    wall(100 + s * 2.116, 48.32, 0.162, 4.64, h, 0xe1d5bb, 1, bronze);
    box(100 + s * 2.019, 0.97, 48.32, 0.055, 1.95, 4.64, 0xb09c77, 3);
    box(100 + s * 1.99, 1.46, 48.32, 0.021, 0.039, 4.64, bronze);
    box(100 + s * 1.99, 1.975, 48.32, 0.021, 0.087, 4.64, bronze);
  }
  for (const z of [46.86, 49.84]) {
    sconce(100, 3.084, z, 0xffdfb9, 2.22, 3.46);
  }
  const span = 1.326;
  for (const s of [-1, 1]) {
    wall(
      100 + s * (0.84 + span * 0.5),
      50.62,
      span,
      0.166,
      h,
      0xc1a681,
      1,
      lacquer,
    );
  }
  box(100, 2.785, 50.62, 1.71, 0.683, 0.16, 0xc7af87, 1);
  box(100, 2.43, 50.62, 1.893, 0.142, 0.226, lacquer, 2);
  for (const s of [-1, 1]) {
    box(100 + s * 0.847, 1.218, 50.62, 0.114, 2.442, 0.227, lacquer, 2);
  }
}
export function diningPlan() {
  const h = 4.28;
  floorAt(100, 58.71, 18.13, 16.17, h, 0x834537, 1, 0xb7805f);
  // Casement windows separated by four structural piers. Opposite the
  // windows, an open service pantry has a second door onto the tea lobby.
  for (const [z, d] of [
    [51.56, 1.983],
    [56.91, 0.61],
    [60.352, 0.61],
    [65.84, 1.96],
  ]) {
    wall(109.02, z, 0.18, d, h, lacquer, 2, walnut);
  }
  solid(109.02, 58.71, 0.18, 16.29);
  box(109.02, 0.425, 58.716, 0.184, 0.85, 16.18, 0x7e4b39, 2);
  box(109.02, 3.984, 58.716, 0.184, 0.592, 16.18, 0x75361e, 2);
  wall(90.989, 58.718, 0.176, 16.18, h, 0xc39565, 2, lacquer);
  wall(94.13, 58.718, 0.246, 5.24, h, lacquer, 2, walnut);
  for (const s of [-1, 1]) {
    wall(100 + s * 5.61, 50.62, 6.92, 0.159, h, 0xae835f, 2, lacquer);
  }
  box(100, 3.694, 50.62, 4.356, 1.172, 0.166, 0xac714d, 2);
  // Real collision follows the edge of the table rather than its bounding box.
  const { x, z, r } = reunionTable;
  for (let i = -7; i <= 7; i++) {
    const rad = r * (i / 7.5);
    solid(x, z + rad, Math.sqrt(r * r - rad * rad) * 2, r / 7.5, 0.814);
  }
  for (const seat of [...reunionSeats, reunionEmpty]) {
    solid(seat.x, seat.z, 0.53, 0.53, 1.07);
  }
  pool(100, 3.425, 58, 0xffc58b, 5.91, 8.9);
  for (const side of [-1, 1]) {
    pool(100 + side * 3.28, 2.15, 58, 0xffce8b, 2.42, 5.8);
    pool(100, 2.58, 58 + side * 3.2, 0xffcf87, 2.88, 6.66);
    for (const pos of [52.46, 58.7, 64.94]) {
      sconce(100 + side * 5.322, 4.032, pos, 0xffd099, 3.2, 5.75);
    }
  }
}
