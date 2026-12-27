import { type Ink, box, ease, glow, grad, line, mark, mix, oval, pose, shine, word, PI, sin, cos, curve } from './screen-ink';
import { river, ferry } from './screen-water';

const dark = '#202441';
const light = '#fff0c9';
const red = '#db5846';
const gold = '#ffbd55';
const emerald = '#106668';

function sailing(c: Ink, t: number) {
  river(c, t);
  const landing = ease(t, 13, 22);
  const x = 58 + 34 * t;
  ferry(c, x - 180 * landing, t, 0.84 + landing * 0.33);
  for (let i = 0; i < 58; i++) {
    const y = 316 + ((i * 79) % 135);
    box(c, i % 7 ? '#70b6e636' : '#ffd28b83', ((i * 131) % 806) + 4 * sin(i + t), y, 27 + 11 * sin(t * 1.61 + i), 2);
  }
  // Dock posts enter closer to the camera than the moving water.
  pose(c, 826 - landing * 318, 303);
  box(c, dark, 0, 27, 375, 129);
  box(c, '#be8260', 0, 30, 362, 11);
  for (let i = 0; i < 4; i++) {
    box(c, dark, 14 + i * 95, -12, 18, 59, 5);
    box(c, light, 14 + i * 95, -11, 18, 5);
  }
  line(c, dark, 12, 193, 33, 193, -224);
  box(c, dark, 110, -227, 162, 63, 10);
  word(c, '候 船 处', 192, -196, 28, light);
  glow(c, '#ffb04943', 193, -191, 109);
  c.restore();
}

function arcade(c: Ink, t: number) {
  const stroll = 12 * t;
  box(c, grad(c, 0, 418, '#523154', '#f18a6a'), 0, 0, 800, 450);
  for (let i = 0; i < 5; i++) {
    const x = ((i * 306 - stroll + 1530) % 1530) - 313;
    const hue = [emerald, '#be5142', '#2f4361', '#ac445a', '#39706f'][i];
    box(c, dark, x, 60, 302, 250);
    box(c, hue, x + 7, 67, 288, 73);
    word(c, ['小小音像店', '旧物工场', '花店', '星光相馆', '五星甜品'][i], x + 151, 104, 32, light);
    box(c, grad(c, 146, 300, '#fff3bf', '#e97a49'), x + 7, 146, 288, 156);
    for (const row of [0, 1]) {
      const y = 198 + row * 65;
      for (let j = 0; j < 8; j++) {
        const dx = x + 33 + j * 33;
        const h = 23 + ((j * 5 + row * 7) % 15);
        box(c, [red, '#24465a', '#e7a34a', emerald][(j + i + row) % 4], dx, y - h, 19, h, 4);
        box(c, light, dx, y - h * 0.71, 19, 6);
      }
      box(c, hue, x + 9, y, 284, 10);
    }
    line(c, '#fffacd8a', 9, x + 64, 156, x + 18, 246);
    line(c, '#fffacd71', 5, x + 86, 156, x + 40, 246);
  }
  box(c, '#805071', 0, 301, 800, 149);
  for (let i = 0; i < 9; i++) {
    const x = i * 130 - ((stroll * 1.74) % 130) - 120;
    line(c, '#ffc99577', 3, x, 302, 1.47 * x - 210, 451);
  }
  for (const y of [320, 366, 441]) box(c, '#ffc99577', 0, y, 800, 3);
  for (let i = 0; i < 7; i++) {
    const x = ((175 * i + 1225 - stroll * 1.79) % 1225) - 80;
    const y = 34 + 26 * cos(0.015 * x);
    glow(c, '#ff854384', x, y, 83);
    line(c, dark, 2, x, 0, x, y);
    oval(c, red, x, y, 35, 28);
    oval(c, '#ffab4d', x, y, 18, 27);
    line(c, gold, 5, x, y + 26, x + 5 * sin(t * 2 + i), y + 53);
  }
  // A pair of shoppers pass from one window to the next. Bags swing opposite the feet.
  for (const j of [0, 1]) {
    const x = 102 + 22 * t + j * 96;
    const f = sin(5 * t + j * 2.7);
    pose(c, x, 359 + j * 22 - 5 * Math.abs(f), 0.92 + j * 0.15);
    oval(c, '#210c3744', 0, 6, 57, 8);
    for (const s of [-1, 1]) {
      line(c, dark, 16, s * 12, -68, s * 26 * f, -5);
      line(c, light, 11, s * 26 * f, -4, s * 26 * f + 12, -4);
    }
    box(c, j ? '#f7c777' : '#67cfbc', -37, -134, 73, 91, 32);
    oval(c, dark, -12, -151, 45);
    oval(c, '#ffd2b3', 8, -142, 33, 29);
    oval(c, dark, -4, -173, 38, 19, -0.31);
    oval(c, dark, 27, -148, 3, 5);
    const hand = 24 * f - 6;
    line(c, j ? '#e4a452' : '#37a9a7', 21, -17, -100, hand, -65);
    curve(c, dark, 4, hand - 13, -52, hand, -87, hand + 13, -52);
    box(c, j ? emerald : red, hand - 27, -55, 54, 48, 2);
    shine(c, hand, -33, 11, light);
    c.restore();
  }
  if (t > 17) {
    c.globalAlpha = ease(t, 17, 17.69);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      pose(c, 398 + sx * 248, 230 + sy * 141);
      line(c, light, 6, -sx * 41, 0, 0, 0, 0, -sy * 35);
      c.restore();
    }
    c.globalAlpha = 0.86 * (ease(t, 19.33, 19.41) - ease(t, 19.41, 20.05));
    box(c, light, 0, 0, 800, 450);
  }
}

