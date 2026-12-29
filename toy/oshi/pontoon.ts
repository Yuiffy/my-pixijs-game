import * as T from 'three';
import { basic, paint, std } from './materials';
import { segment } from './street';
import { waterline, sailStart as start, sailSpan as span, sailEnd, sailHeight as roof, sailAcross, sailAlong } from './river-ground';
import type { mall } from './mall';
import type { Solid } from './world';

const pi = Math.PI;
const sides = [-1, 1];
const y0 = waterline;
const ink = std('#152f3b');
const white = std('#dfebdd');
const pine = std('#185464');
const teal = std('#1e838b');
const grey = std('#90a4a7');
const leaf = std('#4b898b');
const saffron = std('#f4ac37');
const steel = std('#374449');
const lit = basic('#ffda8a');
const aqua = basic('#67ecd5');
const buoy = std('#ef4a25');

function ferryBoards() {
  // One bilingual atlas for the two piers and the service cabins. Keep
  // invented dock identifiers distinct from destination/street names.
  return basic('#ffffff', paint(1024, 640, (c, w) => {
    const boards = [
      ['西栈桥', '水 上 巴 士', 'WEST PIER', 'LIUJIANG  •  WATER BUS'],
      ['东栈桥', '水 上 巴 士', 'EAST PIER', 'LIUJIANG  •  WATER BUS'],
      ['候 船', '客 运 码 头', 'WAITING', 'PASSENGER PIER'],
      ['救 生', '应 急 救 援', 'SAFETY', 'LIFE SAVING'],
    ];
    boards.forEach(([pier, name, en, subtitle], i) => {
      c.save();
      c.translate(0, i * 160);
      c.fillStyle = i === 3 ? '#913325' : '#124553'; c.fillRect(0, 0, w, 160);
      c.strokeStyle = '#8dbdba'; c.lineWidth = 3;
      c.strokeRect(8, 8, w - 16, 144);
      c.fillStyle = '#ffcf68'; c.fillRect(746, 14, 263, 132);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#16313a'; c.font = 'bold 65px Microsoft YaHei, sans-serif';
      c.fillText(pier, 876, 66, 234);
      c.font = 'bold 25px Arial'; c.fillText(en, 877, 119);
      c.fillStyle = '#f9f6df'; c.font = 'bold 86px Microsoft YaHei, sans-serif';
      c.fillText(name, 445, 65, 522);
      c.font = 'bold 22px Arial'; c.fillStyle = '#b4e8d5'; c.fillText(subtitle, 446, 125);
      c.fillStyle = '#fff5d6';
      if (i === 3) {
        c.fillRect(78, 35, 29, 90); c.fillRect(47, 66, 91, 28);
      } else {
        c.fillRect(48, 62, 89, 27); c.fillRect(57, 53, 72, 12); c.fillRect(81, 38, 27, 18);
        c.beginPath();
        c.moveTo(35, 95); c.lineTo(153, 95); c.lineTo(130, 113); c.lineTo(50, 113); c.fill();
        for (let j = 0; j < 4; j++) {
          c.fillStyle = '#0c505b'; c.fillRect(55 + j * 20, 68, 15, 12);
        }
        c.strokeStyle = '#8ce8d9'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(30, 123); c.bezierCurveTo(74, 112, 104, 142, 152, 119); c.stroke();
      }
      c.restore();
    });
  }));
}

function safetyGlass() {
  return basic('#fff', paint(512, 344, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#131c2b'); g.addColorStop(0.42, '#345667');
    g.addColorStop(0.72, '#537582'); g.addColorStop(1, '#0f2f44');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#152e39';
    for (let x = 0; x < w; x += 32) c.fillRect(x + 1, 194 - ((x * 13) % 73), 30, 120);
    for (let x = 0; x < w; x += 31) {
      c.fillStyle = '#bfdad25c'; c.fillRect(x + 3, 209 - ((x * 17) % 27), 17, 5);
      c.fillStyle = '#eec4799f'; c.fillRect(x + 2, 247 - ((x * 13) % 31), 8, 6);
    }
    c.fillStyle = '#ffc27763'; c.fillRect(0, 11, w, 7);
    c.fillStyle = '#e2ffff22';
    for (const x of [-28, 253, 295]) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (x === 253 ? 23 : 100), 0);
      c.lineTo(x - 109, h); c.lineTo(x - 155, h); c.fill();
    }
    c.fillStyle = '#62909d77'; c.fillRect(0, 263, w, 67);
    c.fillStyle = '#132832'; c.fillRect(0, 276, w, 14); c.fillRect(0, 333, w, 11);
  }));
}

