import type { Field } from './wildlife';
import type { Actor, Game } from './game';
import { point, Point, range, clear, floor, visible, mixSeeds } from './world';

export const minions = ['小恶魔', '爆米花', '追光手', '麦芽糖', '硬饼干'];
export const shades = ['#ffc555', '#ff4633', '#53ccff', '#79ff8a', '#ceb2ff'];
export function patrol(a: Actor, seed: number) {
  const n = Math.abs(mixSeeds(Math.floor(seed / 8), Math.imul(a.id, 2729)) % 7);
  a.breed = n > 4 ? 0 : n;
  a.max = [52, 38, 43, 53, 75][a.breed];
  a.hp = a.max;
  return a;
}
export type Impact = Point & { delay: number; remaining: number; radius: number; owner: number;field?:Field };
export function barrage(g: Game, a: Actor) {
  const target = g.actors[a.target];
  if (!target || range(a, target) > 25) return;
  const yaw = Math.atan2(target.x - a.x, a.z - target.z);
  for (let i = 0; i < 5; i++) {
    const side = i < 1 ? 0 : i % 2 === 1 ? 1 : -1;
    const w = side * (i < 3 ? 2.92 : 5.25);
    const forward = i > 2 ? 1.84 : -0.3;
    const t = point(
      target.x + Math.cos(yaw) * w + Math.sin(yaw) * forward,
      target.z + Math.sin(yaw) * w - Math.cos(yaw) * forward,
      target.y,
    );
    if (!clear(t, 0.5) || Math.abs(floor(t.x, t.z, t.y) - target.y) > 1.2 || !visible(a, t)) continue;
    const delay = 1.28 + 0.15 * i;
    g.bursts.push({ ...t, delay, remaining: delay, radius: 2.22, owner: a.id });
  }
  if (target === g.player) g.say('熄灯追击 · 离开红圈', 1.9);
}
export function groundAttacks(g: Game, dt: number) {
  for (let i = g.bursts.length - 1; i >= 0; i--) {
    const w = g.bursts[i];
    if (w.field && g.actors[w.owner]?.act === 'out') {
      g.bursts.splice(i, 1);
      continue;
    }
    w.remaining -= dt;
    if (w.remaining > 0) continue;
    g.bursts.splice(i, 1);
    const a = g.actors[w.owner];
    if (!a || a.act === 'out') continue;
    const { field } = w;
    if (field && a.fan) {
      g.fx(w, field.style, '', field.style === 'lime' ? '#a1ff52' : field.style === 'tape' ? '#ffd24a' : '#e6adff');
    } else if (field && a.wild) {
      const tint = field.style === 'clock' ? '#ffc579' : field.style === 'tide' ? '#87eaff' : '#ff81da';
      g.fx(w, field.style, '', tint);
      if (field.style === 'clock' && range(g.player, w) < 14) g.shake = 0.19;
    } else g.fx(w, 'burst', '', '#ff593e');
    for (const b of g.actors) {
      if (b.act === 'out' || b.act === 'down' || b.role === 'imp') continue;
      const distance = field ? Math.hypot(w.x - b.x, w.z - b.z) : range(w, b);
      if (field?.tape) {
        const { dx, dz, width } = field.tape;
        const x = b.x - w.x;
        const z = b.z - w.z;
        if (Math.abs(x * dx + z * dz) > w.radius || Math.abs(z * dx - x * dz) > width) continue;
      } else if (distance > w.radius || (field && distance < field.inner)) continue;
      if (!visible(w, b)) continue;
      if (field) {
        const h = floor(b.x, b.z, b.y);
        if (Math.abs(w.y - h) > 1.87 || b.y - h > (field.low ? 0.58 : 1.78)) continue;
      }
      const before = b.hp;
      g.hit(a, b, true, undefined, field?.damage ?? true);
      if (field?.tape && b.hp < before && b.hp > 0) {
        b.slow = Math.max(b.slow, 1.52);
        g.fx(b, 'guard', '封锁减速', '#ffd756');
      }
    }
  }
}
