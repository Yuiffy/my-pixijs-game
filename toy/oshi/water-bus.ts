import { BufferGeometryUtils, RoundedBoxGeometry } from 'three/addons';
import * as T from 'three';
import { basic, paint, std } from './materials';
import { compact } from './mobile-profile';
import { segment } from './street';
import { bridgeSeal, riverPrint, riversidePrints } from './river-art';
import type { crossing } from './voyage-path';

const pi = Math.PI;
const signs = [-1, 1];
const amber = std('#efac27');
const sun = std('#ffd858');
const milk = std('#eae6d2');
const navy = std('#12354b');
const rubber = std('#151a23');
const blue = std('#197484');
const brass = std('#976134');
const duck = std('#144456');
const rose = std('#df432d');
const cushion = std('#366480');
const trim = std('#c9b489');
const seams = std('#1f435b');
const steel = std('#869898');
const ceiling = basic('#ffe9ab');
const running = basic('#68ffbf');
const signal = basic('#ff5353');
const beam = 3.095;
const deck = 0.4;

// A few local draws move with the boat. Bake the trim, seats, fittings
// and curved panels into the same vertex-colour buffers before upload.
function fittings(parent: T.Group) {
  const lit: number[] = [];
  const dark: number[] = [];
  const normals: number[] = [];
  const bright: number[] = [];
  const xyz: number[] = [];
  const glow: number[] = [];
  const flat: number[] = [];
  function add(g: T.BufferGeometry, m: T.MeshStandardMaterial | T.MeshBasicMaterial) {
    const shaded = m instanceof T.MeshStandardMaterial;
    const pos = shaded ? xyz : flat;
    const color = shaded ? dark : glow;
    const index = shaded ? lit : bright;
    const { r, g: green, b } = m.color;
    const offset = pos.length / 3;
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      pos.push(position.getX(i), position.getY(i), position.getZ(i));
      color.push(r, green, b);
      if (shaded) normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
    }
    for (let i = 0; i < (g.index?.count ?? position.count); i++) index.push(offset + (g.index ? g.index.getX(i) : i));
  }
  function panel(m: T.MeshStandardMaterial | T.MeshBasicMaterial, x: number, y: number, z: number, w: number, h: number, d: number, az = 0) {
    add(new T.BoxGeometry(w, h, d).rotateZ(az).translate(x, y, z), m);
  }
  function rod(m: T.MeshStandardMaterial, x: number, y: number, z: number, u: number, v: number, w: number, r: number) {
    add(segment(x, y, z, u, v, w, r), m);
  }
  function finish() {
    const draw = (position: number[], color: number[], index: number[], n?: number[]) => {
      if (!position.length) return;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
      if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setIndex(index);
      const material = n ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.54 }) : new T.MeshBasicMaterial({ vertexColors: true });
      parent.add(new T.Mesh(g, material));
    };
    draw(xyz, dark, lit, normals);
    draw(flat, glow, bright);
  }
  return { add, panel, rod, finish };
}

