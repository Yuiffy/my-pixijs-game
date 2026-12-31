import * as T from 'three';
import { ground, keepsakes, smooth } from './island';
import { printSeal } from './postmarks';
import { Batch, place, tau } from './paint';
import { has, type Trip } from './walk';

// A single atlas keeps the fifteen unique imprints within one texture.
// Its cells are only sampled after the team has used the matching press.
function impressions(compact: boolean) {
  const cell = compact ? 128 : 256;
  const sheet = document.createElement('canvas');
  sheet.width = cell * 4;
  sheet.height = cell * 4;
  const c = sheet.getContext('2d')!;
  keepsakes.forEach((_, i) => {
    c.setTransform(cell / 100, 0, 0, cell / 100, (i % 4) * cell, Math.floor(i / 4) * cell);
    printSeal(c, i);
  });
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshBasicMaterial({ map, alphaTest: 0.56 });
  return (i: number) => {
    const g = new T.PlaneGeometry(1.73, 1.73);
    const { uv } = g.attributes;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, ((i % 4) + uv.getX(k)) / 4, (3 - Math.floor(i / 4) + uv.getY(k)) / 4);
    return new T.Mesh(g, material);
  };
}

const brass = 0xffbd39;
const cream = 0xffefc3;
const lacquer = 0xe63f27;
const crimson = 0x982622;
const walnut = 0x72372d;
const teal = 0x11695f;
const deck = 1.21;
function desk(compact: boolean, opened: boolean) {
  const b = new Batch(compact);
  b.pole(0, -0.67, 0, 1.69, 0.41, 0.36, walnut, 9);
  b.pole(0, 0.02, 0, 0.42, 0.55, 0.41, teal, 10);
  b.pole(0, 0.41, 0, 0.06, 0.427, 0.42, brass, 10);
  b.pole(0, 0.81, 0, 0.2, 0.52, 0.77, teal, 12);
  b.pole(0, 1.01, 0, 0.05, 0.76, 0.77, brass, 12);
  b.pole(0, 1.06, 0, 0.11, 0.77, 0.73, walnut, 12);
  b.pole(0, 1.17, 0, deck - 1.17, 0.65, 0.65, cream, 14);
  for (let k = 0; k < 8; k++) {
    const a = (tau * k) / 8;
    b.box(0.55 * Math.sin(a), deck + 0.003, 0.55 * Math.cos(a), 0.23, 0.008, 0.058, 0xcba16b, a);
  }
  if (opened) {
    // A brass clasp lifts the seal above the hiker's head, especially on
    // the downhill side of the forest and snow line.
    b.pole(0, deck, 0, 0.11, 0.38, 0.28, brass, 12);
    b.pole(0, deck + 0.11, 0, 0.49, 0.146, 0.105, teal, 10);
    b.pole(0, deck + 0.6, 0, 0.16, 0.16, 0.31, brass, 12);
    b.pole(0, deck + 0.76, 0, 0.08, 0.3, 0.29, walnut, 12);
  }
  return b;
}
function press(compact: boolean) {
  const b = new Batch(compact);
  b.pole(0, 0, 0, 0.086, 0.44, 0.44, crimson, 14);
  b.pole(0, 0.086, 0, 0.15, 0.515, 0.5, walnut, 14);
  b.pole(0, 0.24, 0, 0.06, 0.5, 0.467, brass, 14);
  b.pole(0, 0.3, 0, 0.11, 0.44, 0.19, lacquer, 14);
  b.pole(0, 0.4, 0, 0.37, 0.172, 0.144, crimson, 12);
  b.pole(0, 0.61, 0, 0.11, 0.166, 0.212, brass, 12);
  b.oval(0, 0.97, 0, 0.4, 0.362, 0.4, lacquer, 14, 8);
  b.pole(0, 1.277, 0, 0.075, 0.21, 0.163, brass, 12);
  b.pole(0, 1.352, 0, 0.018, 0.14, 0.139, cream, 12);
  for (const s of [-1, 1]) b.oval(0.146 * s, 1.08, -0.334 * s, 0.108, 0.054, 0.036, cream, 7, 5, 0, 0.41);
  return b;
}
function glints(compact: boolean) {
  const b = new Batch(compact);
  for (let k = 0; k < 6; k++) {
    const a = (tau * k) / 6;
    const x = 0.89 * Math.cos(a);
    const z = 0.89 * Math.sin(a);
    const h = 0.22 + (k % 2) * 0.24;
    b.pole(x, h, z, 0.19, 0.0, 0.098, brass, 5);
    b.pole(x, h + 0.19, z, 0.19, 0.098, 0.0, 0xffec74, 5);
  }
  return b;
}

