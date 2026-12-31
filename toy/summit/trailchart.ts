import { baseZ, coast, zone, islandHeight, mapStacks, sites, fires, paths, boat } from './atlas';
import { type Point, dice, clamp } from './island';
import { channel } from './brook';

// Ink on paper. This function knows the island and the printer, but never
// has access to a player, a save, a task list or even a game clock.
const pitch = 4.26;
export const width = 456;
export const height = 588;
const x = (p: Point) => 228 + p.x / pitch;
const y = (p: Point) => 342 - (p.z - baseZ) / pitch;
const patches = [0xe9c282, 0xaac181, 0x88bf99, 0xd99765, 0x9c96b0, 0xf2edcf];
// Prepare the base edition once across several frames while people walk
// to the first stand. Only the red ink changes from one copy to another.
function* coastPrint() {
  const c = document.createElement('canvas');
  const step = 1.5;
  const w = width / step;
  const h = height / step;
  c.width = w;
  c.height = h;
  const surface = c.getContext('2d')!;
  const image = surface.createImageData(w, h);
  const { data } = image;
  const rand = dice(1805);
  const heights = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const u = (i * step - 228) * pitch;
      const v = (342 - j * step) * pitch + baseZ;
      const d = coast(u, v);
      const land = d > 7 ? islandHeight(u, v) : 0;
      const up = heights[k - w] || 0;
      const left = heights[k - 1] || 0;
      heights[k] = land;
      const hue =
        d < -69
          ? 0x91beb0
          : d < -34
            ? 0xa1c9b8
            : d < -14
              ? 0xb8d4bd
              : d < 0
                ? 0xede4bc
                : d < 15
                  ? 0xffedbb
                  : land <= 0.21
                    ? 0x4b9797
                    : patches[zone(u, v)];
      // A little height tint and a thin line every 24 metres.
      const contour =
        land > 15 && (Math.floor(land / 24) !== Math.floor(up / 24) || Math.floor(land / 24) !== Math.floor(left / 24));
      const relief = land > 0 ? clamp((land * 2 - up - left) * 1.45, -22, 22) - (contour ? 20 : 0) : 0;
      const grain = relief + rand() * 14 - 5;
      data[k * 4] = Math.floor(hue / 65536) + grain;
      data[k * 4 + 1] = (Math.floor(hue / 256) % 256) + grain;
      data[k * 4 + 2] = (hue % 256) + grain;
      data[k * 4 + 3] = 255;
    }
    if (j % 4 === 3) yield;
  }
  surface.putImageData(image, 0, 0);
  yield;
  return engrave(c);
}

