import * as T from 'three';
import { basic, paint, sign, soft } from './materials';
import { shore, waterline } from './river-ground';
import type { Works } from './waterfront';
import { bridgeFinish } from './bridge-finish';

const pi = Math.PI;

// Dragon City Road, E entrance, and the low, straight spans across the Liu.
export function liujiang(parts: Works) {
  const { cube, quad, pool, put, strip, bark, cyan } = parts;
  // Only the crossing needs a river-scale fog distance. Keep the shared
  // promenade and subway materials on the normal street falloff.
  const cream = bridgeFinish(parts.cream.clone());
  const graphite = bridgeFinish(parts.graphite.clone());
  const steel = bridgeFinish(parts.steel.clone());
  const crimson = bridgeFinish(parts.crimson.clone());
  const warm = bridgeFinish(parts.warm.clone());
  const pearl = bridgeFinish(parts.pearl.clone());
  const slate = bridgeFinish(parts.slate.clone());
  const halo = bridgeFinish(new T.MeshBasicMaterial({
    map: soft,
    color: '#ffd38d',
    opacity: 0.58,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false,
  }));
  const mid = -88;
  const hazard = basic('#fff', paint(512, 96, (c, w, h) => {
    c.fillStyle = '#c5c1aa';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b63327';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(i * 64 - 42, 0);
      c.lineTo(i * 64 - 8, 0);
      c.lineTo(i * 64 + 36, h);
      c.lineTo(i * 64 + 2, h);
      c.fill();
    }
  }));
  // E has a glass-sided pavilion above the ordinary gold street portals.
  const e = basic('#fff', sign('E', '#102a39', '#94ebff', 160, 160));
  const entrance = basic('#fff', sign('桥头地下通道  ↓', '#c7f4ff', '#134362', 768, 134));
  cube(graphite, mid, 4.14, 81.58, 5.04, 0.32, 10.14);
  cube(steel, mid, 4.35, 81.58, 5.14, 0.1, 10.24);
  cube(graphite, mid, 4.81, 86.39, 5.03, 0.98, 0.32);
  quad(entrance, mid, 4.81, 86.57, 4.89, 0.89);
  cube(cyan, mid, 5.29, 86.4, 5.05, 0.065, 0.38);
  const rear = basic('#fff', sign('E 入口  ·  两侧绕行', '#a7efff', '#153953', 720, 122));
  cube(graphite, mid, 4.27, 76.43, 5.04, 0.99, 0.18);
  cube(cyan, mid, 4.78, 76.43, 5.08, 0.06, 0.21);
  quad(rear, mid, 4.27, 76.322, 4.94, 0.86, pi);
  for (const s of [-1, 1]) {
    const x = mid + 2.16 * s;
    cube(cyan, mid + 2.53 * s, 4.16, 81.59, 0.064, 0.11, 10.1);
    for (const z of [77, 80, 83]) {
      cube(steel, x, 2.51, z, 0.24, 2.98, 0.22);
      cube(steel, x, 1.24, z, 0.34, 0.36, 0.36);
      cube(pearl, x - s * 0.9, 3.966, z, 0.1, 0.064, 2.81);
    }
    cube(graphite, x, 5.89, 85.91, 0.12, 1.71, 0.13);
    cube(graphite, x, 6.38, 85.91, 1.15, 1.15, 0.25);
    for (const a of [-1, 1]) quad(e, x, 6.38, 85.91 + 0.14 * a, 1.1, 1.1, a < 0 ? pi : 0);
    quad(entrance, mid + 2.56 * s, 4.17, 81.58, 4.2, 0.69, (s * pi) / 2);
    cube(steel, mid + 2.54 * s, 4.14, 81.58, 0.025, 0.8, 4.27);
    pool(x, 0.034, 87.1, 5, 4, '#76d4ff');
  }
  // The exit wall already carries its E marker. Face the descending players
  // on the opposite wall and carry the blue line east around the retail island.
  const lower = basic('#fff', sign('旧防空洞  ·  D 口  →', '#b1eeff', '#214553', 784, 144));
  cube(graphite, mid, -3.37, 63.27, 7.24, 1.51, 0.19);
  quad(lower, mid, -3.37, 63.381, 7.13, 1.36);
  cube(cyan, mid, -4.11, 63.38, 7.2, 0.036, 0.044);
  pool(mid, -5.98, 64.9, 8.6, 4, '#5fbdea');
  cube(cyan, -77, -5.971, 70.72, 23.6, 0.016, 0.085);
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) cube(cyan, -86 + i * 3.8, -5.966, 70.72 + s * 0.12, 0.38, 0.016, 0.086, s * 0.8);
  }
  for (let i = 0; i < 11; i++) {
    cube(cream, mid - 4 + 0.8 * i, 0.013, 91, 0.41, 0.026, 3.3);
  }
  for (const s of [-1, 1]) {
    cube(cream, mid + 3.08 * s, 0.017, 101.1, 0.12, 0.028, 13.8);
    cube(warm, mid + 0.09 * s, 0.014, 101.1, 0.065, 0.023, 13.8);
  }
  // The approach uses the same traversable stair profile as a pedestrian ramp.
  // Its treads sit under a single road skin with painted lane markings.
  const grade = (z: number) => 0.375 * (z - 108);
  const slope = Math.atan(0.375);
  const length = Math.hypot(12, 4.5);
  put(new T.BoxGeometry(8, 0.52, length).rotateX(-slope).translate(mid, 1.996, 114.08), graphite);
  cube(graphite, mid, 2, 119.8, 7.96, 4, 0.4);
  strip(slate, mid, 8, 108, 120, 0.018, 4.518);
  strip(slate, mid, 8, 120, 288, 4.518, 4.518);
  for (const s of [-1, 1]) {
    for (const [m, w, d] of [[crimson, 0.96, 3.5], [cream, 0.13, 3.03], [warm, 0.06, 0.09]] as const) {
      strip(m, mid + s * d, w, 108, 120, 0.025, 4.525);
      strip(m, mid + s * d, w, 120, 288, 4.525, 4.525);
    }
    const edge = mid + 4 * s;
    const shape = new T.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(12, 0);
    shape.lineTo(12, 4.5);
    shape.closePath();
    const facing = new T.ExtrudeGeometry(shape, { depth: 0.13, bevelEnabled: false });
    put(facing.rotateY(-pi / 2).translate(edge + 0.065, 0, 108), cream);
    put(new T.BoxGeometry(0.22, 0.46, length).rotateX(-slope).translate(edge, 2.15, 114), crimson);
    cube(crimson, edge, 4.31, 204, 0.22, 0.46, 168);
    cube(warm, edge + s * 0.12, 4.37, 204, 0.036, 0.15, 168);
    cube(cream, edge, 4.04, 204, 0.24, 0.13, 168);
    for (let z = 120; z < 288; z += 2) {
      if (s < 0 && z === 142) continue;
      cube(cream, edge, 5.07, z, 0.14, 1.12, 0.15);
    }
    for (const [z, d] of s > 0 ? [[204, 168]] : [[130, 20], [216, 144]]) {
      cube(crimson, edge, 5.55, z, 0.18, 0.15, d);
      cube(cream, edge, 4.71, z, 0.18, 0.18, d);
    }
    for (let z = 115; z <= 282; z += 12) {
      const y = Math.min(grade(z), 4.5);
      cube(steel, edge, y + 3.36, z, 0.125, 6.72, 0.125);
      cube(cream, edge, y + 0.68, z, 0.26, 1.36, 0.26);
      put(new T.BoxGeometry(1.9, 0.1, 0.1).rotateZ(-s * 0.35).translate(edge - s * 0.87, y + 6.38, z), steel);
      cube(steel, edge - s * 1.83, y + 6.73, z, 1.15, 0.12, 0.49);
      cube(pearl, edge - s * 1.82, y + 6.59, z, 1.1, 0.17, 0.5);
      quad(halo, edge - s * 1.25, y + 6.59, z, 2.8, 2.8, (s * pi) / 2);
      if (z >= 120) pool(edge - s * 1.8, y + 0.097, z, 5.5, 11, '#ffba64');
    }
  }
  const bridgeName = basic('#fff', sign('柳 江 大 桥', '#ffdb88', '#802821', 960, 180));
  cube(crimson, mid, 7.42, 115, 8.6, 1.55, 0.36);
  for (const s of [-1, 1]) quad(bridgeName, mid, 7.42, 115 + s * 0.19, 8.47, 1.43, s < 0 ? pi : 0);
  cube(warm, mid, 8.21, 115, 8.63, 0.08, 0.42);
  const directions = basic('#fff', sign('西栈桥滑索  ←     →  下桥步道', '#e3f3e9', '#145348', 1024, 128));
  cube(graphite, mid, 6.23, 115, 8.25, 0.78, 0.18);
  quad(directions, mid, 6.23, 114.899, 8.08, 0.73, pi);
  // Alternating works barriers provide firing positions, then a full-width stop.
  for (const [x, z, w, d] of [[-90.1, 128, 2.8, 3.6], [-86, 142, 2.5, 2.9]]) {
    cube(bark, x, 5.08, z, w, 1.16, d);
    cube(cream, x, 5.61, z, w + 0.08, 0.12, d + 0.08);
    for (const s of [-1, 1]) {
      cube(steel, x + s * (w / 2 - 0.22), 5.11, z, 0.14, 1.1, d + 0.07);
      quad(hazard, x, 5.22, z + s * (d / 2 + 0.04), w, 0.43, s < 0 ? pi : 0);
      cube(warm, x + s * (w / 2 - 0.2), 5.78, z - d / 2 + 0.17, 0.18, 0.27, 0.18);
    }
  }
  cube(steel, mid, 5.33, 151.7, 8, 1.66, 0.6);
  const closed = basic('#fff', sign('桥梁养护   禁止通行', '#ffe9bc', '#992b1d', 852, 126));
  quad(hazard, mid, 5, 151.385, 7.94, 0.7, pi);
  quad(closed, mid, 5.77, 151.38, 5.2, 0.76, pi);
  for (const x of [-91.6, -90, -86, -84.4]) cube(warm, x, 6.23, 151.7, 0.24, 0.26, 0.24);
  const marker = basic('#fff', paint(384, 640, (c, w, h) => {
    c.fillStyle = '#213043';
    c.fillRect(0, 0, w, h);
    c.lineWidth = 7;
    c.strokeStyle = '#e8c88c';
    c.strokeRect(13, 13, w - 26, h - 26);
    c.fillStyle = '#f2d9a3';
    c.textAlign = 'center';
    c.font = 'bold 56px Microsoft YaHei,sans-serif';
    c.fillText('柳江大桥', w / 2, 115);
    c.font = 'bold 23px sans-serif';
    c.fillText('LIUJIANG BRIDGE', w / 2, 162);
    c.fillRect(36, 282, 312, 15);
    for (let i = 0; i < 3; i++) {
      c.fillRect(81 + 103 * i, 297, 16, 65);
      c.fillRect(61 + 103 * i, 297, 56, 12);
    }
    c.strokeStyle = '#97e1ef';
    c.beginPath();
    for (let i = 0; i < 300; i++) c.lineTo(i + 42, 363 + Math.sin(i * 0.1) * 6);
    c.stroke();
    c.font = '900 95px serif';
    c.fillText('1968', w / 2, 509);
    c.font = 'bold 36px Microsoft YaHei,sans-serif';
    c.fillText('建成通车', w / 2, 572);
  }));
  // Deep haunches under the deck suggest the T-shaped cantilever spans.
  const gusset = new T.Shape();
  gusset.moveTo(-8.4, 0);
  gusset.lineTo(8.4, 0);
  gusset.lineTo(1.42, -1.84);
  gusset.lineTo(-1.42, -1.84);
  gusset.closePath();
  const joint = new T.ExtrudeGeometry(gusset, { depth: 1.28, bevelEnabled: false }).rotateY(pi / 2);
  // Pairs of concrete piers frame a clear route underneath the bridge.
  for (const z of [130.5, 149.5, 175, 200.5, 226, 251.5, 277]) {
    const y = z < 153 ? shore(z) : waterline - 2;
    for (const s of [-1, 1]) {
      const x = mid + s * 2.25;
      cube(cream, x, (4.12 + y) / 2, z, 1.8, 4.12 - y, 2.3);
      cube(graphite, x, y + 0.74, z, 1.84, 1.48, 2.34);
      cube(crimson, x, y + 1.59, z, 1.85, 0.3, 2.35);
      cube(warm, x, y + 1.78, z, 1.85, 0.065, 2.35);
      put(joint.clone().translate(x - 0.64, 3.95, z), cream);
      // Warm downlights on the pier caps, clear of the walkway below.
      cube(warm, mid + s * 3.55, 3.42, z, 0.09, 0.17, 2.78);
      quad(halo, mid + s * 3.62, 3.13, z, 5.8, 3.4, (s * pi) / 2);
      if (z < 153) {
        pool(x, y + 0.035, z, 8, 5, '#ed8e4b');
        quad(marker, x + s * 0.92, y + 3.18, z, 1.46, 2.43, (s * pi) / 2);
        for (const d of [-1, 1]) {
          cube(steel, x, y + 2.3, z + d * 1.16, 0.15, 0.96, 0.048);
          cube(warm, x, y + 2.3, z + d * 1.19, 0.11, 0.86, 0.025);
        }
      }
    }
    cube(cream, mid, 3.72, z, 7.11, 0.88, 2.92);
    cube(graphite, mid, 3.24, z, 6.56, 0.12, 2.77);
    cube(warm, mid, 3.16, z, 5.23, 0.08, 0.23);
  }
  cube(graphite, mid, 4.32, 220, 7.98, 0.46, 136);
  for (const s of [-1, 1]) {
    cube(cream, mid + s * 3.21, 3.75, 204, 0.58, 0.8, 168);
    cube(warm, mid + s * 3.22, 3.33, 204, 0.14, 0.13, 168);
  }
}
