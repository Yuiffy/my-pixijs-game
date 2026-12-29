import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { compact } from './mobile-profile';

// The ten market counters have their own menu in market-plan.ts. The rest
// use the same solid and the same cover height but sell different goods.
const menus = [
  ['柳 州 酸 嘢', '青芒　番石榴　木瓜', '#135447', '#f5c374'],
  ['五 色 糯 米 饭', '黑米　红蓝草　黄栀子', '#824525', '#fcc16b'],
  ['竹 蔗 马 蹄 水', '新鲜竹蔗　清甜解渴', '#1b5240', '#c3d993'],
  ['螺 蛳 鸭 脚 煲', '酸笋　豆腐泡　紫苏', '#9f2715', '#ffb667'],
  ['紫 荆 花 信', '柳江风光　纪念邮戳', '#793854', '#f6bfce'],
  ['现 摇 果 茶', '金桔　百香果　柠檬', '#ae491e', '#ffeea7'],
  ['桂 花 凉 粉', '红糖　花生　桂花蜜', '#134c6c', '#bddce3'],
  ['水 上 小 卖 部', '汽水　矿泉水　冰棒', '#226076', '#a7e6ed'],
];
export function cartAt(x: number, z: number) {
  if (z > 120) return x < -43 ? 7 : x < -22 ? 5 : x < -16 ? 4 : x < 0 ? 2 : x < 60 ? 7 : x < 100 ? 6 : 4;
  if (x < -85) return x < -140 ? 2 : x < -120 ? 1 : x < -100 ? 6 : 0;
  if (x > 88) return z > 50 ? 4 : z > 10 ? 2 : x > 120 ? 6 : 5;
  if (x < -15) return z > 74 ? (x < -40 ? 0 : 3) : z > 26 ? (x < -45 ? 6 : 3) : z > 0 ? 1 : z < -22 ? 2 : 5;
  if (z > 74) return x < -7 ? 6 : z > 93 ? 7 : x > 40 ? 3 : 2;
  if (z < -30) return x > 20 ? 3 : 5;
  if (z < 11) return x > 47 ? 0 : x > 38 ? 5 : x > 14 ? 4 : 2;
  if (x > 20) return x > 40 ? 4 : 1;
  return z > 52 ? 0 : z > 37 ? 5 : z > 29 ? 6 : 4;
}

