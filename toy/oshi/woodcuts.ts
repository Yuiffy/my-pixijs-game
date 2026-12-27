import { random } from './world';

// Each motif is a set of ink separations. The same drawing runs at atlas
// scale in the gallery and at full resolution on the press.
export const editions = ['柳江晚照', '五星街口', '柳湖春雨'];
export const subjects = ['文惠桥', '五星雕塑', '柳湖廊桥'];
export function woodcut(c: CanvasRenderingContext2D, index: number, width: number, plate = 3) {
  const rand = random(419 + index);
  const paper = '#ffefc9';
  const ink = ['#133545', '#152947', '#15423f'][index];
  const mid = ['#27727d', '#3a6891', '#327b6a'][index];
  const tint = ['#80bbac', '#73abc4', '#99be98'][index];
  const pop = ['#da4d2f', '#d93c22', '#c34530'][index];
  const gold = ['#f8b444', '#ffbd4f', '#eaa744'][index];
  const pi = Math.PI;
  c.save();
  c.scale(width / 896, width / 896);
  const fill = (col: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const disc = (col: string, x: number, y: number, r: number) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fill();
  };
  const line = (col: string, w: number, ...pts: number[]) => {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (w) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  };
  const type = (label: string, x: number, y: number, h: number, col: string, font = 'Microsoft YaHei') => {
    c.fillStyle = col;
    c.font = `bold ${h}px "${font}",serif`;
    c.fillText(label, x, y);
  };
  fill(paper, 0, 0, 896, 504);
  c.save();
  c.beginPath();
  c.rect(19, 19, 858, 406);
  c.clip();
  fill(index === 1 ? tint : '#ffdea0', 0, 0, 896, 504);
  // Karst peaks recede behind the two river banks.
  const sun = [638, 680, 325][index];
  disc(paper, sun, 145, 91);
  if (plate >= 2) disc(index === 1 ? gold : pop, sun + 1, 144, 84);
  for (let l = 0; l < 32; l++) {
    const x = rand() * 926 - 72;
    fill(paper, x, 39 + rand() * 146, rand() * 121 + 12, 0.72 + rand() * 2.3);
  }
  for (let level = 0; level < 2; level++) {
    const mountains = [0, 378];
    let offset = -45;
    while (offset < 902) {
      const r = 42 + rand() * 78;
      const y = 250 + level * 34 - rand() * 111;
      for (let i = 0; i < 28; i++) {
        const t = i / 28;
        const xx = offset + r * t;
        const yy = y + Math.abs(2 * t - 1) ** 2.9 * (306 + level * 21 - y) + rand() * 6;
        mountains.push(xx, yy);
      }
      offset += r;
    }
    line(level ? tint : '#f3b877', 0, ...mountains, 912, 378);
  }
  if (index === 1) {
    // Inward-facing arcades, window strips and the old revolving restaurant.
    fill(mid, 0, 291, 896, 140);
    for (let k = 0; k < 17; k++) {
      const x = k * 56;
      const y = 250 - rand() * 55;
      fill(mid, x, y, 55, 116);
      for (let j = 0; j < 3; j++) fill(tint, x + 12, y + 11 + j * 15, 28, 4);
    }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(448, 0);
      c.scale(side, 1);
      for (let i = 0; i < 6; i++) {
        const x = 168 + i * 47;
        const y = 201 - i * 21;
        const h = 288 - y + 13 * i;
        fill(ink, x, y, 60, h);
        fill(paper, x, y, 58, 4);
        for (let j = 0; j < 3 + i; j++) {
          const v = y + 13 + 24 * j;
          fill(mid, x + 5, v, 48, 17);
          for (let k = 0; k < 4; k++) if (rand() > 0.38) fill(rand() > 0.5 ? paper : gold, x + 5 + k * 12, v, 8, 13);
        }
        if (plate >= 2) fill(i % 2 ? pop : gold, x + 3, y + h - 35, 51, 16);
        fill(paper, x + 6, y + h - 10, 41, 5);
      }
      line(ink, 0, 130, 289, 460, 350, 460, 414, 132, 302);
      for (let j = 0; j < 11; j++) line(tint, 1.6, 129 + 31 * j, 319 + 9 * j, 173 + 39 * j, 321 + 9 * j);
      c.restore();
    }
    fill(paper, 228, 82, 79, 189);
    for (let j = 0; j < 8; j++) fill(ink, 234 + 9 * j, 86, 5, 184);
    fill(ink, 223, 68, 89, 14);
    fill(ink, 232, 61, 71, 8);
    fill(ink, 265, 25, 3, 40);
    fill(gold, 223, 74, 89, 4);
    fill(paper, 0, 376, 896, 49);
    for (let i = 0; i < 24; i++) fill(mid, rand() * 896, 380 + rand() * 36, rand() * 161, rand() * 4);
    if (plate >= 3) {
      c.save();
      c.translate(438, 198);
      for (let i = 0; i < 5; i++) {
        line(ink, 0, 0, 10, -41, -47, 0, -155, 41, -47);
        line(pop, 0, 0, 0, -34, -46, 0, -146, 34, -46);
        line('#972926', 0, 0, 0, 0, -146, 34, -46);
        c.rotate((2 * pi) / 5);
      }
      c.restore();
      line(paper, 0, 477, 278, 554, 181, 531, 90, 575, 101, 606, 161, 572, 268, 511, 330, 441, 345, 407, 324);
      line(gold, 0, 466, 301, 566, 185, 543, 106, 574, 111, 596, 160, 564, 261, 505, 317, 454, 335, 423, 319);
      line(ink, 0, 565, 248, 590, 173, 600, 190, 569, 280, 501, 330, 437, 338);
      for (let j = 0; j < 3; j++) {
        const w = 145 + j * 29;
        fill(ink, 442 - w, 331 + j * 15, w * 2, 12);
        fill(gold, 442 - w, 331 + j * 15, w * 2, 3);
      }
      for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
          const d = side * (134 + rand() * 83);
          const h = rand() * 42 + 18;
          line(paper, 2, 443 + d, 356, 437 + d - side * 23, 354 - h, 446 + d - side * 31, 363);
        }
    }
  } else {
    const river = index === 0;
    // Horizontal knife strokes leave broken, unprinted reflections.
    const level = river ? 329 : 294;
    fill(mid, 0, level - 39, 896, 180);
    for (let i = 0; i < 400; i++) {
      const x = rand() * 930 - 35;
      const y = level + rand() * (427 - level);
      fill(
        Math.abs(x - sun) < 86 * rand() ? gold : rand() > 0.59 ? tint : ink,
        x,
        y,
        rand() * 51 + 2,
        rand() * 2 + 0.4,
      );
    }
    if (river) {
      for (let i = 0; i < 48; i++) {
        const x = 19 * i;
        const h = rand() * 61;
        fill(ink, x, 284 - h, 18, 47 + h);
        for (let j = 0; j < h / 10; j++) fill(tint, x + 4, 287 - h + 10 * j, 11, 3);
      }
      if (plate >= 3) {
        // Two main arches, the two lower side spans and hanger shadows.
        for (let i = 0; i < 4; i++) {
          const x = [-130, 146, 451, 756][i];
          const span = [276, 305, 305, 276][i];
          const ht = i === 0 || i === 3 ? 140 : 220;
          fill(ink, x - 13, 306, 26, 42);
          fill(paper, x - 16, 310, 32, 4);
          for (let j = 0; j < 2; j++) {
            const arc = [];
            for (let u = 0; u <= 32; u++) {
              const col = x + (span * u) / 32;
              const y = 311 - ht * (1 - (u / 16 - 1) ** 2) + j * 13;
              arc.push(col, y);
              if (u % 2 === 1) line(ink, 1.9, col, y, col, 202);
            }
            line(paper, 12, ...arc);
            line(j === 0 ? pop : ink, 8, ...arc);
          }
        }
        fill(ink, 0, 197, 896, 18);
        fill(paper, 0, 200, 896, 3);
        fill(pop, 0, 207, 896, 3);
        for (let j = 0; j < 26; j++) {
          const x = j * 36;
          line(ink, 2, x, 201, x, 182, x - 5, 180);
          disc(gold, x - 6, 180, 2.6);
        }
        line(ink, 0, 268, 357, 396, 357, 373, 374, 286, 374);
        line(paper, 0, 290, 336, 369, 336, 379, 357, 286, 357);
        fill(pop, 281, 334, 96, 5);
        for (let j = 0; j < 7; j++) fill(ink, 292 + j * 11, 339, 7, 10);
        for (let j = 0; j < 4; j++) fill(paper, 138 + j * 42, 361 + j * 5, 124 - j * 19, 2);
      }
    } else {
      for (let i = 0; i < 76; i++) {
        const x = rand() * 896;
        disc(mid, x, 260 - rand() * 33, rand() * 24 + 14);
        disc(ink, x + 12, 285, rand() * 17 + 9);
      }
      if (plate >= 3) {
        const rise = (x: number) => ((x - 472) / 370) ** 2 * 68;
        const beam = [];
        for (let x = 112; x < 843; x += 4) {
          beam.push(x, 238 + rise(x));
          fill(paper, x, 237 + rise(x), 4.5, 24);
          if ((x - 112) % 24 === 0) fill(paper, x, 215 + rise(x), 5, 30);
        }
        const rail = [];
        for (let x = 112; x < 843; x += 5) rail.push(x, 220 + rise(x));
        line(paper, 4, ...rail);
        line(ink, 5, ...beam);
        for (let j = 0; j < 4; j++) {
          const x = 270 + 134 * j;
          fill(ink, x - 7, 256 + rise(x), 15, 55 - rise(x));
          fill(pop, x - 6, 144, 12, 91 + rise(x));
          fill(gold, x - 9, 153, 18, 6);
          fill(ink, x - 10, 227 + rise(x), 20, 10);
          if (j === 3) continue;
          disc(pop, x + 66, 185, 14);
          fill(gold, x + 62, 196, 7, 9);
          fill(ink, x + 65, 162, 2, 10);
        }
        fill(ink, 254, 136, 438, 20);
        fill(gold, 260, 146, 426, 3);
        for (let j = 0; j < 2; j++) {
          const x = 213 + j * 4;
          const y = 126 + j * 15;
          line(
            ink,
            0,
            x,
            y - 26,
            301,
            y - 8,
            342,
            y - 48,
            605,
            y - 48,
            650,
            y - 8,
            729 - j * 4,
            y - 26,
            695,
            y + 5,
            247,
            y + 5,
          );
          line(paper, 3, x, y - 27, 301, y - 9, 343, y - 49, 604, y - 49, 650, y - 9, 729 - j * 4, y - 27);
        }
        fill(ink, 340, 70, 267, 6);
        fill(gold, 419, 142, 109, 39);
        fill(ink, 422, 145, 103, 33);
        type('柳 湖', 441, 171, 26, paper, 'KaiTi');
        for (let j = 0; j < 34; j++) {
          const x = rand() * 896;
          if (x > 227 && x < 691) continue;
          const h = rand() * 167 + 34;
          line(ink, 2, x, 17, x + 8, 54, x - 9, h + 39);
          for (let k = 0; k < h / 9; k++) {
            const y = 55 + k * 9;
            const u = x + 7 - 17 * ((k * 9) / h);
            line(k % 4 ? mid : ink, 0, u, y, u - 6, y + 18, u + 3, y + 5);
          }
        }
        for (let j = 0; j < 16; j++) {
          const x = rand() * 946;
          const y = 357 + rand() * 62;
          c.beginPath();
          c.ellipse(x, y, 13 + rand() * 21, 6, 0.1, 0, 2 * pi);
          c.fillStyle = ink;
          c.fill();
          if (j % 3) continue;
          for (let k = 0; k < 3; k++) line(k === 1 ? paper : pop, 0, x, y, x + 14 * (k - 1), y - 20, x + 5, y - 4);
        }
      }
    }
  }
  for (let i = 0; i < 2400; i++) {
    fill(i % 3 ? '#ffefc934' : '#18383725', rand() * 896, rand() * 432, rand() * 4 + 0.5, rand() + 0.44);
  }
  c.restore();
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.strokeRect(15, 15, 866, 414);
  type(editions[index], 24, 483, 46, ink, 'KaiTi');
  fill(pop, 221, 445, 39, 39);
  type('柳', 225, 475, 29, paper, 'KaiTi');
  type(`柳 州    /    ${subjects[index]}`, 298, 473, 22, mid);
  type(`LIUZHOU     •     0${index + 1}`, 664, 474, 23, ink, 'Georgia');
  c.restore();
}
