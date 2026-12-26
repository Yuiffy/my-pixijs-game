import type { Game } from './game';
import { moves } from './combat';
import { angle, delta, range, visible } from './world';
// Attack indicators are based on actual line-of-sight and active windups only.
export function behind(g: Game) {
  const p = g.player;
  if (p.act === 'riposte') return '';
  let arrows = '';
  for (const a of g.actors) {
    if (a === p || a.target !== 0 || a.landed || (a.act !== 'light' && a.act !== 'heavy')) continue;
    const m = moves[a.tech];
    const d = range(p, a);
    const reach = a.tech === 'lob' ? 11.5 : a.tech === 'cordon' ? 9.5 : a.tech === 'pudding' ? 4.64 : m.reach + m.step;
    if (d > reach + 1.22) continue;
    const off = delta(g.yaw, angle(p, a));
    if (Math.abs(off) < 1.14 || !visible(p, a)) continue;
    const color = m.red ? '#ff6c57' : m.wind - a.elapsed < 0.25 ? '#70fff6' : '#ffb34e';
    const k = Math.round((off * 180) / Math.PI);
    arrows += `<i style="transform:rotate(${k}deg);color:${color}"><b></b></i>`;
  }
  return arrows;
}
