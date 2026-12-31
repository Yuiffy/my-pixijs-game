import * as T from 'three';
import { Point, clamp, ground, dinner, plates, pearlGoal, baskets, parcels, picnic, distance } from './island';
import { highTea, party } from './orders';
import { orchard } from './orchard';
import { Batch, tau, place, V } from './paint';
import { board, copper, cup, tart, objectShape } from './craft';
import { held, pearlSpot, gear, serving, dishClock, heatLeft, potClock, sideOfPot } from './things';
import { Trip, count, has, Hiker } from './walk';
import { freight, pearlCup, takeout, toastTogether, weighing, type Weight } from './meal-marks';
import { stampStands } from './stampstand';

const { sin, cos, PI } = Math;
const bark = 0x724433;
const wood = 0xb77342;
const trim = 0x5a372c;
const cream = 0xffedba;
const herb = 0x248a75;
const toast = 0xf1ba70;
const orange = 0xff732f;
const red = 0xcd4427;
const vermilion = 0xef4325;

const gold = 0xffbd3b;
const at = (p: Point) => ground(p.x, p.z);
export function table(b: Batch, x: number, y: number, z: number, w: number, d: number, h = 1.04) {
  for (const side of [-1, 1]) {
    for (const j of [-1, 1]) {
      b.box(x + side * w * 0.4, y + h * 0.39 - 0.29, z + j * d * 0.39, 0.144, h + 0.58, 0.144, bark);
    }
  }
  const n = Math.ceil(w / 0.45);
  for (let i = 0; i < n; i++) {
    b.box(x + ((i + 0.5) / n - 0.5) * w, y + h - 0.086, z, w / n - 0.008, 0.165, d, i % 2 ? wood : 0xc6814e);
  }
  b.box(x, y + h - 0.22, z, w * 0.86, 0.151, d * 0.93, bark);
}
function canopy(b: Batch, x: number, y: number, z: number, w: number, d: number, c: number) {
  for (const side of [-1, 1]) {
    for (const j of [-1, 1]) {
      b.pole(x + side * (w / 2 - 0.49), y - 0.35, z + j * (d / 2 - 0.42), 3.45, 0.094, 0.094, bark, 7);
    }
    b.box(x, y + 2.89, z + side * (d / 2 - 0.26), w - 0.4, 0.21, 0.195, bark);
    for (let i = 0; i < 9; i++) {
      const dx = x + ((i + 0.5) / 9 - 0.5) * w;
      const col = i % 2 ? cream : c;
      b.box(dx, y + 3.26, z + side * d * 0.25, w / 9 + 0.006, 0.13, d * 0.538, col, 0, 0, side * 0.37);
      b.oval(dx, y + 2.86, z + side * d * 0.49, w / 17, 0.24, 0.114, col, 8, 4);
    }
  }
  b.box(x, y + 3.65, z, w + 0.28, 0.177, 0.22, bark);
}

// Like the orders across the gorge, these show the real models. Attach
// them to the place settings, not to the birds that follow the tart box.
function order(scene: T.Scene, m: T.Material, x: number, y: number, z: number, hot: boolean) {
  const w = hot ? 1.19 : 0.91;
  const h = hot ? 1.04 : 0.57;
  const puff = new Batch();
  puff.oval(0, 0, 0, w, h, 0.12, hot ? vermilion : 0xc7682b, 20, 7);
  puff.oval(0, 0, 0, w - 0.073, h - 0.067, 0.141, 0xfff8df, 20, 7);
  puff.oval(-0.146, -h, 0, 0.119, 0.114, 0.063, cream);
  puff.oval(-0.236, -h - 0.191, 0, 0.064, 0.066, 0.042, cream);
  const bubble = place(puff.mesh(m, scene), x, y, z);
  bubble.userData.billboard = true;
  const portion = hot ? objectShape(held('chicken'), true) : new Batch(true);
  if (!hot) for (const side of [-1, 1]) tart(portion, side * 0.333, -0.124, 0, 1.98);
  const dish = place(portion.mesh(m, bubble), 0, hot ? -0.171 : 0, -0.438);
  dish.geometry.rotateX(0.573);
  const s = hot ? 1.67 : 1;
  dish.scale.set(s, s, s * 0.29);
  const heart = new Batch();
  for (const side of [-1, 1]) heart.oval(side * 0.146, 0, 0, 0.221, 0.36, 0.132, 0xff5361, 10, 6, 0, -side * 0.69);
  const thanks = place(heart.mesh(m, scene), x, y, z);
  thanks.userData.billboard = true;
  let wasWaiting = false;
  let heartAt = -10;
  const update = (time: number, waiting: boolean, nearby: boolean, camera: T.Vector3, less: boolean) => {
    if (!nearby) {
      bubble.visible = false;
      thanks.visible = false;
      wasWaiting = false;
      return;
    }
    if (!waiting && wasWaiting) heartAt = time;
    wasWaiting = waiting;
    // A seated bird can be between the third-person camera and the cook.
    // Don't let a close-up miniature obscure the real serving counter.
    const size = clamp((camera.distanceTo(bubble.position) - (hot ? 1.16 : 2.15)) / 2.17);
    bubble.visible = waiting && size > 0.02;
    bubble.scale.setScalar(size);
    bubble.position.y = y + (less ? 0 : sin(time * 2.17 + z) * 0.077);
    const age = time - heartAt;
    thanks.visible = !waiting && age >= 0 && age < 2.8;
    thanks.position.y = less ? y : y - 0.19 + 0.13 * age + 0.09 * sin(5 * age);
    thanks.scale.setScalar(size * clamp((2.8 - age) * 2));
  };
  return { bubble, update };
}

