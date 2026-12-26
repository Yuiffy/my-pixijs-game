import { MathUtils } from 'three';
import type { Material } from 'three';
import type { Spot, Activity } from './loft';

const { smoothstep } = MathUtils;

export const commands: Partial<Record<Activity, string>> = {
  read: '翻页',
  feed: '喂鱼',
  garden: '浇水',
  paint: '换画稿',
  swing: '蹬腿',
  tea: '抿一口',
  frame: '换一张',
};
export type Use = { spot: Spot; elapsed: number; drawing?: Material };
export function actionAge(q: Spot, elapsed: number, interval: number) {
  return q.pressedAt !== undefined ? elapsed - q.pressedAt : (elapsed + 0.39) % interval;
}
function boost(q: Spot, elapsed: number) {
  if (q.pressedAt === undefined) return 0;
  const age = elapsed - q.pressedAt;
  const start = q.swingBoost || 0;
  return (start + (1 - start) * smoothstep(age, 0, 0.79)) * Math.max(0, 1 - age / 7.6);
}
// Retain the existing arc on a second push instead of snapping to the centre.
export function interact(q: Spot, elapsed: number) {
  if (q.act === 'swing') q.swingBoost = boost(q, elapsed);
  q.pressedAt = elapsed;
  q.touches = (q.touches || 0) + 1;
}
export function pendulum(q: Spot, elapsed: number) {
  return Math.sin(2.47 * elapsed) * (0.153 * smoothstep(elapsed, 0, 1.3) + 0.139 * boost(q, elapsed));
}
export function brew(q: Spot, t: number) {
  const a = actionAge(q, t, 6.29);
  return smoothstep(a, 0.23, 1.24) - smoothstep(a, 2.37, 3.35);
}
export function strokes(q: Spot, t: number) {
  const age = q.pressedAt !== undefined ? t - q.pressedAt : t;
  const pass = age % 12.7;
  return {
    view: (Math.floor(age / 12.7) + (q.touches || 0)) % 3,
    fill: Math.min(pass / 9.31, 1),
    brush: pass < 9.31,
    wave: Math.sin(7.3 * pass),
  };
}
