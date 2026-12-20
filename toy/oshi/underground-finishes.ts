import * as T from 'three';
import { basic, paint } from './materials';
import { random } from './world';

const pi = Math.PI;

// Glazed jade tiles, a thin brass course and a darker skirting. Keep the
// long section above the dado quiet so that arrows and agents stand out.
export function glazed() {
  const rand = random(139);
  const map = paint(768, 768, (c, w, h) => {
    c.fillStyle = '#3f5356';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 48) for (let x = 0; x < w; x += 96) {
        const l = (y < 96 ? 36 : y < 480 ? 62 : y < 672 ? 40 : 28) + rand() * 6;
        const a = y < 96 || y >= 480 ? 188 : 173;
        const s = y < 96 || y >= 480 ? 21 : 8;
        const g = c.createLinearGradient(0, y, 0, y + 48);
        g.addColorStop(0, '#dbeee3');
        g.addColorStop(0.062, `hsl(${a} ${s}% ${l + 3}%)`);
        g.addColorStop(0.82, `hsl(${a} ${s}% ${l}%)`);
        g.addColorStop(1, `hsl(${a} ${s}% ${l - 7}%)`);
        c.fillStyle = g;
        c.fillRect(x + 1, y + 1, 94.5, 46.5);
        c.fillStyle = '#e8faff79';
        c.fillRect(x + 1, y + 2, 1, 42);
      }
    for (const t of [96, 480, 672]) {
      c.fillStyle = '#143743';
      c.fillRect(0, t - 6, w, 12);
      c.fillStyle = '#dfb575';
      c.fillRect(0, t - 2, w, 4);
    }
    for (let i = 0; i < 13400; i++) {
      c.fillStyle = i % 2 ? '#0f383e13' : '#fefffc12';
      c.fillRect(rand() * w, rand() * h, 1 + rand() * 2, rand() * 3);
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#052433c2');
    g.addColorStop(0.19, '#0f1c2d10');
    g.addColorStop(0.64, '#0f1c2d0a');
    g.addColorStop(1, '#14162299');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  map.wrapT = T.RepeatWrapping;
  map.wrapS = map.wrapT;
  return new T.MeshStandardMaterial({ map, color: '#b8cccb', roughness: 0.38, emissive: '#0e1515' });
}

// Two enamel panels on the approach to the river. The straight bridge
// and the pink flowering promenade echo the world above these exits.
export function riverPanels() {
  const rand = random(138);
  return basic(
    '#fff',
    paint(1536, 768, (c, w) => {
      for (let i = 0; i < 2; i++) {
        const pink = i === 1;
        c.save();
        c.translate(0, i * 384);
        c.beginPath();
        c.rect(0, 0, w, 384);
        c.clip();
        c.fillStyle = pink ? '#593d51' : '#1c5761';
        c.fillRect(0, 0, w, 384);
        const gold = '#efc580';
        const disk = (x: number, y: number, r: number, col: string) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(x, y, r, 0, pi * 2);
          c.fill();
        };
        disk(pink ? 517 : 1068, 160, 109, pink ? '#e1ae93' : gold);
        for (let row = 0; row < 3; row++) {
          c.beginPath();
          c.moveTo(0, 286);
          for (let x = -82; x < w + 128; x += 109) {
            const y = 85 + row * 56 + rand() * 117;
            c.bezierCurveTo(x + 18, 234, x + 51, y - 42, x + 72, y);
            c.lineTo(x + 109, 235);
          }
          c.lineTo(w, 286);
          c.fillStyle = (pink ? ['#b76d76', '#7b4f65', '#432e46'] : ['#649899', '#327a7c', '#163e51'])[row];
          c.fill();
        }
        c.fillStyle = pink ? '#351f33' : '#14394b';
        c.fillRect(0, 256, w, 130);
        for (let j = 0; j < 235; j++) {
          c.fillStyle = j % 5 === 1 ? gold : pink ? '#955f70' : '#4c8a8e';
          c.fillRect(rand() * w, 262 + rand() * 108, 4 + rand() * 77, 1 + rand() * 2);
        }
        c.fillStyle = pink ? '#251b2a' : '#142c40';
        c.fillRect(0, 181, w, 25);
        for (let x = 24; x < w; x += 167) {
          c.fillRect(x - 9, 201, 18, 92);
          c.fillRect(x - 27, 200, 54, 15);
          c.fillRect(x - 14, 282, 28, 17);
        }
        c.fillStyle = gold;
        c.fillRect(0, 179, w, 6);
        c.fillRect(0, 204, w, 2);
        for (let x = 5; x < w; x += 16) c.fillRect(x, 173, 1, 8);
        c.fillRect(0, 173, w, 1);
        for (let x = 127; x < w; x += 167) {
          c.fillRect(x, 127, 2, 52);
          disk(x + 1, 124, 5, '#ffe39e');
          disk(x + 1, 124, 12, '#ffe39e48');
        }
        if (pink) for (const side of [-1, 1]) {
            c.save();
            if (side < 0) {
              c.translate(w, 0);
              c.scale(-1, 1);
            }
            c.beginPath();
            c.moveTo(-5, 306);
            c.quadraticCurveTo(104, 72, 523, 45);
            c.quadraticCurveTo(86, 113, -5, 378);
            c.fillStyle = '#34202f';
            c.fill();
            for (let j = 0; j < 78; j++) {
              const x = rand() * 591;
              const y = 173 + rand() * 185 - 10 * Math.sqrt(x);
              c.save();
              c.translate(x, y);
              c.rotate(rand() * pi);
              const col = ['#f2b0a6', '#ce6677', '#d9889e', '#a1405b'][j % 4];
              const r = 5 + rand() * 24;
              for (let p = 0; p < 5; p++) {
                c.rotate(pi * 0.4);
                c.fillStyle = col;
                c.beginPath();
                c.ellipse(0, r * 0.82, r * 0.62, r, 0, 0, pi * 2);
                c.fill();
              }
              disk(0, 0, r * 0.29, gold);
              c.restore();
            }
            c.restore();
          }
        c.fillStyle = '#172b372b';
        for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 1.4, 384);
        for (let y = 0; y < 384; y += 32) c.fillRect(0, y, w, 1.4);
        c.strokeStyle = gold;
        c.lineWidth = 4;
        c.strokeRect(11, 11, w - 22, 362);
        c.restore();
      }
    }),
  );
}