function teaShop(scene: T.Scene, b: Batch, m: T.Material) {
  const x = -5.72;
  const z = 10.93;
  const y = ground(x, z);
  table(b, x, y, z, 4.24, 3.7);
  canopy(b, x, y, z, 5.13, 4.31, 0xee6335);
  b.box(x, y + 0.47, z, 4.01, 1, 3.63, herb);
  b.box(x, y + 1.2, z + 1.26, 3.71, 0.4, 0.63, bark);
  b.box(x, y + 1.78, z + 1.64, 4.3, 1.49, 0.26, 0x236655);
  for (let i = 0; i < 5; i++) {
    cup(b, x - 1.3 + 0.58 * i, y + 1.041, z - 1.46, 0.61, i > 2);
    if (i < 4) {
      cup(b, x + 1.86, y + 1.06, z - 0.73 + 0.69 * i, 0.64, i >= 2);
    }
  }
  cup(b, x - 0.61, y + 3.53, z, 2.05, false);
  cup(b, x + 0.81, y + 3.49, z, 1.6, true);
  const receipt = board(scene, x, y + 2.38, z - 2.273, 4.01, 1.055, '山口茶水铺', '山顶野餐 · 取餐号 699', '#21604a');
  board(scene, x + 2.283, y + 1.97, z, 3.53, 0.85, '奶茶  ·  鲜橙果茶', '', '#be532e', PI / 2);
  const bp = ground(pearlSpot.x, pearlSpot.z);
  b.pole(pearlSpot.x - 1.27, bp - 0.26, pearlSpot.z, 1.16, 0.55, 0.6, 0x93583f, 9);
  b.pole(pearlSpot.x - 1.27, bp + 0.6, pearlSpot.z, 0.068, 0.616, 0.61, 0x394757);
  const giant = objectShape(held('pearl')).mesh(m, scene);
  place(giant, pearlSpot.x - 1.27, bp + 1.36, pearlSpot.z);
  const targetY = at(pearlGoal);
  b.pole(-8, targetY - 0.13, 20, 2.79, 1.11, 1.62, 0xe09850, 17);
  b.pole(-8, targetY + 0.48, 20, 1.57, 1.249, 1.546, cream, 17);
  b.pole(-8, targetY + 2.61, 20, 0.247, 1.78, 1.78, herb, 17);
  b.pole(-8, targetY + 2.83, 20, 0.034, 1.575, 1.575, 0xb27238, 17);
  b.tube([-9.15, targetY + 2.16, 20.81], [-10.41, targetY + 5.44, 20.3], 0.194, 0.194, red);
  for (let j = 0; j < 13; j++) {
    const a = (j / 13) * tau;
    b.oval(-8 + sin(a) * 1.25, targetY + 0.34, 20 + cos(a) * 1.25, 0.235, 0.229, 0.217, 0x472139, 7, 5);
  }
  const sign = board(scene, -8, targetY + 1.414, 18.46, 2.134, 1.03, '第 700 杯', '还差一颗珍珠', '#a64a2e');
  let made = false;
  sign.emblem((ctx, h) => pearlCup(ctx, h, made));
  const ring = new Batch();
  for (let j = 0; j < 24; j++) {
    const a = (j / 24) * tau;
    const c = ((j + 1) / 24) * tau;
    ring.tube(
      [-8 + sin(a) * 1.87, targetY + 3.52, 20 + cos(a) * 1.87],
      [-8 + sin(c) * 1.87, targetY + 3.52, 20 + cos(c) * 1.87],
      0.082,
      0.082,
      j % 2 ? cream : orange,
      5,
    );
  }
  const rim = ring.mesh(m, scene);
  let num = 699;
  return (t: Trip) => {
    if (num !== t.cups) {
      num = t.cups;
      receipt.draw('山口茶水铺', `山顶野餐 · 取餐号 ${num}`);
    }
    giant.position.y = bp + 1.42 + sin(t.elapsed * 2) * 0.084;
    rim.position.y = sin(t.elapsed * 2.5) * 0.1;
    rim.visible = !has(t.drafted, 0);
    if (made !== !rim.visible) {
      made = !rim.visible;
      sign.draw('第 700 杯', made ? '满杯，开喝！' : '还差一颗珍珠');
    }
  };
}
function eggShop(scene: T.Scene, b: Batch, m: T.Material) {
  const x = -8.1;
  const z = 124.4;
  const y = ground(x, z);
  b.pole(x, y - 0.71, z + 0.214, 4.6, 0.166, 0.155, bark);
  b.box(x, y + 3.26, z, 4.2, 0.17, 0.24, trim);
  for (const k of [-1, 1]) {
    b.box(x + k * 0.85, y + 1.72, z, 1.47, 2.89, 0.31, 0xbd8051, 0, -k * 0.09);
    b.box(x + k * 1.49, y + 2.01, z, 0.64, 2.22, 0.52, 0x955734, 0, k * 0.34);
    b.box(x + k * 0.38, y + 2.67, z - 0.197, 0.51, 1.29, 0.092, 0xeab978, 0, -k * 0.43);
    b.box(x + k * 0.892, y + 1.41, z - 0.229, 1.03, 0.57, 0.198, 0xe3a65f, 0, k * 0.08);
    for (let j = 0; j < 4; j++) {
      tart(b, x + k * (0.494 + 0.264 * j), y + 1.622, z - 0.387, 1.06);
    }
  }
  const box = place(objectShape(held('tarts', 8), true).mesh(m, scene), x, y + 3.89, z);
  box.scale.setScalar(3.47);
  box.rotation.x = 0.84;
  board(scene, x, y + 4.08, z - 1.138, 5.85, 1.37, '风衣蛋挞铺', '零下两度，四位客人', '#924432');
  board(scene, x, y + 0.681, z - 0.332, 2.73, 0.68, '一人两个，正好八个', '', '#72402b');
  const trays = plates.map(({ x: px, z: front }, i) => {
    const pz = front + 1.48;
    const h = ground(px, pz);
    table(b, px, h, pz, 1.72, 1.05, 0.762);
    b.pole(px, h + 0.751, pz, 0.036, 0.55, 0.67, gold, 16);
    b.pole(px, h + 0.786, pz, 0.022, 0.622, 0.623, cream, 16);
    for (const k of [-1, 1]) {
      b.pole(px + 0.262 * k, h + 0.808, pz, 0.012, 0.219, 0.219, 0x9c5626, 10);
    }
    b.box(px, h + 0.53, pz + 0.83, 1.08, 0.171, 0.73, 0xa26037);
    for (const k of [-1, 1]) {
      b.pole(px + k * 0.433, h - 0.25, pz + 0.921, 1.54, 0.069, 0.068, bark);
    }
    b.box(px, h + 1.09, pz + 0.95, 1.04, 0.371, 0.11, [herb, red, orange, herb][i]);
    const servingTray = new Batch();
    for (const k of [-1, 1]) {
      tart(servingTray, px + 0.262 * k, h + 0.82, pz, 1.65);
    }
    const ask = order(scene, m, px + (i < 2 ? 0.23 : -0.24), h + (i < 2 ? 2.94 : 3.43), pz + 0.49, false);
    return { tray: servingTray.mesh(m, scene), ask };
  });
  return (t: Trip, me: Hiker, camera: T.Vector3, less: boolean) => {
    const nearby = distance(me.body, plates[0]) < 24;
    trays.forEach(({ tray, ask }, i) => {
      tray.visible = has(t.plates, i);
      // One request per pair of tables, so the two rows never stack
      // four copies of the same dish in the player's line of sight.
      const other = (i + 2) % 4;
      const closest = has(t.plates, other) || distance(me.body, plates[i]) <= distance(me.body, plates[other]);
      ask.update(t.elapsed, !tray.visible && !has(t.drafted, 1), nearby && (tray.visible || closest), camera, less);
    });
  };
}
function potShop(scene: T.Scene, b: Batch, m: T.Material) {
  const y = ground(6, 303.7);
  table(b, 6, y - 0.24, 303.7, 4.88, 3.28);
  copper(b, 6, y + 0.8, 303.7, 3.85, false);
  const lid = new Batch();
  lid.pole(0, 0, 0, 0.16, 1.73, 1.672, 0x3e897a, 20);
  lid.pole(0, 0.16, 0, 0.54, 1.672, 0.45, 0x72ae91, 20);
  lid.pole(0, 0.7, 0, 0.13, 0.31, 0.32, bark);
  const roof = place(lid.mesh(m, scene), 6, y + 1.94, 303.7);
  const pads = [-1, 1].map((k) => {
    const x = 6 + k * 4.2;
    const h = ground(x, 301);
    const color = k === 1 ? 0x359a89 : 0xf98b32;
    b.pole(x, h - 0.56, 301, 0.645, 2.41, 2.38, color, 24);
    b.pole(x, h + 0.081, 301, 0.021, 2.09, 2.1, cream, 24);
    b.pole(x, h + 0.096, 301, 0.034, 1.92, 1.91, color, 24);
    // Pressed bird tracks on the tread and a copper line to the pot.
    for (const s of [-1, 1]) {
      const toe = x + s * 0.527;
      b.pole(toe, h + 0.13, 300.71, 0.012, 0.246, 0.246, cream, 9);
      for (let j = -1; j <= 1; j++) {
        b.tube(
          [toe, h + 0.135, 300.76],
          [toe + 0.337 * j, h + 0.135, 301.29 - Math.abs(j) * 0.118],
          0.139,
          0.093,
          cream,
        );
      }
    }
    const line: V[] = [
      [x - 1.83 * k, h + 0.07, 301],
      [6 + k * 1.57, h + 0.07, 301],
      [6 + k * 1.57, h + 0.51, 302.12],
    ];
    const active = new Batch(true);
    for (let i = 0; i < 2; i++) {
      b.tube(line[i], line[i + 1], 0.133, 0.133, bark);
      active.tube(line[i], line[i + 1], 0.145, 0.145, gold);
    }
    const edge = (i: number): V => [x + sin((i * tau) / 24) * 2.05, h + 0.124, 301 + cos((i * tau) / 24) * 2.05];
    for (let i = 0; i < 24; i++) active.tube(edge(i), edge(i + 1), 0.158, 0.158, gold, 5, false);
    b.pole(x, h - 0.08, 303.93, 3.04, 0.116, 0.1, bark);
    table(b, x, h - 0.01, 303.19, 1.37, 1.01, 1.29);
    const coconut = objectShape(held(k === 1 ? 'milk' : 'soup')).mesh(m, scene);
    coconut.scale.setScalar(2.64);
    place(coconut, x, h + (k === 1 ? 1.899 : 1.504), 303.187);
    board(scene, x, h + 3.01, 303.16, 3.46, 1.04, k === 1 ? '喝椰奶' : '吃椰子鸡', '', k === 1 ? '#186251' : '#b04929');
    return active.mesh(m, scene);
  });
  for (const k of [-1, 1]) {
    b.pole(6 + k * 3.4, y - 1, 305.2, 6.23, 0.1, 0.1, bark);
  }
  const prompt = `两边同时压住 ${potClock} 秒`;
  const pair = '至少一只鸟 · 另一边可放东西';
  const score = board(scene, 6, y + 4.86, 305.064, 8.26, 1.78, prompt, pair, '#184d4a');
  b.box(6, y + 3.77, 305.2, 3.81, 0.49, 0.171, toast);
  b.box(6, y + 3.77, 305.099, 3.72, 0.412, 0.051, trim);
  const steam = new Batch();
  for (let i = 0; i < 10; i++) {
    const dx = 6 + (i - 4.5) * 0.359;
    b.box(dx, y + 3.77, 305.066, 0.296, 0.294, 0.032, 0x8a573e);
    steam.box(dx, y + 3.77, 305.041, 0.296, 0.294, 0.047, gold);
  }
  const gauge = steam.mesh(m, scene);
  const total = gauge.geometry.getAttribute('position').count;
  let text = '';
  const weights: Weight[] = [null, null];
  let example: Weight = 'milk';
  let done = false;
  score.emblem((ctx, height) => weighing(ctx, height, weights, example, done));
  return (t: Trip, me: Hiker) => {
    if (Math.abs(me.body.z - 303) > 152) return;
    done = has(t.drafted, 2);
    weights[0] = t.crowd[0] ? 'bird' : null;
    weights[1] = t.crowd[1] ? 'bird' : null;
    example = me.hand?.item === 'soup' ? 'soup' : 'milk';
    // The server counts players in crowd, but also accepts any settled
    // object as a counterweight. Share the exact trigger footprint.
    for (const drop of t.drops) {
      if (done || (weights[0] && weights[1])) break;
      if (drop.born + drop.duration > t.elapsed) continue;
      const side = sideOfPot(drop);
      if (side !== -1 && !weights[side]) weights[side] = drop.item === 'soup' || drop.item === 'milk' ? drop.item : 'other';
    }
    // Two dropped objects alone don't count. Leave a footprint open
    // until a bird steps onto either side, as required by pollPot.
    if (!done && weights[0] && weights[1] && !weights.includes('bird')) weights[0] = null;
    pads[0].visible = done || !!weights[0];
    pads[1].visible = done || !!weights[1];
    const n = `锅边 ${t.crowd[0]} 人    ·    椰奶 ${t.crowd[1]} 人`;
    const state = `${n}/${weights}/${example}/${done}`;
    if (state !== text) {
      score.draw(done ? '开锅啦！' : prompt, done ? n : pair);
      text = state;
    }
    const lift = t.soupSince < 0 ? 0 : clamp((t.elapsed - t.soupSince) / potClock);
    gauge.geometry.setDrawRange(0, done ? total : Math.ceil(lift * 10) * (total / 10));
    roof.position.y = y + 1.94 + (done ? 0.51 : 0.076 * lift * (1 + sin(t.elapsed * 24)));
    roof.rotation.z = done ? -0.27 : 0.08 * lift * sin(t.elapsed * 23);
    roof.position.x = 6 + (done ? 1.34 : 0);
  };
}
function parasol(b: Batch, x: number, y: number, z: number) {
  b.pole(x, y - 0.8, z, 6.69, 0.092, 0.078, bark);
  const apex: V = [x, y + 5.96, z];
  const rim = (angle: number, dy: number): V => [x + 3.68 * sin(angle), y + 4.83 + dy, z + 3.68 * cos(angle)];
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const next = ((i + 1) * tau) / 12;
    const c = i % 2 ? vermilion : 0xffefc7;
    b.tri(apex, rim(a, 0), rim(next, 0), c, [x, y, z]);
    // Folded, scalloped valance so it's recognisable from below the hill.
    b.quad(rim(a, 0), rim(next, 0), rim(next, -0.19), rim(a, -0.19), c, apex);
    const mid = (a + next) / 2;
    b.tri(rim(a, -0.19), rim(next, -0.19), [x + 3.55 * sin(mid), y + 4.42, z + 3.55 * cos(mid)], c, apex);
    b.tube([x, y + 4.219, z], rim(a, -0.04), 0.054, 0.027, toast, 5, false);
  }
  b.pole(x, y + 5.88, z, 0.29, 0.428, 0.148, gold);
  b.oval(x, y + 6.318, z, 0.249, 0.302, 0.249, gold);
}

