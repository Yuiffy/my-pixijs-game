import * as T from 'three';
import { random, type Solid } from './world';
import { basic, paint, sign, std } from './materials';
import type { mall } from './mall';

// Coordinates run in the same direction as district.ts, south is the river facade.
export function dongmen(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const randomBrick = random(1382);
  const stone = paint(1024, 512, (c, w, h) => {
    c.fillStyle = '#453e39';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) {
      for (let i = -1; i < 10; i++) {
        const x = (i + (y % 2) * 0.5) * 102.4;
        const light = 97 + Math.floor(74 * randomBrick());
        c.fillStyle = `rgb(${light + 10},${light + 7},${light + randomBrick() * 12})`;
        c.fillRect(x + 1, y * 32 + 1, 100.4, 30);
        c.fillStyle = '#ffe9b675';
        c.fillRect(x + 2, y * 32 + 1, 98, 2);
        c.fillStyle = '#291a183b';
        c.fillRect(x + 2, y * 32 + 28, 98, 3);
      }
    }
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 2 ? '#2a150f14' : '#f6f2e71c';
      c.fillRect(randomBrick() * w, randomBrick() * h, randomBrick() ** 3 * 34 + 1, randomBrick() * 7);
    }
    const data = c.getImageData(0, 0, w, h);
    for (let i = 0; i < data.data.length; i += 4) {
      const n = randomBrick() * 56 - 28;
      for (let j = 0; j < 3; j++) data.data[i + j] += n;
    }
    c.putImageData(data, 0, 0);
  });
  stone.wrapS = T.RepeatWrapping;
  stone.wrapT = T.RepeatWrapping;
  const masonry = new T.MeshStandardMaterial({ map: stone, bumpMap: stone, bumpScale: 0.057, roughness: 0.93 });
  const coping = std('#a19684');
  const oak = std('#492324');
    const cinnabar = std('#912b24');
    const tile = std('#3b404a');
    const rim = std('#66717e');
  const brass = std('#bb8642');
    const amber = basic('#ffb856');
    const silk = basic('#fa4230');
  const gate = basic('#ffeddc', sign('東 門', '#f5f3da', '#282322', 384, 192));
  const board = basic('#fff5de', sign('東 門 樓', '#ffce71', '#321c17', 640, 192));
  const pi = Math.PI;
  function blocks(x: number, y: number, z: number, w: number, h: number, d: number) {
    const geo = new T.BoxGeometry(w, h, d).translate(x, y, z);
    const p = geo.attributes.position;
      const n = geo.attributes.normal;
      const { uv } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = n.getX(i) ? p.getZ(i) : p.getX(i);
      const v = n.getY(i) ? p.getZ(i) : p.getY(i);
      uv.setXY(i, u / 7.8, v / 3.9);
    }
    put(geo, masonry);
  }
  // The voussoirs have a matching short vault inside the portal.
  const cx = 113;
    const cz = 100.5;
  const arc = new T.Shape();
  arc.moveTo(-2.4, 3.91);
  arc.lineTo(-2.4, 1.46);
  for (let i = 0; i <= 32; i++) arc.lineTo(-2.4 * Math.cos((i * pi) / 32), 1.46 + 2.4 * Math.sin((i * pi) / 32));
  arc.lineTo(2.4, 3.91);
  arc.closePath();
  put(new T.ExtrudeGeometry(arc, { depth: 9, bevelEnabled: false }).translate(cx, 0, 96), masonry);
  for (let i = 0; i < 25; i++) {
    const a = ((i + 0.5) * pi) / 25;
    for (const side of [-1, 1]) put(
        new T.BoxGeometry(0.318, 0.35, 0.2)
          .rotateZ(a - pi / 2)
          .translate(cx + 2.56 * Math.cos(a), 1.46 + 2.56 * Math.sin(a), cz + side * 4.51),
        i % 3 === 1 ? coping : masonry,
      );
  }
  for (const side of [-1, 1]) {
    const front = side === 1 ? 0 : pi;
    for (const x of [110.46, 115.54]) cube(coping, x, 0.73, cz + 4.5 * side, 0.32, 1.46, 0.24);
    cube(oak, cx, 4.67, cz + 4.53 * side, 1.75, 0.83, 0.16);
    quad(gate, cx, 4.67, cz + 4.62 * side, 1.68, 0.76, front);
    cube(coping, cx, 4.97, cz + 4.45 * side, 19, 0.1, 0.43);
    blocks(cx, 4.73, cz + 4.4 * side, 19, 0.46, 0.24);
    for (const x of [100, 106, 113, 120, 126]) {
      pool(x, 0.03, cz + side * 4.9, 8, 5, '#ff9832');
      cube(amber, x, 0.18, cz + 4.72 * side, 0.61, 0.1, 0.2);
    }
  }
  // Both stairs are traversable from the side, with a narrow foot light along each stringer.
  for (const [x, z, dir] of [
    [95, 84, 1],
    [134, 117, -1],
  ]) {
    for (const dx of [-2.45, 2.45]) {
      for (let i = 0; i <= 6; i++) cube(coping, x + dx, i * 0.75 + 0.41, z + dir * i * 2, 0.2, 0.85, 0.21);
      for (const y of [0.76, 0.22]) put(
          new T.BoxGeometry(0.18, 0.13, 12.9)
            .rotateX(-dir * Math.atan(0.375))
            .translate(x + dx, y + 2.25, z + dir * 6),
          y > 0.3 ? oak : amber,
        );
    }
  }
  // Sweep the roof from ridge to eave. Apron and tile ribs share the same surface.
  function roof(w: number, d: number, y: number, rise: number, hip: number) {
    function point(u: number, v: number, side: number) {
      return new T.Vector3(
        cx + u * (w - hip * (1 - v)),
        y + rise * (1 - v) ** 1.86 + 1.62 * Math.abs(u) ** 7 * v ** 2,
        cz + side * v * d,
      );
    }
    function line(path: T.Vector3[], r: number, m: T.Material) {
      put(new T.TubeGeometry(new T.CatmullRomCurve3(path), path.length - 1, r, 5, false), m);
    }
    const N = 64;
      const K = 9;
    const sheet = tile.clone();
    sheet.side = T.DoubleSide;
    for (const side of [-1, 1]) {
      const g = new T.PlaneGeometry(1, 1, N, K);
      const p = g.attributes.position;
      for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
          const q = point((2 * i) / N - 1, j / K, side);
          p.setXYZ(j * (N + 1) + i, q.x, q.y, q.z);
        }
      g.computeVertexNormals();
      put(g, sheet);
      for (let i = 0; i <= N; i++) line(
          Array.from({ length: K + 1 }, (_, j) => point((2 * i) / N - 1, j / K, side)),
          i === 0 || i === N ? 0.135 : 0.057,
          rim,
        );
      const edge = Array.from({ length: N + 1 }, (_, i) => point((2 * i) / N - 1, 1, side));
      line(edge, 0.13, oak);
      line(
        edge.map((q) => q.clone().add(new T.Vector3(0, -0.136, 0))),
        0.045,
        amber,
      );
      const endPanel = new T.PlaneGeometry(1, 1, 10, K);
      for (let j = 0; j <= K; j++) for (let i = 0; i <= 10; i++) {
          const v = j / K;
          const a = point(side, v, 1);
          endPanel.attributes.position.setXYZ(
            j * 11 + i,
            a.x,
            a.y - 1.62 * v * v * (1 - Math.abs(i / 5 - 1) ** 5),
            cz + v * d * (i / 5 - 1),
          );
        }
      endPanel.computeVertexNormals();
      put(endPanel, sheet);
      for (const f of [-1, 1]) {
        const tip = point(f, 1, side);
        line(
          [
            [0, 0],
            [0.23, 0.33],
            [0.24, 0.68],
            [0.09, 0.92],
            [-0.11, 0.81],
          ].map(([x, h]) => tip.clone().add(new T.Vector3(f * x, h, side * x * 0.6))),
          0.085,
          brass,
        );
      }
    }
    cube(tile, cx, y + rise + 0.09, cz, 2 * (w - hip) + 0.5, 0.31, 0.36);
    for (const f of [-1, 1]) for (let i = 0; i < 4; i++) cube(brass, cx + f * (w - hip - 0.23 * i), y + rise + 0.32, cz, 0.11, 0.96 - i * 0.22, 0.15);
  }
  roof(11.5, 6.4, 8.75, 2.76, 3.55);
  roof(8.56, 4.34, 12.96, 2.23, 2.44);

  cube(oak, cx, 8.87, cz, 18.4, 0.34, 9.8);
  const lattice = basic(
    '#ffffff',
    paint(256, 384, (c, w, h) => {
      c.fillStyle = '#351914';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) {
          c.fillStyle = (i + j) % 3 ? '#b47850' : '#976143';
          c.fillRect(i * 48 + 12, j * 40 + 9, 43, 34);
        }
    }),
  );
  cube(cinnabar, cx, 11.76, cz, 13.6, 2.92, 6.2);
  for (const side of [-1, 1]) {
    const z = cz + side * 3.14;
    const a = side === 1 ? 0 : pi;
    cube(cinnabar, cx, 8.34, cz + side * 3.1, 17, 0.51, 0.45);
    for (let i = -5; i <= 5; i++) quad(lattice, cx + i * 1.18, 11.95, z, 1.04, 2.14, a);
    quad(board, cx, 12.12, z + side * 0.07, 3.84, 1.13, a);
    for (const x of [107, 113, 119]) {
      const dz = cz + side * 3.63;
      cube(brass, x, 7.94, dz, 0.065, 0.72, 0.066);
      put(new T.SphereGeometry(0.48, 16, 12).scale(1, 0.86, 1).translate(x, 7.57, dz), silk);
      cube(amber, x, 7.08, dz, 0.16, 0.46, 0.16);
      pool(x, 4.52, dz, 6, 5, '#ff7225');
    }
  }
  return ({ x, y, z, w, h, d, type }: Solid) => {
    if (type === 'rampart') blocks(x, y + h * 0.5, z, w, h, d);
    else if (type === 'merlon') {
      blocks(x, y + 0.33, z, w, 0.66, d);
      for (let i = 0.6; i < w; i += 1.6) blocks(x - w / 2 + i, y + 0.82, z, 0.97, 0.34, d + 0.06);
      cube(coping, x, y + 0.66, z, w, 0.06, d + 0.1);
    } else if (type === 'lacquer') {
      put(new T.CylinderGeometry(0.241, 0.27, h, 16).translate(x, y + h / 2, z), cinnabar);
      cube(coping, x, y + 0.25, z, 0.7, 0.5, 0.7);
      for (const v of [0.51, 3.41]) put(new T.CylinderGeometry(0.29, 0.29, 0.08, 16).translate(x, y + v, z), brass);
      for (let i = 0; i < 3; i++) cube(oak, x, y + 3.52 + i * 0.21, z, 0.8 + i * 0.4, 0.19, 0.35, i === 1 ? pi / 2 : 0);
    } else if (type !== 'pavilion') return false;
    return true;
  };
}
