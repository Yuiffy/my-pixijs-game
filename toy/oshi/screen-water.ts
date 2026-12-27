import {
  type Ink,
  white,
  black,
  box,
  line,
  oval,
  curve,
  mark,
  grad,
  pose,
  glow,
  shine,
  sin,
  cos,
  ramp,
  ease,
  mix,
  PI,
} from './screen-ink';

const silver = '#94dfe0';
const planks = '#514157';
const red = '#da4860';
const navy = '#173453';
const maroon = '#9f2847';
const light = '#ffdc7e';

export function river(c: Ink, t: number, evening = false) {
  const sky = evening ? ['#613c79', '#ea7488', '#ffcc8e'] : ['#172a5c', '#4e77a8', '#94b9c1'];
  box(c, grad(c, 0, 225, ...sky), 0, 0, 800, 450);
  const moonX = evening ? 560 : 198;
  oval(c, evening ? '#ffdfa8' : '#fff5cb', moonX, 95, evening ? 44 : 32);
  glow(c, '#ffd89578', moonX, 95, 125);
  for (let k = 0; k < 38; k++) {
    const x = (k * 317 + 2 * t) % 830;
    const y = (k * 89) % 153;
    const size = 3.7 + sin(2.4 * t + k);
    if (k % 5 === 0) shine(c, x, y, size, '#fff3b7');
    else oval(c, '#fff5db98', x, y, 1.3);
  }
  for (let i = 0; i < 20; i++) {
    const h = 52 + 33 * sin(i * 9.13);
    const x = 64 * i - 46;
    oval(c, '#372a6159', x, 195, 75, h);
    oval(c, '#3534609a', x + 43, 217, 79, h * 0.72);
  }
  for (let i = 0; i < 28; i++) {
    const x = 29 * i;
    const y = 192 - 27 * cos(i * 11.92) - (i % 5 === 0 ? 38 : 0);
    box(c, i % 2 ? '#354565' : '#394f6a', x, y, 28, 235 - y);
    box(c, evening ? '#ffd588' : silver, x, y - 2, 28, 3);
    for (let k = 0; k < 4; k++) box(c, (k + i) % 4 === 0 ? light : '#8de2e747', x + 4, y + 7 + k * 7, 19, 3);
  }
  box(c, grad(c, 208, 392, evening ? '#c7688d' : '#4f8aa2', evening ? '#633665' : '#122d53'), 0, 208, 800, 242);
  for (let i = 0; i < 170; i++) {
    const x = (287 * i + sin(i + t) * 7) % 824;
    const y = 211 + ((i * 111 + 5 * t) % 139);
    const w = 8 + 18 * Math.abs(sin(i + t * 1.7));
    const center = Math.abs(x - moonX) < (y - 159) * 0.47;
    box(c, center ? '#ffe4a5b9' : i % 5 ? '#91e4ff49' : '#ffd28b78', x, y, w, 1 + (i % 3));
  }
  for (let k = 0; k < 4; k++) {
    const x = k * 211 - 38;
    curve(c, evening ? '#a63356' : '#8b3d5d', 9, x, 215, x + 106, 86, x + 211, 215);
    curve(c, '#fff198', 2, x, 212, x + 106, 81, x + 211, 212);
    for (let j = 3; j <= 9; j++) line(c, '#fff3c36b', 2, x + j * 17.58, 211 - j * (12 - j) * 1.75, x + j * 17.58, 192);
    box(c, navy, x - 9, 189, 215, 9);
    box(c, light, x - 9, 188, 215, 2);
    box(c, navy, x - 12, 193, 24, 29);
  }
}
function dock(c: Ink, t: number, rail: boolean) {
  box(c, grad(c, 330, 444, '#cc8270', planks), 0, 330, 800, 138);
  for (let x = -100; x < 970; x += 80) {
    line(c, '#452e49aa', 5, x, 330, x + (x - 402) * 0.37, 452);
    line(c, '#f0c18388', 2, x + 4, 330, x + 4 + (x - 402) * 0.37, 452);
  }
  if (rail) {
    for (const y of [238, 294]) {
      box(c, navy, 0, y, 800, 10);
      box(c, '#f4d68b', 0, y, 800, 2);
    }
    for (let x = 18; x < 800; x += 112) box(c, navy, x, 238, 10, 97);
  } else for (let x = 32; x < 800; x += 680) {
      box(c, navy, x - 18, 268, 47, 97);
      oval(c, '#393750', x + 6, 363, 24, 6);
      oval(c, '#9c7961', x + 6, 268, 24, 6);
      for (let i = 0; i < 5; i++) line(c, '#d09b65', 6, x - 21, 303 + i * 6, x + 32, 291 + i * 6);
    }
  for (let j = 0; j < 15; j++) {
    const x = (j * 213) % 781;
    oval(c, '#ffbea434', x, 361 + ((j * 43) % 89), 14 + 12 * cos(t + j), 2);
  }
}

