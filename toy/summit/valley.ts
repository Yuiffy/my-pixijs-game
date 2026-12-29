import * as T from 'three';
import {
  dice,
  smooth,
  trails,
  grove,
  land,
  ground,
  half,
  spine,
  Growth,
  trailDistance,
  onBridge,
  court,
} from './island';
import { Batch, pigment, blend, tint, tau, Weather, V } from './paint';

const { sin, min, cos, abs, floor } = Math;
const hue = (x: number, z: number, y: number, stone: boolean) => {
  const v = sin(x * 0.25) + sin(z * 0.16 - x * 0.11) + cos(x * 0.4 + z * 0.37) * 0.4;
  if (stone || y < 3.8) {
    return y < 2.5 ? 0xe6d9ab : blend(0x667386, 0xab9580, 0.43 + v * 0.2);
  }
  const shade = 0.48 + v * 0.17;
  let c = blend(0x69b453, 0xcddd59, shade);
  c = blend(c, blend(0x33865d, 0x98c257, shade), smooth(176, 234, z));
  c = blend(c, blend(0xc77b40, 0xf6bf57, shade), smooth(363, 392, z));
  return blend(c, blend(0xc3dcea, 0xf9f7ed, shade), smooth(522, 550, z + v * 6));
};

function atlas(scale: number) {
  const img = document.createElement('canvas');
  img.width = 256 * scale;
  img.height = 768 * scale;
  const ctx = img.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  ctx.translate(128, 40);
  ctx.fillStyle = 'rgb(255,255,172)';
  ctx.fillRect(-128, -40, 256, 768);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'multiply';
  const rand = dice(773);
  for (const [i, a] of trails.entries()) {
    ctx.beginPath();
    ctx.moveTo(a[0].x, a[0].z);
    for (let j = 1; j < a.length; j++) {
      const m = a[j];
      const end = a[j + 1];
      if (end) {
        ctx.quadraticCurveTo(m.x, m.z, (end.x + m.x) * 0.5, (end.z + m.z) * 0.5);
      } else {
        ctx.lineTo(m.x, m.z);
      }
    }
    for (let w = 0; w < 4; w++) {
      ctx.lineWidth = (i === 0 ? 6.3 : 3.7) - w * (i ? 0.55 : 0.69);
      ctx.strokeStyle = `rgba(255, 0, 255, ${0.19 + 0.19 * w})`;
      ctx.stroke();
    }
  }
  const oval = (x: number, z: number, w: number, h: number, a: number, col: string) => {
    ctx.beginPath();
    ctx.ellipse(x, z, w, h, a, 0, tau);
    ctx.fillStyle = col;
    ctx.fill();
  };
  for (let i = 0; i < 26500; i++) {
    const x = rand() * 192 - 96;
    const z = rand() * 726 - 22;
    oval(x, z, rand() * 0.6 + 0.13, rand() * 0.18 + 0.1, rand() * 3.1, 'rgba(246,255,60,.38)');
    if (rand() < 0.22 && trailDistance(x, z) < 0.45) {
      oval(x, z, 0.4, 0.46, 1, 'rgba(255,0,255,.68)');
    }
  }
  for (const [x, z, r] of [
    [0, 0, 6.5],
    [-16, 130, 4.9],
    [0, 680, 5.8],
    [5, 484, 5.4],
  ]) {
    oval(x, z, r, r * 0.89, 0.28, 'rgba(255,0,255,.7)');
  }
  function shadow(x: number, z: number, radius: number, length: number, opacity: number) {
    for (let j = 0; j < 3; j++) {
      const f = 1 - j * 0.14;
      oval(
        x + length * 0.57,
        z + length * 0.29,
        (radius + length * 0.74) * f,
        radius * f,
        0.47,
        `rgba(0,255,255,${opacity})`,
      );
    }
  }
  for (const g of grove) {
    const size = g.kind === 'stone' || g.kind === 'shrub' ? 1.1 : 2.35;
    shadow(g.x, g.z, g.scale * size, g.scale * (size <= 1.1 ? 0.75 : 4.7), 0.23);
    shadow(g.x, g.z, g.scale * 0.96, 0.4, 0.27);
  }
  for (const [x, z, r, h] of [
    [-22, 134, 4, 10],
    [14, 309, 4, 4],
    [-8, 0, 3, 2.7],
    [7, 3, 3, 2.7],
    [7, 686, 4.9, 19],
    [13, 598, 3, 3],
    [-22, 499, 2, 2],
    [7, 517, 2, 2],
    [33, 497, 2, 2],
  ]) {
    shadow(x, z, r, h, 0.27);
  }
  const tex = new T.CanvasTexture(img);
  tex.flipY = false;
  tex.anisotropy = 4;
  return tex;
}
function tree(b: Batch, g: Growth) {
  const { x, z, scale: s, tint: t, kind } = g;
  const y = land(x, z) - 0.17;
  const snow = z > 534;
  if (kind === 'stone') {
    b.oval(x, y, z, s * 1.27, s * 1.23, s * 1.03, blend(0x647080, 0xac9d8d, t), 6, 3, 0.23, t - 0.5);
    if (snow) {
      b.oval(x, y + s * 0.76, z, s * 1.08, s * 0.51, s * 0.86, 0xe6f4fa, 6, 3, 0.16);
    }
    return;
  }
  if (kind === 'shrub') {
    const c = snow ? 0xbbd9d8 : z > 382 ? 0xe56f25 : blend(0x408b57, 0x91c437, t);
    b.oval(x, y + s * 0.35, z, s * 0.86, s * 0.79, s * 0.78, c, 5, 4, 0.18);
    b.oval(x + s * 0.69, y + s * 0.28, z + s * 0.17, s * 0.65, s * 0.54, s * 0.57, tint(c, 1.1), 5, 3, 0.21);
    return;
  }
  const tall = kind === 'fir' && !snow;
  b.pole(x, y - 0.7, z, 5.8 * s, 0.37 * s, 0.2 * s, kind === 'maple' ? 0x6b3b35 : 0x815140, 6);
  if (kind === 'maple') {
    const c = blend(0xd83927, 0xffb126, t);
    for (let i = 0; i < 4; i++) {
      const a = i * 2.1 + t;
      const dx = s * sin(a) * 1.61;
      const dz = s * cos(a) * 1.61;
      const h = (3.15 + i * 0.66) * s;
      b.tube([x, y + h * 0.48, z], [x + dx, y + h, z + dz], 0.17 * s, 0.09 * s, 0x6f4833, 4);
      b.oval(x + dx, y + h, z + dz, 2.02 * s, 1.4 * s, 2 * s, tint(c, 0.88 + i * 0.055), 6, 3, 0.19);
    }
    b.oval(x, y + 6 * s, z, s * 2.33, s * 1.54, s * 2.29, tint(c, 1.12), 7, 4, 0.23);
  } else {
    const c = snow ? blend(0x26566b, 0x398771, t) : tall ? blend(0x155a54, 0x34815b, t) : blend(0x199370, 0x78b752, t);
    const k = tall ? 1.45 : 1;
    for (let j = 0; j < 3; j++) {
      const r = (2.21 - j * 0.41) * s;
      const bottom = y + (1.17 + 1.56 * j * k) * s;
      const h = s * (3.2 + j * 0.06) * k;
      const center: V = [x, bottom + h * 0.5, z];
      const tip: V = [x + s * (t - 0.5) * 0.83, bottom + h, z];
      const edge = (i: number, f: number): V => {
        const a = (i / 9) * tau + j * 0.41 + t;
        const rr = r * (1.03 + 0.16 * sin(i * 2.5 + j)) * (1 - f);
        return [x + sin(a) * rr, bottom + h * f + 0.18 * r * sin(i * 3 + j * 7), z + cos(a) * rr];
      };
      for (let m = 0; m < 9; m++) {
        const l = (m + 1) % 9;
        b.tri(edge(l, 0), edge(m, 0), tip, tint(c, 0.88 + 0.13 * j + 0.05 * sin(m)), center);
        b.tri(edge(m, 0), edge(l, 0), [x, bottom + 0.16 * s, z], tint(c, 0.72), center);
        if (snow) {
          b.tri(edge(l, 0.14), edge(m, 0.14), [tip[0], tip[1] + s * 0.2, z], 0xeef6ff, center);
        }
      }
    }
  }
}
function patch(b: Batch, x: number, z: number, rand: () => number) {
  const y = ground(x, z);
  const fall = z > 383;
  const color = fall
    ? blend(0xb36b25, 0xeeb933, rand())
    : z < 172
      ? blend(0x58a837, 0xc2d64d, rand())
      : blend(0x37824c, 0x99c650, rand());
  const h = 0.19 + rand() * 0.39;
  for (let i = 0; i < 4; i++) {
    const px = x + (rand() - 0.5) * 0.48;
    const pz = z + (rand() - 0.5) * 0.49;
    const w = rand() * 0.048 + 0.047;
    b.tri(
      [px - w, y - 0.096, pz - w],
      [px + w, y - 0.096, pz + w],
      [px + (rand() - 0.31) * 0.4, y + h * rand() + 0.11, pz + rand() * 0.21],
      tint(color, 0.78),
      undefined,
      tint(color, 1.23),
    );
  }
  if (!fall && rand() < (z < 155 ? 0.32 : 0.13)) {
    const dye = [0xfff8ed, 0xf8d356, 0xf4f8ff, 0xf88fa5, 0x9866e8][floor(rand() * 5)];
    const tip: V = [x + 0.08, y + h + 0.21, z + 0.02];
    b.tri([x - 0.029, y - 0.07, z], [x + 0.029, y - 0.07, z + 0.03], tip, 0x418744);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      const px = tip[0] + cos(a) * 0.146;
      const pz = tip[2] + sin(a) * 0.146;
      const py = tip[1] + 0.05 + (pz - z) * 0.52;
      b.tri(tip, [px - sin(a) * 0.079, py, pz + cos(a) * 0.079], [px + sin(a) * 0.079, py, pz - cos(a) * 0.079], dye);
    }
    b.tri([x, tip[1] + 0.014, z], [x + 0.15, tip[1] + 0.014, z], [x + 0.07, tip[1] + 0.09, z + 0.08], 0xffb821);
  }
}
export interface Chunk {
  model: T.Mesh;
  x: number;
  z: number;
  tier: number;
}
export function buildValley(parent: T.Scene, u: Weather, small: boolean) {
  const rand = dice(4341);
  const tex = atlas(small ? 2 : 4);
  const earth = pigment(u, 'earth', tex);
  const green = pigment(u, 'grass');
  const standard = pigment(u, 'cover');
  const chunks: Chunk[] = [];
  const section = 48;
  const unit = small ? 2 : 1.5;
  for (let z = -40; z < 728; z += section) {
    for (let x = -120; x < 120; x += section) {
      const add = (b: Batch, material: T.Material, tier: number) => {
        if (!b.xyz.length) {
          return;
        }
        const model = b.mesh(material, parent);
        model.geometry.computeBoundingSphere();
        chunks.push({ model, x: x + 24, z: z + 24, tier });
      };
      const b = new Batch();
      const edge = (px: number, pz: number): V => [px, land(px, pz), pz];
      for (let i = x; i < x + section; i += unit) {
        for (let j = z; j < z + section; j += unit) {
          const a = edge(i, j);
          const left = edge(i, j + unit);
          const right = edge(i + unit, j);
          const top = edge(i + unit, j + unit);
          const m = min(a[1], left[1], right[1], top[1]);
          const big = Math.max(a[1], left[1], right[1], top[1]);
          if (big < -1) {
            continue;
          }
          const c = hue(i, j, m, big - m > unit * 1.32);
          b.tri(a, left, right, tint(c, 0.983 + rand() * 0.034));
          b.tri(left, right, top, tint(c, 0.98 + rand() * 0.04));
        }
      }
      add(b, earth, 0);
      const wood = new Batch(small);
      for (const g of grove) {
        if (g.x >= x && g.x < x + section && g.z >= z && g.z < z + section) {
          tree(wood, g);
        }
      }
      add(wood, standard, 1);
      const grass = new Batch();
      for (let j = 0; j < (small ? 640 : 1570); j++) {
        const px = x + rand() * section;
        const pz = z + rand() * section;
        if (abs(px - court.x) < court.length + 0.7 && abs(pz - court.z) < court.width + 0.74) {
          continue;
        }
        if (
          pz > 536 ||
          pz < -12 ||
          (pz > 153 && pz < 206) ||
          abs(px - spine(pz)) > half(pz) - 15 ||
          trailDistance(px, pz) < 0.25
        ) {
          continue;
        }
        if (sin(px * 0.4 + pz * 0.75) + cos(px * 0.15 - pz * 0.12) < -1) {
          continue;
        }
        patch(grass, px, pz, rand);
      }
      add(grass, green, 2);
      // Little scree and grass tufts on the bright path keep it readable in motion.
      const grit = new Batch();
      for (let j = 0; j < 480; j++) {
        const px = x + rand() * section;
        const pz = z + rand() * section;
        const path = trailDistance(px, pz);
        if (onBridge(px, pz) || pz < -12 || path > 1.25 || path < -2) {
          continue;
        }
        const s = rand() * 0.15 + 0.045;
        const y = land(px, pz);
        grit.oval(
          px,
          y + 0.007,
          pz,
          s * 1.3,
          0.05,
          s,
          pz > 523 ? 0xc2d8eb : blend(0xe0ac69, 0xffe7aa, rand()),
          4,
          2,
          0.25,
        );
      }
      add(grit, standard, 2);
    }
  }
  return { chunks, tex };
}
