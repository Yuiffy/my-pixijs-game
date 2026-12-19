import * as T from "three";
import { fixed, half, pi, pool, tube } from "./art";
import type { Cabinet } from "./insideCabinet";
import {
  arc,
  lathe,
  oval,
  panel,
  porcelain,
  Prints,
  ring,
  tau,
  type XYZ,
} from "./insideCraft";
import { contact } from "./insideShade";

const cream = 0xe5d8b2;
const sage = 0x4e7565;
const metal = 0x8e9c94;
const cedar = 0x87502e;
const coral = 0xa1341f;
const jade = 0x1d4b47;

function packageLabel(
  sheet: Prints,
  title: string,
  text: string,
  colour: string,
) {
  return sheet.paint(238, 252, (c) => {
    c.fillStyle = "#e2c99b";
    c.fillRect(0, 0, 238, 252);
    c.strokeStyle = colour;
    c.lineWidth = 4;
    c.strokeRect(8, 8, 222, 236);
    c.fillStyle = colour;
    c.fillRect(8, 8, 222, 48);
    c.fillStyle = "#fff0c1";
    c.font = "bold 26px KaiTi";
    c.textAlign = "center";
    c.fillText(title, 119, 43);
    c.fillStyle = colour;
    c.font = text.length === 1 ? "bold 125px KaiTi" : "bold 81px KaiTi";
    c.fillText(text, 119, 174);
    c.font = "18px SimSun";
    c.fillText("・ 棉 川 老 字 号 ・", 119, 223);
  });
}

