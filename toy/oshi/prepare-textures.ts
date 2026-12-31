import * as T from 'three';
import { afterPaint } from './passage';

// Only warm materials the first view can use. Loading the entire city or
// every decoded character would defeat distance culling and waste VRAM.
function visibleTextures(scene: T.Scene, camera: T.Camera) {
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  const bounds = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const textures = new Set<T.Texture>();
  const materials = new Set<T.Material>();
  const add = (item: unknown) => {
    if (item instanceof T.Texture && item.version && item.image && !item.isRenderTargetTexture) textures.add(item);
  };
  const collect = (material: T.Material) => {
    if (!material.visible || materials.has(material)) return;
    materials.add(material);
    Object.values(material).forEach(add);
    if (material instanceof T.ShaderMaterial) {
      for (const uniform of Object.values(material.uniforms)) add(uniform.value);
    }
  };
  scene.traverseVisible((object) => {
    if (!(object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points)) return;
    if (!object.layers.test(camera.layers) || (object.frustumCulled && !bounds.intersectsObject(object))) return;
    if (Array.isArray(object.material)) object.material.forEach(collect);
    else collect(object.material);
  });
  return textures;
}

// One renderer per game. Avoid paying a frame per atlas again on the next
// trip through the same district. Three still handles subsequent updates.
const warmed = new WeakSet<T.Texture>();

// Upload between paints while the loading card is up. Keep the per-batch
// pixel budget as well as a time budget: uploads can queue asynchronously.
export async function prepareTextures(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
  active: () => boolean,
) {
  const pending = [...visibleTextures(scene, camera)].filter((texture) => !warmed.has(texture));
  let next = 0;
  const upload = async (): Promise<void> => {
    if (!active()) return;
    const end = performance.now() + 5;
    let pixels = 0;
    while (next < pending.length) {
      const texture = pending[next];
      const { width, height } = texture.image;
      if (pixels && (pixels + width * height > 2000000 || performance.now() >= end)) break;
      renderer.initTexture(texture);
      warmed.add(texture);
      pixels += width * height;
      next++;
    }
    if (next === pending.length) return;
    await afterPaint();
    return upload();
  };
  await upload();
}
