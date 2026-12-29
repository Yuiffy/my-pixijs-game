import { StreetBlock } from './street-block';
import { compact, recoveryGraphics } from './mobile-profile';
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

// More than 600 cells can be open at the same time. Sparse cells should
// pay for one small block, not a full 8K-vertex mesh. Keep the same split
// points and index order for culling, with one final copy into each buffer.
class StreetPage {
  private blocks: StreetBlock[] = [];
  vertices = 0;
  count = 0;
  constructor(private shaded: boolean) {}

  fits(vertices: number, indices: number) {
    return this.vertices + vertices <= 8192 && this.count + indices <= 24576;
  }

  push(g: T.BufferGeometry, color: T.Color) {
    const n = g.attributes.position.count;
    const i = g.index!.count;
    let block = this.blocks[this.blocks.length - 1];
    if (!block?.fits(n, i)) {
      block = new StreetBlock(this.shaded, Math.max(768, n), Math.max(2048, i));
      this.blocks.push(block);
    }
    block.push(g, color, this.vertices);
    this.vertices += n;
    this.count += i;
  }

  geometry() {
    const g = new T.BufferGeometry();
    const size = this.vertices * 3;
    const xyz = new Float32Array(size);
    const rgb = new Uint8Array(size);
    const normal = this.shaded ? new Int8Array(size) : undefined;
    const indices = new Uint16Array(this.count);
    let v = 0;
    let i = 0;
    for (const block of this.blocks) {
      const n = block.vertices * 3;
      xyz.set(block.xyz.subarray(0, n), v);
      rgb.set(block.rgb.subarray(0, n), v);
      if (normal) normal.set(block.normal!.subarray(0, n), v);
      indices.set(block.indices.subarray(0, block.count), i);
      v += n;
      i += block.count;
    }
    this.blocks.length = 0;
    g.setIndex(new T.BufferAttribute(indices, 1));
    g.setAttribute('position', new T.BufferAttribute(xyz, 3));
    g.setAttribute('color', new T.BufferAttribute(rgb, 3, true));
    if (normal) g.setAttribute('normal', new T.BufferAttribute(normal, 3, true));
    return g;
  }
}

// Planes cut to the local slope can have more than four vertices. Collapse
// foliage in small batches without regrouping triangles across culling cells.
function patchId(g: T.BufferGeometry) {
  const p = g.attributes.position;
  return Math.floor(p.getX(0) / 44) + Math.floor(p.getZ(0) / 44) * 64;
}

// A plain opaque box is copied into a street page synchronously. Recycle
// that input only; textured or custom materials can retain a mesh until finish.
// drape() replaces its attributes when it cuts a face at a change of slope.
export function streetBox() {
  const source = new T.BoxGeometry();
  const g = new T.BoxGeometry();
  const { position, normal, uv } = g.attributes;
  const index = g.index!;
  return (m: T.Material, w: number, h: number, d: number) => {
    if (!simple(m)) return new T.BoxGeometry(w, h, d);
    g.setAttribute('position', position);
    g.setAttribute('normal', normal);
    g.setAttribute('uv', uv);
    g.setIndex(index);
    normal.array.set(source.attributes.normal.array);
    const unit = source.attributes.position.array;
    const a = position.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i] = w * unit[i];
      a[i + 1] = h * unit[i + 1];
      a[i + 2] = d * unit[i + 2];
    }
    return g;
  };
}

