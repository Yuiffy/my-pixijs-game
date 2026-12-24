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
export function initiate(a: Actor) {
  a.tech = nextMove(a);
  a.sequence++;
  const m = moves[a.tech];
  a.act = m.heavy ? 'heavy' : 'light';
  a.elapsed = 0;
  a.duration = m.wind + m.end;
  a.landed = false;
  const rapid = a.role === 'sui' && a.tech !== 'finale';
  a.cooldown = a.duration + (a.wave ? (a.boss ? 0.12 : 0.64) : rapid ? 0.04 : a.boss ? 0.25 : a.role === 'imp' ? 0.93 : 0.48);
}
export function timing(a: Actor) {
  return a.id === 0 ? (a.act === 'heavy' ? 0.54 : 0.36) : moves[a.tech].wind / a.duration;
}
export function attackRange(a: Actor) {
  const m = moves[nextMove(a)];
  return m.reach + m.step * 0.83 - 0.48;
}
