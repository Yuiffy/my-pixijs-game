import * as T from 'three';
import type { mall } from './mall';
import { paint, basic } from './materials';
import type { Kit } from './north-finish';
import { northernStairs } from './north-plan';

// All three atlases have different grids. Keep each display inside its
// own trim. The fascia above it is a separate light strip, not a second name.
export function windows(k: Kit, quad: Parameters<typeof mall>[1]) {
  return (x: number, y: number, z: number, w: number, h: number, yaw: number, key: number) => {
    const n = key % 16;
    // Alternate boutiques, small shops and local food counters along each row.
    const index = [0, 12, 1, 6, 2, 11, 3, 15, 5, 7, 18, 9, 14, 10, 13, 17][n];
    const cols = index < 4 ? 2 : 3;
    const rows = index < 10 ? 2 : 3;
    const slot = index < 4 ? index : index < 10 ? index - 4 : index - 10;
    const u = (slot % cols) / cols;
    const v = 1 - (Math.floor(slot / cols) + 1) / rows;
    quad(
      index < 4 ? k.boutique : index < 10 ? k.shops : k.lane,
      x,
      y,
      z,
      w,
      h,
      yaw,
      1 / cols - 0.012,
      1 / rows - 0.011,
      u + 0.006,
      v + 0.006,
    );
  };
}

// Cladding follows the two mirrored stair flights. Derive the diagonal
// and the UV from the landing heights, keeping the full stair width clear.
export function stairPanels(k: Kit, ...[, , , put]: Parameters<typeof mall>) {
  const canvas = paint(1024, 384, (c, w, h) => {
    c.fillStyle = '#162f42';
    c.fillRect(0, 0, w, h);
    const glow = c.createLinearGradient(0, 0, w, h);
    glow.addColorStop(0, '#6c8d93');
    glow.addColorStop(0.45, '#29405a');
    glow.addColorStop(1, '#235261');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 24) {
      c.fillStyle = '#101a2240';
      c.fillRect(i, 0, 3, h);
      c.fillStyle = '#b8d7e91e';
      c.fillRect(i + 3, 0, 4, h);
    }
    c.lineWidth = 2;
    for (let i = 0; i < 19; i++) {
      c.strokeStyle = i % 5 === 0 ? '#e3c390' : '#9ac6c775';
      c.beginPath();
      c.moveTo(0, 312 + 6 * i);
      c.bezierCurveTo(340, 205 + 9 * i, 560, 430 - 8 * i, 1024, 116 + 14 * i);
      c.stroke();
    }
    c.fillStyle = '#b8d8d4';
    c.fillRect(0, h - 15, w, 3);
  });
  const front = basic('#fff', canvas);
  const badge = (inside: boolean) => basic(
      '#fff',
      paint(384, 256, (c, w, h) => {
        c.fillStyle = '#10354b';
        c.fillRect(0, 0, w, h);
        c.lineWidth = 4;
        c.strokeStyle = '#e7c189';
        c.strokeRect(5, 5, w - 10, h - 10);
        c.textAlign = 'center';
        c.fillStyle = '#ffdfa3';
        c.font = '900 131px Arial';
        c.fillText(inside ? '2F' : '↑', w * 0.5, 139);
        c.fillStyle = '#ebffff';
        c.font = '600 35px Microsoft YaHei';
        c.fillText(inside ? '二 层 连 廊' : '广 场 路 天 桥', w * 0.5, 205);
      }),
    );
  const indoor = badge(true);
  const outdoor = badge(false);
  for (const { x, z, dx, dz, width } of northernStairs) {
    const rot = Math.atan2(-dx, -dz);
    const at = (mesh: T.BufferGeometry, m: T.Material) => put(mesh.rotateY(rot).translate(x + 6 * dx, 0, z + 6 * dz), m);
    for (const side of [-1, 1]) {
      const edge = (width / 2 + 0.022) * side;
      const panel = new T.PlaneGeometry(12, 4.5, 1, 1).rotateY((side * Math.PI) / 2);
      const p = panel.getAttribute('position');
      const uv = panel.getAttribute('uv');
      for (let j = 0; j < p.count; j++) {
        const rise = (6 - p.getZ(j)) * 0.375;
        const y = p.getY(j) > 0 ? rise + 0.27 : 0.04;
        p.setY(j, y);
        uv.setXY(j, rise / 4.5, y / 4.84);
      }
      at(panel.translate(edge, 0, 0), front);
      const a = (side * Math.PI) / 2;
      const lip = new T.BoxGeometry(0.081, 0.115, Math.hypot(12, 4.5)).rotateX(Math.atan(0.375));
      at(lip.translate(edge, 2.52, 0), k.gold);
      at(new T.BoxGeometry(0.084, 0.15, 12).translate(edge, 0.116, 0), k.steel);
      at(new T.BoxGeometry(0.106, 1.5, 2.16).translate(edge + side * 0.032, 2.1, -3.69), k.slate);
      at(new T.PlaneGeometry(2.1, 1.42).rotateY(a).translate(edge + side * 0.094, 2.1, -3.69), dz ? indoor : outdoor);
      for (let j = 0; j < 3; j++) {
        const g = new T.BoxGeometry(0.067, 0.073, 0.99).rotateX(Math.atan(0.375));
        at(g.translate(edge + side * 0.07, 1.12 + 0.17 * j, 1.14 - 0.5 * j), k.white);
      }
    }
  }
}
