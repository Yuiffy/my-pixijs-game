import { crossingSeconds } from './voyage-path';
import { asFan } from './fans';
import { shore, waterline } from './river-ground';
import { booths, offset } from './district';
import type { Game } from './game';
import { actor } from './entity';
import { point, range, visible } from './world';
import { signal } from './intent';
import { quickExit } from './nav';

const [west, east, market, roof, square] = booths.map(([x, z, y]) => point(x, z, y));
export const piers = [
  { ...west, name: '西栈桥' },
  { ...east, name: '东栈桥' },
];
export const boardingRadius = 4.6;
export const callRadius = 4.45;
const fare = 28;
const alloy = 4;
function crossingReward(f: FerryState) {
  return f.paid ? 18 : 35;
}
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
// Console interaction is centred on the actual terminal. The walking
// destinations are slightly to the side, so the route ends on clear ground.
const terminals = passage.map((site) => ({ site, at: point(offset(site.x), site.z, site.y) }));
export function onDeck(g: Game) {
  const p = g.player;
  return Math.abs(p.z - ferry.z) < callRadius && range(p, ferry) < callRadius && visible(p, ferry);
}
export function atBoat(g: Game) {
  const p = g.player;
  if (onDeck(g)) return ferry;
  for (const { site, at } of terminals) {
    if (Math.abs(p.x - at.x) < 2.68 && Math.abs(p.z - at.z) < 2.68 && range(p, at) < 2.68) return site;
  }
  return undefined;
}
// The same pier button on a free walk can bring the bus alongside for
// photographs. This stays out of the extraction, AI and economy state.
export function atPierPreview(g: Game) {
  if (!g.roaming || g.outing.role || g.previewArrival !== null || g.player.z < 147 || g.player.z > 153) return false;
  return terminals.some(({ site, at }) => piers.includes(site) && range(g.player, at) < 2.68);
}
export function previewCrossing(g: Game) {
  if (!atPierPreview(g)) return false;
  g.previewArrival = g.time + crossingSeconds;
  return true;
}
export function canVisit(g: Game) {
  const p = g.player;
  return g.roaming && !g.outing.role && g.previewArrival !== null && g.time >= g.previewArrival
    && !p.jumping && !p.riding && !p.zipping && !p.vy && onDeck(g);
}
export function dockPrompt(g: Game) {
  const f = g.boat;
  const d = atBoat(g);
  if (!d) return '';
  if (d === ferry) {
    if (!f.called) return '尚未叫船 · 导航到附近栈桥';
    if (f.arrival > 0) return `水上巴士靠岸\u3000${Math.ceil(f.arrival)} s`;
    return `登船撤离 · 额外 ${crossingReward(f)} 矿石 / ${alloy} 合金`;
  }
  if (f.called) return '已发船 · 标记登船区';
  if (piers.includes(d)) {
    if (f.ticket) return '使用船票 · 呼叫水上巴士';
    return g.player.bag < fare ? `不足 ${fare} 矿石 · 导航到免费票亭` : `呼叫水上巴士 · 消耗 ${fare} 矿石`;
  }
  return f.ticket ? '已领票 · 标记附近栈桥' : '领取免费船票 · 标记栈桥';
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
      f.hold = g.beginHold();
      g.alertStreet(ferry, 46);
      g.fx(ferry, 'alarm');
      g.say('末班船已靠岸 · 守住登船区');
    } else if (!f.called) g.focus = quickExit(g.player, piers);
  } else if (f.called) {
    g.focus = ferry;
  } else if (piers.includes(d)) {
    if (!f.ticket && g.player.bag < fare) {
      g.focus = quickExit(g.player, slips);
      return true;
    }
    f.paid = f.ticket ? 0 : fare;
    g.player.bag -= f.paid;
    f.west = d.x < 0;
    f.called = true;
    f.arrival = crossingSeconds;
    f.ticket = false;
    g.focus = ferry;
    g.alertStreet(ferry, 66);
    g.fx(d, 'alarm');
    signal(g, '水上巴士驶向客运码头');
    g.say(`${crossingSeconds.toString()} 秒后靠岸 · 沿栈桥向江心推进`, 4);
    for (const s of [-1, 1]) patrol(g, s * 15, 169);
  } else {
    g.focus = quickExit(g.player, piers);
    if (!f.ticket) {
      f.ticket = true;
      g.fx(d, 'pick', '船票 +1');
      g.say('已标记栈桥 · 可免费呼船');
    }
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
  if (range(g.player, ferry) > boardingRadius) {
    f.boarding = false;
    f.hold = 0;
    g.say('登船中断 · 回到绿圈');
    return;
  }
  f.hold -= dt;
  if (f.hold <= 0) {
    g.bonus += alloy;
    g.player.bag += crossingReward(f);
    g.save.sailings++;
    g.finish(true, '乘船撤离');
  }
}
