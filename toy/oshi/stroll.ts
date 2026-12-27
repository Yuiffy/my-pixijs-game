import { inGarden } from './garden-plan';
import type { Game } from './game';
import type { Actor } from './entity';
import { angle, clamp, clear, delta, dist, move, point, Point, floor, range } from './world';
import { route, shortcut, steer } from './nav';
import { offset } from './outing-plan';
import { mascot } from './crew';

type Bond = 'free' | 'hand' | 'carry' | 'ride';
export const companionship = () => ({
  bond: 'free' as Bond,
  pressed: -1,
  react: 0,
  moving: false,
  speed: 0,
  rest: 0,
  slow: true,
  destination: point(0, -174),
  path: [] as Point[],
  leg: 0,
  paused: 0,
  blocked: 0,
});
export function dateHint(g: Game) {
  const o = g.outing;
  if (!o.role || o.site || !o.partner) return '';
  if (o.bond === 'ride') return '她在带路 · F 下来';
  if (o.bond === 'carry') return 'F 放下';
  if (o.bond === 'hand') return 'F 松手 · 长按 F 抱起';
  if (range(g.player, o.partner) > 2.6) return '';
  return mascot(o.role) ? 'F 抱起' : 'F 牵手 · 长按 F 抱起 · R 让她抱你';
}
function sideSpot(g: Game) {
  const p = g.player;
  for (const [side, front] of [
    [0.77, 0],
    [-0.77, 0],
    [0, -0.85],
    [0, 0.8],
  ]) {
    const q = offset(p, side, front);
    q.y = floor(q.x, q.z, p.y);
    if ((q.z < -139 || inGarden(q.x, q.z)) && clear(q, 0.32) && shortcut(p, q)) return q;
  }
  return point(p.x, p.z, p.y);
}
export function releaseDate(g: Game) {
  const o = g.outing;
  if (o.partner && o.bond !== 'free') {
    Object.assign(o.partner, sideSpot(g));
    o.partner.pace = 0;
  }
  o.bond = 'free';
  o.pressed = -1;
  o.speed = 0;
  o.moving = false;
  o.trail.length = 0;
  o.path = [];
}
export function dateGesture(g: Game, key: string) {
  const o = g.outing;
    const p = g.player;
  if (!o.role || !o.partner || o.site || p.jumping || p.act !== 'idle') return;
  if (key === 'up' && o.pressed < 0) return;
  if (o.bond === 'free' && range(p, o.partner) > 2.6) {
    o.pressed = -1;
    return;
  }
  if (key === 'KeyF') {
    o.pressed = g.time;
    return;
  }
  const hold = o.pressed >= 0 && g.time - o.pressed >= 0.32;
  o.pressed = -1;
  if (o.bond === 'ride' || o.bond === 'carry' || (o.bond === 'hand' && !hold && key === 'up')) {
    releaseDate(g);
    return;
  }
  if (key === 'KeyR' && !mascot(o.role)) {
    o.bond = 'ride';
    o.paused = g.time + 0.35;
    o.path = [];
    o.blocked = 0;
    o.partner.yaw = p.yaw;
    Object.assign(o.partner, point(p.x, p.z, p.y));
  } else o.bond = hold || mascot(o.role) ? 'carry' : 'hand';
}

// Choose promenade stops independently of the camera and keyboard.
function lead(g: Game, a: Actor, dt: number) {
  const o = g.outing;
    const p = g.player;
  a.pace = 0;
  if (o.paused > g.time) return;
  if (!o.path.length && o.paused > 0) {
    const t = o.leg++ * 2.4 + g.rng() * 0.9;
    o.destination = point(Math.cos(t) * 14, -174 + Math.sin(t) * 12);
    o.path = route(a, o.destination);
    o.paused = 0;
  }
  if (dist(a, o.destination) < 0.72 || o.blocked > 1.3) {
    o.path = [];
    o.paused = g.time + 1.65;
    o.blocked = 0;
    return;
  }
  const dest = steer(a, o.destination, o.path);
  const yaw = angle(a, dest);
  a.yaw += clamp(delta(a.yaw, yaw), -4 * dt, 4 * dt);
  if (Math.abs(delta(a.yaw, yaw)) > 0.65) return;
  const v = 1.53 + 0.15 * Math.sin(g.time);
  move(a, Math.sin(yaw) * v * dt, -Math.cos(yaw) * v * dt, 0.42);
  settle(a, dt);
  const step = dist(p, a);
  o.blocked = step < dt * 0.21 ? o.blocked + dt : 0;
  a.pace = step / dt;
  a.walk += step * 2.56;
  Object.assign(p, point(a.x, a.z, a.y), { yaw: a.yaw });
}