export function barrows(cube: Parameters<typeof mall>[0], put: Parameters<typeof mall>[3]) {
  const panels = basic(
    '#fff6e6',
    paint(1024, 848, (c) => {
      menus.forEach(([title, details, bg, border], i) => {
        c.save();
        c.translate((i % 2) * 512, Math.floor(i / 2) * 212);
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 212);
        c.strokeStyle = border;
        c.lineWidth = 3;
        for (const y of [6, 112]) c.strokeRect(8, y, 496, 94);
        c.fillStyle = '#fff2ce';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.font = '900 65px Microsoft YaHei, sans-serif';
        c.fillText(title, 256, 56, 454);
        c.font = 'bold 36px Microsoft YaHei, sans-serif';
        c.fillText(details, 256, 160, 431);
        c.restore();
      });
    }),
  );
  const cloth = menus.map(([, , col]) => std(col));
  const coloured = menus.map(([, , , col]) => std(col));
  const metal = std('#969b99');
  const ivory = std('#f4e7cf');
  const lamp = basic('#ffe6ac');
  const wood = std('#ac6433');
  const dark = std('#272c37');
  const scarlet = std('#b63d18');
  const jade = std('#658031');
  const bamboo = std('#d89c53');
  const colours = ['#eeeece', '#d69218', '#b73b38', '#a24e88', '#443952'].map(std);
  return (x: number, z: number) => {
    const id = cartAt(x, z);
    const face = cloth[id];
    const trim = coloured[id];
    function box(m: T.Material, u: number, y: number, v: number, a: number, h: number, d: number) {
      cube(m, x + u, y, z + v, a, h, d);
    }
    function round(m: T.Material, u: number, y: number, v: number, r: number, h: number, foot = r) {
      put(new T.CylinderGeometry(r, foot, h, compact ? 7 : 11).translate(x + u, y, z + v), m);
    }
    const stripe = id % 2 === 0;
    const width = stripe ? 3.3 : 3.26;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const g = new T.PlaneGeometry(k ? 2.88 : 3.17, k ? 0.637 : 0.588);
        const { uv } = g.attributes;
        for (let i = 0; i < 4; i++) {
          uv.setXY(
            i,
            (id % 2) * 0.5 + 0.003 + uv.getX(i) * 0.494,
            0.875 - Math.floor(id / 2) * 0.25 - k * 0.125 + 0.004 + uv.getY(i) * 0.117,
          );
        }
        if (!k) {
          const end = g
            .clone()
            .scale(0.616, 0.932, 1)
            .rotateY((side * Math.PI) / 2);
          put(end.translate(x + side * 1.6, 2.139, z), panels);
        }
        g.rotateY(side < 0 ? Math.PI : 0);
        put(g.translate(x, k ? 0.48 : 2.157, z + side * (k ? 0.957 : 1.07)), panels);
      }
      box(face, 0, 2.137, side * 1.027, 3.19, 0.657, 0.078);
      box(trim, 0, 0.825, side * 0.954, 3.06, 0.055, 0.037);
      box(face, side * 1.556, 0.48, 0, 0.039, 0.887, 1.85);
      box(metal, side * 1.558, 2.139, 0, 0.065, 0.611, 2.056);
      for (const v of [-0.82, 0.82]) box(dark, side * 1.422, 1.68, v, 0.068, 1.52, 0.067);
    }
    box(face, 0, 2.457, 0, width, 0.168, 2.18);
    box(lamp, 0, 2.29, 0, 2.916, 0.063, 1.54);
    if (stripe) {
      for (let j = -3; j <= 3; j++) box(ivory, j * 0.46, 2.552, 0, 0.212, 0.039, 2.18);
    } else {
      box(trim, 0, 2.527, 0, width + 0.038, 0.055, 2.21);
      for (const u of [-1.14, 1.14]) {
        round(wood, u, 1.999, 0, 0.179, 0.294, 0.196);
        round(lamp, u, 1.837, 0, 0.17, 0.062);
      }
    }
    if (id === 0) {
      // Preserve the pickled fruit trays but do not build 84 high-polygon
      // fruit spheres and 42 individual skewers for every stall in town.
      for (let i = 0; i < 7; i++) {
        const u = -1.239 + i * 0.412;
        box(metal, u, 1.024, 0, 0.397, 0.08, 1.32);
        for (let k = -2; k <= 2; k++) {
          const m = [ivory, jade, bamboo, scarlet][(i + 2) % 4];
          const g = new T.SphereGeometry(0.13, compact ? 6 : 9, compact ? 4 : 6).scale(1.41, 0.83, 1);
          put(g.translate(x + u, 1.136, z + k * 0.25), m);
        }
      }
    } else if (id === 1 || id === 6) {
      for (let j = -2; j <= 2; j++) {
        const u = j * 0.52;
        const y = j === 0 ? 1.45 : Math.abs(j) === 1 ? 1.296 : 1.182;
        round(id === 1 ? bamboo : metal, u, (y + 0.99) / 2, 0, 0.249, y - 0.99);
        round(dark, u, y - 0.058, 0, 0.252, 0.023);
        round(colours[j + 2], u, y + 0.017, 0, 0.207, 0.054);
        for (const v of [-0.6, 0.6]) round(ivory, u, 1.057, v, 0.142, 0.14, 0.081);
      }
    } else if (id === 2 || id === 5 || id === 7) {
      for (const side of [-1, 1]) {
        const u = 1.103 * side;
        if (id === 2) {
          round(dark, u, 1.181, 0, 0.232, 0.39, 0.186);
          for (let i = -2; i <= 2; i++) {
            round(i % 2 ? jade : bamboo, u + i * 0.071, 1.524, 0, 0.041, 0.642 + (i % 2) * 0.211);
          }
        } else {
          round(metal, u, 1.329, 0, 0.23, 0.677);
          round(face, u, 1.679, 0, 0.237, 0.066);
          round(dark, u, 1.096, 0, 0.237, 0.169);
        }
        for (let j = -2; j <= 2; j++) {
          round(id === 7 ? trim : colours[Math.abs(j)], j * 0.343, 1.175, side * 0.473, 0.115, 0.37, 0.083);
          round(ivory, j * 0.343, 1.363, side * 0.473, 0.122, 0.038);
        }
      }
    } else if (id === 3) {
      for (let j = -1; j <= 1; j++) {
        const u = j * 0.902;
        round(dark, u, 1.044, 0, 0.379, 0.12);
        round(scarlet, u, 1.253, 0, 0.347, 0.315, 0.248);
        round(bamboo, u, 1.435, 0, 0.349, 0.064);
        box(dark, u, 1.495, 0, 0.175, 0.073, 0.065);
        for (const side of [-1, 1]) box(dark, u + 0.349 * side, 1.32, 0, 0.124, 0.067, 0.097);
      }
    } else {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const y = 1.021 + j * 0.211;
          const v = side * (0.682 - j * 0.204);
          box(wood, 0, y, v, 2.63, 0.075, 0.265);
          box(wood, 0, (y + 1.14) * 0.5, v - side * 0.081, 2.629, y - 0.779, 0.086);
          for (let i = -3; i <= 3; i++) box([trim, ivory, jade, bamboo][(i + j + 3) % 4], i * 0.355, y + 0.141, v, 0.327, 0.237, 0.024);
        }
      }
    }
  };
}
