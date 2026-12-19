import * as T from "three";
import { poolLights } from "./art";

// Shared pool lights already illuminate the main walls and floors. For
// instanced details, store the irradiance and strongest direction at the
// centre of each fitting rather than duplicating and baking every vertex.
export function laneLight(mesh: T.InstancedMesh, limits: T.Box3) {
  const nearby = poolLights.filter((l) => limits.distanceToPoint(l.p) < l.r);
  const energy = new T.InstancedBufferAttribute(new Float32Array(mesh.count * 3), 3);
  const direction = new T.InstancedBufferAttribute(new Float32Array(mesh.count * 3), 3);
  const geom = mesh.geometry;
  if (!geom.boundingBox) geom.computeBoundingBox();
  const m = new T.Matrix4();
  const center = geom.boundingBox!.getCenter(new T.Vector3());
  const point = new T.Vector3();
  const key = new T.Vector3();
  const delta = new T.Vector3();
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m);
    point.copy(center).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
    key.set(0, 0.031, 0);
    let r = 0;
    let g = 0;
    let b = 0;
    for (const light of nearby) {
      const d = point.distanceToSquared(light.p);
      if (d >= light.r * light.r) continue;
      const power = (light.strength * (1 - d / (light.r * light.r))) / (1 + d);
      key.addScaledVector(delta.subVectors(light.p, point), power / Math.sqrt(d + 0.001));
      r += power * light.c.r;
      g += power * light.c.g;
      b += power * light.c.b;
    }
    // Retain color if a fitting sits directly next to an emitter.
    const normalization = 1 / (1 + 0.29 * Math.max(r, g, b));
    energy.setXYZ(i, r * normalization, g * normalization, b * normalization);
    key.normalize();
    direction.setXYZ(i, key.x, key.y, key.z);
  }
  geom.setAttribute("poolColor", energy);
  geom.setAttribute("poolAxis", direction);
}