export function ferry(c: Ink, x: number, t: number, size: number, mirror = false) {
  pose(c, x, 273 + 3 * sin(2.5 * t), size, 0.019 * cos(2.9 * t), mirror);
  mark(c, '#ffdb8966', 66, -39, 330, -108, 320, -17);
  oval(c, '#091c5363', 0, 9, 160, 12);
  box(c, navy, -124, -107, 239, 115, 15);
  box(c, '#e3cb9a', -115, -105, 215, 71, 9);
  box(c, red, -130, -118, 245, 17, 4);
  box(c, '#f1ca82', -11, -158, 4, 40);
  for (let i = 0; i < 4; i++) {
    const xx = -102 + i * 49;
    box(c, navy, xx, -93, 42, 42, 7);
    box(c, i % 2 ? '#fda265' : light, xx + 4, -89, 34, 34, 4);
    oval(c, planks, xx + 17, -73, 7);
    oval(c, planks, xx + 17, -59, 11, 9);
  }
  glow(c, '#fff3ac91', 97, -43, 72);
  oval(c, '#ffe58c', 99, -45, 7);
  mark(c, '#dbd9c1', -147, -36, 153, -36, 120, 9, -129, 9);
  mark(c, red, -138, -16, 137, -16, 120, 9, -128, 9);
  for (let k = 0; k < 7; k++) oval(c, navy, -111 + k * 36, -26, 6);
  curve(c, '#f8f6d5', 3, -163, 7, -62, 0, 133, 9);
  for (let i = 0; i < 12; i++) {
    const at = (t * 41 + 19 * i) % 96;
    oval(c, silver, -113 - at, 14 - sin(i + t * 2) * 4, 14, 2);
    oval(c, '#fccf7960', -116 + i * 24, 23 + at * 0.5, 7, 1.5);
  }
  c.restore();
}

function dog(c: Ink, t: number, x: number, y: number, size: number, sad: number, walk = false) {
  pose(c, x, y, size, 0);
  oval(c, '#17183573', 0, -7, 84, 10);
  const body = '#fff3df';
  const ear = '#b87a50';
  const brown = '#592e3b';
  const tail = -0.78 * sad + (1.16 - sad) * sin(t * 8);
  pose(c, -42, -41, 1, tail * 0.62);
  curve(c, body, 23, 7, 5, -43, 23, -44, -25);
  oval(c, ear, -44, -26, 12);
  c.restore();
  oval(c, body, 0, -47, 61, 43);
  oval(c, ear, -22, -69, 21, 14, 0.25);
  for (const side of [-1, 1]) {
    for (const z of [-1, 1]) {
      const stride = walk ? sin(t * 17 + z * side * 1.8) : 0;
      pose(c, 32 * side + z * 9, -42, 1, stride * 0.42);
      box(c, z === 1 ? body : '#debc9d', -12, 0, 22, 35 + stride * 8, 9);
      oval(c, z === 1 ? body : '#debc9d', 3, 29 + stride * 8, 17, 10);
      c.restore();
    }
  }
  pose(c, 37, -91 + sad * 17 + 2 * sin(3 * t), 1, -0.13 + 0.16 * sad);
  box(c, '#ef5754', -40, 15, 71, 21, 9);
  oval(c, '#ffc868', 20, 36, 9);
  oval(c, body, 0, -14, 49, 47);
  oval(c, '#fff9e9', 25, 1, 40, 23);
  oval(c, brown, 63, -3, 9, 7);
  oval(c, ear, -44, -12 + 7 * sad, 19, 40, 0.24 + sin(t * 3) * 0.09);
  oval(c, ear, 16, -29, 19, 24, 0.32);
  const blink = 1 - Math.max(0, 1 - Math.abs((t % 3) - 1) * 10);
  oval(c, black, 21, -26, 7, 9 * blink);
  oval(c, white, 23, -29, 3, 3 * blink);
  line(c, brown, 3, 10, -41 - 2 * sad, 26, -44 + 9 * sad);
  curve(c, brown, 2.8, 31, 9, 38, 14 - sad * 11, 51, 8);
  if (sad > 0.12) {
    const tear = (t * 0.95) % 1;
    c.globalAlpha = sad;
    oval(c, silver, 22 + 2 * sin(tear * PI), -16 + 45 * tear, 4, 6);
    c.globalAlpha = 1;
  }
  c.restore();
  c.restore();
}