// The food stays hot through a hand-off. Use the original cooking time
// and a fixed mesh with a shrinking draw range, no texture uploads.
function warmth(m: T.Material, bubble: T.Mesh) {
  const ticks = new Batch();
  const track = new Batch();
  const start = (i: number, r: number): V => {
    const a = (i * tau) / dishClock;
    return [sin(a) * 1.21 * r, cos(a) * 1.067 * r, -0.041];
  };
  for (let i = 0; i < dishClock; i++) {
    track.quad(start(i, 0.978), start(i, 1.16), start(i + 1, 1.16), start(i + 1, 0.978), trim);
    ticks.quad(
      start(i, 1.017),
      start(i, 1.128),
      start(i + 0.88, 1.128),
      start(i + 0.88, 1.017),
      i < 5 ? 0xff7044 : 0xffdf57,
    );
  }
  const backing = place(track.mesh(m, bubble), 0, 0, 0.038);
  const time = ticks.mesh(m, bubble);
  const steam = new Batch();
  for (const dx of [-0.35, 0, 0.35]) {
    const curl = (a: number): V => [dx + 0.042 * sin(a * 1.47), 0.353 + a * 0.091, -0.224];
    for (let i = 0; i < 4; i++) steam.tube(curl(i), curl(i + 1), 0.04, 0.035, vermilion, 5, false);
  }
  const hot = steam.mesh(m, bubble);
  return (now: number, remaining: number | null) => {
    backing.visible = remaining !== null;
    time.visible = remaining !== null && remaining > 0;
    if (remaining !== null) time.geometry.setDrawRange(0, 6 * Math.ceil(clamp(remaining, 0, dishClock)));
    hot.position.y = 0.046 * sin(now * 4);
  };
}

