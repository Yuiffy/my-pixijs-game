import { roster } from './entity';
import type { Save } from './game';

type Award = [string, string, number, (s: Save) => number, number, number];
export const medals: Award[] = [
  ['平安到家', '从任意出口撤离', 1, (s) => s.wins, 18, 0],
  ['第一把钥匙', '带一名干员回家', 1, (s) => s.owned.length, 25, 1],
  ['街坊熟客', '同一局在五家特色店中任意三家补给，再成功撤离', 1, (s) => s.triple, 36, 2],
  ['开张大吉', '让住客在采矿岗自动产矿', 100, (s) => s.produced, 32, 2],
  ['硬碰硬', '在五星街完成完美弹反', 8, (s) => s.parries, 48, 1],
  ['末班客船', '从江边码头乘船离开', 1, (s) => s.sailings, 26, 2],
  ['夜班快递', '搜走夜运空投并撤离', 1, (s) => s.parcels, 45, 3],
  ['灯火通明', '开星环百货天台金库并撤离', 1, (s) => s.vaults, 52, 3],
  ['地下三班倒', '一口气守完钻机三轮，收矿后撤离', 1, (s) => s.deep, 60, 3],
  ['五厘米英雄', '带回岁己后，通关正式梦境', 1, (s) => s.dreams, 60, 4],
  ['熄灯之后', '击败夜巡魔王并撤离', 1, (s) => s.boss, 70, 5],
  ['十八般武艺', '解锁任意六种武器', 6, (s) => s.unlock.length, 60, 4],
  ['满载而归', '单次撤离带回至少 300 矿石', 300, (s) => s.best, 80, 5],
  ['这条街我熟', '在出租屋完成六项街区工程', 6, (s) => s.projects.length, 95, 6],
  ['挤一挤还能住', '带回七名不同的干员', 7, (s) => s.owned.length, 160, 10],
  ['反客为主', '在点名追猎中带回指定目标', 1, (s) => s.orders.reduce((a, b) => a + b, 0), 66, 3],
  ['穿街走巷', '骑小电驴累计行驶 500 米', 500, (s) => Math.floor(s.mileage), 45, 2],
  ['一招制胜', '在五星街完成五次破势追击', 5, (s) => s.ripostes, 45, 2],
  ['空中常客', '完整滑行四条不同的单向滑索', 4, (s) => s.routes.length, 54, 3],
  ['合租招募中', '累计带回 14 名不同的干员', 14, (s) => s.owned.length, 220, 14],
  ['楼上楼下', '累计带回 21 名不同的干员', 21, (s) => s.owned.length, 320, 21],
  ['全员到齐', `点亮全部 ${roster.length} 位干员的图鉴`, roster.length, (s) => s.owned.length, 520, 27],
  ['八音齐鸣', '踩响八块琴键，再通关正式梦境', 1, (s) => s.octaves, 82, 5],
  ['一日逛遍五星街', '同一局探访五家特色店，带着全部加成成功撤离', 1, (s) => s.fiveStops, 260, 12],
];
export const colors = [
  { title: '松针', min: 0, swatch: '#526d68', cloth: '#4e696a', trim: '#ec833c' },
  { title: '粉摊', min: 2, swatch: '#d45638', cloth: '#b5432c', trim: '#ffc45e' },
  { title: '柳江', min: 5, swatch: '#4dc6de', cloth: '#38849f', trim: '#56f0e2' },
  { title: '星芋', min: 9, swatch: '#c498ec', cloth: '#9574ac', trim: '#ffaeb2' },
  { title: '金街', min: 14, swatch: '#ffc95d', cloth: '#bf802f', trim: '#fff1b3' },
];
export const ready = (s: Save) => medals.filter(([, , need, value], i) => value(s) >= need && !s.claims.includes(i)).length;
export function claim(s: Save, i: number) {
  const a = medals[i];
  if (!a || a[3](s) < a[2] || s.claims.includes(i)) return;
  s.claims.push(i);
  s.bank += a[4];
  s.alloy += a[5];
}
