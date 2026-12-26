import * as T from 'three';
import { basic, paint } from './materials';
import { random } from './world';

type Brush = CanvasRenderingContext2D;
const turn = Math.PI * 2;

// Original decorative study, using concentric registers, a radiating
// centre and repeated triangles rather than a photograph of an object.
function dial(c: Brush, x: number, y: number, r: number, dark: string, bright: string) {
  c.save();
  c.translate(x, y);
  c.scale(r / 512, r / 512);
  const ring = (n: number, w: number, color: string) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, n, 0, turn);
    c.stroke();
  };
  function repeat(n: number, body: () => void) {
    c.save();
    for (let i = 0; i < n; i++) {
      body();
      c.rotate(turn / n);
    }
    c.restore();
  }
  for (const radius of [45, 180, 205, 258, 285, 381, 407, 455, 481, 504]) {
    ring(radius, 11, dark);
    ring(radius + 3, 4.5, bright);
  }
  c.fillStyle = bright;
  c.beginPath();
  c.arc(0, 0, 39, 0, turn);
  c.fill();
  repeat(14, () => {
    c.beginPath();
    c.moveTo(31, -18);
    c.lineTo(173, 0);
    c.lineTo(31, 18);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(85, 20);
    c.lineTo(154, 24);
    c.lineTo(147, 45);
    c.closePath();
    c.fill();
  });
  repeat(40, () => {
    c.lineWidth = 5;
    c.strokeStyle = bright;
    c.beginPath();
    c.moveTo(210, -16);
    c.lineTo(248, 0);
    c.lineTo(210, 16);
    c.stroke();
  });
  repeat(16, () => {
    c.lineWidth = 6;
    c.strokeStyle = bright;
    c.beginPath();
    c.arc(332, 0, 33, 0, turn);
    c.stroke();
    c.beginPath();
    c.arc(332, 0, 19, 0, turn);
    c.stroke();
    c.beginPath();
    c.arc(332, 0, 7, 0, turn);
    c.fill();
    for (const direction of [-1, 1]) {
      c.beginPath();
      c.moveTo(300, direction * 42);
      c.lineTo(332, direction * 62);
      c.lineTo(364, direction * 42);
      c.stroke();
    }
  });
  repeat(60, () => {
    c.beginPath();
    c.moveTo(413, -16);
    c.lineTo(446, 0);
    c.lineTo(413, 16);
    c.closePath();
    c.fill();
    c.beginPath();
    c.arc(469, 0, 6, 0, turn);
    c.fill();
    c.fillRect(488, -12, 7, 24);
  });
  c.restore();
}

export function patina() {
  const rng = random(1988);
  const t = paint(1024, 1024, (c) => {
    const grad = c.createLinearGradient(0, 215, 1000, 878);
    grad.addColorStop(0, '#b69352');
    grad.addColorStop(0.39, '#4f775f');
    grad.addColorStop(0.71, '#77502e');
    grad.addColorStop(1, '#457b67');
    c.fillStyle = grad;
    c.fillRect(0, 0, 1024, 1024);
    dial(c, 512, 512, 512, '#2a3329', '#e4c47c');
    for (let i = 0; i < 10400; i++) {
      c.fillStyle = ['#0c4b3b56', '#2a29312b', '#b4da9945', '#e4cf814f'][i % 4];
      c.fillRect(1024 * rng(), 1024 * rng(), 8 * rng() + 1, 7 * rng() + 1);
    }
  });
  return new T.MeshStandardMaterial({
    color: '#ffeece',
    emissive: '#413221',
    roughness: 0.58,
    metalness: 0.21,
    map: t,
  });
}

// Weave three distinct swatches from stepped diamonds. This atlas also
// contains both introductory posters on the glass panels outside.
function brocade(c: Brush, palette: string[], count: number) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 320, 576);
  c.clip();
  [c.fillStyle] = palette;
  c.fillRect(0, 0, 320, 576);
  const d = 320 / (count * 16);
  for (let i = 0; i < 16 * count; i++) for (let j = 0; j * d < 576; j++) {
      const frame = Math.min(i, 16 * count - i - 1);
      let n = Math.abs((i % 16) - 7.5) + Math.abs((j % 16) - 7.5);
      n = Math.min(16 - n, n);
      const ink = frame < 2 ? (j % 2 ? 1 : 2) : [1, 2, 2, 0, 3, 3, 0, 2, 1][Math.round(n)];
      c.fillStyle = palette[ink];
      c.fillRect(i * d, j * d, d - 0.42, d - 0.42);
    }
  for (let j = 0; j < 192; j++) {
    c.fillStyle = j % 2 ? '#240b0739' : '#fff9ea28';
    c.fillRect(0, j * 3, 320, 0.72);
  }
  c.restore();
}
export function galleryPanels() {
  return basic(
    '#fff',
    paint(1600, 832, (c) => {
      for (const [i, colors] of [
        ['#12273d', '#ffedca', '#aa3946', '#60ada7'],
        ['#6b2025', '#fcce87', '#17404f', '#c8754b'],
        ['#182538', '#e6c586', '#629579', '#af5243'],
      ].entries()) {
        c.save();
        c.translate(320 * i, 0);
        brocade(c, colors, 2 + (i % 2));
        c.restore();
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const side of [0, 1]) {
        c.save();
        c.translate(960 + side * 320, 0);
        c.fillStyle = side ? '#632626' : '#164346';
        c.fillRect(0, 0, 320, 576);
        c.strokeStyle = '#c2a06a';
        c.lineWidth = 3;
        c.strokeRect(9, 9, 302, 558);
        c.fillStyle = '#f0d594';
        c.font = '900 22px Microsoft YaHei';
        c.fillText('柳 州   /   民 族 艺 术', 160, 60);
        c.font = 'bold 57px KaiTi,Microsoft YaHei';
        c.fillText(side ? '锦绣与银' : '铜鼓之声', 160, 134);
        if (side) {
          c.save();
          c.translate(48, 202);
          c.scale(0.7, 0.489);
          brocade(c, ['#10293b', '#ffd9a1', '#b53039', '#529c8b'], 3);
          c.restore();
        } else dial(c, 160, 348, 134, '#192d32', '#d0b77c');
        c.font = 'bold 16px Arial';
        c.fillText(side ? 'CLOTH    /    SILVER' : 'BRONZE    /    RHYTHM', 160, 524);
        c.restore();
      }
      for (const [i, msg] of ['铜 鼓', '织 锦', '银 饰'].entries()) {
        c.save();
        c.translate(i * 512, 576);
        c.fillStyle = '#192628';
        c.fillRect(0, 0, 512, 256);
        c.strokeStyle = '#d2a263';
        c.lineWidth = 6;
        c.strokeRect(12, 12, 488, 232);
        c.fillStyle = '#f2d49a';
        c.font = 'bold 108px KaiTi,Microsoft YaHei';
        c.fillText(msg, 256, 112);
        c.font = 'bold 28px Arial';
        c.fillText(['BRONZE DRUM', 'BROCADE', 'SILVER'][i], 256, 201);
        c.restore();
      }
    }),
  );
}
