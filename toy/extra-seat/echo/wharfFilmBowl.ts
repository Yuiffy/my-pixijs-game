import { brush, random, type Page } from "./dateReelPaint";
import { stallWith } from "./dateReelStall";
import { glide, type Water } from "./wharfFilmHarbour";

// Both sides of the match cut use the chipped blue enamel bowl.
export function enamel(c: Page, x: number, y: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const { box, oval, line, gradient } = brush(c);
  box("#e6ad83", -13, 15, 26, 4, 2);
  c.beginPath();
  c.moveTo(-29, 0);
  c.bezierCurveTo(-23, 19, -13, 18, 2, 18);
  c.quadraticCurveTo(22, 19, 29, 0);
  c.fillStyle = gradient(-26, 0, 23, 9, "#fff5cf", "#f5dbad", "#cb9071", "#edba85");
  c.fill();
  c.beginPath();
  c.moveTo(-25, 6);
  c.quadraticCurveTo(0, 11, 25, 6);
  c.lineWidth = 2.8;
  c.strokeStyle = "#1a595c";
  c.stroke();
  oval("#22555a", 0, 0.5, 29, 5);
  oval("#ffebbd", 0, 0, 28, 4.2);
  oval("#766035", 0, 0, 25, 2.96);
  for (let j = 0; j < 11; j++) oval(j % 2 ? "#beb366" : "#d4993b", j * 4 - 19, Math.cos(j), 1.7, 0.85, j * 0.12);
  line("#fff8c9", 1.2, -21, -2, -15, -2.3, -8, -2);
  line("#fbdfa6", 1.2, 13, 7, 16, 6.2);
  c.restore();
}

function grandma(c: Page, nod: number, t: number) {
  const { line, box, polygon, oval, gradient } = brush(c);
  const apron = gradient(481, 187, 543, 237, "#376d60", "#225059", "#223643");
  const silk = gradient(457, 162, 572, 221, "#ffd388", "#d96146", "#783440");
  polygon(silk, 462, 236, 459, 198, 468, 178, 510, 168, 550, 174, 562, 183, 575, 232);
  for (let i = 0; i < 26; i++) {
    const x = 469 + (i % 8) * 12;
    const y = 184 + 13 * Math.floor(i / 8) + 2 * Math.cos(i);
    oval("#ffce79", x, y, 2.5, 2.1);
    line("#813f3b", 1.8, x, y + 2, x - 1, y + 5);
  }
  polygon(apron, 482, 234, 486, 176, 493, 173, 500, 193, 538, 191, 538, 172, 548, 175, 555, 236);
  line("#fbbf73", 2.4, 499, 194, 541, 192);
  box("#edb076", 501, 154, 28, 29, 11);
  c.save();
  c.translate(520, 171);
  c.rotate(nod * 0.21 - 0.04);
  c.translate(-520, -171);
  const skin = gradient(496, 124, 565, 156, "#b8634d", "#efac73", "#ffcf8d");
  oval("#6d4944", 487, 129, 24, 22);
  oval("#f1c690", 484, 127, 22, 19);
  line("#ab7257", 2, 476, 113, 469, 124, 473, 133, 482, 139);
  oval("#624450", 520, 137, 41, 43);
  oval(skin, 531, 145, 34, 35, -0.24);
  polygon("#ffd398", 555, 133, 569, 150, 567, 152, 556, 155);
  oval("#ffa874", 518, 153, 9, 5, -0.25);
  oval("#eb9a69", 500, 149, 8, 10);
  oval("#ffdd83", 500, 161, 3.8, 3.8);
  const hair = gradient(482, 105, 536, 147, "#ffedbc", "#c29678", "#97645a");
  c.beginPath();
  c.moveTo(489, 151);
  c.bezierCurveTo(459, 91, 548, 79, 560, 126);
  c.quadraticCurveTo(548, 126, 544, 111);
  c.quadraticCurveTo(533, 130, 509, 138);
  c.lineTo(502, 145);
  c.quadraticCurveTo(495, 138, 489, 151);
  c.fillStyle = hair;
  c.fill();
  line("#ffeab2", 3.1, 483, 123, 490, 110, 503, 102, 515, 99, 534, 101);
  line("#f2c48e", 1.6, 493, 128, 511, 120, 529, 105);
  line("#ad6652", 1.3, 516, 134, 522, 132, 531, 133);
  line("#ad6652", 1.3, 547, 133, 552, 132, 558, 134);
  line("#693f3f", 1.9, 505, 139, 520, 143, 552, 144);
  const blink = glide(t, 3.51, 3.87) - glide(t, 3.93, 4.17);
  for (const x of [527, 554]) {
    oval("#653b39", x, 144, 12.6, 9.3);
    oval("#fcd08f", x, 144, 10.4, 7.9);
    line("#693933", 2.5, x - 5, 145, x, 143 + blink * 3, x + 4, 145);
    line("#fff4bf", 1.4, x - 6, 141, x - 2, 139);
  }
  line("#a85647", 1.3, 516, 154, 519, 159, 523, 161);
  line("#a85647", 1.3, 523, 167, 530, 170, 533, 170);
  c.beginPath();
  c.moveTo(532, 157);
  c.quadraticCurveTo(542, 162 + 5 * glide(t, 2.3, 4.7), 553, 156);
  c.strokeStyle = "#9a4235";
  c.lineWidth = 2.3;
  c.stroke();
  c.restore();
}

