import * as T from 'three';
import { basic, paint, soft } from './materials';
import { random, type Solid } from './world';
import type { mall } from './mall';
import { arcades, eaves, fascia } from './arcade-plan';

const pi = Math.PI;
type Material = T.Material;

function blueBrick() {
  const rnd = random(3124);
  const map = paint(1024, 512, (c, w, h) => {
    c.fillStyle = '#9c9990';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 13; i++) {
        const x = ((i + (j % 2) * 0.5) * w) / 12;
        const y = j * 32;
        const light = 31 + 14 * rnd();
        const g = c.createLinearGradient(x, y, x + 6, y + 29);
        g.addColorStop(0, `hsl(210 10% ${light - 5}%)`);
        g.addColorStop(0.5, `hsl(202 12% ${light}%)`);
        g.addColorStop(1, `hsl(203 9% ${light - 3}%)`);
        c.fillStyle = g;
        c.fillRect(x + 1, y + 1, 83, 30);
        c.fillStyle = '#d1bca349';
        c.fillRect(x + 3, y + 29, 77, 1);
      }
    for (let i = 0; i < 24016; i++) {
      c.fillStyle = i % 2 ? '#3a2d2519' : '#dfd7af17';
      c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, rnd() * 3);
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map, color: '#b7c2ce', roughness: 0.9 });
}

function paving() {
  const map = paint(384, 384, (c, w, h) => {
    const rnd = random(43141);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        c.save();
        c.translate(i * 96, j * 96);
        c.fillStyle = '#313d3a';
        c.fillRect(0, 0, 96, 96);
        c.fillStyle = (i + j) % 2 ? '#a5987c' : '#a3998b';
        c.fillRect(1, 1, 94, 94);
        c.fillStyle = '#4c6a63';
        for (const x of [0, 96]) for (const y of [0, 96]) {
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x ? 68 : 28, y);
            c.lineTo(x, y ? 68 : 28);
            c.fill();
          }
        c.strokeStyle = '#695d51';
        c.lineWidth = 1.4;
        c.strokeRect(6, 6, 84, 84);
        c.restore();
      }
    for (let i = 0; i < 8000; i++) {
      c.fillStyle = i % 2 ? '#53433431' : '#eadcb62b';
      c.fillRect(rnd() * w, rnd() * h, 2, 3);
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map, roughness: 0.44 });
}

