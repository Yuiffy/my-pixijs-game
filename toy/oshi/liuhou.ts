import * as T from 'three';
import { gardenBridges3D } from './garden-bridges';
import { gardenBuildings } from './garden-buildings';
import { gardenKit } from './garden-kit';
import { basic, paint, std, texture } from './materials';
import { benches, boulders, bridgeAt, copses, outline, ponds, pathLights, trailSigns } from './garden-plan';
import { random } from './world';
import type { mall } from './mall';
import { bauhinia } from './bauhinia';

const pi = Math.PI;
function willowLeaves() {
  const next = random(1001);
  return paint(256, 512, (c) => {
    for (let i = 0; i < 20; i++) {
      c.save();
      c.translate(7 + next() * 239, -80 * next());
      const h = 217 + 264 * next();
      const wave = (t: number) => Math.sin(i + 3.91 * t) * 11 * t + 10 * t;
      c.strokeStyle = '#344625';
      c.lineWidth = 1.24;
      c.beginPath();
      for (let j = 0; j < 10; j++) c.lineTo(wave(j / 9), (h * j) / 9);
      c.stroke();
      for (let j = 0; j < 25; j++) {
        const s = j / 25;
        c.save();
        c.translate(wave(s), s * h);
        c.rotate(pi / 2 + (j % 2 ? 1 : -1) * (0.12 + next() * 0.56));
        c.fillStyle = ['#8ca438', '#5d8f38', '#709847', '#a4b958', '#659e59'][(i + j) % 5];
        c.beginPath();
        c.ellipse(13, 0, 14 + next() * 7, 1.95 + next() * 1.38, 0, 0, 2 * pi);
        c.fill();
        c.restore();
      }
      c.restore();
    }
  });
}

