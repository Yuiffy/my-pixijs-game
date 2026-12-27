import {
  type Ink,
  black,
  white,
  box,
  line,
  oval,
  curve,
  mark,
  grad,
  pose,
  shine,
  ease,
  ramp,
  PI,
  sin,
  cos,
} from './screen-ink';

const ginger = '#de7036';
const cream = '#fff6d1';
const syrup = '#8f3c29';
const chin = '#7d3829';
const shade = '#183d4a';

// Every toss starts just above the pan. Catch time is also the cue boundary
// in the programme cue sheet, so collision, sound and room reaction agree.
function pancake(c: Ink, t: number, scale: number, y: number, angle: number, front: number) {
  pose(c, 0, y, scale, angle);
  const thickness = 19 + front * 48;
  oval(c, syrup, 0, 6, 81, thickness + 6);
  oval(c, '#ef9b3b', 0, 1, 80, thickness + 3);
  oval(c, '#ffe397', 0, -6, 78, thickness);
  oval(c, '#f8b655', 0, -6, 67, thickness * 0.91);
  for (let k = 0; k < 14; k++) {
    const x = sin(k * 3.59) * 52;
    oval(c, '#d58835', x, cos(k * 11.72) * 0.7 * thickness - 6, 2.6, thickness * 0.037 + 1);
  }
  box(c, '#ffeba0', -17, -8 - thickness * 0.38, 33, 8 + 14 * front, 4);
  line(c, white, 3, -14, -7 - thickness * 0.38, 11, -7 - thickness * 0.38);
  if (t > 0) shine(c, 26 + cos(t * 6) * 5, -thickness * 0.49, 7);
  c.restore();
}

