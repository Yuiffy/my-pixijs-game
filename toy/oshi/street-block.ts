import type * as T from 'three';

// On phones, don't retain one BufferGeometry per bolt, rail or window
// until the whole district has been built. Append small opaque meshes directly
// to fixed-size pages. The original positions stay in world coordinates so
// culling, road grade and mirrored projection agree at the seams.
export class StreetBlock {
  xyz: Float32Array;
  normal?: Int8Array;
  rgb: Uint8Array;
  indices: Uint16Array;
  vertices = 0;
  count = 0;

  constructor(lit: boolean, nv: number, ni: number) {
    this.xyz = new Float32Array(nv * 3);
    this.rgb = new Uint8Array(nv * 3);
    if (lit) this.normal = new Int8Array(nv * 3);
    this.indices = new Uint16Array(ni);
  }

  fits(vertices: number, indices: number) {
    return this.xyz.length >= (this.vertices + vertices) * 3 && this.count + indices <= this.indices.length;
  }

  push(g: T.BufferGeometry, color: T.Color, base: number) {
    const { position, normal } = g.attributes;
    const { array } = g.index!;
    const start = this.vertices * 3;
    this.xyz.set(position.array, start);
    // Signed normalized normals and linear RGB8 consume six bytes instead
    // of twenty-four. Keep positions in float32 to avoid cracks in the road.
    const r = Math.round(Math.min(1, color.r) * 255);
    const green = Math.round(Math.min(1, color.g) * 255);
    const b = Math.round(Math.min(1, color.b) * 255);
    for (let j = 0; j < position.count; ++j) {
      const i = start + j * 3;
      this.rgb[i] = r;
      this.rgb[i + 1] = green;
      this.rgb[i + 2] = b;
      if (this.normal) {
        this.normal[i] = Math.round(normal.getX(j) * 127);
        this.normal[i + 1] = Math.round(normal.getY(j) * 127);
        this.normal[i + 2] = Math.round(normal.getZ(j) * 127);
      }
    }
    for (let j = 0; j < array.length; j++) this.indices[this.count++] = base + array[j];
    this.vertices += position.count;
  }
}
