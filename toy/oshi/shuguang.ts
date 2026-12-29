import * as T from 'three';
import { basic, paint, std, texture } from './materials';
import { random } from './world';
import type { mall } from './mall';
import { westArch } from './market-plan';

const pi = Math.PI;
// One carved panel, two registers. The text is the monument's inscription,
// not the road name used on the map. Relief is original, not a photo.
function carving() {
  const p = random(7403);
  return basic('#fff6e2', paint(1024, 512, (c, w, h) => {
    const slab = c.createLinearGradient(0, 0, 0, 256);
    slab.addColorStop(0, '#383b39');
    slab.addColorStop(0.46, '#686457');
    slab.addColorStop(1, '#343c40');
    c.fillStyle = slab;
    c.fillRect(0, 0, w, 260);
    for (const d of [9, 17]) {
      c.strokeStyle = d === 9 ? '#181f20' : '#d1b889';
      c.lineWidth = d === 9 ? 6 : 3;
      c.strokeRect(d, d, w - d * 2, 256 - d * 2);
    }
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = 'bold 174px KaiTi,STKaiti,serif';
    for (const [i, ch] of Array.from('曙光西街').entries()) {
      const x = 206 + 204 * i;
      c.fillStyle = '#29261d';
      c.fillText(ch, x + 3, 139);
      c.fillStyle = '#ffe0a3';
      c.fillText(ch, x, 133);
    }
    for (const x of [66, w - 66]) {
      for (let j = 0; j < 6; j++) {
        c.beginPath();
        c.ellipse(x, 128, 8, 33, (j * pi) / 6, 0, 2 * pi);
        c.stroke();
      }
      c.beginPath();
      c.arc(x, 128, 7, 0, pi * 2);
      c.fill();
    }
    c.fillStyle = '#505551';
    c.fillRect(0, 256, w, 256);
    c.save();
    c.translate(0, 256);
    const carve = (shape: string, ink: string, line = 0) => {
      const path = new Path2D(shape);
      for (const dy of [5, -2, 0]) {
        c.save();
        c.translate(0, dy);
        c.fillStyle = dy > 0 ? '#222c31' : dy < 0 ? '#dbd5ba' : ink;
        c.strokeStyle = c.fillStyle;
        c.lineWidth = line;
        if (line) c.stroke(path);
        else c.fill(path);
        c.restore();
      }
    };
    for (let i = 0; i < 2; i++) {
      let s = 'M0 150';
      for (let x = -30; x < w; x += 76) {
        const y = 32 + p() * 55 + i * 47;
        s += `Q${x + 4} ${y} ${x + 32} ${y} Q${x + 56} ${y} ${x + 76} 150`;
      }
      carve(`${s} V163H0Z`, i ? '#69716d' : '#93968a');
    }
    for (let j = 0; j < 2; j++) {
      for (let x = -18; x < w; x += 112) {
        carve(`M${x} ${187 + j * 31} q22 -20 56 0t56 0`, '#a5a392', 6);
      }
    }
    // The boat, carved bow and oars are legible as a silhouette from below.
    carve('M113 103L187 86L173 60L224 81L257 54L248 94L214 110L237 144Q502 175 790 151L916 98L858 160Q591 228 213 185L181 121L118 137Z', '#bfa983');
    carve('M124 107L153 112L127 117Z M180 96l10 -3 6 9 -14 1Z', '#202c2e');
    for (let j = 0; j < 12; j++) {
      const x = 288 + j * 42;
      const y = 102 + Math.sin(j * 0.26) * 10;
      carve(`M${x} ${y}a11 11 0 1 1 0 .01M${x - 9} ${y + 17}l17 -3 12 39 -22 0Z`, '#d2bd9a');
      carve(`M${x - 17} ${y + 24}l35 68`, '#ded2af', 6);
    }
    c.restore();
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 2 ? '#f6e6cc19' : '#15140e24';
      c.fillRect(p() * w, p() * h, p() * 4, p() * 2 + 1);
    }
  }));
}

