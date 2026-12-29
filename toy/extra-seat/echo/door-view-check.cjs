// A cropped doorway must sample the same pixels as a full-width rendering,
// even at the edge of the screen and on the first frame after a resize.
const assert = require("node:assert/strict");

module.exports = ({ loopBuffer, loopView, scene, Group, PerspectiveCamera, Vector4 }) => {
  const room = new Group();
  room.visible = false;
  const camera = new PerspectiveCamera(70, 16 / 9, 0.035, 150);
  const buffer = loopBuffer();
  const previous = {};
  let bound = previous;
  let frames = 0;
  let crops = 0;
  let projection;
  let size;
  const renderer = {
    getDrawingBufferSize: v => v.set(...size),
    getRenderTarget: () => bound,
    setRenderTarget: f => { bound = f; },
    render(group, eye) {
      assert.equal(group, room);
      assert.equal(eye, camera);
      assert(room.visible);
      assert.equal(bound, buffer.target);
      frames++;
      const { width, height, viewport, scissorTest, scissor } = bound;
      if (scissorTest) {
        assert(viewport.equals(scissor));
        crops++;
      } else assert.equal(viewport.toArray().join(","), [0, 0, width, height].join(","));
      const a = projection.elements;
      const b = eye.projectionMatrix.elements;
      for (const i of [3, 7, 11, 15]) assert.equal(a[i], b[i]);
      // Points on a real doorway and both sides of the floor beyond.
      for (const x of [-1.8, 0.11, 1.8]) for (const y of [0, 1.59, 2.85]) {
        const v = new Vector4(x, y, 0.546, 1).applyMatrix4(eye.matrixWorldInverse);
        const full = v.clone().applyMatrix4(projection);
        const cut = v.clone().applyMatrix4(eye.projectionMatrix);
        if (full.w <= 0.001) continue;
        const dx = viewport.x + (cut.x / cut.w + 1) * (viewport.z / 2) - (full.x / full.w + 1) * (width / 2);
        const dy = viewport.y + (cut.y / cut.w + 1) * (viewport.w / 2) - (full.y / full.w + 1) * (height / 2);
        assert(Math.hypot(dx, dy) < 1e-7, "the view must not swim across the threshold");
        assert(Math.abs(cut.z + cut.w) < 1e-7, "oblique clipping plane moved");
      }
    },
  };
  const preview = loopView(camera, renderer, { x: 220, z: 48.96 }, 3.61, buffer);
  const door = scene.children.at(-1);
  for (size of [[1280, 720], [320, 562], [2048, 878]]) {
    camera.aspect = size[0] / size[1];
    camera.updateProjectionMatrix();
    projection = camera.projectionMatrix.clone();
    for (const distance of [12, 9.73, 4.41, 3.78, 0.72, 0.078, 1.93, 10.1]) {
      for (const yaw of [0, 0.47, -0.61, Math.PI]) {
        camera.rotation.order = "YXZ";
        camera.position.set(220.54, 1.57, 48.96 - distance);
        camera.rotation.set(-0.082, Math.PI + yaw, 0.037);
        camera.updateMatrixWorld();
        const eye = camera.position.clone();
        const before = frames;
        preview(room, 0, 0.5);
        assert.equal(bound, previous);
        assert(!room.visible);
        assert(camera.position.distanceTo(eye) < 1e-10);
        assert(camera.projectionMatrix.equals(projection));
        assert(camera.projectionMatrixInverse.equals(projection.clone().invert()));
        assert.equal(door.visible, frames > before);
        if (!yaw) assert.equal(frames, before + 1);
        if (yaw === Math.PI) assert.equal(frames, before);
      }
    }
  }
  assert(crops > 20 && frames > crops);
  preview();
  assert(!door.visible);
  buffer.dispose();
  scene.remove(door);
  door.geometry.dispose();
  door.material.dispose();
  console.log("Door views agree in pixels and depth", frames, "cropped", crops);
};