// Recessed fanlights and louvres. The timber, decorative glass and blind
// shadows share one sheet; projecting sills and rails are built in relief.
function windows() {
  const rnd = random(2635);
  return basic(
    '#fff7e9',
    paint(1536, 1024, (c) => {
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate((i % 3) * 512, Math.floor(i / 3) * 512);
        const wood = ['#6f4030', '#19403e', '#594034', '#702e21', '#204744', '#392d27'][i];
        c.fillStyle = ['#ac9c87', '#998777', '#c1ab88'][i % 3];
        c.fillRect(0, 0, 512, 512);
        for (let side = 0; side < 2; side++) {
          const x = side * 239 + 29;
          const mid = x + 107;
          const lit = rnd() > 0.43;
          const opening = () => {
            c.beginPath();
            c.arc(mid, 144, 108, pi, 2 * pi);
            c.lineTo(x + 215, 480);
            c.lineTo(x, 480);
            c.closePath();
          };
          opening();
          c.strokeStyle = '#725844';
          c.lineWidth = 28;
          c.stroke();
          c.strokeStyle = '#dfc494';
          c.lineWidth = 22;
          c.stroke();
          c.strokeStyle = '#342620';
          c.lineWidth = 9;
          c.stroke();
          c.save();
          opening();
          c.clip();
          const g = c.createLinearGradient(0, 45, 0, 469);
          g.addColorStop(0, lit ? '#b4763d' : '#355364');
          g.addColorStop(0.35, lit ? '#ffd082' : '#102b37');
          g.addColorStop(0.79, lit ? '#bb7446' : '#172430');
          g.addColorStop(1, '#170f0d');
          c.fillStyle = g;
          c.fillRect(x - 2, 24, 224, 480);
          for (let k = 0; k < 17; k++) {
            c.fillStyle = '#1f16192b';
            c.fillRect(x + k * 13, 144, 4, 333);
          }
          c.strokeStyle = wood;
          c.lineWidth = 8;
          for (let k = 0; k < 7; k++) {
            c.beginPath();
            c.moveTo(mid, 144);
            c.lineTo(mid + 119 * Math.cos((k * pi) / 6), 144 - 119 * Math.sin((k * pi) / 6));
            c.stroke();
          }
          for (let k = 0; k <= 4; k++) {
            c.fillStyle = wood;
            c.fillRect(x + 52 * k, 146, 8, 345);
          }
          for (let k = 0; k < 6; k++) {
            c.fillStyle = wood;
            c.fillRect(x, 144 + 66 * k, 225, 9);
          }
          for (const t of [0, 1]) if (rnd() > 0.44) {
              const u = x + t * 109;
              c.fillStyle = wood;
              c.fillRect(u, 144, 109, 337);
              for (let k = 0; k < 22; k++) {
                c.fillStyle = '#140e1373';
                c.fillRect(u + 8, 155 + 14 * k, 92, 9);
                c.fillStyle = '#fff3c645';
                c.fillRect(u + 8, 155 + 14 * k, 92, 3);
              }
              c.fillStyle = '#fff1a388';
              c.fillRect(u + 6, 145, 2, 322);
            }
          c.restore();
        }
        const grime = c.createLinearGradient(0, 0, 0, 512);
        grime.addColorStop(0, '#190f0c8e');
        grime.addColorStop(0.22, '#1806070b');
        grime.addColorStop(0.8, '#1106091d');
        grime.addColorStop(1, '#150e0b91');
        c.fillStyle = grime;
        c.fillRect(0, 0, 512, 512);
        c.restore();
      }
    }),
  );
}

// Shop names track the corresponding interiors in the existing two
// texture atlases. Assign by block to avoid twins across the road.
const order = [
  [
    [8, 1, 12],
    [4, 5, 6],
    [3, 9, 10],
    [13, 11, 14],
  ],
  [
    [2, 12],
    [5, 3, 4, 10, 11, 1],
    [14, 13],
    [0, 13, 2, 7, 12, 9],
  ],
  [
    [1, 11, 7],
    [3, 6, 0],
    [14, 10, 5],
    [2, 13, 4],
  ],
];

