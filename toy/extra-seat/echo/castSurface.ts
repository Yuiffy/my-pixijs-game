import * as T from "three";
import {
  clamp,
  mix,
  profile,
  shade,
  tau,
  v,
  type Joint,
  type XYZ,
} from "./castBody";

export const cloth = 0;
export const skin = 1;
export const hair = 2;
export const metal = 3;
export const eye = 4;
export const glint = 5;
export const ember = 6;
export const enamel = 7;
export const embroidery = 8;
export const paper = 9;
export const badge = 10;
export const talisman = 11;
export const knit = 12;
export const stripe = 13;
export const floral = 14;
export const signal = 15;
/** Combed locks with local UVs running along each tuft. */
export const tress = 16;
export const porcelain = 17;
export const iris = 18;
export const kohl = 19;
export const satinHair = 20;
export const lip = 21;
export const boucle = 22;
export const check = 23;
export const drape = 24;
export const hide = 25;
type Vertex = {
  x: number;
  y: number;
  z: number;
  color?: number;
  weight?: number;
  flutter?: number;
  u?: number;
  v?: number;
  shade?: number;
};
type Sample = (u: number, v: number) => Vertex;
export type Ring = [number, number, number, number?, number?];
type PathPoint = [number, number, number, number?];
type LatheSettings = {
  cols?: number;
  rows?: number;
  power?: number;
  /** Concentrate rings near a rapidly narrowing cap. */
  capBias?: number;
  alternate?: Joint;
  alter?: (q: Vertex, a: number, y: number, t: number) => void;
};
type FilamentSettings = {
  sides?: number;
  steps?: number;
  flat?: number;
  alternate?: Joint;
  wind?: number;
  curl?: number;
  alter?: (q: Vertex, a: number, t: number) => void;
};
export class Loom {
  private positions: number[] = [];
  private colors: number[] = [];
  private uv: number[] = [];
  private skinning: number[] = [];
  private surface: number[] = [];
  private triangles: number[] = [];
  private middle: number[] = [];
  private distant: number[] = [];
  private tint = new T.Color();

