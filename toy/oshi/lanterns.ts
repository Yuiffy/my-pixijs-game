import { altitude } from './relief';
import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import type { Point } from './world';

type Part = (geo: T.BufferGeometry, mat: T.Material) => void;
type Lamp = (x: number, y: number, z: number, part: Part) => void;

function row(scene: T.Scene, locations: T.Vector3[], geometry: Map<T.Material, T.BufferGeometry[]>, wire: boolean) {
  for (const pos of locations) pos.y = altitude(pos);
  const parts = Array.from(geometry, ([mat, geos]) => {
    const mesh = new T.InstancedMesh(BufferGeometryUtils.mergeGeometries(geos), mat, locations.length);
    const base = new T.Matrix4();
    locations.forEach((a, i) => mesh.setMatrixAt(i, base.makeTranslation(a.x, a.y, a.z)));
    mesh.computeBoundingSphere();
    scene.add(mesh);
    return mesh;
  });
  const scales = locations.map(() => 1);
  const local = new T.Matrix4();
  const segment = new T.Line3();
  const close = new T.Vector3();
  const center = new T.Vector3();
  return (eye: T.Vector3, p: Point | null) => {
    segment.start.copy(eye);
    if (p) segment.end.set(p.x, altitude(p) + 1.12, p.z);
    let hidden = 0;
    let touched = false;
    for (let i = 0; i < locations.length; i++) {
      const pos = locations[i];
      center.copy(pos);
      if (!wire) center.y -= 0.12;
      // Ease just the nearby piece out of the camera arm. Measure a wire
      // to its nearest edge so the end of a segment cannot cross the lens.
      let scale = 1;
      if (eye.distanceToSquared(center) < 65) {
        close.copy(center);
        if (wire) close.x += T.MathUtils.clamp(eye.x - center.x, -0.63, 0.63);
        const d = eye.distanceTo(close);
        scale = wire ? T.MathUtils.smoothstep(d, 0.9, 1.4) : T.MathUtils.smoothstep(d, 1.98, 2.84);
        if (p && scale > 0) {
          segment.closestPointToPoint(center, true, close);
          if (wire) close.x += T.MathUtils.clamp(center.x - close.x, -0.63, 0.63);
          const reach = wire ? 0.32 : 0.76;
          scale = Math.min(scale, T.MathUtils.smoothstep(close.distanceTo(center), reach, reach + 0.4));
        }
      }
      if (!scale) hidden++;
      if (scales[i] === scale) continue;
      touched = true;
      scales[i] = scale;
      // Keep the bulb attached to the cable as it shrinks.
      const y = wire ? pos.y : pos.y + 0.36 * (1 - scale);
      local.makeScale(wire && scale > 0 ? 1 : scale, scale, scale).setPosition(pos.x, y, pos.z);
      for (const mesh of parts) mesh.setMatrixAt(i, local);
    }
    if (touched) for (const mesh of parts) mesh.instanceMatrix.needsUpdate = true;
    return hidden;
  };
}
export function lanterns(scene: T.Scene, build: Lamp, iron: T.Material) {
  const lamps: T.Vector3[] = [];
  const wires: T.Vector3[] = [];
  for (let z = 22; z < 68; z += 11) {
    if (Math.abs(z) < 5) continue;
    for (let i = -7; i <= 7; i++) {
      const x = i * 1.21;
      const y = 5.8 + x * x * 0.02 + (z > 0 ? Math.max(0, 4.4 - z * 0.104) : 0);
      wires.push(new T.Vector3(x, y + 0.36, z));
      if (i % 2 === 0) lamps.push(new T.Vector3(x, y, z));
    }
  }
  const pieces = new Map<T.Material, T.BufferGeometry[]>();
  build(0, 0, 0, (geo, mat) => {
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    if (!pieces.has(mat)) pieces.set(mat, []);
    pieces.get(mat)!.push(geo);
  });
  const bulbs = row(scene, lamps, pieces, false);
  const cable = row(scene, wires, new Map([[iron, [new T.BoxGeometry(1.26, 0.028, 0.035)]]]), true);
  return (eye: T.Vector3, p: Point | null) => bulbs(eye, p) + cable(eye, p);
}
