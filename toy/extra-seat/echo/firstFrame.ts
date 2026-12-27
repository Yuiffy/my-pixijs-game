import * as T from "three";
import { surfaceTextures } from "./art";

function texturesOf(material: T.Material, visit: (value: unknown) => void) {
  if (material instanceof T.ShaderMaterial) Object.values(material.uniforms).forEach(v => visit(v.value));
  else {
    Object.values(material).forEach(visit);
    surfaceTextures(material, visit);
  }
}

// Keep the CPU-side scene graph and collision map: rebuilding those for
// a replay would register the same lights and colliders twice. Three can
// upload these buffers again if a later chapter returns to this room.
export function releaseRoom(root: T.Object3D) {
  const textures = new Set<T.Texture>();
  const geometry = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  const remember = (value: unknown) => {
    if (value instanceof T.Texture && !value.isRenderTargetTexture) textures.add(value);
  };
  root.traverse(object => {
    if (object instanceof T.Sprite) materials.add(object.material);
    else if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) {
      geometry.add(object.geometry);
      if (Array.isArray(object.material)) object.material.forEach(m => materials.add(m));
      else materials.add(object.material);
      if (object instanceof T.InstancedMesh) object.dispose();
    }
  });
  materials.forEach(material => texturesOf(material, remember));
  geometry.forEach(g => g.dispose());
  textures.forEach(t => t.dispose());
}

// Stage only textures that can be seen from the entrance. Uploading a whole
// neighbourhood would make a trip to the front door as costly as playing it.
export function firstFrame(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
  const seen = new Set<T.Texture>();
  const planes = new T.Frustum();
  const matrix = new T.Matrix4();
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  planes.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const collect = (value: unknown) => {
    if (!(value instanceof T.Texture) || value.isRenderTargetTexture || !value.version) return;
    if (value.image && value.image.width && value.image.height) seen.add(value);
  };
  function maps(material: T.Material) {
    if (!material.visible) return;
    texturesOf(material, collect);
  }
  scene.traverseVisible(object => {
    if (!object.layers.test(camera.layers)) return;
    if (object instanceof T.Sprite) {
      if (!object.frustumCulled || planes.intersectsSprite(object)) maps(object.material);
    } else if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) {
      if (object.frustumCulled && !planes.intersectsObject(object)) return;
      if (Array.isArray(object.material)) object.material.forEach(maps);
      else maps(object.material);
    }
  });
  const queue = Array.from(seen);
  let at = 0;
  // Some drivers queue an entire batch before blocking. Bound both the
  // CPU time spent in this tick and the amount of image data submitted.
  return () => {
    if (at === queue.length) return 1;
    const start = performance.now();
    let pixels = 0;
    while (at < queue.length) {
      const map = queue[at++];
      const { image } = map;
      if (!image) continue;
      renderer.initTexture(map);
      pixels += image.width * image.height;
      if (pixels >= 1400000 || performance.now() - start >= 4) break;
    }
    // Submit the first draw on a new animation frame. This also gives
    // the last large upload a chance to finish before the GPU is queried.
    return at / (queue.length + 1);
  };
}
