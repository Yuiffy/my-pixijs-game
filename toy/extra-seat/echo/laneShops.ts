import * as T from "three";
import { fuseCards } from "./laneCards";
import { box, half, label, light, paint, pi, plane, pool, shadow } from "./art";
import { block } from "./plan";
import { LaneBatch } from "./laneBatch";
import { curb } from "./lanePlan";
import { kitchenSteam } from "./laneSteam";
import { shopCards, type ShopCards } from "./laneShopCards";
import type { Play } from "./play";

const sconce = new T.CylinderGeometry(0.371, 1, 1, 18);
const walnut = 0x713827;
const rust = 0xa63c26;
const dark = 0x301f1a;
const iron = 0x243435;
const cyan = 0x236468;
const pearl = 0xf5e7cc;
const steel = 0x9aaba8;
const straw = 0xd6aa64;
const porcelain = 0xe7e8de;
const copper = 0xa77645;
const moss = 0x687633;
const jade = 0x395f53;
const wine = 0xc53e30;

// The four doors of each corner shop stay open. The narrow fretwork sits
// inside the walls and above head height, leaving both crossing routes intact.
function entrance(b: LaneBatch, x: number, z: number, yaw: number, run: number, cafe: boolean) {
  const f = b.frame(x, z, yaw);
  const front = yaw === 0 || yaw === pi;
  const color = cafe ? walnut : cyan;
  const trim = cafe ? straw : steel;
  const glow = cafe ? 0xffbb75 : 0x7ee8f0;
  const width = front ? 2.8 : 2.6;
  const [sx, sz] = f.point(0, 0.225);
  const [px, pz] = f.point(0, 0.612);
  const [ux, uz] = f.point(0, -0.226);
  pool(px, curb + 2.12, pz, cafe ? 0xff8533 : 0x62dafa, front ? 4.625 : 2.211, 4.851);
  f.box(0, 3.088, 0, run, 0.441, 0.262, iron, 1);
  f.box(0, 3.282, 0.081, run + 0.043, 0.088, 0.422, trim, 1);
  f.box(0, 2.621, 0, width + 0.19, 0.791, 0.386, color);
  f.box(0, 2.282, 0.21, width + 0.198, 0.046, 0.102, trim, 1);
  f.box(0, 2.936, 0.229, width + 0.279, 0.06, 0.249, color);
  f.box(0, 2.258, -0.034, width, 0.038, 0.139, glow, 2);
  f.box(0, 0.018, 0, width, 0.035, 0.134, steel, 1);
  for (const side of [-1, 1]) {
    const u = side * (width / 2 + 0.037);
    f.box(u, 1.155, 0, 0.171, 2.319, 0.273, color, 1);
    f.box(u - side * 0.044, 1.154, 0.162, 0.03, 2.27, 0.058, trim, 1);
    f.box(u, 2.346, 0.139, 0.173, 0.213, 0.24, trim, 1);
    f.box(u, 2.484, 0.139, 0.177, 0.079, 0.296, color, 1);
    f.box(u + side * 0.104, 0.166, 0.113, 0.049, 0.312, 0.21, iron);
    const lip = u + side * 0.059;
    // Folded wooden doors silhouette the alley from both sides.
    for (let i = 0; i < 3; i++) {
      const v = lip + side * i * 0.122;
      f.box(v, 1.113, 0.137, 0.088, 2.166, 0.289, color, 1);
      f.box(v, 1.191, 0.291, 0.033, 1.998, 0.036, trim, 1);
      f.box(v, 0.468, 0.312, 0.071, 0.069, 0.041, iron);
      f.box(v, 1.773, 0.312, 0.071, 0.069, 0.041, iron);
    }
    if (front) f.rod(u + side * 0.37, 2.286, 0.098, u + side * 0.362, 3.049, 0.868, 0.018, iron);
    if (front) f.box(side * run * 0.476, 2.311, 0.223, 0.091, 0.239, 0.496, iron);
  }
  const bg = cafe ? "#7e2216" : "#164550";
  const ink = cafe ? "#ffe0ae" : "#d1fbff";
  label(
    sx,
    2.623,
    sz,
    width + 0.021,
    0.574,
    yaw,
    cafe ? "棉 川 家 常 菜" : "云 岸 置 业",
    cafe ? "白切鸡   ·   老火汤" : "一手现楼   即看即住",
    bg,
    ink,
    0,
    b.root,
  );
  label(
    ux,
    2.622,
    uz,
    width - 0.233,
    0.366,
    yaw + pi,
    cafe ? "常 回 家 看 看" : "样 板 间    开 放 中",
    "",
    cafe ? "#50291c" : "#123e40",
    ink,
    0,
    b.root,
  );
  if (!front) return;
  const slope = 0.23;
  f.box(0, 3.147, 0.461, run - 0.266, 0.079, 0.944, color, 0, slope);
  f.box(0, 3.046, 0.909, run - 0.221, 0.127, 0.095, iron, 1);
  f.box(0, 3.003, 0.918, run - 0.197, 0.022, 0.114, glow, 2);
  for (let i = 0; i < 12; i++) {
    const u = (i - 5.5) * 0.634;
    f.box(u, 3.2, 0.465, 0.084, 0.064, 0.93, iron, 1, slope);
  }
  for (const side of [-1, 1]) {
    f.rod(side * 2.894, 3.358, 0.198, side * 2.893, 3.027, 0.847, 0.016, iron);
    f.box(side * 2.617, 2.367, 0.129, 2.359, 0.194, 0.266, color);
    f.box(side * 2.617, 0.14, 0.139, 2.359, 0.142, 0.205, color);
    const [a, v] = f.point(side * 2.687, 0.131);
    box(a, curb + 1.259, v, 2.186, 2.034, 0.081, cafe ? 0x8b6556 : 0x586369, 4);
  }
}
function boards(b: LaneBatch, s: number, t: number, cards: ShopCards) {
  const cafe = s > 0;
  const angle = t > 0 ? 0 : pi;
  const trim = cafe ? straw : steel;
  const color = cafe ? walnut : cyan;
  // One illustrated price board faces each street. Inside, the receipt on
  // the key counter and the mortgage note tell the two halves of the story.
  const sign = cafe ? cards.supper : cards.floorPlan;
  const out = s * 10.681;
  const z = 37 + t * 4.021;
  b.box(out, 1.258, z, 1.859, 1.638, 0.098, color, 1);
  b.box(out, 1.259, z + t * 0.054, 1.811, 1.592, 0.028, trim, 1);
  plane(sign, out, 1.26, z + t * 0.078, 1.737, 1.456, angle, 0, 0, b.root);
  const inner = s * 5.316;
  const landing = s * 10.521;
  for (const [x, width] of [
    [inner, 1.81],
    [landing, 1.41],
  ]) {
    const depth = 37 + t * 3.653;
    b.box(x, 0.51, depth, 2.326, 1.031, 0.099, color);
    b.box(x, 0.071, depth - t * 0.047, 2.33, 0.139, 0.04, dark, 1);
    b.box(x, 1.018, depth - t * 0.051, 2.33, 0.094, 0.057, trim, 1);
    for (let i = 0; i < 9; i++) b.box(x + (i - 4) * 0.235, 0.567, depth - t * 0.049, 0.029, 0.761, 0.028, trim, 1);
    b.box(x, 1.93, depth, width + 0.115, width * 0.843 + 0.078, 0.082, trim, 1);
    b.box(x, 1.93, depth - t * 0.047, width + 0.043, width * 0.843, 0.033, cafe ? dark : iron);
    plane(sign, x, 1.928, depth - t * 0.069, width - 0.017, width * 0.801, angle + pi, 0, 0, b.root);
  }
  const [u, v] = [s * 4.184, 37 + t * 2.581];
  b.box(u, 1.69, v, 0.118, 1.242, 1.313, color);
  b.box(u + s * 0.069, 1.69, v, 0.031, 1.148, 1.212, trim, 1);
  if (cafe) {
    label(
      u + s * 0.093,
      1.69,
      v,
      1.158,
      1.1,
      half,
      t > 0 ? "订台|周家 三位" : "三号台|已留",
      "小宁   预留",
      "#76281f",
      "#ffe9b0",
      0,
      b.root,
    );
  } else {
    label(
      u + s * 0.093,
      1.69,
      v,
      1.158,
      1.1,
      -half,
      t > 0 ? "置换|新房" : "即看|即住",
      "云岸里　A座",
      "#10444b",
      "#aee5da",
      0,
      b.root,
    );
  }
  const edge = s * 11.841;
  b.box(edge, 1.766, v, 0.063, 1.441, 1.116, trim, 1);
  plane(
    cafe ? cards.bill : cards.loan,
    edge - s * 0.044,
    1.766,
    v,
    1.036,
    1.331,
    -s * half,
    0,
    0,
    b.root,
  );
}
function interiors(b: LaneBatch, s: number) {
  const x = 8 * s;
  const cafe = s > 0;
  box(x, curb + 3.098, 37, 8, 0.212, 7.591, cafe ? 0xd7c5a9 : 0xe1e2e2, 0);
  box(x, 6.8, 37, 8, 13.8, 7.6, 0x7d8682, 3);
  box(x, curb + 0.002, 37, 7.798, 0.01, 7.366, cafe ? 0xb8a092 : 0xbec3bd, 3);
  light(x, curb + 2.721, 37, cafe ? 0xf8c892 : 0x93ebf9, 6.731);
  const trim = cafe ? walnut : iron;
  const stripe = cafe ? straw : steel;
  for (const d of [-1, 1]) {
    b.rod(x + d * 0.578, 2.745, 37, x + d * 0.578, 2.99, 37, 0.015, iron);
    b.box(x + d * 1.239, 2.894, 37, 0.104, 0.191, 7.42, trim);
    b.box(x, 2.893, 37 + d * 1.251, 7.827, 0.198, 0.126, trim);
    b.box(x, 2.764, 37 + d * 1.251, 7.798, 0.047, 0.069, stripe, 1);
    b.box(x + d * 1.246, 0.009, 37, 0.024, 0.005, 7.277, stripe, 1);
    b.box(x, 0.009, 37 + d * 1.224, 7.756, 0.005, 0.028, stripe, 1);
    for (const t of [-1, 1]) {
      const q = x + d * 2.567;
      const v = 37 + t * 2.491;
      pool(q, curb + 2.419, v, cafe ? 0xffb46d : 0x7dd8df, 3.762, 3.712);
      b.rod(q, 2.978, v, q, 2.604, v, 0.012, iron);
      if (cafe) {
        b.cyl(q, 2.593, v, 0.108, 0.083, iron);
        b.shape(sconce, q, 2.463, v, 0.241, 0.194, 0.241, 0xb6452b, 1);
        b.cyl(q, 2.366, v, 0.236, 0.026, straw, 1);
        b.cyl(q, 2.341, v, 0.198, 0.028, 0xffcd87, 2);
      } else {
        b.box(q, 2.679, v, 1.607, 0.081, 0.633, iron, 1);
        b.box(q, 2.639, v, 1.506, 0.046, 0.536, 0xdefdf9, 2);
        for (const end of [-1, 1]) b.box(q + 0.536 * end, 2.621, v, 0.028, 0.022, 0.539, steel, 1);
      }
    }
  }
}

