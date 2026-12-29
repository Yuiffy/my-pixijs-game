import * as T from 'three';
import { Point, clamp, ground, dinner, plates, pearlGoal, baskets, parcels, picnic, keepsakes } from './island';
import { highTea } from './orders';
import { orchard } from './orchard';
import { Batch, tau, place } from './paint';
import { board, copper, cup, tart, objectShape } from './craft';
import { held, pearlSpot, gear, serving } from './things';
import { Trip, has } from './walk';

const { sin, cos, PI } = Math;
const bark = 0x724433;
const wood = 0xb77342;
const trim = 0x5a372c;
const cream = 0xffedba;
const herb = 0x248a75;
const toast = 0xf1ba70;
const orange = 0xff732f;
const red = 0xcd4427;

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
  let made = false;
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
  board(scene, x, y + 4.08, z - 0.08, 5.85, 1.37, '风衣蛋挞铺', '零下两度，四位客人', '#924432');
  board(scene, x, y + 0.681, z - 0.332, 2.73, 0.68, '一人两个，正好八个', '', '#72402b');
  const trays = plates.map(({ x: px, z: front }, i) => {
    const pz = front + 1.48;
    const h = ground(px, pz);
    table(b, px, h, pz, 1.72, 1.05, 0.762);
    b.pole(px, h + 0.751, pz, 0.035, 0.48, 0.559, cream, 14);
    for (const k of [-1, 1]) {
      b.pole(px + 0.241 * k, h + 0.788, pz, 0.015, 0.176, 0.17, 0xbe8051, 8);
    }
    b.box(px, h + 0.53, pz + 0.83, 1.08, 0.171, 0.73, 0xa26037);
    for (const k of [-1, 1]) {
      b.pole(px + k * 0.433, h - 0.25, pz + 0.921, 1.54, 0.069, 0.068, bark);
    }
    b.box(px, h + 1.09, pz + 0.95, 1.04, 0.371, 0.11, [herb, red, orange, herb][i]);
    const servingTray = new Batch();
    for (const k of [-1, 1]) {
      tart(servingTray, px + 0.242 * k, h + 0.812, pz, 1.45);
    }
    return servingTray.mesh(m, scene);
  });
  return (t: Trip) => trays.forEach((o, i) => {
      o.visible = has(t.plates, i);
    });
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
  for (const k of [-1, 1]) {
    const x = 6 + k * 4.2;
    const h = ground(x, 301);
    const color = k === 1 ? 0x359a89 : 0xf98b32;
    b.pole(x, h - 0.56, 301, 0.645, 2.41, 2.38, color, 24);
    b.pole(x, h + 0.081, 301, 0.021, 2.09, 2.1, cream, 24);
    b.pole(x, h + 0.096, 301, 0.034, 1.92, 1.91, color, 24);
    b.pole(x, h - 0.08, 303.93, 3.04, 0.116, 0.1, bark);
    table(b, x, h - 0.01, 303.19, 1.37, 1.01, 1.29);
    const coconut = objectShape(held(k === 1 ? 'milk' : 'soup')).mesh(m, scene);
    coconut.scale.setScalar(2.64);
    place(coconut, x, h + (k === 1 ? 1.899 : 1.504), 303.187);
    board(scene, x, h + 3.01, 303.16, 3.46, 1.04, k === 1 ? '喝椰奶' : '吃椰子鸡', '', k === 1 ? '#186251' : '#b04929');
  }
  for (const k of [-1, 1]) {
    b.pole(6 + k * 3.4, y - 1, 305.2, 6.23, 0.1, 0.1, bark);
  }
  const score = board(scene, 6, y + 4.86, 305.064, 8.26, 1.78, '喜欢椰子鸡的站出来！', '0  ·  0', '#184d4a');
  let text = '';
  return (t: Trip) => {
    const n = `锅边 ${t.crowd[0]} 人    ·    椰奶 ${t.crowd[1]} 人`;
    if (n !== text) {
      score.draw('喜欢椰子鸡的站出来！', n);
      text = n;
    }
    const on = has(t.drafted, 2);
    const lift = t.soupSince < 0 ? 0 : clamp((t.elapsed - t.soupSince) / 1.65);
    roof.position.y = y + 1.94 + (on ? 0.51 : 0.076 * lift * (1 + sin(t.elapsed * 24)));
    roof.rotation.z = on ? -0.27 : 0.08 * lift * sin(t.elapsed * 23);
    roof.position.x = 6 + (on ? 1.34 : 0);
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
  b.box(x, y + 2.41, z - 3.176, 8.3, 0.176, 0.198, bark);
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
  board(scene, x, y + 4.18, z - 4.03, 6.68, 1.69, '火烧云傣家菜馆', '招牌 · 土司铜锅油焖鸡', '#155145');
  board(scene, x, y + 0.956, z - 1.779, 5.7, 1.012, '趁热送 · 东面红伞桌', '保温 22 秒', '#9e412a');
  // Lanterns leave a trail among the maples, visible from both sides of the counter.
  let old: [number, number, number] | undefined;
  for (const [dx, dz] of [
    [7.8, 442.1],
    [14, 442.9],
    [19, 448],
    [26, 451],
    [32, 454],
    [38.1, 459.1],
    [41.6, 463],
    [47.3, 466.8],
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
    old = top;
  }
  const h = at(dinner);
  table(b, dinner.x, h, 470, 4.16, 2.28, 1.151);
  b.pole(dinner.x, h, 470.84, 4.3, 0.087, 0.087, bark);
  b.pole(dinner.x, h + 3.64, 470.84, 1.08, 3.28, 0.12, 0xef4325, 13);
  b.pole(dinner.x, h + 3.45, 470.84, 0.195, 3.29, 3.28, cream, 13);
  const sign = board(scene, dinner.x, h + 2.53, 470.51, 4.51, 1.16, '等一份油焖鸡', '饭凉了，菜呢？', '#b9332b');
  const dish = objectShape(held('chicken')).mesh(m, scene);
  dish.scale.setScalar(2.31);
  place(dish, 45, h + 1.45, 469.74);
  let served = false;
  return (t: Trip) => {
    dish.visible = has(t.drafted, 3);
    if (served !== dish.visible) {
      served = dish.visible;
      sign.draw(served ? '最后一块留给我' : '等一份油焖鸡', served ? '再添一碗饭！' : '饭凉了，菜呢？');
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
  board(parent, -9, trayY + 2.52, 681.36, 5.64, 1.21, '山顶野餐', '等你开饭', '#215246');
  b.pole(-9, trayY - 1, 681.48, 3.68, 0.11, 0.11, bark);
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
    board(parent, x + 2.75, y + 1.71, z - 0.05, 3.14, 1.16, '猪鼻哨托运', '到站 · 雪线驿站', '#9d3f25');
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
  board(parent, depot.x, dy + 3.248, depot.z + 1.18, 6.18, 1.72, '猪鼻哨取件处', '山顶风大 · 余程请手提', '#a3422b');
  const guide = board(parent, 0, ground(0, 680) + 2.466, 681.35, 4.82, 1.33, '望鲸灯塔', '○  ○', '#205e63');
  guide.emblem((ctx, height, below) => {
    const list = below.match(/[○●]/g) || [];
    for (let i = 0; i < list.length; i++) {
      const x = 256 + (i - (list.length - 1) / 2) * 113;
      ctx.strokeStyle = '#ffbaba';
      ctx.lineWidth = 7;
      ctx.fillStyle = list[i] === '○' ? '#28534d' : '#ff9b9f';
      ctx.beginPath();
      ctx.ellipse(x, height / 2, 48, 35, 0, 0, tau);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = list[i] === '○' ? '#ffd5ba' : '#792f39';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + side * 18, height / 2, 8, 17, 0, 0, tau);
        ctx.fill();
      }
    }
  });
  b.box(0, ground(0, 680) + 0.89, 681.5, 2.82, 1.9, 0.72, 0x49636a);
  for (const side of [-1, 1]) {
    b.pole(side * 0.74, ground(0, 680) + 1.7, 681.5, 1.47, 0.168, 0.16, 0xc4a352);
  }
  const sockets = parcels.map((_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const g = objectShape(held('snout', i)).mesh(m, parent);
    const x = side * (0.743 + Math.floor(i / 2) * 1.16);
    if (i >= 2) {
      b.pole(x, ground(0, 680) + 1.98, 681.5, 0.96, 0.09, 0.09, 0xc4a352, 7);
    }
    return place(g, x, ground(0, 680) + 3.54, 681.38);
  });
  // A pair of nostrils in the stone echoes the whistle's outline even
  // before anybody has brought a prize here.
  const noseY = ground(0, 680) + 0.943;
  b.oval(0, noseY, 681.08, 0.888, 0.593, 0.162, 0x79a8ac, 16, 8);
  for (const s of [-1, 1]) {
    b.oval(0.305 * s, noseY, 680.922, 0.149, 0.264, 0.043, 0x263e54, 10, 6);
  }
  const stamps = keepsakes.map((p, i) => {
    const y = at(p);
    b.pole(p.x, y - 0.413, p.z, 1.2, 0.199, 0.174, bark, 6);
    b.box(p.x, y + 0.78, p.z, 0.952, 0.166, 0.754, toast);
    const a = new Batch();
    a.pole(0, 0, 0, 0.165, 0.318, 0.32, red, 8);
    a.pole(0, 0.15, 0, 0.2, 0.106, 0.188, wood);
    a.oval(0, 0.462, 0, 0.2, 0.193, 0.199, i % 2 ? gold : cream);
    return place(a.mesh(m, parent), p.x, y + 0.883, p.z);
  });
  b.zones(m, parent, 135);
  let before = -1;
  return (t: Trip) => {
    shops.forEach((fn) => fn(t));
    finds.forEach((o, i) => {
      o.visible = t.toolsAt[i] <= t.elapsed;
    });
    stamps.forEach((o, i) => {
      o.visible = !has(t.finds, i);
    });
    banquet.forEach((o, i) => {
      o.visible = has(t.dishes, i);
    });
    if (before !== t.sent * 8 + t.need) {
      let n = 0;
      sockets.forEach((o, i) => {
        o.visible = has(t.sent, i);
        if (!o.visible) {
          return;
        }
        o.position.x = (n % 2 === 0 ? -1 : 1) * (0.743 + Math.floor(n / 2) * 1.16);
        n++;
      });
      const slots = Array.from({ length: Math.max(n, t.need) }, (_, i) => (i < n ? '●' : '○'));
      guide.draw('望鲸灯塔', `猪鼻哨  ${slots.join(' ')}`);
      before = t.sent * 8 + t.need;
    }
    if (t.lit && t.elapsed - t.finish < 3) {
      sockets.forEach((o, i) => {
        const age = t.elapsed - t.finish - (i % 3) * 0.28;
        o.scale.y = age < 0 || age > 1.6 ? 1 : 1 - 0.24 * Math.abs(sin(age * 10.8)) * (1 - age / 1.6);
      });
    } else {
      for (const o of sockets) {
        o.scale.y = 1;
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