export function streetBatches(scene: T.Scene) {
  const leaves = new Map<T.Material, Map<number, T.BufferGeometry[]>>();
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  const pages = new Map<number, StreetPage>();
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
  function put(g: T.BufferGeometry, m: T.Material) {
    if (
      compact && (m instanceof T.MeshStandardMaterial || m instanceof T.MeshBasicMaterial) &&
      simple(m) && g.index && g.attributes.normal && g.attributes.position.count <= 65534
    ) {
      const p = g.attributes.position;
      const shaded = m instanceof T.MeshStandardMaterial;
      const id = Math.floor(p.getX(0) / 25) + Math.floor(p.getZ(0) / 25) * 128;
      const key = id * 2 + Number(shaded);
      let page = pages.get(key);
      if (!page?.fits(p.count, g.index.count)) {
        if (page) add(page.geometry(), shaded ? lit : unlit, true);
        page = new StreetPage(shaded);
        pages.set(key, page);
      }
      page.push(g, m.color);
      return;
    }
    if (!batches.has(m)) batches.set(m, []);
    if (compact && m instanceof T.MeshLambertMaterial && m.map && !m.transparent && g instanceof T.PlaneGeometry) {
      if (!leaves.has(m)) leaves.set(m, new Map());
      const byCell = leaves.get(m)!;
      const key = patchId(g);
      if (!byCell.has(key)) byCell.set(key, []);
      const part = byCell.get(key)!;
      part.push(g);
      if (part.length < 96) return;
      batches.get(m)!.push(BufferGeometryUtils.mergeGeometries(part));
      part.length = 0;
    } else batches.get(m)!.push(g);
  }
  function finish() {
    for (const [key, page] of pages) {
      add(page.geometry(), key % 2 ? lit : unlit, true);
      pages.delete(key);
    }
    for (const [m, byCell] of leaves) {
      for (const part of byCell.values()) if (part.length) batches.get(m)!.push(BufferGeometryUtils.mergeGeometries(part));
    }
    leaves.clear();
    for (const [m, geos] of batches) {
      if (
        compact || !simple(m) ||
        !(m instanceof T.MeshStandardMaterial || m instanceof T.MeshBasicMaterial) ||
        geos.some((g) => !g.index || !g.attributes.normal)
      ) {
        // Keep custom shaders and transparent surfaces in the original order.
        // Long opaque rows may span a whole district. Split the larger ones so
        // their distant parts don't have to be uploaded on the first frame.
        if (
          compact && !m.transparent && m.onBeforeCompile === T.Material.prototype.onBeforeCompile &&
          geos.length > 1 && geos.reduce((n, g) => n + g.attributes.position.count, 0) > 9500
        ) {
          const chunks = new Map<number, T.BufferGeometry[]>();
          for (const g of geos) {
            const id = patchId(g);
            if (!chunks.has(id)) chunks.set(id, []);
            chunks.get(id)!.push(g);
          }
          for (const part of chunks.values()) add(BufferGeometryUtils.mergeGeometries(part), m);
        } else add(BufferGeometryUtils.mergeGeometries(geos), m);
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
    groups.clear();
    return (eye: T.Vector3, weather: number, outing: boolean, aboard = false) => {
      const underground = isBasement({ x: eye.x, z: eye.z, y: eye.y - datum(eye.x, eye.z) });
      // The reflection camera uses independent frustum culling. Only reject
      // a box if even its nearest corner lies outside the useful fog radius.
      const fogRange = underground ? 65 : outing ? 201 : weather === 2 ? 102 : weather === 1 ? 124 : 158;
      const distance = recoveryGraphics ? Math.min(fogRange, 67) : compact ? Math.min(fogRange, outing ? 131 : 88) : fogRange;
      for (const { mesh, box, horizon } of cells) {
        if (horizon && !underground) {
          mesh.visible = true;
          continue;
        }
        const x = Math.max(box.min.x - eye.x, eye.x - box.max.x, 0);
        const z = Math.max(box.min.z - eye.z, eye.z - box.max.z, 0);
        // The centre of the tour is 90 m from the pier. Keep the
        // waterfront only, without enlarging the city's upload budget.
        const shore = aboard && box.max.z > 117 && box.min.x < 125 && box.max.x > -103;
        const limit = shore ? Math.max(distance, recoveryGraphics ? 103 : 156) : distance;
        mesh.visible = x * x + z * z <= limit * limit;
      }
    };
  }
  return { put, finish };
}
