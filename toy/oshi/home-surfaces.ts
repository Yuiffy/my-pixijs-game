import * as T from 'three';
import { paint } from './materials';
import { random } from './world';
import type { Save } from './game';
import { palette } from './home-atmosphere';

export const flooring = ['原木', '拼花', '水磨石', '榻榻米'];
export const wallcoverings = ['素漆', '桂枝', '织锦', '星芒'];
type Ink = CanvasRenderingContext2D;
function parquet(c: Ink, n: number) {
  const rnd = random(1785);
  c.fillStyle = '#b3987e';
  c.fillRect(0, 0, n, n);
  const size = n / 4;
  // Quartered parquet. Wood pores run with the cut of each stave.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.save();
      c.translate((i + 0.5) * size, (j + 0.5) * size);
      if ((i + j) % 2) c.rotate(Math.PI / 2);
      c.translate(-size / 2, -size / 2);
      const w = size / 4;
      for (let k = 0; k < 4; k++) {
        const x = w * k;
        const pink = 183 + rnd() * 54;
        c.fillStyle = `rgb(${pink + 18},${pink},${pink - 21})`;
        c.fillRect(x + 1.2, 1, w - 1.7, size - 2);
        c.fillStyle = '#ffefd8';
        c.fillRect(x + 1.6, 1.3, 1.7, size - 2.6);
        for (let r = 0; r < 55; r++) {
          const a = x + 2 + rnd() * (w - 5);
            const b = rnd() * size;
          const d = Math.min(size - b, 11 + rnd() * 210);
          c.strokeStyle = rnd() < 0.5 ? '#69391c21' : '#fff8e238';
          c.lineWidth = rnd() * 2 + 0.4;
          c.beginPath();
          c.moveTo(a, b);
          c.bezierCurveTo(
            a + Math.sin(i + a * 0.132) * 3,
            b + d * 0.36,
            a + Math.sin(a * 0.17) * 2,
            b + d * 0.65,
            a,
            b + d,
          );
          c.stroke();
        }
      }
      c.restore();
    }
}
function terrazzo(c: Ink, n: number) {
  const rnd = random(449);
  c.fillStyle = '#eee8db';
  c.fillRect(0, 0, n, n);
  const chips = ['#faf7f2', '#dfdbd0', '#abbabb', '#ccaa8d', '#766f68', '#89a69f', '#fefefd', '#c0b3ab'];
  for (let i = 0; i < 14460; i++) {
    const r = 0.34 + rnd() ** 2.5 * 5.89;
    const x = rnd() * n;
      const y = rnd() * n;
    c.beginPath();
    c.fillStyle = chips[Math.floor(rnd() * chips.length)];
    c.globalAlpha = 0.423 + rnd() * 0.416;
    for (let j = 0; j < 6; j++) {
      const a = ((j + 0.38 * rnd()) * Math.PI) / 3;
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * (rnd() + 0.46));
    }
    c.closePath();
    c.fill();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#978f85';
    c.fillRect((i * n) / 4, 0, 1.34, n);
    c.fillRect(0, (i * n) / 4, n, 1.34);
    c.fillStyle = '#fff';
    c.fillRect((i * n) / 4 + 1.6, 0, 0.94, n);
    c.fillRect(0, (i * n) / 4 + 1.6, n, 0.94);
  }
}
function reed(c: Ink, n: number) {
  const rnd = random(867);
  c.fillStyle = '#7f8460';
  c.fillRect(0, 0, n, n);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
      const x = (i * n) / 2;
        const y = (j * n) / 4;
      c.fillStyle = '#414e43';
      c.fillRect(x + 1, y + 1, n / 2 - 2, n / 4 - 2);
      c.fillStyle = '#cfb77b';
      c.fillRect(x + 2, y + 6, n / 2 - 4, n / 4 - 12);
      for (let t = 0; t < n / 2; t += 4) {
        const light = Math.floor(rnd() * 24);
        c.fillStyle = `rgb(${225 + light},${211 + light},${165 + light})`;
        c.fillRect(x + t, y + 9, 3.3, n / 4 - 18);
        for (let k = 1; k < 12; k++) {
          c.fillStyle = (t / 4 + k) % 2 ? '#6a583642' : '#fcf7ca66';
          c.fillRect(x + t, y + 11 + 19 * k, 3.3, 3);
        }
      }
    }
}
function paper(k: number) {
  const pattern = paint(512, 512, (c, n) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, n, n);
    if (!k) return;
    const rnd = random(262);
    for (let i = 0; i < 8310; i++) {
      c.fillStyle = '#81521f0f';
      c.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 17, 0.9);
    }
    if (k === 1) {
      for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) {
          c.save();
          c.translate(i * 256 + 104, j * 256 + (i % 2 ? 64 : 187));
          c.rotate((j % 2 ? -0.38 : 0.24) + (i % 2 ? 0.62 : -0.271));
          c.strokeStyle = '#6473433a';
          c.lineWidth = 2.71;
          c.beginPath();
          c.moveTo(0, 122);
          c.bezierCurveTo(-21, 13, 24, -9, 0, -91);
          c.stroke();
          for (let t = 0; t < 6; t++) {
            const sign = t % 2 ? 1 : -1;
            c.save();
            c.translate(8 * Math.cos(t), 107 - 31 * t);
            c.scale(sign, 1);
            c.fillStyle = t % 3 ? '#7c956335' : '#37684838';
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(6, -51, 47, -29, 59, -64);
            c.bezierCurveTo(56, -16, 25, -13, 0, 0);
            c.fill();
            for (let b = 0; b < 5; b++) {
              c.fillStyle = '#bb842158';
              c.beginPath();
              c.arc(5 + 8 * Math.cos(b * 1.26), -14 + 8 * Math.sin(b * 1.26), 3.95, 0, Math.PI * 2);
              c.fill();
            }
            c.restore();
          }
          c.restore();
        }
    } else if (k === 2) {
      c.lineWidth = 2.2;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 16; j++) {
          c.save();
          c.translate(i * 64 + (j % 2 ? 32 : 0), j * 32);
          c.fillStyle = '#fffbf5';
          c.beginPath();
          c.arc(0, 0, 32, Math.PI, 2 * Math.PI);
          c.fill();
          for (const r of [10, 17, 24, 31]) {
            c.strokeStyle = r === 24 ? '#8d674a64' : '#594d5241';
            c.beginPath();
            c.arc(0, 0, r, Math.PI, 2 * Math.PI);
            c.stroke();
          }
          c.restore();
        }
    } else {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          c.save();
          c.translate(i * 128 + 32, j * 128 + 34);
          c.beginPath();
          for (let b = 0; b < 16; b++) {
            const a = (b * Math.PI) / 8;
              const d = b % 2 ? 6 : b % 4 ? 13 : 30;
            c.lineTo(d * Math.cos(a), d * Math.sin(a));
          }
          c.closePath();
          c.fillStyle = '#c38c4173';
          c.fill();
          c.fillStyle = '#42566873';
          c.beginPath();
          c.arc(64, 64, 4.6, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#ae854734';
          c.lineWidth = 1.35;
          c.beginPath();
          c.moveTo(-64, -64);
          c.lineTo(64, 64);
          c.moveTo(64, -64);
          c.lineTo(-64, 64);
          c.stroke();
          c.restore();
        }
    }
  });
  return periodic(pattern);
}
function periodic(t: T.CanvasTexture) {
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 6;
  return t;
}
// Convert world units to UV in the vertex pass once. Adjacent boxes keep
// their grain direction and motif size, even across instanced partitions.
function mapping(m: T.MeshStandardMaterial, wall: boolean) {
  m.customProgramCacheKey = () => (wall ? 'oshi-wall-44' : 'oshi-board-44');
  const uv = wall ? 'vec2(v.x+v.z,v.y)*.572' : 'v.xz*.256';
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      [
        '#include <project_vertex>',
        '#ifdef USE_MAP',
        '{vec4 v=vec4(transformed,1.0);',
        '#ifdef USE_INSTANCING',
        'v=instanceMatrix*v;',
        '#endif',
        'v=modelMatrix*v;',
        `vMapUv=${uv};}`,
        '#endif',
      ].join('\n'),
    );
  };
}
export function surfaces(floor: T.MeshStandardMaterial, wall: T.MeshStandardMaterial) {
  const walls = [paper(0)];
    const floors = [floor.map!];
  [wall.map] = walls;
  mapping(floor, false);
  mapping(wall, true);
  let before = -1;
  return (s: Save) => {
    const f = s.homeFloor;
      const a = s.homeWall;
    const key = s.homeFinish * 16 + f * 4 + a;
    if (before === key) return;
    before = key;
    floors[f] ??= periodic(paint(1024, 1024, [parquet, terrazzo, reed][f - 1]));
    walls[a] ??= paper(a);
    floor.map = floors[f];
    wall.map = walls[a];
    floor.roughness = [0.65, 0.53, 0.396, 0.92][f];
    floor.normalScale.setScalar([0.174, 0.087, 0.043, 0.109][f]);
    const p = palette[s.homeFinish];
    floor.color.set([p[4], p[4], '#eee9df', '#efe1b9'][f]);
    wall.color.set(p[0]);
  };
}
