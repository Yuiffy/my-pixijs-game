import { ferry } from "./dateReelFilm";
import { brush, sheet, random, turn, type Page } from "./dateReelPaint";

export const glide = (value: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
export type Water = (c: Page, t: number, evening?: number) => void;

// The skyline, bridge and warehouse lights stay registered across the cut.
// Only the colour of the sky and the channels in the water change.
function* waterfront(late: boolean) {
  const c = sheet(1380, 758);
  const { box, line, oval, gradient, glow, polygon } = brush(c);
  const r = random(1987);
  const sun = late ? 463 : 819;
  const sky = late
    ? ["#2a385d", "#705978", "#b9757a", "#f6a264", "#ffbf72"]
    : ["#364f6a", "#977589", "#f09873", "#ffc36e", "#ffe09d"];
  const water = late
    ? ["#cd7061", "#644b66", "#313f59", "#202d45"]
    : ["#dfa067", "#ac6054", "#564e62", "#224254"];
  box(gradient(0, 0, 0, 335, ...sky), 0, 0, 1380, 338);
  glow(sun, late ? 319 : 248, 423, late ? "#ed805689" : "#ffb75dcc");
  for (let i = 0; i < 140; i++) {
    const x = 1380 * r();
    const y = 12 + r() * 212;
    const w = r() ** 1.5 * 135 + 8;
    oval(y < 127 ? "#452f533d" : "#ffdc9454", x, y, w, 1 + r() * 7, -0.016);
    oval("#ffce8f42", x + w * 0.35, y + 7, w * 0.63, 1.5, -0.018);
  }
  if (!late) {
    glow(sun, 238, 116, "#ffe791");
    oval("#fffbc2", sun, 238, 52, 52);
    line("#ffc66885", 4, sun - 100, 226, sun + 97, 224);
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -30; x < 1380;) {
      const w = 11 + r() * 34;
      const y =
        318 -
        (18 + r() ** 1.9 * 92) * (1 - layer * 0.21) * (0.68 + 0.32 * Math.sin(0.015 * x + layer * 1.4));
      const color = late
        ? ["#915472", "#613f59", "#423549"][layer]
        : ["#c579698c", "#9c5661bd", "#7b4653"][layer];
      box(color, x, y, w, 340 - y);
      if (r() > 0.32) box(color, x + w * 0.13, y - 6, w * 0.44, 8);
      for (let a = 0; a < 6; a++) box(r() > 0.5 ? "#ffbd677e" : "#65354a6b", x + r() * (w - 4), y + r() * (319 - y), 2.8, 2);
      x += w * 0.83;
    }
  }
  const ink = late ? "#302b46" : "#5d3b4c";
  for (const x of [33, 687, 1051, 1150, 1214]) {
    line(ink, 4, x - 19, 324, x, 227, x + 14, 324);
    line(
      ink,
      2.4,
      x - 12,
      283,
      x + 7,
      263,
      x - 5,
      256,
      x + 4,
      235,
      x,
      227,
      x + 88,
      257,
      x - 42,
      257,
      x,
      227,
    );
    line(ink, 1.7, x + 62, 257, x + 62, 283, x + 65, 284);
    box(ink, x - 12, 251, 24, 17);
  }
  for (let j = 0; j < 3; j++) {
    const x = 47 + 201 * j;
    const arch = (a: number) => 302 - 61 * Math.sin((Math.PI * a) / 18);
    for (let i = 0; i < 18; i++) {
      const u = x + (i * 201) / 18;
      line(ink, 6, u, arch(i), u + 11.34, arch(i + 1));
      line(ink, 1.8, u, 303, u, arch(i), u + 11.34, 303);
    }
    box(ink, x - 7, 299, 217, 9);
    polygon(ink, x - 11, 307, x + 11, 307, x + 15, 333, x - 15, 333);
  }
  box(ink, 643, 305, 17, 28);
  box(ink, 0, 320, 1380, 19);
  for (let i = 0; i < 96; i++) box(late ? "#ffc06fd4" : "#ffd979a1", r() * 1380, 311 + r() * 13, 1 + r() * 5, 2);
  box(gradient(0, 335, 0, 752, ...water), 0, 334, 1380, 424);
  // Keep the random stream and brush order intact across the two passes.
  yield;
  for (let i = 0; i < 6400; i++) {
    if (i === 3200) yield;
    const x = r() * 1380;
    const q = r() ** 1.77;
    box(
      r() > 0.5 ? "#ffd37e39" : "#26203858",
      x,
      334 + q * 424,
      (2 + r() * 26) * (0.5 + q),
      0.8 + r() * q * 3,
    );
  }
  for (let i = 0; i < 1540; i++) {
    const h = r() ** 2;
    const x = sun + (r() + r() - 1) * (86 + 175 * h);
    const w = 3 + r() * (8 + 46 * h);
    box(
      late ? "#ff985e80" : i % 4 ? "#ffca617a" : "#fff2a3d1",
      x - w * 0.5,
      334 + h * 414,
      w,
      0.7 + r() * 2.1,
    );
  }
  glow(sun, late ? 322 : 292, 192, late ? "#ff99572f" : "#ffd2777a");
  return c.canvas;
}

