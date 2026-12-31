import { ageStreetTrim } from './street-metal';
import { StreetBlock } from './street-block';
import { compact, recoveryGraphics } from './mobile-profile';
import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import { datum } from './relief';
import { isBasement } from './river-ground';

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

// More than 600 cells can be open at the same time. Sparse cells should
// pay for one small block, not a full 8K-vertex mesh. Keep the same split
// points and index order for culling, with one final copy into each buffer.
class StreetPage {
  private blocks: StreetBlock[] = [];
  vertices = 0;
  count = 0;
  constructor(private shaded: boolean) {}

  fits(vertices: number, indices: number) {
    if (!compact) return this.vertices + vertices <= 65534;
    return this.vertices + vertices <= 8192 && this.count + indices <= 24576;
  }

  push(g: T.BufferGeometry, color: T.Color) {
    const n = g.attributes.position.count;
    const i = g.index!.count;
    let block = this.blocks[this.blocks.length - 1];
    if (!block?.fits(n, i)) {
      block = new StreetBlock(this.shaded, Math.max(768, n), Math.max(2048, i), compact);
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
    const rgb = compact ? new Uint8Array(size) : new Float32Array(size);
    const normal = this.shaded ? compact ? new Int8Array(size) : new Float32Array(size) : undefined;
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
    g.setAttribute('color', new T.BufferAttribute(rgb, 3, compact));
    if (normal) g.setAttribute('normal', new T.BufferAttribute(normal, 3, compact));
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
  ageStreetTrim(lit);
  type Cell = { mesh: T.Mesh; box: T.Box3; horizon: boolean };
  const cells: Cell[] = [];
  // These batches have identity transforms and already contain the slope in
  // their vertices. A sphere encloses a lot of empty air around a shop row.
  // Test the tighter box against each pass's actual projection, including
  // the oblique clipping plane of the pavement reflection.
  const nearby: Cell[] = [];
  const clip = new T.Matrix4();
  const frustum = new T.Frustum();
  scene.onBeforeRender = (_, __, camera) => {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip, camera.coordinateSystem, camera.reversedDepth);
    for (const { mesh, box } of nearby) mesh.visible = frustum.intersectsBox(box);
  };
  scene.onAfterRender = () => {
    for (const { mesh } of nearby) mesh.visible = true;
  };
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
      const horizon = box.max.y > 19 || box.max.x - box.min.x > 124 || box.max.z - box.min.z > 124;
      mesh.frustumCulled = false;
      cells.push({ mesh, box: box.clone().expandByScalar(0.02), horizon });
    }
    scene.add(mesh);
  }
  function put(g: T.BufferGeometry, m: T.Material) {
    if (
      (m instanceof T.MeshStandardMaterial || m instanceof T.MeshBasicMaterial) &&
      simple(m) && g.index && g.attributes.normal && g.attributes.position.count <= 65534
    ) {
      const p = g.attributes.position;
      const shaded = m instanceof T.MeshStandardMaterial;
      const id = compact
        ? Math.floor(p.getX(0) / 25) + Math.floor(p.getZ(0) / 25) * 128
        : Math.floor((p.getX(0) + 20) / 40) + Math.floor((p.getZ(0) + 20) / 40) * 64;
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
  function* finish() {
    for (const [key, page] of pages) {
      yield;
      add(page.geometry(), key % 2 ? lit : unlit, true);
      pages.delete(key);
    }
    for (const [m, byCell] of leaves) {
      for (const part of byCell.values()) if (part.length) batches.get(m)!.push(BufferGeometryUtils.mergeGeometries(part));
    }
    leaves.clear();
    for (const [m, geos] of batches) {
      yield;
      // Keep custom shaders and transparent surfaces in the original order.
      // Long opaque rows may span a whole district. Split the larger ones so
      // their distant parts don't have to be uploaded on the first frame.
      if (
        (compact || m.vertexColors) && !m.transparent && m.onBeforeCompile === T.Material.prototype.onBeforeCompile &&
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
    }
    batches.clear();
    return (eye: T.Vector3, weather: number, outing: boolean, aboard = false) => {
      const underground = isBasement({ x: eye.x, z: eye.z, y: eye.y - datum(eye.x, eye.z) });
      // The reflection camera uses independent frustum culling. Only reject
      // a box if even its nearest corner lies outside the useful fog radius.
      const fogRange = underground ? 65 : outing ? 201 : weather === 2 ? 102 : weather === 1 ? 124 : 158;
      const distance = recoveryGraphics ? Math.min(fogRange, 67) : compact ? Math.min(fogRange, outing ? 131 : 88) : fogRange;
      nearby.length = 0;
      for (const cell of cells) {
        const { mesh, box, horizon } = cell;
        if (horizon && !underground) {
          nearby.push(cell);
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
        if (mesh.visible) nearby.push(cell);
      }
    };
  }
  return { put, finish };
}
