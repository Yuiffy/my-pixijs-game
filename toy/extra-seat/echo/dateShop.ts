import * as T from "three";
import { coverGlass, receipt, checkoutScreen, chargeStrip, vendingScreen } from "./dateDisplay";
import { paint, pi } from "./art";
import { dateProps, riverX } from "./datePlan";
import { Kit, ceramic, cloth, lamp, matte, metal, palette as p, plaster, wood, tiles } from "./dateKit";
import { coffee } from "./dateFurniture";
import { herbs, posy } from "./datePlants";

type Fixture = (typeof dateProps)[number];
const half = pi / 2;
const neck = new T.CylinderGeometry(0.222, 0.5, 1, 14);

function menu(k: Kit, brand: string) {
  return paint(812, 612, (c, w, h) => {
    c.fillStyle = "#19332d";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ddb370";
    c.lineWidth = 3;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.strokeRect(22, 22, w - 44, h - 44);
    c.fillStyle = "#ffdeb0";
    c.textAlign = "center";
    c.font = "bold 58px SimSun";
    c.fillText(brand, w * 0.5, 126);
    c.font = "22px Georgia";
    c.fillText("COFFEE   •   TEA   •   GATEAU", w * 0.5, 174);
    c.fillRect(76, 206, w - 152, 2);
    const list = [
      ["岭南荔枝拿铁", "32"],
      ["冰滴　／　手冲", "29"],
      ["茉莉鸳鸯", "28"],
      ["厚乳红莓挞", "22"],
      ["两杯特调　＋　甜点", "66"],
    ];
    list.forEach(([item, price], i) => {
      const y = 269 + i * 59;
      c.font = "bold 34px Microsoft YaHei";
      c.textAlign = "left";
      c.fillStyle = i === 4 ? "#ffa979" : "#eddccc";
      c.fillText(item, 89, y);
      c.textAlign = "right";
      c.font = "bold 34px Georgia";
      c.fillText(price, w - 92, y);
      c.fillRect(473, y - 14, 125, 1);
    });
    c.textAlign = "center";
    c.font = "bold 18px Microsoft YaHei";
    c.fillStyle = "#cdad81";
    c.fillText("堂食可续杯　　/　　可提供温水与打包袋", w * 0.5, 566);
    for (let i = 0; i < 7500; i++) {
      c.fillStyle = k.random() > 0.5 ? "#05080719" : "#fff1";
      c.fillRect(k.random() * w, k.random() * h, 2, 2);
    }
  });
}

