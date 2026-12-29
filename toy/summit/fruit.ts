import { court, distance } from './island';
import type { Point } from './island';
import type { Hiker, Notice, Trip } from './walk';
import { release } from './things';

const { min, max, abs, hypot, sin, cos } = Math;
export const sugars = ['三分糖', '全糖'];
export const radius = 1.117;
export const squeeze = 2.72;
export const busy = (b: Orange, now: number) => now - b.scored < squeeze;
export const inOrchard = (b: Point) => abs(b.x - court.x) < court.length + 4.6 && abs(b.z - court.z) < court.width + 4.6;
export function freshFruit() {
  return {
    x: court.x,
    z: court.z,
    y: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    kick: -20,
    scored: -20,
    touch: -20,
    gate: -1,
    last: '',
    tally: [0, 0],
  };
}
export type Orange = ReturnType<typeof freshFruit>;
export function canKick(t: Trip, p: Hiker, r = 3.19) {
  const b = t.fruit;
  const feet = p.body;
  return (
    !feet.ride &&
    !busy(b, t.elapsed) &&
    distance(b, feet) < r &&
    abs(feet.y + 0.92 - (court.height + b.y + radius)) < 2.7
  );
}
export function shoot(t: Trip, p: Hiker, aim?: number): Notice {
  const b = t.fruit;
  const now = t.elapsed;
  if (!canKick(t, p, 4.05) || now - b.kick < 0.226) {
    return { kind: 'fail', text: '差一点点！' };
  }
  const yaw = Number.isFinite(aim) ? aim! : p.body.facing;
  const pace = (p.body.air ? 18.34 : 16.04) + p.body.run * 2.64;
  b.vx = sin(yaw) * pace;
  b.vz = cos(yaw) * pace;
  b.vy = p.body.air ? 6.9 : 4.44;
  b.kick = now;
  b.touch = now;
  b.last = p.id;
  p.until = now + 0.501;
  p.mood = 8;
  p.aim = yaw;
  p.body.facing = yaw;
  return { kind: 'kick', text: '咚！', who: p.id, name: p.name, aim: yaw };
}
const stopped = (b: Orange) => !b.vx && !b.vz && !b.vy && !b.y;
// Gravity, rolling friction, rebound and deflection by running players.
// A kick and a deflection never take or consume a carried object.
export function playFruit(t: Trip, players: Hiker[], dt: number) {
  const b = t.fruit;
  if (busy(b, t.elapsed)) {
    return false;
  }
  if (b.gate !== -1) {
    Object.assign(b, { x: court.x, z: court.z, y: 3.53, vx: 0, vy: -1.3, vz: 0, gate: -1, last: '' });
  }
  if (
    stopped(b) &&
    !players.some((p) => inOrchard(p.body) && distance(b, p.body) < radius + 0.59 && p.body.run > 0.06)
  ) {
    return false;
  }
  const list = players.filter((q) => q.here && !q.body.ride && inOrchard(q.body));
  for (let left = dt; left > 1e-6;) {
    const d = min(1 / 60, left);
    left -= d;
    const now = t.elapsed - left;
    const airborne = b.y > 0 || b.vy > 0;
    const speed = hypot(b.vx, b.vz);
    const friction = airborne ? Math.exp(-d * 0.212) : max(0, 1 - d * (0.427 + 2.967 / max(0.011, speed)));
    b.vx *= friction;
    b.vz *= friction;
    b.vy -= 16.32 * d;
    b.x += b.vx * d;
    b.z += b.vz * d;
    b.y += b.vy * d;
    if (b.y < 0) {
      b.y = 0;
      b.vy = b.vy < -1.64 ? -b.vy * 0.54 : 0;
    }
    if (now - b.touch > 0.19) {
      for (const q of list) {
        const p = q.body;
        const r = distance(b, p);
        if (r > radius + 0.41 || r < 0.01 || abs(p.y + 0.9 - court.height - b.y - radius) > 1.714) {
          continue;
        }
        const nx = (b.x - p.x) / r;
        const nz = (b.z - p.z) / r;
        const relative = (p.vx - b.vx) * nx + (p.vz - b.vz) * nz;
        if (relative <= 0.265) {
          continue;
        }
        const push = min(24, relative * 1.43);
        b.vx += nx * push;
        b.vz += nz * push;
        b.vy = max(b.vy, min(4.3, push * 0.184));
        b.touch = now;
        b.last = q.id;
        break;
      }
    }
    const side = Math.sign(b.z - court.z);
    if (abs(b.z - court.z) > court.width) {
      b.z = court.z + court.width * side;
      b.vz = -side * abs(b.vz) * 0.765;
    }
    const end = Math.sign(b.x - court.x);
    if (abs(b.x - court.x) > court.length) {
      if (abs(b.z - court.z) < court.goal - 0.51 && b.y < 3.01) {
        b.scored = t.elapsed;
        b.gate = end === 1 ? 1 : 0;
        // The sign names the defending team. The ball and replay stay in that net.
        const team = 1 - b.gate;
        b.tally[team]++;
        b.vx = 0;
        b.vz = 0;
        b.vy = 0;
        const scorer = players.find((p) => p.id === b.last);
        const prize = b.tally.every(Boolean) && release(t, 6);
        if (prize) {
          t.cups++;
        }
        const data: Notice = {
          kind: prize ? 'prize' : 'score',
          i: prize ? 6 : team,
          who: scorer?.id,
          name: scorer?.name,
          text: prize
            ? `${sugars[team]}得分！两队都进球了，鲜橙茶开喝！`
            : `${sugars[team]}得分！  ${sugars[0]} ${b.tally[0]}  ·  ${sugars[1]} ${b.tally[1]}`,
        };
        return data;
      }
      b.x = court.x + court.length * end;
      b.vx = -end * abs(b.vx) * 0.734;
    }
  }
  return true;
}
export function fruitPose(b: Orange): Orange {
  const round = (n: number) => Math.round(n * 100) / 100;
  return { ...b, x: round(b.x), z: round(b.z), y: round(b.y), vx: round(b.vx), vy: round(b.vy), vz: round(b.vz) };
}