// Menu props sit on the existing two low tables. The hero table has a
// third place set but no diner and an untouched cup opposite the two bowls.
function tea(b: LaneBatch, x: number, y: number, z: number, full = true) {
  b.pot(x, y + 0.053, z, 0.047, 0.106, pearl);
  b.cyl(x, y + 0.104, z, 0.041, 0.008, full ? 0x8e4d25 : 0xb49d81);
  b.cyl(x, y + 0.078, z, 0.044, 0.009, cyan);
}
function cooker(b: LaneBatch, x: number, y: number, z: number, broth: boolean) {
  b.cyl(x, y + 0.019, z, 0.217, 0.031, black, 1);
  b.pot(x, y + 0.139, z, 0.201, 0.236, steel, 1);
  for (const s of [-1, 1]) {
    b.rod(x + s * 0.155, y + 0.221, z, x + s * 0.255, y + 0.207, z, 0.019, black);
    b.box(x + s * 0.268, y + 0.208, z, 0.055, 0.041, 0.136, black);
  }
  b.cyl(x, y + 0.254, z, 0.211, 0.019, pearl, 1);
  if (broth) {
    b.cyl(x, y + 0.267, z, 0.194, 0.009, 0x863717);
    for (let j = 0; j < 17; j++) {
      const a = j * 2.398;
      const r = 0.033 * Math.sqrt(j);
      b.ball(
        x + r * Math.cos(a),
        y + 0.269,
        z + r * Math.sin(a),
        0.062,
        0.029,
        0.036,
        [moss, straw, pearl, rust][j % 4],
        0,
        a,
      );
    }
  } else {
    b.ball(x, y + 0.262, z, 0.397, 0.111, 0.397, steel, 1);
    b.cyl(x, y + 0.324, z, 0.036, 0.039, iron);
  }
}
function plate(b: LaneBatch, x: number, z: number, side: number) {
  b.pot(x, 0.857, z, 0.111, 0.123, porcelain);
  b.cyl(x, 0.918, z, 0.101, 0.009, 0x754123);
  b.cyl(x, 0.893, z, 0.108, 0.019, 0x3c6e80);
  for (let j = 0; j < 9; j++) {
    const a = j * 2.013;
    const r = 0.018 * Math.sqrt(j);
    b.ball(
      x + r * Math.cos(a),
      0.921,
      z + r * Math.sin(a),
      0.041,
      0.019,
      0.02,
      j % 3 ? pearl : moss,
      0,
      a,
    );
  }
  for (let i = 0; i < 2; i++) {
    const q = z + side * (0.014 + i * 0.029);
    b.rod(x - 0.171, 0.935, q - 0.039, x + 0.177, 0.935, q + 0.035, 0.008, 0xa76c33);
  }
}
function stool(b: LaneBatch, x: number, z: number) {
  b.box(x, 0.445, z, 0.371, 0.051, 0.367, wine);
  b.box(x, 0.411, z, 0.332, 0.051, 0.337, 0x6f2920);
  b.box(x, 0.474, z, 0.093, 0.009, 0.021, dark);
  for (const a of [-1, 1]) {
    b.box(x + a * 0.103, 0.283, z, 0.032, 0.226, 0.347, wine);
    b.box(x + a * 0.111, 0.282, z, 0.047, 0.181, 0.201, 0x8c271f);
    b.box(x, 0.158, z + a * 0.137, 0.294, 0.051, 0.042, rust);
    for (const d of [-1, 1]) {
      b.rod(x + a * 0.151, 0.42, z + d * 0.137, x + a * 0.18, 0.018, z + d * 0.171, 0.026, wine, 0);
    }
  }
}
const black = 0x1c2627;
function meal(b: LaneBatch, x: number, z: number, t: number, steam: number[][], cards: ShopCards) {
  b.cyl(x, 0.753, z, 0.632, 0.069, copper, 1);
  b.cyl(x, 0.79, z, 0.615, 0.013, walnut);
  for (const side of [-1, 1]) {
    const q = x + side * 0.385;
    stool(b, x + side * 0.944, z);
    plate(b, q, z, side);
    tea(b, q, 0.797, z - 0.219 * t, side < 0);
    b.pot(q, 0.814, z + 0.223 * t, 0.066, 0.032, pearl);
    b.cyl(q, 0.833, z + 0.223 * t, 0.059, 0.006, 0x5c2c1d);
  }
  tea(b, x + 0.13, 0.797, z + 0.408 * t, false);
  for (let i = 0; i < 2; i++) b.rod(
      x - 0.197,
      0.818,
      z + 0.431 * t + i * 0.019,
      x + 0.021,
      0.818,
      z + 0.433 * t + i * 0.019,
      0.007,
      straw,
    );
  if (t < 0) {
    cooker(b, x, 0.797, z, true);
    steam.push([x, 1.06, z]);
    b.box(x - 0.036, 0.811, z - 0.359 * t, 0.231, 0.027, 0.193, iron, 1, 0.274);
    b.box(x - 0.038, 0.832, z - 0.359 * t, 0.216, 0.017, 0.177, pearl, 0, 0.274);
    plane(cards.bill, x - 0.038, 0.845, z - 0.359 * t, 0.153, 0.177, 0.168, 0, -half, b.root);
  } else {
    b.pot(x, 0.833, z, 0.231, 0.072, pearl);
    b.cyl(x, 0.876, z, 0.209, 0.012, 0xd9ba83);
    for (let j = 0; j < 15; j++) {
      const a = j * 2.398;
      const r = 0.034 * Math.sqrt(j);
      b.ball(
        x + r * Math.cos(a),
        0.903,
        z + r * Math.sin(a),
        0.092,
        0.071,
        0.056,
        j % 4 === 2 ? moss : 0xf0b465,
        0,
        a,
        0.246,
      );
    }
    b.cyl(x, 0.823, z - 0.349 * t, 0.119, 0.049, pearl);
    b.ball(x, 0.965, z - 0.349 * t, 0.198, 0.214, 0.198, pearl);
    b.rod(x - 0.051, 0.957, z - 0.347 * t, x - 0.149, 1.076, z - 0.343 * t, 0.023, pearl);
    b.cyl(x, 1.062, z - 0.349 * t, 0.069, 0.023, 0x368192);
    b.cyl(x, 1.083, z - 0.349 * t, 0.021, 0.029, pearl);
  }
}