function lamp(c: Ink, x: number, y: number, t: number, height: number) {
  box(c, navy, x - 6, y - height, 12, height);
  box(c, navy, x - 17, y - 33, 34, 38, 6);
  pose(c, x, y - height);
  mark(c, '#e3ad5e', -23, -44, 23, -44, 13, 0, -13, 0);
  mark(c, navy, -31, -44, 0, -69, 31, -44);
  mark(c, '#fff5ad', -16, -38, 16, -38, 9, -7, -9, -7);
  glow(c, '#ffb35795', 0, -21, 89 + 4 * sin(t * 3));
  glow(c, '#ffecaa7f', 0, -21, 169);
  c.restore();
}

export function drama(c: Ink, t: number) {
  const close = (t >= 8 && t < 13) || (t >= 21.65 && t < 27);
  const happy = ease(t, 21.85, 24.12);
  const first = ease(t, 0, 9);
  const returning = ease(t, 13, 21.4);
  const sx = 261 + 217 * ease(t, 17.34, 20.85);
  const scale = close ? (t < 13 ? 2.15 : 1.53) : 1;
  pose(c, close ? (t < 13 ? -207 : -389) : 0, close ? (t < 13 ? -318 : -184) : 0, scale);
  river(c, t);
  if (t < 13) ferry(c, 479 + 583 * first, t, 0.83 - 0.24 * first);
  if (t > 12) ferry(c, 976 - 489 * returning, t, 0.46 + 0.46 * returning, true);
  dock(c, t, false);
  lamp(c, 104, 347, t, 205);
  if (t >= 18) {
    const back = ease(t, 18, 21.4);
    const kneel = ease(t, 21.25, 22.25);
    const x = 840 - 223 * back + 11 * kneel;
    pose(c, x, 360, 1, 0);
    oval(c, '#040c2694', 4, 0, 75, 8);
    for (const s of [-1, 1]) {
      pose(c, s * 16, -103 + kneel * 44, 1, s * (0.35 * sin(t * 9) * (1 - back) - kneel * 0.39));
      line(c, navy, 22, 0, 0, -13 * kneel, 47 - kneel * 18, 0, 96 - kneel * 45);
      line(c, '#4e302e', 19, 3, 98 - kneel * 46, -17, 98 - kneel * 46);
      c.restore();
    }
    const headY = -217 + kneel * 81;
    pose(c, -kneel * 6, headY, 1, -kneel * 0.24);
    oval(c, '#ffb867', -6, 72, 44, 64);
    mark(c, '#f09140', -27, 34, 59, 130, -58, 123);
    oval(c, '#441e37', 10, -7, 40, 48);
    oval(c, '#ffcb9a', -11, 0, 30, 35);
    oval(c, '#441e37', 0, -25, 32, 24);
    oval(c, '#441e37', 44, -26, 26, 33);
    if (t < 23) oval(c, black, -29, -2, 4, 6);
    else curve(c, black, 3, -36, -2, -29, 5, -21, -2);
    box(c, '#da4d43', -39, 23, 70, 14, 7);
    c.restore();
    for (let s = 0; s < 2; s++) {
      const bx = -7 + 17 * s;
      const by = headY + 53;
      const reach = Math.max(0, Math.min(1, kneel + back * 0.2));
      const ax = mix(bx - 17, s ? -91 : -108, reach);
      const ay = mix(-68, s ? -111 : -147 + 3 * sin(14 * t), reach);
      line(c, '#ffb867', 20, bx, by, mix(bx + 9, ax + 36, reach), -56, ax, ay);
      oval(c, '#ffcb9a', ax, ay, 13);
    }
    c.restore();
  }
  const sad = ease(t, 3.16, 8.62) * (1 - ease(t, 13.67, 16.81));
  const walking = t > 17.34 && t < 20.85;
  dog(c, t, sx, 368 - (walking ? Math.abs(sin(t * 17)) * 17 : 0) - 31 * happy - sin(happy * PI) * 26, 1.09, sad, walking);
  c.restore();
}

