import * as T from "three";
import { box, half, pi, plane, vec, fixed } from "./art";
import {
  coal,
  cord,
  dice,
  grain,
  pick,
  range,
  surface,
  unlit,
} from "./reunionCraft";

function curved(t: number, n = 0.51) {
  return Math.sign(t) * Math.abs(t) ** n;
}
export function cushionForm(w: number, h: number, d: number) {
  const g = new T.SphereGeometry(0.5, 24, 14);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const u = 2 * pos.getX(i);
    const v = 2 * pos.getY(i);
    const t = 2 * pos.getZ(i);
    const dent =
      0.97 -
      0.03 * Math.cos(t * 31 + u * 8) * Math.abs(u) ** 2 -
      0.06 * Math.cos(u * 19 + t * 6) * t * t;
    const n = curved(v, 0.68) * dent + 0.021 * Math.sin(u * 13 + t);
    pos.setXYZ(
      i,
      curved(u, 0.49) * w * 0.5,
      n * h * 0.5,
      curved(t, 0.52) * d * 0.5,
    );
  }
  g.computeVertexNormals();
  // The spherical UV seam still belongs to a single piece of fabric.
  // Smooth the duplicated boundary vertices after sculpting the cushion.
  const normals = g.getAttribute("normal");
  const { widthSegments: n, heightSegments: hRows } = g.parameters;
  const a = new T.Vector3();
  const b = new T.Vector3();
  for (let j = 0; j <= hRows; j++) {
    const first = j * (n + 1);
    if (j === 0 || j === hRows) {
      for (let i = 0; i <= n; i++) {
        normals.setXYZ(first + i, 0, j === 0 ? 1 : -1, 0);
      }
    } else {
      a.fromBufferAttribute(normals, first);
      b.fromBufferAttribute(normals, first + n);
      a.add(b).normalize();
      normals.setXYZ(first, a.x, a.y, a.z);
      normals.setXYZ(first + n, a.x, a.y, a.z);
    }
  }
  return g;
}
export function cushion(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  ry = 0,
  rx = 0,
  rz = 0,
  piping = 0,
) {
  const g = cushionForm(w, h, d);
  g.rotateZ(rz);
  g.rotateX(rx);
  g.rotateY(ry);
  g.translate(x, y, z);
  fixed(g, c, 5);
  if (piping) {
    const upright = h > d;
    const seam = Array.from({ length: 25 }, (_, j) => {
      const a = (j * pi) / 12;
      const p = vec(
        curved(Math.sin(a), 0.49) * w * 0.502,
        upright ? curved(Math.cos(a), 0.68) * h * 0.492 : 0,
        upright ? 0 : curved(Math.cos(a), 0.52) * d * 0.502,
      ).applyEuler(new T.Euler(rx, ry, rz, "YXZ"));
      return [x + p.x, y + p.y, z + p.z];
    });
    cord(0.0037, piping, seam, 32);
  }
}
export function duvet(x: number) {
  const sheet = (u: number, v: number, dy = 0) => {
    const sx = u * 2 - 1;
    const edge = Math.abs(sx);
    const sideRoll = Math.max(0, edge - 0.76);
    const foot = Math.max(0, v - 0.8);
    const swing =
      0.08 * Math.sin(u * 7.5 - 0.6) + 0.069 * Math.cos(9 * u + 1.6);
    const px =
      x +
      sx * 1.123 -
      Math.sign(sx) * sideRoll * 0.56 -
      0.026 * v +
      0.019 * Math.sin(v * 22 + u * 12);
    const pz =
      0.014 -
      v * 1.583 +
      foot * 1.082 +
      swing * (1 - v) * 0.9 +
      0.007 * Math.sin(u * 33.7);
    const ridge =
      0.029 *
      Math.sin(16.32 * u + 3.66 * v + 0.53 * Math.sin(v * 9.7)) *
      (1 - v * 0.59);
    const ridge2 =
      0.021 * Math.cos(u * 38 + v * 5.3 + Math.sin(13 * v)) * (1 - v * 0.87);
    const creases =
      0.009 * Math.sin(63 * u + 18 * v) + 0.007 * Math.sin(24.3 * v + 31 * u);
    const uneven =
      0.041 * Math.exp(-((u - 0.294) ** 2 / 0.028 + (v - 0.31) ** 2 / 0.112));
    const y =
      0.682 +
      dy +
      ridge +
      ridge2 +
      creaseClamp(creases) +
      uneven -
      Math.hypot(sideRoll ** 1.55 * 2.51, foot ** 1.65 * 4.049);
    return vec(px, y, pz);
  };
  const creaseClamp = (t: number) => Math.min(0.009, Math.max(-0.011, t));
  const body = (u: number, v: number) => sheet(u, v);
  surface(52, 36, body, 0x557874, 5, true);
  surface(52, 36, body, 0x415761);
  surface(
    52,
    6,
    (u, v) => sheet(u, v * 0.112, 0.005 + 0.019 * Math.sin(v * pi)),
    0xc6c9a8,
    5,
    true,
  );
  for (const v of [0.017, 0.094, 0.111, 0.724, 0.732, 0.813]) {
    const offset = v > 0.5 ? 0.009 : 0.017;
    const pts = Array.from({ length: 32 }, (_, k) => sheet(k / 31, v, offset).toArray());
    cord(0.004, v > 0.5 ? 0xdbcea6 : 0x39494a, pts, 41);
  }
  for (let j = 0; j <= 3; j++) {
    const u = 0.603 + j * 0.058;
    surface(
      2,
      26,
      (a, b) => sheet(u + a * 0.004, b * 0.88 + 0.12, 0.007),
      0xb5bb99,
      5,
      true,
    );
  }
}
export function rug(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  ry: number,
  red = false,
) {
  const material = unlit(864, 624, (c, W, H) => {
    const primary = red ? "#683029" : "#857463";
    const border = red ? "#421f1d" : "#1d3d3e";
    const stripe = red ? "#bd8652" : "#b19476";
    c.fillStyle = primary;
    c.fillRect(0, 0, W, H);
    const corner = (pad: number, weight: number, color: string) => {
      c.strokeStyle = color;
      c.lineWidth = weight;
      c.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
    };
    corner(12, 22, border);
    corner(21, 4, stripe);
    corner(29, 3, stripe);
    corner(38, 11, border);
    corner(44, 2, stripe);
    if (red) {
      for (let i = -2; i < 22; i++) {
        for (let j = 0; j < 13; j++) {
          const cx = 48 + i * 42 + (j % 2) * 21;
          const cy = 58 + 42 * j;
          if (cx <= 52 || cx >= 816) continue;
          c.save();
          c.translate(cx, cy);
          c.rotate(pi * 0.25);
          c.strokeStyle = "#f7c68959";
          c.lineWidth = 1.3;
          c.strokeRect(-12, -12, 24, 24);
          c.strokeRect(-8, -8, 16, 16);
          c.restore();
        }
      }
    } else {
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 9; i++) {
          const px = 96 + 84 * i;
          const py = 88 + j * 75;
          c.save();
          c.translate(px, py);
          c.scale(1, 0.82);
          c.rotate(pi / 4);
          c.strokeStyle = pick([border, "#8b4d38", border]);
          c.lineWidth = 4;
          c.strokeRect(-23, -23, 46, 46);
          c.fillStyle = "#a7967c";
          c.fillRect(-12, -12, 24, 24);
          c.fillStyle = pick([border, primary, "#a56d54"]);
          c.fillRect(-8, -8, 16, 16);
          c.restore();
        }
      }
    }
    c.lineWidth = 0.55;
    for (let i = 0; i < W; i += 2) {
      c.strokeStyle = i % 4 ? "#f8d19818" : "#1a100d22";
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, H);
      c.stroke();
    }
    for (let j = 0; j < H; j += 1.3) {
      c.fillStyle = dice() > 0.37 ? "#3b232019" : "#b5a5841f";
      c.fillRect(0, j, W, 1.2);
    }
    const g = c.createRadialGradient(
      W * 0.5,
      H * 0.5,
      34,
      W * 0.5,
      H * 0.5,
      W * 0.6,
    );
    g.addColorStop(0, "#100b0800");
    g.addColorStop(0.65, "#130b091d");
    g.addColorStop(1, "#07040374");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    grain(c, W, H, 63000, 0.18);
  });
  box(x, h - 0.007, z, w + 0.017, 0.014, d + 0.017, coal, 5, ry);
  plane(material, x, h + 0.001, z, w, d, ry, 0, -half);
  material.color.setScalar(red ? 0.83 : 0.39);
  if (w < 3.5) {
    for (let j = 0; j < 77; j++) {
      const v = -0.5 + (j + 0.5) / 77;
      for (const s of [-1, 1]) {
        const dx = s * (w * 0.5 + 0.015);
        const dz = d * v;
        box(
          x + dx * Math.cos(ry) + dz * Math.sin(ry),
          h - 0.003,
          z + dz * Math.cos(ry) - dx * Math.sin(ry),
          range(0.044, 0.075),
          0.008,
          0.014,
          0xa4937d,
          5,
          ry + range(-0.08, 0.08),
        );
      }
    }
  }
}