const plaques = [
  '荣记烧卤',
  '朝阳豆浆',
  '三和洗染',
  '南风酸嘢',
  '芳华照相馆',
  '亨利钟表',
  '锦绣花屋',
  '炭火烧烤',
  '龙城电游',
  '新声电器',
  '鲜果行',
  '老街理发',
  '回春堂',
  '福记茶庄',
  '同乐球社',
  '骑 楼 里',
  '← 柳江   ·   五星广场 →',
  '← 五星广场   ·   柳江 →',
  '骑楼里',
  '骑楼里',
];
function lettering() {
  const atlas = basic(
    '#fff',
    paint(2048, 768, (c) => {
      plaques.forEach((t, i) => {
        c.save();
        c.translate((i % 4) * 512, Math.floor(i / 4) * 128);
        if (i >= 18) {
          // Pack the tall vertical signs sideways to preserve the small strokes.
          c.translate(0, 128);
          c.rotate(-pi / 2);
          c.fillStyle = i === 18 ? '#912a1a' : '#194039';
          c.fillRect(0, 0, 128, 512);
          c.strokeStyle = '#ffce80';
          c.lineWidth = 3;
          c.strokeRect(9, 11, 110, 490);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#ffefc5';
          c.font = '900 96px KaiTi,serif';
          Array.from(t).forEach((l, j) => c.fillText(l, 64, 114 + j * 149));
          c.restore();
          return;
        }
        const dark = ['#541b15', '#123b34', '#1e2830', '#6d2917'][i % 4];
        c.fillStyle = dark;
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#c9a263';
        c.lineWidth = 2;
        c.strokeRect(10, 10, 492, 108);
        c.strokeRect(16, 16, 480, 96);
        for (const x of [25, 487]) for (const y of [25, 103]) {
            c.fillStyle = '#f5da86';
            c.fillRect(x - 4, y - 4, 8, 8);
          }
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 79px KaiTi, STKaiti, serif';
        c.shadowColor = '#0d0605';
        c.shadowBlur = 6;
        c.fillStyle = '#311813';
        c.fillText(t, 257, 70, 432);
        c.fillStyle = '#ffe1a2';
        c.shadowColor = '#efa452';
        c.shadowBlur = 4;
        c.fillText(t, 255, 64, 432);
        c.restore();
      });
      for (let k = 0; k < 2; k++) {
        c.save();
        c.translate(k * 512, 640);
        c.fillStyle = k ? '#497468' : '#cbbc9a';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = k ? '#2b443c' : '#937a58';
        c.lineWidth = 6;
        c.strokeRect(13, 15, 486, 98);
        c.lineWidth = 2;
        c.strokeRect(20, 21, 472, 86);
        for (const x of [61, 256, 451]) {
          c.save();
          c.translate(x, 64);
          c.rotate(pi / 4);
          c.strokeRect(-22, -22, 44, 44);
          c.fillStyle = '#dfad66';
          c.fillRect(-12, -12, 24, 24);
          c.restore();
        }
        c.restore();
        c.save();
        c.translate(1024 + k * 512, 640);
        for (let j = 0; j < 16; j++) {
          const x = j * 32;
          c.fillStyle = j % 2 ? '#d0b589' : k ? '#973e2f' : '#316155';
          c.fillRect(x, 0, 32, 101);
          c.beginPath();
          c.arc(x + 16, 101, 16, 0, pi * 2);
          c.fill();
          c.fillStyle = '#251b1461';
          c.fillRect(x, 0, 3, 93);
          c.fillRect(x, 82, 32, 5);
          c.fillStyle = '#fff9c69c';
          c.fillRect(x, 87, 32, 3);
        }
        const shade = c.createLinearGradient(0, 0, 0, 122);
        shade.addColorStop(0, '#0a080897');
        shade.addColorStop(0.65, '#66341814');
        shade.addColorStop(1, '#180f0f54');
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = shade;
        c.fillRect(0, 0, 512, 128);
        c.restore();
      }
    }),
  );
  atlas.alphaTest = 0.42;
  return atlas;
}

