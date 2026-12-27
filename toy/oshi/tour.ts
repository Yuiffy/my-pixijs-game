import type { Game } from './game';
import { angle, stores, Point, range } from './world';
import { quickExit, route, steer } from './nav';
import { dreamStart } from './dream';
import { ferry, slips, piers } from './voyage';
import { mines } from './tunnel';
import { pursuing } from './hunt';
import { names } from './entity';

declare const assets: Record<string, string>;
const chapters = [
  ['hunt', '南口相遇', '带岁己回家', 'Q 锁定，贴近后 C 起手，左键连击。她倒地时按 E 俘获，再带她去南口车站。'],
  ['shops', '五星街探店', '探访五家店', '二楼喝茶，下楼打机，嗦碗粉再逛金鱼巷。到柜台按 E 拿加成，任访三家或逛齐五家撤离可领纪念章。'],
  ['mall', '星环百货', '天台金库', '中庭通电后沿楼梯登顶，守住金库 8 秒。开柜后可以从天台滑索离开。'],
  ['boat', '客运码头', '搭末班船', '先去青云菜市拿免费船票，转到西栈桥叫船。船靠岸后在绿色登船区按 E。'],
  ['tunnel', '地下街', '防空洞采矿', '跟箭头下楼，按 E 开钻。守三轮再收矿，带回满载奖励可永久解锁百货货梯。'],
  [
    'dream',
    '五厘米历险',
    '岁己的房间',
    '击败扫地机器人，取 U 盘，跳上键盘踩亮 S、U、I，去麦克风前开播。T 回存梦点。',
  ],
];
export function brochure() {
  return `<div class="brochure"><button id="backTitle">Esc\u3000返回</button><button id="octave" title="从枕边出发，跳八块琴键，挑战个人最佳时间">八音盒竞速</button><button id="rehearse" title="从岁己的桌面出发，直接试跳和踩键，不结算">键盘练习</button><small>LIUZHOU\u3000 / \u3000五星街</small><h2>推荐路线</h2><p>点击一张照片直接出发。街区路线使用固定开局，正常结算。按 N 提前找出口，打开 M 地图可继续路线。</p><div class="stories">${chapters
    .map(
      ([image, place, title, intro], i) => `<button data-walk="${i}"><img alt="" src="${assets[`${image}.jpg`]}"><div><small>0${i + 1}\u3000/\u3000${
          place
        }</small><b>${title} <span>↗</span></b><p>${intro}</p></div></button>`,
    )
    .join('')}</div></div>`;
}
export function departTour(g: Game, i: number) {
  if (!chapters[i]) return;
  if (i === 5) {
    dreamStart(g);
    return;
  }
  g.revisit({ seed: [40, 20, 36, 4, 2][i], first: i < 3, remote: false, mark: i === 0 ? 'sui' : null, owned: [] });
  g.tour = i;
  followTour(g);
}
// Read the live next stop without starting a new raid or rewinding a tour.
// An exit is resolved only when first marked or requested again from M.
function nextStop(g: Game) {
  function step(n: number, goal: Point | null, hint: string) {
    return { n, goal, hint };
  }
  function leave() {
    return step(8, null, '去绿圈按 E 呼叫撤离');
  }
  if (g.tour === 0) {
    if (g.passengers.includes('sui') || g.hunt?.stage === '已脱离') return leave();
    return step(0, pursuing(g), g.hunt?.stage === '截击押送者'
      ? '跟上押送者，先把她拦住'
      : 'Q 锁定 · 近身按 C · 倒地按 E');
  }
  if (g.tour === 1) {
    // Sweep west from the arcade to Jubao. From Jinyu Lane enter the
    // concourse at Jiefang and finish by the bookshop on Wuyi Road.
    const i = [2, 1, 0, 3, 4].find((j) => !g.visited.includes(j));
    if (i === undefined) return leave();
    const s = stores[i];
    return step(i, s, `${g.visited.length + 1}/${stores.length} · ${s.name}\u3000${s.hint}\u3000E 补给`);
  }
  if (g.tour === 2) {
    if (g.open) return leave();
    return g.powered ? step(1, g.objective, '上天台，按 E 开柜') : step(0, g.objective, '跟随金色箭头去中庭通电');
  }
  if (g.tour === 3) {
    if (g.boat.called) return step(2, ferry, g.boat.arrival > 0 ? '走到栈桥尽头等船' : '到登船区按 E，守住绿圈');
    if (g.boat.ticket) return step(1, piers[0], '前往西栈桥，按 E 呼船');
    return step(0, slips[0], '去菜市票亭按 E 领免费船票');
  }
  if (g.dig.used[2]) return leave();
  if (g.dig.site >= 0) return step(1, mines[g.dig.site], '');
  return step(0, mines[2], '从地下一层进入防空洞');
}

function paused(g: Game) {
  return g.tour < 0 || g.dream || g.practice || g.finale.active || g.boat.boarding || g.extractAt >= 0 || g.unlock > 0;
}

function destination(g: Game, stop: ReturnType<typeof nextStop>) {
  return stop.n === 8 ? quickExit(g.player, g.knownDoors) : stop.goal;
}

function label(g: Game, target: Point) {
  if ('pursuit' in target && g.hunt) return names[g.hunt.role];
  return 'name' in target ? String(target.name) : '下一站';
}

export function resumeStop(g: Game) {
  if (paused(g) || g.mode !== 'map') return null;
  if (g.dig.site >= 0 && !g.dig.stopped && g.dig.cycles[g.dig.site] < 3) return null;
  const step = nextStop(g);
  if (step.n === 8 && (g.markedDoor || g.doorHere)) return null;
  const target = destination(g, step);
  if (!target || (g.focus && range(g.focus, target) < 0.1)) return null;
  return { target, name: label(g, target) };
}

export function followTour(g: Game) {
  if (g.mode !== 'raid' || paused(g)) return '';
  const stop = nextStop(g);
  if (g.stepNo !== stop.n) {
    // Progress may change while the player has a different pin selected.
    // Replacing that pin is up to the player. A cleared pin stays cleared
    // until the next real stop or an explicit resume from the map.
    if (!g.focus || g.focus === g.tourGoal || g.stepNo < 0) g.focus = destination(g, stop);
    if (g.stepNo < 0 && g.time === 0 && g.focus) {
      // Face the first accessible stretch, not a goal behind a facade.
      // Never turn the camera on a later stop or a manual map choice.
      const p = g.player;
      const next = steer(p, g.focus, route(p, g.focus).slice(0, 4));
      g.yaw = angle(p, next);
      p.yaw = g.yaw;
      // The dedicated mission line already describes this stop.
      g.msgLife = 0;
    }
    g.stepNo = stop.n;
  }
  g.tourGoal = stop.goal;
  if (stop.hint && stop.goal && g.focus !== stop.goal && (!g.focus || range(g.focus, stop.goal) > 0.1) && range(g.player, stop.goal) > 3) {
    return `[M] 继续路线 · ${label(g, stop.goal)}`;
  }
  return stop.hint;
}