function kitchen(c: Ink, t: number) {
  box(c, grad(c, 0, 450, '#218282', '#87d5ba', '#eec877'), 0, 0, 800, 450);
  for (let k = 0; k < 6; k++) box(c, '#fffedd38', 0, k * 63 - 5, 800, 2);
  for (let x = 0; x < 810; x += 63) box(c, '#fffedd38', x, 0, 2, 450);
  box(c, shade, 68, 10, 303, 260, 11);
  box(c, cream, 76, 16, 286, 242, 9);
  box(c, grad(c, 40, 270, '#74cbd9', '#fff8b8'), 85, 24, 268, 228);
  for (let i = 0; i < 8; i++) {
    const h = (i % 3) * 36 + 56;
    box(c, '#6294976b', 85 + 34 * i, 252 - h, 31, h, 5);
    for (let k = 0; k < 3; k++) box(c, '#fff0a8a9', 93 + i * 34, 266 - h + k * 15, 10, 7);
  }
  for (let i = 0; i < 4; i++) oval(c, '#fff9e5', 146 + 41 * i + sin(t * 0.66) * 22, 84, 38, i % 2 ? 18 : 34);
  box(c, cream, 207, 25, 11, 228);
  box(c, cream, 84, 122, 271, 12);
  box(c, shade, 505, 76, 300, 18, 8);
  for (let k = 0; k < 5; k++) {
    const x = 552 + k * 48;
    const h = ((k + 2) % 3) * 10 + 25;
    box(c, cream, x, 77 - h, 29, h, 5);
    box(c, '#5f523f', x + 3, 72 - h, 23, 7, 2);
    box(c, k % 2 ? '#e96939' : '#e3b450', x + 3, 89 - h, 23, 10);
  }
  for (let i = 0; i < 2; i++) {
    const x = 639 + 94 * i;
    const y = 155 + i * 45;
    pose(c, x, 81, 1, 0.052 * sin(2 * t + i));
    box(c, shade, -5, 3, 10, 82, 4);
    oval(c, shade, 0, y - 81, 43);
    oval(c, '#a55233', 0, y - 82, 37);
    oval(c, '#db8455', 0, y - 84, 32);
    curve(c, '#ffd482', 4, -25, y - 85, -25, y - 104, -8, y - 108);
    c.restore();
  }
  mark(c, '#ffe89563', 85, 245, 345, 24, 745, 350, 283, 384);
}
function chef(c: Ink, t: number, hit: number, surprise: boolean, shamed: number) {
  const blink = Math.max(0, 1 - Math.abs((t % 3.47) - 1.72) * 12);
  // Double-breasted jacket, checked scarf and luminous cloth hat.
  oval(c, '#375465', -5, 162, 96, 115);
  oval(c, white, 0, 155, 94, 111);
  box(c, '#e55742', -87, 58, 171, 30, 11);
  mark(c, '#ba3e36', -17, 83, 11, 88, -15, 123, -30, 100);
  mark(c, '#ed5543', -1, 85, 20, 79, 38, 122, 6, 113);
  for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 2; j++) oval(c, shade, 37 * i, 126 + 28 * j, 6);
  pose(c, 0, 3 + sin(t * 2.8) * 2 + hit * 13, 1, -0.062 * cos(t * 2) - shamed * 0.17);
  for (const s of [-1, 1]) {
    mark(c, ginger, s * 96, -7, s * 81, -108, s * 9, -57);
    mark(c, '#feaba1', s * 86, -36, s * 75, -86, s * 31, -53);
  }
  oval(c, ginger, 0, 1, 100, 86);
  oval(c, '#ffac61', 0, -5, 97, 78);
  oval(c, cream, 0, 25, 89, 54);
  for (let k = -1; k <= 1; k++) oval(c, '#bb5434', k * 23, -54, 7, k ? 16 : 25, k * 0.19);
  for (const s of [-1, 1]) {
    const x = s * 39;
    line(c, chin, 5, x - 13, -24 - 12 * Number(surprise), x + 7, -26 - 12 * Number(surprise));
    if (hit > 0.55 || shamed > 0.78) line(c, chin, 6, x + s * 11, -5, x - s * 6, 1, x + s * 11, 5);
    else {
      oval(c, '#fffbed', x, 1, surprise ? 22 : 17, (surprise ? 26 : 19) * (1 - blink));
      oval(c, black, x - 4, surprise ? -6 : 1, surprise ? 7 : 11, (surprise ? 9 : 15) * (1 - blink));
      if (blink < 0.4) oval(c, white, x - 7, surprise ? -10 : -5, 3);
    }
    oval(c, '#ff9690', s * 63, 23, 17, 9);
    for (let i = 0; i < 2; i++) line(c, shade, 3, s * 72, 26 + i * 7, s * 110, 20 + i * 21);
  }
  oval(c, chin, 0, 13, 12, 8);
  if (surprise) oval(c, chin, 0, 41, 11, 17);
  else {
    for (const s of [-1, 1]) curve(c, chin, 4, 0, 16, s * 2, 42, s * 18, 27);
  }
  pose(c, -2, -77, 1, 0.06 + hit * 0.21);
  box(c, '#c7d9d1', -53, -44, 111, 53, 10);
  box(c, white, -54, -52, 110, 50, 8);
  for (const s of [-1, 1]) oval(c, white, s * 36, -50, 34, 32);
  oval(c, white, 0, -63, 41, 40);
  curve(c, '#d2e3df', 6, -25, -30, -14, -29, -16, -11);
  curve(c, '#d2e3df', 6, 25, -31, 14, -29, 16, -11);
  c.restore();
  c.restore();
}
function pan(c: Ink, t: number, x: number, y: number, angle: number, food: boolean) {
  pose(c, x, y, 1, angle);
  oval(c, shade, 0, 0, 105, 27);
  oval(c, '#63808d', 0, -6, 100, 22);
  oval(c, '#1f303e', 0, -7, 91, 17);
  line(c, shade, 17, 83, 0, 194, -21);
  line(c, '#ed7055', 22, 140, -11, 206, -22);
  if (food) pancake(c, t, 0.94, -14, 0, 0);
  c.restore();
}