function umbrella(c: Ink, t: number, x: number, y: number, lower: number) {
  // Rotate around the grip in her hand. As the shower stops, the canopy
  // closes and folds behind her, without a pop on the second close-up.
  pose(c, x, y, 1, -0.32 + 2.47 * lower);
  c.scale(1, 1 - lower * 0.27);
  c.translate(-22, -188);
  line(c, '#fdce93', 5, 22, -29, 22, 201);
  curve(c, light, 5, 22, 201, 23, 227, 42, 203);
  const fold = ease(lower, 0.12, 0.91);
  c.translate(22, -22);
  c.scale(1 - fold * 0.93, 1 + 0.6 * fold);
  c.translate(-22, 22);
  mark(c, maroon, 22, -22, 196, 59, 24, 78, -149, 59);
  c.beginPath();
  c.moveTo(-156, 57);
  c.quadraticCurveTo(-114, -38, 22, -22);
  c.quadraticCurveTo(149, -32, 203, 57);
  c.quadraticCurveTo(134, 34, 118, 55);
  c.quadraticCurveTo(74, 34, 22, 56);
  c.quadraticCurveTo(-37, 34, -79, 55);
  c.quadraticCurveTo(-123, 34, -156, 57);
  c.fillStyle = '#e34454';
  c.fill();
  for (const k of [-1, 1]) curve(c, '#ff9e79', 3, 22, -21, 22 + 73 * k, -8, 22 + k * 99, 52);
  line(c, '#ffac8e', 3, 22, -20, 22, 50);
  if (lower < 0.11) for (const d of [0, 1, 2]) {
      const f = (t * 1.8 + d * 0.38) % 1;
      const edge = d === 0 ? -150 : d === 1 ? 192 : 118;
      oval(c, silver, edge + 29 * f, 59 + f * 96, 2, f * 5);
    }
  c.restore();
}
const kiss = (t: number, at: number, end: number) => ease(t, at - 1.18, at) * (1 - ease(t, end - 0.54, end + 0.67));