function kitchen(b: LaneBatch, z: number, t: number, steam: number[][], cards: ShopCards) {
  const turn = t < 0 ? 0 : pi;
  const q = z - t * 0.116;
  const y = 1.106;
  const x = 5.31;
  // The hook and ticket rail sit behind the stove, away from the pickup.
  b.rod(x - 1.046, 2.666, z + t * 0.666, x + 1.047, 2.666, z + t * 0.666, 0.026, copper);
  for (let j = 0; j < 8; j++) {
    const v = x - 0.89 + j * 0.219;
    const h = 0.221 + (j % 4) * 0.04;
    b.box(
      v,
      2.656 - h / 2,
      z + t * 0.652,
      0.183,
      h,
      0.008,
      j % 3 ? pearl : straw,
      0,
      0,
      0.119,
      0.058 * Math.cos(j * 4.43),
    );
    b.box(v, 2.669, z + t * 0.632, 0.057, 0.063, 0.024, black, 1);
    for (let n = 0; n < 4; n++) b.box(v, 2.603 - n * 0.031, z + t * 0.617, 0.139, 0.006, 0.009, 0x906657);
  }
  if (t < 0) {
    for (let i = 0; i < 2; i++) {
      const u = x - 0.417 + i * 0.707;
      b.box(u, 1.197, q, 0.621, 0.179, 0.637, iron, 1);
      b.box(u, 1.278, q, 0.624, 0.024, 0.643, steel, 1);
      b.box(u, 1.192, q - 0.329 * t, 0.59, 0.119, 0.016, 0x181b1c, 1);
      b.cyl(u - 0.129, 1.194, q - 0.343 * t, 0.041, 0.022, steel, 1, 0, half);
      b.box(
        u + 0.123,
        1.19,
        q - 0.343 * t,
        0.13,
        0.032,
        0.019,
        i === 0 ? 0xff5c22 : 0x38717a,
        i === 0 ? 2 : 1,
      );
      cooker(b, u, 1.293, q, i === 0);
      if (i === 0) steam.push([u, 1.559, q]);
    }
    // Bamboo steamer tower, higher than the two vats.
    for (let i = 0; i < 5; i++) {
      const u = 6.154;
      const yy = 1.167 + i * 0.109;
      b.cyl(u, yy, z, 0.172, 0.11, straw);
      b.cyl(u, yy - 0.036, z, 0.177, 0.019, 0xa86732);
      b.box(u, yy, z - 0.173 * t, 0.066, 0.036, 0.026, copper);
    }
    b.cyl(6.154, 1.672, z, 0.191, 0.063, 0xb58241);
    b.box(6.154, 1.719, z, 0.119, 0.043, 0.051, straw);
  } else {
    // The key ring occupies x=6.15, z=39.96. Everything above the till,
    // including the papers, stays at least half a metre away from it.
    b.box(4.893, 1.181, q, 0.741, 0.149, 0.526, iron, 1);
    b.box(4.894, 1.187, q - 0.264 * t, 0.603, 0.079, 0.026, 0x506566);
    b.cyl(4.91, 1.365, q, 0.038, 0.263, steel, 1);
    b.box(4.91, 1.512, q, 0.589, 0.357, 0.061, black, 1, turn, -0.18);
    b.box(4.91, 1.514, q - 0.033 * t, 0.548, 0.313, 0.014, 0x26545a, 2, turn, -0.18);
    label(
      4.905,
      1.508,
      q - 0.078 * t,
      0.493,
      0.231,
      turn,
      "3 号台   已付",
      "周  预留",
      "#234b4d",
      "#bcffb3",
      0,
      b.root,
    );
    b.box(5.523, 1.176, q - 0.123 * t, 0.329, 0.148, 0.353, 0xb55134, 1);
    for (let i = 0; i < 4; i++) {
      b.box(
        5.52 + i * 0.003,
        1.254 + i * 0.009,
        q - 0.138 * t,
        0.292,
        0.008,
        0.321,
        pearl,
        0,
        0.027 * i,
      );
    }
    plane(cards.bill, 5.528, 1.306, q - 0.137 * t, 0.229, 0.283, turn + 0.155, 0, -half, b.root);
    b.rod(5.809, 1.114, z - 0.247 * t, 5.785, 1.114, z + 0.026 * t, 0.009, iron);
    for (let i = 0; i < 4; i++) {
      b.pot(4.332, 1.16 + i * 0.058, z, 0.117, 0.092, porcelain);
      b.cyl(4.332, 1.192 + i * 0.058, z, 0.112, 0.019, 0x3e687a);
    }
  }
  for (let j = 0; j < 7; j++) {
    const u = 4.331 + j * 0.193;
    const v = z + 0.421 * t;
    const h = 0.197 + 0.069 * (j % 3);
    b.cyl(u, y + h * 0.5, v, 0.057, h, [0x592518, 0xa03c1b, 0x436340][j % 3], 1);
    b.cyl(u, y + h * 0.548, v, 0.061, 0.082, j % 2 ? pearl : straw);
    b.cyl(u, y + h, v, 0.032, 0.077, [wine, copper][j % 2], 1);
  }
}

