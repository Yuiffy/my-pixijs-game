import * as T from 'three';
import { datum, reliefCuts, inGrove, inland } from './relief';

// Split triangles that cross changes of grade before batching. In particular
// an entire street plate (including the holes) may be just a few triangles.
// Preserve the source UV seams, flat shading and arbitrary attribute layouts.
function split(g: T.BufferGeometry, cuts: ReturnType<typeof reliefCuts>) {
  const attributes = Object.entries(g.attributes);
  const p = g.getAttribute('position');
  const x: number[] = [];
  const z: number[] = [];
  const extra: number[][] = attributes.map(() => []);
  const { count } = p;
  for (let i = 0; i < count; i++) {
    x.push(p.getX(i));
    z.push(p.getZ(i));
  }
  const at = (id: number, j: number, k: number) => {
    const attr = attributes[j][1];
    return id < count ? attr.array[id * attr.itemSize + k] : extra[j][(id - count) * attr.itemSize + k];
  };
  function intersection(a: number, b: number, t: number) {
    const id = x.length;
    x.push(x[a] + t * (x[b] - x[a]));
    z.push(z[a] + t * (z[b] - z[a]));
    for (let j = 0; j < attributes.length; j++) {
      for (let k = 0; k < attributes[j][1].itemSize; k++) {
        const u = at(a, j, k);
        extra[j].push(u + (at(b, j, k) - u) * t);
      }
    }
    return id;
  }
  const indices: number[] = [];
  const cutFace = (ids: number[], start: number): void => {
    for (let i = start; i < cuts.length; i++) {
      const signed = ids.map((id) => cuts[i](x[id], z[id]));
      if (!signed.some((n) => n > 1e-5) || !signed.some((n) => n < -1e-5)) continue;
      const left: number[] = [];
      const right: number[] = [];
      for (let j = 0; j < ids.length; j++) {
        const k = (j + 1) % ids.length;
        const a = signed[j];
        const b = signed[k];
        if (a <= 1e-5) left.push(ids[j]);
        if (a >= -1e-5) right.push(ids[j]);
        if ((a < -1e-5 && b > 1e-5) || (a > 1e-5 && b < -1e-5)) {
          const v = intersection(ids[j], ids[k], a / (a - b));
          left.push(v);
          right.push(v);
        }
      }
      cutFace(left, i + 1);
      cutFace(right, i + 1);
      return;
    }
    for (let i = 2; i < ids.length; i++) indices.push(ids[0], ids[i - 1], ids[i]);
  };
  const ix = g.index;
  for (let i = 0; i < (ix?.count ?? count); i += 3) cutFace(ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2], 0);
  attributes.forEach(([name, attr], i) => {
    const arr = new Float32Array(attr.array.length + extra[i].length);
    arr.set(attr.array);
    arr.set(extra[i], attr.array.length);
    g.setAttribute(name, new T.BufferAttribute(arr, attr.itemSize));
  });
  g.setIndex(indices);
  g.clearGroups();
}
export function drape(g: T.BufferGeometry) {
  let p = g.getAttribute('position');
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    x0 = Math.min(x, x0);
    z0 = Math.min(z, z0);
    x1 = Math.max(x, x1);
    z1 = Math.max(z, z1);
  }
  if (inland(x1, z1) <= 20 && !inGrove(x0, x1, z0, z1)) return g;
  if ((z1 - z0 > 0.6 || x1 - x0 > 0.6) && z0 < 122) {
    const cuts = reliefCuts(x0, x1, z0, z1);
    for (const cut of cuts) {
      const a = cut(x0, z0);
      const b = cut(x0, z1);
      const c = cut(x1, z0);
      const d = cut(x1, z1);
      if (Math.min(a, b, c, d) < -1e-5 && Math.max(a, b, c, d) > 1e-5) {
        split(g, cuts);
        p = g.getAttribute('position');
        break;
      }
    }
  }
  const n = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = datum(x, z);
    if (!y) continue;
    p.setY(i, p.getY(i) + y);
    if (n && Math.abs(n.getY(i)) > 0.8) {
      const nx = n.getX(i) - n.getY(i) * (datum(x + 0.01, z) - y) * 100;
      const nz = n.getZ(i) - n.getY(i) * (datum(x, z + 0.01) - y) * 100;
      const ny = n.getY(i);
      const k = 1 / Math.hypot(nx, ny, nz);
      n.setXYZ(i, nx * k, ny * k, nz * k);
    }
  }
  g.boundingSphere = null;
  g.boundingBox = null;
  return g;
}

// Moving roots keep local coordinates between frames (IK and camera tests
// read them). Project their matrices once for both reflection and main pass.
// A ground decal shears to the tangent; upright characters never lean over.
export class TerrainFrame {
  private roots: T.Object3D[] = [];
  project(scene: T.Scene) {
    for (const o of scene.children) {
      if (!o.visible || !o.matrixAutoUpdate) continue;
      const { x, z } = o.position;
      const y = datum(x, z);
      if (!y) continue;
      o.updateMatrix();
      o.matrixAutoUpdate = false;
      const e = o.matrix.elements;
      if (
        o.userData.onSlope ||
        (o instanceof T.Mesh &&
          Math.abs(e[6]) > 0.1 &&
          (o.geometry instanceof T.RingGeometry || o.geometry instanceof T.PlaneGeometry))
      ) {
        const gx = datum(x + 0.5, z) - datum(x - 0.5, z);
        const gz = datum(x, z + 0.5) - datum(x, z - 0.5);
        for (let j = 0; j < 12; j += 4) e[j + 1] += gx * e[j] + gz * e[j + 2];
      }
      e[13] += y;
      this.roots.push(o);
    }
  }
  restore() {
    for (const o of this.roots) {
      o.matrixAutoUpdate = true;
      o.updateMatrix();
    }
    this.roots.length = 0;
  }
}
