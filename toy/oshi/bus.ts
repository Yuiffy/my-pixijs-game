import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { basic, paint } from './materials';
import type { mall } from './mall';
import { random } from './world';

// A pair of flower-liveried buses marks the northern end of the street.
// No real service number or purported list of local stops.
function wrap() {
  const rng = random(44990);
  const map = paint(1536, 1536, (c) => {
    const rect = (x: number, y: number, w: number, h: number, color: string | CanvasGradient, r = 0) => {
      c.fillStyle = color;
      if (!r) {
        c.fillRect(x, y, w, h);
        return;
      }
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
    const text = (s: string, x: number, y: number, n: number, color: string) => {
      c.fillStyle = color;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `bold ${n}px "Microsoft YaHei",sans-serif`;
      c.fillText(s, x, y);
    };
    const pane = (x: number, y: number, w: number, h: number) => {
      const glass = c.createLinearGradient(0, y, 0, y + h);
      glass.addColorStop(0, '#071124');
      glass.addColorStop(0.24, '#1a344c');
      glass.addColorStop(0.57, '#3b596c');
      glass.addColorStop(1, '#102037');
      rect(x, y, w, h, glass, 7);
      c.save();
      c.beginPath();
      c.roundRect(x, y, w, h, 7);
      c.clip();
      for (let i = 0; i < w; i += 47) {
        const z = y + 20 + Math.round(rng() * 33);
        rect(x + i, z, 39, h, '#121f3969');
        for (let j = z + 4; j < y + h; j += 18) if (rng() < 0.5) rect(x + i + 5, j, 26, 5, rng() < 0.5 ? '#ffce8b47' : '#aaf6ff29');
      }
      for (let i = 0; i < w; i += 84) {
        rect(x + i + 18, y + h - 63, 51, 95, '#233e51', 10);
        rect(x + i + 19, y + h - 63, 49, 7, '#487584', 3);
      }
      rect(x, y + 9, w, 4, '#d7f8ff86');
      rect(x, y + 17, w, 3, '#f1b859');
      for (let i = 28; i < w; i += 123) {
        rect(x + i, y + 20, 3, 19, '#b7b996');
        c.strokeStyle = '#eaaf47';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x + i + 1, y + 44, 7, 0, Math.PI * 2);
        c.stroke();
      }
      c.transform(1, 0, -0.55, 1, 0, 0);
      for (const t of [0.2, 0.27, 0.78]) rect(x + w * t + y * 0.55, y, 16 + rng() * 23, h, '#b0d4e822');
      c.restore();
    };
    for (let i = 0; i < 3; i++) {
      const main = ['#d34e83', '#087d79', '#216198'][i];
      const light = ['#ffbad5', '#7eddd1', '#89caed'][i];
      const line = ['紫荆花开', '江畔晚风', '星光夜游'][i];
      c.save();
      c.translate(0, i * 384);
      rect(0, 0, 1536, 384, '#eae8df');
      rect(0, 229, 1536, 155, main);
      rect(0, 225, 1536, 17, light);
      rect(0, 15, 1536, 200, '#121c2a');
      for (let j = 0; j < 8; j++) pane(12 + j * 190, 27, 179, 174);
      rect(0, 351, 1536, 25, '#232838');
      rect(0, 357, 1536, 2, light);
      for (let j = 0; j < 28; j++) rect(37 + j * 6, 267, 3, 50, '#182b447d');
      for (let j = 0; j < 62; j++) {
        const x = 365 + rng() * 722;
        const y = 248 + rng() * 108;
        if (Math.abs(x - 582) < 166) continue;
        c.save();
        c.translate(x, y);
        c.rotate(rng() * 3);
        c.fillStyle = i === 0 ? '#ffdbedbb' : '#d6f5ff6e';
        const r = 2 + rng() * 10;
        for (let k = 0; k < 5; k++) {
          c.rotate(1.25664);
          c.beginPath();
          c.ellipse(0, r, r * 0.64, r, 0, 0, 6.29);
          c.fill();
        }
        c.restore();
      }
      text(line, 578, 280, 54, '#fff6e8');
      text('L I U Z H O U    •    城 市 公 交', 578, 327, 17, '#fff6e8');
      for (const x of [770, 1302]) {
        rect(x, 17, 187, 338, '#0c1824', 7);
        for (const k of [x + 10, x + 98]) {
          pane(k, 34, 78, 285);
          rect(k + 6, 184, 66, 5, '#e2b444');
          rect(k + 9, 166, 60, 5, '#e2b444');
          rect(k + 20, 101, 39, 22, '#e7efe5', 2);
          text(x === 770 ? '下客' : '上客', k + 39, 113, 15, '#204252');
        }
        rect(x + 5, 340, 178, 6, '#fceba4');
      }
      rect(982, 30, 254, 51, '#121b20', 4);
      text(i === 0 ? '紫 荆 号' : '五 星 街', 1109, 55, 35, '#ffbe59');
      rect(0, 0, 1536, 10, main);
      c.restore();
      c.save();
      c.translate(i * 500, 1152);
      rect(0, 0, 500, 384, main);
      rect(2, 5, 496, 267, '#131e2a', 24);
      rect(25, 8, 450, 50, '#0d1017', 9);
      text(i === 0 ? '✿  紫 荆 号  ✿' : '柳 州 公 交', 250, 34, 42, '#ffbc53');
      pane(18, 65, 464, 190);
      rect(24, 72, 450, 8, '#0f2336');
      rect(69, 227, 361, 23, '#172338');
      c.strokeStyle = '#132031';
      c.lineWidth = 6;
      for (const x of [113, 329]) {
        c.beginPath();
        c.moveTo(x, 250);
        c.lineTo(x + 66, 213);
        c.moveTo(x - 54, 225);
        c.lineTo(x + 118, 208);
        c.stroke();
      }
      rect(0, 276, 500, 22, light);
      rect(0, 347, 500, 37, '#212f3b');
      for (let n = 0; n < 4; n++) rect(133, 303 + n * 9, 234, 5, '#122937');
      for (const x of [22, 390]) {
        rect(x, 290, 88, 50, '#162333', 14);
        rect(x + 9, 296, 70, 18, '#ffffdf', 7);
        rect(x + 9, 321, 70, 7, '#ffb55b', 3);
      }
      rect(200, 339, 100, 27, '#85d9a2', 3);
      text('LIUZHOU', 250, 354, 18, '#173b34');
      c.restore();
    }
  });
  return basic('#ffffff', map);
}

