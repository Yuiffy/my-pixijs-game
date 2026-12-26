import * as T from "three";
import { pi } from "./art";
import { cast } from "./cast";
import type { Kit } from "./dateKit";
import { riverX } from "./datePlan";

function rainOnGuest(root: T.Group) {
  const empty = { value: 0 };
  // Each cast rig has its own skin material. Keep the same bones, face and cup
  // as at supper, but let streaks of rain eat through them, shoes first.
  root.traverse((item) => {
    if (!(item instanceof T.Mesh)) return;
    const skin = item.material;
    if (!(skin instanceof T.ShaderMaterial) || !skin.uniforms.rig) return;
    skin.uniforms.emptySeat = empty;
    skin.fragmentShader = `
      #define main supper
      ${skin.fragmentShader}
      #undef main
      uniform float emptySeat;
      void main() {
        if (emptySeat > 0.) {
          float s = bindP.x * 79. + bindP.z * 42.;
          float cut = emptySeat * 2.43 - .61 + .32 * fract(sin(floor(s)*91.) * 2323.) + .13 * sin(s * 1.9 + bindP.y * 19.);
          if (bindP.y < cut) discard;
        }
        supper();
      }
    `;
  });
  return empty;
}

// Every return to the plaza sets another place from the family dinner.
// A moment of eye contact earns a toast. Walking closer, looking back, or
// lingering on their faces leaves a wet cup at an empty table.
export function visitors(k: Kit, camera?: T.Camera) {
  if (!camera) return;
  const sight = new T.Vector3();
  const person = (id: number) => {
    const actor = cast("relative", id);
    const empty = rainOnGuest(actor.root);
    actor.root.visible = false;
    k.root.add(actor.root);
    let lastLap = -1;
    let toast = 0;
    let gaze = 0;
    let gone = false;
    let facing = 0;
    k.actions.push((time, dt, lap, chase, kind) => {
      const eye = camera.position;
      const onTerrace = lap > 0 && (id === 1 || lap > 1) && !chase && !kind && eye.z < 26;
      actor.root.visible = false;
      if (!onTerrace) {
        if (chase || lap === 0 || kind) lastLap = -1;
        return;
      }
      if (lastLap !== lap) {
        lastLap = lap;
        toast = 0;
        gaze = 0;
        empty.value = 0;
        facing = 0;
        gone = false;
        const side = lap === 1 ? 1 : -1;
        const near = id === 1;
        actor.root.position.set(riverX + side * (near ? 8.375 : 12.9), 0, near ? 9.94 : 9.065);
        actor.root.rotation.y = near ? (-side * pi) / 2 : 0;
      }
      if (empty.value >= 1) return;
      const seated = actor.root.position;
      const dx = seated.x - eye.x;
      const dy = 1.19 - eye.y;
      const dz = seated.z - eye.z;
      const distance = Math.hypot(dx, dy, dz);
      camera.getWorldDirection(sight);
      const look = (dx * sight.x + dy * sight.y + dz * sight.z) / Math.max(0.01, distance);
      const seen = look > 0.83 && distance < 15.8;
      if (seen) gaze += dt * (look > 0.962 ? 1 : 0.32);
      const delay = id === 1 ? 0.12 : 0.41;
      if (distance < 2.94 || (toast > 0.64 && (distance < 4.6 || look < 0.37)) || gaze > 2.21 + delay) gone = true;
      if (gone) empty.value = Math.min(1, empty.value + dt / 0.61);
      toast = Math.min(1, toast + (gaze > delay ? dt * 1.82 : 0));
      const desired = Math.atan2(-dx, -dz) - actor.root.rotation.y;
      facing += (Math.atan2(Math.sin(desired), Math.cos(desired)) - facing) * (1 - Math.exp(-3.9 * dt));
      actor.root.visible = empty.value < 1 && look > 0.37 && distance < 20;
      if (!actor.root.visible) return;
      actor.update({
        time,
        distance,
        seated: 1,
        toast: toast * toast * (3 - 2 * toast),
        targetYaw: facing,
        targetPitch: Math.atan2(dy, distance) - 0.036 * toast,
        speak: toast * (1 - toast),
        light: 0.58 + 0.43 * toast,
        warm: 0.11,
      });
    });
  };
  person(1);
  person(0);
}