function lovers(c: Ink, x: number, side: number, t: number, touch: number, entered: number) {
  const f = side > 0;
  const dress = f ? '#82456d' : '#195772';
  const hair = f ? '#582440' : '#2b2743';
  const skin = f ? '#ffd1a6' : '#ecb287';
  const scarf = f ? '#f4bd60' : '#68c6c0';
  const step = (1 - entered) * sin(t * 10);
  const height = f ? 153 : 137;
  const headY = height + touch * (f ? -11 : 5);
  pose(c, x, 362, 1, 0, f);
  oval(c, '#25113b80', 0, -1, 63, 9);
  for (const s of [-1, 1]) {
    pose(c, s * 12, -105, 1, s * (0.07 + step * 0.32));
    line(c, '#1b2545', 15, 0, 0, 3, 51, 0, 99);
    line(c, '#41243a', 14, -1, 98, 18, 98);
    c.restore();
  }
  const lean = touch * (f ? 27 : 21);
  const cx = (f ? 6 : 3) + lean;
  const cy = headY - 362;
  mark(c, dress, cx - 17, cy + 37, cx + 18, cy + 33, 39, -130, f ? 67 : 42, f ? -72 : -95, -46, f ? -71 : -95, -34, -117);
  line(c, skin, 16, cx - 4, cy + 21, cx, cy + 41);
  const handX = mix(f ? 32 : 13, 54, touch);
  const handY = mix(-105, -127, touch);
  curve(c, f ? '#592a52' : '#113e56', 20, cx - 14, cy + 56, -24 + step * 14, -112, handX, handY);
  curve(c, f ? '#a56893' : '#327b8b', 16, cx - 14, cy + 56, -24 + step * 14, -112, handX, handY);
  oval(c, skin, handX + 3, handY, 9);
  if (f) {
    curve(c, hair, 39, cx - 11, cy - 8, cx - 56, cy - 7, cx - 58, cy + 46 + sin(t * 2) * 5);
  }
  pose(c, cx, cy, 1, f ? -0.07 - 0.04 * touch : -0.02 + 0.03 * touch);
  oval(c, hair, -8, -2, 32, 33);
  oval(c, skin, 2, 1, 27, 28);
  mark(c, skin, 20, -12, 32, 6, 22, 13);
  oval(c, hair, -13, -6, 19, 36, 0.53);
  oval(c, hair, 2, -23, 32, 12, -0.15);
  if (!f) mark(c, hair, 2, -18, 38, -24, 23, -10);
  oval(c, skin, -9, 4, 6, 8);
  if (f) oval(c, light, -10, 12, 3);
  if (touch > 0.62 || t % 4 < 0.1) curve(c, black, 2.9, 9, -1, 15, 4, 21, -1);
  else oval(c, black, 15, -1, 3.2, 4.6);
  oval(c, '#ec7a7299', 8, 10, 7, 3.9);
  if (touch > 0.74) oval(c, maroon, 26, 14, 4, 2.9);
  else curve(c, maroon, 1.8, 17, 14, 21, 18, 24, 12);
  line(c, scarf, 14, -24, 26, 20, 32);
  curve(c, scarf, 12, -11, 26, -47, 16, -68, 40 + 7 * sin(t * 2.6));
  c.restore();
  c.restore();
}

export function romance(c: Ink, t: number) {
  const enter = ease(t, 0.5, 5);
  const touch = kiss(t, 9.2, 12.12) + kiss(t, 20.1, 24.5);
  const distance = 103 - 46 * touch;
  const rain = 1 - ramp(t, 13.6, 19.4);
  const close = (t > 7.58 && t < 13.17) || (t > 19.32 && t < 25.02);
  const pull = close ? 2.16 - 0.16 * cos(t * 0.9) : 1.0;
  pose(c, 400 - 400 * pull, (close ? 201 : 226) - (close ? 152 : 226) * pull, pull);
  river(c, t, true);
  dock(c, t, true);
  lamp(c, 54, 327, t, 218);
  lamp(c, 746, 327, t, 218);
  const meet = 281 * (1 - enter);
  const ux = 400 + distance + meet - mix(35, 57, touch);
  const uy = 362 + mix(-105, -127, touch);
  const lower = ease(t, 12.36, 16.35);
  umbrella(c, t, ux, uy, lower);
  lovers(c, 400 - distance - meet, -1, t, touch, enter);
  lovers(c, 400 + distance + meet, 1, t, touch, enter);
  if (!rain) {
    for (let k = 0; k < 28; k++) {
      const x = (k * 113 + t * 11) % 870;
      const y = (t * 30 + k * 91) % 422;
      oval(c, k % 2 ? '#ffd5e3' : '#ffe4af', x, y, 3, 7, k + t);
    }
  }
  c.restore();
  if (!rain) return;
  for (let k = 0; k < rain * 102; k++) {
    const x = (k * 37 + t * 101) % 840;
    const y = (t * 460 + k * 55) % 517;
    line(c, k % 2 ? '#d8f3fd6f' : '#fce3daf1', k % 3 ? 1 : 2, x, y, x + 4, y + 17);
  }
}
