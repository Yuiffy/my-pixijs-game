import { profile } from './crew';
import type { Actor } from './game';

export interface Technique {
  label: string;
  // Windup and recovery are seconds. Range is measured from the end of the step.
  wind: number;
  end: number;
  damage: number;
  reach: number;
  arc: number;
  step: number;
  heavy: boolean;
  red: boolean;
}
const define = (
  label: string,
  wind: number,
  end: number,
  damage: number,
  reach: number,
  arc: number,
  step = 0,
  heavy = false,
  red = false,
): Technique => ({ label, wind, end, damage, reach, arc, step, heavy, red });
export const moves = {
  fetchOre: define('叼矿飞扑', 0.74, 0.43, 11, 2.1, 0.85, 2.4),
  cordon: define('现场封锁', 0.81, 0.88, 0, 0, 0, 0, false, true),
  lens: define('镜柄敲击', 0.69, 0.71, 13, 2.25, 1.06, 2.86),
  fin: define('破浪突咬', 0.84, 0.67, 15, 2.08, 0.58, 3.83),
  tail: define('甩尾', 0.67, 0.81, 12, 2.35, 2.48, 0.36),
  pudding: define('弹跳震波', 0.88, 1.03, 0, 0, 0, 1.48, true, true),
  pip: define('果冻拍', 0.65, 0.67, 10, 2.27, 1.42, 0.61),
  lob: define('萝卜抛射', 0.78, 0.73, 0, 0, 0, 0, false, true),
  glove: define('兔兔拳', 0.59, 0.66, 10, 2.12, 1.03, 0.68),
  pinwheel: define('糖翼回旋', 0.97, 1.08, 18, 2.96, Math.PI, 0.36, true),
  sugarRush: define('硬糖冲撞', 0.79, 0.69, 14, 2.16, 0.92, 1.94),
  tide: define('三叠浪 · 横移', 0.86, 0.94, 0, 0, 0, 0, true, true),
  splash: define('拍浪', 0.86, 0.59, 19, 2.48, 1.6, 1.13),
  pounce: define('伏扑', 0.77, 0.21, 14, 2.22, 0.76, 4.03),
  spring: define('回扑', 0.51, 0.8, 18, 2.33, 1.1, 2.88, true),
  mirror: define('镜花突进', 0.89, 0.36, 18, 2.82, 0.89, 4.87, true),
  petal: define('折花', 0.64, 0.65, 14, 2.67, 1.56, 0.59),
  toll: define('钟摆 · 换圈', 1.01, 1.66, 0, 0, 0, 0, true, true),
  hour: define('时针横斩', 0.95, 0.66, 25, 4.35, 2.22, 1.13, true),
  midnight: define('子夜重劈', 1.31, 0.9, 33, 4.58, 1, 2.58, true, true),
  vacuum: define('追尘', 0.93, 0.85, 20, 3.92, 0.99, 5.35, true),
  brush: define('边刷', 0.72, 0.64, 17, 4.29, 2.57, 0),
  clean: define('强力清扫', 1.29, 1.21, 31, 5.18, Math.PI, 0.82, true, true),
  soda: define('炸开', 1.23, 0.9, 32, 3.34, Math.PI, 0.01, true, true),
  taffy: define('黏住', 0.68, 0.73, 11, 3.13, 1.32, 0.72),
  flare: define('闪光', 1.19, 0.89, 14, 9.6, 0.19),
  shell: define('撞钟', 0.9, 0.88, 17, 2.12, 1.26, 2.3, true),
  bite: define('扑咬', 0.69, 0.5, 12, 2.3, 1.26, 0.45),
  rush: define('冲拳', 0.74, 0.42, 16, 2.25, 0.78, 3.55),
  draw: define('拔刀', 0.66, 0.32, 16, 2.58, 1.48, 0.67),
  cross: define('回身斩', 0.44, 0.59, 14, 2.66, 1.65, 0.55),
  finale: define('收播！', 0.93, 0.83, 28, 3.05, 2.2, 1.18, true),
  delay: define('藏锋', 1.22, 0.49, 28, 3.24, 0.9, 1.72, true),
  counter: define('返刃', 0.46, 0.8, 22, 3.13, 1.48, 1.04),
  slam: define('潮汐重击', 1.12, 1.08, 35, 4.6, 1.07, 1.12, true, true),
  wave: define('横扫', 0.72, 0.5, 21, 3.5, 2.16, 0.55),
  shield: define('盾压', 0.92, 0.72, 24, 2.62, 1.38, 2.79, true),
  knife: define('背刺', 0.56, 0.42, 15, 2.38, 0.91, 1.57),
  snatch: define('顺手牵羊', 0.57, 0.42, 8, 2.18, 1.42, 0.91),
  pulse: define('聚光灯', 1.04, 0.85, 23, 10, 0.18, 0, true),
  crash: define('震地', 1.17, 1.23, 36, 4.65, Math.PI, 0.22, true, true),
  charge: define('夜巡冲撞', 1.16, 1.1, 32, 3.37, 0.83, 5.2, true),
  spin: define('回旋', 0.81, 0.65, 25, 3.76, 2.7, 0.42),
  ambush: define('截击', 0.93, 0.6, 23, 2.78, 1.21, 4.25, true),
  sweep: define('裂地旋风', 1.22, 1.14, 26, 3.68, Math.PI, 0.44, true, true),
  fury: define('熄灯', 1.29, 1.16, 45, 5.56, Math.PI, 1.16, true, true),
};
export type Move = keyof typeof moves;
export function pattern(a: Actor): Move[] {
  switch (a.fan) {
    case 'sleuth': return ['cordon', 'lens'];
    case 'pup': return ['fetchOre'];
    case 'shark': return ['fin', 'tail'];
    case 'jelly': return ['pudding', 'pip'];
    case 'bunny': return ['lob'];
    case 'bonbon': return ['pinwheel', 'sugarRush'];
    default: break;
  }
  switch (a.wild) {
    case 'xingsha': return a.phase === 1 ? ['toll', 'hour', 'midnight'] : ['toll', 'midnight', 'hour', 'hour'];
    case 'otter': return ['tide', 'splash', 'tide'];
    case 'manqu': return ['pounce', 'spring'];
    case 'sui': return ['mirror', 'petal', 'cross'];
    default: break;
  }
  if (a.chief) {
    if (a.wave === 1) return a.phase === 1 ? ['shell', 'wave', 'crash'] : ['charge', 'crash', 'spin'];
    if (a.wave === 2) {
      if (a.breed === 2) return a.phase === 1 ? ['pulse', 'wave', 'flare'] : ['pulse', 'sweep', 'pulse'];
      return a.phase === 1 ? ['ambush', 'draw', 'slam'] : ['ambush', 'spin', 'sweep'];
    }
    return a.phase === 1 ? ['charge', 'spin', 'pulse', 'crash'] : ['ambush', 'spin', 'fury', 'charge', 'sweep'];
  }
  if (a.ally && a.role === 'otter') return ['knife', 'rush', 'cross'];
  const custom = profile(a.role);
  if (custom) return a.elite ? custom.elite : custom.moves;
  if (a.elite) {
    switch (a.role) {
      case 'sui':
        return ['rush', 'draw', 'cross', 'finale', 'ambush', 'sweep'];
      case 'shiori':
        return ['delay', 'counter', 'ambush', 'cross', 'sweep'];
      case 'nana':
        return ['wave', 'slam', 'charge', 'wave'];
      case 'mizuki':
        return ['pulse', 'ambush', 'sweep', 'pulse'];
      case 'nagisa':
        return ['knife', 'ambush', 'cross', 'sweep', 'rush'];
      case 'mofu':
        return ['shield', 'wave', 'sweep', 'shield'];
      default:
        return ['snatch', 'ambush', 'snatch', 'spin'];
    }
  }
  if (a.machine) return a.phase === 1 ? ['vacuum', 'brush', 'clean'] : ['brush', 'vacuum', 'clean', 'vacuum'];
  if (a.guard === 3) return ['rush', 'cross', 'slam'];
  if (a.guard === 4) return ['pulse', 'wave', 'draw'];
  if (a.boss) return a.hp <= a.max * 0.5 ? ['charge', 'spin', 'fury', 'charge', 'crash'] : ['spin', 'crash', 'charge'];
  switch (a.role) {
    case 'imp':
      return a.breed === 1
        ? ['soda']
        : a.breed === 2
          ? ['flare', 'flare', 'rush']
          : a.breed === 3
            ? ['taffy', 'bite']
            : a.breed === 4
              ? ['shell', 'bite']
              : ['bite'];
    case 'sui':
      return ['rush', 'draw', 'cross', 'finale'];
    case 'shiori':
      return ['delay', 'counter', 'delay'];
    case 'otter':
      return ['snatch'];
    case 'nana':
      return ['wave', 'slam'];
    case 'mofu':
      return ['shield', 'wave'];
    case 'mizuki':
      return ['pulse', 'wave', 'pulse'];
    case 'nagisa':
      return ['knife', 'knife', 'rush'];
    default:
      return ['draw'];
  }
}
export const nextMove = (a: Actor) => {
  const list = pattern(a);
  const next = list[a.sequence % list.length];
  return a.ally && next === 'snatch' ? 'knife' : next;
};
export function initiate(a: Actor, distance = Infinity) {
  a.tech = a.fan === 'bunny' && distance < 2.18 ? 'glove' : nextMove(a);
  a.sequence++;
  const m = moves[a.tech];
  a.act = m.heavy ? 'heavy' : 'light';
  a.elapsed = 0;
  a.duration = m.wind + m.end;
  a.landed = false;
  if (a.wild) {
    a.cooldown = a.duration + (a.tech === 'pounce' ? 0.046 : a.tech === 'mirror' ? 0.24 : a.wild === 'xingsha' ? 0.32 : 0.72);
    return;
  }
  if (a.fan && !a.wave) {
    a.cooldown = a.duration + (a.tech === 'fin' ? 0.28 : a.tech === 'lob' ? 1.21 : 0.87);
    return;
  }
  const rapid = a.role === 'sui' && a.tech !== 'finale';
  a.cooldown = a.duration + (a.wave ? (a.boss ? 0.12 : 0.64) : rapid ? 0.04 : a.boss ? 0.25 : a.role === 'imp' ? 0.93 : 0.48);
}
export function timing(a: Actor) {
  return a.id === 0 ? (a.act === 'heavy' ? 0.54 : 0.36) : moves[a.tech].wind / a.duration;
}
export function attackRange(a: Actor) {
  const next = nextMove(a);
  if (next === 'cordon') return 7.64;
  if (next === 'pudding') return 3.71;
  if (next === 'lob') return 9.55;
  if (next === 'tide') return 12.6;
  if (next === 'toll') return 7.75;
  const m = moves[next];
  return m.reach + m.step * 0.83 - 0.48;
}
