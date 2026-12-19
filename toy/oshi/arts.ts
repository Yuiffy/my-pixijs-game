// Each contact uses the same wall, height and angle checks as ordinary swings.
export type Art = {
  name: string;
  tip: string;
  color: string;
  times: number[];
  duration: number;
  damage: number;
  posture: number;
  reach: number;
  arc: number;
  rush: number;
  immune: number;
};
export const arts: Art[] = [
  {
    name: '穿街',
    tip: '向前疾冲五米，近身停步，再回身补一刀。',
    color: '#8bffeb',
    times: [0.25, 0.49],
    duration: 0.73,
    damage: 33,
    posture: 24,
    reach: 2.92,
    arc: 1.62,
    rush: 5.3,
    immune: 0.34,
  },
  {
    name: '断闸',
    tip: '迎面一斧，直接破势。对已破势的敌人可打出处决伤害。',
    color: '#ff9845',
    times: [0.46],
    duration: 0.94,
    damage: 76,
    posture: 110,
    reach: 3.72,
    arc: 1.13,
    rush: 2.2,
    immune: 0.19,
  },
  {
    name: '风车',
    tip: '快速环扫三周，恢复全部体力。适合突围。',
    color: '#75caff',
    times: [0.13, 0.34, 0.57],
    duration: 0.79,
    damage: 19,
    posture: 24,
    reach: 3.24,
    arc: Math.PI,
    rush: 0,
    immune: 0.58,
  },
  {
    name: '一线江',
    tip: '向正前方拔刀，刀光扫过七米内的敌人，遇墙截止。',
    color: '#c7afff',
    times: [0.34],
    duration: 0.79,
    damage: 70,
    posture: 62,
    reach: 7.3,
    arc: 0.67,
    rush: 0.65,
    immune: 0.29,
  },
  {
    name: '撼地',
    tip: '高举重锤砸地，击退周围五米内的敌人并大幅削势。',
    color: '#ffca52',
    times: [0.58],
    duration: 1.13,
    damage: 83,
    posture: 84,
    reach: 5.3,
    arc: Math.PI,
    rush: 0.96,
    immune: 0.32,
  },
  {
    name: '回甘',
    tip: '交错连刺四次，每次命中回复八点生命。',
    color: '#ff8aaa',
    times: [0.1, 0.23, 0.36, 0.51],
    duration: 0.76,
    damage: 21,
    posture: 13,
    reach: 2.64,
    arc: 1.28,
    rush: 2,
    immune: 0.32,
  },
];
