import * as T from 'three';
import { gateX as cx, gateZ as cz } from './east-plan';
import type { mall } from './mall';
import { compact } from './mobile-profile';
import { basic, paint, std } from './materials';

const pi = Math.PI;
const faces = [-1, 1];
function windows() {
  return basic('#fff', paint(256, 368, (c, w, h) => {
    c.fillStyle = '#3a1817';
    c.fillRect(0, 0, w, h);
    // Upper panes catch the blue of the sky. A warm room beyond the
    // muntins is visible between the courses of dark lacquer.
    const g = c.createLinearGradient(0, 20, 0, 346);
    for (const [y, color] of [[0, '#273348'], [0.37, '#647790'], [0.54, '#93a0a5'], [0.72, '#7e7167'], [1, '#deb174']] as const) {
      g.addColorStop(y, color);
    }
    for (let i = 0; i < 2; i++) {
      const x = 8 + i * 124;
      c.strokeStyle = '#853b29'; c.lineWidth = 5;
      c.strokeRect(x, 7, 116, 354);
      for (const [v, height] of [[18, 147], [188, 161]]) {
        c.fillStyle = g; c.fillRect(x + 11, v, 94, height);
        c.fillStyle = '#f5e1b82e';
        c.beginPath();
        c.moveTo(x + 12, v + 10);
        c.lineTo(x + 105, v + 10);
        c.lineTo(x + 12, v + height * 0.83);
        c.fill();
        c.strokeStyle = '#491d1b'; c.lineWidth = 4;
        c.strokeRect(x + 23, v + 13, 70, height - 26);
        for (const dx of [13, 79]) for (const dy of [2, height - 27]) {
          c.strokeRect(x + dx, v + dy, 24, 24);
        }
      }
      c.fillStyle = '#bd7745';
      c.fillRect(x + 14, 172, 90, 3);
    }
  }));
}
function redSilk() {
  return basic('#fff', paint(256, 128, (c, w, h) => {
    const light = c.createLinearGradient(0, 0, 0, h);
    for (const [n, color] of [[0, '#8f130e'], [0.25, '#e33118'], [0.58, '#ff682b'], [0.82, '#ee2915'], [1, '#7d110a']] as const) {
      light.addColorStop(n, color);
    }
    c.fillStyle = light; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += w / 16) {
      c.fillStyle = '#8b0b1278'; c.fillRect(x, 0, 2, h);
      c.fillStyle = '#ffc15569'; c.fillRect(x + 2, 0, 2, h);
    }
    for (const y of [24, 30, 95, 101]) {
      c.fillStyle = '#ffba548c'; c.fillRect(0, y, w, 1.65);
    }
  }));
}