function staples(t: Cabinet, sheet: Prints) {
  const labels = [
    packageLabel(sheet, "头 道", "生抽", "#773424"),
    packageLabel(sheet, "三 年 陈", "香醋", "#44401f"),
    packageLabel(sheet, "手 工", "黄酒", "#9b4121"),
    packageLabel(sheet, "细 海", "盐", "#315d63"),
    packageLabel(sheet, "绵 白", "糖", "#9d352e"),
    packageLabel(sheet, "高 山", "云雾", "#416444"),
  ];
  const spice = (
    u: number,
    h: number,
    d: number,
    w: number,
    size: number,
    body: number,
    cap: number,
    paper: number,
    tall = false,
  ) => {
    const [x, y, z] = t.at(u, h, d);
    const stem = tall ? 0.578 : 0.801;
    const neck = tall ? 0.407 : 0.822;
    contact(x, y + 0.002, z, w * 3.14, w * 3.07, 0.811);
    porcelain(
      x,
      y,
      z,
      [
        [w * 0.9, 0, body],
        [w, 0.017, body],
        [w, size * stem, body],
        [w * 0.911, size * (stem + 0.069), body],
        [w * neck, size * (stem + 0.111), body],
        [w * neck, size * 0.941, body],
        [w * (neck + 0.063), size * 0.944, cap],
        [w * (neck + 0.077), size, cap],
        [0, size + 0.0014, cap],
      ],
      10,
    );
    if (paper < 0) return;
    const base = size * (tall ? 0.3 : 0.42);
    const height = size * (tall ? 0.342 : 0.451);
    lathe(
      x,
      y,
      z,
      [
        [w + 0.0011, base - height * 0.485],
        [w + 0.0011, base + height * 0.485],
      ],
      cream,
      10,
    );
    sheet.add(
      labels[paper],
      ...t.at(u, h + base, d + w + 0.002),
      w * 1.253,
      height,
      t.yaw,
      0xbda47c,
    );
  };
  const bottom = 1.739;
  const top = 2.223;
  spice(-1.471, bottom, 0.292, 0.082, 0.392, 0x552e15, coral, 0, true);
  spice(-1.211, bottom, 0.204, 0.069, 0.361, 0x2b2920, 0xb28d41, 1, true);
  spice(-1.052, bottom, 0.334, 0.081, 0.343, 0x84411b, coral, 2, true);
  spice(-0.759, bottom, 0.319, 0.112, 0.211, jade, cream, 3);
  spice(-0.488, bottom, 0.327, 0.113, 0.214, coral, cream, 4);
  spice(-0.326, bottom, 0.186, 0.061, 0.159, 0xa26528, coral, -1);
  spice(-0.19, bottom, 0.278, 0.057, 0.192, 0x683323, 0xb26439, -1);
  spice(-1.396, top, 0.295, 0.118, 0.272, 0xab892e, sage, 5);
  spice(-1.105, top, 0.226, 0.107, 0.209, sage, sage, 5);
  // Three rarely used enamel mugs and two mismatched lids.
  for (let i = 0; i < 3; i++) {
    const u = -0.811 + 0.279 * i;
    const d = 0.244 + 0.038 * Math.sin(i * 3.961);
    const [x, y, z] = t.at(u, top, d);
    const band = [jade, coral, 0x345466][i];
    porcelain(
      x,
      y,
      z,
      [
        [0.071, 0, cream],
        [0.078, 0.019, cream],
        [0.081, 0.157, cream],
        [0.084, 0.159, band],
        [0.083, 0.166, band],
        [0.077, 0.166, cream],
        [0.071, 0.021, cream],
        [0, 0.021, cream],
      ],
      11,
    );
    arc(
      [
        t.at(u + 0.068, top + 0.138, d),
        t.at(u + 0.133, top + 0.121, d),
        t.at(u + 0.136, top + 0.051, d),
        t.at(u + 0.068, top + 0.037, d),
      ],
      0.008,
      band,
      5,
    );
    if (i !== 1) {
      lathe(
        x,
        y + 0.166,
        z,
        [
          [0.088, 0],
          [0.081, 0.012],
          [0.022, 0.021],
          [0.013, 0.036],
          [0, 0.036],
        ],
        band,
        10,
      );
    }
    contact(x, y + 0.002, z, 0.268, 0.258, 0.714);
  }
  const flour = (u: number, h: number, scale: number) => {
    const [x, y, z] = t.at(u, h, 0.273);
    porcelain(
      x,
      y,
      z,
      [
        [0.134 * scale, 0, 0x957347],
        [0.168 * scale, 0.039, cream],
        [0.171 * scale, 0.213 * scale, cream],
        [0.169 * scale, 0.23 * scale, sage],
        [0.16 * scale, 0.257 * scale, cream],
        [0.137 * scale, 0.279 * scale, sage],
        [0.171 * scale, 0.298 * scale, cedar],
        [0.169 * scale, 0.327 * scale, cedar],
        [0.039, 0.335 * scale, cedar],
        [0.021, 0.367 * scale, jade],
        [0, 0.367 * scale, jade],
      ],
      14,
    );
    contact(x, y + 0.002, z, 0.527, 0.46, 0.763);
  };
  flour(0.294, top, 1);
  flour(0.688, top, 0.846);
  // The opened sack has been folded over twice and closed with a wood peg.
  for (let i = 0; i < 2; i++) {
    const u = 1.055 + i * 0.344;
    const w = 0.319 - 0.043 * i;
    const h = 0.285 - 0.053 * i;
    const col = i === 1 ? 0xac8451 : 0xd5b77d;
    t.part(u, top + h * 0.5, 0.274, w, h, 0.203, col, 5);
    t.part(u, top + h + 0.012, 0.293, w + 0.012, 0.047, 0.097, 0xb58959, 5);
    t.part(
      u - 0.024,
      top + h + 0.034,
      0.338,
      0.047,
      0.073,
      0.031,
      cedar,
      2,
      0.191,
    );
    sheet.add(
      labels[i === 1 ? 5 : 4],
      ...t.at(u, top + h * 0.515, 0.38),
      0.159,
      0.169,
      t.yaw,
      0xb59472,
    );
  }
  for (let i = 0; i < 2; i++) {
    const [x, y, z] = t.at(0.267 + 0.331 * i, bottom, 0.298);
    for (let j = 0; j < 3 + i; j++) {
      const h = y + j * 0.036;
      porcelain(
        x,
        h,
        z,
        [
          [0.069, 0.001, 0xb8af93],
          [0.078, 0.014, cream],
          [0.121, 0.066, cream],
          [0.129, 0.096, jade],
          [0.124, 0.1, cream],
          [0.06, 0.024, cream],
          [0, 0.021, cream],
        ],
        12,
      );
    }
  }
  // A squat old clay teapot with a ribbed bamboo bail.
  const [px, py, pz] = t.at(1.178, bottom, 0.273);
  porcelain(
    px,
    py,
    pz,
    [
      [0.083, 0.001, cedar],
      [0.131, 0.035, cedar],
      [0.136, 0.117, 0x9c583a],
      [0.108, 0.157, cedar],
      [0.091, 0.161, 0x562d21],
      [0.093, 0.176, cedar],
      [0.042, 0.197, cedar],
      [0.019, 0.229, cedar],
      [0, 0.23, cedar],
    ],
    14,
  );
  arc(
    [
      t.at(1.057, bottom + 0.086, 0.274),
      t.at(1.026, bottom + 0.271, 0.274),
      t.at(1.178, bottom + 0.347, 0.274),
      t.at(1.334, bottom + 0.268, 0.274),
      t.at(1.305, bottom + 0.085, 0.274),
    ],
    0.013,
    0xb38f50,
    11,
  );
  arc(
    [
      t.at(1.256, bottom + 0.061, 0.29),
      t.at(1.369, bottom + 0.117, 0.29),
      t.at(1.394, bottom + 0.181, 0.29),
      t.at(1.446, bottom + 0.192, 0.29),
    ],
    0.021,
    cedar,
    6,
  );
}

