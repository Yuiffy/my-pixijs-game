import * as T from "three";
import { cast } from "./cast";
import { ownResources, releaseRoom } from "./firstFrame";
import { clamp } from "./plan";
import type { Play } from "./play";

// A separate cast appears only in the carriage windows. Render
// from the same eye as the walk so leaning and moving give real parallax.
export const ghostGlass = { value: new T.Vector2() };
export const carriageReply = { value: null as T.Texture | null };
export const glassTaps = { value: new T.Vector4() };

function reflector(owner: T.Group) {
  const other = new T.Scene();
  const rain = cast("date");
  const uninvited = [cast("guest", 5), cast("guest", 6), cast("guest", 7)];
  other.add(rain.root, ...uninvited.map((guest) => guest.root));
  const memory = new T.WebGLRenderTarget(896, 504, { depthBuffer: true });
  // The reflection is a separate scene. A walk of the main camera's
  // district cannot see its four actors or their offscreen attachments.
  ownResources(owner, memory, {
    dispose() {
      carriageReply.value = null;
      releaseRoom(other);
    },
  });
  const original = new T.Color();
  return (p: Play, renderer: T.WebGLRenderer, camera: T.Camera) => {
    const story = p.lineRide;
    const watching = clamp((Math.abs(Math.cos(p.yaw)) - 0.06) * 3.4);
    const side = Math.cos(p.yaw) < 0 ? -1 : 1;
    const summoned = story.knocks > 0;
    const extent = watching * (1 - story.fold) * clamp(story.elapsed * 2.86);
    uninvited.forEach((guest, i) => {
      guest.root.visible = !summoned && i < story.chapter && extent > 0.001;
      if (!guest.root.visible) return;
      const distance = [0.41, -0.924, 1.243][i];
      const grow = i === story.chapter - 1 ? clamp(story.elapsed * 2.13) : 1;
      const rise = (1 - grow) ** 2;
      guest.root.position.set(
        p.x + side * distance,
        -7.162 - 0.69 * rise,
        75 + side * (2.45 + 0.39 * i + 0.49 * rise),
      );
      guest.root.rotation.y = (side > 0 ? Math.PI : 0) + 0.136 * distance;
      guest.update({
        time: p.clock,
        distance: 5.72,
        light: 0.78,
        warm: 0.21,
        tilt: -0.077 * Math.sin(i + p.clock * 1.38),
        targetPitch: 0.31 * rise - 0.029,
        targetYaw: 0.13 * distance + 0.165 * Math.sin(i * 3.7 + p.clock * 1.231),
      });
    });
    ghostGlass.value.set(summoned ? 0 : extent, side);
    rain.root.visible = summoned;
    const age = 3.5 - story.knocks;
    const t = clamp(age * 6.12) * clamp((story.knocks - 0.31) * 1.55);
    if (summoned) {
      const x = story.tapX - 1.895 - 0.538 * age;
      const z = 72.53;
      const yaw = Math.atan2(p.x - x, p.z - z);
      const tap = Math.max(0, 1 - Math.abs(age - 0.05) * 7.8, 1 - Math.abs(age - 0.36) * 7.8);
      rain.root.position.set(x, -7.186, z);
      rain.root.rotation.y = 0.19 + 0.051 * Math.sin(age * 3.72);
      rain.update({
        time: p.clock,
        light: 0.94,
        warm: -0.1,
        distance: Math.hypot(p.x - x, p.z - z),
        targetYaw: yaw - 0.19,
        targetPitch: -0.045,
        reach: 1 - 0.24 * tap,
        tilt: -0.046,
        smile: 0.529,
        walk: 0.028,
        stride: age * 0.82,
        speak: age > 0.35 ? 0.56 : 0,
      });
    }
    const target = renderer.getRenderTarget();
    const before = renderer.getClearAlpha();
    renderer.getClearColor(original);
    try {
      renderer.setRenderTarget(memory);
      renderer.setClearColor(0x000000, 0);
      // The normal render already clears the transparent glass and its depth.
      if (!renderer.autoClear || !renderer.autoClearColor || !renderer.autoClearDepth) renderer.clear();
      renderer.render(other, camera);
    } finally {
      renderer.setRenderTarget(target);
      renderer.setClearColor(original, before);
    }
    carriageReply.value = memory.texture;
    glassTaps.value.set(t, age, story.tapX - 0.225, -5.804);
  };
}
export function trainReply(owner: T.Group) {
  let render: ReturnType<typeof reflector> | undefined;
  return (p: Play, renderer: T.WebGLRenderer, camera: T.Camera) => {
    glassTaps.value.x = 0;
    ghostGlass.value.x = 0;
    const ride = p.lineRide;
    if (p.region !== 3 || p.z < 73.12 || p.z > 76.91) return;
    if (!ride.knocks && (ride.fold >= 1 || !ride.chapter || Math.abs(Math.cos(p.yaw)) < 0.061)) return;
    render ??= reflector(owner);
    render(p, renderer, camera);
  };
}
