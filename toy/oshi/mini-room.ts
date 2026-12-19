import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { basic, box, paint, sign, std, texture } from './materials';
import { caps, keys, stairs, tea, origin } from './mini-plan';
import { random } from './world';

const pi = Math.PI;
export const shell = std('#e6e3e4');
export const night = std('#272440');
export const peach = std('#ffc3a5');
export const sky = basic('#92eaff');
export const yellow = basic('#fff2a3');
export const pink = basic('#ff7b96');
const aqua = std('#b4cddd');
const charcoal = std('#222637');
const ochre = std('#c29262');
const rnd = random(232942);
export function soft(
  g: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0.3,
) {
  const o = new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function tube(
  g: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  lo = r,
  n = 36,
) {
  const o = new T.Mesh(new T.CylinderGeometry(r, lo, h, n), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function disc(
  g: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  w = r,
  n = 18,
) {
  const o = new T.Mesh(new T.SphereGeometry(1, n, 12), m);
  o.position.set(x, y, z);
  o.scale.set(r, h, w);
  g.add(o);
  return o;
}
export function label(g: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number) {
  const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
function paper(g: T.Object3D, text: string, x: number, y: number, z: number, w: number, h: number, bg: string) {
  return label(g, basic('#ffffff', sign(text, '#fff2d3', bg, 768, 256)), x, y, z, w, h);
}
export function cord(g: T.Object3D, m: T.Material, coords: number[][], r: number) {
  const curve = new T.CatmullRomCurve3(coords.map(([x, y, z]) => new T.Vector3(x, y, z)));
  const o = new T.Mesh(new T.TubeGeometry(curve, 42, r, 10, false), m);
  g.add(o);
  return o;
}
function material(prefix: string, col: string, x: number, z: number) {
  const source = (what: string) => {
    const t = texture(`${prefix}_${what}_1k.jpg`, what === 'diff');
    t.repeat.set(x, z);
    return t;
  };
  return new T.MeshStandardMaterial({
    color: col,
    map: source('diff'),
    normalMap: source('nor_gl'),
    roughnessMap: source('rough'),
  });
}
function trim(g: T.Group) {
  const fabric = paint(512, 512, (c) => {
    c.fillStyle = '#efdcd4';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 64) {
      c.fillStyle = '#d8bbae52';
      c.fillRect(i, 0, 25, 512);
      c.fillStyle = '#fce8d9';
      c.fillRect(i + 26, 0, 2, 512);
    }
    for (let i = 0; i < 65000; i++) {
      c.fillStyle = i % 2 ? '#523b2b17' : '#fff8dc1c';
      c.fillRect(rnd() * 512, rnd() * 512, 1, 1.5);
    }
  });
  fabric.wrapT = T.RepeatWrapping;
  fabric.wrapS = fabric.wrapT;
  fabric.repeat.set(3, 2);
  const wall = new T.MeshStandardMaterial({ map: fabric, roughness: 0.93 });
  const teal = std('#596a83');
  const wood = material('wood_table_001', '#c17d50', 6, 6);
  box(g, wood, 0, -0.24, 0, 113, 0.47, 105);
  box(g, shell, 0, 76, 0, 114, 1, 105);
  for (const k of [-1, 1]) {
    box(g, wall, k * 56.56, 38, 0, 1.04, 76, 106);
    box(g, ochre, k * 55.78, 1.5, 0, 0.53, 3, 104);
    box(g, ochre, 0, 1.5, 51.78 * k, 112, 3, 0.48);
    box(g, wall, k * 43, 38, -52.55, 26, 76, 1);
  }
  box(g, wall, 0, 38, 52.55, 113, 76, 1);
  box(g, wall, 0, 10, -52.55, 60, 20, 1);
  box(g, wall, 0, 70, -52.55, 60, 12, 1);
  label(g, basic('#95a9df', texture('river.png')), 0, 32, -73, 176, 88);
  for (const s of [-1, 1]) {
    box(g, teal, 55.85 * s, 8.2, 0, 0.37, 16.4, 104);
    box(g, teal, 0, 8.2, 51.8 * s, 112, 16.4, 0.31);
    box(g, peach, 55.59 * s, 16.23, 0, 0.45, 0.68, 104);
    box(g, peach, 0, 16.23, s * 51.57, 112, 0.68, 0.26);
    box(g, yellow, s * 55.68, 71, 0, 0.71, 0.31, 104);
    box(g, yellow, 0, 71, s * 51.62, 112, 0.31, 0.7);
  }
  for (const y of [20, 50, 64]) box(g, shell, 0, y, -51.8, 61, 1.25, 1.3);
  for (const x of [-30, -12, 12, 30]) box(g, shell, x, 42, -51.8, 1.14, 45, 1.56);
  const cloth = std('#547294');
  for (const k of [-1, 1]) {
    for (let i = 0; i < 8; i++) tube(g, cloth, k * (26 + i * 1.29), 38, -50.66 + (i % 2) * 0.45, 0.89, 60, 0.99);
    box(g, night, k * 31, 29, -49.75, 11.5, 1.1, 1);
  }
  for (let i = 0; i < 3; i++) {
    const z = 2 + i * 15;
    const mat = [sky, yellow, pink][i];
    box(g, ochre, -55.52, 29, z, 0.79, 18, 13);
    box(g, shell, -55.09, 29, z, 0.12, 17.4, 12.5);
    box(g, night, -55, 29, z, 0.09, 16.7, 11.9);
    disc(g, mat, -54.87, 31, z, 0.08, 4.25, 4.25);
  }
  tube(g, night, -11, 66, 13, 0.21, 20);
  tube(g, peach, -11, 54, 13, 3.1, 5.75, 7);
  tube(g, yellow, -11, 51.01, 13, 6.96, 0.23);
  // Coloured bulbs and a heavy black cable around the room.
  const path: number[][] = [];
  for (let i = 0; i <= 24; i++) {
    const x = -52 + (104 * i) / 24;
    const y = 53 + 6 * Math.cos((pi * i) / 4);
    path.push([x, y, -48]);
    disc(g, [pink, yellow, sky][i % 3], x, y - 0.8, -48, 0.57, 0.91);
  }
  cord(g, night, path, 0.099);
  const carpet = paint(1024, 1024, (c) => {
    const gradient = c.createRadialGradient(512, 512, 0, 512, 512, 512);
    gradient.addColorStop(0, '#d37766');
    gradient.addColorStop(0.8, '#9d454c');
    gradient.addColorStop(1, '#54303b');
    c.fillStyle = gradient;
    c.fillRect(0, 0, 1024, 1024);
    c.translate(512, 512);
    for (const r of [260, 283, 356, 434, 437, 480, 489]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.strokeStyle = '#f1cf9c';
      c.lineWidth = r === 480 ? 8 : 2;
      c.stroke();
    }
    for (let i = 0; i < 36; i++) {
      c.rotate(pi / 18);
      c.fillStyle = '#ffce9a';
      c.beginPath();
      c.moveTo(-14, 390);
      c.lineTo(0, 365);
      c.lineTo(14, 390);
      c.lineTo(0, 422);
      c.fill();
      c.fillStyle = '#873344';
      c.fillRect(-4, 389, 8, 8);
    }
    for (let i = 0; i < 150000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#ffefe12c' : '#1704092c';
      c.fillRect(rnd() * 1024 - 512, rnd() * 1024 - 512, 2.1, 1.3);
    }
  });
  const rugmat = new T.MeshStandardMaterial({ color: '#ffeee2', map: carpet, roughness: 1 });
  const rug = new T.Mesh(new T.CircleGeometry(20, 96), rugmat);
  rug.position.set(-1, 0.021, 12);
  rug.rotation.x = -pi / 2;
  g.add(rug);
  // Large wardrobe and stacks of paperbacks flank the door.
  box(g, material('wood_table_001', '#73503e', 2, 1), 42, 13, 28, 19, 26, 21);
  for (const y of [4, 13, 22]) {
    box(g, peach, 32.43, y, 28, 0.25, 7.75, 20);
    box(g, ochre, 32.24, y, 28, 0.64, 0.95, 3);
  }
  for (let i = 0; i < 3; i++) {
    const z = -39 + i * 13;
    box(g, ochre, 55.41, 33, z, 0.72, 17, 11.7);
    box(g, shell, 54.98, 33, z, 0.16, 16.28, 11.12);
    const picture = paint(384, 512, (c) => {
      const gradient = c.createLinearGradient(0, 0, 128, 512);
      gradient.addColorStop(0, ['#342665', '#165278', '#453b60'][i]);
      gradient.addColorStop(1, ['#869edc', '#65bfad', '#ffac73'][i]);
      c.fillStyle = gradient;
      c.fillRect(0, 0, 384, 512);
      c.fillStyle = '#fff4c8';
      for (let j = 0; j < 105; j++) c.fillRect(rnd() * 384, rnd() * 308, rnd() * 3 + 1, 2.4);
      c.beginPath();
      c.arc(198, 184, 92, 0, 2 * pi);
      c.fill();
      if (i !== 1) {
        c.fillStyle = ['#534883', '', '#946663'][i];
        c.beginPath();
        c.arc(i === 0 ? 237 : 159, 154, 88, 0, pi * 2);
        c.fill();
      }
      for (let j = 0; j < 4; j++) {
        c.fillStyle = ['#44496b', '#2f3b60', '#252741', '#111827'][j];
        c.beginPath();
        c.moveTo(-70, 512);
        for (let k = -1; k < 6; k++) c.lineTo(k * 96, 272 + j * 49 + rnd() * 80);
        c.lineTo(484, 512);
        c.fill();
      }
      c.fillStyle = '#fff1c5';
      c.textAlign = 'center';
      c.font = 'bold 33px Consolas';
      c.fillText(['STARRY', 'NIGHTS', 'SUI'][i], 192, 469);
    });
    label(g, basic('#fff9ef', picture), 54.819, 33, z, 10.14, 15.3).rotation.y = -pi / 2;
  }
  box(g, ochre, 3, 25, 51.82, 27, 50, 0.4);
  box(g, peach, 3, 24, 51.56, 24, 47, 0.3);
  tube(g, night, 13, 23, 50.84, 1.13, 2.4).rotation.x = pi / 2;
  for (const [x, z, w, d, h] of [
    [-39, 37, 12, 11, 15],
    [19, 40, 10, 14, 7],
    [-27.5, 30, 5, 8, 4.5],
  ]) {
    for (let i = 0; i < 4; i++) {
      const y = (h * (i + 0.5)) / 4;
      soft(g, shell, x, y, z, w - 0.3, h * 0.22, d - 0.3);
      const col = [peach, aqua, night, ochre][i];
      box(g, col, x, y + h * 0.117, z, w, 0.21, d);
      box(g, col, x, y, z - d / 2, 0.999 * w, h * 0.25, 0.19);
    }
  }
}
function ramp(g: T.Group, i: number) {
  const s = stairs[i];
  const cable = i >= 2;
  const centerX = s.x + 6 * s.dx;
  const centerZ = s.z + 6 * s.dz;
  const deck = new T.Group();
  deck.position.set(centerX, s.y + 2.25, centerZ);
  deck.rotation.order = 'YXZ';
  deck.rotation.y = Math.atan2(s.dx, s.dz);
  deck.rotation.x = -Math.atan2(4.5, 12);
  g.add(deck);
  const len = Math.hypot(12, 4.5);
  if (!cable) {
    box(deck, peach, 0, -0.446, 0, s.width, 0.84, len);
    box(deck, shell, 0, -0.404, 0, s.width + 0.03, 0.59, len - 0.34);
    box(deck, i ? pine : night, 0, -0.054, 0, s.width, 0.112, len);
    paper(deck, i ? '02\u3000床铺' : '01\u3000书脊', 0, 0.028, 1.96, s.width * 0.7, 1.42, '#96562c').rotation.x =
      -pi / 2;
  } else {
    for (let k = -2; k <= 2; k++) {
      const m = k === 2 || k === -2 ? peach : charcoal;
      tube(deck, m, k * 0.766, -0.35, 0, 0.401, len, 0.401, 12).rotation.x = pi / 2;
    }
    for (const k of [-1, 1]) {
      box(deck, sky, k * 1.58, 0.059, 0, 0.125, 0.079, len);
      for (let j = -2; j <= 2; j++) box(deck, shell, k * 1.58, 0.104, j * 2.5, 0.243, 0.073, 0.31);
    }
  }
  for (let k = -1; k <= 1; k++) for (const side of [-1, 1]) {
      const arrow = box(deck, yellow, side * 0.35, 0.113, k * 3 - 1.26, 0.87, 0.051, 0.115);
      arrow.rotation.y = side * 0.58;
    }
}
const pine = std('#247975');
function bed(g: T.Group) {
  for (const x of [-50, -26]) for (const z of [-18, 12]) box(g, ochre, x, 3.25, z, 2.1, 6.5, 2.1);
  soft(g, ochre, -38, 6.86, -3, 28, 0.72, 34, 0.26);
  soft(g, shell, -38, 7.88, -3, 27.96, 1.35, 34, 0.58);
  const cloth = new T.MeshStandardMaterial({
    color: '#86a3c1',
    map: paint(768, 768, (c) => {
      c.fillStyle = '#ffffed';
      c.fillRect(0, 0, 768, 768);
      for (let i = 0; i < 768; i += 64) {
        c.fillStyle = '#788aa56e';
        c.fillRect(i, 0, 29, 768);
        c.fillRect(0, i, 768, 29);
      }
      for (let i = 0; i < 768; i += 64) {
        c.fillStyle = '#7d48517c';
        c.fillRect(i, 0, 3, 768);
        c.fillRect(0, i, 768, 3);
      }
    }),
  });
  soft(g, cloth, -38, 8.74, -3, 28, 0.52, 34, 0.22);
  soft(g, peach, -38.7, 10.09, -14.2, 18.7, 2.31, 7.1, 1.12);
  for (let i = 0; i < 4; i++) ramp(g, i);
  box(g, aqua, -8, 6.3, -5, 7.84, 12.6, 7.89);
  soft(g, night, -8, 12.88, -5, 8, 1.24, 8);
  paper(g, '灰 柳 饼 家', -8, 7, -1.04, 6.4, 2.1, '#1c4858');
  const head = new T.Group();
  head.position.set(-33, 9.95, 4);
  head.rotation.y = -0.55;
  g.add(head);
  for (const s of [-1, 1]) {
    tube(head, night, 3.85 * s, 0.51, 0, 2.17, 1.24);
    tube(head, aqua, 3.85 * s, 1.26, 0, 2.02, 0.37);
    tube(head, peach, 3.85 * s, -0.48, 0, 2.02, 0.67);
    tube(head, pink, 3.85 * s, 1.48, 0, 1.04, 0.122);
  }
  cord(
    head,
    shell,
    [
      [-3.85, 0.52, 0],
      [-5, 1.21, 3],
      [-3.86, 1.1, 6.73],
      [0, 0.52, 7.2],
      [3.86, 1.1, 6.73],
      [5, 1.2, 3],
      [3.85, 0.52, 0],
    ],
    0.48,
  );
  cord(
    g,
    night,
    [
      [-29, 9.71, 6],
      [-26, 9.42, 3],
      [-28, 9.25, -2],
      [-24, 9, -5],
    ],
    0.27,
  );
  for (let i = 0; i < 22; i++) {
    const a = rnd() * pi * 2;
    const x = -11.5 + 12 * Math.sin(a);
    const z = 22.4 + Math.cos(a) * 8;
    disc(g, ochre, x, 0.15, z, 0.15 + rnd() * 0.21, 0.16, 0.26, 6);
  }
  // Visible cans give cover beside the rug.
  for (const [x, z, r, h] of [
    [17, -11, 3.15, 10.3],
    [-13, -1.5, 1.5, 5.6],
  ]) {
    tube(g, pine, x, h * 0.5, z, r, h);
    tube(g, shell, x, h, z, r, 0.17);
    tube(g, peach, x, h * 0.28, z, r + 0.04, h * 0.16);
  }
}

function keyboard(g: T.Group) {
  const root = new T.Group();
  root.position.y = 18;
  g.add(root);
  soft(root, night, 14.3, 0.035, -32.12, 25.89, 0.31, 8.39, 0.115);
  const lit: { mat: T.MeshBasicMaterial; cap: T.Object3D; glyph: T.Object3D }[] = [];
  for (const key of caps) {
    const { letter, z } = key;
    const x = key.x - origin;
    const i = keys.indexOf(letter);
    const special = i !== -1;
    const mat = special ? basic('#ffb47a') : null;
    const cap = soft(root, mat || shell, x, 0.226, z, 1.81, 0.195, 1.83, 0.088);
    cap.receiveShadow = true;
    const t = paint(96, 96, (c) => {
      c.clearRect(0, 0, 96, 96);
      c.fillStyle = '#202d52';
      c.font = 'bold 65px Consolas';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(letter, 48, 52);
    });
    const text = basic('#ffffff', t);
    text.transparent = true;
    text.alphaTest = 0.23;
    const glyph = label(root, text, x, 0.33, z, 1.51, 1.51);
    glyph.rotation.x = -pi * 0.5;
    if (mat) lit[i] = { mat, cap, glyph };
  }
  return lit;
}
function fan(g: T.Group) {
  soft(g, night, -12, 26.5, -34, 5.8, 17, 15.8, 0.49);
  box(g, aqua, -11.99, 26.5, -34, 5.94, 16.47, 15);
  const prop = new T.Group();
  prop.position.set(-8.97, 24.47, -32.4);
  g.add(prop);
  const ring = new T.Mesh(new T.TorusGeometry(5.12, 0.15, 8, 48), sky);
  ring.rotation.y = pi / 2;
  prop.add(ring);
  for (let i = 0; i < 7; i++) {
    const blade = new T.Group();
    blade.rotation.x = (i * 2 * pi) / 7;
    prop.add(blade);
    disc(blade, charcoal, 0.1, 2.82, 0.41, 0.39, 2.25, 1.04).rotation.x = 0.34;
  }
  tube(prop, peach, 0, 0, 0, 1.33, 1.36).rotation.z = pi / 2;
  for (const s of [-1, 1]) box(g, sky, -12, 18.45, -34 + s * 7.93, 4.89, 0.07, 0.13);
  const stream = new T.Group();
  g.add(stream);
  for (let i = 0; i < 19; i++) {
    const m = new T.MeshBasicMaterial({
      color: '#bdeaff',
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    box(stream, m, 0, 18.22 + rnd() * 5, -38 + rnd() * 9.6, 1.2 + rnd() * 2.3, 0.023, 0.036);
  }
  return { prop, stream };
}
function display(g: T.Group) {
  const frame = soft(g, charcoal, 13.2, 36, -44.6, 44, 22, 1.37, 0.54);
  frame.castShadow = false;
  box(g, charcoal, 13.2, 21.88, -44, 3.2, 7.19, 1.51);
  soft(g, night, 13.2, 18.145, -44, 15, 0.29, 5.4, 0.14);
  const screen = paint(1536, 768, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#292357');
    bg.addColorStop(0.6, '#263867');
    bg.addColorStop(1, '#215365');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#93d8ff21';
    for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) {
        ctx.strokeStyle = '#96d1fe10';
        ctx.strokeRect(x, y, 64, 64);
      }
    ctx.font = 'bold 34px Consolas';
    ctx.fillStyle = '#a9e7ff';
    ctx.fillText('SUI  /  LIVE STUDIO                                          02:00', 74, 80);
    ctx.font = 'bold 92px Microsoft YaHei';
    ctx.fillStyle = '#fff7e6';
    ctx.fillText('等你开播', 73, 237);
    ctx.font = 'bold 36px Microsoft YaHei';
    ctx.fillStyle = '#98fff7';
    ctx.fillText('踩亮三个键 · 顺序不限', 83, 344);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = '#ffd19e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(82 + i * 163, 405, 133, 132, 24);
      ctx.stroke();
      ctx.fillStyle = '#ffe3ac';
      ctx.font = 'bold 93px Consolas';
      ctx.fillText(keys[i], 121 + i * 163, 501);
    }
    ctx.fillStyle = '#fc8c87';
    ctx.beginPath();
    ctx.arc(1102, 211, 85, 0, pi * 2);
    ctx.fill();
    ctx.fillStyle = '#25386b';
    ctx.beginPath();
    ctx.moveTo(780, 455);
    ctx.lineTo(964, 254);
    ctx.lineTo(1168, 467);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a2a55';
    ctx.beginPath();
    ctx.moveTo(920, 475);
    ctx.lineTo(1216, 284);
    ctx.lineTo(1455, 477);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cfd8fd';
    ctx.font = 'bold 29px Consolas';
    ctx.fillText('MIC  01     /     LU-1207', 80, 660);
  });
  label(g, basic('#dcffff', screen), 13.2, 36, -43.879, 42.9, 20.7);
  const bars = new T.Group();
  bars.position.set(11, 28.7, -43.79);
  g.add(bars);
  for (let i = 0; i < 36; i++) box(bars, i > 31 ? pink : i > 22 ? yellow : sky, i * 0.583, 0, 0, 0.38, 1, 0.071);
  const lamps = keys.map((letter, i) => {
    const t = paint(192, 192, (c) => {
      c.fillStyle = '#79ffdc';
      c.beginPath();
      c.roundRect(1, 1, 190, 190, 28);
      c.fill();
      c.fillStyle = '#172e48';
      c.textAlign = 'center';
      c.font = 'bold 132px Consolas';
      c.fillText(letter, 96, 139);
    });
    const m = basic('#ffffff', t);
    m.alphaTest = 0.4;
    return label(
      g,
      m,
      13.2 + ((148.5 + i * 163) / 1536 - 0.5) * 42.9,
      36 + (0.5 - 471 / 768) * 20.7,
      -43.81,
      3.94,
      3.81,
    );
  });
  return { bars, lamps };
}
function drinks(g: T.Group) {
  const cup = std('#c98d62');
  const dark = std('#5b382f');
  const x = 36.7;
  const z = -28.14;
  tube(g, cup, x, 22.6, z, 3.01, 9.19, 2.51);
  tube(g, peach, x, 24.6, z, 3.04, 2.36, 2.96);
  tube(g, shell, x, 27.23, z, 3.29, 0.51);
  tube(g, peach, x, 27.56, z, 3.04, 0.162);
  tube(g, night, x, 30.42, z, 0.321, 6).rotation.z = -0.31;
  tube(g, dark, x, 19.02, z, 2.64, 1.97, 2.55);
  for (let i = 0; i < 26; i++) {
    const f = i * 2.16;
    disc(g, dark, x + 2.58 * Math.cos(f), 19.73 + rnd() * 0.84, z + 2.58 * Math.sin(f), 0.396, 0.38);
  }
  const spill = std('#c5804b');
  spill.roughness = 0.17;
  disc(g, spill, tea.x - origin, 18.025, tea.z, 4.5, 0.044, 3.87);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * pi * 2;
    const r = 1 + rnd() * 4.5;
    disc(g, dark, 33 + Math.cos(a) * r, 18.17, -27 + Math.sin(a) * r, 0.3, 0.28);
  }
}
function desk(g: T.Group) {
  const honey = material('wood_table_001', '#e5b68f', 2, 1);
  soft(g, honey, 19, 17.2, -35, 68, 1.6, 28, 0.25);
  for (const x of [-13, 51]) for (const z of [-47, -23]) box(g, charcoal, x, 8.2, z, 1.46, 16.4, 1.64);
  box(g, sky, 19, 16.68, -20.93, 67.32, 0.091, 0.13);
  // Boom mic, isolation cage and woven grille.
  tube(g, charcoal, 45.8, 18.41, -36, 2.12, 0.82);
  tube(g, shell, 45.8, 21.33, -36, 0.37, 6.52);
  const steel = std('#74818d');
  steel.metalness = 0.64;
  soft(g, steel, 45.8, 26, -36, 2.84, 5.54, 2.84, 1.32);
  for (let i = 0; i < 12; i++) tube(g, night, 45.8, 25.23 + i * 0.22, -36, 1.48, 0.066);
  tube(g, charcoal, 45.8, 24.3, -36, 1.49, 2.72);
  tube(g, pink, 45.8, 25.03, -36, 1.52, 0.148);
  cord(
    g,
    night,
    [
      [45, 22.6, -36],
      [42, 18.13, -41],
      [30, 18.17, -43],
      [19, 18.1, -42],
    ],
    0.115,
  );
  const chair = std('#71364c');
  tube(g, night, 36, 7.85, -6.5, 0.98, 15.7);
  soft(g, chair, 36, 15.87, -6.5, 14, 2.1, 11.5, 0.95);
  soft(g, chair, 41.4, 25.6, -4.6, 14, 23, 2.35, 1.16).rotation.set(0.097, 1.15, 0);
  soft(g, peach, 42.7, 32.6, -3.74, 12, 5.1, 1.88, 0.86).rotation.y = 1.15;
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5;
    box(g, night, 36 + Math.sin(a) * 4, 1.25, -6.5 + Math.cos(a) * 4, 0.62, 1.04, 8).rotation.y = a;
    disc(g, charcoal, 36 + Math.sin(a) * 7.7, 0.707, -6.5 + Math.cos(a) * 7.7, 0.68, 0.76);
  }
  drinks(g);
  return { ...fan(g), ...display(g), lit: keyboard(g) };
}
export function bedroom(g: T.Group) {
  trim(g);
  bed(g);
  const devices = desk(g);
  g.traverse((o) => {
    if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) {
      o.receiveShadow = true;
      o.castShadow = o.geometry.type !== 'PlaneGeometry' && Math.max(o.scale.x, o.scale.z) < 60;
    }
  });
  return devices;
}
