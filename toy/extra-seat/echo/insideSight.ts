import * as T from "three";
import { batchObjects, scene, withBatchTag } from "./art";
import { walls, type Point } from "./plan";

// Build the openings from the same full-height wall segments that block
// movement. A sliding door's aperture stays in the list even when closed.
type Portal = [plane: number, left: number, right: number, ...gaps: number[]];
function openings(alongZ: boolean) {
  const rows = new Map<number, [number, number][]>();
  for (const wall of walls) {
    if (
      wall.h < 2.99 ||
      wall.n < 66.8 ||
      wall.n > 165.2 ||
      wall.kind === "dawn"
    ) continue;
    const [a, b, l, r] = alongZ
      ? [wall.n, wall.s, wall.l, wall.r]
      : [wall.l, wall.r, wall.n, wall.s];
    if (b - a > 0.293 || r - l < 0.647) continue;
    const plane = (a + b) * 0.5;
    const strips = rows.get(plane) ?? [];
    strips.push([l, r]);
    rows.set(plane, strips);
  }
  const result: Portal[] = [];
  rows.forEach((strips, plane) => {
    strips.sort(([a], [b]) => a - b);
    const wall: Portal = [plane, strips[0][0], strips[0][1]];
    for (let i = 1; i < strips.length; i++) {
      const [l, r] = strips[i];
      if (l > wall[2]) wall.push(wall[2], l);
      wall[2] = Math.max(wall[2], r);
    }
    result.push(wall);
  });
  return result;
}
const alongZ = openings(true);
const alongX = openings(false);

function crosses(
  eye: number,
  lateral: number,
  a: number,
  b: number,
  left: number,
  right: number,
  portals: Portal[],
) {
  const step = a > eye ? 1 : -1;
  const near = step > 0 ? a - eye : eye - b;
  if (near <= 0.067) return true;
  const far = step > 0 ? b - eye : eye - a;
  let lo = (left - lateral) / (left > lateral ? far : near);
  let hi = (right - lateral) / (right > lateral ? near : far);
  for (let i = 0; i < portals.length; i++) {
    const wall = portals[i];
    const t = (wall[0] - eye) * step;
    if (t < 0.067 || t >= near - 0.048) continue;
    const first = lateral + lo * t;
    const last = lateral + hi * t;
    // A ray clearing either end of the wall must also be kept.
    if (first < wall[1] + 0.124 || last > wall[2] - 0.124) continue;
    let opening = Infinity;
    let end = -Infinity;
    for (let k = 3; k < wall.length; k += 2) {
      const l = wall[k] - 0.138;
      const r = wall[k + 1] + 0.138;
      if (l > last || r < first) continue;
      opening = Math.min(l, opening);
      end = Math.max(r, end);
    }
    if (opening > end) return false;
    // Successive doors restrict the same sight line. For two separated
    // apertures, keep the interval between them as a conservative bound.
    lo = Math.max(lo, (opening - lateral) / t);
    hi = Math.min(hi, (end - lateral) / t);
  }
  return true;
}
export function throughDoors(
  eye: Point,
  left: number,
  right: number,
  near: number,
  far: number,
) {
  return (
    crosses(eye.z, eye.x, near, far, left, right, alongZ) &&
    crosses(eye.x, eye.z, left, right, near, far, alongX)
  );
}

type Sector = { bounds: T.Box3; root: T.Group; batches: T.Mesh[] };
export class InsideSectors {
  private clip = new T.Matrix4();
  private view = new T.Frustum();
  private groups: Sector[] = [];
  constructor(private camera?: T.Camera) {}
  collect<TValue>(
    name: string,
    limits: [number, number, number, number],
    place: () => TValue,
  ) {
    const tag = `echo.${name}`;
    const first = scene.children.length;
    const value = withBatchTag(tag, place);
    const root = new T.Group();
    root.name = tag;
    for (const piece of scene.children.slice(first)) root.add(piece);
    if (root.children.length) scene.add(root);
    const [l, r, n, s] = limits;
    const bounds = new T.Box3(
      new T.Vector3(l, -7.91, n),
      new T.Vector3(r, -3.43, s),
    );
    this.groups.push({ bounds, root, batches: batchObjects(tag) });
    return value;
  }
  private inSight(eye: Point, box: T.Box3) {
    const { min, max } = box;
    return (
      (!this.camera || this.view.intersectsBox(box)) &&
      throughDoors(eye, min.x, max.x, min.z, max.z)
    );
  }
  update(player: Point, stop = Infinity) {
    const eye = this.camera?.position ?? player;
    if (this.camera) {
      this.clip.multiplyMatrices(
        this.camera.projectionMatrix,
        this.camera.matrixWorldInverse,
      );
      this.view.setFromProjectionMatrix(this.clip);
    }
    let active = false;
    for (const sector of this.groups) {
      const show = sector.bounds.min.z < stop && this.inSight(eye, sector.bounds);
      sector.root.visible = show;
      active = active || show;
      // Meshes from fixed() appear later, once the scene-wide light bake
      // has run. Their bounding boxes are in world space, inside each room.
      for (const mesh of sector.batches) {
        const box = mesh.geometry.boundingBox;
        mesh.visible = show && (!box || this.inSight(eye, box));
      }
    }
    return active;
  }
}
