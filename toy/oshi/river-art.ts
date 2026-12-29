import * as T from 'three';
import { basic, paint } from './materials';

// Both the moving boat and the stationary terrace read the same enamel
// prints. Create the material only when the river is first built.
let prints: T.MeshBasicMaterial | undefined;
export function riversidePrints() {
  if (prints) return prints;
  const pi = Math.PI;
  const fixtures = paint(768, 768, (c, w) => {
    // A bronze relief of the three arch ribs, set into dark stone under
    // the passenger's feet. Lower strip contains two inlaid direction plates.
    c.fillStyle = '#1d424a';
    c.fillRect(0, 0, w, w);
    c.save();
    c.translate(256, 256);
    for (const radius of [246, 238, 213]) {
      c.strokeStyle = '#d4ad6a';
      c.lineWidth = radius === 238 ? 6 : 2;
      c.beginPath();
      c.arc(0, 0, radius, 0, 2 * pi);
      c.stroke();
    }
    for (let i = 0; i < 72; i++) {
      c.rotate(pi / 36);
      c.fillStyle = i % 3 ? '#649489' : '#e2b961';
      c.fillRect(-1.5, -232, 3, i % 3 ? 5 : 14);
    }
    c.beginPath();
    c.arc(0, 0, 211, 0, 2 * pi);
    c.clip();
    c.fillStyle = '#cfa670';
    c.beginPath();
    c.arc(15, -85, 41, 0, pi * 2);
    c.fill();
    for (const row of [0, 1]) {
      c.beginPath();
      c.moveTo(-240, 39);
      for (let i = 0; i <= 460; i++) {
        const x = i - 230;
        const top = 62 * Math.abs(Math.sin(i * 0.026 + row)) ** 2 + 41 * Math.abs(Math.cos(i * 0.042 + row)) ** 4;
        c.lineTo(x, 8 + row * 31 - top - 35 * Math.abs(x / 237));
      }
      c.lineTo(240, 50);
      c.fillStyle = row ? '#215055' : '#337276';
      c.fill();
    }
    c.fillStyle = '#142d38';
    c.fillRect(-230, 51, 460, 180);
    c.strokeStyle = '#fbd182';
    for (const [x, r, height] of [[-152, 65, 62], [0, 87, 85], [152, 65, 62]]) {
      c.beginPath();
      for (let i = 0; i < 13; i++) {
        const u = i / 6 - 1;
        c.lineTo(x + u * r, 46 - height * (1 - u * u));
      }
      c.lineWidth = 8;
      c.stroke();
      for (let i = -5; i <= 5; i++) {
        const u = i / 6;
        c.fillStyle = '#ffe091';
        c.fillRect(x + u * r, 46 - height * (1 - u * u), 2, height * (1 - u * u));
      }
    }
    c.fillRect(-220, 42, 440, 9);
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      for (let x = -211; x < 212; x++) c.lineTo(x, 68 + i * 15 + 5 * Math.sin(x / 24 + i * 0.7));
      c.lineWidth = i % 2 ? 3 : 5;
      c.strokeStyle = i % 3 ? '#408286' : '#b38d57';
      c.stroke();
    }
    c.restore();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    riverPoster(c);
    for (const [j, title, text] of [
      [0, '观 江 平 台', 'L I U J I A N G    ·    T E R R A C E'],
      [1, '水 上 巴 士', 'W A T E R    B U S'],
    ] as const) {
      const y = 512 + j * 128;
      c.strokeStyle = '#d3ac6f';
      c.lineWidth = 3;
      c.strokeRect(6, y + 6, 756, 116);
      c.fillStyle = '#fff0cb';
      c.font = 'bold 66px "Microsoft YaHei",sans-serif';
      c.fillText(title, 384, y + 48);
      c.fillStyle = '#69dfcd';
      c.font = 'bold 17px Arial';
      c.fillText(text, 384, y + 99);
      for (const side of [-1, 1]) {
        c.strokeStyle = '#f5c96a';
        c.lineWidth = 5;
        for (let n = 0; n < 3; n++) {
          const x = 384 + side * (230 + 24 * n);
          c.beginPath();
          if (!j) {
            c.moveTo(x - 13, y + 79);
            c.lineTo(x, y + 51);
            c.lineTo(x + 13, y + 79);
          } else {
            c.moveTo(x - side * 17, y + 42);
            c.lineTo(x, y + 62);
            c.lineTo(x - side * 17, y + 82);
          }
          c.stroke();
        }
      }
    }
  });
  prints = basic('#fff', fixtures);
  return prints;
}