function kitchen(scene: T.Scene, b: Batch, m: T.Material) {
  const x = 6;
  const z = 448;
  const y = ground(x, z);
  const pine = 0x135451;
  // A street-facing restaurant, woven pendants and a fan of peacock feathers.
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      b.pole(x + k * 4.18, y - 2, z + 2.9 * j, 6.62, 0.195, 0.186, wood);
      b.pole(x + k * 4.18, y + 0.23, z + 2.9 * j, 0.42, 0.25, 0.25, red);
    }
    for (let i = 0; i < 2; i++) {
      const w = 6.9 - i * 1.68;
      const h = y + 4.94 + i * 1.14;
      b.box(x, h, z + k * w * 0.27, 10.7 - i * 2, 0.36, w * 0.601, pine, 0, 0, k * 0.36);
      b.box(x, h - 0.57, z + k * w * 0.54, 10.9 - i * 2, 0.215, 0.25, gold);
      for (let j = -5; j <= 5; j++) {
        b.box(
          x + j * (0.98 - 0.182 * i),
          h + 0.224,
          z + k * w * 0.27,
          0.14,
          0.176,
          w * 0.602,
          0x387969,
          0,
          0,
          k * 0.36,
        );
      }
    }
    b.box(x + k * 4.19, y + 2, z + 1.4, 0.17, 4.23, 3.15, herb);
    for (let i = 0; i < 9; i++) {
      b.pole(x + k * 4.05, y - 0.47, z + 0.014 + i * 0.34, 4.61, 0.053, 0.058, toast);
    }
  }
  b.box(x, y + 1.6, z + 3.06, 8.45, 5, 0.22, 0x28625c);
  b.box(x, y + 6.73, z, 9, 0.38, 0.53, 0xd79947);
  for (let j = -8; j <= 8; j++) {
    const a = j * 0.164;
    const dx = sin(a);
    const dz = cos(a);
    b.tube([x, y + 1.03, z + 2.79], [x + dx * 3.36, y + 1.01 + 3 * dz, z + 2.69], 0.064, 0.098, 0xe2bb52);
    b.oval(x + dx * 3.36, y + 1.01 + 3 * dz, z + 2.68, 0.271, 0.504, 0.136, j % 2 ? herb : 0x81be8b, 9, 5, 0, -a);
    b.oval(x + dx * 3.36, y + 1.01 + 3 * dz, z + 2.54, 0.16, 0.202, 0.077, 0x176083);
  }
  b.box(x, y + 3.276, z - 3.176, 8.3, 0.14, 0.198, bark);
  for (let i = -3; i <= 3; i++) {
    b.pole(x + i * 1.14, y + 2.94, z - 2.86, 1.4, 0.024, 0.024, trim, 4);
    b.oval(x + i * 1.14, y + 2.88, z - 2.86, 0.339, 0.356, 0.358, i % 2 ? 0xec6a23 : 0xf7b739, 9, 6);
    b.pole(x + i * 1.14, y + 2.49, z - 2.86, 0.11, 0.148, 0.15, red);
  }
  table(b, x, y, z - 0.05, 6.7, 3.2, 1.14);
  copper(b, x, y + 1.175, z - 0.27, 3.19, true);
  for (const j of [-1, 1]) {
    copper(b, x + j * 2.5, y + 1.155, z - 0.74, 1.42, true);
    for (let i = 0; i < 6; i++) {
      b.pole(x + 2.536 * j, y + i * 0.09 + 1.175, z + 0.91, 0.132, 0.16, 0.31, cream);
    }
  }
  const delivery = `油焖鸡 · ${dishClock} 秒送到红白伞桌`;
  const fascia = board(scene, x - 1.52, y + 4.74, z - 4.03, 3.667, 1.09, '火烧云傣家菜馆', delivery, '#155145');
  fascia.emblem(takeout);
  // Lanterns leave a trail among the maples, visible from both sides of the counter.
  let old: [number, number, number] | undefined;
  const lamps: V[] = [];
  for (const [dx, dz] of [
    [7.8, 442.1],
    [14, 442.9],
    [19, 448],
    [26, 451],
    [32, 454],
    [38.1, 459.1],
    [40.8, 462.8],
    [40.48, 467.7],
  ]) {
    const dy = ground(dx, dz);
    const top: [number, number, number] = [dx, dy + 3.71, dz];
    if (old) {
      b.tube(old, top, 0.036, 0.032, bark, 4, false);
    }
    b.pole(dx, dy - 0.4, dz, 4.37, 0.075, 0.072, bark);
    b.oval(dx, dy + 3.11, dz, 0.491, 0.66, 0.491, 0xf23c21, 9, 7);
    for (const j of [-1, 1]) {
      b.pole(dx, dy + 3.068 + j * 0.536, dz, 0.107, 0.34, 0.34, gold);
    }
    b.pole(dx, dy + 2.07, dz, 0.44, 0.107, 0.058, orange, 6);
    lamps.push([dx, dy + 3.11, dz]);
    old = top;
  }
  // Only two temporary meshes travel down the strand, and only for
  // someone carrying a warm pot. No extra state sent to the server.
  const glow = new Batch();
  glow.oval(0, 0, 0, 0.54, 0.696, 0.54, 0xffdf53, 9, 7);
  glow.pole(0, -0.127, 0, 0.254, 0.543, 0.543, 0xfff7b2, 9);
  const wave = [glow.mesh(m, scene), glow.mesh(m, scene)];
  const h = at(dinner);
  table(b, dinner.x, h, 470, 4.16, 2.28, 1.151);
  parasol(b, dinner.x, h, 470.84);
  const sign = board(scene, dinner.x, h + 4.54, 467.07, 3.43, 0.87, '等一份油焖鸡', '趁热摆进盘子里', '#b9332b');
  // Offset the empty platter and the customer so the carrier doesn't
  // hide either one while standing in front of the counter.
  const px = dinner.x - 0.99;
  const gx = dinner.x + 1.08;
  b.box(px, h + 1.159, 470, 1.936, 0.031, 2.248, vermilion);
  b.pole(px, h + 1.17, 470, 0.092, 0.781, 0.943, gold, 18);
  b.pole(px, h + 1.259, 470, 0.031, 0.864, 0.87, cream, 18);
  b.pole(px, h + 1.289, 470, 0.011, 0.656, 0.66, 0xaa5936, 16);
  b.pole(gx, h - 0.426, 471.42, 1.137, 0.658, 0.608, wood);
  b.pole(gx, h + 0.71, 471.42, 0.182, 0.734, 0.71, red);
  for (const k of [-1, 1]) b.tube([gx + k * 0.091, h + 1.203, 469.35], [gx + k * 0.131, h + 1.203, 470.47], 0.031, 0.052, bark);
  const { body, expressions } = party(0, m, scene);
  body.scale.setScalar(1.07);
  const ask = order(scene, m, px + 0.12, h + 3.026, 469.92, true);
  const heat = warmth(m, ask.bubble);
  const dish = place(objectShape(held('chicken')).mesh(m, scene), px, h + 1.465, 470);
  dish.scale.setScalar(1.813);
  let served = false;
  return (t: Trip, me: Hiker, camera: T.Vector3, less: boolean) => {
    dish.visible = has(t.drafted, 3);
    const now = t.elapsed;
    const nearby = distance(me.body, dinner) < 59;
    body.visible = nearby;
    const phase = less ? 0 : now * 2.84;
    const hop = dish.visible ? 0.23 * Math.max(0, sin(phase * 1.5)) : 0.026 * sin(phase);
    place(body, gx, h + 0.64 + hop, 471.42);
    body.rotation.y = PI + 0.36 + 0.137 * sin(phase);
    body.rotation.z = dish.visible ? 0.122 * sin(phase) : 0;
    expressions[0].visible = !dish.visible;
    expressions[1].visible = dish.visible;
    ask.update(now, !dish.visible, nearby, camera, less);
    const remaining = me.hand?.item === 'chicken' ? heatLeft(t, me.hand) : null;
    heat(less ? 0 : now, remaining);
    const step = remaining === null ? 0 : (dishClock - remaining) * 3.77;
    for (let i = 0; i < wave.length; i++) {
      const index = (Math.floor(Math.max(0, step)) + lamps.length + 2 - i) % (lamps.length + 2);
      const o = wave[i];
      o.visible = !less && nearby && remaining !== null && remaining >= 0 && index < lamps.length;
      if (o.visible) {
        place(o, ...lamps[index]);
        o.scale.setScalar(1 + 0.126 * sin(((step % 1) + i) * PI * 0.5));
      }
    }
    if (served !== dish.visible) {
      served = dish.visible;
      sign.draw(served ? '油焖鸡已上桌' : '等一份油焖鸡', served ? '谢谢款待！' : '趁热摆进盘子里');
    }
  };
}