// Walking companions are separate from raid actors; give them the same
// support on the footbridge, gallery and shallow theatre steps.
function settle(a:Actor, dt:number) {
  const ground = floor(a.x, a.z, a.y);
  a.vy = ground >= a.y - 0.29 ? 0 : a.vy - dt * 21;
  a.y = a.vy === 0 ? ground : Math.max(ground, a.y + dt * a.vy);
}
export function stroll(g: Game, a: Actor, dt: number) {
  const o = g.outing;
    const p = g.player;
  if (o.pressed >= 0 && g.time - o.pressed >= 0.32) dateGesture(g, 'up');
  if (o.bond === 'ride') {
    lead(g, a, dt);
    return;
  }
  if (o.bond === 'carry') {
    Object.assign(a, point(p.x, p.z, p.y));
    return;
  }
  if (o.bond === 'hand') {
    Object.assign(a, sideSpot(g), { yaw: p.yaw, pace: p.pace, walk: p.walk + 0.15 });
    return;
  }
  const d = range(p, a);
    const walking = p.pace > 0.1;
  const { trail } = o;
  if (walking !== o.moving) {
    o.moving = walking;
    if (walking) {
      o.react = g.time + 0.31 + 0.12 * Math.sin(g.time * 1.7);
      o.rest = 0;
    } else o.rest = g.time + 0.46;
  }
  if (!p.jumping && (!trail.length || dist(p, trail[trail.length - 1]) > 0.48)) {
    trail.push(point(p.x, p.z, p.y));
    if (trail.length > 26) trail.shift();
  }
  while (trail.length && (d < 2.25 || dist(a, trail[0]) < 0.52)) trail.shift();
  const follow = offset(p, 1.02 + 0.14 * Math.sin(g.time * 0.83), -0.91);
  follow.y = floor(follow.x, follow.z, p.y);
  // Footprints guide corners only. On open pavement aim beside the player.
  const beside = Math.abs(follow.y - p.y) < 0.3 && clear(follow, 0.32) && shortcut(a, follow);
  // When a runner turns a corner on the stairs the nearest point in XZ
  // can be a whole floor below. Recover via the actual landing.
  if (!beside && (o.blocked > 0.55 || Math.abs(p.y - a.y) > 1.55) && g.time > o.paused && !p.jumping) {
    o.path = route(a, p);
    o.paused = g.time + 0.59;
  }
  if (beside) o.path.length = 0;
  const target = beside ? follow : o.path.length ? steer(a, p, o.path) : trail.length && d > 2.25 ? steer(a, p, trail) : p;
  const r = dist(a, target);
  const idle = !walking && g.time > o.rest && d < 2;
  const pause = walking && g.time < o.react && d < 3;
  // A nearby waypoint must never slow down a companion several metres behind.
  const pullingAway = p.pace * Math.max(0, Math.cos(delta(p.yaw, angle(a, p))));
  const catchUp = clamp((d - 1.55) * 2.15 + pullingAway * clamp(d - 1.65, 0, 0.78), 0, 10.2);
  const speed = idle || pause ? 0 : Math.max(catchUp, clamp((r - 0.22) * 2.4, 0, 6.3));
  o.speed += clamp(speed - o.speed, -dt * 14, dt * (d > 2.5 ? 11 : 5.2));
  const stride = Math.min(r, o.speed * dt);
  const from = point(a.x, a.z, a.y);
  if (stride > 0.00001) move(a, ((target.x - a.x) * stride) / r, ((target.z - a.z) * stride) / r, 0.27);
  settle(a, dt);
  const step = dist(a, from);
  o.blocked = stride > 0.001 && step < 0.1 * dt ? o.blocked + dt : 0;
  a.pace = step / dt;
  a.walk += step * 2.49;
  const look = idle && Math.sin(g.time * 0.88) < -0.25 ? angle(a, point(0, -208)) : angle(a, p);
  const yaw = step > 0.001 ? angle(from, a) : look;
  a.yaw += clamp(delta(a.yaw, yaw), -dt * 3.8, dt * 3.8);
  if (d > 14 && o.blocked > 1.3) {
    const near = trail.find((b) => dist(p, b) < 3 && clear(b));
    if (near) Object.assign(a, near);
    trail.length = 0;
  }
}
