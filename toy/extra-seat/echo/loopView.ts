import * as T from "three";
import { scene } from "./art";
import { ownResources } from "./firstFrame";
import type { Point } from "./plan";

// Keep texture coordinates in the full target. Allow two texels for filtering
// at the edge of the doorway, including when it grazes the edge of the screen.
function cropDoor(target: T.WebGLRenderTarget, box: T.Box3, clip: T.Matrix4, corner: T.Vector4) {
  target.scissorTest = false;
  const { width, height } = target;
  target.viewport.set(0, 0, width, height);
  let left = width;
  let right = 0;
  let bottom = height;
  let top = 0;
  for (let i = 0; i < 4; i++) {
    corner.set(i % 2 ? box.max.x : box.min.x, i >= 2 ? box.max.y : box.min.y, box.min.z, 1).applyMatrix4(clip);
    // At a grazing angle the entrance can straddle the camera plane.
    if (corner.w <= 0.001) return;
    const u = (corner.x / corner.w + 1) * (width / 2);
    const v = (corner.y / corner.w + 1) * (height / 2);
    left = Math.min(left, u);
    right = Math.max(right, u);
    bottom = Math.min(bottom, v);
    top = Math.max(top, v);
  }
  left = Math.max(0, Math.floor(left) - 2);
  right = Math.min(width, Math.ceil(right) + 2);
  bottom = Math.max(0, Math.floor(bottom) - 2);
  top = Math.min(height, Math.ceil(top) + 2);
  if (left >= right || bottom >= top || (right - left === width && top - bottom === height)) return;
  target.scissor.set(left, bottom, right - left, top - bottom);
  target.scissorTest = true;
  target.viewport.copy(target.scissor);
}

// Scissoring alone still submits the shops on both sides of a narrow
// doorway. Crop the view frustum after the oblique cut. The matching
// viewport cancels this transform in pixels, including on a tilted view.
// Leave depth and w unchanged so the threshold clips as before.
function narrowView(target: T.WebGLRenderTarget, projection: T.Matrix4, scratch: T.Matrix4) {
  if (!target.scissorTest) return;
  const { width, height } = target;
  const { x, y, z: w, w: h } = target.viewport;
  scratch.makeScale(width / w, height / h, 1);
  scratch.setPosition((width - w - 2 * x) / w, (height - h - 2 * y) / h, 0);
  projection.premultiply(scratch);
}

// Only one doorway can be seen in a district at a time. All three surfaces
// own this same handle, so releasing the room or leaving a film is idempotent.
export function loopBuffer() {
  const target = new T.WebGLRenderTarget(1, 1, { generateMipmaps: false });
  let live = false;
  return {
    target,
    bind(renderer: T.WebGLRenderer) {
      renderer.setRenderTarget(target);
      live = true;
    },
    dispose() {
      if (!live) return;
      live = false;
      target.dispose();
    },
  };
}

// Each exit looks into the next room at exactly the post-crossing eye position.
export function loopView(
  camera:T.Camera,
  renderer:T.WebGLRenderer,
  entry:Point,
  entranceWidth = 3.61,
  buffer = loopBuffer(),
) {
  const { target } = buffer;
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
  ownResources(surface, buffer);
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
    // Upgrade on the way in. Backing up half a step near a boundary
    // shouldn't reallocate both the color and depth buffers every step.
    const distance = entry.z - z;
    const farAt = target.width > 384 ? 11.5 : 11;
    const nearAt = target.width > 768 ? 4.5 : 4;
    const width = distance > farAt ? 384 : distance > nearAt ? 768 : 1600;
    const scale = Math.min(1, width / size.x);
    target.setSize(Math.max(1, Math.round(size.x * scale)), Math.max(1, Math.round(size.y * scale)));
    // setSize resets target.scissor even when the resolution stays the same.
    cropDoor(target, screen, clip, far);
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
      narrowView(target, camera.projectionMatrix, clip);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      preview?.();
      buffer.bind(renderer);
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