function dryingRack(t: Cabinet) {
  // A stainless dish drainer beside the sink.
  const u = 0.776;
  const h = 0.908;
  const rod = (a: XYZ, b: XYZ, size = 0.006) => tube(...a, ...b, size, metal);
  t.part(u, h + 0.019, 0.34, 0.519, 0.03, 0.351, sage, 5);
  for (const side of [-1, 1]) {
    const d = 0.34 + 0.131 * side;
    rod(t.at(u - 0.24, h + 0.098, d), t.at(u + 0.24, h + 0.098, d));
    rod(t.at(u - 0.237, h + 0.156, d), t.at(u + 0.237, h + 0.156, d));
    for (const end of [-1, 1]) rod(
        t.at(u + 0.221 * end, h + 0.039, d),
        t.at(u + 0.221 * end, h + 0.182, d),
      );
    rod(
      t.at(u + 0.218 * side, h + 0.118, 0.206),
      t.at(u + 0.218 * side, h + 0.118, 0.469),
    );
  }
  for (let j = 0; j < 6; j++) {
    const v = u - 0.158 + 0.064 * j;
    arc(
      [
        t.at(v, h + 0.171, 0.217),
        t.at(v, h + 0.052, 0.252),
        t.at(v, h + 0.052, 0.429),
        t.at(v, h + 0.169, 0.478),
      ],
      0.0056,
      metal,
      4,
    );
    if (j === 2 || j === 5) continue;
    const [x, y, z] = t.at(v - 0.023, h + 0.179, 0.341);
    const r = j < 2 ? 0.144 : 0.124;
    const face = new T.LatheGeometry(
      [
        new T.Vector2(0, -0.017),
        new T.Vector2(0.071, -0.017),
        new T.Vector2(r, 0.014),
        new T.Vector2(r, 0.021),
        new T.Vector2(0.089, 0.005),
        new T.Vector2(0, -0.006),
      ],
      14,
    )
      .rotateX(half - 0.29)
      .translate(x, y, z);
    fixed(face, j === 3 ? 0xa8be9c : cream, 5);
    fixed(
      new T.TorusGeometry(r - 0.004, 0.0032, 3, 14)
        .rotateX(-0.29)
        .translate(x, y, z + 0.021),
      j === 3 ? coral : jade,
      5,
    );
  }
  const [x, y, z] = t.at(0.453, h, 0.207);
  porcelain(
    x,
    y,
    z,
    [
      [0.047, 0, 0x789154],
      [0.052, 0.037, 0xa5bc64],
      [0.039, 0.179, 0x9db960],
      [0.023, 0.196, sage],
      [0.024, 0.211, cream],
      [0.009, 0.219, cream],
      [0.008, 0.245, cream],
      [0, 0.246, cream],
    ],
    10,
  );
  t.part(0.434, h + 0.25, 0.208, 0.076, 0.015, 0.022, cream, 5);
  // Blue-and-white striped dish towel over the cabinet handle.
  panel(
    (f, v) => {
      const row = Math.round(17 * v);
      if (row === 2 || row === 4) return jade;
      return Math.cos(f * 8 * pi) > 0.23 ? 0xc0c4a7 : 0x8eaaa0;
    },
    16,
    17,
    (f, v) => {
      const width = 0.261 - 0.069 * v;
      const drape = 0.009 * Math.cos(9 * pi * f + v * 0.549);
      return t.at(
        0.395 + (f - 0.5) * width,
        0.314 + 0.404 * v + 0.014 * (1 - v) * Math.cos(f * pi * 4),
        0.671 + drape - 0.019 * v ** 11,
      );
    },
  );
  t.part(0.4, 0.72, 0.649, 0.269, 0.022, 0.048, metal, 5);
  const [sx, sy, sz] = t.at(0.152, h + 0.008, 0.319);
  ring(sx, sy + 0.004, sz, 0.061, 0.0052, metal, 13);
  oval(sx, sy + 0.002, sz, 0.092, 0.004, 0.092, 0x253839, 0, 0, 11);
  for (let i = 0; i < 5; i++) {
    const dx = Math.sin((tau * i) / 5);
      const dz = Math.cos((tau * i) / 5);
    oval(
      sx + 0.026 * dx,
      sy + 0.0047,
      sz + 0.026 * dz,
      0.013,
      0.003,
      0.014,
      0x778e88,
      0,
      0,
      5,
    );
  }
}

