import type { Game } from './game';
import { stores, Point } from './world';
import { quickExit } from './nav';
import { dreamStart } from './dream';
import { ferry, slips, piers } from './voyage';
import { mines } from './tunnel';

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
  return `<div class="brochure"><button id="backTitle">Esc\u3000返回</button><button id="octave" title="从枕边出发，跳八块琴键，挑战个人最佳时间">八音盒竞速</button><button id="rehearse" title="从岁己的桌面出发，直接试跳和踩键，不结算">键盘练习</button><small>LIUZHOU\u3000 / \u3000五星街</small><h2>推荐路线</h2><p>点击一张照片直接出发。街区路线使用固定开局，正常结算。跟随路面箭头，按 N 可提前找出口。</p><div class="stories">${chapters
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
export function followTour(g: Game) {
  if (g.tour < 0 || g.dream || g.practice || g.mode !== 'raid') return '';
  function step(n: number, goal: Point | null, hint: string) {
    if (g.stepNo !== n) {
      g.stepNo = n;
      if (goal) g.focus = goal;
      else if (n === 8) g.focus = quickExit(g.player, g.doors);
      if (g.time < 0.1) g.say(`${chapters[g.tour][2]} · ${hint}`, 4);
    }
    return hint;
  }
  function leave() {
    if (g.extractAt >= 0) return '守住绿圈，别离开';
    return step(8, null, '去绿圈按 E 呼叫撤离');
  }
  if (g.tour === 0) {
    if (g.passengers.includes('sui') || g.hunt?.stage === '已脱离') return leave();
    if (g.hunt?.stage === '截击押送者') return '跟上押送者，先把她拦住';
    return step(0, null, 'Q 锁定 · 近身按 C · 倒地按 E');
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
    if (g.unlock > 0) return '守在金库 6 米内';
    return g.powered ? step(1, g.objective, '上天台，按 E 开柜') : step(0, g.objective, '跟随金色箭头去中庭通电');
  }
  if (g.tour === 3) {
    if (g.boat.called) return step(2, ferry, g.boat.arrival > 0 ? '走到栈桥尽头等船' : '到登船区按 E，守住绿圈');
    if (g.boat.ticket) return step(1, piers[0], '前往西栈桥，按 E 呼船');
    return step(0, slips[0], '去菜市票亭按 E 领免费船票');
  }
  if (g.dig.used[2]) return leave();
  if (g.dig.site >= 0) return '';
  return step(0, mines[2], '从地下一层进入防空洞');
}