function meeting(b: LaneBatch, x: number, z: number, t: number, cards: ShopCards) {
  b.cyl(x, 0.754, z, 0.618, 0.082, iron, 1);
  b.cyl(x, 0.797, z, 0.604, 0.015, 0x926d4f);
  for (const side of [-1, 1]) {
    const q = x + side * 0.908;
    b.ball(q, 0.449, z, 0.479, 0.179, 0.484, 0x3e5351);
    b.ball(q + side * 0.169, 0.703, z, 0.119, 0.579, 0.492, iron, 0, 0, 0, -side * 0.139);
    b.cyl(q, 0.248, z, 0.045, 0.361, steel, 1);
    b.cyl(q, 0.262, z, 0.059, 0.143, black);
    for (let i = 0; i < 5; i++) {
      const angle = i * pi * 0.4;
      b.rod(q, 0.099, z, q + 0.207 * Math.cos(angle), 0.023, z + 0.207 * Math.sin(angle), 0.017, steel);
    }
    tea(b, x + side * 0.369, 0.806, z + t * 0.141, side < 0);
    b.cyl(x + side * 0.369, 0.816, z + t * 0.141, 0.082, 0.021, 0x805a31);
  }
  const turn = t > 0 ? pi : 0;
  const map = t < 0 ? cards.loan : cards.floorPlan;
  b.box(x, 0.832, z, 0.389, 0.045, 0.447, 0x26464d, 1, turn - 0.131);
  b.box(x, 0.862, z, 0.369, 0.027, 0.422, porcelain, 0, turn + 0.119);
  plane(map, x, 0.881, z, t < 0 ? 0.311 : 0.397, t < 0 ? 0.422 : 0.333, turn - 0.09, 0, -half, b.root);
  b.rod(x + 0.213, 0.824, z - 0.211, x + 0.264, 0.824, z + 0.084, 0.01, black);
  b.rod(x + 0.249, 0.82, z - 0.103, x + 0.252, 0.829, z + 0.006, 0.009, copper);
  if (t > 0) {
    const u = x - 0.39;
    b.box(u, 0.838, z - 0.126, 0.184, 0.058, 0.266, iron, 1);
    b.box(u, 0.874, z - 0.186, 0.133, 0.014, 0.043, 0x6b978a, 1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        b.box(
          u + 0.037 * (i - 1.5),
          0.878,
          z + 0.034 * (j - 4),
          0.028,
          0.019,
          0.026,
          i === 3 ? 0xe58b4c : pearl,
        );
      }
  } else {
    const u = x + 0.213;
    const v = z + 0.367;
    b.pot(u, 0.898, v, 0.087, 0.181, 0xb0b49d);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.397;
      b.ball(
        u + 0.078 * Math.sin(a),
        1.038,
        v + 0.079 * Math.cos(a),
        0.055,
        0.199,
        0.039,
        i % 2 ? jade : moss,
        0,
        a,
        0.684,
      );
    }
  }
}