function prepBoard(t: Cabinet) {
  const [x, y, z] = t.at(2.01, 0.905, 0.362);
  lathe(
    x,
    y,
    z,
    [
      [0.187, 0.001],
      [0.218, 0.014],
      [0.218, 0.061],
      [0.206, 0.071],
      [0, 0.071],
    ],
    0xc08d58,
    24,
    2,
  );
  const h = 0.976;
  const blade = 1.932;
  t.part(blade, h + 0.019, 0.287, 0.199, 0.008, 0.079, metal, 5, 0.038);
  t.part(
    blade + 0.159,
    h + 0.021,
    0.287,
    0.137,
    0.027,
    0.037,
    cedar,
    2,
    -0.011,
  );
  for (let i = 0; i < 4; i++) {
    const a = 0.47 * i;
    const [cx, cy, cz] = t.at(
      1.946 + 0.048 * i,
      h + 0.008 + 0.002 * i,
      0.443 + 0.009 * Math.sin(i * 44.57),
    );
    oval(cx, cy, cz, 0.043, 0.014, 0.069, 0xdec37b, a, 0.119, 7);
  }
  const [gx, gy, gz] = t.at(2.304, 0.905, 0.351);
  for (let i = 0; i < 2; i++) {
    const u = gx + 0.073 * i;
    const v = gz - 0.045 * i;
    for (let j = 0; j < 7; j++) {
      const a = (j * tau) / 7;
      oval(
        u + 0.022 * Math.sin(a),
        gy + 0.03,
        v + 0.022 * Math.cos(a),
        0.038,
        0.057,
        0.033,
        0xe7d4ad,
        a,
        0.19,
        6,
      );
    }
    lathe(
      u,
      gy,
      v,
      [
        [0.026, 0.013],
        [0.03, 0.044],
        [0.012, 0.061],
        [0.007, 0.091],
        [0, 0.091],
      ],
      0xe4d2ad,
      7,
    );
  }
}