function coffeeBar(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  const lead = half;
  const f = k.frame(x, z, lead);
  const barWidth = d - 0.08;
  const size = w - 0.047;
  const top = 0.958;
  const cap = barWidth * 0.5;
  const front = size * 0.5;
  const hue = z > 44 ? 0x97442b : p.teal;
  const name = z > 44 ? "汀 岸 咖 啡" : "未 晚 咖 啡";
  f.box(0, 0.44, front - 0.46, barWidth, 0.834, 0.806, hue, wood);
  f.box(0, 0.891, front - 0.437, barWidth, 0.107, 0.904, p.linen, plaster);
  f.box(0, 0.819, front - 0.039, barWidth, 0.048, 0.094, p.brass, metal);
  f.box(0, 0.116, front - 0.034, barWidth, 0.077, 0.053, p.brass, metal);
  const slats = Math.floor(barWidth / 0.126);
  for (let j = 0; j < slats; j++) f.box(
      (j / (slats - 1) - 0.5) * (barWidth - 0.13),
      0.481,
      front - 0.044,
      0.044,
      0.623,
      0.079,
      0xa77a50,
      wood,
    );
  f.box(0, 1.39, -front + 0.217, barWidth, 2.73, 0.403, hue, wood);
  for (const dx of [-1, 1]) {
    f.box(dx * (cap - 0.078), 1.46, -front + 0.386, 0.11, 2.924, 0.76, p.rosewood, wood);
    f.box(dx * (cap - 0.12), 0.481, 0, 0.192, 0.892, size - 0.057, hue, wood);
    f.box(dx * (cap - 0.145), 0.892, 0, 0.245, 0.074, size - 0.069, p.linen, plaster);
    f.box(dx * (cap - 0.126), 1.455, front - 0.092, 0.055, 2.86, 0.072, p.brass, metal);
  }
  for (const y of [0.922, 1.781, 2.52]) {
    for (const dx of [-1, 1]) f.box(dx * (cap - 0.691), y, -front + 0.446, 1.256, 0.071, 0.452, p.wood, wood);
  }
  f.box(0, 2.837, 0, barWidth, 0.223, size, hue, wood);
  f.box(0, 2.85, front - 0.064, barWidth, 0.084, 0.119, p.brass, metal);
  f.box(0, 2.691, front - 0.484, barWidth - 0.166, 0.074, 0.044, p.cream, lamp);
  const [mx, mz] = f.point(0, -front + 0.433);
  k.board(mx, 1.931, mz, 1.638, 1.324, lead, menu(k, name));
  const [sx, sz] = f.point(0, front + 0.021);
  k.sign(sx, 2.828, sz, 2.227, 0.412, lead, name, "COFFEE  ·  BAKERY", "#243b31", "#ffda97", true);

  // Brass espresso machine, pressure gauge, portafilters and a stack of cups.
  const device = -0.495;
  const forward = front - 0.53;
  f.box(device, 1.072, forward, 0.921, 0.213, 0.461, p.iron, metal);
  f.box(device, 1.337, forward - 0.14, 0.858, 0.478, 0.195, p.iron, metal);
  f.box(device, 1.507, forward + 0.03, 0.946, 0.169, 0.499, hue, metal);
  f.box(device, 1.412, forward + 0.042, 0.926, 0.036, 0.451, p.brass, metal);
  f.box(device, 1.18, forward + 0.074, 0.893, 0.031, 0.252, p.zinc, metal);
  for (let j = 0; j < 10; j++) f.box(device + (j - 4.5) * 0.074, 1.203, forward + 0.112, 0.014, 0.018, 0.19, p.brass, metal);
  for (const side of [-1, 1]) {
    const u = device + side * 0.231;
    const [a, c] = f.point(u, forward + 0.085);
    k.cyl(a, 1.377, c, 0.071, 0.063, p.zinc, metal);
    k.cyl(a, 1.342, c, 0.062, 0.016, p.brass, metal);
    k.pot(a, 1.258, c, 0.058, 0.103, p.ivory);
    f.rod(u, 1.361, forward + 0.095, u + side * 0.046, 1.363, forward + 0.308, 0.015, p.charcoal);
    for (let j = 0; j < 4; j++) f.box(
        u + (j - 1.5) * 0.048,
        1.507,
        forward + 0.286,
        0.029,
        0.04,
        0.011,
        j === 1 ? p.green : p.lantern,
        lamp,
      );
    const [nx, nz] = f.point(device + side * 0.496, forward + 0.238);
    k.pipe(nx, 1.504, nz, nx, 1.192, nz + 0.071, 0.012, p.zinc);
  }
  const [gx, gz] = f.point(device, forward + 0.293);
  k.cyl(gx, 1.503, gz, 0.057, 0.027, p.brass, metal, lead, half);
  k.cyl(gx + 0.02, 1.503, gz, 0.043, 0.016, p.ivory, ceramic, lead, half);
  f.rod(device, 1.5, forward + 0.326, device - 0.021, 1.537, forward + 0.326, 0.005, p.charcoal);
  for (let j = 0; j < 5; j++) {
    const [a, c] = f.point(device + (j - 2) * 0.145, forward - 0.088);
    k.pot(a, 1.656, c, 0.063, 0.105, p.ivory);
    k.cyl(a, 1.719, c, 0.06, 0.023, p.cream, ceramic);
  }
  const [gr, grz] = f.point(-1.299, forward - 0.029);
  k.cyl(gr, 1.047, grz, 0.142, 0.166, p.charcoal, metal);
  k.cyl(gr, 1.266, grz, 0.093, 0.36, p.zinc, metal);
  k.pot(gr, 1.54, grz, 0.153, 0.248, 0x604028, ceramic);
  k.cyl(gr, 1.682, grz, 0.146, 0.028, p.charcoal, metal);
  // Counter display, printed receipts and one cup left to collect.
  f.box(0.55, 1.094, forward, 0.309, 0.281, 0.241, p.charcoal, metal);
  f.box(0.55, 1.254, forward + 0.111, 0.39, 0.244, 0.036, p.iron, metal, 0, -0.23);
  const [sx1, sz1] = f.point(0.55, forward + 0.136);
  checkoutScreen(k, sx1, 1.258, sz1, 0.363, 0.219, lead, -0.23, name);
  f.box(0.94, 0.989, forward + 0.141, 0.137, 0.055, 0.212, p.linen, cloth);
  for (let j = 0; j < 7; j++) f.box(0.937, 1.022, forward + 0.073 + 0.021 * j, 0.089, 0.001, 0.007, p.iron, matte);
  f.box(0.94, 1.013, forward + 0.081, 0.184, 0.136, 0.184, p.charcoal, metal);
  f.box(0.94, 1.087, forward + 0.083, 0.161, 0.007, 0.018, p.zinc, metal);
  const [px, pz] = f.point(0.94, forward + 0.052);
  receipt(k, px, pz, 1.16, lead);
  const [u, v] = f.point(1.554, front - 0.36);
  coffee(k, u, top, v, -half, true);
  const [a, h] = f.point(-1.824, front - 0.343);
  k.pot(a, 1.055, h, 0.123, 0.215, p.ivory);
  herbs(k, a, 1.17, h, 0.25, 12);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const [xx, zz] = f.point(side * (cap - 0.22 - j * 0.17), -front + 0.478);
      for (let m = 0; m < 2; m++) {
        const y = m ? 1.831 : 0.966;
        const tint = k.pick([0x67472f, 0x623821, 0xa16030, p.teal]);
        const ht = 0.225 + k.random() * 0.084;
        k.cyl(xx, y + ht * 0.5, zz, 0.064, ht, tint, ceramic);
        k.cyl(xx, y + ht * 0.42, zz, 0.065, ht * 0.32, p.linen, cloth);
        k.shape(neck, xx, y + ht + 0.029, zz, 0.128, 0.058, 0.128, tint, ceramic);
        k.cyl(xx, y + ht + 0.077, zz, 0.031, 0.089, tint, ceramic);
        k.cyl(xx, y + ht + 0.128, zz, 0.033, 0.027, p.brass, metal);
      }
    }
    for (const y of [1.744, 2.478]) {
      f.box(side * (cap - 0.691), y, -front + 0.629, 1.186, 0.018, 0.048, p.cream, lamp);
      const [barX, barZ] = f.point(side * (cap - 0.691), -front + 0.595);
      k.glow(barX, y - 0.079, barZ, p.lantern, 1.44, 0.72, 0.35);
    }
    const [lx, lz] = f.point(side * 1.221, 0);
    k.light(lx, lz, 0xffc48a, 3.5, 0.591);
    k.glow(lx, 2.61, lz, p.lantern, 1.632, 0.519, 0.21);
  }
  k.shadow(x, z, w * 1.64, d * 1.44, 0.91);
}

