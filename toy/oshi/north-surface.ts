import * as T from 'three';
import { paint } from './materials';
import { way } from './avenues';
import { parallel } from './street-surface';
import { bayi, eastWay, northRoads, squareRd, jiefangNorth, sideGalleries } from './north-plan';

const asphalt = '#384352';
const shell = '#d9d6bf';
const yellow = '#e6ac53';

// Same wet surface as the rest of the city. The edges, interrupted medians,
// turning lanes and zebra crossings stay flush with it at every camera angle.
export function northSurface() {
  const texture = paint(2048, 1024, (c) => {
    c.scale(8, 8);
    c.translate(128, 284);
    c.lineJoin = 'round';
    function ink(p: Path2D, w: number, tint: string, dash: number[] = []) {
      c.setLineDash(dash);
      c.lineWidth = w;
      c.strokeStyle = tint;
      c.stroke(p);
    }
    const roads = northRoads.map((r) => ({ r, p: new Path2D(way(r.points)) }));
    // Paint the shopping arcade with paired brass seams in charcoal granite.
    for (const r of sideGalleries) {
      const p = new Path2D(way(r.points));
      ink(p, 6.81, '#938774');
      ink(p, 6.49, '#353d49');
      ink(p, 6.3, '#676970', [1.21, 0.075]);
      for (const d of [-1, 1]) ink(parallel(r, d * 1.91), 0.12, '#c0ae87');
    }
    for (const { r, p } of roads) ink(p, r.width + 1.2, '#292d36');
    for (const { r, p } of roads) ink(p, r.width + 0.94, '#aaa18d', [1.38, 0.08]);
    for (const { r, p } of roads) ink(p, r.width + 0.44, '#252f39');
    for (const { r, p } of roads) ink(p, r.width, asphalt);
    for (const { r, p } of roads) {
      const primary = r === squareRd || r === bayi || r === jiefangNorth;
      for (const k of [-1, 1]) {
        if (primary) {
          ink(parallel(r, k * 0.13), 0.13, yellow);
          ink(parallel(r, k * r.width * 0.249), 0.134, '#b9b9b4', [2.88, 3.14]);
        }
        ink(parallel(r, k * (r.width * 0.5 - 0.36)), 0.139, '#aaaeb0');
        ink(parallel(r, k * (r.width * 0.5 - 0.127)), 0.22, '#252934', [0.94, 6.54]);
      }
      if (!primary) ink(p, 0.153, r === eastWay ? yellow : '#ded8bf', [2.05, 2.83]);
    }
    function at(x: number, z: number, a: number, fn: () => void) {
      c.save();
      c.translate(x, z);
      c.rotate(a);
      fn();
      c.restore();
    }
    // Clear pedestrian crossings and prevent lines running through intersections.
    const clear = (x: number, z: number, w: number, h: number, a = 0) => at(x, z, a, () => {
        c.fillStyle = asphalt;
        c.fillRect(-w / 2, -h / 2, w, h);
      });
    const zebra = (x: number, z: number, w: number, h: number, a = 0) => at(x, z, a, () => {
        c.fillStyle = shell;
        const m = Math.floor(w / 0.79);
        for (let j = 0; j < m; j++) c.fillRect(((j + 0.5) / m - 0.5) * w - 0.231, -h / 2, 0.462, h);
        c.fillRect(0.15, h / 2 + 0.59, w / 2 - 0.257, 0.19);
        c.fillRect(-w / 2 + 0.1, -h / 2 - 0.78, w / 2 - 0.257, 0.19);
      });
    for (const [x, rx, rz, ry] of [
      [-110, 0.08, -109.2, -110.96],
      [114.56, -0.253, 111.7, 116.89],
    ]) {
      clear(x, -228, 10.36, 13.44, rx);
      clear(x, -228, 14.37, 13.45);
      clear(x, -228, 10.23, 22.67, rx);
      zebra(rz, -218.65, 9.31, 3.61, rx);
      zebra(ry, -237.86, 9.31, 3.61, rx);
      const v = x > 0 ? x - 9.68 : x + 8.72;
      clear(v, -228, 6.1, 13.14);
      zebra(v, -228, 12.2, 3.92, Math.PI / 2);
    }
    for (const f of [-1, 1]) {
      const x = f < 0 ? -108 : 107.49;
      const a = f < 0 ? 0 : -0.04;
      clear(x, -168.55, 10.43, 6.28, a);
      clear(x - 5.44 * f, -168.55, 2.5, 6.05);
      zebra(x, -174.61, 9.52, 3.04, a);
      zebra(x - 7.68 * f, -168.55, 5.32, 3.06, Math.PI / 2);
      for (const v of [27, 64]) {
        clear(f * v, -228, 5.34, 12.04);
        zebra(f * v, -228, 12.6, 3.67, Math.PI / 2);
      }
    }
    clear(55.53, -228, 7.72, 13.42);
    clear(55.53, -221.67, 7.67, 6.33);
    clear(55.53, -168.53, 7.51, 6.27);
    clear(59.3, -168.53, 3.65, 6.19);
    zebra(55.53, -217.64, 6.98, 3.04);
    zebra(55.53, -195, 6.98, 3.14);
    zebra(55.53, -174.6, 6.98, 3.14);
    // Straight-ahead arrows on the approach to a crossing. Right-hand traffic.
    const arrow = new Path2D('M-.13 1.9V-.45H-.51L0 -1.85L.51 -.45H.13V1.9Z');
    c.fillStyle = '#c7c8bb';
    for (const d of [-1, 1]) {
      for (const x of [-82, -39, 42, 85]) {
        for (const lane of [1.68, 4.94]) at(x, -228 + d * lane, (d * Math.PI) / 2, () => c.fill(arrow));
      }
      for (const lane of [1.3, 3.74]) {
        const yaw = d > 0 ? 0 : Math.PI;
        at(-108.42 + d * lane, -199, yaw, () => c.fill(arrow));
        at(107.82 + d * lane, -198.7, yaw + 0.053, () => c.fill(arrow));
      }
    }
    // Contrasting lines in the large paved forecourts lead to the two doors.
    for (const f of [-1, 1]) for (const v of [-1, 1]) {
        const x = f < 0 ? -67.8 : 60.21;
        const w = f < 0 ? 17.5 : 12.01;
        c.fillStyle = '#918679';
        c.fillRect(x, -195 + v * 4.36, w, 0.54);
        c.fillStyle = '#424d58';
        c.fillRect(x, -195 + v * 4.36 + 0.168, w, 0.19);
      }
  });
  texture.colorSpace = T.NoColorSpace;
  return texture;
}
