import { altitude } from './relief';
import { deskWind, inTea } from './desktop';
import type { Game } from './game';
import type { Actor } from './entity';
import { has } from './stamps';
import { candidates, floor, footRadius, move, walkable, within } from './world';

const acceleration = 21;
// The previous 60 Hz trajectory used the velocity at the end of each step.
// Subtract half of that first step to match its arc at any frame rate.
const jumpSpeed = 7.9 - acceleration / 120;

// Legacy automatic saves now use the same binding in every scene.
export function spaceJumps(g: Game) {
  return g.save.jumpMode !== 2;
}
export function leapKeys(g: Game) {
  return spaceJumps(g) ? '空格 跳跃\u3000Z 翻滚' : '空格 翻滚\u3000Z 跳跃';
}
export function jumpButton(g: Game, code: string) {
  if (code === 'KeyJ') return 'Jump';
  if (code !== 'KeyZ' && code !== 'Space') return code;
  return (code === 'Space') === spaceJumps(g) ? 'Jump' : 'Space';
}

export const resetLeap = (a: Actor) => {
  a.vy = 0;
  a.jumping = false;
  a.jumpHigh = altitude(a);
  a.landTime = 0;
  a.grace = 0;
};
export function leap(g: Game) {
  const p = g.player;
  if (p.zipping || p.riding || p.jumping || p.vy > 0 || (p.vy < 0 && p.grace <= 0)) return false;
  if (p.act !== 'idle' && p.act !== 'block') return false;
  p.vy = jumpSpeed;
  p.jumping = true;
  p.jumpHigh = altitude(p);
  p.landTime = 0;
  p.grace = 0;
  p.act = 'idle';
  p.yaw = g.lock >= 0 ? g.yaw : (g.input() ?? p.yaw);
  g.fx(p, 'jump');
  return true;
}

// Vertical collision uses the same broad phase as horizontal clearance. A low,
// solid piece of furniture that the player can land on also has to support them
// for the following stationary frames, until they walk off its edge.
export function verticalContact(a: Actor) {
  let ground = floor(a.x, a.z, a.y);
  let head = Infinity;
  // Falling agents also need support when knocked onto a planter or stall.
  if (a.vy > 0 || a.y > ground + 0.001) {
    for (const s of candidates(a.x, a.z)) {
      if (!within(a, s, footRadius)) continue;
      if (s.y >= a.y + 1.649) head = Math.min(head, s.y - 1.65);
      // The first tread can overhang its landing, e.g. by the books below the bed.
      else if (s.type === 'stair' && s.y > ground && s.y + s.h <= a.y + 0.31) ground = s.y + s.h;
      else if (!walkable(s) && s.y + s.h <= a.y + 0.011) ground = Math.max(ground, s.y + s.h);
    }
  }
  return { ground, head };
}

export function gravity(a: Actor, dt: number) {
  const { ground, head } = verticalContact(a);
  a.landTime = Math.max(0, a.landTime - dt);
  a.grace = Math.max(0, a.grace - dt);
  const dv = dt * acceleration;
  a.vy -= dv;
  // Integrate jumps at the midpoint. Normal stair descents keep their timing.
  a.y += (a.vy + (a.jumping ? dv / 2 : 0)) * dt;
  if (a.y > head) {
    a.y = head;
    a.vy = 0;
  }
  if (a.jumping) a.jumpHigh = Math.max(a.jumpHigh, altitude(a));
  // A nearby raised tread must not cancel takeoff before the feet clear it.
  if (a.y <= ground && a.vy <= 0) {
    if (a.jumping || a.vy < -6) a.landTime = 0.16;
    a.y = ground;
    a.vy = 0;
    a.grace = 0.09;
    a.jumping = false;
  }
}

// Short forward simulation for the optional landing cue. Collision and movement
// use the same fixed-step functions as play. Never write to game state here.
export function landingPoint(g: Game) {
  const a = g.player;
  if (!a.jumping || a.riding || a.zipping || !(a.act === 'idle' || a.act === 'plunge')) return null;
  const p = { ...a };
  const dir = g.input();
  const quick = has(g, 11);
  const sprint = dir !== null && g.keys.has('ShiftLeft');
  const dx = dir === null ? 0 : Math.sin(dir);
  const dz = dir === null ? 0 : -Math.cos(dir);
  const dt = 1 / 60;
  for (let i = 0; i < 105; i++) {
    const fast = sprint && (p.stamina > 1 || quick);
    let speed = p.act === 'plunge' ? 3.35 : (fast ? 8.6 : 5.15) * (g.captive && !quick ? 0.85 : 1);
    if (p.slow > 0) {
      speed *= 0.63;
      p.slow -= dt;
    }
    if (fast && !quick) p.stamina -= 11 * dt;
    if (dir !== null) move(p, dx * dt * speed, dz * dt * speed);
    if (p.act === 'plunge' && p.vy < 0) p.vy = Math.max(-22, p.vy - dt * 14);
    gravity(p, dt);
    if (g.dream) {
      deskWind(p, dt, g.time + (i + 1) * dt, g.dream.rehearsal);
      if (inTea(p)) p.slow = 0.58;
    }
    if (!p.jumping) return { x: p.x, y: p.y, z: p.z };
  }
  return null;
}
