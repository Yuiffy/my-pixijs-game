import { sliceInstances } from "./laneCells";
import { laneLight } from "./laneLight";
import * as T from "three";

const cacheable = new WeakSet<T.InstancedMesh>();

export function fixedFittings(mesh: T.InstancedMesh) {
  cacheable.add(mesh);
}

export function sectorSlices(root: T.Object3D, bounds: T.Box3, cull: boolean) {
  const slices: ReturnType<typeof sliceInstances>[] = [];
  root.updateWorldMatrix(true, true);
  root.traverse((obj) => {
    if (obj instanceof T.InstancedMesh && cacheable.has(obj)) {
      laneLight(obj, bounds);
      const g = obj.geometry;
      const triangles = (g.index?.count ?? g.getAttribute("position").count) / 3;
      if (cull && obj.count >= 10 && obj.count * triangles >= 2450) slices.push(sliceInstances(obj,["finish","poolColor","poolAxis"]));
      cacheable.delete(obj);
    }
  });
  return slices;
}
