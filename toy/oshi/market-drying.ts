import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { random, type Solid } from './world';

const pi = Math.PI;

// A single three-tile atlas keeps the thin cuts of peel and the wicker visible
// from above, without one mesh per spice. The lip sits at the jumpable height.
function dryingMat() {
  const image = paint(1152, 384, (ctx) => {
    const rng = random(253);
    const circle = (r: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, pi * 2);
      ctx.fill();
    };
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.translate(192 + k * 384, 192);
      circle(192, '#865329');
      ctx.clip();
      for (let j = -12; j < 12; j++) for (let i = -12; i < 12; i++) {
          ctx.fillStyle = (i + j) % 2 ? '#ba8544' : '#d6a45a';
          ctx.fillRect(i * 16, j * 16, 15, 15);
          ctx.fillStyle = '#ffe19969';
          ctx.fillRect(i * 16 + 2, j * 16 + 2, (i + j) % 2 ? 12 : 2, (i + j) % 2 ? 2 : 12);
        }
      const n = [86, 36, 76][k];
      for (let i = 0; i < n; i++) {
        const a = pi * 2 * rng() + 2.4 * i;
        const r = Math.sqrt(1 - i / n) * 137;
        ctx.save();
        ctx.translate(Math.cos(a) * r, Math.sin(a) * r);
        ctx.rotate(6.28 * rng());
        ctx.shadowColor = '#401b07b0';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 4;
        if (k === 0) {
          ctx.beginPath();
          ctx.moveTo(-38, 1);
          ctx.bezierCurveTo(-21, -3, 16, -21, 33, -10);
          ctx.bezierCurveTo(40, 4, 0, 11, -38, 1);
          ctx.fillStyle = ['#bf1e0d', '#e74512', '#831f14', '#fa5721'][i % 4];
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#769344';
          ctx.fillRect(31, -9, 13, 5);
          ctx.fillStyle = '#ffb553';
          ctx.fillRect(6, -9, 17, 3);
        } else if (k === 1) {
          circle(36, '#d9680f');
          ctx.shadowColor = 'transparent';
          circle(32, '#ffe2a4');
          circle(28, i % 3 === 0 ? '#d98416' : '#fbac31');
          ctx.strokeStyle = '#ffedbd';
          ctx.lineWidth = 2.5;
          for (let j = 0; j < 9; j++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(28, 0);
            ctx.stroke();
            ctx.rotate((2 * pi) / 9);
          }
          circle(4, '#ffefb5');
        } else {
          circle(14, '#7d381f');
          ctx.shadowColor = 'transparent';
          for (let j = 0; j < 8; j++) {
            ctx.rotate(pi / 4);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(14, -6);
            ctx.lineTo(26, 0);
            ctx.lineTo(14, 6);
            ctx.closePath();
            ctx.fillStyle = i % 3 ? '#994627' : '#72351e';
            ctx.fill();
            ctx.fillStyle = '#f6a655';
            ctx.fillRect(10, -1, 9, 3);
          }
        }
        ctx.restore();
      }
      ctx.strokeStyle = '#6a3b22';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 184, 0, pi * 2);
      ctx.stroke();
      ctx.strokeStyle = '#efc57d';
      ctx.lineWidth = 10;
      ctx.setLineDash([25, 5]);
      ctx.stroke();
      ctx.restore();
    }
  });
  return basic('#ffe7c5', image);
}

export function dryingRacks(...[cube, , , put]: Parameters<typeof mall>) {
  const mat = dryingMat();
  const rattan = std('#c68c50');
  const honey = std('#eabe76');
  const glaze = std('#492b1e');
  const bamboo = std('#925b33');
  const enamel = std('#255746');
  const claret = std('#883a27');
  const steel = std('#283e3a');
  const hazard = basic('#f9c66b');
  // Frame both drop points; the clear strip between the posts stays 4m.
  for (const side of [-1, 1]) {
    const x = -115 + 3 * side;
    cube(steel, x + side * 0.141, 4.507, 65, 0.27, 0.012, 4);
    cube(hazard, x + side * 0.035, 4.518, 65, 0.063, 0.012, 4);
    for (let j = 0; j < 14; j++) cube(hazard, x + side * 0.154, 4.519, 63.14 + 0.286 * j, 0.195, 0.012, 0.092, -side * 0.44);
    for (const z of [62.96, 67.04]) {
      cube(hazard, x + side * 0.094, 5.46, z, 0.233, 0.093, 0.126);
      cube(steel, x + side * 0.094, 5.24, z, 0.19, 0.36, 0.094);
    }
  }
  function tray(x: number, y: number, z: number, r: number, kind: number) {
    put(new T.CylinderGeometry(r, r * 0.85, 0.127, 20, 1, true).translate(x, y - 0.063, z), rattan);
    put(new T.TorusGeometry(r - 0.005, 0.024, 4, 24).rotateX(pi / 2).translate(x, y, z), honey);
    put(new T.TorusGeometry(r * 0.905, 0.013, 4, 24).rotateX(pi / 2).translate(x, y - 0.091, z), bamboo);
    const face = new T.CircleGeometry(r * 0.968, 24);
    const { uv } = face.attributes;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (kind + uv.getX(i)) / 3);
    put(face.rotateX(-pi / 2).translate(x, y - 0.014, z), mat);
  }
  return ({ x, y, z, w, d, h }: Solid) => {
    const kind = z === 60 ? 0 : z === 72 ? 1 : 2;
    const color = [claret, enamel, bamboo][kind];
    const height = h - 0.117;
    const columns = w > 2.6 ? 3 : 2;
    const rows = d > 1.65 ? 2 : 1;
    const bin = w / columns;
    const tier = height / 3;
    cube(glaze, x, y + height / 2, z, w - 0.044, height, d - 0.044);
    for (let i = 0; i < 3; i++) {
      const cy = y + tier * (i + 0.5);
      cube(color, x, cy, z, w, tier - 0.048, d);
      cube(rattan, x, cy + tier * 0.386, z, w + 0.022, 0.044, d + 0.022);
      for (const side of [-1, 1]) {
        const end = z + side * (d / 2 + 0.009);
        for (let c = 0; c < columns; c++) {
          const cx = x + (c - (columns - 1) / 2) * bin;
          cube(glaze, cx, cy + tier * 0.126, end, 0.26, 0.071, 0.016);
          cube(bamboo, cx, cy - 0.08, end, bin - 0.092, 0.026, 0.013);
        }
        cube(glaze, x + side * (w / 2 + 0.01), cy + tier * 0.126, z, 0.02, 0.08, 0.31);
        cube(bamboo, x + side * (w / 2 + 0.01), cy - 0.08, z, 0.015, 0.031, d - 0.09);
      }
    }
    for (let i = 0; i <= columns; i++) cube(rattan, x + (w - 0.044) * (i / columns - 0.5), y + height / 2, z, 0.067, height, d + 0.015);
    for (const side of [-1, 1]) cube(honey, x, y + height / 2, z + side * (d / 2 + 0.009), w + 0.042, 0.047, 0.049);
    cube(bamboo, x, y + height - 0.036, z, w + 0.01, 0.065, d + 0.01);
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
        tray(
          x + bin * (i - (columns - 1) / 2),
          y + h,
          z + d * ((j + 0.5) / rows - 0.5),
          Math.min(bin, d / rows) * 0.448,
          (kind + Number(i === 2)) % 3,
        );
      }
  };
}
