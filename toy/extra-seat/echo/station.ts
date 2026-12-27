import { platformGlass } from "./lanePlatformGlass";
import { nearPlatform, farPlatform } from "./lanePlatform";
import { concourse, stairwell } from "./laneStation";
import { platformPrint } from "./laneStationPrint";
import type { Camera } from "three";
import { LaneSectors } from "./laneSectors";
import { blackOut } from "./train";
import { trainPages, flatProof } from "./trainKeepsake";
import { box, floor, light, tube } from "./art";
import { ground, walls } from "./plan";
import type { Play } from "./play";

const base = -7.2;
const steel = 0x779093;
const dark = 0x192a32;
const yellow = 0xffc749;
function strip(x: number, z: number, w: number, d: number) {
  box(x, base + 0.008, z, w, 0.012, d, 0xd49e31);
  for (const i of [-1, 0, 1]) {
    const u = w > d ? 0 : 0.082 * i;
    const v = w > d ? 0.082 * i : 0;
    box(x + u, base + 0.016, z + v, w > d ? w : 0.027, 0.014, w > d ? 0.027 : d, 0xffcc4d);
  }
}
export function* station(camera?: Camera) {
  const sectors = new LaneSectors(camera);
  for (const w of walls) {
    if (w.s <= 45.3 || w.s > 89) continue;
    const z = (w.n + w.s) / 2;
    const x = (w.l + w.r) / 2;
    const d = w.s - w.n;
    const width = w.r - w.l;
    const h = w.kind === "subSteps" ? 6.6 : 3.04;
    box(x, base + h * 0.5, z, width, h, d, 0xb6c4be, 3);
    box(x, base + 0.22, z, width + 0.026, 0.44, d + 0.026, 0x364b53);
    box(x, base + 1.29, z, width + 0.024, 0.153, d + 0.024, 0x237b8b);
    if (w.kind === "car") {
      box(x, base + 1.62, z, width + 0.048, 0.9, d + 0.048, 0x152a33);
      for (let j = w.l + 0.36; j < w.r; j += 2.25) box(j, base + 1.62, z, 0.15, 0.91, d + 0.063, steel);
    }
  }
  for (let i = 0; i < 20; i++) {
    const z = 45.15 + i * 0.3;
    box(0, ground(z) - 0.2, z, 4, 0.4, 0.301, 0x9babae, 1);
    box(0, ground(z) + 0.006, z + 0.119, 4, 0.012, 0.051, yellow);
  }
  box(0, -2.34, 48, 4.15, 0.16, 7.08, 0x697676, 0, 0, 0, 0.54);
  for (const s of [-1, 1]) {
    tube(s * 1.8, -2.66, 45, s * 1.8, base + 0.94, 51, 0.054, steel);
    for (let i = 0; i < 6; i++) {
      const z = 45.2 + i;
      tube(s * 1.8, ground(z), z, s * 1.8, ground(z) + 0.94, z, 0.022, steel);
    }
  }
  for (const z of [46.1, 49.4]) light(0, ground(z) + 2.71, z, 0xa9eeff, 5);
  floor(0, 59, 30, 16, 0xe0e4e2, 3);
  floor(0, 75, 36, 16, 0xd2dbd9, 3);
  floor(-14, 86, 4, 6, 0x8c9589, 1);
  light(-14, base + 2.7, 86, 0xffbf72, 6);
  strip(0, 55.42, 0.31, 8.65);
  strip(0, 60, 10, 0.3);
  strip(0, 63.38, 0.31, 6.86);
  strip(7, 70, 14, 0.3);
  strip(14, 71.45, 0.32, 2.95);
  strip(0, 72.36, 35.96, 0.17);
  strip(-14, 80, 0.32, 6);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = s * (1.63 + i * 4.02);
      for (const z of [53.4, 57.8, 62.26, 65.9, 71.2, 79.49]) {
        if (i === 2 && z === 65.9) continue;
        light(x, base + 2.86, z, z === 79.49 ? 0xffb790 : 0xc5faff, 3.48);
      }
    }
    for (const z of [53.4, 62.26, 71.2, 79.49]) {
      box(7.45 * s, base + 2.94, z, 14.88, 0.092, 0.49, dark);
    }
  }
  yield 0.612;
  const signs = platformPrint();
  sectors.collect("B 口", [-2.56, 2.56, -7.46, 0.71, 43.33, 51.67], () => stairwell(signs));
  yield 0.645;
  const hall = sectors.collect("站厅", [-15.57, 15.57, -7.55, -3.84, 50.68, 67.51], () => concourse(signs),);
  yield 0.678;
  const glass = platformGlass();
  sectors.collect("进站站台", [-18.27, 18.27, -7.49, -3.972, 67.042, 73.147], () => nearPlatform(signs, glass),);
  yield 0.707;
  const letter = sectors.collect("出站站台", [-18.27, 18.27, -7.49, -3.972, 76.544, 89.39], () => farPlatform(signs, glass),);
  yield 0.733;
  const pages = trainPages();
  const proof = sectors.collect("看房凭证", [-12.92, -12.22, -7.41, -5.31, 88.1, 88.78], () => flatProof(pages));
  yield 0.751;
  const train = sectors.collect("列车车厢", [-18.61, 18.61, -7.7, -3.9, 72.415, 77.57], () => blackOut(pages));
  sectors.seal();
  return (p: Play) => {
    hall(p);
    glass.update(p);
    letter(p);
    train(p);
    proof(p);
    sectors.refresh();
  };
}