export function watchtower(...[cube, quad, pool, put, plaque]: [...Parameters<typeof mall>, T.Material]) {
  const tile = std('#363941');
  const rim = std('#5b6368');
  const oak = std('#3a1a17');
  const red = std('#8f2e21');
  const shaded = std('#602222');
  const brass = std('#ac7846');
  const light = basic('#ffbc68');
  const wood = std('#66402c');
  const silk = redSilk();
  const glass = windows();
  function line(path: T.Vector3[], r: number, m: T.Material, n = path.length - 1) {
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path), n, r, compact ? 4 : 6, false), m);
  }
  function lantern(x: number, z: number) {
    const y = 7.34;
    cube(oak, x, y + 0.736, z, 0.044, 0.71, 0.044);
    put(new T.SphereGeometry(0.488, 16, 9).scale(1, 0.925, 1).translate(x, y, z), silk);
    for (const dir of faces) {
      put(new T.CylinderGeometry(0.203, 0.203, 0.099, 12).translate(x, y + dir * 0.44, z), brass);
      put(new T.CylinderGeometry(0.196, 0.196, 0.039, 12).translate(x, y + dir * 0.49, z), light);
    }
    put(new T.CylinderGeometry(0.052, 0.087, 0.306, 8).translate(x, y - 0.686, z), brass);
    for (const dx of faces) cube(light, x + 0.085 * dx, y - 0.695, z, 0.025, 0.332, 0.045);
    pool(x, 4.523, z - Math.sign(z - cz) * 0.76, 4.84, 3.22, '#ff7622');
  }
  // Ceramic scrolls curl inwards at the hips. The red relief on either
  // end of the main ridge stands in silhouette against the sky.
  function ridgeEnd(x: number, y: number, dir: number) {
    function curl(points: number[][], r: number, material: T.Material) {
      line(points.map(([u, v]) => new T.Vector3(x + dir * u, y + v, cz)), r, material, compact ? 8 : 14);
    }
    curl([[-0.39, 0.14], [0.06, 0.34], [0.256, 0.81], [0.19, 1.19], [-0.028, 1.28], [-0.162, 1.1], [0.024, 0.97]], 0.093, rim);
    curl([[0, 0.08], [-0.19, 0.72], [-0.72, 1.05], [-1.18, 0.97], [-1.51, 0.62], [-2.24, 0.305]], 0.111, red);
    curl([[-1.78, 0.23], [-1.36, 0.37], [-0.99, 0.665], [-0.65, 0.71], [-0.47, 0.504], [-0.75, 0.383], [-0.86, 0.51]], 0.078, red);
    for (let i = 0; i < 6; i++) {
      const h = Math.sin(((i + 1) * pi) / 7) * 0.83;
      const tx = x - dir * (i * 0.279 + 0.16);
      cube(red, tx, y + h / 2 + 0.17, cz, 0.093, h, 0.149);
      put(new T.ConeGeometry(0.144, 0.34, 5).rotateZ(dir * 0.46).translate(tx, y + h + 0.238, cz), red);
    }
  }
  function roof(w: number, d: number, y: number, rise: number, hip: number, top: boolean) {
    const lift = top ? 1.19 : 1.635;
    function point(u: number, v: number, side: number) {
      return new T.Vector3(
cx + u * (w - hip * (1 - v)),
        y + rise * (1 - v) ** 1.82 + lift * Math.abs(u) ** 6 * v ** 2,
cz + side * v * d
);
    }
    const N = compact ? (top ? 32 : 40) : (top ? 56 : 76);
    const K = compact ? 6 : 9;
    const sheet = tile.clone();
    sheet.side = T.DoubleSide;
    const breadth = compact ? 8 : 14;
    for (const side of faces) {
      const g = new T.PlaneGeometry(1, 1, N, K);
      const p = g.attributes.position;
      for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
        const q = point((2 * i) / N - 1, j / K, side);
        p.setXYZ(j * (N + 1) + i, q.x, q.y, q.z);
      }
      g.computeVertexNormals();
      put(g, sheet);
      for (let i = 0; i <= N; i++) {
        const path = Array.from({ length: K + 1 }, (_, j) => point((2 * i) / N - 1, j / K, side));
        line(path, i === 0 || i === N ? 0.15 : compact ? 0.078 : 0.048, rim);
        if (i % 2 === 0) {
          const q = path[K];
          put(new T.CylinderGeometry(0.084, 0.084, 0.097, 6).rotateX(pi / 2)
            .translate(q.x, q.y + 0.035, q.z + side * 0.066), tile);
        }
      }
      const edge = Array.from({ length: N + 1 }, (_, i) => point((2 * i) / N - 1, 1, side));
      line(edge.map(q => q.clone().add(new T.Vector3(0, -0.098, 0))), 0.124, red);
      line(edge.map(q => q.clone().add(new T.Vector3(0, -0.225, 0))), 0.045, wood);
      const endPanel = new T.PlaneGeometry(1, 1, breadth, K);
      const endPoint = (v: number, u: number) => {
        const a = point(side, v, 1);
        return new T.Vector3(a.x, a.y - lift * v * v * (1 - Math.abs(u) ** 4), cz + v * d * u);
      };
      for (let j = 0; j <= K; j++) for (let i = 0; i <= breadth; i++) {
        const q = endPoint(j / K, (2 * i) / breadth - 1);
        endPanel.attributes.position.setXYZ(j * (breadth + 1) + i, q.x, q.y, q.z);
      }
      endPanel.computeVertexNormals();
      put(endPanel, sheet);
      line(Array.from({ length: breadth + 1 }, (_, i) => endPoint(1, (2 * i) / breadth - 1).add(new T.Vector3(0, -0.097, 0))), 0.127, red);
      for (let i = 1; i < breadth; i++) {
        line(Array.from({ length: K + 1 }, (_, j) => endPoint(j / K, (2 * i) / breadth - 1)), 0.046, rim);
      }
      for (const f of faces) {
        const tip = point(f, 1, side);
        line([[0, 0], [0.306, 0.36], [0.327, 0.817], [0.121, 1.04], [-0.17, 0.99], [-0.164, 0.733], [0.076, 0.733]]
          .map(([x, h]) => tip.clone().add(new T.Vector3(f * x, h, side * x * 0.7))), 0.092, rim, 11);
        line([[0.212, 0.378], [-0.204, 0.573], [-0.54, 0.24], [-0.752, -0.168], [-0.948, -0.309]]
          .map(([x, h]) => tip.clone().add(new T.Vector3(f * x, h, side * x * 0.41))), 0.07, tile, 8);
        cube(oak, tip.x, tip.y - 0.438, tip.z, 0.035, 0.522, 0.035);
        put(new T.CylinderGeometry(0.044, 0.148, 0.18, 8).translate(tip.x, tip.y - 0.767, tip.z), brass);
        cube(brass, tip.x, tip.y - 0.944, tip.z, 0.058, 0.201, 0.062);
      }
      if (top) ridgeEnd(cx + side * (w - hip), y + rise, side);
    }
    cube(tile, cx, y + rise + 0.071, cz, 2 * (w - hip) + 0.284, 0.304, 0.38);
    if (top) {
      cube(rim, cx, y + rise + 0.229, cz, 2 * (w - hip), 0.089, 0.425);
      for (let i = -3; i <= 3; i++) {
        const r = !i ? 0.196 : 0.107;
        put(new T.SphereGeometry(r, 7, 5).translate(cx + i * 0.966, y + rise + 0.232 + r, cz), rim);
      }
    }
  }
  roof(11.5, 6.4, 8.75, 2.76, 3.55, false);
  roof(8.56, 4.34, 12.96, 2.23, 2.44, true);

  // The open arcade is also the playable walkway. Align the brackets with
  // its eight collision posts, leaving the middle aisle and sight lines clear.
  cube(oak, cx, 8.893, cz, 18.53, 0.34, 9.85);
  cube(shaded, cx, 11.704, cz, 13.6, 3.069, 6.2);
  for (let i = -14; i <= 14; i++) {
    cube(i % 4 ? wood : shaded, cx + i * 0.622, 8.688, cz, 0.108, 0.146, 9.924);
  }
  for (const side of faces) {
    const z = cz + side * 3.147;
    const angle = side === 1 ? 0 : pi;
    cube(red, cx, 8.284, z, 17.55, 0.461, 0.457);
    cube(brass, cx, 8.065, z, 17.52, 0.038, 0.48);
    cube(oak, cx, 8.454, cz + side * 4.403, 18.56, 0.367, 0.297);
    cube(red, cx, 8.424, cz + side * 4.562, 18.51, 0.129, 0.043);
    cube(brass, cx, 8.385, cz + side * 4.596, 18.44, 0.033, 0.033);
    for (const x of [cx - 8, cx - 4, cx + 4, cx + 8]) {
      if (side === 1) cube(shaded, x, 8.368, cz, 0.429, 0.36, 10.552);
      for (const sign of faces) for (let j = 0; j < 3; j++) {
        const tx = x + sign * (0.313 + j * 0.271);
        const v = 7.927 + j * 0.128;
        cube(oak, tx, v, z, 0.312, 0.133, 0.621);
        cube(red, tx, v - 0.09, z, 0.169, 0.088, 0.43);
        cube(brass, tx, v - 0.071, z + side * 0.274, 0.094, 0.061, 0.117);
      }
    }
    for (const x of [cx - 5.69, cx, cx + 5.69]) lantern(x, cz + side * 4.23);
    for (const i of [-1, 0, 1]) {
      const x = cx + i * 4.282;
      cube(oak, x, 11.726, z, 4.185, 2.51, 0.138);
      for (let j = -1; j <= 1; j++) quad(glass, x + j * 1.212, 11.646, z + 0.079 * side, 1.197, 1.983, angle);
    }
    for (let j = -3; j <= 3; j += 2) cube(red, cx + 2.141 * j, 11.76, z, 0.362, 2.89, 0.427);
    cube(red, cx, 12.826, z + side * 0.125, 13.657, 0.288, 0.166);
    for (const j of [-1, 1]) quad(glass, cx + side * 6.811, 11.729, cz + j * 1.413, 2.64, 2.11, (side * pi) / 2, 2);
    cube(oak, cx, 12.53, cz + side * 4.402, 3.109, 1.075, 0.163);
    quad(plaque, cx, 12.528, cz + side * 4.498, 3.016, 0.99, angle);
  }
}
