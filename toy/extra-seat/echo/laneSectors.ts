import { sectorSlices } from "./laneSlices";
import * as T from "three";
import { scene } from "./art";

// Openings in the opaque walls, padded beyond the actual frame. Street
// signs can be seen through the station entrance and the two platform
// doors face opposite ends of the train. A distance cutoff would either
// lose these views or draw the entire street from inside a closed car.
const holes = [
  [16.05, -1.85, 1.85, -0.45, 3.39],
  [21.92, -1.85, 1.85, -4, 0.18],
  [28.92, -1.94, 1.94, -3.93, 12.14],
  [45.08, -2.25, 2.25, -4.02, 0.39],
  [50.91, -2.25, 2.25, -7.62, -3.83],
  [67.1, -2.25, 2.25, -7.55, -3.83],
  [73.01, 12.48, 15.52, -7.55, -3.83],
  [77.01, -15.52, -12.48, -7.55, -3.83],
  [83.08, -16.25, -11.75, -7.55, -3.83],
  [88.97, -15.15, -12.85, -7.55, -3.79],
].map(([z, l, r, low, high]) => ({
  z,
  l,
  r,
  low,
  high,
  bounds: new T.Box3(new T.Vector3(l, low, z - 0.12), new T.Vector3(r, high, z + 0.12)),
}));

function throughOpenings(eye: T.Vector3, bounds: T.Box3, view: T.Frustum) {
  const { x, y, z } = eye;
  const { min, max } = bounds;
  if (z >= min.z && z <= max.z) return true;
  // Intersect angular intervals from eye to box and each intervening
  // opening. Slopes are measured against unsigned depth in either direction.
  const near = z < min.z ? min.z - z : z - max.z;
  const far = z < min.z ? max.z - z : z - min.z;
  if (near < 0.24) return true;
  let left = (min.x - x) / (x < min.x ? far : near);
  let right = (max.x - x) / (x > max.x ? far : near);
  let low = (min.y - y) / (y < min.y ? far : near);
  let high = (max.y - y) / (y > max.y ? far : near);
  for (const door of holes) {
    const depth = z < min.z ? door.z - z : z - door.z;
    if (depth < 0.23 || depth > near - 0.06) continue;
    if (!view.intersectsBox(door.bounds)) return false;
    left = Math.max(left, (door.l - x) / depth);
    right = Math.min(right, (door.r - x) / depth);
    low = Math.max(low, (door.low - y) / depth);
    high = Math.min(high, (door.high - y) / depth);
    if (right < left || high < low) return false;
  }
  return true;
}

// One material per primitive keeps draw calls low. Its sphere can cover
// the whole block even when only one shop front is in frame. Cull slim
// boxes first. Animations and collision updates still run.
export class LaneSectors {
  private view = new T.Frustum();
  private clip = new T.Matrix4();
  private sectors: { root: T.Object3D; bounds: T.Box3; slices: ReturnType<typeof sectorSlices> }[] = [];
  constructor(private camera?: T.Camera) {}
  include(root: T.Object3D, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    const bounds = new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1));
    this.sectors.push({ root, bounds, slices: [] });
  }
  collect<A>(name: string, limits: [number, number, number, number, number, number], place: () => A) {
    const n = scene.children.length;
    const result = place();
    const root = new T.Group();
    root.name = name;
    for (const object of scene.children.slice(n)) root.add(object);
    scene.add(root);
    this.include(root, ...limits);
    return result;
  }
  seal() {
    // All static pools belonging to this part of the city now exist.
    for (const area of this.sectors) area.slices = sectorSlices(area.root, area.bounds, !!this.camera);
  }
  private readonly throughDoor = (bounds: T.Box3) => !this.camera || throughOpenings(this.camera.position, bounds, this.view);
  refresh(checkCells = false) {
    const { camera } = this;
    if (!camera) return;
    this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.view.setFromProjectionMatrix(this.clip);
    // A doorway may admit part of a large frontage. Use the same padded
    // openings for its static cells, without gating occupants or animations.
    const test = checkCells ? this.throughDoor : undefined;
    for (const { root, bounds, slices } of this.sectors) {
      root.visible = this.view.intersectsBox(bounds) && this.throughDoor(bounds);
      if (root.visible) for (const update of slices) update(this.view, test);
    }
  }
}
