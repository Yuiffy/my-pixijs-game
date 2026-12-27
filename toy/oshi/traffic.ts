import type { Game } from './game';
import { live, Actor } from './entity';
import { clamp } from './world';

// Shared by the renderer and simulation. Leave enough overscan at both
// tunnel mouths for the longest vehicle to wrap entirely out of sight.
export const lanes = [
  { z: -126, speed: 19, spacing: 12, length: 4.65, count: 19 },
  { z: -130, speed: 26, spacing: 8, length: 6.1, count: 28 },
  { z: -134, speed: 22, spacing: 11, length: 4.65, count: 20 },
];
export const carX = (i: number, j: number, t: number) => {
  const { speed, count, spacing } = lanes[i];
  const width = spacing * count;
  return ((speed * t + j * spacing + 3 * i) % width) - width / 2 - 39;
};
type Bounce = { start: number; from: number; to: number; x: number };
const knocked = new WeakMap<Actor, Bounce>();
function hit(a: Actor, time: number) {
  for (let i = 0; i < lanes.length; i++) {
    const { z, spacing, length } = lanes[i];
    if (Math.abs(a.z - z) > 1.53) continue;
    const n = (a.x - carX(i, 0, time)) / spacing;
    // Include a swept front bumper. There is no jump/roll bypass in the
    // tall van lane, or players could skip the entire underground crossing.
    if (i === 1 || Math.abs(n - Math.round(n)) * spacing < length / 2 + 0.62) return true;
  }
  return false;
}
export function traffic(g: Game) {
  if (g.dream || g.practice) return;
  for (const a of g.actors) {
    if (!live(a)) {
      knocked.delete(a);
      continue;
    }
    let motion = knocked.get(a);
    if (!motion) {
      if (a.x > 62 || a.z < -136 || a.z > -124 || a.y < -0.08 || !hit(a, g.time)) continue;
      motion = { start: g.time, from: a.z, to: a.z > -130 ? -121.72 : -137.51, x: a.x };
      knocked.set(a, motion);
      g.fx(a, 'hit', '撞击', '#ffa568');
      if (a === g.player) {
        g.shake = 0.31;
        g.lock = -1;
        g.say('车流太急！商业街的地下通道通向对面。', 3.5);
      }
      a.immune = 0.73;
      a.path = [];
      g.act(a, 'hurt', 0.59);
    }
    const u = clamp((g.time - motion.start) / 0.42, 0, 1);
    const k = 1 - (1 - u) ** 2;
    a.x = Math.min(53.55, motion.x + 1.7 * k);
    a.z = motion.from + (motion.to - motion.from) * k;
    a.vy = 0;
    a.jumping = false;
    if (a === g.player && g.mob.index >= 0) {
      const bike = g.mob.rides[g.mob.index];
      g.mob.speed = 0;
      g.mob.boost = false;
      bike.x = a.x;
      bike.z = a.z;
    }
    if (u === 1) knocked.delete(a);
  }
}
