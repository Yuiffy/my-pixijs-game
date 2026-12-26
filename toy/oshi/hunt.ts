import { guestField } from './crew';
import type { Game, Save } from './game';
import { Actor, Role, names, roster } from './entity';
import { angle, delta, point, Point, range, visible, zone } from './world';
import { signal } from './intent';

export const opponents: Record<string, string> = {
  ...guestField((guest) => guest.brief),
  sui: '她用两把美工刀贴身突袭。挡下三段连击，等收播拳落空后再还手。',
  shiori: '她用贝壳伞接住第一刀并立刻反击。等藏锋亮蓝，弹反后用蓄力重击。',
  nana: '潮汐重击的红圈无法防御。翻到她身后，趁收锚时贴身猛攻。',
  mofu: '她会挡住正面的轻击。正面用重击破盾，或绕到身后连打。',
  nagisa: '她习惯向侧方追击。保持锁定，别让她绕到背后。',
  mizuki: '聚光灯打得很远。借街角靠近，在狭长的攻击区旁边反击。',
  otter: '偷走的矿石会被带往出口。提前赶到绿圈，截住她的去路。',
};
export function terms(s: Save, role: Role) {
  const wins = s.orders[roster.indexOf(role)] || 0;
  const rank = Math.min(3, wins);
  return { wins, rank, ore: 80 + 40 * rank, alloy: 3 + rank };
}
export function accept(g: Game, a: Actor) {
  const level = terms(g.save, a.role);
  a.elite = level.rank + 1;
  a.hp = Math.round(a.hp * (1.52 + level.rank * 0.23)) + 20;
  a.max = a.hp;
  a.depart = 105;
  a.hunt = null;
  a.investigate = point(g.player.x, g.player.z, g.player.y);
  a.heard = 12;
  const ping = { ...point(a.x, a.z, a.y), pursuit: true };
  g.focus = ping;
  return { ...level, role: a.role, ping, stage: '追猎', next: 10, source: a.id, paid: false, dashAt: 0 };
}
export type Hunt = ReturnType<typeof accept>;
export const pursuing = (g: Game) => (g.hunt && g.hunt.stage !== '已脱离' && !g.passengers.includes(g.hunt.role) ? g.hunt.ping : null);
export function nameplate(g: Game) {
  const c = g.hunt;
  if (!c) return '';
  const t = Math.max(0, Math.ceil(c.next - g.time));
  return `${names[c.role]} · ${
    g.passengers.includes(c.role)
      ? '已俘获，前往撤离点'
      : c.stage === '已脱离'
        ? '已脱离 · 可继续搜刮'
        : `${c.stage}  ${t}s 后刷新位置`
  }`;
}
function updatePin(pin: Point, a: Actor) {
  pin.x = a.x;
  pin.z = a.z;
  pin.y = a.y;
}
export function tracking(g: Game) {
  const c = g.hunt;
  if (!c) return;
  const p = g.player;
  const held = g.passengers.includes(c.role);
  const target = held ? null : g.actors.find((a) => !a.ally && a.role === c.role && a.act !== 'out');
  const carrier =
    held || target
      ? null
      : g.actors.find((a) => a.act !== 'out' && a.cargo >= 0 && g.actors[a.cargo].role === c.role);
  const follow = target || carrier;
  const stage = held
    ? '已俘获'
    : carrier
      ? '截击押送者'
      : !target
        ? '已脱离'
        : target.act === 'down'
          ? '倒地'
          : target.deal > 0
            ? '正在撤离'
            : g.time > target.depart
              ? '赶往出口'
              : '追猎';
  const change = c.stage !== stage;
  if (!change && c.next > g.time) return;
  c.stage = stage;
  if (!follow) {
    if (g.focus && 'pursuit' in g.focus) g.focus = null;
    c.next = Infinity;
    if (change) signal(g, held ? `带着 ${names[c.role]} 撤离可领取悬赏` : '目标已离场 · 可以继续行动');
    return;
  }
  c.source = follow.id;
  updatePin(c.ping, follow);
  if (g.focus && 'pursuit' in g.focus) updatePin(g.focus, follow);
  c.next = g.time + (carrier ? 3 : stage === '追猎' ? 10 : 2);
  if (stage === '追猎' && target) {
    target.investigate = point(p.x, p.z, p.y);
    target.heard = 11;
    if (target.alert <= 0) target.repath = 0;
    if (range(p, target) > 15) signal(g, `双向定位 · ${names[c.role]} 在 ${zone(target)}`);
  }
  if (change) {
    if (carrier && !g.focus) g.focus = c.ping;
    if (carrier) signal(g, `拦住 ${names[carrier.role]} · 救回目标`);
    else if (target) signal(g, `${names[c.role]} · ${stage}`);
  }
}
export function sidestep(g: Game, a: Actor) {
  const h = g.hunt;
  const p = g.player;
  if (!h || !a.elite || a.target !== 0 || a.stun > 0 || a.escaping > 0 || a.act !== 'idle' || g.time < h.dashAt) return false;
  if (
    p.act !== 'heavy' ||
    p.landed ||
    p.elapsed < 0.16 ||
    range(a, p) > 3.6 ||
    !visible(p, a) ||
    Math.abs(delta(p.yaw, angle(p, a))) > 1.8
  ) return false;
  a.yaw = angle(a, p) + ((a.sequence + a.elite) % 2 ? 1 : -1) * 1.41;
  g.act(a, 'roll', 0.33);
  a.immune = 0.21;
  a.cooldown = 0.44;
  h.dashAt = g.time + 7.5 - a.elite;
  g.fx(a, 'roll', '侧闪', '#ff8d99');
  return true;
}
export function collectOrder(g: Game) {
  const h = g.hunt;
  if (!h || !g.passengers.includes(h.role) || !g.won || h.paid) return;
  h.paid = true;
  g.save.orders[roster.indexOf(h.role)]++;
  g.earned += h.ore;
  g.bonus += h.alloy;
}
export function payout(g: Game) {
  const h = g.hunt;
  if (!h) return '';
  return h.paid
    ? `追猎 ${names[h.role]} 完成，已含悬赏 ${h.ore} 矿石、${h.alloy} 合金。`
    : '未带回指定目标，本局无额外悬赏。';
}