export function fleet(
  cube: Parameters<typeof mall>[0],
  quad: Parameters<typeof mall>[1],
  pool: Parameters<typeof mall>[2],
  put: Parameters<typeof mall>[3],
  rubber: T.Material,
  metal: T.Material,
  light: T.Material,
  red: T.Material,
  body: T.Material,
) {
  const print = wrap();
  const pi = Math.PI;
  return (x: number, z: number) => {
    const i = z < -90 ? 0 : z > 40 ? 1 : 2;
    const a = i === 0 ? -pi / 2 : pi;
    const cos = Math.round(Math.cos(a));
    const sin = Math.round(Math.sin(a));
    const X = (u: number, v: number) => x + u * cos + v * sin;
    const Z = (u: number, v: number) => z + v * cos - u * sin;
    const box = (m: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) => cube(m, X(u, v), y, Z(u, v), w, h, d, a);
    put(new RoundedBoxGeometry(10.44, 2.87, 2.92, 2, 0.15).rotateY(a).translate(x, 1.87, z), body);
    box(metal, 0, 3.35, 0, 7, 0.15, 2.4);
    box(rubber, 0, 0.53, 0, 10.26, 0.43, 2.67);
    for (const side of [-1, 1]) {
      const u = 5.228 * side;
      const v = 1.466 * side;
      quad(
        print,
        X(0, v),
        1.87,
        Z(0, v),
        10.23,
        2.72,
        a + (side === 1 ? 0 : pi),
        0.997,
        380 / 1536,
        0.0015,
        1 - (384 * i + 382) / 1536,
      );
      if (side === -1) {
        // The driver's side has continuous glazing. Reuse the blank window
        // between the front wheel and the lettering rather than another atlas.
        for (const left of [765, 1297]) {
          const glassX = 10.23 * (0.5 - (left + 99) / 1536);
          quad(
            print,
            X(glassX, -1.472),
            1.87,
            Z(glassX, -1.472),
            1.34,
            2.72,
            a + pi,
            189 / 1536,
            380 / 1536,
            190 / 1536,
            1 - (384 * i + 382) / 1536,
          );
        }
      }
      if (side === 1) {
        quad(
          print,
          X(u, 0),
          1.87,
          Z(u, 0),
          2.74,
          2.73,
          a + pi / 2,
          496 / 1536,
          380 / 1536,
          (i * 500 + 2) / 1536,
          2 / 1536,
        );
      } else {
        quad(
          print,
          X(u, 0),
          2.27,
          Z(u, 0),
          2.74,
          1.96,
          a - pi / 2,
          496 / 1536,
          278 / 1536,
          (i * 500 + 2) / 1536,
          105 / 1536,
        );
        for (let j = 0; j < 5; j++) box(rubber, -5.23, 0.7 + j * 0.085, 0, 0.025, 0.035, 1.72);
      }
      box(light, 5.24, 1.06, side * 1.01, 0.03, 0.105, 0.38);
      box(red, -5.23, 0.93, side * 1.17, 0.04, 0.55, 0.13);
      box(rubber, 5.02, 2.63, side * 1.49, 0.24, 0.08, 0.22);
      box(rubber, 5.11, 2.48, side * 1.59, 0.12, 0.32, 0.11);
      for (const w of [-3.56, 3.54]) {
        const wheel = (r: number, t: number, vv: number, m: T.Material) => put(
            new T.CylinderGeometry(r, r, t, 20)
              .rotateX(pi / 2)
              .rotateY(a)
              .translate(X(w, vv * side), 0.55, Z(w, vv * side)),
            m,
          );
        wheel(0.598, 0.043, 1.474, rubber);
        wheel(0.55, 0.37, 1.373, rubber);
        wheel(0.343, 0.026, 1.563, metal);
        wheel(0.159, 0.037, 1.585, rubber);
        for (let k = 0; k < 7; k++) {
          const b = (k * 2 * pi) / 7;
          box(rubber, w + 0.246 * Math.sin(b), 0.55 + 0.246 * Math.cos(b), 1.58 * side, 0.062, 0.068, 0.022);
        }
      }
    }
    pool(X(5.8, 0), 0.026, Z(5.8, 0), cos ? 5 : 4, cos ? 4 : 5, '#fff2ca');
    pool(x, 0.02, z, cos ? 12 : 6, cos ? 6 : 12, ['#fb86bd', '#5ce6ce', '#65afff'][i]);
  };
}