function desk(c: Ink, t: number) {
  box(c, grad(c, 0, 450, '#684490', '#dd9db7'), 0, 0, 800, 450);
  for (let j = 0; j < 21; j++) shine(c, (j * 153) % 828, (j * 129) % 389, 5 + 2 * cos(j * 2 + 3 * t), '#ffebac');
  for (let k = 0; k < 3; k++) {
    box(c, [red, '#0c7995', '#f6b069'][k], -16 - k * 30, 75 + k * 60, 259 + k * 10, 56, 11);
    box(c, light, -10 - k * 30, 83 + k * 60, 245 + k * 10, 41, 6);
  }
  box(c, '#613653', 0, 244, 800, 206);
  const sec = Math.max(0, t - 12.26);
  const jump = Math.min(sec / 2.21, 3);
  const bounce = Math.sin(PI * (jump % 1)) + (jump === 0 || jump === 3 ? 0.086 * Math.abs(sin(t * 3)) : 0);
  for (let k = 0; k < 3; k++) {
    const lit = k < Math.floor(jump) || (k === 2 && sec >= 6.62);
    const x = 228 + k * 176;
    const y = lit ? 252 : 234;
    box(c, '#272353', x - 75, y + 19, 150, 120, 17);
    box(c, lit ? '#76fddd' : '#aa99ff', x - 75, y, 150, 111, 17);
    if (lit) glow(c, '#9cfadd80', x, y, 94);
    word(c, 'SUI'[k], x, y + 59, 66, '#432c67');
  }
  const x = 72 + Math.max(0, jump - 0.12) * 176 + 1.9 * sin(t * 3);
  pose(c, x, 205 - 89 * bounce, 1, 0.14 * sin(PI * 2 * jump));
  oval(c, '#ffb646', 0, -6, 37);
  oval(c, '#dd7f31', -23, -9, 9);
  mark(c, gold, -22, -36, -27, -65, -8, -50, 4, -72, 16, -50, 31, -65, 24, -35);
  for (const s of [-1, 1]) oval(c, dark, 12 * s + 11, -2, 3, 5);
  curve(c, '#953636', 3, 4, 8, 10, 15, 16, 8);
  c.restore();
  const bot = 485 + 225 * cos(t * 0.63);
  oval(c, dark, bot, 406, 118, 26);
  oval(c, '#c1adc3', bot, 381, 118, 31);
  oval(c, '#fff3d9', bot, 370, 116, 30);
  oval(c, '#734c71', bot, 369, 44, 13);
  line(c, red, 7, bot - 44, 407, bot + 44, 407);
}