// Streaks are painted in short runs; the cloud edges catch the last light.
function cloud() {
  const c = sheet(610, 210);
  const { box, oval } = brush(c);
  const r = random(81);
  for (const [x, y, w, h] of [
    [245, 125, 171, 50],
    [258, 84, 86, 53],
    [353, 104, 69, 41],
    [468, 134, 104, 23],
    [106, 139, 81, 17],
  ]) {
    for (let i = 0; i < 122; i++) {
      const a = r() * turn;
      const f = Math.sqrt(r());
      const u = x + w * f * Math.sin(a);
      const v = y + h * f * Math.cos(a);
      oval("#82516e87", u, v, 7 + r() * 29, 5 + r() * 14, -0.066);
      box("#fac28a3d", u - 12, v + 10, r() * 31, 2);
      if (f > 0.65 && Math.cos(a) > 0.5) oval("#ffcf8b9b", u + 13, v + 17, 23 * r(), 1.6);
    }
  }
  return c.canvas;
}

function movingWater(c: Page, t: number, evening: number) {
  const { box, oval, glow } = brush(c);
  const r = random(125);
  for (let i = 0; i < 119; i++) {
    const y = r();
    const v = t * 2.3 + i * 11.13;
    const x = (evening ? 463 : 819) + (r() - 0.5) * (113 + 283 * y) + Math.cos(v) * 11;
    c.globalAlpha = 0.45 + 0.42 * Math.sin(v);
    box(i % 3 ? "#ffcd77" : "#fff0aa", x, 334 + y * y * 321, 2 + r() * (3 + 24 * y), 1.9);
  }
  c.globalAlpha = 1;
  if (!evening) return;
  for (let i = 0; i < 43; i++) {
    const x = r() * 1310;
    const y = 290 + 29 * r();
    const on = glide(evening, r() * 0.79, 0.96);
    const color = i % 4 ? "#ffd982" : "#fff8dd";
    c.globalAlpha = on;
    glow(x, y, 10 + 12 * r(), "#ffc46c94");
    oval(color, x, y, 1 + 2 * r(), 2.8);
    for (let j = 0; j < 16; j++) {
      const q = j / 16;
      const phase = t * 2 + j * 7.8 + 4 * i;
      c.globalAlpha = on * (1 - q) * (0.48 + 0.31 * Math.cos(phase));
      const w = 4 + r() * (8 + 11 * q);
      box(color, x + q * 11 * Math.sin(phase) - w / 2, 338 + q * (55 + r() * 127), w, 2.1);
    }
  }
  c.globalAlpha = 1;
}

function birds(c: Page, t: number) {
  const { line } = brush(c);
  for (let i = 0; i < 5; i++) {
    const x = 1168 - i * 91 - t * (74 + 3 * i);
    const y = 188 - i * 19 + 32 * Math.cos(0.59 * t + i * 2);
    const wing = 12 * Math.sin(5.36 * t + i * 5.5);
    line(
      "#583948",
      2.9,
      x - 18,
      y + wing,
      x - 8,
      y - 4 + wing * 0.63,
      x,
      y,
      x + 7,
      y - 5 + wing * 0.51,
      x + 20,
      y + wing * 0.75 - 4,
    );
  }
}