function child(c: Page, reach: number, nod: number, t: number) {
  const { line, box, polygon, oval, gradient } = brush(c);
  oval("#39263e8f", 689, 357, 69, 7);
  for (const s of [-1, 1]) {
    line("#ae624c", 17, 688 + s * 14, 290, 691 + s * 17, 324, 692 + s * 22, 348);
    line("#ffdfa0", 13, 690 + s * 14, 333, 692 + s * 22, 348);
    oval("#312834", 684 + s * 23, 353, 20, 8);
    line("#ffdc93", 2.8, 668 + s * 23, 357, 701 + s * 23, 357);
  }
  polygon("#2b3645", 651, 272, 718, 270, 720, 311, 694, 313, 686, 292, 681, 312, 653, 313);
  c.save();
  c.translate(685, 280);
  c.rotate(-0.085 * reach);
  c.translate(-685, -280);
  const shirt = gradient(652, 211, 718, 253, "#fff4b1", "#f7b474");
  box("#7c3530", 699, 220, 41, 64, 9);
  box("#ad4c2e", 720, 242, 24, 32, 6);
  line("#ffb865", 2.4, 724, 251, 741, 251);
  polygon(shirt, 649, 282, 658, 220, 681, 211, 708, 219, 720, 281);
  for (let j = 0; j < 6; j++) line("#23716e", 4.3, 656 - j, 230 + j * 9, 708 + j * 1.8, 228 + j * 9);
  line("#8b3930", 10, 704, 220, 692, 233, 697, 265, 706, 277);
  line("#fbaf60", 2.5, 702, 219, 689, 233, 695, 264);
  c.translate(679, 217);
  c.rotate(-0.23 * nod);
  c.translate(-679, -217);
  oval(gradient(648, 180, 700, 211, "#ffe29b", "#e59261"), 675, 194, 29, 30, -0.2);
  polygon("#f6b673", 648, 189, 640, 199, 650, 202);
  oval("#ee895e", 668, 202, 7, 4);
  const dark = "#302637";
  oval(dark, 683, 173, 36, 20, 0.12);
  polygon(
    dark,
    644,
    174,
    645,
    189,
    656,
    180,
    654,
    188,
    675,
    179,
    682,
    196,
    687,
    194,
    698,
    218,
    714,
    202,
    717,
    179,
  );
  oval("#eda56b", 691, 198, 6, 9);
  line("#ffd692", 2.9, 649, 165, 667, 155, 690, 154, 700, 158);
  line("#edb075", 1.2, 681, 158, 692, 164, 695, 169);
  line("#502933", 3.2, 652, 195, 656, 192, 661, 194);
  if (t < 4.4) oval("#34252d", 655, 196, 2.6, 2.8);
  line("#9f4c37", 2, 649, 208, 654, 209, 659, 206);
  c.restore();
}