// Two stone pillars frame the passage between the western shophouses and
// Qingyun. Their bases, crossbeam and the opening use the collision plan.
export function shuguang(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { x, z, pier, clearance } = westArch;
  const relief = carving();
  const stone = new T.MeshStandardMaterial({
    map: texture('concrete_floor_02_diff_1k.jpg'),
    roughness: 0.82,
    color: '#b6b6b3',
  });
  const ash = std('#868985');
  const pale = std('#b8b5a5');
  const slate = std('#404e55');
  const ink = std('#292d2e');
  const brass = std('#967350');
  const lamp = basic('#ffe0a4');
  const red = basic('#c54121');
  const band = (mat: T.Material, u: number, y: number, w: number, h: number, d: number, v = 0) => cube(mat, x + u, y, z + v, w, h, d);
  for (const side of [-1, 1]) {
    const u = side * pier;
    band(stone, u, 4.29, 0.804, 8.58, 0.856);
    for (const [y, w, h] of [[0.14, 1.08, 0.28], [0.65, 0.99, 0.76], [1.08, 1.065, 0.161],
      [1.237, 0.91, 0.151], [4.12, 0.94, 0.131], [4.31, 1.04, 0.23], [4.54, 1.09, 0.18],
      [6.45, 1.12, 0.23], [8.43, 0.98, 0.21]]) {
      band(y === 0.65 ? stone : y === 0.14 ? slate : pale, u, y, w, h, w * 1.21);
    }
    for (const face of [-1, 1]) {
      band(slate, u, 2.688, 0.58, 2.53, 0.042, face * 0.43);
      band(ash, u, 2.688, 0.482, 2.38, 0.045, face * 0.457);
      for (let j = -2; j <= 2; j++) {
        const b = new T.BoxGeometry(0.253, 0.253, 0.04);
        put(b.rotateZ(pi / 4).translate(x + u, 2.7 + j * 0.444, z + face * 0.491), j ? pale : brass);
      }
      band(ink, u, 1.135, 0.43, 0.14, 0.206, face * 0.564);
      band(lamp, u, 1.203, 0.31, 0.036, 0.109, face * 0.597);
      band(slate, u, 0.63, 0.706, 0.49, 0.036, face * 0.61);
      band(ash, u, 0.63, 0.616, 0.4, 0.047, face * 0.633);
      // Lanterns hang at the shoulders, never in the crosshair.
      const tx = x + u - side * 0.773;
      const tz = z + face * 0.657;
      cube(ink, tx, 4.49, tz, 0.033, 0.56, 0.033);
      put(new T.SphereGeometry(0.274, 12, 8).scale(1, 1.22, 1).translate(tx, 4.043, tz), red);
      for (const h of [3.743, 4.346]) put(new T.CylinderGeometry(0.148, 0.148, 0.069, 10).translate(tx, h, tz), brass);
      put(new T.CylinderGeometry(0.028, 0.067, 0.286, 7).translate(tx, 3.561, tz), lamp);
      pool(x + u, 0.019, z + face * 0.71, 3.8, 4.67, '#ffb364');
    }
  }
  band(stone, 0, clearance + 1.88, 6.41, 3.76, 0.94);
  for (const [h, w, t, d] of [[4.746, 6.8, 0.229, 1.22], [4.954, 6.56, 0.159, 1.1],
    [6.3, 6.91, 0.125, 1.23], [6.55, 7.08, 0.168, 1.35], [8.15, 6.58, 0.11, 1.19],
    [8.395, 7.096, 0.25, 1.45]]) band(pale, 0, h, w, t, d);
  for (const f of [-1, 1]) {
    for (const [y, w, h, row] of [[7.373, 4.78, 1.23, 0.5], [5.636, 4.896, 1.094, 0]]) {
      band(slate, 0, y, w + 0.133, h + 0.129, 0.123, f * 0.5);
      quad(relief, x, y, z + f * 0.568, w, h, f > 0 ? 0 : pi, 1, 0.489, 0, row + 0.0055);
    }
    band(lamp, 0, 6.61, 4.82, 0.031, 0.079, f * 0.598);
    band(lamp, 0, 4.698, 3.28, 0.046, 0.053, f * 0.62);
    for (let k = -6; k <= 6; k++) band(slate, k * 0.492, 8.273, 0.189, 0.145, 0.204, f * 0.61);
  }
  const roof = (h: number, half: number, depth: number) => {
    band(slate, 0, h, half * 2, 0.217, depth * 2);
    for (const f of [-1, 1]) {
      const face = new T.BoxGeometry(half * 2, 0.139, depth * 1.119);
      put(face.rotateX(f * 0.436).translate(x, h + 0.26, z + f * depth * 0.5), slate);
      for (let i = -Math.floor(half / 0.241); i <= Math.floor(half / 0.241); i++) {
        put(new T.CylinderGeometry(0.064, 0.072, depth * 1.18, 6)
          .rotateX(pi / 2 + f * 0.436).translate(x + i * 0.241, h + 0.368, z + f * depth * 0.5), ash);
      }
      for (let j = 0; j < 4; j++) {
        band(j === 3 ? pale : slate, f * (half - 0.452 + j * 0.146), h + 0.59 + 0.092 * j, 0.266, 0.199, 0.318);
      }
    }
    band(pale, 0, h + 0.589, 2 * half - 0.806, 0.161, 0.296);
  };
  roof(8.627, 3.862, 0.961);
  band(stone, 0, 9.516, 3.881, 1.381, 0.718);
  band(pale, 0, 9.944, 4.4, 0.205, 0.987);
  for (let i = -3; i <= 3; i++) {
    band(ash, i * 0.514, 9.576, 0.338, 0.42, 0.817);
    band(slate, i * 0.514, 9.589, 0.186, 0.26, 0.863);
  }
  roof(10.196, 2.525, 0.851);
  pool(x, 0.019, z, 7.06, 5.9, '#efa257');
}