function basket(t: Cabinet) {
  const [x, y, z] = t.at(-2.477, 0.906, 0.327);
  contact(x, y + 0.003, z, 0.617, 0.592, 0.832);
  panel(
    (u, v) => ((Math.round(u * 36) + Math.round(v * 9)) % 2 === 0 ? 0xb5783d : 0x744524),
    36,
    9,
    (u, v) => {
      const r = 0.126 + 0.071 * v + 0.004 * Math.sin(v * 9 * pi + u * 36 * pi);
      return [
        x + r * Math.sin(tau * u),
        y + 0.138 * v,
        z + r * Math.cos(tau * u),
      ];
    },
  );
  ring(x, y + 0.138, z, 0.196, 0.008, 0xa46d32, 21);
  for (let i = 0; i < 9; i++) {
    const a = 2.398 * i;
    const d = i < 6 ? 0.118 : 0.062;
    oval(
      x + d * Math.sin(a),
      y + (i < 6 ? 0.131 : 0.192),
      z + d * Math.cos(a),
      0.091,
      0.098,
      0.103,
      [0xe98529, 0xb7331e, 0x9caa4c][i % 3],
      a,
      0.2,
      8,
    );
  }
  for (let i = 0; i < 8; i++) {
    const v = -2.414 + 0.041 * (i % 3);
    const l = 0.374 + 0.142 * Math.sin(i * 23.64);
    const d = 0.268 + i * 0.024;
    arc(
      [
        t.at(v, 1.055, d),
        t.at(v + 0.162, 1.147, d - 0.001),
        t.at(
          v + l,
          1.265 + 0.059 * Math.cos(2.771 * i),
          d + 0.071 * Math.sin(i * 2.76),
        ),
      ],
      0.0093,
      i % 2 === 0 ? 0x4e8434 : 0x719443,
      5,
    );
  }
  const [fx, fy, fz] = t.at(-2.722, 1.522, 0.163);
  t.part(-2.722, 1.542, 0.148, 0.059, 0.057, 0.129, metal, 5);
  tube(fx, fy, fz, fx, fy - 0.291, fz, 0.0048, 0xb28653);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.398;
    const h = fy - (0.152 * i) / 13;
    const dx = Math.cos(a);
      const dz = Math.sin(a);
    const ox = fx + 0.054 * dx;
      const oz = fz + 0.055 * dz;
    tube(fx, h, fz, ox, h - 0.044, oz, 0.004, 0x5f6f33);
    panel(i % 2 === 0 ? 0xb52015 : 0xe54224, 5, 6, (u, v) => {
      const k = Math.sin(v * pi) ** 0.72;
      const span = 0.017 * k * (1 + 0.561 * v);
      const swing = 0.027 * Math.sin(pi * (1 - v));
      return [
        ox + span * Math.sin(tau * u) + dx * swing,
        h - 0.044 - 0.17 * (1 - v),
        oz + span * Math.cos(tau * u) + dz * swing,
      ];
    });
  }
}

function reminder(t: Cabinet, sheet: Prints) {
  const note = sheet.paint(292, 309, (c) => {
    c.fillStyle = "#e5d196";
    c.fillRect(0, 0, 292, 309);
    c.fillStyle = "#ad8f63";
    for (let i = 0; i < 5; i++) c.fillRect(13, 64 + i * 51, 265, 1);
    c.save();
    c.rotate(-0.039);
    c.fillStyle = "#3e352e";
    c.font = "bold 39px KaiTi";
    c.fillText("小宁，", 23, 57);
    c.fillText("饭给你温着", 26, 115);
    c.fillText("没放葱。", 22, 167);
    c.font = "bold 43px KaiTi";
    c.fillText("妈", 203, 258);
    c.restore();
    c.fillStyle = "#b49a65";
    c.beginPath();
    c.moveTo(291, 253);
    c.lineTo(235, 309);
    c.lineTo(291, 309);
    c.fill();
  });
  t.part(-1.861, 1.278, 0.101, 0.244, 0.252, 0.012, 0xd5b588, 5, -0.067);
  sheet.add(
    note,
    ...t.at(-1.861, 1.278, 0.109),
    0.24,
    0.249,
    t.yaw,
    0xe9c88d,
    0,
    -0.067,
  );
  t.part(-1.838, 1.409, 0.118, 0.108, 0.038, 0.009, 0xb59862, 5, 0.147);
  const light = sheet.paint(164, 19, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 19);
    g.addColorStop(0, "#e1ab5d");
    g.addColorStop(0.5, "#ffebbc");
    g.addColorStop(1, "#a68c59");
    c.fillStyle = g;
    c.fillRect(0, 0, 164, 19);
  });
  for (const s of [-1, 1]) {
    const u = s * 1.131;
    t.part(u, 1.654, 0.472, 2.167, 0.049, 0.081, 0xb8b295, 5);
    sheet.add(light, ...t.at(u, 1.638, 0.515), 2.064, 0.022, t.yaw, 0xfce0a3);
    const [x, y, z] = t.at(u, 1.59, 0.449);
    pool(x, y, z, 0xffdb95, 0.769, 1.92);
  }
}

export function pantry(t: Cabinet) {
  const sheet = new Prints(4, 2, 216, 212);
  staples(t, sheet);
  dryingRack(t);
  prepBoard(t);
  basket(t);
  reminder(t, sheet);
  sheet.mount();
}
