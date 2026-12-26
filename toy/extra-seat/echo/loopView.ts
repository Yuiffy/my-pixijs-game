import * as T from "three";
import { scene } from "./art";
import type { Point } from "./plan";

// Each exit looks into the next room at exactly the post-crossing eye position.
export function loopView(
  camera:T.Camera,
  renderer:T.WebGLRenderer,
  entry:Point,
  entranceWidth = 3.61,
) {
  const target = new T.WebGLRenderTarget(1, 1, { generateMipmaps: false });
  const surface = new T.Mesh(new T.PlaneGeometry(entranceWidth, 2.86), new T.ShaderMaterial({
    uniforms: { entrance: { value: target.texture } },
    vertexShader: `varying vec4 clip;
      void main(){clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}`,
    fragmentShader: `uniform sampler2D entrance; varying vec4 clip;
      void main(){
        gl_FragColor=texture2D(entrance,.5+.5*clip.xy/clip.w);
        #include <colorspace_fragment>
      }`,
  }));
  surface.rotation.y = Math.PI;
  surface.position.set(entry.x, 1.425, entry.z + 0.046);
  surface.visible = false;
  scene.add(surface);
  surface.updateMatrixWorld();
  const screen = new T.Box3().setFromObject(surface);
  const view = new T.Frustum();
  const clip = new T.Matrix4(); const projection = new T.Matrix4();
  const cut = new T.Plane(); const plane = new T.Vector4(); const far = new T.Vector4();
  const size = new T.Vector2();
  return (plaza?:T.Group, x = 0, until = 0, preview?:()=>void) => {
    const { z } = camera.position;
    surface.visible = false;
    if (!plaza || z >= entry.z) return;
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (!view.intersectsBox(screen)) return;
    renderer.getDrawingBufferSize(size);
    // At a distance the door only covers a few pixels. Avoid allocating
    // a new framebuffer every step while running toward it.
    const width = entry.z - z > 11 ? 384 : entry.z - z > 4 ? 768 : 1600;
    const scale = Math.min(1, width / size.x);
    target.setSize(Math.max(1, Math.round(size.x * scale)), Math.max(1, Math.round(size.y * scale)));
    const previous = renderer.getRenderTarget();
    projection.copy(camera.projectionMatrix);
    const wasVisible = plaza.visible;
    const previousX = camera.position.x;
    camera.position.x += x - entry.x;
    camera.position.z += until - entry.z;
    plaza.visible = true;
    camera.updateMatrixWorld();
    try {
      // Oblique near plane cuts away the wall behind the entrance, even
      // with the player looking across the door or crouching at its edge.
      cut.normal.set(0, 0, 1);
      cut.constant = -(until + 0.046);
      cut.applyMatrix4(camera.matrixWorldInverse);
      plane.set(cut.normal.x, cut.normal.y, cut.normal.z, cut.constant);
      far.set(Math.sign(plane.x), Math.sign(plane.y), 1, 1).applyMatrix4(camera.projectionMatrixInverse);
      plane.multiplyScalar(2 / plane.dot(far));
      const m = camera.projectionMatrix.elements;
      m[2] = plane.x; m[6] = plane.y; m[10] = plane.z + 1; m[14] = plane.w;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      preview?.();
      renderer.setRenderTarget(target);
      renderer.render(plaza, camera);
      surface.visible = true;
    } finally {
      renderer.setRenderTarget(previous);
      camera.position.z = z;
      camera.position.x = previousX;
      camera.projectionMatrix.copy(projection);
      camera.projectionMatrixInverse.copy(projection).invert();
      camera.updateMatrixWorld();
      plaza.visible = wasVisible;
    }
  };
}
