import type { Save, Role } from './game';
import type { Activity, Spot } from './loft';

export const hobbies: Record<Activity, string> = {
  sit: '追剧',
  sleep: '午睡',
  wardrobe: '躲猫猫',
  cat: '猫爬架',
  wheel: '跑轮',
  pole: '攀杆',
  pull: '单杠',
  dip: '双杠',
  wash: '洗漱',
  soak: '泡脚',
  shower: '淋浴',
  wc: '如厕',
  drink: '冷饮',
  cook: '下厨',
  dine: '聚餐',
  reheat: '热饭',
  pc: '电脑',
  look: '看江景',
  dry: '晾衣',
  dance: '跳舞',
  pet: '摸宠物',
  spar: '拳击',
  pool: '台球',
  ping: '乒乓球',
  mop: '拖地',
  wipe: '擦墙',
  sweep: '扫地',
  read: '阅读',
  feed: '喂鱼',
  garden: '种花',
  paint: '画画',
  swing: '秋千',
  tea: '品茶',
  frame: '翻相册',
};
const favorites: Partial<Record<Role, Activity[]>> = {
  sui: ['dance', 'pc', 'pet'],
  shiori: ['read', 'look', 'drink', 'sit'],
  nana: ['frame', 'ping', 'wheel', 'cook'],
  mofu: ['pet', 'wheel', 'sleep'],
  nagisa: ['pool', 'pc', 'cook'],
  mizuki: ['cat', 'look', 'wash'],
  otter: ['feed', 'sleep', 'soak', 'drink'],
  rhea: ['dance', 'look', 'sit'],
  harei: ['tea', 'pet', 'cook', 'pull'],
  sumi: ['garden', 'cook', 'sweep', 'cat'],
  seki: ['look', 'pool', 'dance'],
  hazel: ['pc', 'ping', 'drink'],
  manqu: ['sit', 'sleep', 'cat'],
  azi: ['ping', 'cook', 'pc'],
  kloa: ['pull', 'pole', 'drink'],
  viridis: ['garden', 'dry', 'pet', 'sit'],
  xingsha: ['swing', 'wardrobe', 'cook', 'dance'],
  chu2u: ['wheel', 'mop', 'wash'],
  yua: ['wash', 'drink', 'dance'],
  mitsuri: ['read', 'soak', 'sleep', 'wardrobe'],
  liko: ['spar', 'pole', 'wheel'],
  izayoi: ['cat', 'wardrobe', 'look'],
  sumire: ['paint', 'pole', 'dance', 'pull'],
  joi: ['cook', 'dry', 'pool'],
  nightin: ['pc', 'dance', 'ping'],
  michiya: ['dip', 'spar', 'look'],
  nailv: ['drink', 'pet', 'dance'],
  'sui-cat': ['cat', 'wardrobe', 'pet'],
  'sui-pony': ['wheel', 'ping', 'dip'],
  'sui-jirai': ['pool', 'pc', 'dance'],
  'sui-blue': ['look', 'dance', 'shower'],
};
export function interests(save: Save, r: Role) {
  const pref = save.pastimes[r];
  const list = favorites[r] || ['sit' as const, 'sleep' as const];
  return pref ? [pref, ...list.filter((a) => a !== pref)] : list;
}
export function interestLabel(s: Save, r: Role) {
  return interests(s, r)
    .slice(0, 2)
    .map((a) => hobbies[a])
    .join(' / ');
}
// Stable per-resident ordering. Early breaks prefer favourites, later ones
// mix in other activities and the other end of an occupied games table.
export function choosePastime(s: Save, r: Role, available: Spot[], seed: number, round: number, prior?: string) {
  const likes = interests(s, r);
  let best: Spot | undefined;
  let high = -Infinity;
  available.forEach((spot, i) => {
    if (r === 'manqu' && spot.act === 'pet') return;
    const ix = likes.indexOf(spot.act);
    const favorite = ix >= 0 && round % 4 !== 3 ? (round === 0 ? 100 - ix * 20 : 26 - ix * 4) : 0;
    const fun = Math.sin((i + 1) * 23.31 + (seed + 1) * 6.1) * 8;
    const score = favorite + fun + (spot.x > 17 ? 4 : 0) - (spot.id === prior && available.length > 1 ? 90 : 0);
    if (score > high) {
      high = score;
      best = spot;
    }
  });
  return best;
}
