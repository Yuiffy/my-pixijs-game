import { streetFinish } from './street-finishes';
import { brushedSteel } from './street-metal';
import { compact } from './mobile-profile';
import { nightCarts } from './night-plan';
import { counters } from './market-plan';
import * as T from 'three';
import { basic, paint, soft, std, texture } from './materials';
import { tastings } from './tastings';
import { datum } from './relief';
import { random } from './world';
import { segment } from './street';
import type { mall } from './mall';

const pi = Math.PI;
// A single atlas of signboards, menus and projecting signs. In the narrow
// lanes the perpendicular blade should be legible before the shop front is.
const brands = [
  ['#8e1811', '#ffdb74', '现做豆粉馍', '豆香 · 花生 · 糯米', '豆粉馍'],
  ['#126060', '#fff6ca', '冰豆花', '红豆 · 红糖 · 花生碎', '冰豆花'],
  ['#b43419', '#fff4b8', '叉烧肉粉', '汤粉 · 凉拌粉 · 加叉烧', '黑子米粉'],
  ['#92201c', '#ffefa1', '露水汤圆', '香菇 · 木耳 · 鲜肉', '露水汤圆'],
  ['#55241f', '#ffec99', '现磨芝麻糊', '黑芝麻 · 糯米', '芝麻糊'],
  ['#251b19', '#ff6a4b', '鲜虾云吞面', '干炒牛河 · 油条 · 豆浆', '老潘面食'],
  ['#7b361f', '#ffe2a1', '酥皮菠萝包', '面包 · 蛋挞 · 蛋糕', '面包屋'],
  ['#143742', '#fbde93', '缤纷水果茶', '鲜果 · 原茶 · 甜点', '美意的茶'],
] as const;
function signs() {
  return basic(
    '#fff',
    paint(2048, 2048, (c) => {
      for (let i = 0; i < brands.length; i++) {
        const [bg, ink, menu, line, blade] = brands[i];
        const shop = tastings[i];
        c.save();
        c.translate((i % 2) * 1024, Math.floor(i / 2) * 512);
        const gr = c.createLinearGradient(0, 0, 0, 240);
        gr.addColorStop(0, '#171418');
        gr.addColorStop(0.16, bg);
        gr.addColorStop(0.75, bg);
        gr.addColorStop(1, '#311d1c');
        c.fillStyle = gr;
        c.fillRect(0, 0, 1024, 512);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = ink;
        c.strokeStyle = ink;
        if (i !== 5) {
          c.lineWidth = 3;
          c.globalAlpha = 0.68;
          c.strokeRect(16, 15, 992, 196);
          c.strokeRect(21, 20, 982, 186);
          c.globalAlpha = 1;
        }
        c.font = `900 ${i === 7 || i === 6 ? 128 : 144}px ${[1, 7].includes(i) ? 'KaiTi,STKaiti' : 'Microsoft YaHei,SimHei'},sans-serif`;
        c.shadowOffsetY = 6;
        c.shadowColor = '#07090d';
        c.shadowBlur = 4;
        c.fillText(i === 7 ? 'LOONG TEA   美意的茶' : shop.name, 512, 119, 912);
        c.shadowOffsetY = 0;
        c.shadowBlur = 0;
        c.fillStyle = i === 1 ? '#f7e9c6' : bg;
        c.fillRect(0, 238, 672, 274);
        c.fillStyle = i === 1 ? bg : ink;
        c.strokeStyle = c.fillStyle;
        c.strokeRect(16, 254, 640, 236);
        c.font = 'bold 96px Microsoft YaHei,sans-serif';
        c.fillText(menu, 336, 338, 597);
        c.font = 'bold 44px Microsoft YaHei,sans-serif';
        c.fillText(line, 336, 437, 584);
        // Projecting vertical board, packed sideways in the right-hand cell.
        c.fillStyle = i === 0 ? '#ffc936' : i === 6 ? '#fed28a' : bg;
        c.fillRect(680, 232, 344, 280);
        c.save();
        c.translate(850, 372);
        c.scale(1, 0.31);
        c.font = '900 161px Microsoft YaHei,SimHei,sans-serif';
        c.fillStyle = i === 0 || i === 6 ? bg : ink;
        c.strokeStyle = c.fillStyle;
        c.lineWidth = 5;
        c.strokeRect(-148, -392, 296, 784);
        [...blade].forEach((ch, k) => c.fillText(ch, 0, (k + 0.5 - blade.length * 0.5) * 180, 249));
        c.restore();
        c.restore();
      }
    }),
  );
}

