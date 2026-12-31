// Enamel panels on the fixtures. Keep each symbol legible down to a few
// dozen pixels and use the same silhouettes and colours as the meshes.
type Paint = CanvasRenderingContext2D;
const cream = '#fff5d6';
const gold = '#ffca45';
const red = '#ff4f2b';
const brown = '#813522';
const dark = '#332e42';

function oval(g: Paint, x: number, y: number, w: number, h: number, ink: string) {
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  g.fill();
}
function shape(g: Paint, ink: string, ...points: number[]) {
  g.fillStyle = ink;
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath();
  g.fill();
}
function arrow(g: Paint, x: number, y: number, turn = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  shape(g, gold, -26, -6, 1, -6, 1, -20, 28, 0, 1, 20, 1, 6, -26, 6);
  g.restore();
}
function bird(g: Paint, x: number, y: number, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  for (const side of [-1, 1]) {
    oval(g, side * 14, 32, 10, 7, gold);
    oval(g, side * 35, 4, 12, 16, dark);
  }
  oval(g, 0, 0, 37, 33, cream);
  for (const side of [-1, 1]) oval(g, side * 16, -4, 4.5, 6.5, dark);
  shape(g, '#ff8c22', -12, 3, 0, -3, 12, 3, 0, 11);
  g.restore();
}
function steam(g: Paint, x: number, y: number) {
  g.strokeStyle = cream;
  g.lineCap = 'round';
  g.lineWidth = 7;
  for (const dx of [-23, 0, 23]) {
    const u = x + dx;
    g.beginPath();
    g.moveTo(u, y);
    g.bezierCurveTo(u + 11, y - 15, u - 13, y - 13, u, y - 30);
    g.stroke();
  }
}
function pot(g: Paint, x: number, y: number, spicy: boolean) {
  const rim = spicy ? gold : '#8adcba';
  g.save();
  g.translate(x, y);
  shape(g, spicy ? '#df5c2b' : cream, -51, -6, 51, -6, 32, 29, -32, 29);
  for (const k of [-1, 1]) oval(g, k * 53, -1, 13, 7, rim);
  oval(g, 0, -6, 53, 16, rim);
  oval(g, 0, -6, 45, 10, spicy ? '#d34823' : '#ffdb79');
  if (spicy) shape(g, brown, -13, -3, -8, -26, 8, -26, 13, -3);
  for (const side of [-1, 1]) {
    oval(g, side * 27, -9, 8, 6, spicy ? gold : '#538b40');
    oval(g, side * 17, -14, 5, 4, cream);
  }
  g.restore();
}

// The kitchen faces south. The first lantern and the road to the parasol
// are to the right when viewed from the counter.
export function takeout(g: Paint, h: number) {
  g.translate(0, h / 2);
  steam(g, 98, -20);
  pot(g, 98, 17, true);
  // Sand timer between the steaming copper pot and the striped parasol.
  shape(g, cream, 192, -37, 247, -37, 245, -20, 224, 0, 245, 20, 247, 37, 192, 37, 194, 20, 215, 0, 194, -20);
  shape(g, '#e88021', 199, -24, 240, -24, 220, -3);
  shape(g, '#e88021', 199, 31, 220, 13, 240, 31);
  g.fillStyle = gold;
  for (const dy of [-43, 34]) g.fillRect(185, dy, 69, 10);
  arrow(g, 292, 0);
  g.fillRect(401, -43, 7, 90);
  oval(g, 405, -46, 8, 9, gold);
  shape(g, red, 334, -14, 405, -47, 476, -14);
  for (let i = 0; i < 5; i++) {
    const x = 334 + i * 28;
    const ink = i % 2 ? cream : red;
    shape(g, ink, x, -14, 405, -47, x + 28, -14);
    oval(g, x + 14, -14, 14, 8, ink);
  }
  bird(g, 429, 20, 0.64);
  g.fillStyle = gold;
  g.fillRect(355, 39, 103, 8);
}

