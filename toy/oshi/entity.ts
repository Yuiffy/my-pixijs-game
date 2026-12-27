import type { Fan } from './fans';
import type { Wild } from './wildlife';
import { altitude } from './relief';
import { guestNames, visitors, profile } from './crew';
import type { Move } from './combat';
import { point, Point } from './world';

export const names = {
  cookie: '饼干人',
  sui: '小粉帽',
  shiori: '栞栞',
  nana: '海子姐',
  mofu: '犬绒',
  nagisa: '米米',
  mizuki: '弥月',
  otter: '獭獭栞',
  imp: '小恶魔',
  ...guestNames,
};
export type Role = keyof typeof names;
export const suiTeam: Role[] = ['sui', 'sui-pony', 'sui-jirai', 'sui-blue', 'sui-cat'];
export const original: Role[] = ['sui', 'shiori', 'nana', 'mofu', 'nagisa', 'mizuki', 'otter'];
export const roster: Role[] = [...original, ...visitors];
export type Action =
  | 'idle'
  | 'light'
  | 'heavy'
  | 'plunge'
  | 'roll'
  | 'parry'
  | 'block'
  | 'riposte'
  | 'art'
  | 'hurt'
  | 'down'
  | 'out'
  | 'heal';
export function actor(role: Role, p: Point, id: number) {
  const boss = role === 'imp' && id === 1;
  const hp =
    role === 'cookie'
      ? 145
      : boss
        ? 490
        : role === 'imp'
          ? 52
          : role === 'nana'
            ? 154
            : role === 'otter'
              ? 80
              : (profile(role)?.hp ?? 115);
  return {
    x: p.x,
    y: p.y,
    z: p.z,
    role,
    id,
    boss,
    ally: false,
    wave: 0,
    chief: '',
    potential: 0,
    home: point(p.x, p.z, p.y),
    investigate: null as Point | null,
    heard: 0,
    hunt: null as Point | null,
    depart: 160 + id * 12,
    yaw: 0,
    hp,
    max: hp,
    posture: 0,
    stamina: 100,
    act: 'idle' as Action,
    elapsed: 0,
    duration: 0,
    landed: false,
    immune: 0,
    blink: 0,
    pace: 0,
    walk: 0,
    cooldown: 0,
    vy: 0,
    jumping: false,
    jumpHigh: altitude(p),
    landTime: 0,
    grace: 0,
    combo: 0,
    chain: 0,
    weapon: 0,
    marked: 0,
    rainGuard: false,
    bag: 0,
    med: 3,
    ration: 0,
    tasting: -1,
    target: -1,
    brain: 0,
    goal: null as Point | null,
    path: [] as Point[],
    repath: 0,
    down: 0,
    downBy: -1,
    carrier: -1,
    liberator: -1,
    slow: 0,
    alert: 0,
    sequence: 0,
    tech: 'bite' as Move,
    phase: 1,
    cargo: -1,
    escaping: 0,
    retreat: null as Point | null,
    cover: 0,
    stun: 0,
    stride: 0,
    deal: 0,
    spent: false,
    lastSeen: { ...p },
    machine: false,
    guard: 0,
    breed: 0,
    fan: null as Fan | null,
    wild: null as Wild | null,
    wildAim: null as Point | null,
    explained: false,
    riding: false,
    zipping: false,
    elite: 0,
    hold: 0,
    contact: 0,
    charge: 100,
    dodged: false,
  };
}
export type Actor = ReturnType<typeof actor>;
export const live = (a: Actor) => a.act !== 'out' && a.act !== 'down';
export function clock(s: number) {
  return `${Math.floor(s / 60)
    .toString()
    .padStart(2, '0')}:${Math.floor(s % 60)
    .toString()
    .padStart(2, '0')}`;
}