export function pontoon(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const labels = ferryBoards();
  const glass = safetyGlass();
  function lifering(x: number, y: number, z: number, yaw: number) {
    put(new T.TorusGeometry(0.357, 0.094, 6, 22).rotateY(yaw).translate(x, y, z), buoy);
    for (let j = 0; j < 4; j++) put(new T.TorusGeometry(0.357, 0.1, 5, 3, 0.383)
      .rotateZ(0.58 + (j * pi) / 2).rotateY(yaw).translate(x, y, z), white);
  }
  // A shallow cambered sail keeps both sight lines open. The eastern
  // roof stops early to leave the incoming zipline a full body of space.
  for (const side of sides) {
    const x = side * 16;
    const end = sailEnd(x);
    const center = (start + end) * 0.5;
    const length = end - start;
    const roofMat = white.clone();
    roofMat.side = T.DoubleSide;
    const skin = new T.PlaneGeometry(1, 1, sailAcross, sailAlong);
    const p = skin.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2;
      const v = p.getY(i) + 0.5;
      p.setXYZ(i, x + u * span, roof(u, v), start + length * v);
    }
    skin.computeVertexNormals();
    put(skin, roofMat);
    for (const v of [0, 0.5, 1]) {
      const z = start + length * v;
      const arc = new T.CatmullRomCurve3(Array.from({ length: sailAcross + 1 }, (_, i) => {
        const u = (i * 2) / sailAcross - 1;
        return new T.Vector3(x + u * span, roof(u, v) - 0.065, z);
      }));
      put(new T.TubeGeometry(arc, 16, 0.113, 6, false), pine);
      if (v !== 0.5) {
        const trim = new T.CatmullRomCurve3(arc.points.map(q => new T.Vector3(q.x, q.y - 0.118, q.z)));
        put(new T.TubeGeometry(trim, 16, 0.039, 5, false), lit);
      }
    }
    for (const f of sides) {
      const tx = x + f * 4;
      const h = roof(4 / span, 0) - y0;
      const angle = Math.atan(0.311 / length);
      for (const [dy, thickness, m] of [[0, 0.236, pine], [-0.135, 0.049, aqua]] as const) {
        put(new T.BoxGeometry(0.166, thickness, length + 0.23)
          .rotateX(angle).translate(tx, y0 + h + dy - 0.214, center), m);
      }
      for (const z of [start + 0.29, end - 0.28]) {
        const y = roof(4 / span, (z - start) / length);
        put(segment(tx, y0, z, tx, y, z, 0.107), teal);
        cube(ink, tx, y0 + 0.265, z, 0.259, 0.53, 0.259);
        cube(saffron, tx, y0 + 1.163, z, 0.222, 0.101, 0.222);
        put(segment(tx, y - 1.136, z, tx - f * 1.126, y + 0.427, z, 0.084), pine);
        put(segment(tx, y - 0.355, z, tx - f * 0.571, y + 0.234, z, 0.057), white);
      }
      cube(lit, x + 1.807 * f, y0 + 4.137, center, 0.098, 0.07, length - 0.977);
      cube(steel, x + 1.807 * f, y0 + 4.214, center, 0.129, 0.094, length - 0.941);
      for (const v of [0.17, 0.83]) {
        const z = start + length * v;
        put(segment(x + 1.807 * f, y0 + 4.218, z, x + 1.807 * f, roof(0.42, v), z, 0.027), steel);
      }
      for (let j = 0; j < 5; j++) {
        const z = 154.44 + 2.165 * j;
        cube(lit, x + 3.813 * f, y0 + 0.022, z, 0.058, 0.022, 0.649);
      }
      cube(saffron, x + f * 3.49, y0 + 0.019, 159.02, 0.087, 0.014, 11.863);
    }
    const sy = y0 + 3.685;
    cube(ink, x, sy, start + 0.044, 5.841, 0.995, 0.225);
    for (const dx of [-1.82, 1.82]) cube(ink, x + dx, sy + 0.66, start + 0.03, 0.075, 0.476, 0.074);
    for (const f of sides) quad(labels, x, sy, start + 0.044 + f * 0.118, 5.784, 0.931, f > 0 ? 0 : pi, 1, 0.248, 0, side < 0 ? 0.751 : 0.501);
    pool(x, y0 + 0.026, start + 2.3, 7.84, 4.537, '#bedbc4');
    pool(x, y0 + 0.025, 161.4, 7.233, 6.616, '#ffbe75');
    lifering(x + side * 3.876, y0 + 0.77, 159, pi / 2);
    // Blue flotation cells and black bumper tyres below deck.
    for (let i = 0; i < 6; i++) {
      const z = 154.039 + 1.979 * i;
      for (const dx of [-4, 4]) cube(teal, x + dx, y0 - 0.362, z, 0.327, 0.554, 1.901);
    }
    for (let i = 0; i < 9; i++) {
      const x1 = side * (1.423 + 2.654 * i);
      cube(teal, x1, y0 - 0.366, 175.959, 2.595, 0.569, 0.324);
      if (i % 2 === 0) put(new T.TorusGeometry(0.294, 0.103, 5, 16).translate(x1, y0 - 0.324, 176.176), ink);
    }
  }

  function rail(x: number, y: number, z: number, w: number, d: number) {
    const along = w > d;
    const n = Math.ceil(Math.max(w, d) / 1.973);
    for (const [h, width, mat] of [[0.091, 0.147, pine], [0.326, 0.038, grey], [0.614, 0.052, white], [0.971, 0.081, white]] as const) {
      cube(mat, x, y + h, z, along ? w : width, width, along ? width : d);
    }
    for (let i = 0; i <= n; i++) {
      const px = x + (along ? (w - 0.092) * (i / n - 0.5) : 0);
      const pz = z + (!along ? (d - 0.092) * (i / n - 0.5) : 0);
      cube(pine, px, y + 0.532, pz, 0.087, 1.044, 0.087);
      if (i % 3 && i !== n) continue;
      cube(pine, px, y + 0.323, pz, 0.149, 0.627, 0.149);
      cube(leaf, px, y + 1.053, pz, 0.142, 0.101, 0.142);
      cube(lit, px, y + 1.143, pz, 0.144, 0.095, 0.144);
    }
  }

  // Use the exact dimensions of the old cargo cover. Inside faces are
  // visually recessed so no cabinet, lip or bench is in the walking lane.
  function cabin(x: number, z: number, w: number, d: number) {
    const shelter = x < 0;
    const main = shelter ? pine : teal;
    const prop = shelter ? aqua : lit;
    cube(ink, x, 0.18, z, w, 0.332, d);
    cube(white, x, 1.415, z, w - 0.091, 2.374, d - 0.191);
    cube(main, x, 0.443, z, w - 0.067, 0.384, d - 0.149);
    cube(saffron, x, 0.724, z, w - 0.054, 0.065, d - 0.161);
    cube(ink, x, 2.531, z, w + 0.136, 0.126, d + 0.146);
    cube(white, x, 2.602, z, w + 0.153, 0.099, d + 0.153);
    cube(prop, x, 2.471, z, w + 0.114, 0.038, d + 0.092);
    for (const side of sides) {
      const face = z + side * (d / 2 - 0.062);
      const end = x + side * (w / 2 - 0.039);
      const turn = side > 0 ? 0 : pi;
      cube(main, x, 2.189, face, 5.928, 0.523, 0.109);
      quad(labels, x, 2.193, face + 0.061 * side, 3.052, 0.481, turn, 1, 0.248, 0, shelter ? 0.251 : 0.001);
      for (const f of sides) {
        cube(main, x + f * 2.863, 1.268, face, 0.135, 2.379, 0.099);
        cube(ink, x + f * 2.742, 2.129, face + side * 0.044, 0.231, 0.274, 0.075);
        cube(prop, x + f * 2.742, 2.129, face + side * 0.078, 0.146, 0.173, 0.049);
      }
      const windowX = x - 0.497;
      cube(main, windowX, 1.406, face, 4.276, 1.156, 0.071);
      for (let i = -1; i <= 1; i++) {
        const tx = windowX + i * 1.38;
        quad(glass, tx, 1.413, face + side * 0.041, 1.317, 0.975, turn);
        cube(ink, tx, 1.768, face + side * 0.042, 1.342, 0.054, 0.031);
      }
      cube(ink, x + 2.146, 1.145, face, 1.03, 1.877, 0.105);
      cube(leaf, x + 2.146, 1.133, face + side * 0.039, 0.891, 1.706, 0.05);
      quad(glass, x + 2.146, 1.492, face + side * 0.072, 0.739, 0.636, turn);
      cube(saffron, x + 1.82, 1.066, face + side * 0.08, 0.071, 0.369, 0.084);
      cube(ink, end, 1.412, z, 0.051, 1.21, 1.986);
      quad(glass, end + side * 0.032, 1.41, z, 1.822, 1.064, (side * pi) / 2);
      cube(main, end + side * 0.047, 1.07, z, 0.076, 0.081, 2.002);
      lifering(end + side * 0.072, 1.129, z, (side * pi) / 2);
      pool(x, 0.044, face + side * 0.564, 6.89, 3.07, shelter ? '#ffd49b' : '#6dd7cd');
    }
  }

  return (s: Solid) => {
    if (s.z < 152.91 || s.z > 176 || Math.abs(s.x) > 24.08) return false;
    if (s.type === 'freight') cabin(s.x, s.z, s.w, s.d);
    else if (s.type === 'rail') rail(s.x, s.y, s.z, s.w, s.d);
    else return false;
    return true;
  };
}