export function arcade(...[, quad, pool, put, retail, lane]: [...Parameters<typeof mall>, Material, Material]) {
  const walls = blueBrick();
  const stone = paving();
  const frames = windows();
  const signs = lettering();
  const shade = new T.MeshBasicMaterial({
    map: soft,
    color: '#140e11',
    transparent: true,
    depthWrite: false,
    opacity: 0.81,
  });
  const lit = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const lamp = new T.MeshBasicMaterial({ vertexColors: true });
  const glow = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
    opacity: 0.63,
  });
  const finish = (c: string, m: Material = lit) => ({ m, c: new T.Color(c) });
  type Tint = ReturnType<typeof finish>;
  const egg = finish('#f0d8af');
  const cream = finish('#ead5b3');
  const green = finish('#44615c');
  const soot = finish('#2f2f34');
  const gold = finish('#cc9958');
  const rose = finish('#965042');
  const tan = finish('#bb865c');
  const jade = finish('#547568');
  const litGold = finish('#ffd189', lamp);
  const red = finish('#e43518', lamp);
  const fire = finish('#ff782c', glow);
  const shades = [cream, tan, jade];
  const rnd = random(65961);
  function add(t: Tint, g: T.BufferGeometry) {
    const data = new Float32Array(g.getAttribute('position').count * 3);
    const { r, g: gr, b } = t.c;
    for (let k = 0; k < data.length; k += 3) {
      data[k] = r;
      data[k + 1] = gr;
      data[k + 2] = b;
    }
    g.setAttribute('color', new T.BufferAttribute(data, 3));
    put(g, t.m);
  }
  function box(t: Tint, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) {
    add(t, new T.BoxGeometry(w, h, d).rotateY(a).translate(x, y, z));
  }
  function walkway(x: number, z: number, w: number, d: number) {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, 0.017, z);
    const pos = g.getAttribute('position');
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, pos.getX(i) / 2.04, pos.getZ(i) / 2.04);
    put(g, stone);
  }
  function front(p: ReturnType<typeof fascia>) {
    const { X, Z, angle: a } = p;
    const panel = (
      m: Material,
      u: number,
      y: number,
      d: number,
      w: number,
      h: number,
      rx = 1,
      ry = 1,
      ox = 0,
      oy = 0,
    ) => quad(m, X(u, d), y, Z(u, d), w, h, a, rx, ry, ox, oy);
    const beam = (t: Tint, u: number, y: number, d: number, w: number, h: number, depth: number) => box(t, X(u, d), y, Z(u, d), w, h, depth, a);
    function plaque(k: number, u: number, y: number, d: number, w: number, h: number) {
      beam(gold, u, y, d + 0.021, w + 0.052, h + 0.046, 0.036);
      if (k < 18) {
        panel(signs, u, y, d, w, h, 0.246, 120 / 768, (k % 4) / 4 + 0.002, (5 - Math.floor(k / 4)) / 6 + 4 / 768);
      } else {
        const g = new T.PlaneGeometry(w, h).rotateY(a).translate(X(u, d), y, Z(u, d));
        const uv = g.getAttribute('uv');
        for (let j = 0; j < 4; j++) uv.setXY(
            j,
            ((k % 4) * 512 + 4 + (1 - uv.getY(j)) * 504) / 2048,
            ((5 - Math.floor(k / 4)) * 128 + 4 + uv.getX(j) * 120) / 768,
          );
        put(g, signs);
      }
    }
    const arch = (g: T.BufferGeometry, u: number, y: number, d: number, t: Tint) => add(t, g.rotateY(a).translate(X(u, d), y, Z(u, d)));
    return { panel, beam, plaque, arch };
  }
  function lantern(x: number, z: number, a: number) {
    // Keep the tassels above head height, tucked under the walkway ceiling.
    box(soot, x, 4.076, z, 0.033, 0.28, 0.033);
    add(red, new T.SphereGeometry(0.302, 12, 8).scale(1, 1.184, 1).translate(x, 3.592, z));
    for (const y of [3.261, 3.925]) add(gold, new T.CylinderGeometry(0.148, 0.148, 0.077, 8).translate(x, y, z));
    for (let k = 0; k < 4; k++) {
      const theta = (k * pi) / 2;
      box(litGold, x + 0.264 * Math.sin(theta), 3.592, z + 0.264 * Math.cos(theta), 0.019, 0.344, 0.035, theta);
    }
    add(
      fire,
      new T.PlaneGeometry(1.87, 1.89).rotateY(a).translate(x + 0.327 * Math.sin(a), 3.592, z + 0.327 * Math.cos(a)),
    );
    pool(x, 0.032, z, 2.61, 2.61, '#fe7f35');
  }
  function columns(l: (typeof arcades)[number]) {
    const { west, east, north, south, id } = l;
    for (const { x, z } of l.posts) {
      // Clip a soft contact shadow at the street edge rather than darkening the road.
      const a = Math.max(west, x - 1.61);
      const b = Math.min(east, x + 1.61);
      const c = Math.max(north, z - 1.61);
      const d = Math.min(south, z + 1.61);
      const floor = new T.PlaneGeometry(b - a, d - c).rotateX(-pi / 2).translate((a + b) / 2, 0.028, (c + d) / 2);
      const pos = floor.getAttribute('position');
      const uv = floor.getAttribute('uv');
      for (let i = 0; i < 4; i++) uv.setXY(i, 0.5 + (pos.getX(i) - x) / 3.22, 0.5 + (pos.getZ(i) - z) / 3.22);
      put(floor, shade);
      box(shades[id], x, 2.1, z, 0.551, 4.2, 0.551);
      box(soot, x, 0.289, z, 0.69, 0.578, 0.69);
      box(gold, x, 0.126, z, 0.713, 0.047, 0.713);
      box(gold, x, 0.619, z, 0.71, 0.071, 0.71);
      box(cream, x, 0.719, z, 0.663, 0.133, 0.663);
      box(egg, x, 3.082, z, 0.68, 0.191, 0.68);
      box(gold, x, 3.197, z, 0.718, 0.051, 0.718);
      box(cream, x, 3.298, z, 0.732, 0.151, 0.732);
    }
  }
  function walk(l: (typeof arcades)[number], side: number) {
    const p = fascia(l, side);
    const { step, n, X, Z, angle, w } = p;
    const { beam, arch, plaque } = front(p);
    const r = (step - 0.56) / 2;
    const shape = new T.Shape();
    shape.moveTo(-step / 2, 1.087);
    shape.lineTo(-step / 2, 0);
    shape.absellipse(0, 0, r, 0.868, pi, 0, true, 0);
    shape.lineTo(step / 2, 0);
    shape.lineTo(step / 2, 1.087);
    shape.closePath();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * step;
      arch(
        new T.ExtrudeGeometry(shape, { depth: 0.575, bevelEnabled: false, curveSegments: 17 }),
        u,
        3.148,
        0.73,
        shades[(l.id + i) % 3],
      );
      arch(new T.RingGeometry(0.932, 1, 26, 1, 0, pi).scale(r + 0.137, 1.003, 1), u, 3.15, 0.147, egg);
      arch(new T.RingGeometry(0.975, 1, 26, 1, 0, pi).scale(r + 0.089, 0.936, 1), u, 3.15, 0.135, litGold);
      beam(gold, u, 4.048, 0.132, 0.259, 0.326, 0.129);
      beam(cream, u, 4.043, 0.087, 0.174, 0.27, 0.106);
      beam(gold, u, 4.191, 1.857, 0.105, 0.071, 2.244);
      const sharedCorner = (side === 2 && i === n - 1) || (side === 0 && i === 0);
      if (!sharedCorner) lantern(X(u, 1.685), Z(u, 1.685), angle);
      if (i === 0 || i === n - 1) {
        const emblem = l.id === 2 ? 19 : 18;
        plaque(
          side === 1 || side === 3 ? emblem : emblem + 2,
          u + ((i === 0 ? -1 : 1) * step) / 2,
          1.886,
          0.142,
          0.415,
          1.695,
        );
      }
      if (i > 0) {
        const v = u - step / 2;
        plaque(l.id === 2 ? 21 : 20, v, 1.878, 0.139, 0.386, 1.792);
        beam(soot, v, 4.043, 2.04, 0.169, 0.351, 2.51);
        beam(gold, v, 3.89, 2.04, 0.181, 0.041, 2.46);
      }
    }
    // Horizontal bands follow the two faces around each recessed corner.
    beam(cream, 0, 4.323, 0.218, w - 0.046, 0.206, 0.378);
    beam(soot, 0, 4.496, 0.142, w - 0.054, 0.109, 0.231);
    beam(litGold, 0, 4.412, 0.045, w - 0.064, 0.033, 0.054);
    for (let i = 0; i < 3; i++) beam(green, 0, 4.172, 2.613 + i * 0.396, w - 1.54, 0.103, 0.071);
    beam(green, 0, 0.036, 0.961, w - 0.051, 0.024, 0.138);
    beam(tan, 0, 0.034, 1.136, w - 0.054, 0.024, 0.042);
  }
  function shop(l: (typeof arcades)[number], side: number) {
    const p = fascia(l.core, side);
    const { w } = p;
    const { beam, panel, plaque } = front(p);
    const open = l.porches.includes(side);
    const n = order[l.id][side].length;
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * step;
      const k = order[l.id][side][i];
      const id = k < 9 ? k : k - 9;
      const tint = [green, rose, soot][(i + l.id) % 3];
      if (k < 9) panel(
          lane,
          u,
          1.465,
          -0.028,
          step - 0.109,
          2.791,
          0.323,
          0.245,
          (id % 3) / 3 + 0.005,
          (2 - Math.floor(id / 3)) / 3 + 0.008,
        );
      else panel(
          retail,
          u,
          1.465,
          -0.028,
          step - 0.109,
          2.791,
          0.324,
          0.345,
          (id % 3) / 3 + 0.005,
          id < 3 ? 0.508 : 0.008,
        );
      beam(tint, u, 3.49, -0.036, step - 0.04, 1.318, 0.057);
      beam(soot, u, 0.102, -0.05, step - 0.042, 0.201, 0.049);
      beam(litGold, u, 2.837, -0.085, step * 0.84, 0.039, 0.068);
      for (const s of [-1, 1]) {
        beam(tint, u + s * (step * 0.5 - 0.061), 2.071, -0.081, 0.107, 4.121, 0.107);
        beam(gold, u + s * (step * 0.5 - 0.074), 1.746, -0.139, 0.033, 3.44, 0.027);
      }
      plaque(k, u, 3.427, -0.128, step * 0.806, 0.898);
      // Recessed bays have deep wood hoods. On the back lanes keep the
      // reveal shallow so that shutters and trim remain inside the lot.
      if (open) {
        beam(green, u, 3.967, -0.302, step - 0.017, 0.222, 0.564);
        beam(gold, u, 3.885, -0.592, step - 0.11, 0.044, 0.056);
        panel(signs, u, 4.01, -0.628, step - 0.124, 0.344, 0.244, 0.157, 0.503 + 0.25 * ((i + l.id) % 2), 0.005);
      } else beam(soot, u, 4.113, -0.082, step - 0.05, 0.167, 0.126);
    }
  }

  function upper(l: (typeof arcades)[number], side: number) {
    const { roof, id } = l;
    const p = fascia(l, side);
    const { beam, panel, arch, plaque } = front(p);
    const { w, n, step } = p;
    const open = l.porches.includes(side);
    panel(walls, 0, (9.251 + eaves) / 2, 0.206, w - 0.414, 9.251 - eaves, w / 4.96, 2.013);
    if (!open) beam(cream, 0, 4.323, 0.192, w - 0.247, 0.177, 0.218);
    beam(soot, 0, 9.046, 0.16, w - 0.163, 0.301, 0.241);
    beam(tan, 0, 8.849, 0.158, w - 0.202, 0.076, 0.172);
    for (let j = 0; j <= n; j++) {
      const u = (j - n / 2) * step;
      beam(shades[id], u, 6.911, 0.144, 0.381, 4.741, 0.142);
      beam(egg, u, 8.688, 0.098, 0.512, 0.209, 0.147);
      if (open) beam(gold, u, 6.595, 0.064, 0.108, 3.935, 0.053);
    }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * step;
      const type = (i + id * 2 + side) % 6;
      const tint = shades[(i + id + side) % 3];
      const sill = step * 0.788;
      panel(frames, u, 6.728, 0.174, sill, 3.516, 0.328, 0.492, (type % 3) / 3 + 0.0025, type < 3 ? 0.504 : 0.004);
      beam(cream, u, 4.926, 0.123, sill + 0.202, 0.212, 0.199);
      beam(gold, u, 4.772, 0.089, sill + 0.117, 0.086, 0.137);
      if (open) {
        for (const s of [-1, 1]) {
          beam(tint, u + s * sill * 0.5, 6.748, 0.145, 0.121, 3.51, 0.111);
          const radius = sill * 0.243;
          arch(
            new T.RingGeometry(0.898, 1, 21, 1, 0, pi).scale(radius, 0.948, 1),
            u + s * sill * 0.236,
            7.498,
            0.077,
            cream,
          );
        }
        if ((i + id) % 3 !== 1) {
          for (let k = -4; k <= 4; k++) beam(soot, u + (k * (sill - 0.065)) / 8, 5.359, 0.058, 0.044, 0.681, 0.046);
          beam(gold, u, 5.693, 0.059, sill, 0.071, 0.089);
          beam(soot, u, 5.183, 0.059, sill, 0.065, 0.072);
        } else {
          beam(soot, u, 8.56, 0.099, sill + 0.124, 0.284, 0.188);
          for (let k = -4; k <= 4; k++) beam(gold, u + (k * sill) / 9, 8.562, 0.012, 0.093, 0.198, 0.019);
        }
      }
      // Stepped parapets, arched gables and ceramic roundels vary by address.
      const rise = (roof - 9.156) * (0.7 + rnd() * 0.27);
      const center = i === Math.floor(n / 2);
      const edge = step - 0.091;
      beam(tint, u, 9.241 + rise * 0.285, 0.302, edge, rise * 0.62, 0.383);
      beam(cream, u, 9.241 + rise * 0.565, 0.206, edge + 0.08, 0.084, 0.296);
      if ((i + id) % 2 === 0 || center) {
        const h = rise * 0.387;
        arch(new T.CircleGeometry(1, 22, 0, pi).scale(edge * 0.366, h, 1), u, 9.196 + rise * 0.569, 0.104, tint);
        arch(
          new T.RingGeometry(0.897, 1, 22, 1, 0, pi).scale(edge * 0.374, h + 0.063, 1),
          u,
          9.201 + rise * 0.569,
          0.092,
          cream,
        );
        arch(new T.RingGeometry(0.641, 1, 14).scale(0.184, 0.184, 1), u, 9.192 + rise * 0.525, 0.085, green);
        if (center) {
          arch(new T.CircleGeometry(0.098, 8), u, 9.192 + rise * 0.525, 0.084, litGold);
          for (const s of [-1, 1]) {
            beam(gold, u + s * 0.683, 9.178 + rise * 0.523, 0.081, 0.724, 0.061, 0.054);
            beam(cream, u + s * 1.308, 9.171 + rise * 0.523, 0.092, 0.233, 0.235, 0.109);
          }
        }
      } else {
        beam(tint, u, 9.313 + rise * 0.688, 0.293, edge * 0.537, rise * 0.316, 0.312);
        beam(cream, u, 9.328 + rise * 0.809, 0.199, edge * 0.659, 0.097, 0.276);
      }
    }
    if (open) {
      const index = side === 1 ? 16 : side === 3 ? 17 : 15;
      const u = side === 1 ? (id === 0 ? -1 : 1) * (n - 2) * step * 0.5 : side === 3 ? -6.61 : 0;
      plaque(index, u, 4.778, 0.019, index === 15 ? 3.313 : 5.391, 0.796);
    }
  }
  function build(l: (typeof arcades)[number]) {
    const { west, north, east, south, core } = l;
    const x = (east + west) / 2;
    const z = (north + south) / 2;
    const w = east - west;
    const d = south - north;
    walkway(x, z, w - 0.016, d - 0.016);
    box(
      soot,
      (core.east + core.west) * 0.5,
      eaves / 2,
      (core.north + core.south) * 0.5,
      core.east - core.west,
      eaves,
      core.south - core.north,
    );
    box(soot, x, 6.684, z, w - 0.446, 4.908, d - 0.446);
    columns(l);
    for (let side = 0; side < 4; side++) {
      if (l.porches.includes(side)) walk(l, side);
      shop(l, side);
      upper(l, side);
    }
    // A gently inset tile roof leaves the parapets silhouetted against the skyline.
    box(soot, x, 9.258, z, w - 1.23, 0.37, d - 1.23);
    for (let i = 0; i < 2; i++) box(green, x + (i ? 1 : -1) * w * 0.206, 9.553, z, w * 0.414, 0.226, d - 3.68);
  }
  return (s: Solid) => {
    if (s.type === 'arcadeHouse') {
      const lot = arcades.find((l) => s.x > l.west && s.x < l.east && s.z > l.north && s.z < l.south);
      if (lot) build(lot);
    }
    return (
      s.type === 'arcadeHouse' || s.type === 'arcadeArch' || s.type === 'arcadePost' || s.type === 'arcadeShop'
    );
  };
}
