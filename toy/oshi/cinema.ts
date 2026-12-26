import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { random, type Solid } from './world';

const { sin, cos, PI: pi } = Math;
const size = 1536;
type Tile = readonly [number, number, number, number];
const posters: Tile[] = [
  [0, 0, 384, 576],
  [384, 0, 384, 576],
  [768, 0, 384, 576],
];
const vertical: Tile = [1152, 0, 160, 576];
const tower: Tile = [1312, 0, 224, 576];
const lobby: Tile = [0, 576, 1024, 512];
const booth: Tile = [1024, 576, 512, 512];
const marquee: Tile = [0, 1088, 1024, 256];
const reel: Tile = [1024, 1088, 256, 256];
const lamp: Tile = [1280, 1088, 256, 256];
const clerestory: Tile = [0, 1344, 768, 192];
const film: Tile = [768, 1344, 768, 192];

// One local atlas for the window displays, marquee lettering and three original
// designs. Keep the red box office shutters closed, as the hall is not enterable.
function theatreAtlas() {
  const rnd = random(2139);
  return basic(
    '#fff',
    paint(size, size, (c) => {
      function tile([x, y, w, h]: Tile, bg: string, draw: (w: number, h: number) => void) {
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        draw(w, h);
        c.restore();
      }
      function circle(x: number, y: number, r: number, color: string) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, 2 * pi);
        c.fill();
      }
      function text(
        s: string,
        x: number,
        y: number,
        h: number,
        color: string,
        w: number,
        face = 'Microsoft YaHei',
      ) {
        c.fillStyle = color;
        c.font = `900 ${h}px "${face}", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(s, x, y, w);
      }
      function gradient(y: number, w: number, h: number, top: string, bottom: string) {
        const g = c.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, top);
        g.addColorStop(1, bottom);
        c.fillStyle = g;
        c.fillRect(0, y, w, h);
      }
      function row(x: number, y: number, step: number, n: number, r: number) {
        c.save();
        c.shadowBlur = r * 2.6;
        c.shadowColor = '#ff9222';
        for (let i = 0; i < n; i++) circle(x + i * step, y, r, '#fff4bb');
        c.restore();
      }
      const pearl = '#fff2bf';
      const ink = '#191930';
      const red = '#df4930';
      const titles = ['弯月来信', '逆风快递', '第五星台'];
      const premieres = ['20 : 30', '21 : 45', '23 : 00'];
      posters.forEach((slot, i) => tile(slot, ink, (w, h) => {
          const sky = ['#114659', '#bc251c', '#161635'][i];
          gradient(0, w, h, sky, ['#80d7c2', '#ffe383', '#7756aa'][i]);
          if (i === 0) {
            circle(136, 181, 83, pearl);
            circle(164, 161, 72, '#225c68');
            for (let j = 0; j < 3; j++) {
              c.beginPath();
              c.moveTo(-10, 460);
              for (let n = 0; n < 6; n++) {
                const x = n * 76 - 14;
                const y = 192 + rnd() * 113 + j * 56;
                c.bezierCurveTo(x + 14, y, x + 47, y, x + 72, 411);
              }
              c.lineTo(w, 455);
              c.closePath();
              c.fillStyle = ['#407d84', '#20606d', '#143647'][j];
              c.fill();
            }
            gradient(352, w, 89, '#427d84', '#144154');
            for (let j = 0; j < 45; j++) {
              c.fillStyle = j % 3 ? '#83b5a1' : '#f8bf67';
              c.fillRect(rnd() * w, 352 + rnd() * 84, rnd() * 61, 1 + rnd() * 3);
            }
            c.fillStyle = ink;
            c.fillRect(0, 324, w, 9);
            for (let j = 0; j < 6; j++) c.fillRect(j * 74 + 20, 329, 7, 40);
            c.save();
            c.translate(286, 252);
            c.rotate(-0.61);
            c.fillStyle = red;
            c.fillRect(-47, -32, 94, 64);
            c.fillStyle = '#f77443';
            c.beginPath();
            c.moveTo(-47, -32);
            c.lineTo(47, -32);
            c.lineTo(0, 9);
            c.fill();
            circle(0, 8, 7, pearl);
            c.restore();
          } else if (i === 1) {
            circle(229, 190, 126, '#ffda7e');
            c.save();
            c.translate(196, 309);
            c.rotate(-0.26);
            for (let j = 0; j < 19; j++) {
              c.fillStyle = j % 2 ? '#c72f17' : '#ffd275';
              c.fillRect(-310, -121 + j * 11, 202 + rnd() * 109, 2 + rnd() * 5);
            }
            c.fillStyle = ink;
            c.fillRect(-394, 73, 780, 131);
            for (const x of [-86, 90]) {
              circle(x, 36, 42, ink);
              circle(x, 36, 29, pearl);
              circle(x, 36, 18, ink);
            }
            c.lineCap = 'round';
            c.strokeStyle = '#0c6572';
            c.lineWidth = 18;
            c.beginPath();
            c.moveTo(-80, 20);
            c.lineTo(51, 20);
            c.lineTo(68, -76);
            c.lineTo(43, -76);
            c.stroke();
            c.beginPath();
            c.moveTo(68, -47);
            c.lineTo(90, 36);
            c.stroke();
            c.fillStyle = '#114b54';
            c.fillRect(-133, -25, 116, 41);
            c.fillStyle = ink;
            c.fillRect(-103, -35, 96, 15);
            c.fillStyle = pearl;
            c.fillRect(-146, -106, 99, 72);
            c.fillStyle = red;
            c.fillRect(-146, -87, 99, 16);
            circle(78, -49, 19, ink);
            circle(82, -50, 13, pearl);
            c.restore();
          } else {
            for (let j = 0; j < 200; j++) circle(rnd() * w, rnd() * 410, 1 + rnd() * 1.6, pearl);
            circle(196, 238, 131, '#ed6c66');
            for (let j = 0; j < 11; j++) {
              c.fillStyle = '#8e4381';
              c.fillRect(30, 252 + 11 * j, 331, 2 + 0.75 * j);
            }
            c.strokeStyle = '#b1e9e1';
            c.lineWidth = 3;
            c.beginPath();
            c.ellipse(196, 238, 207, 71, -0.43, 0, 2 * pi);
            c.stroke();
            c.fillStyle = ink;
            c.beginPath();
            c.moveTo(92, 433);
            c.lineTo(186, 135);
            c.lineTo(262, 433);
            c.fill();
            for (let j = 0; j < 5; j++) circle(186, 126 + j * 18, 5, '#fffceb');
            for (let j = 0; j < 3; j++) {
              c.lineWidth = 5;
              c.strokeStyle = pearl;
              c.beginPath();
              c.arc(186, 135, 34 + 14 * j, -0.74, 0.74);
              c.stroke();
              c.beginPath();
              c.arc(186, 135, 34 + 14 * j, pi - 0.74, pi + 0.74);
              c.stroke();
            }
            circle(186, 133, 11, '#b1e9e1');
          }
          gradient(340, w, 143, '#13152b00', ink);
          c.fillStyle = ink;
          c.fillRect(0, 482, w, 102);
          text('星 光  ·  夜 场', 192, 41, 22, pearl, 320);
          text(titles[i], 192, 442, 75, pearl, 338, i === 0 ? 'KaiTi' : 'Microsoft YaHei');
          text(premieres[i], 192, 515, 36, '#ffb970', 188, 'Georgia');
          c.strokeStyle = '#f9cb84';
          c.lineWidth = 2;
          c.strokeRect(13, 12, w - 26, h - 24);
          for (let j = 0; j < 7000; j++) {
            c.fillStyle = j % 2 ? '#fff6d71c' : '#100b181e';
            c.fillRect(rnd() * w, rnd() * h, 2, 2);
          }
        }),);
      tile(vertical, '#671922', (w, h) => {
        c.strokeStyle = '#ff9255';
        c.lineWidth = 6;
        c.strokeRect(9, 7, w - 18, h - 14);
        c.shadowBlur = 14;
        c.shadowColor = '#ff6239';
        Array.from('星光影城').forEach((s, i) => text(s, w / 2, 88 + 135 * i, 113, pearl, 119));
      });
      tile(tower, '#241c2a', (w, h) => {
        for (let i = 0; i < 9; i++) {
          c.fillStyle = i % 3 ? '#8d4f45' : '#e6aa6c';
          c.fillRect(i * 27, 0, 9, h);
        }
        for (let i = 0; i < 6; i++) {
          c.fillStyle = '#351d29';
          c.fillRect(0, i * 99, w, 13);
        }
      });
      tile(lobby, '#1c1820', (w, h) => {
        gradient(0, w, h, '#71432c', '#1c1420');
        for (let i = 0; i < 6; i++) {
          const x = 14 + i * 168;
          c.fillStyle = '#362734';
          c.fillRect(x, 5, 162, 490);
          const g = c.createLinearGradient(x, 0, x + 160, 0);
          for (let j = 0; j <= 12; j++) g.addColorStop(j / 12, j % 2 ? '#742427' : '#330e20');
          c.fillStyle = g;
          c.fillRect(x + 7, 43, 146, 370);
          const shine = c.createLinearGradient(0, 42, 0, 385);
          shine.addColorStop(0, '#efbd646e');
          shine.addColorStop(0.44, '#4a325220');
          shine.addColorStop(1, '#100e2244');
          c.fillStyle = shine;
          c.fillRect(x + 7, 42, 146, 367);
          c.fillStyle = '#fdd089';
          c.fillRect(x + 8, 34, 143, 6);
          c.fillRect(x + 6, 267, 146, 3);
          c.fillStyle = '#ebcf96';
          c.fillRect(x + (i % 2 ? 15 : 136), 208, 6, 126);
          c.fillStyle = '#130e18';
          c.fillRect(x + 9, 421, 144, 52);
          text('✦', x + 80, 191, 38, '#f8bd6e', 62);
        }
        for (let i = -1; i < 5; i++) {
          c.fillStyle = '#ffdfbc1e';
          c.beginPath();
          c.moveTo(i * 247, 40);
          c.lineTo(i * 247 + 114, 40);
          c.lineTo(i * 247 + 10, 410);
          c.lineTo(i * 247 - 101, 410);
          c.fill();
        }
      });
      tile(booth, '#331a20', (w, h) => {
        gradient(0, w, h, '#973029', '#411826');
        text('售  票  处', w / 2, 51, 61, pearl, w - 55);
        c.fillStyle = ink;
        c.fillRect(24, 100, w - 48, 266);
        c.strokeStyle = '#efa05c';
        c.lineWidth = 5;
        c.strokeRect(24, 100, w - 48, 266);
        for (let i = 0; i < 3; i++) {
          text(titles[i], 160, 159 + i * 77, 36, '#ffe5b2', 210);
          text(premieres[i], 376, 158 + i * 77, 37, '#ef8f45', 139, 'Georgia');
        }
        c.fillStyle = '#df9662';
        c.fillRect(0, 379, w, 14);
        text('今日已售罄', w / 2, 452, 40, '#f3be8b', 308);
      });
      tile(marquee, '#701b25', (w, h) => {
        gradient(0, w, h, '#521727', '#ad3024');
        c.strokeStyle = '#f7a553';
        c.lineWidth = 5;
        c.strokeRect(9, 8, w - 18, h - 16);
        row(30, 22, 24, 41, 5.2);
        row(30, 234, 24, 41, 5.2);
        c.shadowBlur = 13;
        c.shadowColor = '#ff7030';
        text('星  光  影  城', w / 2, 118, 140, '#fff0ba', 789);
        text('S T A R L I G H T     C I N E M A', w / 2, 201, 26, '#fbd188', 602, 'Georgia');
        for (const x of [85, w - 85]) text('✦', x, 122, 69, '#fff0b3', 67);
      });
      tile(reel, ink, () => {
        circle(128, 128, 126, '#ffb74e');
        circle(128, 128, 113, '#742332');
        circle(128, 128, 99, pearl);
        circle(128, 128, 23, '#4c1925');
        for (let i = 0; i < 6; i++) {
          const a = (i * pi) / 3;
          circle(128 + 63 * sin(a), 128 + 63 * cos(a), 26, ink);
        }
      });
      tile(lamp, ink, () => {
        for (let y = 0; y < 8; y++) row(16, y * 32 + 16, 32, 8, 7);
      });
      tile(clerestory, ink, (w, h) => {
        for (let i = 0; i < 9; i++) {
          const x = i * 86;
          const warm = rnd() > 0.57;
          c.fillStyle = warm ? '#835437' : '#253147';
          c.fillRect(x + 3, 8, 78, h - 15);
          c.fillStyle = warm ? '#eab769' : '#42617d';
          c.fillRect(x + 8, 12, 68, 51);
          for (let j = 0; j < 12; j++) {
            c.fillStyle = '#1007154c';
            c.fillRect(x + 3, 72 + j * 9, 78, 4);
          }
        }
      });
      tile(film, '#2b1b20', () => {
        for (let i = 0; i < 32; i++) for (const y of [6, 168]) {
            c.fillStyle = '#e3ab67';
            c.fillRect(5 + i * 24, y, 14, 17);
          }
        for (let i = 0; i < 4; i++) {
          const x = i * 192;
          c.fillStyle = i % 2 ? '#5f2625' : '#973323';
          c.fillRect(6 + x, 30, 180, 132);
          text('✦', x + 96, 98, 94, '#fdc577', 123);
        }
      });
    }),
  );
}

export function cinema(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const atlas = theatreAtlas();
  const dark = std('#281f2e');
  const stone = std('#945a52');
  const ivory = std('#f1dbc0');
  const brass = std('#ca904e');
  const burgundy = std('#74202b');
  const grain = random(1937);
  burgundy.map = paint(512, 256, (c, w, h) => {
    const l = c.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#948885');
    l.addColorStop(0.25, '#f9f7ee');
    l.addColorStop(0.83, '#e3e0d6');
    l.addColorStop(1, '#8a8380');
    c.fillStyle = l;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9500; i++) {
      c.fillStyle = grain() < 0.5 ? '#4e3b3511' : '#fff5e131';
      c.fillRect(grain() * w, grain() * h, 0.5 + grain() * 2, 1 + grain() * 2);
    }
    c.fillStyle = '#6d54532c';
    for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 1, h);
  });
  const neon = basic('#ff573c');
  const amber = basic('#ffae4c');
  const pearl = basic('#ffeeb4');
  function panel(rect: Tile, x: number, y: number, z: number, w: number, h: number, rot: number) {
    const [u, v, r, s] = rect;
    quad(atlas, x, y, z, w, h, rot, (r - 2) / size, (s - 2) / size, (u + 1) / size, 1 - (v + s - 1) / size);
  }
  function wall(
    x: number,
    z: number,
    rot: number,
    length: number,
    center: number,
    bills: [number, number, number],
  ) {
    const X = (u: number, v: number) => x + u * cos(rot) + v * sin(rot);
    const Z = (u: number, v: number) => z - u * sin(rot) + v * cos(rot);
    const bar = (m: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) => cube(m, X(u, v), y, Z(u, v), w, h, d, rot);
    const face = (tile: Tile, u: number, y: number, v: number, w: number, h: number) => panel(tile, X(u, v), y, Z(u, v), w, h, rot);
    const cap = (m: T.Material, y: number, v: number, h: number, d: number) => {
      if (length < 20 || y > 5) return bar(m, 0, y, v, length + 0.05, h, d);
      for (const [a, b] of [[-17.5, 3.7], [10.3, 17.5]]) bar(m, (center < 0 ? 1 : -1) * ((a + b) / 2), y, v, b - a, h, d);
    };
    const wide = length > 20;
    cap(burgundy, 2.47, 0.043, 4.94, 0.092);
    cap(dark, 0.16, 0.119, 0.32, 0.102);
    cap(brass, 0.339, 0.143, 0.042, 0.066);
    for (const y of [5.15, 14.48, 18.85, 22.72]) {
      cap(ivory, y, 0.14, 0.28, 0.51);
      cap(y === 5.15 ? neon : brass, y - 0.16, 0.359, 0.053, 0.083);
    }
    for (const y of [6.4, 16.64, 20.79]) {
      const count = wide ? 5 : 2;
      for (let i = 0; i < count; i++) {
        const w = length / count;
        const u = w * (i + 0.5) - length * 0.5;
        face(clerestory, u, y, 0.061, w - 0.24, y === 6.4 ? 1.63 : 2.87);
      }
    }
    for (let i = 0; i <= (wide ? 10 : 4); i++) {
      const u = (length - 0.48) * (i / (wide ? 10 : 4) - 0.5);
      bar(ivory, u, 14.02, 0.211, 0.41, 17.68, 0.452);
      bar(brass, u, 13.97, 0.464, 0.12, 17.61, 0.074);
    }
    // The street-facing doors and ticket counters are flush with the collision wall.
    function lightbox(tile: Tile, u: number, y: number, w: number, h: number) {
      bar(dark, u, y, 0.134, w + 0.17, h + 0.21, 0.115);
      bar(brass, u, y, 0.197, w + 0.096, h + 0.128, 0.042);
      face(tile, u, y, 0.225, w, h);
      bar(pearl, u, y + h / 2 + 0.099, 0.246, w - 0.07, 0.032, 0.063);
    }
    face(lobby, center, 1.617, 0.141, 5.95, 2.79);
    for (let i = -3; i <= 3; i++) {
      bar(brass, center + i * 0.99, 1.622, 0.16, 0.045, 2.81, 0.082);
      if (i % 2 === 0) for (const d of [-1, 1]) {
          bar(brass, center + i * 0.99 + d * 0.107, 1.514, 0.205, 0.027, 0.68, 0.049);
          for (const y of [1.227, 1.801]) bar(brass, center + i * 0.99 + d * 0.107, y, 0.172, 0.031, 0.032, 0.081);
        }
    }
    for (const side of [-1, 1]) {
      const u = center + side * 3.125;
      bar(brass, u, 1.59, 0.142, 0.214, 2.957, 0.216);
      bar(pearl, u, 1.66, 0.257, 0.044, 2.43, 0.025);
      lightbox(side < 0 ? booth : posters[bills[1]], center + side * 4.33, 1.685, 1.744, 2.516);
      const cornerPoster = side < 0 ? bills[0] : bills[2];
      lightbox(posters[cornerPoster], center + side * 6.26, 1.685, 1.725, 2.516);
      if (side < 0) bar(dark, center + side * 4.33, 1.025, 0.235, 1.94, 0.068, 0.131);
    }
    // Projecting marquee with a lit soffit and double perimeter moulding.
    bar(dark, center, 4.07, 0.726, 10.79, 1.752, 1.509);
    face(marquee, center, 4.069, 1.489, 10.46, 1.734);
    for (const h of [3.183, 4.968]) {
      bar(brass, center, h, 0.782, 10.953, 0.127, 1.612);
      bar(amber, center, h, 1.609, 10.93, 0.049, 0.053);
    }
    for (let i = -3; i <= 3; i++) {
      const soffit = new T.PlaneGeometry(1.477, 1.324).rotateX(pi / 2).rotateY(rot);
      const uv = soffit.getAttribute('uv');
      const u = 1.49 * i + center;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (lamp[0] + 2 + uv.getX(k) * 252) / size, 1 - (lamp[1] + 254 - uv.getY(k) * 252) / size);
      put(soffit.translate(X(u, 0.808), 3.161, Z(u, 0.808)), atlas);
    }
    for (const d of [-1, 1]) {
      const u = center + 5.413 * d;
      panel(film, X(u, 0.81), 4.07, Z(u, 0.81), 1.32, 0.813, rot + (d * pi) / 2);
      for (const y of [3.34, 4.82]) bar(neon, u, y, 0.796, 0.041, 0.066, 1.38);
    }
    pool(X(center, 1.6), 0.027, Z(center, 1.6), 15, 12, '#ff832e');
    // Long return walls have an illuminated display gallery along the sidewalk.
    if (wide) {
      const side = center > 0 ? -1 : 1;
      // Return the ornament around the blind corner away from the foyer.
      const corner = -side * 15.76;
      bar(dark, corner, 2.507, 0.116, 3.151, 4.47, 0.079);
      face(tower, corner, 2.553, 0.163, 2.99, 4.32);
      disc(corner, 2.36, 0.136, 1.007);
      for (const j of [-1, 1]) {
        bar(brass, corner + j * 1.394, 2.46, 0.198, 0.172, 4.279, 0.123);
        bar(amber, corner + j * 1.394, 2.46, 0.267, 0.041, 4.146, 0.052);
      }
      for (let j = 0; j < 5; j++) {
        if (j === 1 || j === 2) continue;
        const u = center + side * (8.942 + j * 3.386);
        bar(stone, u, 2.56, 0.133, 3.267, 4.57, 0.065);
        if (j % 2 === 1 || j === 4) {
          lightbox(posters[j === 4 ? 2 : j === 1 ? 1 : 0], u, 1.92, 2.035, 2.994);
          bar(dark, u, 3.895, 0.164, 2.84, 0.586, 0.192);
          face(film, u, 3.901, 0.269, 2.723, 0.54);
        } else {
          face(tower, u, 2.27, 0.18, 2.495, 3.66);
          bar(amber, u, 4.395, 0.213, 2.994, 0.052, 0.086);
          bar(brass, u, 2.3, 0.201, 0.159, 4.27, 0.084);
          if (j === 0) disc(u, 2.325, 0.149, 0.784);
        }
        for (const s of [-1, 1]) bar(dark, u + s * 1.562, 2.632, 0.175, 0.109, 4.667, 0.098);
      }
      pool(X(center + side * 15, 0.65), 0.019, Z(center + side * 15, 0.65), 8, 9, '#e44b25');
    }

    // Copper projection camera. Two punched reels sit above the body and lens.
    function disc(u: number, y: number, v: number, r: number) {
      put(
        new T.CylinderGeometry(r, r, 0.233, 32)
          .rotateX(pi / 2)
          .rotateY(rot)
          .translate(X(u, v), y, Z(u, v)),
        brass,
      );
      const geo = new T.CircleGeometry(r, 36).rotateY(rot);
      const uv = geo.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (reel[0] + 1 + 254 * uv.getX(i)) / size, 1 - (reel[1] + 255 - 254 * uv.getY(i)) / size);
      put(geo.translate(X(u, v + 0.126), y, Z(u, v + 0.126)), atlas);
      put(new T.TorusGeometry(r, 0.047, 6, 32).rotateY(rot).translate(X(u, v + 0.115), y, Z(u, v + 0.115)), amber);
    }
    if (wide) {
      const side = center < 0 ? 1 : -1;
      // The vertical blade and its crown remain legible over the neighbouring roofs.
      const fin = center + side * 9.7;
      for (let j = -2; j <= 2; j++) {
        const h = 7.92 - Math.abs(j) * 0.55;
        bar(j % 2 ? brass : ivory, fin + j * 1.05, 19.2, 0.693, 1.07, h, 0.907);
      }
      bar(burgundy, fin, 18.671, 1.218, 2.28, 7.13, 0.211);
      face(vertical, fin, 18.67, 1.337, 2.109, 7.038);
      disc(fin, 23.482, 1.382, 1.641);
      for (let i = 0; i < 6; i++) {
        const p = side * (i - 2.5) * 5.795;
        bar(dark, p, 10.92, 0.542, 5.748, 6.635, 0.149);
        if (i % 2 === 1) {
          face(posters[bills[(i - 1) / 2]], p, 10.91, 0.633, 4.264, 6.38);
          for (const d of [-1, 1]) bar(amber, p + d * 2.201, 10.92, 0.68, 0.079, 6.416, 0.08);
        } else {
          face(tower, p, 10.91, 0.633, 4.097, 6.438);
          for (let k = -2; k <= 2; k++) {
            const h = 4.569 - Math.abs(k) * 1.38;
            bar(brass, p + k * 0.572, 10.998, 0.764, 0.363, h, 0.215);
            bar(amber, p + k * 0.572, 10.998, 0.908, 0.068, h - 0.12, 0.08);
          }
        }
      }
      return;
    }
    const u = 0;
    bar(dark, u, 10.92, 0.503, 14.347, 6.718, 0.124);
    for (const y of [7.613, 14.236]) bar(brass, u, y, 0.643, 14.34, 0.171, 0.174);
    for (let i = 0; i < 2; i++) disc(u - 2.42 + 2.892 * i, 12.461, 0.91, 1.377);
    bar(burgundy, u - 0.76, 10.124, 0.859, 4.886, 2.517, 0.483);
    bar(brass, u - 0.76, 10.124, 1.126, 4.52, 2.245, 0.122);
    bar(dark, u - 0.76, 10.124, 1.227, 4.296, 2.029, 0.124);
    face(film, u - 0.76, 10.17, 1.302, 4.161, 1.235);
    put(
      new T.CylinderGeometry(1.012, 0.541, 1.717, 16)
        .rotateZ(-pi / 2)
        .rotateY(rot)
        .translate(X(u + 2.475, 0.99), 10.124, Z(u + 2.475, 0.99)),
      brass,
    );
    put(
      new T.CylinderGeometry(1.021, 1.021, 0.152, 24)
        .rotateZ(-pi / 2)
        .rotateY(rot)
        .translate(X(u + 3.35, 0.99), 10.124, Z(u + 3.35, 0.99)),
      dark,
    );
    put(
      new T.CylinderGeometry(0.886, 0.886, 0.13, 24)
        .rotateZ(-pi / 2)
        .rotateY(rot)
        .translate(X(u + 3.384, 0.99), 10.124, Z(u + 3.384, 0.99)),
      pearl,
    );
    for (let j = 0; j < 3; j++) {
      bar(amber, u + 4.38 + 0.813 * j, 10.124, 0.681, 0.182, 1.31 + j * 0.924, 0.102);
      bar(neon, u - 5.13 - j * 0.627, 10.737, 0.635, 0.117, 4.44 - j * 0.991, 0.121);
    }
  }
  return (s: Solid) => {
    if (s.type !== 'cinema') return false;
    cube(stone, s.x, s.y + s.h / 2, s.z, s.w, s.h, s.d);
    if (!s.y) return true;
    for (const side of [-1, 1]) {
      const z = -19.5 + side * 3.26;
      for (let i = 0; i < 4; i++) panel(posters[(i + (side > 0 ? 1 : 0)) % 3], 71.1 + i * 3.6, 2, z, 1.83, 2.7, side > 0 ? pi : 0);
      cube(brass, 76.5, 0.53, z, 15, 0.07, 0.1);
      cube(amber, 76.5, 4.5, z - side * 0.3, 15, 0.09, 0.075);
    }
    for (const x of [69, 73, 77, 81, 84]) cube(pearl, x, 4.59, -19.5, 0.09, 0.08, 5.97);
    for (const x of [69, 84]) {
      cube(burgundy, x, 4.6, -19.5, 0.49, 0.76, 6.6);
      cube(amber, x, 4.19, -19.5, 0.54, 0.05, 6.65);
      pool(x, 0.024, -19.5, 9, 7, '#ff9640');
    }
    wall(76.5, -44, pi, 15, 0, [1, 0, 2]);
    wall(69, -26.5, -pi / 2, 35, -7, [1, 2, 0]);
    wall(84, -26.5, pi / 2, 35, 7, [2, 1, 0]);
    wall(76.5, -9, 0, 15, 0, [0, 2, 1]);
    for (const x of [69.065, 83.935]) for (const z of [-43.935, -9.065]) {
        put(new T.CylinderGeometry(0.269, 0.276, 5.13, 16).translate(x, 2.57, z), brass);
        for (const y of [0.41, 0.619, 4.522, 4.706, 4.89]) {
          put(new T.CylinderGeometry(0.32, 0.32, 0.07, 16).translate(x, y, z), y === 0.41 ? dark : amber);
        }
      }
    for (let i = 0; i < 3; i++) {
      cube(i === 1 ? burgundy : brass, 76.5, 23.113 + i * 0.394, -26.5, 15.68 - i * 0.578, 0.418, 35.71 - i * 0.58);
    }
    return true;
  };
}