// Shipping marks distinguish permanent cover from the smaller supply cases.
export function freight() {
  const rand = random(827);
  const map = paint(512, 384, (c, w, h) => {
    c.fillStyle = '#62472e';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) {
      c.fillStyle = j % 2 ? '#af8050' : '#bc935e';
      c.fillRect(2, j * 64 + 2, w - 4, 61);
      c.fillStyle = '#f3c486';
      c.fillRect(2, j * 64 + 2, w - 4, 1.75);
    }
    for (let i = 0; i < 2304; i++) {
      c.fillStyle = i % 2 ? '#28130916' : '#ffe4ba12';
      c.fillRect(w * rand(), rand() * h, 4 + rand() * 57, rand() * 3);
    }
    c.strokeStyle = '#76563a';
    c.lineWidth = 36;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.strokeStyle = '#211912';
    c.lineWidth = 2;
    c.strokeRect(29, 29, w - 58, h - 58);
    for (const x of [15, w - 15]) for (let y = 16; y < h; y += 70) {
        c.fillStyle = '#392e24';
        c.beginPath();
        c.arc(x, y, 6, 0, pi * 2);
        c.fill();
        c.fillStyle = '#bda277';
        c.fillRect(x - 3, y - 4, 6, 4);
      }
    c.save();
    c.translate(186, 207);
    c.rotate(-0.03);
    c.fillStyle = '#3b271cbb';
    c.font = '900 66px Arial';
    c.fillText('LZ', 0, 0);
    c.fillRect(3, 11, 132, 3);
    c.font = 'bold 25px Arial';
    c.fillText('B1 / 0274', 0, 43);
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.moveTo(90 + j * 24, -24);
      c.lineTo(100 + j * 24, -44);
      c.lineTo(110 + j * 24, -24);
      c.fill();
      c.fillRect(97 + j * 24, -30, 6, 29);
    }
    c.fillStyle = '#d6c9a7';
    c.fillRect(110, 65, 98, 57);
    c.fillStyle = '#49342c';
    c.fillRect(118, 71, 43, 8);
    for (let x = 118; x < 200; x += 5) c.fillRect(x, 85, 1 + 3 * rand(), 28);
    c.restore();
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map, roughness: 0.85 });
}
