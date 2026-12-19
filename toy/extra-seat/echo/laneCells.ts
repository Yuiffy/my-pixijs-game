import * as T from "three";

// Most fittings live in large static InstancedMeshes. Splitting a facade
// into dozens of meshes would cost a draw per cell even for a wide view.
// Cache a sorted copy instead and only pack a new visible prefix when a
// whole cell enters / leaves the frustum. Colors and finishes move with it.
type Cell = {
  bounds: T.Box3;
  start: number;
  count: number;
  visible: boolean;
};
type Attribute = T.InstancedBufferAttribute;
export function sliceInstances(mesh:T.InstancedMesh,names:string[],step=4.18){
  const g = mesh.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  mesh.computeBoundingSphere();
  const bins = new Map<string, { box: T.Box3; slots: number[] }>();
  const m = new T.Matrix4();
  const box = new T.Box3();
  const point = new T.Vector3();
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m);
    box.copy(g.boundingBox!).applyMatrix4(m.premultiply(mesh.matrixWorld));
    box.getCenter(point);
    const key = [
      Math.floor(point.x / step),
      Math.floor(point.y / 2.97),
      Math.floor(point.z / step),
    ].join(":");
    let cell = bins.get(key);
    if (!cell) {
      cell = { box: new T.Box3(), slots: [] };
      bins.set(key, cell);
    }
    cell.box.union(box);
    cell.slots.push(i);
  }
  const cells: Cell[] = [];
  const ordered: number[] = [];
  bins.forEach(({ box: bounds, slots }) => {
    cells.push({
      bounds: bounds.expandByScalar(0.04),
      start: ordered.length,
      count: slots.length,
      visible: true,
    });
    ordered.push(...slots);
  });
  const write = [
    mesh.instanceMatrix,
    mesh.instanceColor!,
    ...names.map(name=>g.getAttribute(name) as Attribute),
  ].map((attr) => {
    const source = new Float32Array(attr.array.length);
    const n = attr.itemSize;
    for (let i = 0; i < ordered.length; i++) {
      const start = ordered[i] * n;
      for (let j = 0; j < n; j++) source[i * n + j] = attr.array[start + j];
    }
    const views=cells.map(cell=>source.subarray(cell.start*n,(cell.start+cell.count)*n));
    attr.setUsage(T.DynamicDrawUsage);
    return (count: number) => {
      let offset = 0;
      for(let i=0;i<cells.length;i++){
        const cell=cells[i];
        if(!cell.visible)continue;
        attr.array.set(views[i],offset);
        offset += cell.count * n;
      }
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, count * n);
      attr.needsUpdate = true;
    };
  });
  return (view: T.Frustum | null,show?:(bounds:T.Box3)=>boolean) => {
    let changed = false;
    let count = 0;
    for (const cell of cells) {
      const visible=!view || (view.intersectsBox(cell.bounds)&&(!show||show(cell.bounds)));
      if (cell.visible !== visible) {
        changed = true;
        cell.visible = visible;
      }
      if (visible) count += cell.count;
    }
    if (!changed) return;
    mesh.count = count;
    if (count > 0) for (const pack of write) pack(count);
  };
}