export function snackStreet(scene: T.Scene, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const faces = signs();
  const coat = streetFinish(quad);
  const steel = brushedSteel();
  const sunFaded = std('#b95039');
  const marble = std('#ddd3bd');
  const socket = std('#30211c');
  const kitchens = basic('#fff6e6', texture('snacks50.png'));
  const linen = std('#f4e3c2');
  const clay = std('#a22417');
  const red = std('#dd3822');
  const navy = std('#1f4b82');
  const tin = std('#76787a');
  const carbon = std('#282424');
  const iron = std('#4c4440');
  const brass = std('#be8542');
  const jade = std('#1c514c');
  const cedar = std('#653520');
  const mint = std('#a4c8bb');
  const bamboo = std('#d99752');
  const flame = basic('#fff1bf');
  flame.color.setRGB(3.78, 2.31, 1.051);
  const rim = basic('#ffc572');
  const cool = basic('#b1fff7');
  const ruby = basic('#fd4929');
  const silks = [clay, jade, clay, clay, std('#82281a'), red, cedar, jade];
  const topping = [
    std('#ffc566'),
    std('#ca7336'),
    std('#754231'),
    std('#faf1cf'),
    std('#402923'),
    std('#9d2720'),
    std('#44743e'),
  ];
  const r = random(58023);
  const steam: T.Vector3[] = [];
  type V = [number, number, number];
  for (const [i, s] of tastings.entries()) {
    if (s.style === 4) continue;
    const { at, yaw, width: w, style, wall } = s;
    const commercial = i >= 5;
    const noodle = style === 1;
    const cloth = silks[i];
    const pos = (u: number, y: number, d: number): V => {
      const p = at(u, d);
      return [p.x, y, p.z];
    };
    const box = (m: T.Material, u: number, y: number, d: number, l: number, h: number, b: number, a = 0) => {
      cube(m, ...pos(u, y, d), l, h, b, yaw + a);
    };
    const round = (m: T.Material, u: number, y: number, d: number, rad: number, h: number, top = rad, n = 12) => {
      put(new T.CylinderGeometry(top, rad, h, n).translate(...pos(u, y, d)), m);
    };
    const oval = (m: T.Material, u: number, y: number, d: number, dx: number, h: number, dz: number) => {
      put(
        new T.SphereGeometry(1, 8, 5)
          .scale(dx, h, dz)
          .rotateY(yaw)
          .translate(...pos(u, y, d)),
        m,
      );
    };
    const rod = (m: T.Material, a: V, b: V, rad: number) => put(segment(...pos(...a), ...pos(...b), rad, rad), m);
    const sign = (u: number, y: number, d: number, l: number, h: number, k = 0, a = 0) => {
      const dx = k === 2 ? 690 : 9;
      const dy = k === 0 ? 8 : 243;
      const sw = k === 2 ? 322 : k === 1 ? 650 : 1006;
      const sh = k === 0 ? 209 : 253;
      quad(
        faces,
        ...pos(u, y, d),
        l,
        h,
        yaw + a,
        sw / 2048,
        sh / 2048,
        (1024 * (i % 2) + dx) / 2048,
        1 - (512 * Math.floor(i / 2) + dy + sh) / 2048,
      );
    };
    const glassw = Math.min(w - 0.35, 5.19);
    box(cloth, 0, 2.14, 0.072, w, 4.28, 0.136);
    for (const side of [-1, 1]) {
      const ww = (w - glassw) / 2;
      const mid = (w - ww) * 0.5 * side;
      box(i === 7 ? jade : iron, mid, 1.59, 0.153, ww, 3.14, 0.032);
      if (!commercial) {
        const col = side * (w * 0.5 - 0.157);
        coat(i === 1 ? 8 : 4, ...pos(col, 1.773, 0.329), 0.292, 2.508, yaw, 0.114, 1);
        coat(5, ...pos(col, 0.28, 0.349), 0.305, 0.56, yaw, 0.325, 0.58);
        round(iron, col + side * 0.073, 1.605, 0.448, 0.037, 3.207);
        for (const level0 of [0.19, 1.727, 2.707]) round(steel, col + side * 0.073, level0, 0.448, 0.044, 0.071);
      }
      if (commercial) {
        const tea = i === 7;
        const bakery = i === 6;
        // Shop windows use different slices. Keep all furniture inside the
        // solid shop line and under the awning, out of the pedestrian lane.
        const area = ww - 0.32;
        const start = (bakery ? 0 : 0.5) + (side > 0 ? 0.136 : 0.008);
        quad(
          kitchens,
          ...pos(mid, 1.55, 0.219),
          area,
          3.06,
          yaw,
          0.352,
          0.481,
          start,
          (tea && side < 0 ? 0 : 0.5) + 0.009,
        );
        box(tea ? mint : cedar, mid, 0.056, 0.686, ww - 0.2, 0.104, 1.122);
        box(tea ? cool : rim, mid, 2.844, 0.32, area, 0.059, 0.064);
        if (bakery) {
          box(cedar, mid, 0.423, 0.635, area, 0.711, 0.911);
          for (const e of [-1, 1]) box(brass, mid + e * (area / 2 - 0.036), 1.31, 1.08, 0.059, 1.913, 0.062);
          for (let row = 0; row < 4; row++) {
            const y = 0.767 + 0.469 * row;
            box(cedar, mid, y, 0.731, area, 0.054, 0.873);
            box(rim, mid, y - 0.018, 1.152, area, 0.024, 0.04);
            if (row === 3) continue;
            const count = row === 1 ? 3 : 5;
            for (let a = 0; a < count; a++) {
              const u = mid + ((a - (count - 1) / 2) * (area - 0.186)) / count;
              if (row === 1) {
                round(topping[side === 1 ? 4 : 1], u, y + 0.128, 0.811, 0.236, 0.21);
                round(linen, u, y + 0.247, 0.811, 0.233, 0.045);
                for (let k = 0; k < 4; k++) oval(
                    topping[5],
                    u + Math.sin(k * 1.57) * 0.128,
                    y + 0.293,
                    0.811 + Math.cos(k * 1.57) * 0.128,
                    0.042,
                    0.047,
                    0.046,
                  );
              } else if (side === -1) {
                oval(topping[row === 2 ? 2 : 0], u, y + 0.157, 0.824, 0.156, 0.132, 0.241);
                for (const e of [-1, 1]) box(linen, u + e * 0.047, y + 0.277, 0.864, 0.019, 0.012, 0.166, -0.26);
              } else {
                round(topping[1], u, y + 0.069, 0.942, 0.115, 0.083, 0.159);
                round(topping[0], u, y + 0.112, 0.942, 0.137, 0.012);
                oval(topping[a % 2 ? 1 : 2], u, y + 0.094, 0.503, 0.152, 0.102, 0.182);
              }
            }
          }
        } else {
          const centres = tea ? [mid - side * 0.64] : [mid - 1.08, mid + 1.08];
          const wood = tea ? bamboo : tin;
          for (const u of centres) {
            // High stools tucked in pairs, and bowls / cups left on the counter.
            box(wood, u, 0.936, 0.622, 1.56, 0.086, 0.74);
            for (const e of [-1, 1]) {
              const a = u + e * 0.475;
              round(carbon, a, 0.523, 0.511, 0.049, 0.771);
              round(wood, a, 0.585, 1.002, 0.222, 0.035);
              round(tea ? jade : clay, a, 0.646, 1.002, 0.235, 0.079);
              round(iron, a, 0.344, 1.002, 0.048, 0.464);
              round(iron, a, 0.144, 1.002, 0.184, 0.079, 0.062);
              if (tea) {
                round(e === 1 ? mint : topping[1], a, 1.139, 0.702, 0.083, 0.312, 0.113);
                round(linen, a, 1.309, 0.702, 0.121, 0.032);
                round(jade, a, 1.371, 0.702, 0.013, 0.141);
                box(cedar, a, 0.913, 1.191, 0.37, 0.422, 0.056);
              } else {
                round(linen, a, 1.038, 0.682, 0.079, 0.131, 0.157);
                round(navy, a, 1.104, 0.682, 0.156, 0.021);
                for (const t of [-1, 1]) box(cedar, a + 0.196 + t * 0.019, 1.012, 0.66, 0.013, 0.014, 0.33, 0.22);
              }
            }
            round(tea ? linen : red, u, 1.061, 0.522, 0.078, 0.163);
            round(carbon, u, 1.189, 0.522, 0.042, 0.098, 0.028);
            round(iron, u, 2.62, 0.804, 0.014, 0.58);
            round(tea ? brass : carbon, u, 2.324, 0.804, 0.233, 0.215, 0.072);
            oval(flame, u, 2.204, 0.804, 0.156, 0.073, 0.146);
          }
          if (tea) {
            const a = mid + side * 1.157;
            round(mint, a, 0.431, 0.733, 0.288, 0.642, 0.374);
            round(jade, a, 0.731, 0.733, 0.386, 0.086);
            for (let k = 0; k < 14; k++) {
              const h = 0.974 + r() * 0.915;
              const u = a + Math.sin(k * 2.411) * 0.362;
              const d = 0.739 + Math.cos(k * 2.411) * 0.233;
              rod(topping[6], [a, 0.758, 0.733], [u, h, d], 0.021);
              oval(k % 2 ? jade : topping[6], u, h, d, 0.137, 0.255, 0.081);
            }
            for (const da of [-1, 0, 1]) box(brass, mid + (da * area) / 2, 1.527, 1.228, 0.049, 2.977, 0.043);
            for (const yy of [0.173, 2.599]) box(brass, mid, yy, 1.228, area, 0.075, 0.066);
          }
        }
      } else if (ww > 0.8) {
        box(tin, mid, 1.51, 0.177, ww - 0.13, 2.89, 0.031);
        for (let j = 0; j < 14; j++) box(iron, mid, 0.23 + 0.194 * j, 0.194, ww - 0.15, 0.032, 0.018);
      }
      box(cloth, side * (w * 0.5 - 0.157), 1.53, 0.182, 0.295, 3.06, 0.28);
      box(tin, side * (w * 0.5 - 0.157), 0.28, 0.221, 0.307, 0.56, 0.238);
      box(brass, side * (glassw / 2), 1.56, 0.224, 0.113, 3.1, 0.202);
      box(carbon, side * (glassw / 2 + 0.088), 1.55, 0.217, 0.047, 3.1, 0.099);
    }
    if (i === 4) {
      coat(7, ...pos(0, 1.51, 0.181), glassw, 3.02, yaw);
      box(cedar, 0, 2.363, 0.248, glassw, 0.07, 0.175);
      for (const t of [-2, 1]) box(socket, t * 0.994, 1.51, 0.213, 0.09, 3.021, 0.054);
    } else quad(
        kitchens,
        ...pos(0, 1.51, 0.181),
        glassw,
        3.02,
        yaw,
        0.488,
        0.483,
        (style % 2) * 0.5 + 0.006,
        (style > 1 ? 0 : 0.5) + 0.008,
      );
    // Keep bright shelves inside the storefront instead of a flush decal.
    if (i === 5) {
      // Two storeys, stainless balcony rail and an open mezzanine.
      box(red, 0, 5.128, 0.156, w - 0.05, 3.956, 0.303);
      for (let bay = -1; bay <= 1; bay++) {
        const a = bay * 4.86;
        quad(kitchens, ...pos(a, 4.953, 0.318), 4.556, 2.85, yaw, 0.478, 0.478, 0.509, 0.509);
        box(iron, a, 3.362, 0.701, 4.874, 0.261, 1.39);
        box(ruby, a, 3.299, 1.407, 4.875, 0.073, 0.043);
        for (const side of [-1, 1]) {
          const u = a + side * 1.131;
          box(bamboo, u, 4.311, 0.796, 1.73, 0.089, 0.738);
          for (const e of [-1, 1]) {
            const t = u + e * 0.472;
            round(iron, t, 3.881, 0.65, 0.054, 0.825);
            round(linen, t, 4.426, 0.842, 0.079, 0.132, 0.157);
            box(clay, t, 4.053, 1.062, 0.43, 0.095, 0.446);
            box(cedar, t, 4.211, 1.26, 0.423, 0.741, 0.046);
          }
          round(iron, u, 6.021, 0.95, 0.016, 0.887);
          round(linen, u, 5.608, 0.95, 0.277, 0.165, 0.122);
          oval(flame, u, 5.54, 0.95, 0.219, 0.116, 0.207);
        }
        for (const y of [3.64, 4.261, 4.622]) box(tin, a, y, 1.315, 4.865, 0.049, 0.051);
        for (let k = 0; k < 5; k++) box(tin, a + (k - 2) * 0.97, 4.043, 1.315, 0.036, 1.13, 0.042);
        for (const side of [-1, 1]) box(red, a + side * 2.43, 4.872, 0.767, 0.274, 3.122, 1.396);
      }
      box(carbon, 0, 7.143, 0.741, w, 1.487, 1.483);
      sign(0, 7.112, 1.492, 12.081, 1.412);
      for (const y of [6.418, 7.871]) box(iron, 0, y, 1.485, w, 0.049, 0.062);
    } else {
      box(carbon, 0, 3.669, 0.21, w - 0.042, 1.196, 0.41);
      sign(0, commercial ? 3.697 : 3.729, 0.423, Math.min(w - 0.12, 8.42), commercial ? 1.024 : 0.942);
      for (const y of [3.122, 4.235]) box(brass, 0, y, 0.425, w - 0.08, 0.048, 0.053);
    }
    box(flame, 0, 3.043, 0.44, w - 0.36, 0.07, 0.19);
    // Keep the text above a player's sightline on the opposite pavement.
    // The earlier 2.27 m valance obscured the middle of both shop names.
    const out = s.canopy;
    if (!commercial) {
      // Small bulbs under the valance, tilted brackets and a loop of cable.
      const bulb = (j: number): V => [(j - 3) * 0.79, 2.573 + 0.109 * ((j - 3) / 3) ** 2, 1.69];
      for (let j = 0; j < 7; j++) {
        const [u, h0, off] = bulb(j);
        if (j) rod(socket, bulb(j - 1), bulb(j), 0.009);
        round(socket, u, h0 - 0.044, off, 0.042, 0.096, 0.029, 7);
        oval(flame, u, h0 - 0.132, off, 0.049, 0.066, 0.049);
      }
      for (const e of [-1, 1]) rod(socket, bulb(e < 0 ? 0 : 6), [e * w * 0.48, 2.778, 1.683], 0.013);
    }
    const strips = Math.max(14, Math.round(w / 0.323));
    // Slightly sagging striped tarp, hem, struts and a rain gutter.
    for (let j = 0; j < strips; j++) {
      const u = ((j + 0.5) * w) / strips - w / 2;
      const m =
        i === 0 || i === 3
          ? [navy, linen, clay, linen][j % 4]
          : i === 5
            ? clay
            : i === 4
              ? j % 4 === 2
                ? sunFaded
                : cloth
              : j % 2
                ? linen
                : cloth;
      const l = out - 0.14;
      const h = (commercial ? 2.741 : 2.707) + 0.022 * Math.cos(u * 1.3 + i) + 0.08 * ((2 * u) / w) ** 2;
      const clothGeo = new T.BoxGeometry(w / strips + 0.011, 0.032, Math.hypot(l, 3.068 - h)).rotateX(
        Math.atan2(3.068 - h, l),
      );
      put(clothGeo.rotateY(yaw).translate(...pos(u, (h + 3.068) / 2, out - l / 2)), m);
      box(m, u, h - 0.086, out, w / strips + 0.003, 0.186, 0.037);
      if (!commercial) {
        box(socket, u - (w / strips) * 0.5, h - 0.085, out + 0.018, 0.008, 0.17, 0.008);
        oval(m, u, h - 0.151, out, (0.515 * w) / strips, 0.095, 0.027);
      }
    }
    for (const side of [-1, 1]) {
      const j = side * (w * 0.5 - 0.24);
      rod(tin, [j, 2.14, 0.18], [j, 2.748, out - 0.05], 0.033);
      rod(iron, [j, 3.06, 0.19], [j, 2.71, out - 0.05], 0.035);
      box(iron, j, 2.47, 0.264, 0.104, 0.91, 0.146);
    }
    rod(carbon, [-w / 2, 2.725, out - 0.048], [w / 2, 2.725, out - 0.048], 0.036);
    // Dish name faces the incoming traffic on both sides.
    const blade = i === 5 ? w / 2 - 0.098 : (s.u === -1 ? -1 : 1) * (w / 2 - 0.74);
    const level = i === 5 ? 5.01 : 5.73;
    box(carbon, blade, level, 0.92, 0.115, 2.51, 1.07);
    for (const side of [-1, 1]) {
      box(brass, blade, level + side * 1.19, 0.762, 0.14, 0.05, 1.611);
      sign(blade + side * 0.064, level, 0.926, 1.05, 2.45, 2, (side * pi) / 2);
    }
    // A few aging cable runs and balcony bars above the market.
    if (!commercial) {
      for (const y of [5.04, 5.25, 5.298, 6.34, 8.23]) box(iron, 0, y, 0.418, w, 0.035, 0.034);
      for (let j = 0; j < Math.round(w * 3); j++) box(tin, -w * 0.5 + 0.12 + j * 0.329, 5.683, 0.405, 0.028, 1.28, 0.034);
      for (const side of [-1, 1]) {
        const a = side * (w * 0.5 - 0.173);
        rod(tin, [a, 4.58, 0.132], [a, 11, 0.132], 0.063);
        for (const y of [5.5, 7.83, 10.14]) round(iron, a, y, 0.132, 0.085, 0.095);
      }
    }
    // Stainless counter, adjustable feet, warm bulbs and utensils. Different
    // pots, trays and glazing make the stalls readable below the canopy.
    box(iron, 0, 0.49, 0.605, 4.18, 0.85, 0.923);
    box(steel, 0, 0.964, 0.608, 4.27, 0.118, 0.969);
    box(steel, 0, 0.988, 1.099, 4.291, 0.037, 0.045);
    box(socket, 0, 0.899, 1.094, 4.21, 0.036, 0.03);
    box(steel, 0, 0.16, 1.087, 4.192, 0.036, 0.042);
    box(cloth, 0, 0.52, 1.078, 4.17, 0.74, 0.035);
    sign(0, 0.54, 1.102, 1.97, 0.683, 1);
    for (const side of [-1, 1]) {
      box(steel, side * 2.027, 0.552, 1.111, 0.044, 0.89, 0.04);
      coat(i === 1 ? 8 : 4, ...pos(side * 1.494, 0.536, 1.098), 0.984, 0.694, yaw, 0.946, 0.731);
      const sideYaw = yaw + (side * pi) / 2;
      coat(4, ...pos(side * 2.098, 0.503, 0.609), 0.907, 0.763, sideYaw, 0.84, 0.754);
      for (const post of [0.173, 1.042]) box(steel, side * 2.103, 0.488, post, 0.044, 0.852, 0.037);
      for (const inset of [0.234, 1.017]) {
        box(iron, side * 2.031, 0.091, inset, 0.084, 0.164, 0.077);
        box(socket, side * 2.031, 0.019, inset, 0.11, 0.04, 0.099);
      }
      for (const ht of [0.122, 0.887]) box(tin, side * 2.098, ht, 0.61, 0.036, 0.036, 0.946);
      for (let j = 0; j < 6; j++) box(i % 2 ? brass : tin, side * (1.16 + j * 0.129), 0.54, 1.102, 0.013, 0.68, 0.008);
      box(carbon, side * 1.007, 0.057, 0.941, 2.022, 0.094, 0.051);
      const u = side * 1.56;
      const hh = 2.42 + r() * 0.26;
      round(iron, u, (2.982 + hh) / 2, 1.211, 0.014, 2.982 - hh);
      round(cloth, u, hh, 1.211, 0.221, 0.122, 0.078);
      oval(flame, u, hh - 0.059, 1.211, 0.122, 0.09, 0.122);
    }
    const vapour = (u: number, y: number, d: number) => {
      const [x0, y0, z0] = pos(u, y, d);
      steam.push(new T.Vector3(x0, y0 + datum(x0, z0), z0));
    };
    const pot = (u: number, rad: number, height: number, lidded: boolean) => {
      const y = 1.039 + height;
      round(steel, u, 1.028 + height * 0.5, 0.632, rad, height, rad, compact ? 16 : 32);
      round(steel, u, y + 0.019, 0.632, rad + 0.027, 0.028, rad + 0.024, 24);
      for (const yy of [1.073, y]) round(iron, u, yy, 0.632, rad + 0.012, 0.032);
      if (lidded) {
        round(steel, u, y + 0.063, 0.632, rad + 0.016, 0.091, 0.114, 24);
        round(steel, u, y + 0.117, 0.632, 0.117, 0.032, 0.068);
        for (const t of [-1, 1]) round(iron, u, y + 0.153, 0.632 + t * 0.064, 0.014, 0.079, 0.014, 6);
        rod(socket, [u, y + 0.192, 0.556], [u, y + 0.192, 0.708], 0.019);
        if (i !== 1) vapour(u + rad * 0.92, y + 0.04, 0.658);
      } else {
        round(noodle ? topping[2] : topping[4], u, y + 0.028, 0.632, rad - 0.003, 0.016, rad - 0.003, 22);
        vapour(u, y + 0.016, 0.641);
        rod(tin, [u, y + 0.059, 0.61], [u + 0.1, y + 0.31, 0.817], 0.024);
      }
      for (const sign0 of [-1, 1]) {
        const v = u + (rad + 0.065) * sign0;
        box(socket, v, y - 0.092, 0.63, 0.053, 0.046, 0.182);
        for (const e of [-1, 1]) rod(
            steel,
            [v, y - 0.092, 0.631 + e * 0.084],
            [u + sign0 * (rad - 0.017), y - 0.131, 0.631 + e * 0.084],
            0.017,
          );
      }
    };
    const dish = (u: number, z: number, colour: T.Material, n = 1) => {
      for (let j = 0; j < n; j++) {
        const h = 1.086 + j * 0.038;
        round(marble, u, h, z, 0.088, 0.114, 0.168, 14);
        if (!j) {
          round(navy, u, h - 0.019, z, 0.116, 0.013, 0.123, 14);
          round(marble, u, h - 0.047, z, 0.089, 0.024, 0.089, 14);
        }
        round(navy, u, h + 0.053, z, 0.171, 0.016);
      }
      if (n === 1) oval(colour, u, 1.141, z, 0.151, 0.043, 0.148);
    };
    if (style === 2) {
      for (const side of [-1, 1]) {
        const count = side === 1 ? 3 : 5;
        for (let j = 0; j < count; j++) {
          round(bamboo, side * 1.621, 1.113 + 0.149 * j, 0.646, 0.358, 0.149, 0.358, 18);
          for (const dy of [-0.059, 0.059]) round(cedar, side * 1.621, 1.113 + 0.149 * j + dy, 0.646, 0.362, 0.012, 0.362, 18);
        }
        vapour(side * 1.621, 1.046 + count * 0.15, 0.646);
      }
      for (let j = -1; j <= 1; j++) {
        const u = j * 0.76;
        box(tin, u, 1.063, 0.636, 0.734, 0.081, 0.782);
        for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
            oval(
              topping[i === 3 || j === 1 ? 3 : j + 1],
              u + (col - 1.5) * 0.169,
              1.157,
              0.372 + row * 0.174,
              0.083,
              0.081,
              0.084,
            );
          }
      }
    } else if (style === 3 || noodle) {
      pot(-1.542, 0.349, 0.521, true);
      pot(-0.661, 0.365, 0.457, i === 1);
      for (let j = 0; j < 5; j++) dish(0.013 + j * 0.379, 0.84, topping[(j + (noodle ? 2 : 0)) % 7]);
      for (let j = 0; j < 3; j++) dish(0.159 + j * 0.421, 0.454, linen, 3 + j);
      round(steel, 1.761, 1.169, 0.528, 0.128, 0.266, 0.124);
      round(steel, 1.761, 1.302, 0.528, 0.133, 0.023);
      for (const t of [-1, 1]) {
        const loc = 1.306 + 0.081 * t;
        round(t === -1 ? red : brass, loc, 1.15, 0.435, 0.069, 0.239, 0.071, 9);
        round(linen, loc, 1.296, 0.435, 0.061, 0.078, 0.024, 9);
        round(socket, loc, 1.356, 0.435, 0.026, 0.044, 0.023, 9);
      }
      for (let j = 0; j < 13; j++) rod(
          bamboo,
          [1.74, 1.24, 0.539],
          [1.74 + Math.cos(j) * 0.167, 1.55 + r() * 0.18, 0.55 + Math.sin(j) * 0.121],
          0.009,
        );
    } else {
      const pastry = i === 6;
      for (const side of [-1, 1]) for (const z of [0.309, 0.995]) box(brass, side * 2, 1.436, z, 0.053, 0.849, 0.053);
      for (let j = 0; j < 2; j++) {
        const hh = 1.073 + j * 0.38;
        box(cedar, 0, hh, 0.643, 4.088, 0.047, 0.767);
        box(rim, 0, hh, 0.99, 4.078, 0.036, 0.039);
        for (let l = 0; l < 12; l++) {
          const u = (l - 5.5) * 0.334;
          if (pastry) {
            oval(topping[(l + j) % 2], u, hh + 0.104, 0.755, 0.153, 0.089, 0.122);
            for (let cut = -1; cut <= 1; cut++) box(linen, u + 0.062 * cut, hh + 0.183 - 0.014 * Math.abs(cut), 0.755, 0.016, 0.006, 0.12, 0.22);
          } else {
            round(topping[(l + j) % 4], u, hh + 0.175, 0.721, 0.094, 0.276, 0.117);
            round(linen, u, hh + 0.318, 0.721, 0.122, 0.032);
            round(jade, u, hh + 0.357, 0.721, 0.011, 0.072);
          }
        }
      }
      box(tin, 0, 1.871, 0.652, 4.116, 0.041, 0.816);
      box(cool, 0, 1.839, 0.952, 4.026, 0.043, 0.043);
    }
    pool(
      wall.x + s.u * 0.92,
      0.026,
      wall.z + s.v * 0.92,
      s.u ? 6.8 : w * 1.23,
      s.u ? w * 1.23 : 6.8,
      i === 7 ? '#6bedd2' : i === 1 ? '#ffd997' : '#ff9d47',
    );
  }
  // Steam uses one small moving particle buffer, disabled away from the
  // counters. The birth positions already include the local slope.
  for (const [x, z, dir, id] of nightCarts) {
    if ([0, 6, 8, 10, 13].includes(id)) steam.push(new T.Vector3(x + dir * 0.55, 1.462 + datum(x, z), z));
  }
  for (const { x, z, hot, side } of counters) {
    if (!hot) continue;
    const u = x + side * 0.82;
    steam.push(new T.Vector3(u, 1.4 + datum(u, z), z));
  }
  const count = steam.length * 6;
  const geom = new T.BufferGeometry();
  const points = new T.BufferAttribute(new Float32Array(count * 3), 3);
  points.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position', points);
  const wisps = new T.Points(
    geom,
    new T.PointsMaterial({
      map: soft,
      transparent: true,
      size: 0.957,
      opacity: 0.269,
      depthWrite: false,
      color: '#fff9df',
    }),
  );
  wisps.visible = false;
  wisps.frustumCulled = false;
  scene.add(wisps);
  return (eye: T.Vector3, t: number, quality: number) => {
    const near =
      quality &&
      eye.y < 12 &&
      ((eye.z > -11 && eye.z < 85 && ((eye.x < -82 && eye.x > -146) || (eye.x > 33 && eye.x < 72))) ||
        (eye.z > 60 && eye.z < 129 && eye.x > -71 && eye.x < 1));
    wisps.visible = !!near;
    if (!near) return;
    for (let i = 0; i < count; i++) {
      const p = steam[Math.floor(i / 6)];
      const phase = (t * 0.883 + (i % 6) / 6 + i * 0.009) % 1;
      points.setXYZ(
        i,
        p.x + Math.sin(i * 1.47 + t * 2.15) * 0.11 * phase,
        p.y + phase * 1.068,
        p.z + Math.sin(i * 0.538 + t * 1.24) * 0.135 * phase,
      );
    }
    points.needsUpdate = true;
  };
}
