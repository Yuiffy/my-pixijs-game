import { festivePanel } from "./reunionInk";
import * as T from "three";
import { box, bright, glow, half, pi, plane, pool, scene, tube } from "./art";
import {
  bronze,
  cream,
  grain,
  gradient,
  haze,
  lacquer,
  ring,
  silk,
  spindle,
  unlit,
} from "./reunionCraft";

// Radial pile, gold key-fret and peony borders. The stronger shadows are
// painted beneath the cloth and chair feet so they stay soft at room scale.
function circularRug() {
  const N = 1024;
  const m = unlit(N, N, (c, w, h) => {
    const radius = w * 0.5;
    c.fillStyle = "#65312b";
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(radius, radius);
    function border(r: number, line: number, tint: string) {
      c.strokeStyle = tint;
      c.lineWidth = line;
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    border(485, 45, "#462224");
    border(452, 12, "#905640");
    border(469, 3, "#bb8c5b");
    border(471, 1, "#c6aa67");
    border(491, 1, "#ac835b");
    border(501, 6, "#ad8057");
    border(508, 5, "#3d2821");
    border(510, 1, "#daac72");
    border(412, 3, "#825b4c");
    border(376, 39, "#573634");
    border(375, 2, "#ab7d56");
    for (let i = 0; i < 156; i++) {
      c.rotate((pi * 2) / 156);
      c.save();
      c.translate(0, 485);
      c.strokeStyle = "#b28861";
      c.lineWidth = 2.1;
      c.beginPath();
      c.moveTo(-10, -9);
      c.lineTo(8, -9);
      c.lineTo(8, 8);
      c.lineTo(-7, 8);
      c.lineTo(-7, -4);
      c.lineTo(3, -4);
      c.lineTo(3, 3);
      c.lineTo(-3, 3);
      c.stroke();
      c.restore();
    }
    for (let i = 0; i < 52; i++) {
      c.rotate((pi * 2) / 52);
      c.save();
      c.translate(0, 433);
      for (let k = 0; k < 7; k++) {
        c.rotate((pi * 2) / 7);
        c.beginPath();
        c.ellipse(0, 11, 6, 9.5, 0.25, 0, 2 * pi);
        c.fillStyle = k % 2 === 0 ? "#995944" : "#895d48";
        c.fill();
        c.strokeStyle = "#ba885f";
        c.lineWidth = 0.81;
        c.stroke();
      }
      c.fillStyle = "#b6834a";
      c.beginPath();
      c.arc(0, 0, 5.5, 0, 2 * pi);
      c.fill();
      c.restore();
      c.save();
      c.translate(0, 376);
      c.rotate(pi * 0.25);
      c.fillStyle = "#704035";
      c.strokeStyle = "#957354";
      c.fillRect(-12, -12, 24, 24);
      c.strokeRect(-12, -12, 24, 24);
      c.fillStyle = "#ac845c";
      c.fillRect(-4, -4, 8, 8);
      c.restore();
    }
    const v = c.createRadialGradient(0, 0, 138, 0, 0, 512);
    v.addColorStop(0, "#1d0f0feb");
    v.addColorStop(0.38, "#2513119c");
    v.addColorStop(0.64, "#170f0b1b");
    v.addColorStop(0.83, "#6b280e08");
    v.addColorStop(1, "#170d0b66");
    c.fillStyle = v;
    c.fillRect(-radius, -radius, w, h);
    for (let i = 0; i < 13; i++) {
      c.rotate((2 * pi) / 13);
      haze(c, 0, 316, 68, "#0c0c0acc");
    }
    c.restore();
    grain(c, w, h, 124000, 0.085);
  });
  const rug = new T.Mesh(new T.CircleGeometry(4.39, 104), m);
  rug.position.set(100, 0.009, 58);
  rug.rotation.x = -half;
  scene.add(rug);
  ring(100, 0.011, 58, 4.383, 0.014, 0x473832, 0, half, 104);
}
// Hand-painted silk panels inspired by the karst hills of Lingnan, lit
// from behind. Each panel is generated anew but shares the same palette.
function silkPainting(variant: number) {
  const w = 896;
  const h = 512;
  return unlit(w, h, (c, W, H) => {
    festivePanel(c, variant);
    for (let i = 0; i < W; i += 3) {
      c.fillStyle = i % 2 ? "#552e1418" : "#fffae308";
      c.fillRect(i, 0, 1.22, H);
    }
    grain(c, W, H, 58700, 0.123);
    const edge = c.createRadialGradient(
      W * 0.5,
      H * 0.5,
      136,
      W * 0.5,
      H * 0.5,
      577,
    );
    edge.addColorStop(0, "#3a191800");
    edge.addColorStop(0.6, "#31180f28");
    edge.addColorStop(1, "#200d0cac");
    c.fillStyle = edge;
    c.fillRect(0, 0, W, H);
  });
}
function artwork(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  n: number,
) {
  const sx = Math.sin(angle);
  const cz = Math.cos(angle);
  box(x, y, z, w + 0.241, h + 0.245, 0.102, lacquer, 2, angle);
  box(
    x + 0.052 * sx,
    y,
    z + 0.052 * cz,
    w + 0.176,
    h + 0.184,
    0.018,
    bronze,
    5,
    angle,
  );
  box(
    x + 0.063 * sx,
    y,
    z + 0.063 * cz,
    w + 0.159,
    h + 0.163,
    0.023,
    silk,
    5,
    angle,
  );
  box(
    x + 0.076 * sx,
    y,
    z + 0.076 * cz,
    w + 0.054,
    h + 0.054,
    0.015,
    lacquer,
    2,
    angle,
  );
  const material = silkPainting(n);
  material.color.setScalar(0.583);
  plane(material, x + sx * 0.087, y, z + cz * 0.087, w, h, angle);
}
function cornice() {
  for (const side of [-1, 1]) {
    const z = 58.701 + side * 7.05;
    box(100, 4.152, z, 17.92, 0.248, 1.976, lacquer, 2);
    box(100, 3.958, z + side * 0.358, 17.89, 0.221, 1.261, 0xa85a36, 2);
    box(100, 3.842, z + side * 0.352, 17.89, 0.047, 1.271, bronze);
    box(100, 4.028, z - side * 0.927, 17.87, 0.046, 0.171, bronze);
    box(100, 3.996, z - side * 0.923, 17.89, 0.034, 0.051, cream);
    const x = 100 + side * 6.728;
    box(x, 4.156, 58.683, 4.574, 0.246, 12.248, 0x995735, 2);
    box(x - side * 2.285, 4.03, 58.683, 0.098, 0.051, 12.234, bronze);
    box(x + side * 1.736, 3.914, 58.694, 1.062, 0.225, 12.219, lacquer, 2);
    box(x + side * 1.744, 3.812, 58.694, 1.074, 0.031, 12.217, bronze);
    box(100 + side * 4.281, 4.201, 58.679, 0.079, 0.171, 12.374, 0xb58049);
    box(100, 4.18, 58.701 + side * 5.928, 8.693, 0.172, 0.096, bronze);
    // Fine brass lattice set into the underside of the perimeter soffit.
    for (let i = 0; i < 13; i++) {
      const px = 91.553 + i * 1.404;
      box(px, 3.792, z + 0.333 * side, 0.058, 0.068, 1.2, lacquer, 2);
      box(px, 3.781, z + 0.333 * side, 0.024, 0.074, 1.24, bronze);
    }
  }
  for (const y of [0.109, 0.911, 3.58]) {
    const c = y === 0.911 ? bronze : lacquer;
    for (const s of [-1, 1]) {
      box(
        100 + s * 5.057,
        y,
        66.639,
        7.677,
        y === 0.911 ? 0.024 : 0.147,
        0.094,
        c,
        2,
      );
      box(
        100 + s * 5.057,
        y,
        50.763,
        7.677,
        y === 0.911 ? 0.024 : 0.147,
        0.094,
        c,
        2,
      );
    }
    box(91.165, y, 58.707, 0.109, y === 0.911 ? 0.024 : 0.147, 15.98, c, 2);
  }
}
function chandelier() {
  const x = 100;
  const z = 58;
  // Coffered ceiling and a softly graduated translucent annulus.
  spindle(x, 4.229, z, 3.846, 0.102, 0x784029, 68, 2);
  spindle(x, 4.172, z, 3.654, 0.101, 0xdda866, 68, 1);
  ring(x, 4.151, z, 3.734, 0.041, bronze, 0, half, 72);
  ring(x, 4.118, z, 3.551, 0.019, cream, 0, half, 72);
  ring(x, 4.114, z, 3.477, 0.023, bronze, 0, half, 72);
  spindle(x, 4.073, z, 2.241, 0.107, lacquer, 64);
  spindle(x, 4.006, z, 0.486, 0.164, bronze, 40);
  spindle(x, 3.564, z, 0.091, 0.971, bronze);
  const diffuser = (
    r: number,
    y: number,
    h: number,
    n: number,
    color: number,
  ) => {
    const shade = unlit(256, 128, (c, w, H) => {
      gradient(
        c,
        0,
        0,
        w,
        H,
        ["#a25321", "#ffd890", "#fff3c6", "#ffe2a1", "#e09642"],
        true,
      );
      for (let i = 0; i < w; i += 4) {
        c.fillStyle = i % 8 ? "#ffeab71c" : "#bd66162d";
        c.fillRect(i, 0, 2, H);
      }
    });
    const geom = new T.CylinderGeometry(r * 0.945, r, h, n * 3, 1, true);
    const body = new T.Mesh(geom, shade);
    body.position.set(x, y, z);
    scene.add(body);
    const under = new T.Mesh(new T.CircleGeometry(r, n * 3), bright(color));
    under.position.set(x, y - h * 0.5, z);
    under.rotation.x = half;
    scene.add(under);
    ring(x, y + h * 0.5, z, r * 0.95, 0.033, bronze, 0, half, n * 2);
    ring(x, y - h * 0.5, z, r, 0.043, bronze, 0, half, n * 2);
    ring(x, y - h * 0.5 - 0.019, z, r * 0.91, 0.018, lacquer, 0, half, n * 2);
    for (let i = 0; i < n; i++) {
      const a = (2 * pi * i) / n;
      const u = Math.sin(a);
      const v = Math.cos(a);
      tube(
        x + u * r * 0.951,
        y + h * 0.5,
        z + v * r * 0.951,
        x + u * r,
        y - h * 0.5,
        z + v * r,
        0.009,
        bronze,
      );
      box(
        x + u * r,
        y - h * 0.5,
        z + v * r,
        0.067,
        0.135,
        0.057,
        0xb95b36,
        5,
        a,
      );
    }
    glow(x, y, z, 0xffb454, r * 3.79, h * 3.69, 0.219);
  };
  diffuser(1.923, 3.295, 0.384, 36, 0xefbb73);
  diffuser(1.267, 3.029, 0.288, 24, 0xffe0a0);
  diffuser(0.694, 2.849, 0.193, 16, 0xffdb9e);
  ring(x, 2.716, z, 0.392, 0.033, bronze, 0, half, 36);
  spindle(x, 2.68, z, 0.184, 0.119, lacquer, 24);
  spindle(x, 2.61, z, 0.078, 0.068, bronze, 18);
  for (let i = 0; i < 24; i++) {
    const a = (pi * i) / 12;
    const u = Math.sin(a);
    const v = Math.cos(a);
    box(x + u * 2.847, 4.079, z + v * 2.847, 0.06, 0.104, 1.21, 0xab5d2e, 2, a);
    if (i % 2 === 0) {
      tube(
        x + 1.491 * u,
        4.106,
        z + 1.491 * v,
        x + 1.773 * u,
        3.48,
        z + 1.773 * v,
        0.016,
        bronze,
      );
      tube(
        x + 1.771 * u,
        3.486,
        z + 1.771 * v,
        x + 0.092 * u,
        3.758,
        z + 0.092 * v,
        0.018,
        bronze,
      );
    }
  }
  pool(100, 3.704, 58, 0xffd48e, 2.18, 3.912);
}
function lantern(x: number, y: number, z: number, s = 1) {
  const red = 0xc8311c;
  const r = 0.341 * s;
  const upper = y + 0.312 * s;
  tube(x, upper, z, x, 4.12, z, 0.016, bronze);
  spindle(x, upper, z, r * 0.457, 0.086 * s, bronze, 16);
  spindle(x, y - 0.324 * s, z, r * 0.49, 0.081 * s, bronze, 16);
  const lanternGlass = unlit(160, 128, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#7d1512", "#ce2315", "#ef5423", "#ed4c22", "#c52718", "#721712"],
      true,
    );
    for (let i = 0; i < 20; i++) {
      c.fillStyle = "#602418ab";
      c.fillRect(8 * i - 1, 0, 1.1, h);
      c.fillStyle = "#d78c3c78";
      c.fillRect(8 * i, 0, 0.8, h);
    }
    for (const py of [9, 116]) {
      c.fillStyle = "#e7ad55";
      c.fillRect(0, py, w, 2);
    }
  });
  const g = new T.SphereGeometry(0.5, 24, 14).scale(
    0.719 * s,
    0.659 * s,
    0.719 * s,
  );
  const lamp = new T.Mesh(g, lanternGlass);
  lamp.position.set(x, y, z);
  scene.add(lamp);
  for (let i = 0; i < 9; i++) {
    const a = (pi * 2 * i) / 9;
    tube(
      x + 0.086 * s * Math.sin(a),
      y - 0.368 * s,
      z + 0.086 * s * Math.cos(a),
      x + 0.041 * s * Math.sin(a),
      y - 0.579 * s,
      z + 0.041 * s * Math.cos(a),
      0.008,
      red,
    );
  }
  spindle(x, y - 0.604 * s, z, 0.055 * s, 0.056 * s, bronze, 10);
  spindle(x, y - 0.721 * s, z, 0.045 * s, 0.186 * s, red, 10);
  glow(x, y, z, 0xfb5a21, 2.022 * s, 1.742 * s, 0.282);
  pool(x, y - 0.088, z, 0xf55d2d, 1.631 * s, 2.761 * s);
}
function filigree(x: number, z: number, w: number, s: number) {
  box(x, 2.216, z, w, 2.363, 0.081, 0xc49158, 1);
  box(x, 2.215, z + s * 0.043, w - 0.082, 2.242, 0.042, 0x361711, 2);
  box(x, 2.215, z + s * 0.078, w - 0.123, 2.203, 0.035, 0x9e6637, 1);
  for (let j = 0; j < 4; j++) {
    const pos = x + ((j - 1.5) * (w - 0.192)) / 3;
    box(pos, 2.228, z + s * 0.111, 0.033, 2.245, 0.034, 0x603421, 2);
  }
  for (let j = 0; j < 5; j++) {
    const py = 1.28 + j * 0.471;
    box(x, py, z + s * 0.126, w - 0.082, 0.051, 0.033, 0x634526, 2);
    box(x, py + 0.177, z + s * 0.126, w - 0.082, 0.026, 0.033, bronze);
  }
}
function screens(s: -1 | 1) {
  const z = 58.704 + s * 7.93;
  const toward = -s;
  const rotation = s > 0 ? pi : 0;
  for (const q of [-1, 1]) {
    // Side wings keep the centre portal visible along the whole length of the room.
    const cx = 100 + q * 5.564;
    box(cx, 1.942, z, 6.728, 3.787, 0.113, 0x7c452f, 2);
    artwork(
      cx,
      2.121,
      z + toward * 0.099,
      3.487,
      1.869,
      rotation,
      s > 0 ? (q < 0 ? 2 : 3) : q < 0 ? 1 : 0,
    );
    for (const j of [-1, 1]) {
      filigree(cx + 2.579 * j, z + toward * 0.091, 1.129, toward);
    }
    for (const k of [2.132, 3.694, 7.431, 8.689]) {
      const px = 100 + q * k;
      box(px, 1.92, z + toward * 0.111, 0.156, 3.829, 0.261, lacquer, 2);
      box(px, 1.934, z + toward * 0.245, 0.028, 3.68, 0.021, bronze);
      box(px, 0.526, z + toward * 0.228, 0.236, 0.766, 0.168, 0x844a2a, 2);
    }
    for (const y of [0.796, 1.026, 3.249, 3.388]) {
      box(
        cx,
        y,
        z + toward * 0.159,
        6.641,
        0.061,
        0.128,
        y > 3.28 || y < 0.99 ? lacquer : bronze,
      );
    }
    if (s > 0) {
      box(100 + q * 1.656, 1.916, z, 0.931, 3.68, 0.096, 0x713825, 2);
      for (let i = 0; i < 8; i++) {
        const px = 100 + q * (1.253 + i * 0.097);
        box(px, 1.917, z - 0.093, 0.039, 3.673, 0.069, 0x994f2e, 2);
      }
    }
    lantern(100 + q * 2.693, 2.81, z + toward * 0.716, 0.967);
    pool(cx, 2.616, z + toward * 0.648, 0xffca92, 1.471, 3.729);
  }
}
function pantry() {
  // The pantry wall carries the largest silk, with a soft brass picture light.
  artwork(94.311, 2.027, 58.714, 3.875, 2.175, half, 4);
  for (const s of [-1, 1]) {
    box(94.354, 1.899, 58.713 + s * 2.329, 0.217, 3.856, 0.353, 0x663720, 2);
    box(94.472, 1.921, 58.713 + s * 2.329, 0.034, 3.799, 0.034, bronze);
  }
  box(94.458, 3.286, 58.716, 0.182, 0.101, 3.623, bronze);
  plane(bright(0xffe3ac), 94.558, 3.283, 58.716, 3.402, 0.04, half);
  pool(94.751, 2.896, 58.726, 0xffca92, 1.62, 3.941);
}
// Each pair of painted silks has its own loading frame.
export const festival = [
  () => {
    circularRug();
    cornice();
  },
  () => screens(-1),
  () => screens(1),
  () => {
    pantry();
    chandelier();
  },
];