// Borrow the double-decker from the hand viewer; its pennant, wake and
// glancing reflection are exposed separately for the moving print.
function vessel() {
  const c = sheet(960, 400);
  c.translate(480, 376);
  c.scale(2, 2);
  c.beginPath();
  c.rect(-240, -170, 480, 175);
  c.clip();
  c.scale(1 / 1.09, 1 / 1.09);
  c.translate(-384, -292);
  ferry(c, 0);
  return c.canvas;
}

function boat(c: Page, ship: HTMLCanvasElement, x: number, y: number, size: number, t: number) {
  const { box, line, polygon, oval } = brush(c);
  c.save();
  c.translate(x, y + 2.3 * Math.cos(2.2 * t));
  c.scale(size, size);
  c.rotate(0.009 * Math.cos(t * 1.6));
  c.save();
  c.scale(1, -0.68);
  c.globalAlpha = 0.35;
  for (let j = 0; j < 40; j++) {
    const q = j * 4.5;
    c.drawImage(
      ship,
      0,
      376 - 2 * q,
      960,
      8,
      -240 + Math.sin(q * 0.32 + t * 2) * (1 + q * 0.063),
      -5 - q,
      480,
      4,
    );
  }
  c.restore();
  const r = random(611);
  for (let i = 0; i < 82; i++) {
    const p = (r() + t * 0.23) % 1;
    const u = 232 - p * 572;
    const v = 3 + r() * 35;
    c.globalAlpha = (1 - p) * 0.9;
    box(i % 3 ? "#ffe6a5" : "#322942", u, v, r() * 72 + 7, 1 + 2 * r());
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 16; j++) {
    const p = (j / 16 + t * 0.276) % 1;
    c.globalAlpha = (1 - p) * 0.32;
    oval("#5c4053", -83 - p * 140, -161 - 78 * p + 5 * Math.cos(j), 9 + p * 24, 6 + p * 9, 0.14);
  }
  c.globalAlpha = 1;
  c.drawImage(ship, -240, -188, 480, 200);
  line("#393040", 4, 28, -169, 28, -194);
  line("#393040", 2, -12, -168, 28, -183, 46, -168);
  for (let j = 0; j < 13; j++) {
    const flag = (v: number) => -191 + Math.sin(v * 0.43 - t * 6.7) * 0.41 * v;
    const a = flag(j);
    const b = flag(j + 1);
    polygon("#aa342d", 28 - j * 4, a, 23 - j * 4, b, 23 - j * 4, b + 18, 28 - j * 4, a + 18);
    line("#ffbc64", 1.8, 28 - j * 4, a, 23 - j * 4, b);
  }
  for (let j = 0; j < 18; j++) {
    const s = (t * 1.16 + j / 18) % 1;
    oval("#ffe7acb3", 214 - 38 * s, -1 - 11 * Math.sin(Math.PI * s), 0.82 + 3 * s, 1);
  }
  c.restore();
}

