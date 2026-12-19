import * as T from "three";
import { riverX } from "./datePlan";

// The plaza is static, apart from the doors and sheets of water. Baking the
// solids once lets small fittings, chairs and counters shade their neighbours
// without a scene-wide shadow pass. Stack six overlapping 24 x 28 m tiles
// along the vertical texture axis to stay under WebGL 2's minimum 3D limit.
const samples = 6;
const xTile = 24;
const zTile = 28;
const pad = 2;
const width = (xTile + 2 * pad) * samples;
const depth = (zTile + 2 * pad) * samples;
const layer = 32;
const height = 6 * layer;
const west = riverX - xTile;
const start = -2;
const lift = 4;

export function bakeOcclusion(
  batches: Map<string, { transforms: T.Matrix4[]; kinds: number[]; shape: T.BufferGeometry }>,
) {
  const data = new Uint8Array(width * height * depth);
  // Store area coverage instead of fully filling every cell touched by a
  // primitive. Thin rails and little flowers should only give a faint shade.
  function stamp(m: T.Matrix4, density: number) {
    const e = m.elements;
    const dx = (Math.abs(e[0]) + Math.abs(e[4]) + Math.abs(e[8])) * 0.5;
    const dy = (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) * 0.5;
    const dz = (Math.abs(e[2]) + Math.abs(e[6]) + Math.abs(e[10])) * 0.5;
    const x = e[12] - west;
    const y = e[13];
    const z = e[14] - start;
    if (y + dy < 0.025 || y - dy > 3.29 || dx * dy * dz < 0.0000007) return;
    const fraction = Math.abs(m.determinant()) / (8 * dx * dy * dz);
    const mass = density * Math.min(1, fraction);
    const low = lift + Math.max(-0.12, y - dy) * samples;
    const high = lift + Math.min(3.39, y + dy) * samples;
    for (let row = 0; row < 3; row++) {
      const near = (z - dz + pad - row * zTile) * samples;
      const far = (z + dz + pad - row * zTile) * samples;
      if (far <= 0 || near >= depth) continue;
      for (let side = 0; side < 2; side++) {
        const left = (x - dx + pad - side * xTile) * samples;
        const right = (x + dx + pad - side * xTile) * samples;
        if (right <= 0 || left >= width) continue;
        const yOffset = (row * 2 + side) * layer;
        for (let k = Math.max(0, Math.floor(near)); k < Math.min(depth, far); k++) {
          const slice = (Math.min(k + 1, far) - Math.max(k, near)) * mass;
          for (let j = Math.floor(low); j < high; j++) {
            const line = (Math.min(j + 1, high) - Math.max(j, low)) * slice;
            const base = (k * height + yOffset + j) * width;
            for (let i = Math.max(0, Math.floor(left)); i < Math.min(width, right); i++) {
              const index = base + i;
              const area = line * (Math.min(i + 1, right) - Math.max(i, left));
              data[index] = Math.min(255, data[index] + Math.round(area * 255));
            }
          }
        }
      }
    }
  }
  batches.forEach(({ shape, kinds, transforms }) => {
    const volume = shape.type === "BoxGeometry" ? 1 : shape.type === "CylinderGeometry" ? 0.79 : 0.52;
    transforms.forEach((matrix, i) => {
      const kind = kinds[i];
      if (kind !== 4 && kind !== 9 && kind !== 7) stamp(matrix, volume);
    });
  });
  const map = new T.Data3DTexture(data, width, height, depth);
  map.format = T.RedFormat;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export const contactGLSL = `
  uniform highp sampler3D structure;
  const vec3 pitch=vec3(${samples / width},${samples / height},${samples / depth});
  vec3 tile(vec3 p){
    p.xz-=vec2(${west}.,${start}.);
    vec2 size=vec2(${xTile}.,${zTile}.);
    vec2 grid=clamp(floor(p.xz/size),vec2(0.),vec2(1.,2.));
    p.xz+=(${pad}.-grid*size);
    p.y+=(${lift}.+dot(grid,vec2(${layer}.,${2 * layer}.)))/${samples}.;
    return p*pitch;
  }
  float blocking(vec3 p, vec3 n, vec3 key) {
    vec3 uvw=tile(p);
    vec3 face=n*pitch;
    float near=textureLod(structure,uvw+.136*face,.3).r;
    float ambient=textureLod(structure,uvw+.33*face,1.6).r;
    vec3 ray=key*pitch;
    float local=textureLod(structure,uvw+.09*face+.23*ray,.32).r;
    float distant=textureLod(structure,uvw+.14*face+.69*ray,1.17).r;
    float facing=smoothstep(-.12,.43,dot(key,n));
    float factor=.76*near+.95*ambient+(.63*local+1.11*distant)*facing;
    return mix(1.,max(.115,exp(-1.49*factor)),1.-smoothstep(2.97,3.56,p.y));
  }
`;