export function chefFilm(c: Ink, t: number) {
  const first = t < 12;
  const t0 = first ? 5.37 : 15.37;
  const air = ramp(t, t0, t0 + 1.23);
  const land = t - t0 - 1.23;
  const hit = land < 0 ? 0 : Math.max(0, 1 - land * 3) + 0.3 * Math.max(0, 1 - land * 2) * sin(land * 36);
  const shamed = ease(land, 0.05, 1.09);
  const jump = sin(air * PI);
  const lift = ease(t, t0 - 0.11, t0 + 0.12) * (1 - ease(t, t0 + 0.16, t0 + 0.47));
  const x = 446 + hit * 16 + (first ? 0 : shamed * (5 * sin(10 * land) + 19));
  const y = 219 + hit * 13 + shamed * 14 - jump * 12;
  const panX = 208 + lift * 28;
  const panY = 309 + 6 * sin(t * 3) - lift * 69;
  // Opening on the pan, cut to the whole kitchen as the cook leans back.
  const close = t < 2.52 || (t >= 10.5 && t < 12) || t > 20.5;
  pose(c, close ? (t < 2.52 ? -38 : -245) : 0, close ? -110 : 0, close ? 1.49 : 1);
  kitchen(c, t);
  pose(c, x, y);
  chef(c, t, hit, jump > 0.12 || hit > 0.1, shamed);
  c.restore();
  box(c, '#935341', 0, 360, 800, 100);
  box(c, '#fac78c', 0, 352, 800, 29);
  for (let i = 0; i < 7; i++) line(c, '#e7a068', 3, 48 + 111 * i, 352, 32 + 123 * i, 380);
  box(c, '#22424e', 78, 343, 278, 23, 6);
  for (let i = 0; i < 9; i++) {
    const h = 14 + 8 * sin(t * 13 + i);
    oval(c, '#45e5ff', 128 + i * 20, 340 - h * 0.42, 7, h);
  }
  for (const k of [0, 1]) {
    box(c, k ? '#bd5351' : '#f7b437', 680 + k * 44, 256, 40, 99, 13);
    box(c, shade, 689 + k * 44, 241, 22, 20, 3);
    box(c, cream, 683 + k * 44, 289, 34, 36);
  }
  pan(c, t, panX, panY, lift * 0.319 + sin(t * 3.1) * 0.05, air === 0);
  oval(c, '#ffbd76', panX + 172, panY - 13 + lift * 51, 23, 23);
  if (air > 0) {
    const slide = first ? ease(land, 1.47, 3.12) : 0;
    const px = panX * (1 - air) + (x + 9 + 9 * slide) * air;
    const py = (panY - 8) * (1 - air) + (y - 16 + slide * 85) * air - 175 * jump;
    const stack = first ? 0 : 6;
    pose(c, px, py, 1);
    for (let k = 0; k <= stack; k++) {
      const delay = k * 0.078;
      const drop = Math.max(0, delay - land);
      const layer = first ? 0 : 91 - k * 23;
      const squash = first ? 1 : 1.29;
      const fuse = drop * drop * 1354;
      if (!first && air < 1 && k !== 0) continue;
      pancake(
        c,
        t + k,
        squash,
        layer - (k === 0 ? 0 : fuse) - 6 * hit,
        PI * 2 * air + (k % 2 ? 0.04 : -0.04),
        first ? air * (1 - slide) : 0.02,
      );
    }
    if (!first && land > 0.98) {
      for (const s of [-1, 1]) {
        oval(c, white, s * 28, 6, 23, 25);
        oval(c, black, s * 28 + 9 * sin(t * 5), 6, 8, 14);
      }
    }
    for (let j = 0; j < 8; j++) {
      const a = j * 0.79 + 1.4 * t;
      shine(c, 138 * sin(a), 102 * cos(a), Math.max(hit * 22, 0));
    }
    c.restore();
  }
  c.restore();
}