function flowers(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  const angle = x < riverX - 11 ? half : -half;
  const f = k.frame(x, z, angle);
  const sizes = [0xc73937, 0xffb398, 0xfffce7, 0xfffbe2, 0xfff4df, 0xffb6a0, 0xe05f55];
  const colors = [0x8c4f38, 0x72725c, 0x344f4c, 0x774434, 0x594341, 0x264049];
  for (let shelf = 0; shelf < 3; shelf++) {
    const elevation = 0.216 + shelf * 0.316;
    const depth = w * 0.29 - 0.691 * shelf;
    f.box(0, elevation * 0.5, depth, d - 0.081, elevation, 0.701, p.rosewood, wood);
    f.box(0, elevation + 0.034, depth, d, 0.072, 0.75, p.copper, metal);
    f.box(0, elevation + 0.022, depth + 0.38, d - 0.037, 0.019, 0.019, p.cream, lamp);
    for (let j = 0; j < 6; j++) {
      const [a, v] = f.point((j - 2.5) * 0.665, depth - 0.004);
      const tint = colors[(j + shelf) % colors.length];
      const wide = 0.161 + k.random() * 0.032;
      const top = elevation + 0.375 + 0.064 * k.random();
      k.pot(a, (top + elevation + 0.069) * 0.5, v, wide, top - elevation - 0.069, tint, ceramic);
      k.cyl(a, top - 0.011, v, wide + 0.008, 0.031, p.brass, metal);
      k.cyl(a, top + 0.006, v, wide - 0.014, 0.009, 0x382b26, plaster);
      herbs(k, a, top + 0.011, v, 0.415, 10);
      posy(
        k,
        a,
        top + 0.007,
        v,
        0.245,
        0.34 + k.random() * 0.212,
        8,
        z < 22 && (j === 2 || j === 3) ? 0xffffea : sizes[(j + shelf) % sizes.length],
      );
      if ((j + shelf) % 2 === 0) {
        const u = (j - 2.5) * 0.665;
        f.box(u, elevation + 0.242, depth + wide - 0.006, 0.118, 0.073, 0.012, 0xefe5c5, cloth);
        f.box(u, elevation + 0.251, depth + wide + 0.002, 0.075, 0.012, 0.012, 0x51412b, matte);
      }
      if (shelf === 0 && j % 2 === 1) {
        const u = (j - 2.5) * 0.665;
        const [mx, mz] = f.point(u - 0.111, depth + 0.237);
        f.rod(u - 0.14, top, depth + 0.051, u - 0.111, top + 0.241, depth + 0.236, 0.006, p.brass);
        k.sign(
          mx,
          top + 0.225,
          mz,
          0.25,
          0.141,
          angle,
          ["玫瑰", "白玫瑰", "洋桔梗"][(j - 1) * 0.5],
          ["¥8", "¥9", "¥6"][(j - 1) * 0.5],
          "#faf0da",
          "#582319",
          true,
        );
      }
    }
  }
  for (const u of [-1, 1]) {
    f.box(u * (d * 0.5 - 0.063), 1.146, -w * 0.5 + 0.131, 0.064, 2.263, 0.064, p.brass, metal);
  }
  f.box(0, 2.281, -w * 0.5 + 0.13, d, 0.086, 0.123, p.brass, metal);
  const [tx, tz] = f.point(0, -w * 0.5 + 0.207);
  k.sign(
    tx,
    2.028,
    tz,
    2.63,
    0.419,
    angle,
    z < 22 ? "今天 · 白玫瑰" : "一 枝 也 包 装",
    "花束　 /　 单 枝　 /　 同城配送",
    "#692a28",
    "#f5c09c",
    true,
  );
  f.box(0, 2.263, -w * 0.5 + 0.2, d - 0.17, 0.031, 0.043, p.cream, lamp);
  for (const u of [-1.33, 0, 1.33]) {
    const [jx, jz] = f.point(u, 0.069);
    k.glow(jx, 1.65, jz, p.lantern, 1.32, 0.86, 0.162);
  }
  k.light(x, z, 0xffc98c, 3.41, 0.63);
  k.shadow(x, z, w * 1.42, d * 1.29, 0.86);
}
function refrigerated(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  const flowerShop = x < riverX;
  const lead = half;
  const f = k.frame(x, z, lead);
  f.box(0, 0.399, 0, d, 0.798, w, p.teal, wood);
  f.box(0, 1.04, -w * 0.5 + 0.081, d, 1.54, 0.161, p.rosewood, wood);
  f.box(0, 1.838, 0, d, 0.105, w, p.copper, metal);
  f.box(0, 1.748, w * 0.5 - 0.089, d, 0.043, 0.117, p.cream, lamp);
  const front = w * 0.5;
  const [windowX, windowZ] = f.point(0, front + 0.016);
  coverGlass(k, windowX, 1.292, windowZ, d - 0.088, 0.93, lead);
  f.box(0, 1.263, front - 1.1, d, 0.981, 0.153, p.teal, tiles);
  for (const edge of [-1, 1]) {
    const u = (d * 0.5 - 0.076) * edge;
    f.box(u, 1.28, front - 0.056, 0.108, 1.092, 0.119, p.brass, metal);
    f.box(u, 1.27, -0.547, 0.139, 1.09, w - 1.051, p.rosewood, wood);
    f.box(u, 1.305, front - 0.912, 0.105, 0.981, 0.057, p.brass, metal);
    f.box(u, 1.282, front - 0.168, 0.071, 0.916, 0.021, p.cream, lamp);
    const [x0, z0] = f.point(edge * (d * 0.5 + 0.003), front - 0.529);
    coverGlass(k, x0, 1.289, z0, 1.021, 0.974, lead + edge * half);
    for (let n = 0; n < 6; n++) {
      f.box(
        edge * (d * 0.5 + 0.003),
        0.159 + n * 0.041,
        front - 0.63,
        0.012,
        0.016,
        0.792,
        p.charcoal,
        metal,
      );
    }
    const [hx, hz] = f.point(edge * (d * 0.5 + 0.009), -0.447);
    k.sign(
      hx,
      1.259,
      hz,
      0.817,
      0.519,
      lead + edge * half,
      flowerShop ? "木 棉" : "当 日 烘 焙",
      flowerShop ? "礼品包装" : "BAKED TODAY",
      "#364338",
      "#f2bb79",
      true,
    );
  }
  k.light(x + front - 0.11, z, 0xffcf8f, 3.09, 0.56);
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 0.817 + shelf * 0.429;
    f.box(0, y, w * 0.5 - 0.512, d - 0.08, 0.031, 1.021, p.linen, plaster);
    f.box(0, y, w * 0.5 - 0.019, d, 0.063, 0.042, p.brass, metal);
    f.box(0, y - 0.029, w * 0.5 - 0.099, d - 0.17, 0.015, 0.043, p.cream, lamp);
    const [jx, jz] = f.point(0, front - 0.163);
    k.glow(jx, y + 0.304, jz, p.cream, 2.962, 0.526, 0.31);
    for (let j = 0; j < 7; j++) {
      const u = (j - 3) * 0.561;
      const d0 = w * 0.5 - 0.247;
      const [a, v] = f.point(u, d0);
      if (flowerShop) {
        f.box(
          u,
          y + 0.141,
          d0 - 0.427,
          0.266,
          0.254,
          0.26,
          k.pick([p.coral, p.rosewood, p.teal]),
          cloth,
        );
        f.box(u, y + 0.277, d0 - 0.427, 0.289, 0.033, 0.284, p.brass, metal);
        const c = k.pick([p.coral, 0xfaa583, p.linen, p.teal]);
        f.box(u, y + 0.139, d0, 0.312, 0.239, 0.277, c, cloth);
        f.box(u, y + 0.274, d0, 0.321, 0.057, 0.291, c, matte);
        f.box(u, y + 0.146, d0 + 0.148, 0.034, 0.289, 0.009, p.brass, metal);
        f.box(u, y + 0.296, d0, 0.032, 0.016, 0.308, p.brass, metal);
        for (const s of [-1, 1]) k.bud(a, y + 0.342, v + 0.039 * s, 0.046, 0.052, 0.098, p.brass, metal, half, 0, s * 0.35);
      } else {
        const sweet = (j + shelf) % 3;
        f.box(u, y + 0.041, d0 - 0.458, 0.358, 0.026, 0.321, p.ivory, ceramic);
        for (let row = 0; row < 4; row++) {
          f.box(
            u,
            y + 0.075 + row * 0.038,
            d0 - 0.458,
            0.236,
            0.039,
            0.246,
            row % 2 === 0 ? p.ivory : sweet ? p.rosewood : p.pink,
            ceramic,
          );
        }
        k.cyl(a, y + 0.033, v, 0.176, 0.026, p.ivory, ceramic);
        k.cyl(a, y + 0.12, v, 0.136, 0.15, [0xebc899, 0x70904e, 0x764634][sweet], ceramic);
        k.cyl(a, y + 0.136, v, 0.137, 0.022, p.ivory, ceramic);
        k.cyl(a, y + 0.199, v, 0.13, 0.04, j % 2 ? p.rosewood : p.pink, ceramic);
        for (let m = 0; m < 4; m++) k.bud(
            a + 0.06 * Math.sin(m * half),
            y + 0.24,
            v + 0.06 * Math.cos(m * half),
            0.059,
            0.055,
            0.062,
            shelf ? p.coral : 0xb6793e,
            ceramic,
          );
      }
      f.box(u, y + 0.073, w * 0.5 - 0.027, 0.14, 0.092, 0.021, p.linen, cloth);
      f.box(u, y + 0.093, w * 0.5 - 0.013, 0.095, 0.012, 0.01, p.charcoal, matte);
    }
  }
  const [sx, sz] = f.point(0, w * 0.5 + 0.031);
  k.sign(
    sx,
    0.491,
    sz,
    2.15,
    0.455,
    lead,
    flowerShop ? "花 礼　·　代 写 贺 卡" : "红 莓 挞　·　现 烤",
    flowerShop ? "SAY IT WITH FLOWERS" : "DAILY BAKERY",
    "#18312c",
    "#ffd49d",
  );
  for (const u of [-1.64, 1.64]) {
    for (let n = 0; n < 5; n++) f.box(u, 0.212 + n * 0.037, front + 0.002, 0.67, 0.019, 0.012, p.charcoal, metal);
  }
  k.shadow(x, z, w * 1.47, d * 1.31, 0.89);
}
function cashier(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  k.box(x, 0.49, z, w, 0.931, d, p.wood, wood);
  k.box(x, 0.943, z, w + 0.02, 0.07, d + 0.031, p.linen, plaster);
  for (let j = 0; j < 3; j++) {
    k.box(
      x - 0.318,
      1 + j * 0.036,
      z - 0.873,
      0.792,
      0.031,
      0.879,
      j === 2 ? p.coral : p.linen,
      cloth,
      j * 0.126,
    );
  }
  k.pot(x - 0.723, 1.191, z + 0.876, 0.199, 0.432, p.ivory);
  posy(k, x - 0.723, 1.398, z + 0.876, 0.313, 0.581, 12);
  k.box(x - 0.322, 1.027, z - 0.11, 0.58, 0.066, 0.237, p.charcoal, metal);
  k.box(x - 0.469, 1.268, z - 0.11, 0.054, 0.334, 0.489, p.iron, metal, 0, 0, 0.153);
  k.box(x - 0.372, 1.099, z - 0.11, 0.124, 0.158, 0.195, p.charcoal, metal);
  checkoutScreen(k, x - 0.504, 1.262, z - 0.11, 0.458, 0.297, -half, 0.153, "木棉花房", true);
  for (let j = 0; j < 3; j++) {
    const xx = x - 0.934;
      const zz = z - 0.771 + j * 0.226;
    k.cyl(xx, 1.022, zz, 0.079, 0.084, [0x9c4d44, 0xd2b886, 0x68726d][j], cloth);
    k.cyl(xx, 1.069, zz, 0.084, 0.011, p.linen, cloth);
    k.cyl(xx, 1.075, zz, 0.03, 0.009, p.rosewood, wood);
  }
  k.box(x - 0.525, 1.105, z - 1.087, 0.216, 0.019, 0.454, 0xe3cfad, cloth, 0.19);
  k.box(x - 0.571, 1.118, z - 1.091, 0.014, 0.006, 0.454, p.copper, cloth, 0.19);
  k.box(x - w * 0.5 - 0.011, 0.707, z, 0.022, 0.431, 2.14, p.rosewood, wood);
  k.sign(
    x - w * 0.5 - 0.032,
    0.711,
    z,
    1.98,
    0.357,
    -half,
    "一枝起售   ·   免费包装",
    "写张卡片吧",
    "#54372e",
    "#edcc9f",
    true,
  );
  for (let n = 0; n < 47; n++) {
    k.box(x - w * 0.5 - 0.001, 0.253, z + (n - 23) * 0.091, 0.022, 0.42, 0.038, p.rosewood, wood);
  }
  k.shadow(x, z, w * 1.56, d * 1.34, 0.93);
}

