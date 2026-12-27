import { roster } from './entity';
import { guestField } from './crew';
import type { Furniture } from './furnish';
import type { Role, Save } from './game';

export const potential = (s:Save, r:Role) => Math.max(0, (s.arrivals[roster.indexOf(r)] || 0) - 1);

// Preserve the existing machine and progress indices. Household work takes
// place in the room and does not generate resources while the game is closed.
export const stations = ['休息', '采矿', '搬运', '冶炼', '制造', '医务', '侦察', '回收'] as const;
export const jobs = [...stations, '厨师', '清洁'] as const;
export type Job = (typeof jobs)[number];
export const skill: Partial<Record<Role, Job>> = {
  sui: '采矿',
  otter: '搬运',
  shiori: '制造',
  nana: '冶炼',
  nagisa: '侦察',
  mizuki: '医务',
  mofu: '回收',
  ...guestField((guest) => guest.job),
};
export const roomNeeded = [0, 0, 0, 1, 1, 0, 2, 2, 0, 0];
export const jobInfo = [
  '闲逛，不参与自动协作',
  '自动产矿，矿机等级提高产量',
  '搬运矿箱，加速采矿和冶炼',
  '每 6 矿石冶炼 1 合金，按生产页设定留存',
  '消耗 1 合金制作强化刃，下一局伤害加 20%',
  '每 40 秒制成 1 包出战药品',
  '每 50 秒准备一次开局全图侦察',
  '回收旧零件，不消耗矿石也能产合金',
  '下厨做好饭，给忙着工作的住客送餐',
  '从二楼卫生间旁取工具，轮流扫地、拖地和擦墙',
];
export const defaults = () => ({
  deep: 0,
  shifts: 0,
  dreams: 0,
  dreamBest: 0,
  octaves: 0,
  octaveSplits: [] as number[],
  octaveTrail: [] as number[],
  layout: [] as Furniture[],
  projects: [] as number[],
  shipped: 0,
  traded: 0,
  support: null as Role | null,
  jobs: {} as Partial<Record<Role, Job>>,
  room: 0,
  alloy: 0,
  blades: 0,
  kits: 0,
  scans: 0,
  progress: [0, 0, 0, 0, 0, 0, 0, 0],
  produced: 0,
  autoForge: true,
  autoTeam: true,
  onBreak: [] as Role[],
  hiddenResidents: [] as Role[],
  rota: 0,
  oreFloor: 30,
  alloyFloor: 0,
  autoPack: true,
  lastShift: 0,
  manual: 0,
  skins: 0,
  belt: 0,
  unlock: [0, 1],
  radio: 0,
  parcels: 0,
  sailings: 0,
  vaults: 0,
  totalCaptures: 0,
  style: 0,
  homeSky: 0,
  homeFinish: 0,
  homeFloor: 0,
  homeWall: 0,
  homeShades: 0,
  homeLight: 0,
});
export function available(s: Save, j: Job) {
  if (j === '清洁') return !!s.homeTech.loft;
  return s.room >= roomNeeded[jobs.indexOf(j)];
}
export function worker(s: Save, j: Job) {
  return s.owned.find((r) => s.jobs[r] === j);
}
export function assign(s: Save, r: Role, j: Job) {
  if (!s.owned.includes(r) || !available(s, j)) return;
  s.hiddenResidents = s.hiddenResidents.filter(id => id !== r);
  s.onBreak = s.onBreak.filter((id) => id !== r);
  const old = worker(s, j);
  if (j !== '休息' && old && old !== r) s.jobs[old] = s.jobs[r] || '休息';
  s.jobs[r] = j;
  s.worker = worker(s, '采矿') || 'cookie';
}
export const shifts: { name: string; order: Job[]; tip: string }[] = [
  { name: '手动', order: [], tip: '请在岗位页调整工作。新住客自动填补空缺。' },
  {
    name: '采矿优先',
    order: ['采矿', '搬运', '回收', '冶炼', '制造', '医务', '侦察'],
    tip: '先配矿机和搬运，再补加工岗位。',
  },
  {
    name: '合金优先',
    order: ['采矿', '回收', '冶炼', '搬运', '医务', '侦察', '制造'],
    tip: '先配采矿、回收和冶炼，最后才安排制造。',
  },
  {
    name: '补给优先',
    order: ['医务', '侦察', '采矿', '冶炼', '制造', '回收', '搬运'],
    tip: '优先准备医疗和侦察，人数不足时矿机可能停工。',
  },
  {
    name: '生活优先',
    order: ['采矿', '厨师', '清洁', '搬运', '回收', '冶炼', '医务', '制造', '侦察'],
    tip: '保留一人采矿，接着安排厨师和清洁。扩建二楼后开启清洁。',
  },
];
export const oreFloors = [0, 30, 90, 180];
export const alloyFloors = [0, 2, 5, 10];
export function schedule(s: Save, i = s.rota) {
  const shift = shifts[i];
  if (!shift) return;
  s.rota = i;
  if (!i) return;
  s.onBreak = [];
  const awaiting = s.owned.filter(r => !s.hiddenResidents.includes(r));
  const active = shift.order.filter((j) => available(s, j)).slice(0, awaiting.length);
  const fill: Job[] = [];
  s.jobs = {};
  for (const r of s.hiddenResidents)s.jobs[r] = '休息';
  // Give each active station its specialist before allocating the remaining residents.
  for (const j of active) {
    const k = awaiting.findIndex((r) => skill[r] === j);
    if (k === -1) fill.push(j);
    else s.jobs[awaiting.splice(k, 1)[0]] = j;
  }
  awaiting.forEach((r, k) => {
    s.jobs[r] = fill[k] || '休息';
  });
  s.worker = worker(s, '采矿') || 'cookie';
}
export function place(s: Save, r: Role) {
  if (s.rota) {
    schedule(s);
    return;
  }
  const preference = skill[r];
  const order: Job[] = [
    '采矿',
    ...(preference ? [preference] : []),
    '搬运',
    '医务',
    '冶炼',
    '制造',
    '回收',
    '侦察',
  ];
  assign(s, r, order.find((j) => available(s, j) && !worker(s, j)) || '休息');
}
export function migrate(s: Save) {
  if (!s.support || !s.owned.includes(s.support)) s.support = s.owned[0] || null;
  if (s.rota) schedule(s);
  else for (const r of s.owned) if (!s.jobs[r]) place(s, r);
}
export function canAssist(s: Save) {
  return s.autoTeam && s.owned.length > 7;
}
export type Assistant = { job: Job; index: number; points: number };
export function teams(s: Save) {
  const leads: (Role | undefined)[] = Array(jobs.length);
  const count = jobs.map(() => 0);
  const modifier = jobs.map(() => 0);
  const helpers: Partial<Record<Role, Assistant>> = {};
  let total = 0;
  for (const r of s.owned) {
    const j = s.jobs[r];
    if (j && j !== '休息') leads[jobs.indexOf(j)] = r;
  }
  if (canAssist(s)) {
    // Two assistants fit beside a fixed machine. The delivery team has no
    // fixed station and can take surplus workers after those slots fill up.
    for (let pass = 0; pass < 2; pass++) for (const r of s.owned) {
        if (s.jobs[r] !== '休息' || s.onBreak.includes(r) || s.hiddenResidents.includes(r)) continue;
        let i = jobs.indexOf(skill[r] || '休息');
        if (helpers[r]) continue;
        if (!pass) {
          if (i >= stations.length || !leads[i] || count[i] >= 2) continue;
        } else {
          i = 0;
          for (let j = 1; j < stations.length; j++) if (leads[j] && count[j] < 2 && (!i || count[j] < count[i])) i = j;
          if (!i && leads[2]) i = 2;
          if (!i) continue;
        }
        const trained = skill[r] === jobs[i];
        const points = ((trained ? 20 : 10) * (100 + potential(s, r))) / 100;
        count[i]++;
        total++;
        modifier[i] += points;
        helpers[r] = { job: jobs[i], index: i, points };
      }
  }
  return { leads, count, modifier, helpers, total };
}
export function duty(s: Save, r: Role, plan = teams(s)) {
  if (s.hiddenResidents.includes(r)) return '隐藏';
  const helper = plan.helpers[r];
  return helper ? `${helper.job}协作` : s.jobs[r] || '休息';
}
export function manualAssignment(s: Save, r: Role, post: Job | '协作' | '隐藏') {
  if (!s.owned.includes(r)) return;
  if (post === '隐藏') {
    s.rota = 0;
    assign(s, r, '休息');
    if (!s.hiddenResidents.includes(r))s.hiddenResidents.push(r);
    return;
  }
  if (post === '协作' && !canAssist(s)) return;
  if (post !== '协作' && (!jobs.includes(post) || !available(s, post))) return;
  s.rota = 0;
  assign(s, r, post === '协作' ? '休息' : post);
  if (post === '休息') s.onBreak.push(r);
}
export function rates(s: Save, plan = teams(s)) {
  const k = jobs.map((j, i) => {
    const r = plan.leads[i];
    return r ? ((skill[r] === j ? 1.6 : 1) * (100 + plan.modifier[i]) * (1 + potential(s, r) / 100)) / 100 : 0;
  });
  const carry = 1 + k[2] * 0.47 + s.belt * 0.38;
  return [
    0,
    k[1] * (1 + s.rig * 0.76) * 0.28 * carry,
    k[2],
    (k[3] * carry) / 17,
    k[4] / 32,
    k[5] / 40,
    k[6] / 50,
    k[7] / 46,
  ];
}
export function production(s: Save, dt: number, speeds?: number[]) {
  if (!s.owned.length) return;
  const prod = speeds || rates(s);
  const work = (i: number, needed: boolean, finish: () => void) => {
    if (prod[i] === 0 || !needed) return;
    s.progress[i] += dt * prod[i];
    if (s.progress[i] >= 1) {
      s.progress[i]--;
      finish();
    }
  };
  work(1, true, () => {
    s.bank++;
    s.produced++;
  });
  work(3, s.autoForge && s.bank >= s.oreFloor + 6 && s.alloy < 99, () => {
    s.bank -= 6;
    s.alloy++;
  });
  work(4, s.autoForge && s.alloy > s.alloyFloor && (s.blades < 3 || s.projects.includes(3)), () => {
    s.alloy--;
    if (s.blades < 3) s.blades++;
    else {
      s.traded++;
      s.bank += 20;
    }
  });
  work(5, s.kits < 5, () => {
    s.kits++;
  });
  work(6, s.scans < 3, () => {
    s.scans++;
  });
  work(7, s.alloy < 99, () => {
    s.alloy++;
  });
}
export function offline(s: Save, now: number) {
  const n = s.lastShift > 0 && s.belt >= 1 ? Math.min(600, Math.max(0, Math.floor((now - s.lastShift) / 1000))) : 0;
  s.lastShift = now;
  const speeds = rates(s);
  for (let i = 0; i < n * 10; i++) production(s, 0.1, speeds);
  return n;
}
export function cost(s: Save, k: string): [number, number] {
  switch (k) {
    case 'room':
      return s.room === 0 ? [55, 0] : [135, 3];
    case 'rig':
      return [35 + 40 * s.rig, Math.max(0, s.rig - 1)];
    case 'gear':
      return [50 + 40 * s.level, Math.max(0, s.level - 1)];
    case 'belt':
      return [75 + s.belt * 70, 2 + s.belt * 3];
    case 'radio':
      return [95, 4];
    case 'alloy':
      return [8, 0];
    case 'kit':
      return [6, 0];
    case 'blade':
      return [0, 1];
    default:
      return [0, 0];
  }
}
export function purchasable(s: Save, k: string) {
  const [ore, alloy] = cost(s, k);
  if (s.bank < ore || s.alloy < alloy) return false;
  switch (k) {
    case 'room':
      return s.room < 2;
    case 'rig':
      return s.rig < 6;
    case 'gear':
      return s.level < 8;
    case 'belt':
      return s.belt < 3 && s.room >= 1;
    case 'radio':
      return !s.radio && s.room === 2;
    case 'alloy':
      return s.room >= 1 && s.alloy < 99;
    case 'kit':
      return s.kits < 5;
    case 'blade':
      return s.blades < 3 && s.room >= 1;
    default:
      return false;
  }
}
export function buy(s: Save, k: string) {
  if (!purchasable(s, k)) return;
  const [ore, alloy] = cost(s, k);
  s.bank -= ore;
  s.alloy -= alloy;
  switch (k) {
    case 'room':
      s.room++;
      if (s.rota) schedule(s);
      break;
    case 'rig':
      s.rig++;
      break;
    case 'gear':
      s.level++;
      break;
    case 'belt':
      s.belt++;
      break;
    case 'radio':
      s.radio++;
      break;
    case 'alloy':
      s.alloy++;
      break;
    case 'kit':
      s.kits++;
      break;
    case 'blade':
      s.blades++;
      break;
    default:
      break;
  }
}
