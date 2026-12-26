import * as T from "three";
import { ramp } from "./walker";
import { plateRelease as release, setting } from "./lastMeal";
import { hand } from "./dawnHands";
import type { Play } from "./play";

const insert = new T.PerspectiveCamera();
const table = -7.2 + 0.885;
const liftAt = 0.515;
const downAt = 1.27;
const withdraw = 1.6;
const zHome = 176.389;

// Lean over the player's own place, without writing to the mouse heading.
// The lens follows the lacquered end, not the tips under the wrist.
export function leanToTable(g: Play, camera: T.PerspectiveCamera) {
  const t = g.echoes.meal.served;
  if (!setting(t) || g.echoes.arrived < 0) return;
  const x = (g.echoes.arrived - 1) * 12;
  const mix = ramp(t / 0.444) * (1 - ramp((t - withdraw) / (release - withdraw)));
  const travel = ramp((t - liftAt) / (downAt - liftAt));
  const arc = ramp((t - 0.504) / 0.282) * (1 - ramp((t - 0.893) / 0.387));
  insert.position.set(
    x + 0.808 + 0.202 * travel,
    table + 0.609 - 0.093 * travel + 0.042 * arc,
    zHome - 0.411 + 0.031 * travel,
  );
  insert.lookAt(x + 1.53 + 0.214 * travel, table + 0.175 - 0.111 * travel + 0.211 * arc, zHome - 0.021);
  camera.position.lerp(insert.position, mix);
  camera.quaternion.slerp(insert.quaternion, mix);
  camera.fov = T.MathUtils.lerp(camera.fov, 54, mix);
}

export function layPair(root: T.Group, pair: T.Group, stem: number, where: T.Vector3) {
  let arm: ReturnType<typeof hand> | undefined;
  const grip = new T.Vector3();
  return (time: number) => {
    const reach = ramp((time - 0.285) / (liftAt - 0.285));
    const pull = ramp((time - liftAt) / 0.249);
    const across = ramp((time - 0.695) / 0.469);
    const angle = ramp((time - 0.724) / 0.49);
    const down = ramp((time - 0.89) / (downAt - 0.89));
    const rest = ramp((time - downAt) / 0.32);
    pair.rotation.set(Math.PI * 0.5 * (1 - angle), -0.083 * across, 0, "YXZ");
    pair.position.set(
      T.MathUtils.lerp(stem, where.x, across),
      table + 0.178 + 0.234 * pull + (where.y - table - 0.412) * down,
      T.MathUtils.lerp(zHome, where.z, across) + 0.041 * Math.sin(Math.PI * across),
    );
    if (time < 0.285 || time > withdraw) {
      if (arm) arm.visible = false;
      return;
    }
    if (!arm) {
      arm = hand("place");
      root.add(arm);
    }
    arm.visible = true;
    grip.set(0, 0.012, -0.088).applyQuaternion(pair.quaternion).add(pair.position);
    const away = 1 - reach + rest;
    arm.position.copy(grip);
    arm.position.x -= 0.73 * away;
    arm.position.z += 0.136 * away;
    // Lift the palm clear of the holder as the wrist returns.
    arm.position.y += 0.131 * Math.sin(Math.PI * rest) - 0.106 * away;
    arm.rotation.set(
      (1 - angle) * 0.46 - 0.24 * away,
      0.251 + 0.171 * across,
      -0.126 - 0.129 * rest,
      "YXZ",
    );
  };
}