function glazing() {
  return basic('#ffffff', paint(512, 192, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#101925'); g.addColorStop(0.28, '#1e364d');
    g.addColorStop(0.6, '#48687a'); g.addColorStop(0.93, '#172d3b');
    g.addColorStop(1, '#100f18');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const u = i * 256;
      c.fillStyle = '#cda36b'; c.fillRect(u + 32, 17, 194, 3);
      c.fillStyle = '#ffe9a5'; c.fillRect(u + 52, 16, 156, 3);
      c.fillStyle = '#cabd9b39'; c.fillRect(u + 18, 28, 225, 100);
      for (let j = 0; j < 3; j++) {
        const x = u + 18 + j * 78;
        c.fillStyle = '#27314a';
        c.fillRect(x, 125, 64, 71);
        c.fillStyle = '#47607c';
        c.fillRect(x + 4, 119, 56, 35);
        c.fillStyle = '#a79585'; c.fillRect(x + 12, 119, 41, 11);
      }
      for (const side of signs) {
        for (let j = 0; j < 7; j++) {
          const x = u + 128 + side * 124;
          const r = (j + 1) * 7.34 + i * 12;
          c.strokeStyle = j % 2 ? '#67557a' : '#958098';
          c.lineWidth = 8;
          c.beginPath();
          c.moveTo(x - side * r, 0);
          c.quadraticCurveTo(x - side * (0.97 * r), 60, x - side * (0.48 * r), 108);
          c.lineTo(x - side * (0.77 * r), 192); c.stroke();
        }
        c.fillStyle = '#bdaa7e'; c.fillRect(u + 107 + side * 107, 106, 42, 5);
      }
      c.fillStyle = '#d7faff29';
      c.beginPath(); c.moveTo(u, 0); c.lineTo(u + 175, 0); c.lineTo(u + 37, h); c.lineTo(u, h); c.fill();
      c.fillStyle = '#e3ffff21';
      c.beginPath(); c.moveTo(u + 193, 0); c.lineTo(u + 220, 0); c.lineTo(u + 85, h); c.lineTo(u + 57, h); c.fill();
      c.strokeStyle = '#152532'; c.lineWidth = 9; c.strokeRect(u + 3, 4, 250, h - 8);
    }
  }));
}
function nameplate() {
  return basic('#fff', paint(704, 112, (c, w, h) => {
    c.fillStyle = '#143946'; c.fillRect(0, 0, w, h);
    c.lineWidth = 2; c.strokeStyle = '#e0bf77'; c.strokeRect(5, 5, w - 10, h - 10);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 74px "Microsoft YaHei", sans-serif';
    c.fillStyle = '#fff2cb'; c.fillText('柳 江   ·   水 上 巴 士', 392, 57, 579);
    c.fillStyle = '#ffd662';
    c.beginPath(); c.arc(61, 48, 26, 0, pi * 2); c.fill();
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(20, 63 + i * 10); c.bezierCurveTo(47, 48 + i * 10, 68, 81 + i * 10, 101, 58 + i * 10);
      c.strokeStyle = '#193b44'; c.lineWidth = 9; c.stroke();
      c.strokeStyle = '#65d9d8'; c.lineWidth = 4; c.stroke();
    }
  }));
}