export function liuhou(...args: Parameters<typeof mall>) {
  const k = gardenKit(...args);
  const {
    cube,
    quad,
    put,
    rod,
    pole,
    pool,
    board,
    ash,
    stone,
    tile,
    wood,
    rail,
    dark,
    gold,
    pale,
    brick,
    glow,
    teal,
  } = k;
  const rng = random(58092);
  gardenBridges3D(k);
  gardenBuildings(k);

  const leaves = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    color: '#9dc58d',
    alphaTest: 0.39,
    side: T.DoubleSide,
  });
  const willow = new T.MeshLambertMaterial({
    map: willowLeaves(),
    color: '#cbea98',
    alphaTest: 0.29,
    side: T.DoubleSide,
  });
  const camellia = basic('#ffa291');
  const fronds = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    color: '#bcd07a',
    alphaTest: 0.33,
    side: T.DoubleSide,
  });
  const hedge = random(15682);
  function shrub(x: number, z: number, scale: number, flowers = false) {
    const size = scale * (0.85 + 0.32 * hedge());
    for (let i = 0; i < 4; i++) {
      const a = i * 2.4 + hedge() * 0.92;
      put(
        new T.PlaneGeometry(1.93 * size, 1.31 * size)
          .rotateZ(hedge() - 0.5)
          .rotateX(0.34 + hedge() * 0.65)
          .rotateY(a)
          .translate(x + Math.sin(a) * size * 0.3, size * (0.23 + 0.2 * hedge()), z + Math.cos(a) * size * 0.3),
        i % 3 === 0 ? leaves : fronds,
      );
    }
    if (flowers) for (let j = 0; j < 6; j++) {
        const a = j * 2.39;
        const r = size * (0.31 + 0.48 * hedge());
        put(
          new T.IcosahedronGeometry(0.061 * size, 0).translate(
            x + Math.sin(a) * r,
            size * (0.49 + hedge() * 0.26),
            z + Math.cos(a) * r,
          ),
          j === 1 ? bud : camellia,
        );
      }
  }
  const bark = std('#594731');
  const blossom = bauhinia(put);
  const green = [std('#285c3d'), std('#386547'), std('#3b6131'), std('#597435')];
  const stonePalette = [ash, stone, std('#555746'), std('#657066'), std('#5b6155')];
  const pink = basic('#f898a9');
  const bud = basic('#ffd374');
  // Weeping crowns are placed at the shore. Keep leaf tips above
  // walking eye height where they reach the path.
  function tree(x: number, z: number, seed: number, far = false) {
    const weep = !far && (seed % 4 === 1 || seed % 7 === 0 || [16, 18, 31, 40, 48, 55].includes(seed));
    const h = (far ? 5.3 : 4.67) + rng() * 2.39;
    const dx = (rng() - 0.5) * 0.45;
    const dz = (rng() - 0.5) * 0.42;
    if (far) {
      rod(bark, [x, -0.15, z], [x + dx, h + 0.62, z + dz], 0.45, 0.16);
      for (let branch = 0; branch < 3; branch++) {
        const a = branch * pi * 0.66;
        rod(bark, [x + dx * 0.67, h * 0.39, z + dz * 0.67], [x + Math.sin(a) * 2, h, z + Math.cos(a) * 2], 0.2, 0.09);
      }
    } else {
      rod(bark, [x, 0, z], [x + dx, h * 0.53, z + dz], 0.34, 0.215);
      rod(bark, [x + dx, h * 0.53, z + dz], [x, h, z], 0.216, 0.114);
      for (let i = 0; i < 5; i++) {
        const a = 2.4 * i;
        rod(bark, [x, 0.89, z], [x + Math.cos(a) * 0.64, 0, z + Math.sin(a) * 0.64], 0.11, 0.216);
      }
    }
    const branches = far ? 6 : 9;
    for (let i = 0; i < branches; i++) {
      const t = i * 2.397 + rng() * 0.27;
      const u = Math.cos(t);
      const v = Math.sin(t);
      const r = 1.43 + rng() * 2.16;
      const y = h + 0.44 * rng() + Math.sin(i * 1.83) * 0.61 + (far ? 1.41 : 0);
      const xx = x + u * r;
      const zz = z + v * r;
      if (!far) {
        rod(bark, [x + dx, h * 0.53 + i * 0.14, z + dz], [xx, y, zz], 0.12, 0.04);
      }
      const span = (far ? 6.8 : 4.48) + rng() * 1.6;
      for (let n = 0; n < (far ? 2 : 3); n++) {
        put(
          new T.PlaneGeometry(span, span)
            .rotateZ(rng() * pi)
            .rotateX((rng() - 0.58) * 1.91)
            .rotateY(t + 1.2 * n)
            .translate(xx, y + 0.73, zz),
          leaves,
        );
      }
      if (weep) {
        const l = Math.min(y - 1.65, 3.09 + rng() * 2.18);
        put(
          new T.PlaneGeometry(3.55, l).rotateY(pi / 2 - t).translate(xx + u * 0.61, y - l / 2 + 0.48, zz + v * 0.61),
          willow,
        );
      }
    }
    if (!far) {
      shrub(x, z, 0.94, seed % 3 === 0);
      if (seed % 2 === 0) shrub(x - 0.81, z + 0.47, 0.75, true);
    }
    if (!far) for (let j = 0; j < 3; j++) {
        const a = j * 2.42;
        put(
          new T.PlaneGeometry(2.13, 1.15)
            .rotateZ(0.61)
            .rotateY(a)
            .translate(x + 0.5 * Math.sin(a), 0.41, z + 0.5 * Math.cos(a)),
          leaves,
        );
      }
  }
  for (const [i, [x, z]] of copses.entries()) {
    if (i % 5 === 2 || i === 3 || i === 37) blossom(x, z, 1.24 + rng() * 0.25, 0.56 + rng() * 0.25);
    else tree(x, z, i);
  }
  for (const [i, [x, z, w, d, h]] of boulders.entries()) {
    const g = new T.IcosahedronGeometry(1, 1).rotateY(i * 3.1).rotateZ(i * 1.23);
    const p = g.getAttribute('position');
    // Eroded limestone with a broken crown. Deform duplicate vertices
    // by position, not by index, so adjacent triangles remain watertight.
    for (let j = 0; j < p.count; j++) {
      const a = p.getX(j);
        const b = p.getY(j);
        const c = p.getZ(j);
      const noise = 0.91 + 0.12 * Math.sin(a * 6 + b * 9 + c * 5 + i * 2);
      p.setXYZ(j, noise * a + b * 0.09, Math.min(0.91, b * (noise + 0.09) + 0.06 * c), c * noise + 0.05 * a);
    }
    g.computeVertexNormals();
    shrub(x - w * 0.37, z + d * 0.24, 0.83, i % 2 === 0);
    if (w > 2) shrub(x + w * 0.45, z - d * 0.21, 0.63, true);
    put(g.scale(w * 0.58, h * 0.69, d * 0.58).translate(x, h * 0.35, z), stonePalette[2 + (i % 3)]);
    put(
      new T.IcosahedronGeometry(1, 0).scale(0.46 * w, h * 0.21, d * 0.29).translate(x - 0.32 * w, 0.22, z + 0.26 * d),
      green[i % 4],
    );
  }
  // Narrow granite coping follows the exact water polygon. Small
  // plant clumps replace an ankle-height rail on clear shooting lanes.
  for (const loop of ponds) for (const [i, [x, z]] of loop.entries()) {
      const [u, v] = loop[(i + 1) % loop.length];
      const n = Math.ceil(Math.hypot(u - x, v - z) / 1.4);
      for (let j = 0; j < n; j++) {
        const step = (j + 0.5) / n;
        const a = x + (u - x) * step;
        const b = z + (v - z) * step;
        if (bridgeAt(a, b)) continue;
        cube(
          stonePalette[(j + i) % 5],
          a,
          0.014,
          b,
          Math.hypot(u - x, v - z) / n - 0.014,
          0.12,
          0.36,
          Math.atan2(z - v, u - x),
        );
        if (hedge() < 0.51) shrub(a, b, 0.44 + hedge() * 0.41, hedge() < 0.17);
        if (rng() < 0.48) continue;
        for (let p = 0; p < 2; p++) {
          const t = rng() * pi;
          const h = 0.13 + 0.34 * rng();
          put(
            new T.IcosahedronGeometry(1, 0)
              .rotateY(t)
              .scale(0.46, h, 0.32)
              .translate(a + Math.cos(t) * 0.19, 0.018, b + Math.sin(t) * 0.19),
            stonePalette[1 + ((i + p) % 4)],
          );
        }
        put(
          new T.PlaneGeometry(1.3, 0.82)
            .rotateZ(0.8)
            .rotateY(i + j)
            .translate(a, 0.36, b),
          leaves,
        );
      }
    }
  for (const [x, z] of [
    [198, -132],
    [206, -127],
    [202, -137],
    [189, -246],
    [193, -227],
    [199, -214],
    [206, -193],
    [215, -190],
    [234, -176],
    [202, -155],
    [227, -168],
    [166, -259],
    [145, -245],
  ]) {
    for (let i = 0; i < 18; i++) {
      const a = x + (rng() - 0.5) * 3.3;
      const b = z + (rng() - 0.5) * 2.5;
      const r = 0.15 + rng() * 0.23;
      pole(green[i % 4], a, 0.016 + i * 0.001, b, 0.019, r);
      if (i % 5) continue;
      pole(green[3], a, 0, b, 0.22, 0.014);
      for (let l = 0; l < 5; l++) {
        const d = (2 * pi * l) / 5;
        put(
          new T.SphereGeometry(1, 5, 3)
            .scale(0.042, 0.13, 0.051)
            .rotateX(0.64)
            .rotateY(d)
            .translate(a + 0.064 * Math.sin(d), 0.235, b + 0.064 * Math.cos(d)),
          pink,
        );
      }
      pole(bud, a, 0.21, b, 0.06, 0.051);
    }
  }

  for (const [x, z] of benches) {
    for (const f of [-1, 1]) {
      cube(dark, x + f * 1.08, 0.22, z, 0.081, 0.44, 0.64);
      cube(dark, x + f * 1.08, 0.65, z - 0.31, 0.08, 0.63, 0.1);
    }
    for (let j = -1; j <= 1; j++) {
      cube(rail, x, 0.48, z + j * 0.219, 3.06, 0.074, 0.19);
      cube(wood, x, 0.749 + j * 0.155, z - 0.25, 3.08, 0.131, 0.08);
    }
  }
  // Silhouettes behind the boundary are scenery only, never pickups.
  for (let j = 0; j < outline.length - 3; j++) {
    const [x, z] = outline[j];
    const [u, v] = outline[j + 1];
    const r = Math.hypot(u - x, v - z);
    const yaw = Math.atan2(z - v, u - x);
    for (let p = 0; p < Math.ceil(r / 3.2); p++) {
      const t = (p + 0.5) / Math.ceil(r / 3.2);
      const xx = x + (u - x) * t;
      const zz = z + (v - z) * t;
      if (zz > -100 && xx > 189 && xx < 222) continue;
      const low = zz < -210 || (xx > 245 && zz < -190);
      const h = low ? 0.78 : 1.92;
      cube(low ? stone : brick, xx, h / 2, zz, r / Math.ceil(r / 3.2) + 0.021, h, 0.3, yaw);
      cube(tile, xx, h + 0.09, zz, r / Math.ceil(r / 3.2) + 0.031, 0.18, 0.54, yaw);
      if (p % 2 === 1 || p === 0) tree(xx - Math.sin(yaw) * 3.2, zz - Math.cos(yaw) * 3.2, p, true);
      shrub(xx - Math.sin(yaw) * 1.5, zz - Math.cos(yaw) * 1.5, 2.71 + hedge() * 1.23);
      for (let edge = 0; edge < 2; edge++) {
        const v0 = edge * 1.58 - 0.77;
        shrub(
          xx + Math.sin(yaw) * 0.46 + Math.cos(yaw) * v0,
          zz + Math.cos(yaw) * 0.46 - Math.sin(yaw) * v0,
          0.69 + hedge() * 0.26,
          edge === 0,
        );
      }
      cube(stone, xx, h * 0.58, zz, 0.37, h * 1.16, 0.37);
    }
  }
  for (const [x, z, dx, dz, n] of [
    [129, -224, 0, -1.65, 26],
    [131, -176, 1.64, 0, 16],
    [132, -207.4, 1.68, 0, 14],
    [163.9, -155, 0, 1.65, 27],
    [169, -152, 0, 1.51, 8],
    [178, -120, 0.93, 0, 4],
    [189.13, -120, 0.94, 0, 4],
    [176, -138, 0, 1.52, 9],
    [217, -113, 1.34, 0, 7],
    [226, -131, 0, 1.54, 7],
    [148, -224, 0.51, -1.41, 5],
    [171, -223, 1.05, -1.18, 4],
    [228, -202, 1.67, 0, 10],
    [233, -193, 1.66, 0, 9],
    [213, -137, 1.49, 0, 5],
    [170, -166, 1.52, 0, 7],
  ]) for (let i = 0; i < n; i++) shrub(x + dx * i, z + dz * i, 0.55 + hedge() * 0.42, i % 3 === 0);
  const apartment = basic('#d1dfe7', texture('balcony.png'));
  for (let i = 0; i < 10; i++) {
    const h = 11 + 4 * (i % 3);
    const z = -264 + i * 17;
    cube(ash, 286, h / 2, z, 16, h, 16.67);
    quad(apartment, 277.94, h / 2, z, 16.71, h, -pi / 2, 1, h / 17);
    if (i % 2 === 0) {
      const x = 160 + i * 10;
      cube(ash, x, 13, -309, 19.83, 26, 14);
      quad(apartment, x, 13, -301.95, 19.83, 26, 0, 1.1, 1.54);
    }
  }
  for (const [x, z] of pathLights) {
    cube(brick, x, 0.33, z, 0.26, 0.66, 0.26);
    cube(glow, x, 0.73, z, 0.267, 0.147, 0.267);
    cube(tile, x, 0.846, z, 0.295, 0.081, 0.295);
    pool(x, 0.051, z, 4.6, 4.6, '#ffbc56');
  }
  for (const [x, z, yaw, title, below] of trailSigns) {
    pole(wood, x, 0, z, 2.83, 0.092);
    pole(gold, x, 2.83, z, 0.15, 0.104, 0.055);
    const bx = x + Math.sin(yaw) * 0.14;
    const bz = z + Math.cos(yaw) * 0.14;
    board(title, bx, 2.43, bz, 2.38, 0.53, yaw, '#144c40', '#ffffce');
    board(below, bx, 1.79, bz, 2.38, 0.53, yaw, '#153f39', '#fbe3a6');
    pool(x, 0.03, z, 5, 5, '#ffe290');
  }
  cube(teal, 249.86, 1.14, -199, 0.66, 2.28, 3.38);
  board('柳湖东岸', 249.48, 1.68, -199, 3.04, 0.8, -pi / 2, '#19614e', '#f9e8a5');
  for (let j = 0; j < 4; j++) cube(pale, 249.47, 1.05 - j * 0.128, -199, 0.14, 0.035, 2.54);
}
