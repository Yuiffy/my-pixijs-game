import { type Ink, black, box, line, oval, curve, mark, grad, pose, glow, sin, cos, PI, ease, ramp } from './screen-ink';

const ink = '#090d23';
const wood = '#272440';
const green = '#a7e5c2';
const chalk = '#f8ecd4';
const wine = '#781d37';

// The light reveals the open door seconds before the figure moves. One slow
// lights-out transition per shot; there's no flashing full-screen strobe.
function doorway(c: Ink, t: number, open: number, intruder: number) {
  box(c, grad(c, 0, 428, '#171f40', '#488281', '#151d33'), 0, 0, 800, 450);
  for (let i = 0; i < 16; i++) {
    const x = 8 + i * 54;
    box(c, '#3b889230', x, 0, 24, 400);
    for (let j = 0; j < 4; j++) mark(c, '#13274c48', x + 12, j * 83, x + 18, j * 83 + 13, x + 12, j * 83 + 25, x + 4, j * 83 + 13);
  }
  box(c, ink, 0, 304, 800, 11);
  box(c, grad(c, 312, 450, '#45445a', '#101729'), 0, 312, 800, 147);
  for (let x = 0; x < 800; x += 60) line(c, '#1b1e37', 2, x, 316, x + (x - 400) * 0.63, 450);
  box(c, ink, 391, 39, 235, 280);
  box(c, '#42647a', 400, 48, 217, 267);
  box(c, '#121b39', 412, 57, 193, 256);
  box(c, grad(c, 124, 321, ink, '#235269', '#9ddca8'), 419, 64, 178, 249);
  mark(c, '#81edbc39', 422, 311, 596, 311, 729, 454, 143, 454);
  box(c, '#12182a71', 509, 112, 47, 143);
  for (let x = 0; x < 45; x += 14) box(c, '#14365293', 508 + x, 112, 5, 141);
  glow(c, '#b5f3cc63', 513, 124, 124);
  if (intruder > 0) {
    c.save();
    c.beginPath();
    c.rect(419, 64, 178, 249);
    c.clip();
    apparition(c, 507 - 25 * intruder, 257 - intruder * 105, 0.5 + 0.71 * intruder, t);
    c.restore();
  }
  const swing = 170 * open;
  const edge = 421 + swing;
  mark(c, wood, edge, 57 + 21 * open, 601, 57, 601, 315, edge, 315 - 27 * open);
  mark(c, '#3e405a', edge + 6 - 5 * open, 67 + 22 * open, 593, 66, 593, 304, edge + 6 - 5 * open, 304 - 24 * open);
  line(c, '#626a7d', 4, edge + 26 * (1 - open), 113, 563 + 26 * open, 113);
  line(c, '#626a7d', 4, edge + 26 * (1 - open), 253, 563 + 26 * open, 253);
  line(c, ink, 6, edge, 57 + 21 * open, edge, 309 - 24 * open);
  oval(c, '#d8a575', edge + 17 * (1 - open), 196, 6 + 4 * (1 - open));
  oval(c, '#ffdc94', edge + 13 * (1 - open), 192, 4);
  box(c, wood, 662, 201, 93, 123, 7);
  box(c, ink, 656, 191, 107, 19);
  box(c, '#536375', 683, 166, 47, 27, 6);
  for (let i = 0; i < 6; i++) {
    const x = 704 + sin(2.37 * i) * 31;
    curve(c, ink, 3, 706, 166, 686 + i * 6, 130, x, 124 + i * 6);
    oval(c, '#192642', x, 124 + i * 5, 11, 22, sin(i + t * 0.2));
  }
  const x = 169;
  const y = 108;
  oval(c, ink, x, y, 52);
  oval(c, '#77acaf', x, y, 45);
  for (let j = 0; j < 12; j++) oval(c, ink, x + sin((j * PI) / 6) * 38, y + cos((j * PI) / 6) * 38, 3);
  line(c, ink, 4, x - 4, y - 26, x, y, x + 4, y - 34);
  line(c, wine, 2, x, y, x + sin(Math.floor(t) * 0.105) * 37, y - cos(Math.floor(t) * 0.105) * 37);
  const light = 1 - ease(t, 4.61, 5.82) + 0.61 * ease(t, 14, 16.1);
  line(c, ink, 4, 354, 0, 354, 52);
  mark(c, wood, 328, 41, 376, 41, 397, 86, 308, 86);
  if (light > 0) {
    c.globalAlpha = Math.min(1, light);
    oval(c, '#fffbd7', 352, 85, 14, 13);
    glow(c, '#ffcf8aac', 352, 89, 101);
    mark(c, '#ffe09e45', 308, 85, 395, 86, 541, 383, 91, 379);
    c.globalAlpha = 1;
  }
}
function phone(c: Ink, t: number, ring: number, angle: number, eye: number) {
  box(c, '#101426', 0, 351, 349, 102);
  box(c, '#3e304a', 0, 343, 359, 21, 4);
  box(c, '#907284', 0, 343, 359, 3);
  line(c, '#241b33', 8, 4, 333, 51, 319, 145, 327);
  const wiggle = 4 * sin(40 * t) * ring;
  pose(c, 189 + wiggle, 296, 1, 0.016 * wiggle);
  box(c, '#44112a', -100, 24, 200, 21, 12);
  box(c, ink, -91, 37, 180, 7, 4);
  mark(c, '#a22c48', -100, 30, -82, -31, -66, -49, 65, -49, 95, 30);
  oval(c, '#260f28', -7, -3, 43, 32);
  oval(c, '#e5c6a4', -7, -3, 40, 29);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.57;
    oval(c, ink, -7 + cos(a) * 30, -2 + sin(a) * 20, 6, 4);
  }
  oval(c, eye ? '#2f172d' : '#c09773', -7, -3, 16, 11);
  if (eye > 0) {
    oval(c, '#fdb28f', -7, -3, 14, 7 * eye);
    oval(c, '#c71c36', -7 + cos(t * 3) * 6, -3, 5, 7 * eye);
  }
  const rise = angle * 72;
  pose(c, rise * 0.17, -52 - rise, 1, angle * 0.17 + ring * 0.04 * sin(14 * t));
  curve(c, '#6f1831', 22, -81, 3, -5, -32, 79, 1);
  curve(c, '#e04354', 7, -80, -5, -5, -36, 78, -4);
  for (const s of [-1, 1]) {
    oval(c, '#74112b', s * 83, -1, 28, 24);
    box(c, '#b13a45', s * 83 - 30, 5, 58, 19, 11);
  }
  for (let j = 0; j < 16; j++) oval(c, '#19142b', -103 - sin(j * 0.18) * 21, 7 + j * (6 + 0.062 * rise), 10, 4);
  c.restore();
  if (ring) {
    oval(c, '#ee3839', 68, 8, 6);
    glow(c, '#ff3237ca', 67, 8, 48);
  }
  c.restore();
}
function apparition(c: Ink, x: number, y: number, size: number, t: number) {
  pose(c, x, y, size, 0.24 * sin(t));
  oval(c, '#050a16', 0, 13, 39, 66);
  mark(c, '#050a16', -36, 8, 36, 16, 76, 201, -70, 211);
  oval(c, '#37687a', -2, -4, 31, 40);
  mark(c, ink, -34, -36, 36, -42, -22, -12, -41, 25);
  for (const k of [-1, 1]) {
    oval(c, '#120d20', 15 * k, -2, 10, 10);
    oval(c, '#ff6760', 16 * k, -2, 4, 6);
    glow(c, '#f5343890', 15 * k, -2, 18);
    curve(c, ink, 3, k * 11, 7, k * 17, 11, 12 * k, 17);
  }
  oval(c, '#080f1a', 2, 22, 8, 8 + sin(t * 4) * 5);
  c.restore();
}
export function scary(c: Ink, t: number) {
  const close = (t > 2 && t < 4.9) || (t >= 12.37 && t < 18.68);
  const startle = ease(t, 6.79, 7.2) * (1 - ease(t, 9.8, 10.8));
  const open = ease(t, 5.52, 7.2) * (1 - ease(t, 10.2, 10.5));
  const second = ease(t, 19.07, 19.4) * (1 - ease(t, 22.9, 23.52));
  const eye = ease(t, 14.92, 15.56) * (1 - ease(t, 18.17, 18.6));
  const lift = ease(t, 13.71, 16.12) * (1 - ease(t, 18.61, 19.25));
  const ring = +(t < 4.74 || (t > 11.69 && t < 13.51) || t > 26.2);
  const zoom = close ? 1.86 : 1 + 0.37 * startle + 0.052 * second;
  pose(c, close ? 54 : (1 - zoom) * 498, close ? -276 : (1 - zoom) * 172, zoom);
  doorway(c, t, open, startle);
  phone(c, t, ring, lift, eye);
  if (second) {
    apparition(c, 784 - 344 * second + 4 * sin(t * 17), 156 + 44 * second, 0.5 + 5.1 * second, t * 0.81);
  }
  c.restore();
  const mist = c.createRadialGradient(400, 228, 84, 400, 228, 439);
  mist.addColorStop(0, '#05082000');
  mist.addColorStop(1, '#05071bcb');
  box(c, mist, 0, 0, 800, 450);
  if (ramp(t, 23.66, 25) > 0) {
    c.globalAlpha = ramp(t, 23.66, 25);
    box(c, ink, 0, 0, 800, 450);
    const eyeY = 197;
    for (const x of [356, 444]) {
      oval(c, chalk, x, eyeY, 14, 6);
      oval(c, black, x - 2, eyeY, 6);
    }
    curve(c, green, 3, 366, 235, 400, 262, 434, 235);
    c.globalAlpha = 1;
  }
}
