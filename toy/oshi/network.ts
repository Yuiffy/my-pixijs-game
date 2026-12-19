import type { Game, Save } from './game';
import { point, range, visible } from './world';
import { noise } from './intent';
import { points } from './stamps';

export const works = [
  { name: '街区寄存柜', ore: 60, alloy: 1, room: 1, tip: '四条街设置回收柜，守住三秒把背包矿石提前寄回家。' },
  { name: '应急除颤仪', ore: 105, alloy: 4, room: 1, tip: '每局可消耗仓库两包药抵挡一次致命伤，恢复 65 生命。' },
  { name: '远程配电', ore: 135, alloy: 5, room: 2, tip: '百货金库开局即通电，可以从任意方向直取天台。' },
  { name: '整箱批发', ore: 75, alloy: 2, room: 1, tip: '制造岗继续加工溢出的强化刃，每把换回 20 矿石。' },
  { name: '声学屏蔽', ore: 165, alloy: 6, room: 2, tip: '减弱俘获和撤离的声响，附近的巡逻队更难察觉。' },
  { name: '增程通话', ore: 130, alloy: 4, room: 2, tip: '所有住客的战场支援冷却缩短 25%。' },
];
export const installed = (s: Save, id: number) => s.projects.includes(id);
export function canBuild(s: Save, id: number) {
  const w = works[id];
  return !!w && !installed(s, id) && s.room >= w.room && s.bank >= w.ore && s.alloy >= w.alloy;
}
export function build(s: Save, id: number) {
  if (!canBuild(s, id)) return;
  const w = works[id];
  s.bank -= w.ore;
  s.alloy -= w.alloy;
  s.projects.push(id);
}
export function construction(s: Save) {
  return `<p>改造整条街的设施。每项工程只需建造一次，撤离失败也会保留。</p><div class="products">${works
    .map((w, i) => {
      const label = installed(s, i)
        ? '已建成'
        : s.room < w.room
          ? w.room === 2
            ? '需客厅'
            : '需工坊'
          : `${w.ore} 矿 + ${w.alloy} 合金`;
      return `<button data-project="${i}" ${canBuild(s, i) ? '' : 'disabled'}><span>${label}</span><b>${
        w.name
      }</b><p>${w.tip}</p></button>`;
    })
    .join('')}</div><p>累计寄存 ${s.shipped} 矿石\u3000·\u3000累计批发 ${s.traded} 把强化刃</p>`;
}
export const posts = [
  { ...point(-7.22, 30), name: '解放南路柜', rot: Math.PI / 2 },
  { ...point(12, -48.8), name: '五星街柜', rot: Math.PI },
  { ...point(-68, 40.75), name: '夜市柜', rot: 0 },
  { ...point(35, 26.76), name: '骑楼里柜', rot: 0 },
];
export const parcelPost = () => ({
  remaining: 0,
  index: -1,
  strikes: 0,
  used: [] as number[],
  sent: 0,
  rescued: false,
});
export function nearPost(g: Game) {
  if (!installed(g.save, 0)) return -1;
  return posts.findIndex((q, i) => !g.post.used.includes(i) && range(q, g.player) < 2.35 && visible(q, g.player));
}
export function postHint(g: Game) {
  if (g.post.remaining > 0) return `保持在柜旁 · 避免受击 ${g.post.remaining.toFixed(1)} s`;
  const i = nearPost(g);
  return i < 0 || !g.player.bag ? '' : `寄回 ${g.player.bag} 矿石 · 需时 3 s`;
}
export function mail(g: Game) {
  if (g.post.remaining > 0) return true;
  const i = nearPost(g);
  if (i < 0 || !g.player.bag) return false;
  g.post.index = i;
  g.post.remaining = 3;
  g.post.strikes = g.rawHits;
  noise(g, g.player, 24, 0);
  g.fx(g.player, 'alarm');
  return true;
}
export function sending(g: Game, dt: number) {
  const d = g.post;
  const p = g.player;
  if (d.remaining <= 0) return;
  if (g.rawHits !== d.strikes || range(p, posts[d.index]) > 3.45) {
    d.remaining = 0;
    g.say('寄存中断 · 可再次尝试');
    return;
  }
  d.remaining = Math.max(0, d.remaining - dt);
  if (d.remaining) return;
  const n = p.bag;
  if (!n) return;
  d.sent += n;
  g.save.shipped += n;
  g.save.bank += n;
  p.bag = 0;
  d.used.push(d.index);
  points(g, 15);
  g.persist();
  g.fx(p, 'pick', `寄回 +${n}`, '#77ffdc');
  g.say('矿石已入库 · 住客和合金仍需撤离');
}
export function medical(g: Game) {
  const s = g.save;
  const p = g.player;
  if (!installed(s, 1) || s.kits < 2 || g.post.rescued) return false;
  g.post.rescued = true;
  s.kits -= 2;
  p.hp = Math.min(p.max, 65);
  p.immune = 2;
  p.posture = 0;
  p.stamina = 100;
  g.act(p, 'idle', 0);
  g.fx(p, 'parry', '紧急救援', '#79ffd4');
  g.persist();
  return true;
}
