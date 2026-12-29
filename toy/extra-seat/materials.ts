import * as T from "three";

// Preserve the painted wear, joints and water stains while adding scanned microstructure.
declare const scans: Record<string, string>;
const loader = new T.TextureLoader();
const source = [
  "wood_table_001",
  "rough_plaster_03",
  "concrete_floor_02",
] as const;
const cache = new Map<string, T.Texture>();
export type ScanSource = (file: string, u: number, v: number) => T.Texture;
function texture(id: number, role: string, u: number, v: number, scan?: ScanSource) {
  const file = `${source[id]}_${role}_1k.jpg`;
  if (scan) return scan(file, u, v);
  const key = [file, u, v].join("/");
  if (!cache.has(key)) {
    const map = loader.load(scans[file]);
    map.wrapS = T.RepeatWrapping;
    map.wrapT = T.RepeatWrapping;
    map.repeat.set(u, v);
    map.anisotropy = 4;
    cache.set(key, map);
  }
  return cache.get(key)!;
}
export function finishScan(
  m: T.MeshStandardMaterial,
  id: number,
  u = 1,
  v = 1,
  scan?: ScanSource,
) {
  const normal = texture(id, "nor_gl", u, v, scan);
  const detail = texture(id, "diff", u, v, scan);
  const rough = texture(id, "rough", u, v, scan);
  m.normalMap = normal;
  m.normalScale.setScalar([0.53, 0.38, 0.45][id]);
  m.roughnessMap = null;
  m.bumpMap = null;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.scan = { value: detail };
    shader.uniforms.wear = { value: rough };
    shader.fragmentShader = `uniform sampler2D scan; uniform sampler2D wear;\n${shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 vec3 detailRGB=texture2D(scan,vNormalMapUv).rgb;
 float brightness=dot(detailRGB,vec3(.299,.587,.114));
 diffuseColor.rgb*=clamp(1.+(brightness-${[0.48, 0.68, 0.55][id]})*1.35,.42,1.55);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor*(texture2D(wear,vNormalMapUv).g*1.4+.18),.18,1.);`,
      )}`;
  };
  m.customProgramCacheKey = () => `scan${id}`;
  return m;
}