// Draw each landmark from its silhouette. All coordinates below are in
// paper units. Every loop on the map follows a real walkable trail.
const dark = '#654d34';
const cream = '#fff0c3';
const pine = '#396651';
const scarlet = '#c43823';
const ochre = '#d0772d';
const jade = '#498379';
const lagoon = '#296678';
const gold = '#ffc348';
const sheetSize = 1024;
function engrave(shore: HTMLCanvasElement) {
  const page = document.createElement('canvas');
  page.width = sheetSize;
  page.height = sheetSize;
  const c = page.getContext('2d')!;
  c.scale(sheetSize / width, sheetSize / height);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const rand = dice(3913);
  function path(d: string, fill = '', stroke = dark, weight = 1.65) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function spot(a: number, b: number, r: number, fill: string, h = r) {
    c.beginPath();
    c.ellipse(a, b, r, h, 0, 0, 2 * Math.PI);
    c.fillStyle = fill;
    c.fill();
  }
  function ink(a: number, b: number, scale: number, draw: () => void, rot = 0) {
    c.save();
    c.translate(a, b);
    c.rotate(rot);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  const fir = () => {
    path('M-1 -15L-7 -5L-4 -6L-11 4L-3 3L-3 7H2V3L9 4L4 -5H7Z', pine, '#335743', 1);
    path('M-1 -10L-4 -5M-2 -1L-6 2', '', '#95ac68', 1.8);
  };
  const stone = (snow = true) => {
    path('M-21 9L-11 -7L-8 -4L-2 -16L2 -14L16 7L8 8L5 7L-8 8Z', snow ? '#9bb1a3' : '#b9724f');
    path('M-2 -14L1 -1L-1 4L9 6L14 6L2 -14Z', snow ? '#6d887e' : '#905637', '');
    path('M-8 -4L-2 -16L2 -14L8 -5L3 -6L0 -2L-4 -6Z', snow ? '#fffbdf' : '#f5b06b', dark, 1.1);
    path('M-10 1L-13 5M-7 2L-9 6', '', '#675537', 1.2);
  };
  const tent = () => {
    path('M-14 7L-5 -9L5 -10L13 5L4 7Z', ochre);
    path('M-14 7L-5 -9L4 7Z', gold);
    path('M-9 7L-5 -2L-1 7Z', dark);
    path('M-5 -9L-5 -16L3 -14L-5 -12', scarlet);
  };
  const wisp = () => path('M-5 0Q-10 -5 -4 -8M2 -1Q-1 -6 4 -9', '', cream, 2.4);
  const wok = (blue = false) => {
    path('M-17 0Q-25 -6 -22 2L-15 5M16 0Q25 -5 22 2L14 5', '', dark, 3);
    path('M-18 0Q-15 14 -7 14H9Q16 14 18 0Z', blue ? lagoon : '#bf4424', dark, 2);
    path('M-18 0Q-16 -9 0 -7Q17 -8 18 0Q11 6 -7 4Q-16 4 -18 0Z', blue ? '#7cc3c1' : gold);
    path('M-12 6Q-10 11 -5 10', '', cream, 2);
  };
  const chicken = () => {
    wok();
    path('M5 -8L11 -16C10 -23 16 -24 17 -20C24 -19 21 -13 16 -13L9 -4Z', cream);
    path('M-8 0C-18 -5 -9 -18 -2 -17Q3 -17 6 -13L11 -11Q10 -6 4 -3L-1 1Z', '#db7025');
    path('M-8 -7Q-6 -13 0 -12', '', gold, 2.6);
    ink(-10, -14, 0.8, wisp);
  };
  const fish = () => {
    wok(true);
    path('M-17 -6Q-14 -16 -3 -17Q6 -16 9 -11L17 -17L16 -4L10 -7Q-3 4 -17 -6Z', '#8ccccc', lagoon, 2);
    path('M-2 -16L1 -5M4 -14L6 -8', '', lagoon, 2);
    spot(-10, -9, 1.93, dark);
  };
  const spuds = () => {
    path('M0 -3L8 -22Q12 -27 17 -19L6 -2Z', '#b06d3a');
    for (const [u, v] of [[-10, -8], [-2, -4], [7, -6]]) {
      spot(u, v, 6.4, dark);
      spot(u, v, 4.8, gold);
      spot(u - 2, v - 1, 1.28, ochre);
    }
    path('M-17 -4L-13 12Q-4 16 13 13L17 -4Q2 2 -17 -4Z', '#b37946', dark, 1.8);
    path('M-14 2Q-1 5 14 3M-12 9L12 10', '', cream, 1.8);
  };
  const stock = () => {
    path('M-6 -13L-9 -21L9 -20L7 -13L12 -8L15 10Q9 15 -14 13L-12 -7Z', cream);
    path('M-11 -4Q-5 -1 11 -5L13 9Q2 13 -12 11Z', scarlet, '');
    path('M-8 -13L9 -14', '', dark, 3);
    spot(0, 4, 4.7, gold);
    spot(0, 3, 2.4, cream);
  };
  const parasol = () => {
    path('M-22 14L-12 9L13 10L22 16L-9 17Z', '#ffcb76', dark, 1);
    path('M0 11L2 -18', '', dark, 2.4);
    path('M-22 -4Q-17 -16 1 -16Q17 -15 21 -4Q17 0 13 -3Q8 1 1 -3Q-6 0 -11 -3Q-17 0 -22 -4Z', scarlet);
    path('M-11 -3Q-9 -11 -1 -15L-4 -3ZM7 -3L3 -15Q11 -11 13 -3Z', cream, cream, 1);
    spot(-9, 10, 4, '#de7427', 3);
    spot(10, 10, 3.8, lagoon, 3);
  };
  const whale = () => {
    path('M-24 1C-17 -17 3 -14 13 -3L22 -7Q26 -16 32 -13L29 -8L36 -5L27 -4Q22 2 13 4C2 16 -26 15 -24 1Z', '#7793c6', lagoon, 1.8);
    path('M-24 1L-17 4C-9 8 2 4 11 2Q4 13 -14 11Q-23 10 -24 1Z', cream, '');
    path('M-19 -5L-31 -21L-12 -9Z', gold);
    spot(-13, -2, 2.1, dark);
    path('M-4 2Q1 14 6 5L3 1', '#768ab5', lagoon);
    path('M-27 13q7 5 13 0q8 5 14 0q8 5 14 0', '', lagoon, 1.4);
  };
  c.fillStyle = '#efcf94';
  c.fillRect(0, 0, width, height);
  c.fillStyle = '#ffedbc';
  c.fillRect(3, 3, width - 6, height - 6);
  c.save();
  c.beginPath();
  c.rect(11, 12, width - 22, height - 24);
  c.clip();
  c.drawImage(shore, 0, 0, width, height);
  const washes = [[0, 0], [width, 0], [width, height], [0, height]];
  for (const [u, v] of washes) {
    const edge = c.createRadialGradient(u, v, 9, u, v, 180);
    edge.addColorStop(0, '#f6e3ac');
    edge.addColorStop(0.54, '#f6e3ac8e');
    edge.addColorStop(1, '#f6e3ac00');
    c.fillStyle = edge;
    c.fillRect(0, 0, width, height);
  }
  for (let i = 0; i < 118; i++) {
    const u = 23 + rand() * 409;
    const v = 28 + rand() * 529;
    if (coast((u - 228) * pitch, (342 - v) * pitch + baseZ) > -20) continue;
    ink(u, v, 0.47 + rand() * 0.49, () => path('M-10 0q5 4 10 0q5 4 10 0m-14 5q4 3 8 0', '', '#fff5cd', 1.81));
  }
  // Small stands of trees are painted below the footpaths, never pins.
  for (const [u, v] of [[129, 382], [99, 455], [168, 450], [269, 422], [212, 330], [177, 289], [250, 270], [265, 173], [295, 124], [80, 253], [308, 255], [356, 295]]) {
    ink(u - 5, v, 0.74, fir);
    ink(u + 4, v + 3, 0.54, fir);
  }
  // This ink never changes. A party can follow a dry stream uphill and
  // navigate back down the same bends once the water reaches the sea.
  const creek = new Path2D();
  creek.moveTo(x(channel[0]), y(channel[0]));
  for (const p of channel) creek.lineTo(x(p), y(p));
  c.lineWidth = 6.74;
  c.strokeStyle = '#f3db9e';
  c.stroke(creek);
  c.lineWidth = 4.18;
  c.strokeStyle = '#348a95';
  c.stroke(creek);
  c.lineWidth = 1.56;
  c.strokeStyle = '#9ee2d4';
  c.stroke(creek);
  const route = new Path2D();
  for (const walk of paths) {
    route.moveTo(x(walk[0]), y(walk[0]));
    for (const p of walk) route.lineTo(x(p), y(p));
  }
  c.lineWidth = 4.2;
  c.strokeStyle = '#f8e5b4';
  c.stroke(route);
  c.setLineDash([2, 4.2]);
  c.lineWidth = 1.45;
  c.strokeStyle = '#795634';
  c.stroke(route);
  path(`M${x(boat[0])} ${y(boat[0])} Q${x(boat[0])} ${y(boat[1])} ${x(boat[1])} ${y(boat[1])}`, '', lagoon, 2);
  c.setLineDash([]);

  // The red and blue strokes connect only the two kitchens. At the beach
  // they meet at the two bowls on the blanket, without giving an order.
  c.setLineDash([2, 5]);
  path('M141 271Q140 329 175 363Q148 455 223 519', '', scarlet, 2.6);
  path('M319 433Q381 419 363 354Q364 491 246 519', '', lagoon, 2.6);
  c.setLineDash([]);
  for (const [i, p] of sites.entries()) {
    const a = x(p);
    const b = y(p);
    switch (i) {
      case 0:
      case 15:
        ink(a - (i ? 0 : 7), b - 5, 0.9, () => {
          path('M-13 2L-9 -4Q0 -8 10 -2L13 2L6 10L-7 9Z', ochre);
          spot(-4, -4, 5, cream, 6);
          spot(4, -5, 5, '#efd58a', 6);
          path('M-10 2Q0 6 9 2', '', dark);
        });
        break;
      case 1:
        ink(a + 6, b - 5, 0.78, () => path('M-13 -4Q-12 -13 3 -12C17 -9 11 6 4 7L-7 12L-13 -4C-13 -12 10 -12 6 1Q0 8 -3 1Q-4 -4 1 -3', '#f2ad83'));
        break;
      case 3: ink(a, b, 1.6, fir); break;
      case 4: ink(a, b - 4, 1.07, chicken, 0.07); break;
      case 5: ink(a, b, 1.06, fir); break;
      case 6: ink(a + 3, b - 5, 1.12, stock, -0.14); break;
      case 7: ink(a, b, 1.06, fish, -0.07); break;
      case 9: ink(a, b, 1.02, spuds, -0.06); break;
      case 10: ink(a, b, 0.83, () => stone(false)); break;
      case 11: ink(a, b, 1.08, () => stone()); break;
      case 13:
        ink(a, b - 3, 0.89, () => {
          path('M-14 7L-10 -6L-4 -12L7 -9L14 8Z', '#797094');
          path('M-7 7Q0 -10 6 7Z', '#423d54');
          spot(0, 2, 2, gold);
        });
        break;
      case 14:
        ink(a, b, 0.91, () => {
          path('M-12 4Q-10 15 0 15Q12 14 12 4Z', lagoon);
          path('M0 7Q-4 -13 -14 -4Q-10 -15 -3 -10Q0 -19 3 -10Q11 -15 14 -4Q4 -13 0 7Z', '#95dcda');
          path('M-9 7Q-6 10 -2 7Q1 10 6 7', '', cream);
        });
        break;
      default:
        ink(a, b, 0.81, () => {
          for (let j = 0; j < 5; j++) spot(Math.cos(j * 1.257) * 5, Math.sin(j * 1.257) * 5, 4.65, cream);
          spot(0, 0, 4, dark);
          spot(0, 0, 3, gold);
        });
    }
  }
  ink(195, 75, 1.12, () => stone());
  ink(247, 79, 1.2, () => stone());
  fires.forEach((p, i) => ink(x(p), y(p), i === 5 ? 1.04 : 0.79, tent));
  ink(230, 41, 1.01, whale, -0.1);
  ink(237, 517, 1.1, parasol, 0.05);
  ink(228, 493, 0.75, () => {
    spot(0, 0, 5, dark);
    spot(0, 0, 3.25, cream);
  });
  // A pencilled wind rose, no live heading indicator.
  ink(395, 61, 1.02, () => {
    for (let i = 0; i < 4; i++) {
      ink(0, 0, 1, () => {
        path('M-6 0L0 -29L6 0Z', i ? cream : scarlet, pine, 1.1);
        path('M0 0V-29L6 0Z', i ? jade : '#a5301b', pine, 0.65);
        path('M8 -8L15 -15', '', pine, 1.5);
      }, (i * Math.PI) / 2);
    }
    spot(0, 0, 5.5, dark);
    spot(0, 0, 4, gold);
    path('M-4 -32V-43L4 -32V-43', '', pine, 2.2);
  });
  // A margin sketch of a pig whistle, two flowers and a lit fire.
  ink(57, 63, 1.03, () => {
    path('M-22 3Q-26 -8 -13 -13L-8 -20L-3 -13L6 -13L11 -20L15 -11Q22 -8 21 0Q18 14 2 15Q-16 16 -22 3Z', '#ef9e82');
    spot(-7, 1, 3.4, dark, 5);
    spot(7, 1, 3.4, dark, 5);
    path('M27 -10L34 -16M30 0L41 -2M25 10L32 15', '', dark, 2.3);
    for (const u of [-13, 10]) {
      path(`M${u} 47v-17l6 -5`, '', pine);
      for (let i = 0; i < 5; i++) spot(u + Math.cos(i * 1.257) * 5.2, 31 + Math.sin(i * 1.257) * 5.2, 4.4, cream);
      spot(u, 31, 4, ochre);
    }
  }, -0.09);
  c.restore();
  c.strokeStyle = '#735731ad';
  c.lineWidth = 1.32;
  c.strokeRect(11, 12, width - 22, height - 24);
  c.lineWidth = 0.55;
  c.strokeRect(8, 9, width - 16, height - 18);
  // Fibres, a cup ring and rub marks stay registered when the paper moves.
  for (let i = 0; i < 1900; i++) spot(rand() * width, rand() * height, rand() * 0.93, rand() > 0.5 ? '#71511f17' : '#ffedb535', 0.33);
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.arc(27 + rand(), 546 + rand(), 42 + rand() * 4, -2.6 + rand(), 2.6 + rand());
    c.strokeStyle = '#a6642518';
    c.lineWidth = rand() * 1.21;
    c.stroke();
  }
  for (const u of [width / 3, (2 * width) / 3]) {
    path(`M${u} 0v${height}`, '', '#76542e44', 1.4);
    path(`M${u + 1.5} 0v${height}`, '', '#ffedbeab', 1.55);
  }
  path('M0 294h456', '', '#86644258', 1.3);
  path('M0 295h456', '', '#fff3bd83', 1.37);
  return page;
}

let print: HTMLCanvasElement | undefined;
let press: ReturnType<typeof coastPrint> | undefined;
export function preparePaper(immediate = false) {
  if (print) return;
  press ??= coastPrint();
  const until = performance.now() + 1.35;
  do {
    const part = press.next();
    if (part.done) {
      print = part.value;
      press = undefined;
      return;
    }
  } while (immediate || performance.now() < until);
}

export function stampMap(sheet: HTMLCanvasElement, origin: number, size = sheetSize) {
  preparePaper(true);
  sheet.width = size;
  sheet.height = size;
  const c = sheet.getContext('2d')!;
  c.drawImage(print!, 0, 0, size, size);
  const p = mapStacks[origin] || mapStacks[0];
  c.scale(size / width, size / height);
  c.translate(x(p), y(p) - 2);
  c.strokeStyle = scarlet;
  c.lineWidth = 3.3;
  c.beginPath();
  c.ellipse(0, 0, 17, 14, -0.49, 0.12, 6.37);
  c.stroke();
  c.lineWidth = 1.48;
  c.beginPath();
  c.ellipse(1, 0, 19, 14, -0.6, -3.6, 0.8);
  c.stroke();
}
