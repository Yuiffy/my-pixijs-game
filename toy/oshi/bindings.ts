import * as T from 'three';
import type { Role } from './entity';

const cache = new WeakMap<T.Object3D, T.Group>();
const strap = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.82 });
const clip = new T.MeshStandardMaterial({ color: 0x344456, metalness: 0.48, roughness: 0.35 });
const clasp = new T.BoxGeometry(0.096, 0.074, 0.026);
const stripe = new T.BoxGeometry(0.058, 0.023, 0.03);
const light = new T.MeshStandardMaterial({ color: 0xffda7b });
type Sample = { x: number; z: number };
// Take the convex envelope of each diagonal slice, including the rider's own
// clothing and pack. The front arcs close around the carrier's torso.
function hull(points: Sample[]) {
  points.sort((a, b) => a.x - b.x || a.z - b.z);
  const half = (list: Sample[]) => {
    const out: Sample[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const a = out[out.length - 2];
          const b = out[out.length - 1];
        if ((b.x - a.x) * (p.z - a.z) > (b.z - a.z) * (p.x - a.x)) break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(points), ...half(points.reverse())];
}
export function fieldBindings(source: T.Object3D, model: T.Object3D, group: T.Group, role: Role) {
  const saved = cache.get(source);
  if (saved) return saved.clone();
  const animal = role === 'manqu' || role === 'otter';
  const center = animal ? -0.05 : 0.15;
  const slope = animal ? 0.41 : 0.58;
  const cuts: Sample[][] = [[], []];
  const v = new T.Vector3();
  group.updateWorldMatrix(true, true);
  const transform = new T.Matrix4().copy(group.matrixWorld).invert();
  model.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const local = new T.Matrix4().multiplyMatrices(transform, m.matrixWorld);
    const { count } = m.geometry.attributes.position;
    for (let i = 0; i < count; i += Math.max(1, Math.floor(count / 8000))) {
      m.getVertexPosition(i, v).applyMatrix4(local);
      if (Math.abs(v.x) > 0.37 || v.z > 0.3 || v.z < -0.56) continue;
      for (const j of [0, 1]) {
        if (Math.abs(v.y - center - v.x * slope * (2 * j - 1)) < 0.042) cuts[j].push({ x: v.x, z: v.z });
      }
    }
  });
  const result = new T.Group();
  result.name = 'field-bindings';
  const pos: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
  const palette = [0x342f2c, 0xffd17f, 0xd37727, 0xffd17f, 0x342f2c].map((c) => new T.Color(c));
  let rear = 0;
  cuts.forEach((points, j) => {
    for (const side of [-1, 1]) points.push(
        { x: 0.12 * side, z: animal ? 0.59 : 0.452 },
        { x: 0.157 * side, z: 0.336 },
        { x: 0.145 * side, z: -0.085 },
      );
    const loop = hull(points);
    for (let k = 0; k < loop.length; k++) {
      const a = loop[k];
        const b = loop[(k + 1) % loop.length];
      const span = Math.hypot(b.x - a.x, b.z - a.z);
      if (span < 0.00001) continue;
      const dx = (b.z - a.z) / span;
        const dz = (a.x - b.x) / span;
      if (a.x <= 0 && b.x > 0) rear = Math.min(rear, a.z - (a.x * (b.z - a.z)) / (b.x - a.x));
      const edges = [-0.036, -0.029, -0.023, 0.023, 0.029, 0.036];
      for (let band = 0; band < 5; band++) {
        const first = pos.length / 3;
        for (const p of [a, b]) for (const edge of [edges[band], edges[band + 1]]) {
            const x = p.x * 1.036 + dx * 0.004;
            pos.push(x, center + x * slope * (2 * j - 1) + edge, p.z * 1.034 + dz * (0.006 + j * 0.004));
            colors.push(...palette[band].toArray());
          }
        indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  result.add(new T.Mesh(geo, strap));
  const buckle = new T.Mesh(clasp, clip);
  buckle.position.set(0, center, rear * 1.034 - 0.019);
  const tab = new T.Mesh(stripe, light);
  tab.position.z = -0.004;
  buckle.add(tab);
  result.add(buckle);
  cache.set(source, result);
  return result.clone();
}