export function balloon(b: Batch, x: number, y: number, z: number, s: number, color: number) {
  b.oval(x, y + s * 3.19, z, 1.31 * s, 1.54 * s, 1.31 * s, color, 16, 9);
  b.pole(x, y + 1.58 * s, z, 0.54 * s, 0.36 * s, 0.925 * s, color, 15);
  b.pole(x, y + 1.56 * s, z, 0.18 * s, 0.4 * s, 0.51 * s, cream, 15);
  b.pole(x, y + 3.016 * s, z, 0.43 * s, 1.327 * s, 1.316 * s, cream, 16);
  b.pole(x, y + s * 0.32, z, s * 0.79, 0.461 * s, 0.55 * s, wood, 8);
  b.pole(x, y + s * 1.03, z, 0.117 * s, 0.612 * s, 0.61 * s, trim, 8);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      b.tube(
        [x + i * 0.373 * s, y + s * 0.93, z + j * 0.373 * s],
        [x + i * 0.524 * s, y + s * 2.17, z + j * 0.524 * s],
        0.027 * s,
        0.027 * s,
        bark,
        4,
      );
    }
  }
}

export function provisions(parent: T.Scene, m: T.Material, compact = false) {
  const b = new Batch(compact);
  const shops = [
    teaShop(parent, b, m),
    eggShop(parent, b, m),
    potShop(parent, b, m),
    kitchen(parent, b, m),
    highTea(parent, m, b),
    orchard(parent, m, b),
  ];
  const trayY = at(picnic);
  table(b, -9, trayY, 680.2, 5.05, 2.15, 0.9);
  b.box(-9, trayY + 0.91, 680.2, 5.11, 0.036, 2.23, cream);
  for (let j = 0; j < 7; j++) {
    b.box(-11.28 + j * 0.74, trayY + 0.932, 680.2, 0.18, 0.015, 2.23, 0xe87651);
  }
  for (let i = -2; i <= 2; i++) {
    b.pole(-9 + i * 0.88, trayY + 0.94, 680.81, 0.049, 0.29, 0.29, 0xd99251, 12);
    for (let j = 0; j < 5; j++) {
      b.pole(
        -9 + i * 0.88 + cos(j * 1.26) * 0.203,
        trayY + 0.981,
        680.81 + sin(j * 1.26) * 0.203,
        0.028,
        0.044,
        0.044,
        bark,
        5,
      );
    }
  }
  const feast = board(parent, -9, trayY + 2.52, 681.36, 4.85, 1.394, '山顶野餐', '等你开饭', '#215246');
  feast.emblem(toastTogether);
  for (const k of [-1, 1]) b.pole(-9 + k * 1.945, trayY - 1, 681.52, 3.68, 0.11, 0.11, bark);
  const banquet = serving.map((item, i) => {
    const o = objectShape(held(item, 8)).mesh(m, parent);
    place(o, -11.03 + i * 0.799, trayY + 1.19, 679.97);
    o.scale.setScalar(0.82);
    return o;
  });
  // A sun-bleached stump or a lichen-covered rock at each find.
  const finds = gear.map((v) => {
    const { x, z } = v;
    const y = ground(x, z);
    const radio = v.item === 'radio';
    if (radio || v.item === 'horn') {
      b.pole(x, y - 0.51, z, 1.14, 0.728, 0.569, bark, 9);
      b.pole(x, y + 0.61, z, 0.041, 0.486, 0.509, 0xe0b780, 10);
    } else {
      b.oval(x, y - 0.12, z, 0.949, 0.801, 0.708, 0x79857b, 7, 5);
      b.oval(x + 0.61, y + 0.061, z + 0.19, 0.446, 0.284, 0.392, 0x87a252, 6, 4);
    }
    const o = objectShape(held(v.item)).mesh(m, parent);
    place(o, x, y + 1.202, z);
    o.rotation.y = -1;
    o.scale.setScalar(1.24);
    return o;
  });
  const balloons = baskets.map(({ x, z: front }) => {
    const z = front + 1.36;
    const y = ground(x, z);
    const a = new Batch();
    balloon(a, 0, 0, 0, 1.35, 0xf55a37);
    const o = place(a.mesh(m, parent), x, y, z);
    b.pole(x, y - 0.39, z, 1.15, 0.77, 0.81, trim, 10);
    b.pole(x, y + 0.68, z, 0.048, 0.55, 0.56, gold, 10);
    b.pole(x + 2.75, y - 0.51, z + 0.08, 2.7, 0.072, 0.072, bark);
    const dispatch = board(
      parent,
      x + 2.75,
      y + 1.71,
      z - 0.05,
      3.14,
      1.16,
      '猪鼻哨托运',
      '到站 · 雪线驿站',
      '#9d3f25',
    );
    dispatch.emblem((ctx, height) => freight(ctx, height, false));
    return o;
  });
  const depot = parcels[4];
  for (const pad of parcels) {
    const h = at(pad);
    b.pole(pad.x, h - 0.45, pad.z, 0.52, 0.842, 0.842, red, 9);
    b.pole(pad.x, h + 0.072, pad.z, 0.012, 0.738, 0.738, toast, 9);
    b.pole(pad.x, h + 0.084, pad.z, 0.016, 0.653, 0.653, trim, 9);
  }
  const dy = at(depot);
  for (const side of [-1, 1]) {
    b.pole(depot.x + side * 2.71, dy - 0.78, depot.z + 1.32, 4.21, 0.104, 0.091, bark);
  }
  const arrival = board(
    parent,
    depot.x,
    dy + 3.248,
    depot.z + 1.18,
    6.18,
    1.72,
    '猪鼻哨取件处',
    '山顶风大 · 余程请手提',
    '#a3422b',
  );
  arrival.emblem((ctx, height) => freight(ctx, height, true));
  const base = ground(0, 680);
  const panelWidth = 4.82;
  const spacing = (n: number) => Math.min(136, 472 / n);
  const guide = board(parent, 0, base + 2.466, 681.22, panelWidth, 1.33, '望鲸灯塔', '○  ○', '#205e63');
  guide.emblem((ctx, height, below) => {
    const list = below.match(/[○●]/g) || [];
    const step = spacing(list.length);
    for (let i = 0; i < list.length; i++) {
      ctx.save();
      ctx.translate(256 + (i - (list.length - 1) / 2) * step, height / 2);
      const scale = Math.min(1, step / 112);
      ctx.scale(scale, scale);
      ctx.strokeStyle = '#ffbaba';
      ctx.lineWidth = 7;
      ctx.fillStyle = list[i] === '○' ? '#28534d' : '#ff9b9f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 35, 0, 0, tau);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = list[i] === '○' ? '#ffd5ba' : '#792f39';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 18, 0, 8, 17, 0, 0, tau);
        ctx.fill();
      }
      ctx.restore();
    }
  });
  b.box(0, base + 0.89, 681.5, 2.82, 1.9, 0.72, 0x49636a);
  b.box(0, base + 2.466, 681.5, 4.878, 1.39, 0.5, 0x215454);
  b.box(0, base + 3.196, 681.5, 5.056, 0.117, 0.864, 0xddae5e);
  const sockets = parcels.map((_, i) => objectShape(held('snout', i), compact).mesh(m, parent));
  // A pair of nostrils in the stone echoes the whistle's outline even
  // before anybody has brought a prize here.
  const noseY = base + 0.943;
  b.oval(0, noseY, 681.08, 0.888, 0.593, 0.162, 0x79a8ac, 16, 8);
  for (const s of [-1, 1]) {
    b.oval(0.305 * s, noseY, 680.922, 0.149, 0.264, 0.043, 0x263e54, 10, 6);
  }
  const stamps = stampStands(parent, m, compact);
  b.zones(m, parent, 135);
  let before = -1;
  let toasted = -1;
  let cheerAt = -10;
  return (t: Trip, me: Hiker, camera: T.Vector3, less = false) => {
    shops.forEach((fn) => fn(t, me, camera, less));
    finds.forEach((o, i) => {
      o.visible = t.toolsAt[i] <= t.elapsed;
    });
    stamps(t, less);
    if (toasted !== t.toasts) {
      if (toasted >= 0 && t.toasts > toasted) cheerAt = t.elapsed;
      toasted = t.toasts;
    }
    banquet.forEach((o, i) => {
      o.visible = has(t.dishes, i);
      const age = t.elapsed - cheerAt - i * 0.075;
      o.position.y = trayY + 1.19 + (less || age < 0 || age > 0.5 ? 0 : 0.266 * sin(age * tau));
    });
    if (before !== t.sent * 8 + t.need) {
      // Align each placed whistle with its own recess. Optional extra
      // deliveries still fit after a team has filled all required slots.
      const capacity = Math.max(count(t.sent), t.need);
      const step = (panelWidth * spacing(capacity)) / 512;
      const scale = Math.min(1, step / 1.33);
      let n = 0;
      sockets.forEach((o, i) => {
        o.visible = has(t.sent, i);
        if (!o.visible) {
          return;
        }
        place(o, (n - (capacity - 1) / 2) * step, base + 3.247 + 0.37 * scale, 681.48);
        o.scale.setScalar(scale);
        n++;
      });
      const slots = Array.from({ length: capacity }, (_, i) => (i < n ? '●' : '○'));
      guide.draw('望鲸灯塔', `猪鼻哨  ${slots.join(' ')}`);
      before = t.sent * 8 + t.need;
    }
    if (!less && t.lit && t.elapsed - t.finish < 3) {
      sockets.forEach((o, i) => {
        const age = t.elapsed - t.finish - (i % 3) * 0.28;
        o.scale.y = o.scale.x * (age < 0 || age > 1.6 ? 1 : 1 - 0.24 * Math.abs(sin(age * 10.8)) * (1 - age / 1.6));
      });
    } else {
      for (const o of sockets) {
        o.scale.y = o.scale.x;
      }
    }
    balloons.forEach((o, i) => {
      const age = t.elapsed - t.delivery;
      const lift = i === t.lastBox && age < 13 ? Math.min(age, 13 - age) : 0;
      o.position.y = ground(baskets[i].x, baskets[i].z + 1.36) + 2.1 * lift + 0.145 * sin(t.elapsed * 1.34 + i);
      o.rotation.z = sin(t.elapsed * 0.92 + i) * 0.063;
    });
  };
}