export function stampStands(parent: T.Scene, m: T.Material, compact: boolean) {
  const imprint = impressions(compact);
  const mount = desk(compact, false).mesh(m);
  const propped = desk(compact, true).mesh(m).geometry;
  propped.computeBoundingSphere();
  const handle = press(compact).mesh(m);
  const spray = glints(compact).mesh(m);
  const stations = keepsakes.map(({ x, z }, i) => {
    const h = ground(x, z);
    const base = place(mount.clone(), x, h, z);
    const stamp = place(handle.clone(), x, h + deck, z);
    const spark = place(spray.clone(), x, h + deck, z);
    const print = place(imprint(i), x, h + deck, z);
    print.rotation.order = 'YXZ';
    // Like the illustrated menu boards, keep the face legible from either
    // side of the trail, and cull it if it would cut across the camera.
    print.userData.reach = 68;
    print.userData.sign = true;
    print.userData.emblem = true;
    print.userData.setText = () => {};
    print.userData.billboard = true;
    parent.add(base, stamp, spark, print);
    return { base, stamp, spark, print, tabletop: h + deck, at: -10, resting: false };
  });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previous: number | undefined;
  let lastSeed: number | undefined;
  return ({ finds, elapsed, seed }: Trip, less = false) => {
    const quiet = less || reduced.matches;
    const fresh = seed !== lastSeed;
    lastSeed = seed;
    stations.forEach((station, i) => {
      const { base, stamp, spark, print, tabletop } = station;
      const taken = has(finds, i);
      if (fresh || quiet) station.at = -10;
      else if (taken && previous !== undefined && !has(previous, i)) station.at = elapsed;
      const age = elapsed - station.at;
      if (!taken) {
        station.resting = false;
        base.geometry = mount.geometry;
        stamp.visible = true;
        stamp.position.y = tabletop + 0.32 + (quiet ? 0 : 0.084 * Math.sin(elapsed * 2.6 + i));
        stamp.scale.setScalar(1);
        print.visible = false;
        spark.visible = false;
        return;
      }
      if (station.resting && !fresh) return;
      // The handle strikes the blank paper, then the stamped seal folds up
      // into a permanent keepsake. On loading a save, show its resting pose.
      stamp.visible = age < 0.32 && age >= 0;
      if (stamp.visible) {
        stamp.position.y = tabletop + 0.33 * (1 - smooth(0, 0.15, age));
        stamp.scale.set(1, 1 - smooth(0.13, 0.32, age), 1);
      }
      spark.visible = age > 0.13 && age < 0.77;
      if (spark.visible) {
        const f = smooth(0.13, 0.77, age);
        spark.position.y = tabletop + 1.33 * f;
        spark.scale.set(0.67 + f, 1.1 - f, 0.67 + f);
      }
      print.visible = age >= 0.15 || age < 0;
      const reveal = age < 0 ? 1 : smooth(0.19, 0.68, age);
      print.rotation.x = -Math.PI * 0.5 * (1 - reveal);
      print.rotation.z = 0.105 * (i % 2 ? 1 : -1) * reveal;
      const lift = age < 0 ? 1 : smooth(0.24, 0.7, age);
      base.geometry = lift > 0.46 ? propped : mount.geometry;
      print.position.y = tabletop + 0.045 + 0.836 * reveal + 0.737 * lift;
      station.resting = age < 0 || age > 0.8;
      print.scale.setScalar(0.58 + 0.42 * reveal);
    });
    previous = finds;
  };
}
