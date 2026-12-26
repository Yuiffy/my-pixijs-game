import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import { datum } from './relief';
import { isBasement } from './river-ground';

type Slice = { g: T.BufferGeometry; color: T.Color };
type Batch = { material: T.Material; parts: Slice[] };
const simple = (m: T.Material) => {
  if (
    m.transparent ||
    !('fog' in m && m.fog) ||
    m.side !== T.FrontSide ||
    m.vertexColors ||
    !m.depthWrite ||
    !m.depthTest ||
    m.alphaTest > 0 ||
    m.opacity !== 1 ||
    m.polygonOffset ||
    m.blending !== T.NormalBlending ||
    !m.toneMapped ||
    m.onBeforeCompile !== T.Material.prototype.onBeforeCompile
  ) return false;
  if (m instanceof T.MeshStandardMaterial) {
    return (
      m.type === 'MeshStandardMaterial' &&
      m.roughness === 0.61 &&
      m.metalness === 0 &&
      !m.emissive.getHex() &&
      !m.map &&
      !m.normalMap &&
      !m.bumpMap &&
      !m.roughnessMap &&
      !m.displacementMap &&
      !m.aoMap &&
      !m.alphaMap &&
      !m.envMap
    );
  }
  return m instanceof T.MeshBasicMaterial && !m.map && !m.aoMap && !m.alphaMap && !m.envMap && !m.wireframe;
};

// Only untextured, opaque, identical shading models share a batch. Retain
// full-precision linear colour, so dark shop trim doesn't lose its colour in fog.
// Writing directly avoids duplicating the thousands of little source buffers.
function combine(geos: Slice[], lit: boolean) {
  let nv = 0;
    let ni = 0;
  for (const { g } of geos) {
    nv += g.attributes.position.count;
    ni += g.index!.count;
  }
  const xyz = new Float32Array(nv * 3);
    const colors = new Float32Array(nv * 3);
  const normals = lit ? new Float32Array(nv * 3) : null;
  const index = nv > 65534 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0;
    let f = 0;
  for (const { g, color } of geos) {
    xyz.set(g.attributes.position.array, v * 3);
    if (normals) normals.set(g.attributes.normal.array, v * 3);
    const a = g.index!.array;
    for (let j = 0; j < a.length; j++) index[f++] = v + a[j];
    const end = v + g.attributes.position.count;
    const { r } = color;
      const { b } = color;
      const green = color.g;
    for (; v < end; v++) {
      colors[v * 3] = r;
      colors[v * 3 + 1] = green;
      colors[v * 3 + 2] = b;
    }
  }
  const mesh = new T.BufferGeometry();
  mesh.setIndex(new T.BufferAttribute(index, 1));
  mesh.setAttribute('position', new T.BufferAttribute(xyz, 3));
  mesh.setAttribute('color', new T.BufferAttribute(colors, 3));
  if (normals) mesh.setAttribute('normal', new T.BufferAttribute(normals, 3));
  return mesh;
}

export function streetBatches(scene: T.Scene, batches: Map<T.Material, T.BufferGeometry[]>) {
  const unlit = new T.MeshBasicMaterial({ vertexColors: true });
  const lit = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61 });
  const groups = new Map<number, Batch>();
  const cells: { mesh: T.Mesh; box: T.Box3; horizon: boolean }[] = [];
  function add(g: T.BufferGeometry, m: T.Material, cluster = false) {
    const mesh = new T.Mesh(g, m);
    mesh.matrixAutoUpdate = false;
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const box = g.boundingBox!;
    // Distant silhouettes, the far bridges and the skyline have their own
    // haze. They must not disappear at a street-detail threshold.
    if (
      cluster ||
      (m.onBeforeCompile === T.Material.prototype.onBeforeCompile && !m.transparent && 'fog' in m && m.fog)
    ) {
      cells.push({ mesh, box, horizon: box.max.y > 19 || box.max.x - box.min.x > 124 || box.max.z - box.min.z > 124 });
    }
    scene.add(mesh);
  }
  for (const [m, geos] of batches) {
    if (
      !simple(m) ||
      !(m instanceof T.MeshStandardMaterial || m instanceof T.MeshBasicMaterial) ||
      geos.some((g) => !g.index || !g.attributes.normal)
    ) {
      add(BufferGeometryUtils.mergeGeometries(geos), m);
      continue;
    }
    const material = m instanceof T.MeshStandardMaterial ? lit : unlit;
    for (const g of geos) {
      const p = g.attributes.position;
      const x = p.getX(0);
        const z = p.getZ(0);
      const cell = Math.floor((x + 20) / 40) + Math.floor((z + 20) / 40) * 64;
      const key = cell * 2 + Number(material === lit);
      let bucket = groups.get(key);
      if (!bucket) {
        bucket = { material, parts: [] };
        groups.set(key, bucket);
      }
      bucket.parts.push({ g, color: m.color });
    }
  }
  for (const { material, parts } of groups.values()) add(combine(parts, material === lit), material, true);
  batches.clear();
  return (eye: T.Vector3, weather: number, outing: boolean) => {
    const underground = isBasement({ x: eye.x, z: eye.z, y: eye.y - datum(eye.x, eye.z) });
    // The reflection camera uses independent frustum culling. Only reject
    // a box if even its nearest corner lies outside the useful fog radius.
    const distance = underground ? 65 : outing ? 201 : weather === 2 ? 102 : weather === 1 ? 124 : 158;
    for (const { mesh, box, horizon } of cells) {
      if (horizon && !underground) {
        mesh.visible = true;
        continue;
      }
      const x = Math.max(box.min.x - eye.x, eye.x - box.max.x, 0);
      const z = Math.max(box.min.z - eye.z, eye.z - box.max.z, 0);
      mesh.visible = x * x + z * z <= distance * distance;
    }
  };
}