function models(b: LaneBatch) {
  const facades = paint(128, 336, (c, w, h) => {
    c.fillStyle = "#c7bfaa";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#9d8267";
    c.fillRect(4, 0, 9, h);
    c.fillRect(w - 13, 0, 9, h);
    for (let i = 0; i < 18; i++) {
      const y = 8 + i * 18;
      c.fillStyle = "#f2e1ad";
      c.fillRect(13, y, 102, 15);
      for (let j = 0; j < 5; j++) {
        c.fillStyle = (i * 11 + j * 19 + i * j) % 7 > 4 ? "#ffbe5a" : "#306063";
        c.fillRect(18 + j * 19, y + 1, 15, 12);
        c.fillStyle = "#a5d0c7";
        c.fillRect(18 + j * 19, y + 4, 15, 2);
      }
      c.fillStyle = "#a39068";
      c.fillRect(11, y + 13, 105, 3);
    }
  });
  const positions: T.Matrix4[] = [];
  const material = new T.MeshBasicMaterial({ map: facades, color: 0xffecd4 });
  function village(z: number, t: number) {
    const base = -5.31;
    b.box(base, 1.127, z, 2.208, 0.042, 1.112, jade);
    b.box(base, 1.157, z - t * 0.417, 2.193, 0.018, 0.107, iron);
    b.box(base, 1.157, z + t * 0.056, 2.16, 0.018, 0.091, iron);
    b.box(base, 1.158, z, 0.119, 0.019, 1.041, iron);
    b.box(base, 1.159, z - 0.131 * t, 0.649, 0.027, 0.282, 0x449698, 1);
    for (let i = 0; i < 17; i++) {
      b.box(base + 0.123 * (i - 8), 1.169, z - 0.422 * t, 0.069, 0.009, 0.011, pearl, 2);
    }
    const spots =
      t < 0
        ? [
            [-0.835, 0.323, 0.662],
            [-0.394, 0.301, 0.787],
            [0.312, 0.291, 0.624],
            [0.809, 0.331, 0.55],
            [0.759, -0.176, 0.399],
            [-0.718, -0.145, 0.479],
          ]
        : [
            [-0.651, 0.351, 0.561],
            [0.649, 0.33, 0.628],
            [0.771, -0.206, 0.428],
            [-0.709, -0.204, 0.448],
            [0.25, 0.283, 0.815],
          ];
    for (const [u, v, h] of spots) {
      const q = base + u;
      const r = z + t * v;
      b.box(q, 1.177, r, 0.319, 0.049, 0.227, pearl, 1);
      positions.push(new T.Matrix4().makeScale(0.271, h, 0.169).setPosition(q, 1.199 + h * 0.5, r));
      b.box(q, 1.192 + h, r, 0.297, 0.044, 0.191, pearl);
      b.box(q - 0.048, 1.243 + h, r, 0.122, 0.078, 0.126, 0x926e54);
      b.box(q + 0.07, 1.237 + h, r, 0.061, 0.045, 0.084, copper, 1);
      b.box(q, 1.193, r - t * 0.076, 0.271, 0.028, 0.057, 0xffd580, 2);
    }
    for (let i = 0; i < 11; i++) {
      const u = base + (i - 5) * 0.199;
      for (const side of [-1, 1]) {
        const v = z + (side < 0 ? -0.316 : 0.111) * t;
        b.cyl(u, 1.218, v, 0.008, 0.132, walnut);
        b.ball(u, 1.247, v, 0.084, 0.096, 0.084, i % 3 === 1 ? jade : moss);
      }
    }
    for (let i = 0; i < 2; i++) {
      const q = base + (0.548 + i * 0.113) * (t > 0 ? -1 : 1);
      b.box(q, 1.182, z - 0.414 * t, 0.074, 0.029, 0.038, i === 0 ? wine : pearl, 1);
    }
  }
  function bake() {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), material, positions.length);
    positions.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    b.root.add(mesh);
  }
  return { village, bake };
}
function counter(b: LaneBatch, s: number, t: number) {
  const tx = s * 5.31;
  const z = 37 + t * 2.87;
  block(tx - 1.17, tx + 1.17, z - 0.63, z + 0.63, 1.1);
  const cafe = s > 0;
  box(tx, curb + 0.54, z, 2.311, 1.01, 1.21, cafe ? 0x75462c : 0x416663, 2);
  box(tx, curb + 1.07, z, 2.451, 0.069, 1.22, cafe ? 0xe6bd94 : 0xb4b5ae, 1);
  b.box(tx, 0.076, z, 2.346, 0.149, 1.226, iron, 1);
  b.box(tx, 0.998, z, 2.386, 0.058, 1.237, cafe ? copper : steel, 1);
  b.box(tx, 0.961, z - t * 0.621, 2.298, 0.017, 0.029, cafe ? 0xf59749 : 0x9bded2, 2);
  for (let i = 0; i < 3; i++) {
    const u = tx + 0.743 * (i - 1);
    b.box(u, 0.574, z - t * 0.612, 0.713, 0.711, 0.032, cafe ? walnut : jade);
    b.box(u, 0.812, z - t * 0.646, 0.213, 0.028, 0.038, cafe ? copper : steel, 1);
  }
  for (let i = 0; i < 5; i++) b.box(tx + s * 1.166, 0.569, z + 0.201 * (i - 2), 0.022, 0.737, 0.086, cafe ? dark : iron);
  const dx = s * 10.36;
  const dz = 37 + t * 2.34;
  block(dx - 1.16, dx + 1.16, dz - 0.62, dz + 0.62, 0.96);
  shadow(dx, dz, 3.117, 2.018);
  b.cyl(dx, 0.054, dz, 0.269, 0.106, iron, 1);
  b.cyl(dx, 0.38, dz, 0.072, 0.71, steel, 1);
  b.cyl(dx, 0.682, dz, 0.169, 0.086, iron, 1);
}
export function cornerShops() {
  const cards = shopCards();
  const steam: number[][] = [];
  const dinner = new LaneBatch(curb, "棉川家常菜 · 三号台");
  const broker = new LaneBatch(curb, "云岸置业 · 沙盘");
  const model = models(broker);
  for (const s of [-1, 1]) {
    const b = s > 0 ? dinner : broker;
    interiors(b, s);
    for (const t of [-1, 1]) {
      entrance(b, s * 8, 37 + t * 3.8, t > 0 ? 0 : pi, 7.964, s > 0);
      entrance(b, s * 8 + t * 4, 37, t * half, 7.601, s > 0);
      boards(b, s, t, cards);
      counter(b, s, t);
      const z = 37 + t * 2.87;
      const dz = 37 + t * 2.34;
      if (s > 0) {
        meal(b, 10.36, dz, t, steam, cards);
        kitchen(b, z, t, steam, cards);
      } else {
        meeting(b, -10.36, dz, t, cards);
        model.village(z, t);
      }
    }
    fuseCards(b.root);
    b.bake();
  }
  const update = kitchenSteam(dinner, steam);
  model.bake();
  return (time: number, p?: Play) => {
    const nearby = !p || (p.z > 12 && p.z < 59);
    dinner.root.visible = nearby && (!p || p.x > -15);
    broker.root.visible = nearby && (!p || p.x < 15.42);
    if (dinner.root.visible) update(time);
  };
}