function shelfUnit(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  const colors = [0x304954, 0x993e31, 0x5e7f62, 0x915f42, 0xe2c388, 0x7e3435, 0xefe0bd, 0x2c343e];
  k.box(x, 1.337, z - 0.371, w, 2.61, 0.137, p.rosewood, wood);
  for (let j = 0; j < 6; j++) {
    const y = 0.213 + j * 0.443;
    k.box(x, y, z, w, 0.052, d, p.wood, wood);
    k.box(x, y - 0.016, z + 0.413, w, 0.026, 0.041, p.brass, metal);
    if (j > 0 && j % 2 === 1) k.box(x, y - 0.033, z + 0.35, w - 0.18, 0.014, 0.032, p.cream, lamp);
    if (j === 5) continue;
    for (let slot = 0; slot < 6; slot++) {
      const start = x + (slot - 3) * 0.948 + 0.044;
      let u = start;
      const stack = (j + slot * 3) % 5 === 0;
      if (stack) {
        for (let i = 0; i < 5; i++) {
          const tint = k.pick(colors);
          const off = (k.random() - 0.5) * 0.063;
          k.box(
            u + 0.181 + off,
            y + 0.053 + i * 0.051,
            z + 0.122,
            0.258,
            0.051,
            0.193,
            tint,
            cloth,
            k.random() * 0.15,
          );
          k.box(u + 0.181 + off, y + 0.053 + i * 0.051, z + 0.22, 0.213, 0.024, 0.017, p.linen, cloth);
        }
        u += 0.375;
      }
      while (u < start + 0.801) {
        const width = 0.035 + 0.047 * k.random();
        const h = 0.207 + 0.103 * k.random();
        const hue = k.pick(colors);
        const book = u + width * 0.5;
        const long = 0.17 + 0.041 * k.random();
        const tilt = u + width > start + 0.794 && k.random() > 0.38 ? -0.129 : 0;
        k.box(book, y + h * 0.5 + 0.03, z + 0.133, width, h, long, hue, cloth, 0, 0, tilt);
        k.box(book, y + h * 0.77, z + 0.133 + long * 0.5, width * 0.58, 0.013, 0.009, p.brass, metal);
        if (k.random() > 0.38) k.box(book, y + 0.092, z + 0.134 + long * 0.5, width * 0.71, 0.034, 0.009, p.linen, cloth);
        u += width + 0.005;
      }
      k.box(start - 0.046, y + 0.223, z, 0.032, 0.412, d - 0.073, p.rosewood, wood);
    }
  }
  for (const side of [-1, 1]) k.box(x + side * (w * 0.5 - 0.05), 1.349, z, 0.104, 2.625, d, p.rosewood, wood);
  k.box(x, 2.655, z + 0.381, w, 0.449, 0.113, p.rosewood, wood);
  k.sign(
    x,
    2.667,
    z + 0.448,
    3.19,
    0.378,
    0,
    "借 阅 架",
    "点单后可自取　 /　 离开前请归位",
    "#483025",
    "#eac89a",
  );
  for (const side of [-1, 1]) k.light(x + side * 2.05, z + 0.61, p.lantern, 2.14, 0.32);
  k.shadow(x, z, w * 1.52, d * 2.85, 0.82);
}
function vending(k: Kit, b: Fixture) {
  const { x, z, w, d } = b;
  const f = k.frame(x, z, -half);
  const tint = 0xad4135;
  const edge = d * 0.5;
  const left = -0.169;
  // Recess the cold shelves behind the glass, leaving room for the card
  // reader and the return hatch in the door itself.
  f.box(0, 1.088, -0.141, d - 0.033, 2.093, w - 0.304, tint, metal);
  f.box(0, 0.346, 0.278, d, 0.583, 0.436, tint, metal);
  f.box(0, 2.025, 0.285, d, 0.257, 0.44, tint, metal);
  for (const side of [-1, 1]) {
    f.box(side * (edge - 0.053), 1.177, 0.257, 0.106, 1.57, 0.429, tint, metal);
    f.box(side * (edge - 0.136), 0.052, 0, 0.19, 0.102, 0.759, p.iron, metal);
    f.box(side * (edge - 0.12), 0.192, 0.491, 0.057, 0.032, 0.021, p.brass, metal);
  }
  f.box(0.936, 1.247, 0.308, 0.454, 1.344, 0.351, tint, metal);
  f.box(left, 1.242, 0.175, 1.844, 1.296, 0.134, p.charcoal, metal);
  f.box(left, 1.894, 0.358, 1.817, 0.071, 0.256, p.cream, lamp);
  const drink = [0xa23735, 0xed993d, 0x4593a2, 0x7d523d, 0x89bb58];
  const strip = chargeStrip(k);
  for (let j = 0; j < 3; j++) {
    const h = 0.685 + j * 0.397;
    f.box(left, h, 0.363, 1.789, 0.061, 0.244, p.iron, metal);
    f.box(left, h + 0.041, 0.408, 1.726, 0.011, 0.083, p.cream, lamp);
    const [sx, sz] = f.point(left, 0.489);
    k.board(sx, h, sz, 1.724, 0.061, -half, strip);
    for (let i = 0; i < 10; i++) {
      const a = (i - 4.5) * 0.172 + left;
      const [xx, zz] = f.point(a, 0.349);
      const hue = drink[i % 5];
      const bottle = i % 5 === 1 || i % 5 === 2;
      const height = bottle ? 0.174 : 0.234;
      k.cyl(xx, h + 0.061 + height * 0.5, zz, 0.056, height, hue, ceramic);
      k.cyl(xx, h + 0.157, zz, 0.057, 0.104, 0xf3e7ce, cloth);
      f.box(a, h + 0.157, 0.407, 0.049, 0.048, 0.002, hue, cloth);
      if (bottle) {
        k.shape(neck, xx, h + 0.266, zz, 0.111, 0.069, 0.111, hue, ceramic);
        k.cyl(xx, h + 0.314, zz, 0.03, 0.039, p.zinc, metal);
      } else {
        k.cyl(xx, h + 0.302, zz, 0.057, 0.017, p.zinc, metal);
      }
    }
  }
  const [gx, gz] = f.point(left, 0.492);
  coverGlass(k, gx, 1.248, gz, 1.76, 1.29, -half);
  for (const u of [-1.086, 0.746]) f.box(u, 1.252, 0.484, 0.036, 1.297, 0.036, p.zinc, metal);
  f.box(0.949, 1.384, 0.491, 0.281, 0.584, 0.071, p.charcoal, metal);
  f.box(0.947, 1.237, 0.533, 0.161, 0.055, 0.018, p.zinc, metal);
  f.box(0.947, 1.248, 0.546, 0.112, 0.009, 0.009, p.charcoal, metal);
  f.box(0.947, 0.899, 0.494, 0.203, 0.181, 0.019, p.iron, metal);
  f.box(0.947, 0.912, 0.513, 0.133, 0.019, 0.019, p.green, lamp);
  const [px, pz] = f.point(0.949, 0.534);
  vendingScreen(k, px, 1.478, pz, -half);
  f.box(left, 0.345, 0.497, 1.15, 0.215, 0.041, p.zinc, metal);
  f.box(left, 0.345, 0.522, 1.114, 0.185, 0.021, p.charcoal, metal);
  f.box(left, 0.326, 0.537, 1.041, 0.131, 0.023, p.iron, metal);
  f.box(left, 0.362, 0.551, 0.779, 0.021, 0.017, p.zinc, metal);
  for (let i = 0; i < 8; i++) {
    f.box(0.822, 0.192 + 0.035 * i, 0.503, 0.354, 0.01, 0.012, p.charcoal, metal);
  }
  for (let i = 0; i < 9; i++) f.box(-edge + 0.002, 0.201 + i * 0.052, -0.013, 0.014, 0.013, 0.607, p.charcoal, metal);
  const [xx, zz] = f.point(0, 0.511);
  k.sign(
    xx,
    2.038,
    zz,
    2.266,
    0.146,
    -half,
    "凉 茶     ·     咖 啡     ·     果 汁",
    "",
    "#702d24",
    "#f9d39a",
  );
  k.sign(
    x - 0.142,
    1.66,
    z - edge - 0.012,
    0.523,
    0.341,
    pi,
    "汀 岸 里",
    "COLD DRINKS",
    "#762822",
    "#efc49d",
  );
  k.glow(gx - 0.061, 1.72, gz, p.glacial, 1.23, 1.7, 0.25);
  k.light(x - 0.661, z, p.glacial, 3.6, 0.668);
  k.shadow(x, z, 1.94, 3.48, 0.87);
}

export function shops(k: Kit) {
  for (const b of dateProps) {
    switch (b.type) {
      case "cafeBar":
        coffeeBar(k, b);
        break;
      case "florist":
        flowers(k, b);
        break;
      case "case":
        refrigerated(k, b);
        break;
      case "bar":
        cashier(k, b);
        break;
      case "shelf":
        shelfUnit(k, b);
        break;
      case "vending":
        vending(k, b);
        break;
      default:
        break;
    }
  }
}