  patch(
    bone: Joint,
    color: number,
    kind: number,
    cols: number,
    rows: number,
    sample: Sample,
    closed = false,
    alt?: Joint,
  ) {
    const base = this.positions.length / 3;
    const count = closed ? cols : cols + 1;
    const b = bone.bind;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      for (let j = 0; j < count; j++) {
        const u = j / cols;
        const q = sample(u, t);
        this.positions.push(q.x + b.x, q.y + b.y, q.z + b.z);
        const c = this.tint.setHex(q.color ?? color);
        const s = q.shade ?? 1;
        this.colors.push(c.r * s, c.g * s, c.b * s);
        this.uv.push(q.u ?? u, q.v ?? t);
        this.skinning.push(
          bone.index,
          alt ? alt.index : bone.index,
          clamp(q.weight ?? 0),
        );
        this.surface.push(kind, q.flutter ?? 0);
        if (i === 0 || (!closed && j === cols)) continue;
        const a = base + (i - 1) * count + j;
        const right = base + (i - 1) * count + ((j + 1) % count);
        this.triangles.push(
          a,
          right,
          a + count,
          right,
          right + count,
          a + count,
        );
      }
    }
    // At a few metres most curved patches span only a handful of pixels.
    // Connect a subset of their original samples. All three index buffers
    // use the same smooth normals, material variation and skin weights.
    const second = (to: number[], part: number) => {
      const colsOut = Math.min(
        cols,
        Math.max(closed ? 3 : 1, Math.round(cols * part)),
      );
      const rowsOut = Math.min(rows, Math.max(2, Math.round(rows * part)));
      for (let row = 0; row < rowsOut; row++) {
        const a = base + Math.round((row * rows) / rowsOut) * count;
        const following =
          base + Math.round(((row + 1) * rows) / rowsOut) * count;
        let x = 0;
        for (let col = 0; col < colsOut; col++) {
          const y = Math.round(((col + 1) * cols) / colsOut) % count;
          to.push(
            a + x,
            a + y,
            following + x,
            a + y,
            following + y,
            following + x,
          );
          x = y;
        }
      }
    };
    second(this.middle, kind === skin ? 0.592 : 0.52);
    second(this.distant, kind === skin ? 0.365 : 0.323);
  }

  spindle(
    b: Joint,
    c: number,
    k: number,
    profiles: Ring[],
    options: LatheSettings = {},
  ) {
    const {
      cols = 16,
      rows = profiles.length * 2,
      power = 1,
      capBias = 0,
      alter,
      alternate,
    } = options;
    const lo = profiles[0][0];
    const hi = profiles[profiles.length - 1][0];
    let prev = -1;
    let rx = 0;
    let rz = 0;
    let dz = 0;
    let dx = 0;
    const squircle = (x: number) => (power === 1 ? x : Math.sign(x) * Math.abs(x) ** power);
    this.patch(
      b,
      c,
      k,
      cols,
      rows,
      (u, t) => {
        const a = tau * u;
        const y = mix(lo, hi, t + capBias * t * (1 - t));
        if (prev !== t) {
          rx = Math.max(0.0001, profile(y, profiles, 1));
          rz = Math.max(0.0001, profile(y, profiles, 2));
          dz = profile(y, profiles, 3);
          dx = profile(y, profiles, 4);
          prev = t;
        }
        const q: Vertex = {
          x: dx + rx * squircle(Math.sin(a)),
          y,
          z: dz + rz * squircle(Math.cos(a)),
        };
        if (alter) alter(q, a, y, t);
        return q;
      },
      true,
      alternate,
    );
  }
  ell(
    b: Joint,
    c: number,
    k: number,
    at: XYZ,
    size: XYZ,
    cols = 10,
    rows = 7,
    tilt = 0,
    sideTilt = 0,
  ) {
    const cs = Math.cos(tilt);
    const sn = Math.sin(tilt);
    const sy = Math.sin(sideTilt);
    const cy = Math.cos(sideTilt);
    this.patch(
      b,
      c,
      k,
      cols,
      rows,
      (u, t) => {
        const a = tau * u;
        const p = Math.PI * (t - 0.5) * 0.998;
        const x = size[0] * Math.cos(p) * Math.sin(a);
        const y = size[1] * Math.sin(p);
        const z = size[2] * Math.cos(p) * Math.cos(a);
        const yy = cs * y - sn * z;
        return {
          x: at[0] + x * cy - yy * sy,
          y: at[1] + x * sy + yy * cy,
          z: at[2] + sn * y + cs * z,
        };
      },
      true,
    );
  }
  /** Tapered, parallel-transported cross section for locks, seams and tendons. */
  strand(
    b: Joint,
    c: number,
    k: number,
    path: PathPoint[],
    r: number,
    options: FilamentSettings = {},
  ) {
    const {
      sides = 6,
      steps = Math.max(3, path.length * 2 - 1),
      flat = 1,
      alternate,
      alter,
      wind = 0,
      curl = 0,
    } = options;
    const points = path.map(([x, y, z]) => v(x, y, z));
    const curve = new T.CatmullRomCurve3(points);
    const spine = curve.getPoints(steps);
    const side = v(1, 0, 0);
    const normal = v();
    const tangent = v();
    const shift = v();
    const zAxis = v(0, 0, 1);
    const xAxis = v(1, 0, 0);
    let last = -1;
    let rad = r;
    this.patch(
      b,
      c,
      k,
      sides,
      steps,
      (u, t) => {
        const i = Math.round(t * steps);
        if (i !== last) {
          tangent
            .subVectors(
              spine[Math.min(i + 1, steps)],
              spine[Math.max(i - 1, 0)],
            )
            .normalize();
          if (!i || Math.abs(side.dot(tangent)) > 0.998) {
            side
              .crossVectors(tangent, Math.abs(tangent.z) < 0.95 ? zAxis : xAxis)
              .normalize();
          }
          normal.crossVectors(side, tangent).normalize();
          side.crossVectors(tangent, normal).normalize();
          const d = t * (path.length - 1);
          const j = Math.floor(d);
          rad = mix(
            path[j][3] ?? r,
            path[Math.min(j + 1, path.length - 1)][3] ?? r,
            d - j,
          );
          last = i;
        }
        const a = tau * u + curl * t;
        shift
          .copy(spine[i])
          .addScaledVector(side, rad * Math.cos(a))
          .addScaledVector(normal, rad * flat * Math.sin(a));
        const q: Vertex = {
          x: shift.x,
          y: shift.y,
          z: shift.z,
          flutter: wind * t * t,
        };
        if (alter) alter(q, a, t);
        return q;
      },
      true,
      alternate,
    );
  }
  strip(b: Joint, c: number, k: number, rows: [XYZ, XYZ][], cols = 2) {
    this.patch(b, c, k, cols, rows.length - 1, (u, t) => {
      const [a, z] = rows[Math.round(t * (rows.length - 1))];
      return {
        x: mix(a[0], z[0], u),
        y: mix(a[1], z[1], u),
        z: mix(a[2], z[2], u) + 0.0014 * Math.sin(u * Math.PI),
        shade: 0.92 + 0.11 * Math.sin(u * Math.PI),
      };
    });
  }
  loop(
    b: Joint,
    c: number,
    k: number,
    at: XYZ,
    rx: number,
    rz: number,
    r: number,
    vertical = false,
    cols = 18,
  ) {
    this.patch(
      b,
      c,
      k,
      cols,
      6,
      (u, t) => {
        const a = tau * u;
        const h = tau * t;
        const x = (rx + r * Math.cos(h)) * Math.sin(a);
        const z = (rz + r * Math.cos(h)) * Math.cos(a);
        const y = r * Math.sin(h);
        return {
          x: at[0] + x,
          y: at[1] + (vertical ? z : y),
          z: at[2] + (vertical ? -y : z),
        };
      },
      true,
    );
  }
  blossom(b: Joint, at: XYZ, r: number, c: number) {
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6;
      this.ell(
        b,
        shade(c, 1 + Math.sin(i) * 0.1),
        enamel,
        [
          at[0] + r * 0.62 * Math.sin(a),
          at[1] + r * 0.62 * Math.cos(a),
          at[2] + Math.sin(i) * 0.0016,
        ],
        [r * 0.32, r * 0.64, r * 0.147],
        6,
        4,
        -0.13,
        -a,
      );
    }
    this.ell(
      b,
      0xf3bf65,
      metal,
      [at[0], at[1], at[2] + r * 0.17],
      [r * 0.25, r * 0.25, r * 0.19],
      7,
      4,
    );
  }
  bake() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute("baseTint", new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute("joints", new T.Float32BufferAttribute(this.skinning, 3));
    g.setAttribute("surface", new T.Float32BufferAttribute(this.surface, 2));
    g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.triangles);
    g.computeVertexNormals();
    g.boundingSphere = new T.Sphere(v(0, 1.1, 0), 2.15);
    const subset = (faces: number[]) => {
      const lod = new T.BufferGeometry();
      for (const [name, attribute] of Object.entries(g.attributes)) lod.setAttribute(name, attribute);
      lod.setIndex(faces);
      lod.boundingSphere = g.boundingSphere;
      return lod;
    };
    return [g, subset(this.middle), subset(this.distant)] as const;
  }
}
