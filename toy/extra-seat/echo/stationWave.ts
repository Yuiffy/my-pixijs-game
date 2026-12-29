import { clamp, dist } from "./plan";
import { angleDelta, facing, ramp, type Walker } from "./walker";

// Both hands use the same clock. Looking at Lin or hearing her say goodbye
// on its own never starts the player's gesture.
export const replyDuration = 2.62;

export function firstWave(time: number) {
  return ramp((time - 0.26) * 3) * ramp((3.7 - time) * 1.6);
}

export function replyWave(time: number, left: number) {
  if (left <= 0) return;
  const age = replyDuration - left;
  // Her first wave can be half over when you respond. Continue from that
  // height instead of dropping the arm just to raise it all over again.
  const from = firstWave(time - age);
  const lift = (from + (1 - from) * ramp((age - 0.41) * 3)) * ramp(left * 2.2);
  const nod = ramp((age - 0.33) / 0.36) * ramp((1.21 - age) / 0.52);
  const accent = ramp((age - 0.82) / 0.26) * ramp((1.93 - age) / 0.35);
  return { lift, nod, accent, sway: accent * Math.sin((age - 0.91) * 7.4) };
}

// Once she heads for her own train, distance from the player is no longer
// a reason to speed up. Turn towards the platform before transferring weight.
export const herTrain = { x: -13.84, z: 70.91 };
export function walkToTrain(lin: Walker, dt: number) {
  const remaining = dist(lin, herTrain);
  if (remaining < 0.22) {
    lin.idle(dt);
    lin.decision = 0;
    return false;
  }
  const { yaw, walk } = lin;
  const error = Math.abs(angleDelta(facing(lin, herTrain) - yaw));
  const facingForward = ramp((1.86 - error) / 1.58);
  const speed = 0.045 + 1.835 * ramp((walk - 0.085) / 0.915);
  const approach = 0.33 + 0.67 * ramp((remaining - 0.22) / 0.92);
  const step = lin.approach(herTrain, dt, speed * (0.065 + 0.935 * facingForward) * approach, 0.16, 0.25);
  const limit = dt * (2.61 + 2.02 * ramp(walk * 4.4));
  lin.yaw = yaw + clamp(angleDelta(lin.yaw - yaw), -limit, limit);
  lin.walk = Math.min(lin.walk, walk + dt * 1.12);
  return step;
}
