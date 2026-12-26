import { altitude } from './relief';
import type { Game } from './game';
import type { Actor } from './entity';
import { clamp, delta, angle } from './world';

export const plungeCost = 30;
export const plungeDrop = (p: Actor) => clamp(p.jumpHigh - altitude(p), 0, 6);
export const plungeReach = (p: Actor) => 2.32 + 0.12 * plungeDrop(p);

export function startPlunge(g: Game) {
  const p = g.player;
  if (p.stamina < plungeCost) {
    g.say('下落重击需要 30 体力', 0.85);
    return;
  }
  p.stamina -= plungeCost;
  p.chain = 0;
  p.hold = 0;
  p.yaw = g.lock >= 0 ? angle(p, g.actors[g.lock]) : (g.input() ?? g.yaw);
  g.act(p, 'plunge', 5);
  g.fx(p, 'airrush');
}
export function guidePlunge(g: Game, dt: number) {
  const p = g.player;
  if (p.landed) return;
  const input = g.input();
  if (input !== null) {
    const aim = g.lock >= 0 ? g.yaw : input;
    p.yaw += delta(p.yaw, aim) * Math.min(1, dt * 11);
    g.travel(p, input, 3.35, dt);
  }
  // Preserve the jump arc. Commit to a faster descent past the apex.
  if (p.vy < 0) p.vy = Math.max(-22, p.vy - dt * 14);
}
export function landPlunge(g: Game) {
  const p = g.player;
  if (p.act !== 'plunge' || p.jumping || p.landed || p.vy !== 0) return;
  p.elapsed = 0;
  p.duration = 0.38;
  p.landed = true;
  g.shake = Math.max(g.shake, 0.081);
  g.strike(p);
}