function quay() {
  const c = sheet(1660, 690);
  const { line, box, oval, polygon, gradient, glow } = brush(c);
  const r = random(1158);
  c.translate(0, -86);
  const timber = (x: number, y: number, width: number) => {
    box(
      gradient(x - width, 0, x + width, 0, "#f4a454", "#9a563f", "#372838", "#211e31"),
      x - width,
      y,
      2 * width,
      220,
      width * 0.26,
    );
    oval("#c27c4d", x, y, width, 0.29 * width);
    oval("#ffe59866", x - 5, y - 0.037 * width, width * 0.74, 0.18 * width);
    for (let j = 0; j < 4; j++) line(
        "#c48b55",
        0.17 * width,
        x - width - 2,
        y + 19 + j * width * 0.14,
        x + width + 2,
        y + 24 + j * width * 0.17,
      );
    line("#ffce84", 2.5, x - width, y + 17, x + width + 1, y + 22);
  };
  polygon("#3c2a3a", 0, 725, 1070, 506, 1660, 461, 1660, 843, 0, 843);
  for (let i = 0; i < 17; i++) {
    const x = 1070 - i * 89;
    const y = 506 + i * 18;
    polygon(i % 3 ? "#984d39" : "#804139", x, y, 1660, y - 45, 1660, y - 31, x - 85, y + 16);
    line("#f6ad68", 1.7, x, y, x - 87, y + 18);
    for (let j = 0; j < 50; j++) {
      const a = r();
      const k = x + a * (1660 - x);
      const h = y - 45 * a + r() * 13;
      line("#ffbb6a45", 1.6, k, h, k + 31 * r(), h - 1);
    }
  }
  line("#402733", 16, 1065, 247, 1065, 520);
  line("#fdc576", 3, 1059, 251, 1059, 518);
  c.lineCap = "round";
  c.lineJoin = "round";
  line("#322936", 8, 1064, 269, 1064, 196, 1049, 181, 991, 181, 975, 199, 975, 216);
  line("#393040", 4, 1064, 195, 1018, 231, 1006, 222, 1027, 212);
  box("#421f32", 954, 323, 220, 64, 6);
  box("#f1c478", 950, 318, 220, 64, 6);
  box("#264451", 954, 322, 212, 56, 4);
  brush(c).label("芳村码头", 1060, 351, 41, "#ffeba9");
  for (const x of [964, 1155]) oval("#bc946a", x, 350, 3, 3);
  glow(975, 231, 101, "#ffc36082");
  oval("#fff8b2", 975, 234, 14, 18);
  polygon("#362836", 938, 229, 962, 211, 987, 211, 1011, 229);
  c.beginPath();
  c.moveTo(1064, 199);
  c.quadraticCurveTo(1325, 248, 1660, 89);
  c.strokeStyle = "#372a37";
  c.lineWidth = 4;
  c.stroke();
  for (const [x, y] of [
    [1406, 369],
    [1200, 392],
    [1044, 418],
  ]) timber(x, y, 19);
  c.beginPath();
  c.moveTo(1043, 451);
  c.quadraticCurveTo(1126, 495, 1200, 426);
  c.quadraticCurveTo(1311, 467, 1405, 399);
  c.strokeStyle = "#50303c";
  c.lineWidth = 7;
  c.stroke();
  timber(766, 502, 36);
  timber(268, 614, 51);
  c.beginPath();
  c.moveTo(269, 677);
  c.quadraticCurveTo(537, 782, 763, 548);
  c.strokeStyle = "#372635";
  c.lineWidth = 14;
  c.stroke();
  c.lineCap = "butt";
  for (let j = 0; j < 8; j++) {
    c.beginPath();
    c.arc(802, 630, 70, (j * turn) / 8, ((j + 1) * turn) / 8);
    c.strokeStyle = j % 2 ? "#d74933" : "#ffe1a6";
    c.lineWidth = 25;
    c.stroke();
  }
  line("#e6b071", 6, 765, 553, 767, 566, 783, 560, 780, 554);
  return c.canvas;
}

export function* harbour() {
  const early = yield* waterfront(false);
  yield;
  const late = yield* waterfront(true);
  yield;
  const folds = cloud();
  const ship = vessel();
  yield;
  const deck = quay();
  const river: Water = (c, t, evening = 0) => {
    c.save();
    const pan = 23 * (1 + Math.sin(t * 0.19));
    c.drawImage(evening ? late : early, -pan, -2);
    c.translate(-pan, -2);
    c.globalAlpha = evening ? 0.85 : 0.71;
    c.drawImage(folds, 26 + t * 7, 10, 486, 163);
    c.drawImage(folds, 804 + t * 4, -47, 599, 211);
    c.globalAlpha = 1;
    movingWater(c, t, evening);
    if (evening) {
      const { box } = brush(c);
      c.globalAlpha = 0.14 + 0.11 * evening;
      box("#1c2540", 0, 0, 1370, 758);
      c.globalAlpha = 1;
      boat(c, ship, 183 + (t - 15.84) * 38, 377, 0.363, t);
    } else birds(c, t);
    c.restore();
  };
  const arrive = (c: Page, t: number) => {
    river(c, t);
    const p = glide(t, -1.46, 8.43);
    boat(c, ship, 91 + 542 * p, 393 + 105 * p, 0.63 + 0.68 * p, t);
    c.drawImage(deck, 195 - 155 * glide(t, 0, 8.5), 86);
  };
  return { river, arrive };
}
