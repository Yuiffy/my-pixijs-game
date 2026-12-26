import { asFan } from './fans';
import { shore, waterline } from './river-ground';
import { booths, offset } from './district';
import type { Game } from './game';
import { actor } from './entity';
import { point, range, visible } from './world';
import { signal } from './intent';
import { has } from './stamps';

const [west, east, market, roof, square] = booths.map(([x, z, y]) => point(x, z, y));
export const piers = [
  { ...west, name: '西栈桥' },
  { ...east, name: '东栈桥' },
];
export const ferry = { ...point(0, 173, waterline), name: '水上巴士' };
export const slips = [
  { ...market, name: '菜市票亭' },
  { ...roof, name: '楼顶票亭' },
  { ...square, name: '广场票亭' },
];
export const passage = [...piers, ...slips];
export const ferryState = () => ({
  ticket: false,
  called: false,
  arrival: 0,
  boarding: false,
  hold: 0,
  wave: 0,
  paid: 0,
  west: true,
  armed: false,
});
export type FerryState = ReturnType<typeof ferryState>;
export function atBoat(g: Game) {
  const p = g.player;
  return [...passage, ferry].find((s) => (s === ferry ? range(p, s) < 4.45 && visible(p, s) : range(p, point(offset(s.x), s.z, s.y)) < 2.68),);
}
export function dockPrompt(g: Game) {
  const f = g.boat;
  const d = atBoat(g);
  if (!d) return '';
  if (d === ferry) {
    if (!f.called) return '先到东、西栈桥呼叫水上巴士';
    if (f.arrival > 0) return `水上巴士靠岸\u3000${Math.ceil(f.arrival)} s`;
    return f.boarding ? `守住登船区\u3000${f.hold.toFixed(1)} s` : '登船撤离\u3000·\u3000额外奖励 4 合金';
  }
  if (piers.includes(d)) {
    if (f.called) return '已发船\u3000前往码头尽头';
    return f.ticket ? '使用船票 · 呼叫水上巴士' : '呼叫水上巴士 · 28 矿石或船票';
  }
  return f.ticket || f.called ? '船票已领取' : '领取免费船票 · 标记码头';
}
function patrol(g: Game, x: number, z: number) {
  const a = actor('imp', point(x, z, shore(z)), g.actors.length);
  asFan(a, z === 169 || x < 0 ? 'shark' : 'jelly', 88);
  a.guard = 2;
  a.alert = 22;
  a.target = 0;
  a.goal = point(g.player.x, g.player.z, g.player.y);
  a.weapon = 5;
  g.actors.push(a);
}
export function call(g: Game) {
  const f = g.boat;
  const d = atBoat(g);
  if (!d) return false;
  if (d === ferry) {
    if (f.called && f.arrival <= 0 && !f.boarding) {
      f.boarding = true;
      f.hold = has(g, 10) ? 3 : 6;
      g.alertStreet(ferry, 46);
      g.fx(ferry, 'alarm');
      g.say('末班船已靠岸 · 守住登船区');
    } else if (!f.called) g.say('到东、西两座栈桥任意一处呼叫');
  } else if (piers.includes(d)) {
    if (f.called) {
      g.focus = ferry;
      return true;
    }
    if (!f.ticket && g.player.bag < 28) {
      g.say('矿石不足 · M 选择免费票亭');
      return true;
    }
    f.paid = f.ticket ? 0 : 28;
    g.player.bag -= f.paid;
    f.west = d.x < 0;
    f.called = true;
    f.arrival = 18;
    f.ticket = false;
    g.focus = ferry;
    g.alertStreet(ferry, 66);
    g.fx(d, 'alarm');
    signal(g, '水上巴士驶向客运码头');
    g.say('18 秒后靠岸 · 沿栈桥向江心推进', 4);
    for (const s of [-1, 1]) patrol(g, s * 15, 169);
  } else if (!f.called && !f.ticket) {
    f.ticket = true;
    g.focus = d.x < 0 ? piers[0] : piers[1];
    g.fx(d, 'pick', '船票 +1');
    g.say('已标记栈桥 · 可免费呼船');
  }
  return true;
}
export function sailing(g: Game, dt: number) {
  const f = g.boat;
  if (!f.called) return;
  if (f.arrival > 0) {
    f.arrival = Math.max(0, f.arrival - dt);
    if (f.arrival < 10 && f.wave === 0) {
      f.wave = 1;
      for (const s of [-1, 1]) patrol(g, s * 16, 148);
      signal(g, '追兵进入两侧栈桥');
    }
    if (f.arrival === 0) {
      g.fx(ferry, 'alarm');
      signal(g, '水上巴士已靠岸');
      g.say('船已到站 · 甲板绿圈按 E 撤离', 5);
    }
  }
  if (!f.boarding) return;
  if (range(g.player, ferry) > 4.6) {
    f.boarding = false;
    f.hold = 0;
    g.say('登船中断 · 回到绿圈');
    return;
  }
  f.hold -= dt;
  if (f.hold <= 0) {
    g.bonus += 4;
    g.player.bag += f.paid ? 18 : 35;
    g.save.sailings++;
    g.finish(true, '乘船撤离');
  }
}