function serve(c: Page, t: number) {
  const { line, oval, glow } = brush(c);
  const up = glide(t, 0.29, 1.98) - glide(t, 2.79, 4);
  const pour = glide(t, 1.91, 2.25) - glide(t, 2.48, 2.86);
  const offer = glide(t, 3.12, 4.66);
  const reach = glide(t, 3.34, 4.7);
  const release = glide(t, 4.85, 5.78);
  const draw = glide(t, 5.12, 6.67);
  const nod = glide(t, 5.39, 5.97) - glide(t, 6.04, 6.6);
  const bx = 554 + 56 * offer + 15 * draw;
  const by = 193 + 6 * offer + 6 * draw - 3 * Math.sin(offer * Math.PI);
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  c.translate(24, 0);
  child(c, reach - draw, nod, t);
  c.restore();
  grandma(c, 0.23 + 0.56 * offer + Math.sin(t * 2) * 0.18, t);

  // The bowl is never unsupported. The child closes both hands round the
  // rim before the older hand lets go and folds back toward her apron.
  const gx = bx - 10 - release * (bx - 526);
  const gy = by + 16 + release * (200 - by);
  const elbow = 555 + 15 * offer - 17 * release;
  line("#773d39", 18, 550, 192, elbow, 219, gx, gy);
  line("#f3af70", 14, 550, 193, elbow, 217, gx, gy);
  line("#a54c41", 24, 549, 191, elbow - 4, 204);
  line("#df7651", 18, 547, 190, elbow - 5, 202);
  line("#ffdc88", 3.4, elbow - 12, 209, elbow + 6, 197);
  oval("#f9ba76", gx + 5, gy, 13, 7, -0.16);
  const handX = 697 + reach * (bx + 16 - 697);
  const handY = 272 + reach * (by + 14 - 272);
  line("#c57e56", 11, 685, 235, 665, 256, handX - 21 * reach, handY + 6);
  line("#f9b977", 8, 685, 236, 666, 253, handX - 21 * reach, handY + 5);
  line("#bc6851", 14, 704, 230, 663 + 9 * draw, 247, handX, handY);
  line("#ffd092", 10, 703, 229, 663 + 9 * draw, 244, handX, handY);
  line("#fce19c", 21, 707, 231, 694, 237);
  line("#29706a", 5, 688, 228, 699, 245);
  line("#f1b376", 9, handX, handY, handX - 16 * reach, handY + 1);
  enamel(c, bx, by);
  oval("#fbc182", handX + 1, handY - 2, 9, 4.5, -0.3);
  oval("#ffdb97", gx + 6, gy - 2, 7.6, 3, -0.14);
  line("#db8a63", 0.89, gx + 2, gy + 2, gx + 9, gy + 0.7);

  // A hinge at each elbow, and a separate turn of the wrist to empty the ladle.
  const ly = 179 - 6 * up - 16 * Math.sin(Math.PI * up) ** 2;
  const lx = 400 + 144 * up;
  const hx = 465 + 46 * up;
  const hy = 160 + 34 * up;
  line("#5b423e", 5.8, hx + (hx - lx) * 0.4, hy + (hy - ly) * 0.4, lx, ly);
  line("#f3d19a", 1.9, hx + (hx - lx) * 0.4, hy + (hy - ly) * 0.4 - 1, lx, ly - 1);
  line("#a6513e", 22, 471, 192, 461, 211);
  line("#e77e54", 17, 472, 190, 460, 208);
  line("#ffc67a", 4, 452, 201, 471, 207);
  line("#9d503f", 16, 463, 213, hx, hy);
  line("#f3aa70", 12, 463, 211, hx, hy);
  oval("#f8bd81", hx, hy, 11, 8, 0.13);
  for (let i = 0; i < 3; i++) line("#bf6a4c", 1.2, hx - 6 + i * 4, hy - 3, hx - 5 + i * 4, hy + 3);
  if (pour > 0) {
    const end = ly + (by - ly) * Math.min(1, 3 * pour);
    line("#ae7b32", 1 + 5 * pour, lx + 12, ly, lx + 15, end);
    line("#ffe599", 2 * pour, lx + 12, ly, lx + 14, end);
    for (let i = 0; i < 4; i++) oval("#fff0a4", lx + 10 + 4 * i, end - 4 * pour * Math.abs(Math.cos(i + t * 10)), 1, 0.9);
  }
  oval("#6a4635", lx, ly, 16, 8, 0.62 * pour);
  oval("#ffe8af", lx + 1, ly - 2, 16, 4.2, 0.62 * pour);
  oval("#8c6a36", lx + 1, ly - 2, 13, 2.7, 0.62 * pour);
  if (offer > 0.9) glow(bx, by - 9, 37, "#ffe48e33");
  c.restore();
}

function scent(c: Page, x: number, y: number, scale: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  for (let i = 0; i < 4; i++) {
    const f = (i * 0.25 + t * 0.66) % 1;
    const v = f * 35;
    const u = Math.sin(f * 8 + t) * 7 - 16 + i * 9;
    c.beginPath();
    c.moveTo(u, -v);
    c.bezierCurveTo(u - 15, -v - 10, u + 16, -v - 20, u - 3, -v - 39);
    c.strokeStyle = `rgba(255,242,183,${0.32 * (1 - f)})`;
    c.lineWidth = 2 + f;
    c.stroke();
  }
  c.restore();
}

export function handover(c: Page, t: number, river: Water) {
  const { box, polygon, gradient, glow } = brush(c);
  const push = glide(t, 0.07, 7.22);
  river(c, t + 9);
  box("#ffe9a32b", 0, 0, 1280, 720);
  c.save();
  c.translate(640, 360);
  const zoom = 1.94 + 1.4 * push;
  c.scale(zoom, zoom);
  c.translate(-523 - 64 * push, -212 + 16 * push);
  box(gradient(0, 268, 0, 393, "#e58c4e", "#ab5740", "#553041"), 110, 271, 780, 168);
  const r = random(376);
  for (let i = 0; i < 320; i++) box("#f8b96758", 119 + 755 * r(), 271 + r() * 157, 3 + 37 * r(), 0.5 + r());
  for (let i = 0; i < 7; i++) box("#4325378a", 110, 275 + i * i * 4, 780, 2);
  for (const x of [221, 381, 823]) {
    box("#492637", x, 199, 12, 89, 4);
    polygon("#d8803c", x, 199, x + 4, 199, x + 3, 285, x, 286);
  }
  stallWith(c, (b) => serve(b, t));
  scent(c, 402, 180, 1.07, t);
  if (t > 2.04) {
    const offer = glide(t, 3.12, 4.66);
    const draw = glide(t, 5.12, 6.67);
    scent(c, 554 + 56 * offer + 15 * draw, 193 + 6 * offer + 6 * draw, 0.62, t);
  }
  glow(353, 162, 99, "#ffd8754d");
  c.restore();
}