export function waterBus() {
  const boat = new T.Group();
  const { panel, rod, add, finish } = fittings(boat);
  const windows = glazing();
  const name = nameplate();
  // +X points towards the bow. The deck narrows at the waterline, with
  // a flared bow and a low flat stern. Ring sections run bottom to top.
  const hull = [
    [-10.06, 2.63, 0.045], [-9.43, 2.96, 0.025], [-8.46, beam, 0],
    [5.69, beam, 0], [7.26, 2.95, 0.048], [8.69, 2.44, 0.143],
    [9.75, 1.53, 0.241], [10.59, 0.29, 0.324],
  ];
  function strake(y: number, height: number, a: number, b: number, m: T.MeshStandardMaterial) {
    const geo = new T.BoxGeometry(1, height, 1, hull.length - 1, 1, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, w, lift] = hull[Math.round((p.getX(i) + 0.5) * (hull.length - 1))];
      const width = p.getY(i) > 0 ? b : a;
      p.setXYZ(i, x * Math.min(1, (1 + width) * 0.5), y + height * 0.5 + p.getY(i) + lift, w * width * p.getZ(i) * 2);
    }
    geo.computeVertexNormals();
    add(geo, m);
  }
  strake(-1.21, 0.823, 0.71, 0.92, navy);
  strake(-0.397, 0.112, 0.92, 0.954, blue);
  strake(-0.291, 0.459, 0.949, 0.997, amber);
  strake(0.16, 0.144, 1.014, 1.015, rubber);
  strake(0.297, 0.103, 1.009, 1.009, milk);
  panel(navy, -0.814, 0.43, 0, 15.49, 0.06, 5.77);
  panel(rubber, -0.83, 2.85, 0, 16.66, 0.169, 5.79);
  panel(milk, -0.78, 2.982, 0, 16.92, 0.202, 5.967);
  panel(sun, -0.78, 3.114, 0, 16.99, 0.089, 6.009);
  panel(milk, -0.79, 3.21, 0, 16.75, 0.15, 5.714);
  panel(milk, -0.76, 3.32, 0, 16.32, 0.131, 5.016);
  panel(milk, -1.28, 3.374, 0, 13.97, 0.124, 4.116);
  // Enclosed pilothouse with a raked windscreen and white sun visor.
  panel(amber, 5.97, 1.009, 0, 2.144, 1.18, 5.343);
  panel(navy, 5.97, 2.145, 0, 1.956, 1.224, 5.209);
  panel(duck, 7.033, 2.135, 0, 0.157, 1.324, 5.217, 0.229);
  for (let i = -2; i <= 2; i++) {
    panel(milk, 7.124, 2.192, i * 1.279, 0.084, 1.334, 0.062, 0.229);
    if (i < 2) rod(rubber, 7.286, 1.645, (i + 0.367) * 1.279, 7.113, 2.351, (i + 0.659) * 1.279, 0.025);
  }
  panel(navy, -8.364, 1.617, 0, 0.37, 2.442, 5.376);
  panel(amber, -8.579, 1.014, 0, 0.183, 1.194, 5.474);
  for (let i = -2; i <= 2; i++) {
    panel(duck, -8.578, 2.151, i * 0.994, 0.12, 1.024, 0.884);
    panel(milk, -8.601, 2.161, i * 0.994 + 0.458, 0.107, 1.206, 0.055);
  }
  for (const x of [-8.531, 7.27]) for (const side of signs) {
    panel(amber, x > 0 ? 7.062 : x, 2.155, side * 2.558, 0.13, 1.34, 0.18, x > 0 ? 0.229 : 0);
    panel(ceiling, x > 0 ? 7.066 : -8.706, 1.15, side * 2.084, 0.126, 0.186, 0.503);
  }
  panel(milk, -0.37, 2.766, 0, 5, 0.14, 5.25);
  panel(ceiling, 0, 2.655, 0, 0.563, 0.041, 3.993);
  panel(steel, 0, 0.484, 0, 2.232, 0.052, 5.49);
  for (let i = -8; i <= 8; i++) panel(duck, i * 0.127, 0.511, 0, 0.006, 0.003, 5.418);
  for (const side of signs) {
    panel(amber, side * 0.819, 0.512, 0, 0.037, 0.005, 5.4);
    panel(duck, side * 1.314, 0.607, 0, 0.451, 0.249, 4.11);
    panel(ceiling, side * 1.072, 0.558, 0, 0.036, 0.015, 3.822);
  }
  for (const x of [-0.934, 0.934]) {
    for (const z of [-2.52, 1.27, 2.52]) rod(brass, x, 0.49, z, x, 2.76, z, 0.04);
    for (let i = -1; i <= 1; i++) {
      const u = x * 1.49;
      const z = i * 1.389;
      add(new RoundedBoxGeometry(0.579, 0.238, 1.358, 1, 0.044).translate(u, 0.81, z), cushion);
      add(new RoundedBoxGeometry(0.163, 0.778, 1.358, 1, 0.048).rotateZ(-x * 0.112).translate(u * 1.159, 1.264, z), duck);
      for (const n of signs) {
        const middle = z + n * 0.339;
        add(new RoundedBoxGeometry(0.188, 0.227, 0.641, 1, 0.048).rotateZ(-x * 0.112).translate(u * 1.17, 1.57, middle), milk);
        panel(trim, u * 1.097, 1.484, middle, 0.015, 0.015, 0.506);
        for (let k = -2; k <= 2; k++) {
          panel(seams, u * 1.082, 1.184, middle + k * 0.106, 0.013, 0.406, 0.012, -x * 0.112);
        }
      }
      panel(seams, u * 0.96, 0.928, z, 0.392, 0.006, 0.012);
      rod(trim, u * 0.789, 0.802, z - 0.613, u * 0.789, 0.802, z + 0.613, 0.007);
    }
  }
  // The two centre seats face a real picture window. Leave it clear for
  // the in-cabin camera and avoid sorting glass against the river shader.
  panel(amber, 0, 0.831, -2.658, 2.26, 0.806, 0.108);
  panel(milk, 0, 0.807, -2.57, 2.21, 0.78, 0.099);
  panel(navy, 0, 1.194, -2.567, 2.208, 0.084, 0.187);
  panel(brass, 0, 1.248, -2.522, 2.155, 0.042, 0.182);
  panel(amber, 0, 2.645, -2.658, 2.26, 0.183, 0.183);
  panel(navy, 0, 2.559, -2.625, 2.22, 0.067, 0.173);
  panel(ceiling, 0, 2.574, -2.513, 1.699, 0.019, 0.041);
  for (const side of signs) {
    const post = side * 1.047;
    panel(navy, post, 1.864, -2.635, 0.138, 1.413, 0.208);
    panel(milk, side * 1.119, 1.869, -2.574, 0.072, 1.46, 0.237);
    panel(brass, side * 1.034, 1.142, -2.431, 0.084, 0.161, 0.162);
    rod(brass, side * 0.902, 1.41, -2.574, side * 1.079, 1.41, -2.574, 0.039);
    // Recessed luggage racks, end walls, ceiling rails and hand grips.
    const wall = 1.962 * side;
    panel(milk, wall, 1.591, 0, 0.091, 2.273, 5.29);
    panel(duck, wall * 0.948, 1.087, 0, 0.12, 1.28, 5.157);
    panel(navy, wall * 0.939, 2.347, 0, 0.22, 0.368, 5.157);
    panel(brass, wall * 0.83, 2.137, 0, 0.653, 0.074, 5.157);
    panel(ceiling, wall * 0.876, 2.093, 0, 0.1, 0.018, 4.66);
    panel(brass, wall * 0.954, 1.806, 0, 0.134, 0.022, 5.147);
    for (const z of [-1.92, -0.685, 0.685, 1.92]) {
      panel(milk, wall * 0.844, 2.404, z, 0.642, 0.494, 0.039);
      rod(brass, 0.935 * side, 2.4, z, 0.935 * side, 2.68, z, 0.024);
      if (Math.abs(z) < 1.5) {
        rod(navy, 0.934 * side, 2.136, z, 0.934 * side, 2.405, z, 0.016);
        for (const dir of signs) rod(sun, side * 0.934, 2.14, z, side * 0.934, 1.964, z + dir * 0.084, 0.019);
        rod(sun, side * 0.934, 1.964, z - 0.096, side * 0.934, 1.964, z + 0.096, 0.02);
      }
    }
    rod(brass, side * 0.934, 2.407, -2.516, side * 0.934, 2.407, 2.52, 0.027);
    panel(steel, side * 1.5, 1.603, -2.554, 0.777, 2.24, 0.124);
    panel(steel, side * 1.5, 1.603, 2.515, 0.777, 2.24, 0.079);
  }
  // On the two bulkheads, reuse the artwork on the quay itself.
  // One extra batch, no second texture or translucent overlay.
  const print = riverPrint(0.537).rotateY(pi).translate(-1.496, 1.687, 2.447);
  const seal = bridgeSeal(new T.CircleGeometry(0.301, 32)).rotateY(pi).translate(1.485, 1.731, 2.443);
  const plaques = BufferGeometryUtils.mergeGeometries([print, seal]);
  boat.add(new T.Mesh(plaques, riversidePrints()));
  panel(brass, -1.496, 1.687, 2.465, 0.584, 1.122, 0.029);
  panel(duck, 1.485, 1.731, 2.466, 0.696, 1.128, 0.038);
  for (const h of [1.268, 2.194]) panel(trim, 1.485, h, 2.443, 0.651, 0.016, 0.018);
  for (const side of signs) {
    // Ribbed brass kick plates and a continuous edge below the luggage rack.
    for (let j = 0; j < 8; j++) {
      panel(j % 2 ? seams : brass, (1.144 + 0.095 * j) * side, 0.736, 2.459, 0.054, 0.406, 0.029);
    }
    panel(trim, side * 1.477, 1.027, 2.455, 0.72, 0.022, 0.035);
    panel(navy, side * 1.533, 0.903, -2.481, 0.831, 0.744, 0.04);
    panel(trim, side * 1.533, 1.28, -2.484, 0.834, 0.035, 0.05);
    panel(brass, side * 1.292, 2.113, 0, 0.035, 0.141, 5.139);
    panel(trim, side * 1.271, 2.06, 0, 0.02, 0.024, 5.139);
    // A rolled life vest rests in each of the three overhead bays.
    for (const z of [-1.315, 0, 1.315]) {
      panel(rose, side * 1.618, 2.264, z, 0.442, 0.121, 0.966);
      panel(amber, side * 1.623, 2.342, z, 0.424, 0.067, 0.953);
      for (const s of signs) {
        panel(navy, side * 1.577, 2.282, z + s * 0.281, 0.388, 0.212, 0.06);
        panel(milk, side * 1.385, 2.283, z + s * 0.281, 0.015, 0.081, 0.073);
      }
    }
  }
  const panes = new T.PlaneGeometry(1.38, 1.188);
  const parts: T.BufferGeometry[] = [];
  const doors: T.Group[] = [];
  for (const side of signs) {
    // The outer door pockets, rows of windows and fixed rub rail share a
    // silhouette. The inner door slides behind the jamb without crossing it.
    const sign = new T.Mesh(new T.PlaneGeometry(4.68, 0.724), name);
    sign.position.set(0, 3.546, side * 2.91);
    sign.rotation.y = side > 0 ? 0 : pi;
    boat.add(sign);
    panel(navy, 0, 3.501, side * 2.829, 4.78, 0.913, 0.142);
    panel(ceiling, 0, 3.962, side * 2.83, 4.73, 0.047, 0.187);
    for (const [x, width, count] of [[-4.801, 7.463, 5], [3.07, 4.003, 3]]) {
      panel(amber, x, 1.005, side * 2.65, width, 1.194, 0.113);
      panel(sun, x, 0.68, side * 2.716, width, 0.113, 0.073);
      panel(navy, x, 1.993, side * 2.636, width, 1.489, 0.186);
      panel(sun, x, 2.685, side * 2.723, width, 0.174, 0.169);
      panel(milk, x, 1.337, side * 2.732, width, 0.067, 0.05);
      for (let i = 0; i < count; i++) {
        const px = x + ((i + 0.5) / count - 0.5) * width;
        parts.push(panes.clone().scale((width / count - 0.09) / 1.38, 1, 1).rotateY(side > 0 ? 0 : pi).translate(px, 1.977, side * 2.735));
      }
    }
    panel(navy, 6.006, 2.042, side * 2.691, 2.059, 1.18, 0.113);
    panel(duck, 6.21, 2.092, side * 2.761, 1.466, 1.009, 0.056);
    panel(milk, 5.078, 2.006, side * 2.752, 0.102, 1.286, 0.107);
    panel(amber, 5.262, 2.003, side * 2.772, 0.136, 1.616, 0.145);
    panel(navy, -8.376, 1.546, side * 2.787, 0.255, 2.27, 0.126);
    panel(ceiling, -0.842, 2.868, side * 2.917, 16.092, 0.042, 0.059);
    panel(side > 0 ? signal : running, 6.704, 3.279, side * 2.655, 0.383, 0.132, 0.314);
    // Cab-side lifebuoy and line.
    const ringX = -7.674;
    const ringY = 1.29;
    const ringZ = side * 2.834;
    add(new T.TorusGeometry(0.47, 0.104, 6, 24).translate(ringX, ringY, ringZ), rose);
    for (let j = 0; j < 4; j++) add(new T.TorusGeometry(0.47, 0.112, 6, 4, 0.346)
      .rotateZ(0.602 + (pi * j) / 2).translate(ringX, ringY, ringZ), milk);
    for (const x of [-8.463, -5.861, -2.608, 2.608, 5.836]) {
      for (const f of signs) rod(rubber, x + f * 0.212, 0.274, side * 3.088, x + f * 0.316, 0.641, side * 2.72, 0.026);
      add(new T.TorusGeometry(0.342, 0.125, compact ? 5 : 7, compact ? 12 : 18).translate(x, 0.031, side * 3.141), rubber);
    }
    for (const f of signs) {
      const bx = 1.036 * f;
      panel(milk, bx, 1.575, side * 2.714, 0.157, 2.226, 0.157);
      panel(brass, bx, 1.492, side * 2.817, 0.064, 1.714, 0.064);
    }
    for (const i of [1, 4, 5, 6, 7]) {
      const [xa, za, lift] = hull[i];
      const [xb, zb, up] = hull[i - 1];
      const a = i === 1 ? -8.85 : xa;
      const b = i === 1 ? -9.916 : i === 4 ? 7.08 : xb;
      for (const height of [0.835, 1.244]) rod(milk, a, lift + height, za * side * 0.949, b, up + height, zb * side * 0.949, 0.043);
      rod(milk, a, lift + 0.39, za * side * 0.949, a, lift + 1.256, za * side * 0.949, 0.048);
    }
    rod(milk, -9.925, 0.402, 2.484 * side, -9.925, 1.29, 2.484 * side, 0.046);
    rod(milk, -9.925, 1.271, 0, -9.925, 1.29, 2.484 * side, 0.046);
    rod(milk, 10.585, 1.567, -side * 0.277, 10.585, 1.567, 0, 0.043);
    const leaf = new T.Group();
    const moving = fittings(leaf);
    // Both leaves have a clear aperture. The pier stays visible on
    // departure and the door slides into the solid cheek of the cabin.
    const jamb = (u: number, v: number, w: number, h: number) => {
      moving.panel(amber, side * u, v, 2.642, w, h, 0.119);
      moving.panel(milk, side * u, v, 2.574, w, h, 0.019);
    };
    jamb(0.472, 0.924, 0.944, 0.893);
    jamb(0.472, 2.56, 0.944, 0.118);
    for (const x of [0.047, 0.897]) {
      jamb(x, 1.934, 0.094, 1.14);
      moving.panel(navy, side * (x < 0.1 ? 0.096 : 0.848), 1.943, 2.64, 0.023, 1.145, 0.167);
    }
    for (const y of [1.375, 2.495]) moving.panel(navy, side * 0.472, y, 2.64, 0.775, 0.031, 0.167);
    moving.panel(brass, side * 0.472, 1.343, 2.54, 0.825, 0.027, 0.064);
    moving.panel(duck, side * 0.472, 0.593, 2.55, 0.931, 0.177, 0.046);
    moving.panel(trim, side * 0.472, 0.715, 2.543, 0.918, 0.022, 0.038);
    moving.panel(milk, side * 0.472, 1.312, 2.714, 0.941, 0.061, 0.033);
    moving.panel(navy, side * 0.014, 1.548, 2.638, 0.024, 2.139, 0.164);
    for (const z of [2.535, 2.733]) {
      moving.rod(brass, side * 0.051, 1.063, z, side * 0.051, 1.586, z, 0.018);
      for (const y of [1.099, 1.548]) moving.panel(navy, side * 0.051, y, (z + 2.633) / 2, 0.032, 0.026, 0.098);
    }
    moving.finish();
    doors.push(leaf);
    boat.add(leaf);
  }
  panel(milk, -0.814, 2.729, 0, 16.206, 0.104, 5.728);
  panel(ceiling, 0, 2.645, 2.84, 2.13, 0.047, 0.224);
  panel(amber, 0, deck + 0.04, 2.829, 2.047, 0.093, 0.593);
  panel(navy, 4.088, 3.547, 0, 2.631, 0.282, 1.65);
  panel(milk, 4.088, 3.694, 0, 2.68, 0.176, 1.791);
  panel(steel, 4.448, 4.349, 0, 0.089, 1.261, 0.089);
  panel(milk, 4.448, 4.352, 0, 0.162, 0.072, 1.457);
  panel(ceiling, 4.448, 4.969, 0, 0.14, 0.151, 0.149);
  for (const x of [-6.42, -4.15]) {
    add(new T.CylinderGeometry(0.268, 0.268, 2.83, 10).rotateX(pi / 2).translate(x, 3.691, 0), milk);
    for (const z of [-0.783, 0.783]) add(new T.CylinderGeometry(0.281, 0.281, 0.079, 10).rotateX(pi / 2).translate(x, 3.691, z), navy);
  }
  boat.add(new T.Mesh(BufferGeometryUtils.mergeGeometries(parts), windows));
  finish();
  return {
    boat,
    place(t: ReturnType<typeof crossing>) {
      boat.position.set(t.x, t.y, t.z);
      boat.rotation.set(t.roll, t.yaw, t.pitch, 'YXZ');
      doors[0].position.x = -0.982 * t.doors;
      doors[1].position.x = 0.982 * t.doors;
    },
  };
}
