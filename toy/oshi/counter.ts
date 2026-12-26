import type { Game } from './game';
import { Actor, live } from './entity';
import { arts } from './arts';
import { point, range, dist, visible, angle, clamp, delta } from './world';
import { noise } from './intent';

// A riposte is committed on input, but damage is resolved against the live opponent
// at contact. Walls, a third party's takedown or a change of floor can spoil it.
export const counterTime = 0.89;
const contact = 0.393;
export const counterState = () => ({ foe: -1, heading: 0, side: 1 });
const damage = [47, 58, 45, 55, 64, 48, 52, 56, 62];
export function opening(g: Game) {
  const p = g.player;
  if (p.riding || p.act === 'riposte' || p.act === 'roll' || p.act === 'heal' || p.act === 'hurt') return null;
  if ((p.act === 'light' || p.act === 'heavy') && !p.landed) return null;
  if (p.act === 'art' && p.contact === 0) return null;
  const valid = (a: Actor) => a !== p &&
    !a.ally &&
    a.stun > 0.03 &&
    a.act === 'hurt' &&
    range(a, p) < (a.machine ? 5.5 : 3.98) &&
    Math.abs(a.y - p.y) < 1.46 &&
    visible(p, a);
  const f = g.actors[g.lock];
  if (f && valid(f)) return f;
  return g.actors.find(valid) || null;
}
export function startCounter(g: Game, a: Actor) {
  const p = g.player;
  const h = g.counter;
  h.foe = a.id;
  h.heading = angle(p, a);
  h.side = p.weapon % 2 ? 1 : -1;
  p.immune = 0.61;
  p.yaw = h.heading;
  p.hold = 0;
  p.stamina = Math.min(100, p.stamina + 24);
  g.lock = a.id;
  g.buffer = '';
  g.act(p, 'riposte', counterTime);
  a.stun = Math.max(a.stun, contact + 0.09);
  a.duration = Math.max(a.duration, a.elapsed + contact + 0.09);
  g.fx(p, 'windup');
}
export function counterStep(g: Game, dt: number) {
  const p = g.player;
  const f = g.actors[g.counter.foe];
  if (p.landed || !f || !live(f)) return;
  const r = dist(p, f);
  const standOff = f.machine ? 2.93 : f.boss ? 1.87 : 1.29;
  const heading = angle(p, f);
  if (p.elapsed < 0.29) {
    p.yaw = heading;
    if (r > standOff && visible(p, f)) g.travel(p, heading, Math.min(13, (r - standOff) / dt), dt);
  }
  if (p.elapsed < contact) return;
  p.landed = true;
  if (!visible(p, f) || range(p, f) > standOff + 1.34 || Math.abs(p.y - f.y) > 1.45) return;
  const finisher = { ...arts[p.weapon], damage: damage[p.weapon], posture: 0 };
  f.posture = 0;
  g.hit(p, f, true, finisher);
  if (live(f)) {
    f.stun = 0;
    f.cooldown = Math.max(f.cooldown, 0.73);
  }
  g.empower(30);
  if (g.practice) g.practice.ripostes++;
  else if (!g.dream) g.save.ripostes++;
  g.shake = 0.21;
  g.freeze = 0.104;
  g.fx(f, 'counter', '破势追击', '#ffdc83');
  noise(g, p, 26, p.id);
}
export function framing(g: Game) {
  const p = g.player;
  const h = g.counter;
  const t = g.actors[h.foe];
  if (p.act !== 'riposte' || !g.save.cameraMotion || !t) return null;
  const phase = clamp(p.elapsed / counterTime, 0, 1);
  const amount = Math.sin(pi * phase) ** 2;
  const yaw = g.yaw + (delta(g.yaw, h.heading) + h.side * 1.12) * amount;
  const head = point(
    p.x + (t.x - p.x) * amount * 0.42,
    p.z + (t.z - p.z) * amount * 0.42,
    p.y + 1.56 - amount * (t.boss ? 0.18 : 0.49),
  );
  return { head, amount, yaw, dist: t.boss ? 4.4 : 3.09, roll: amount * h.side * 0.051 };
}
const pi = Math.PI;
