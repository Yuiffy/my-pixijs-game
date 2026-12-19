import type { Game, Actor } from './game';
import { random, mixSeeds } from './world';

export const goals = [16, 50, 105, 175, 275];
const palette = ['#ffd083', '#80ffdd', '#a5bcff', '#ff9d89'];
const descriptions = [
  ['烫手山芋', '强攻', '敌人生命高于七成时，伤害提高 40%。', 0],
  ['加碗红油', '战技', '战技伤害提高 45%。', 0],
  ['连台好戏', '连击', '连续命中逐次增伤 9%，最多五层。三秒不命中会中断。', 0],
  ['钢头皮鞋', '破势', '普通攻击和重击的削势翻倍。', 0],
  ['无限续粉', '恢复', '每次击倒敌人，回复 18 生命和 16 体力。', 1],
  ['多烤一炉', '保险', '第一次受到致命伤时恢复一半生命，并无敌两秒。', 1],
  ['铝皮饭盒', '防护', '获得 38 点护盾。十五秒未受击后自动补满。', 1],
  ['酸嘢摊', '疗愈', '立刻获得 2 份急救包，急救速度加倍，额外回复 30 生命。', 1],
  ['充电宝', '蓄能', '每秒自动恢复 5 点战技能量。', 2],
  ['见招拆招', '应对', '完美弹反、极限闪避立刻充满战技。', 2],
  ['抄小路', '撤离', '陆地撤离和登船的坚守倒计时缩短至三秒。', 2],
  ['轻轨鞋', '机动', '奔跑不消耗体力，押送时移动速度不再降低。', 2],
  ['零钱袋', '保底', '即使本局失败，也保留背包中 40% 的矿石。', 3],
  ['夜市批发', '搜集', '立即获得 15 矿石，每次开箱额外获得 10 矿石。', 3],
  ['最后一单', '逆境', '生命低于 50% 时，攻击伤害提高 60%。', 3],
] as const;
export const catalogue = descriptions.map(([name, tag, tip, color], id) => ({
  id,
  name,
  tag,
  tip,
  color: palette[color],
}));
export const album = () => ({
  score: 0,
  stamps: [] as number[],
  shield: 0,
  undamaged: 0,
  revived: false,
  streak: 0,
  chain: 0,
  restore: 0,
});
export type Album = ReturnType<typeof album>;
export function has(g: Game, id: number) {
  return g.album.stamps.includes(id);
}
export function pending(b: Album) {
  return b.stamps.length < goals.length && b.score >= goals[b.stamps.length];
}
export function points(g: Game, n: number) {
  const b = g.album;
  const was = pending(b);
  b.score += n;
  if (!was && pending(b)) g.fx(g.player, 'ready', 'V · 选一枚街章', '#ffcb57');
}
export function choices(g: Game) {
  const b = g.album;
  if (!pending(b)) return [];
  const rng = random(mixSeeds(g.seed, Math.imul(0x357af12d, b.stamps.length + 1)));
  const options = catalogue.filter((o) => !b.stamps.includes(o.id));
  const deck = [];
  while (deck.length < 3) {
    const n = Math.floor(rng() * options.length);
    deck.push(...options.splice(n, 1));
  }
  return deck;
}
export function select(g: Game, index: number) {
  const c = choices(g)[index];
  if (!c) return;
  g.album.stamps.push(c.id);
  if (c.id === 6) g.album.shield = 38;
  if (c.id === 7) g.player.med += 2;
  if (c.id === 13) g.player.bag += 15;
  g.fx(g.player, 'pick', c.name, c.color);
}
export function multiplier(g: Game, victim: Actor, art: boolean) {
  const p = g.player;
  const b = g.album;
  return (
    1 +
    (victim.hp > victim.max * 0.7 && has(g, 0) ? 0.4 : 0) +
    (art && has(g, 1) ? 0.45 : 0) +
    (has(g, 2) ? b.streak * 0.09 : 0) +
    (has(g, 14) && p.hp < p.max * 0.5 ? 0.6 : 0)
  );
}
export function absorbed(g: Game, damage: number) {
  const b = g.album;
  b.undamaged = 0;
  const used = Math.min(b.shield, damage);
  b.shield -= used;
  if (used) g.fx(g.player, 'guard', `护盾 −${used}`, '#8fffc5');
  return damage - used;
}
export function tickAlbum(g: Game, dt: number) {
  const b = g.album;
  b.undamaged += dt;
  b.chain -= dt;
  if (b.chain <= 0) b.streak = 0;
  if (b.shield < 38 && b.undamaged > 15 && has(g, 6)) {
    b.shield = 38;
    g.fx(g.player, 'guard', '护盾恢复', '#7dffd9');
  }
  if (has(g, 8)) {
    b.restore += 5 * dt;
    if (b.restore >= 1) {
      const n = Math.floor(b.restore);
      b.restore -= n;
      g.empower(n);
    }
  }
}
export function stampsHTML(g: Game) {
  const b = g.album;
  const opts = choices(g);
  const cards = opts
    .map(
      (c, i) => `<button class="stamp" data-stamp="${i}" style="--ink:${c.color}"><span><kbd>${i + 1}</kbd>\u3000${
          c.tag
        }</span><strong>${c.name}</strong><span>${c.tip}</span><small>五星街\u3000✦\u3000${String(
          c.id + 1,
        ).padStart(2, '0')}</small></button>`,
    )
    .join('');
  return `<div class="album"><small>LIUZHOU\u3000/\u3000五星街集章\u3000\u3000 ${b.stamps.length} / ${
    goals.length
  }</small><h2>${
    opts.length ? '留下一枚街章' : b.stamps.length === goals.length ? '本册已集满' : '逛街集章'
  }</h2><p>开箱、消费和战斗积攒点数。街章效果可以叠加，持续到本次行动结束。</p><div class="offers">${
    cards
  }</div>${summary(g)}<button id="resume">${opts.length ? '稍后再选\u3000V' : '继续行动\u3000V'}</button></div>`;
}
export function summary(g: Game) {
  const b = g.album;
  const chips = b.stamps.map(
    (i) => `<span title="${catalogue[i].tip}" style="color:${catalogue[i].color}">${catalogue[i].name}${
        i === 5 && b.revived ? '（已用）' : ''
      }</span>`,
  );
  return `<p class="chips"><kbd>V</kbd>\u3000${
    pending(b)
      ? '可选街章'
      : b.stamps.length === goals.length
        ? '已集齐'
        : `${b.score} / ${goals[b.stamps.length]} 点`
  }\u3000${chips.join('\u3000')}</p>`;
}