export function bridgeSeal<TGeo extends T.BufferGeometry>(g: TGeo) {
  const { uv } = g.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.662 * uv.getX(i) + 0.002, 0.662 * uv.getY(i) + 0.335);
  return g;
}

export function riverPrint(width: number) {
  const g = new T.PlaneGeometry(width, width * 2);
  const { uv } = g.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.669 + uv.getX(i) * 0.328, 0.336 + uv.getY(i) * 0.661);
  return g;
}

// The right-hand strip of the stone inlay atlas fits a vertical
// screen print. Share the upload and draw batch with both enamel signs.
function riverPoster(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(512, 0);
  c.beginPath();
  c.rect(0, 0, 256, 512);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, 490);
  sky.addColorStop(0, '#102a3a');
  sky.addColorStop(0.27, '#206168');
  sky.addColorStop(0.54, '#ee9a53');
  sky.addColorStop(0.61, '#247c7b');
  sky.addColorStop(1, '#102733');
  c.fillStyle = sky;
  c.fillRect(0, 0, 256, 512);
  c.font = 'bold 43px "Microsoft YaHei",sans-serif';
  c.fillStyle = '#ffe5ab';
  c.fillText('柳江夜色', 128, 64, 203);
  c.font = 'bold 11px Arial';
  c.fillText('L I U J I A N G    ·    N I G H T S', 128, 101);
  c.beginPath();
  c.arc(139, 214, 62, 0, 2 * Math.PI);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#ffc37b';
    c.fillRect(0, 157 + i * 17, 129 - 16 * i, i === 2 ? 5 : 2);
  }
  for (const [j, color] of ['#6f8480', '#266569', '#113748'].entries()) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 295 + 6 * j);
    for (let i = 0; i < 257; i++) {
      const k = (i - 139) / 141;
      const rise = Math.sin(i / 39 + j * 1.8) ** 4 * 89 + Math.sin(i / 15 + j) ** 2 * 12;
      c.lineTo(i, 290 + 6 * j - (rise + 43) * (0.36 + 0.82 * Math.abs(k)));
    }
    c.lineTo(256, 295 + 6 * j);
    c.fill();
  }
  for (let j = 0; j < 25; j++) {
    c.fillStyle = j % 3 ? '#75b2a1' : '#ecc675';
    const extent = 23 + 18 * Math.sin(j * 1.74);
    c.fillRect(139 - extent + 14 * Math.cos(j), 313 + j * 7, extent * 2, 3.5);
  }
  c.fillStyle = '#143746';
  c.beginPath();
  c.moveTo(71, 380);
  c.lineTo(98, 409);
  c.lineTo(219, 409);
  c.lineTo(237, 371);
  c.closePath();
  c.fill();
  c.fillStyle = '#eeac48';
  c.fillRect(95, 343, 121, 37);
  c.fillRect(90, 337, 131, 4);
  c.fillStyle = '#ffefbf';
  c.fillRect(99, 349, 113, 17);
  c.fillRect(80, 382, 147, 4);
  c.fillRect(175, 333, 29, 3);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = '#134454';
    c.fillRect(108 + 21 * i, 348, 3, 19);
  }
  for (let j = 0; j < 12; j++) {
    c.strokeStyle = ['#f1bb69', '#166a75', '#51aba2'][j % 3];
    c.lineWidth = j % 3 ? 4 : 2;
    c.beginPath();
    for (let i = 0; i < 259; i += 2) c.lineTo(i, 407 + j * 8 + 7 * Math.sin(i / 29 - j / 3));
    c.stroke();
  }
  c.lineWidth = 3;
  c.strokeStyle = '#f1c37e';
  c.strokeRect(12, 12, 232, 488);
  c.restore();
}