// One grounded bird is required. Its partner can be a friend or a dropped
// item. Mirror the demonstration to match whichever side is occupied.
export type Weight = 'bird' | 'milk' | 'soup' | 'other' | null;
export function weighing(g: Paint, h: number, weights: Weight[], example: Weight, done: boolean) {
  g.translate(0, h / 2);
  for (const k of [-1, 1]) {
    const x = 256 + k * 166;
    const slot = k < 0 ? 0 : 1;
    const other = weights[1 - slot];
    const on = !!weights[slot] || done;
    const suggested = other === 'bird' || (slot === 1 && !other) ? example : 'bird';
    const icon = done ? 'bird' : weights[slot] || suggested;
    oval(g, x, 33, 57, 13, on ? gold : cream);
    oval(g, x, 30, 49, 10, k < 0 ? '#e27622' : '#26ab91');
    if (icon === 'bird') {
      bird(g, x, -6);
    } else {
      if (icon === 'soup') {
        g.save();
        g.translate(x, 4);
        g.scale(0.61, 0.71);
        pot(g, 0, 0, false);
        g.restore();
      } else if (icon === 'milk') {
        oval(g, x, 8, 29, 24, '#89c956');
        oval(g, x, -10, 21, 7, cream);
        shape(g, red, x - 13, -30, x - 7, -30, x + 4, -9, x - 2, -9);
      } else {
        oval(g, x, -21, 14, 14, cream);
        oval(g, x, -21, 7, 7, '#184d4a');
        shape(g, cream, x - 22, -14, x + 22, -14, x + 31, 26, x - 31, 26);
      }
      if (!on) {
        g.save();
        g.translate(x + 41, -13);
        g.scale(0.74, 0.74);
        arrow(g, 0, 0, Math.PI / 2);
        g.restore();
      }
    }
    g.fillStyle = on ? gold : '#639c88';
    g.fillRect(256 + k * 95 - 21, 20, 42, 11);
  }
  pot(g, 256, 15, false);
  steam(g, 256, -18);
}

export function pearlCup(g: Paint, h: number, made: boolean) {
  g.translate(256, h / 2);
  oval(g, -68, 0, 62, 62, '#392133');
  oval(g, -87, -22, 14, 12, '#c39aa9');
  if (made) {
    shape(g, cream, 18, 2, 31, -12, 59, 14, 112, -44, 126, -30, 59, 44);
  } else {
    g.translate(69, 0);
    g.scale(2, 2);
    arrow(g, 0, 0, Math.PI / 2);
  }
}

export function toastTogether(g: Paint, h: number) {
  g.translate(256, h / 2);
  for (const k of [-1, 1]) {
    bird(g, k * 141, 2, 1.16);
    g.save();
    g.translate(k * 39, 6);
    g.rotate(k * 0.39);
    shape(g, k < 0 ? '#d98c43' : gold, -26, -26, 26, -26, 19, 33, -19, 33);
    g.fillStyle = cream;
    g.fillRect(-29, -30, 58, 9);
    g.fillRect(k * 9 - 4, -49, 8, 20);
    g.fillRect(-23, -6, 46, 14);
    g.restore();
    oval(g, k * 12, -49, 4, 6, gold);
  }
  oval(g, 0, -54, 4, 8, gold);
}

export function freight(g: Paint, h: number, arriving: boolean) {
  g.translate(0, h / 2);
  const x = arriving ? 366 : 145;
  oval(g, x, 0, 84, 56, '#ff96ac');
  for (const k of [-1, 1]) oval(g, x + k * 30, 0, 15, 31, '#602237');
  arrow(g, 256, 0);
  const b = 512 - x;
  g.fillStyle = gold;
  g.fillRect(b - 7, 9, 14, 28);
  g.fillRect(b - 22, 31, 44, 26);
  oval(g, b, -19, 48, 42, '#ff613e');
  g.fillStyle = cream;
  g.fillRect(b - 47, -25, 94, 15);
}