function noodles(c: Ink, t: number) {
  box(c, grad(c, 0, 450, '#362138', '#a03731'), 0, 0, 800, 450);
  for (let k = 0; k < 8; k++) line(c, '#fee7b33a', 3, k * 118, 0, k * 118 - 57, 361);
  box(c, '#e2a260', 0, 241, 800, 215);
  for (let k = 0; k < 7; k++) line(c, '#c06d45', 3, 0, k * 33 + 251, 800, k * 33 + 247);
  const rise = 1 - cos((2 * PI * t) / 4.91);
  const dip = ease(t, 6, 10);
  const chop = 263 * (1 - dip);
  pose(c, 400, 1 + 13 * (1 - ease(t, 5, 7)));
  oval(c, '#77294255', 0, 345, 242, 36);
  mark(c, '#eee4c3', -221, 215, -135, 341, 135, 341, 221, 215);
  oval(c, '#eedbb9', 0, 335, 140, 25);
  for (const i of [-1, 1]) line(c, emerald, 8, i * 194, 257, i * 160, 309);
  oval(c, light, 0, 219, 229, 81);
  oval(c, '#b12727', 0, 218, 212, 68);
  for (let j = 0; j < 45; j++) {
    const a = j * 3.16;
    const r = 31 + 11 * (j % 16);
    const x = cos(a) * r;
    const y = 220 + sin(a) * r * 0.293;
    if (j % 5 === 0) oval(c, '#ffe466', x, y, 8, 3);
    else if (j % 3) curve(c, '#ffcb93', 5, x - 19, y + 7, x, y - 14, x + 20, y);
    else box(c, j % 2 ? '#83bf44' : '#4f7929', x, y, 16, 10, 3);
  }
  for (let k = 0; k < 5; k++) {
    const phase = (t * 0.6 + k * 0.211) % 1;
    pose(c, k * 53 - 137, 185 - 126 * phase);
    c.globalAlpha *= sin(phase * PI) * 0.53;
    curve(c, light, 6, 4, 7, -29, -7, 3, -28);
    c.restore();
  }
  for (const i of [-1, 1, 2]) {
    pose(c, i * 72, 235 - i * 9 - 295 * (1 - ease(t, 6.11 + i * 0.36, 6.74 + i * 0.36)), 1, i * 0.23);
    box(c, gold, -28, -11, 53, 28, 5);
    line(c, '#ffe27b', 6, -20, -4, 17, -4);
    c.restore();
  }
  const top = mix(223, 63, rise * dip * 0.5);
  for (let j = -4; j < 5; j++) {
    const x = j * 6;
    curve(c, light, 4, x - 20 + 30 * cos(t), top, x + 17 + 38 * sin(t), 198, x, 233);
  }
  for (const i of [-1, 1]) line(c, '#822631', 13, -48 + 27 * cos(t) + chop, top + 8 * i - chop, 319, top - 77 - chop + i * 32);
  for (const i of [-1, 1]) line(c, '#efbd66', 5, -48 + 27 * cos(t) + chop, top + 8 * i - chop - 3, 319, top - 78 - chop + i * 32);
  c.restore();
}

// The illustrated cut also runs underneath the still until it is decoded.
const channels = [sailing, arcade, desk, noodles];
export function cityCut(c: Ink, t: number, ch: number) {
  c.save();
  channels[ch](c, t);
  c.restore();
}
