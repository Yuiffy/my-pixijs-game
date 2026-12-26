import * as T from 'three';
import { stairZ } from './loft';

const openings = [
  [-5.5, 0, 1.22],
  [5.5, 0, 1.22],
  [14.54, stairZ, 1.35],
  [20, stairZ, 1.35],
  [31, 0, 1.844],
  [40, 0, 1.844],
  [48, 0, 1.844],
  [58, 0, 1.844],
];
// Project the entire footprint onto each intervening partition. A single
// missed opening occludes it; touching the door or straddling a wall never
// does. This is only used at draw time, not in AI, jobs or interactions.
export function behindWall(eye: T.Vector3, x: number, z: number, rx: number, rz = rx) {
  const dx = x - eye.x;
  const dist = Math.abs(dx);
  if (dist < rx + 0.14) return false;
  for (const [boundary, center, half] of openings) {
    const along = (boundary - eye.x) * Math.sign(dx);
    if (along < 0.13 || along > dist - rx - 0.095) continue;
    const near = along / (dist - rx);
    const far = along / (dist + rx);
    const lo = z - eye.z - rz;
    const hi = z - eye.z + rz;
    if (eye.z + Math.min(lo * far, lo * near) > center + half || eye.z + Math.max(hi * far, hi * near) < center - half) return true;
  }
  return false;
}
type Cell = { obj: T.Group; x: number; z: number; rx: number; rz: number };
const apartments = new WeakMap<T.Scene, Cell[]>();
export function fittedPiece(room: T.Scene, obj: T.Group) {
  obj.updateWorldMatrix(true, true);
  obj.traverse((o) => {
    if (!(o instanceof T.Mesh) || !('isReflector' in o) || !o.isReflector) return;
    const surface = new T.Box3().setFromObject(o);
    const centre = surface.getCenter(new T.Vector3());
    const normal = new T.Vector3(0, 0, 1).transformDirection(o.matrixWorld);
    let all = mirrors.get(room);
    if (!all) {
      all = [];
      mirrors.set(room, all);
    }
    all.push({ o, obj, surface, centre, normal: Math.sign(normal.z), virtual: new T.Vector3() });
    o.visible = false;
  });
  const bounds = new T.Box3().setFromObject(obj);
  if (bounds.isEmpty()) return;
  const { min, max } = bounds;
  let all = apartments.get(room);
  if (!all) {
    all = [];
    apartments.set(room, all);
  }
  all.push({
    obj,
    x: (min.x + max.x) * 0.5,
    z: (min.z + max.z) * 0.5,
    rx: (max.x - min.x) * 0.5 + 0.19,
    rz: (max.z - min.z) * 0.5 + 0.19,
  });
}
// The two mirrors run parallel to the back wall. Only draw a reflection when
// its plane is actually in the view. A hard distance limit used to leave a
// black rectangle as the chase camera backed up from the washbasin.
type Glass = { o: T.Mesh; obj: T.Group; surface: T.Box3; centre: T.Vector3; normal: number; virtual: T.Vector3 };
const mirrors = new WeakMap<T.Scene, Glass[]>();
export function openMirrors(scene: T.Scene, eye: T.Vector3, frustum: T.Frustum) {
  const all = mirrors.get(scene);
  if (all) for (const { obj, o, surface, centre, virtual, normal } of all) {
      o.visible =
        !!obj.parent?.visible &&
        obj.visible &&
        (eye.z - centre.z) * normal > 0 &&
        frustum.intersectsBox(surface) &&
        !behindWall(eye, centre.x, centre.z, surface.max.x - centre.x + 0.04, 0.053);
      virtual.copy(eye);
      virtual.z = 2 * centre.z - eye.z;
    }
  return all;
}
export function reflected(glass: Glass[] | undefined, x: number, z: number, rx: number, rz = rx) {
  if (glass) for (const { o, surface, centre, virtual, normal } of glass) {
      if (!o.visible || (z - centre.z) * normal < -rz) continue;
      // Project the object onto the mirror from the virtual eye. Use a swept
      // footprint; hands, tails and held items can extend well beyond a root.
      const dist = (z - virtual.z) * normal;
      const near = Math.min(1, Math.abs(centre.z - virtual.z) / Math.max(0.001, dist - rz));
      const far = Math.abs(centre.z - virtual.z) / Math.max(0.001, dist + rz);
      const lo = x - rx - virtual.x;
      const hi = x + rx - virtual.x;
      if (
        virtual.x + Math.min(lo * near, lo * far) > surface.max.x + 0.03 ||
        virtual.x + Math.max(hi * near, hi * far) < surface.min.x - 0.03
      ) continue;
      if (!behindWall(virtual, x, z, rx, rz)) return true;
    }
  return false;
}
export function hideFittings(scene: T.Scene, eye: T.Vector3, hidden: T.Object3D[], glass: Glass[] | undefined) {
  const items = apartments.get(scene);
  if (items) for (const { obj, x, z, rx, rz } of items) {
      if (!obj.visible || !obj.parent?.visible) continue;
      if (behindWall(eye, x, z, rx, rz) && !reflected(glass, x, z, rx, rz)) {
        obj.visible = false;
        hidden.push(obj);
      }
    }
}
