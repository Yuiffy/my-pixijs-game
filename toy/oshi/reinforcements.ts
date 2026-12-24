import type { Game } from './game';
import type { Guest } from './crew';
import { Actor, live } from './entity';
import { angle, clear, delta, floor, point, range, visible } from './world';
import { arts } from './arts';

// Resolve targets before the shared animation, radio call and cooldown begin.
// Returning a reason leaves the call available, even if the player presses G
// while an opponent is invulnerable or on the far side of a wall.
type Prepare = (g: Game, targets: Actor[]) => string | (() => void);
export type Service = { name: string; cd: number; tip: string; line: string; prepare?: Prepare };
type Pulse = { kind: 'bloom' | 'stab' | 'hammer' | 'battery'; left: number; wait: number; target?: number };
export const aidState = () => ({ pulse: null as Pulse | null, counter: 0 });

export function vulnerable(a: Actor) {
  return !a.ally && live(a) && a.hp > 0 && !a.zipping && a.immune <= 0 && a.act !== 'parry' && a.act !== 'block';
}
const nearby = (g: Game, targets: Actor[], metres: number) => targets.filter((a) => range(g.player, a) <= metres);
const attacking = (a: Actor) => !a.landed && (a.act === 'light' || a.act === 'heavy');
const heal = (p: Actor, amount: number) => { p.hp = Math.min(p.max, p.hp + amount); };
const recover = (p: Actor, amount: number) => { p.stamina = Math.min(100, p.stamina + amount); };
function strike(g: Game, b: Actor, damage: number, posture: number) {
  g.help.facing = angle(g.help.pos, b);
  g.hit(g.player, b, true, { ...arts[0], damage, posture }, false, true);
}
function single(metres: number, run: (g: Game, b: Actor) => void): Prepare {
  return (g, targets) => {
    const b = nearby(g, targets, metres)[0];
    if (!b) return `${metres} 米内没有可命中的目标`;
    return () => run(g, b);
  };
}
function tide(g: Game, a: Actor) {
  if (a.boss) return;
  const p = g.player;
  const dir = angle(a, p);
  for (let i = 0; i < 14 && range(a, p) > 2.4; i++) {
    const q = point(a.x + Math.sin(dir) * 0.23, a.z - Math.cos(dir) * 0.23, a.y);
    q.y = floor(q.x, q.z, q.y);
    if (Math.abs(q.y - a.y) > 0.31 || !clear(q)) break;
    Object.assign(a, q);
  }
}
function hammer(g: Game, targets: Actor[]) {
  for (const b of targets) strike(g, b, 22, 36);
  g.fx(g.player, 'heavy', '', '#ffd2ac');
}

export const guestServices: Record<Guest, Service & { prepare: Prepare }> = {
  'sui-pony': {
    name: '飞步追击',
cd: 25,
tip: '追击十四米内的一名敌人，同时恢复 30 点体力。',
line: '跟上我！',
    prepare: single(14, (g, b) => { strike(g, b, 55, 28); recover(g.player, 30); }),
  },
  'sui-jirai': {
    name: '蔷薇爆裂',
cd: 32,
tip: '震击身边六米内的敌人，重创架势。',
line: '小心脚下！',
    prepare(g, targets) {
      const victims = nearby(g, targets, 6);
      if (!victims.length) return '六米内没有敌人';
      return () => victims.forEach(b => strike(g, b, 32, 58));
    },
  },
  'sui-blue': {
    name: '蓝翼庇护',
cd: 38,
tip: '立即恢复 35 点生命和 45 点体力。',
line: '到我身边来！',
    prepare(g) {
      const p = g.player;
      if (p.hp >= p.max && p.stamina >= 100) return '生命与体力已满';
      return () => { heal(p, 35); recover(p, 45); };
    },
  },
  'sui-cat': {
    name: '夜翼连击',
cd: 28,
tip: '对十二米内的一名敌人连续打击两次。',
line: '抓到你啦！',
    prepare: single(12, (g, b) => { strike(g, b, 34, 18); if (live(b) && b.hp > 0)strike(g, b, 34, 18); }),
  },
  rhea: {
    name: '折光接力',
    cd: 30,
    tip: '先打十五米内一人，闪光再跳向六米内的下一人，最多四人。',
    line: '接住这道光！',
    prepare(g, targets) {
      const first = nearby(g, targets, 15)[0];
      if (!first) return '十五米内没有可命中的目标';
      const chain = [first];
      while (chain.length < 4) {
        const a = chain[chain.length - 1];
        const next = targets.filter((b) => !chain.includes(b) && range(a, b) <= 6 && visible(a, b))
          .sort((b, c) => range(a, b) - range(a, c))[0];
        if (!next) break;
        chain.push(next);
      }
      return () => chain.forEach((b, i) => {
        strike(g, b, 47 - 7 * i, 24);
        g.fx(b, 'parry', `${i + 1} 连闪`, '#b59aff');
      });
    },
  },
  harei: {
    name: '花开四季',
    cd: 36,
    tip: '解减速，回 26 生命。四秒内每秒回 10 生命和 12 体力。',
    line: '再撑一下，花就开了。',
    prepare(g) {
      const p = g.player;
      if (p.hp >= p.max && p.stamina >= 100 && p.slow <= 0) return '状态良好，花留到受伤再用';
      return () => {
        heal(p, 26);
        p.slow = 0;
        g.help.pulse = { kind: 'bloom', left: 4, wait: 1 };
        g.say('已解除减速 · 持续恢复四秒');
      };
    },
  },
  sumi: {
    name: '一笔断势',
    cd: 30,
    tip: '拔刀斩击十一米内一名敌人，直接破势。近身按 E 追击。',
    line: '这一笔，留给你收尾。',
    prepare: single(11, (g, b) => strike(g, b, 36, 105)),
  },
  seki: {
    name: '回潮',
    cd: 33,
    tip: '卷近并击伤九米内的敌人，魔王只会受伤。',
    line: '潮水退了，轮到你了！',
    prepare(g, targets) {
      const group = nearby(g, targets, 9);
      if (!group.length) return '九米内没有可卷入的敌人';
      return () => {
        for (const b of group) {
          tide(g, b);
          strike(g, b, 32, 38);
        }
      };
    },
  },
  hazel: {
    name: '余烬补刀',
    cd: 25,
    tip: '瞄准十二米内生命比例最低的一人，伤势越重，伤害越高。',
    line: '看见破绽了！',
    prepare(g, targets) {
      const b = nearby(g, targets, 12).sort((a, c) => a.hp / a.max - c.hp / c.max)[0];
      if (!b) return '十二米内没有可命中的目标';
      return () => strike(g, b, 43 + 69 * (1 - b.hp / b.max), 39);
    },
  },
  manqu: {
    name: '满区清扫',
    cd: 28,
    tip: '横扫九米内所有敌人，对小恶魔造成双倍伤害。',
    line: '杂兵交给我，你去捡矿！',
    prepare(g, targets) {
      const group = nearby(g, targets, 9);
      if (!group.length) return '九米内没有可清扫的敌人';
      return () => group.forEach((b) => strike(g, b, b.role === 'imp' && !b.boss ? 64 : 32, 30));
    },
  },
  azi: {
    name: '回响重锤',
    cd: 32,
    tip: '为战技充能 65 点，重锤同时震击七米内的敌人。',
    line: '听好节拍，再来一锤！',
    prepare(g, targets) {
      const group = nearby(g, targets, 7);
      if (!group.length && g.player.charge >= 100) return '战技已满，靠近敌人再敲锤';
      return () => {
        g.empower(65);
        for (const a of group) strike(g, a, 26, 42);
      };
    },
  },
  kloa: {
    name: '狩影双刺',
    cd: 26,
    tip: '突袭十六米内一人。保持视野，片刻后再补一刀。',
    line: '别眨眼，还有第二刀。',
    prepare: single(16, (g, b) => {
      strike(g, b, 38, 31);
      if (live(b)) g.help.pulse = { kind: 'stab', left: 1, wait: 0.36, target: b.id };
    }),
  },
  viridis: {
    name: '松针雨',
    cd: 28,
    tip: '朝前方十三米扇面洒出松针，命中后减速四秒。',
    line: '跑慢点，别踩到松针。',
    prepare(g, targets) {
      const group = nearby(g, targets, 13).filter((b) => Math.abs(delta(g.yaw, angle(g.player, b))) <= 1.16);
      if (!group.length) return '面向十三米内的敌人再试';
      return () => {
        for (const b of group) {
          strike(g, b, 38, 23);
          b.slow = Math.max(b.slow, 4);
        }
      };
    },
  },
  xingsha: {
    name: '借来十秒',
    cd: 38,
    tip: '十米内敌人停攻两秒，魔王一秒。倒地延时十秒，上限 34 秒。',
    line: '时间借你，快把人带走。',
    prepare(g, targets) {
      const group = nearby(g, targets, 10);
      const down = nearby(g, g.actors, 10).filter((b) => b.act === 'down' && b.down < 34 && visible(g.player, b));
      if (!group.length && !down.length) return '十米内没有敌人或可延时的倒地干员';
      return () => {
        for (const b of group) {
          if (attacking(b)) g.act(b, 'hurt', 0.24);
          b.cooldown = Math.max(b.cooldown, b.boss ? 1 : 2);
          b.slow = Math.max(b.slow, b.boss ? 1 : 2);
          g.fx(b, 'guard', '停攻', '#90c9fc');
        }
        for (const b of down) {
          b.down = Math.min(34, b.down + 10);
          g.fx(b, 'ready', `可俘获 ${Math.ceil(b.down)}s`, '#90c9fc');
        }
      };
    },
  },
  chu2u: {
    name: '飞羽截击',
    cd: 29,
    tip: '袭击十七米内最多三人。优先截击正在出招的敌人，追加伤害。',
    line: '出手这么慢，我先到啦！',
    prepare(g, targets) {
      const group = nearby(g, targets, 17).sort((a, b) => +attacking(b) - +attacking(a)).slice(0, 3);
      if (!group.length) return '十七米内没有可命中的目标';
      return () => group.forEach((b) => strike(g, b, attacking(b) ? 55 : 34, 22));
    },
  },
  yua: {
    name: '开路斧',
    cd: 34,
    tip: '摆脱硬直和减速，清空自身架势，短暂无敌并劈开前方六米的敌阵。',
    line: '跟在我身后，走！',
    prepare(g, targets) {
      const p = g.player;
      const group = nearby(g, targets, 6).filter((b) => Math.abs(delta(g.yaw, angle(p, b))) <= 1.18);
      if (!group.length && p.act !== 'hurt' && p.slow <= 0 && p.posture <= 0) return '受击或面向近敌时呼叫';
      return () => {
        if (p.act === 'hurt') g.act(p, 'idle', 0);
        p.stun = 0;
        p.slow = 0;
        p.posture = 0;
        p.immune = Math.max(p.immune, 1.2);
        for (const b of group) strike(g, b, 48, 65);
      };
    },
  },
  mitsuri: {
    name: '三锤镇场',
    cd: 35,
    tip: '以你为中心连震三次，追着敌人跑，五米内连中三锤即可破势。',
    line: '一、二、三，稳住！',
    prepare(g, targets) {
      const group = nearby(g, targets, 5);
      if (!group.length) return '五米内没有可震击的敌人';
      return () => {
        hammer(g, group);
        g.help.pulse = { kind: 'hammer', left: 2, wait: 0.38 };
      };
    },
  },
  liko: {
    name: '借光',
    cd: 31,
    tip: '照射十三米内最多三名敌人，每命中一人恢复 15 生命。',
    line: '灯亮了，伤口交给我。',
    prepare(g, targets) {
      const group = nearby(g, targets, 13).slice(0, 3);
      if (!group.length) return '十三米内没有可照射的敌人';
      return () => {
        for (const b of group) strike(g, b, 35, 21);
        heal(g.player, group.length * 15);
        g.fx(g.player, 'pick', `借光 ×${group.length}`, '#88e0da');
      };
    },
  },
  izayoi: {
    name: '萤火引路',
    cd: 28,
    tip: '全图追踪一人十六秒，优先找倒地干员，其次找押送者。',
    line: '这里有动静，跟紧萤火。',
    prepare(g) {
      const rank = (b: Actor) => (b.act === 'down' ? 0 : b.cargo >= 0 ? 1 : b.role === 'imp' ? 3 : 2);
      const a = g.actors.filter((b) => b !== g.player && !b.ally && b.act !== 'out')
        .sort((b, c) => rank(b) - rank(c) || range(g.player, b) - range(g.player, c))[0];
      if (!a) return '街上已经没有追踪目标';
      return () => {
        g.help.track = a.id;
        g.help.tracking = 16;
        g.focus = { ...point(a.x, a.z, a.y), ...{ track: true } };
        g.say(`萤火追踪 · ${g.name(a)}${a.act === 'down' ? ' 已倒地' : a.cargo >= 0 ? ' 正在押送' : ''}`);
      };
    },
  },
  sumire: {
    name: '花影返刃',
    cd: 36,
    tip: '斩击八米内一人，随后六秒替你反击一次五米内的袭击并破势。',
    line: '下一刀，我替你接。',
    prepare: single(8, (g, b) => {
      strike(g, b, 28, 24);
      g.help.counter = 6;
      g.say('花影返刃 · 六秒内自动反击一次');
    }),
  },
  joi: {
    name: '机动电池',
    cd: 24,
    tip: '回 45 体力，五秒内每秒再回 10。骑车时额外充电 45%。',
    line: '电接上了，继续冲！',
    prepare(g) {
      const p = g.player;
      const bike = g.mob.rides[g.mob.index];
      if (p.stamina >= 100 && (!bike || bike.power >= 100)) return '体力和电量暂时无需补充';
      return () => {
        recover(p, 45);
        if (bike) bike.power = Math.min(100, bike.power + 45);
        g.help.pulse = { kind: 'battery', left: 5, wait: 1 };
        g.say(bike ? `电量 ${Math.ceil(bike.power)}% · 体力持续恢复` : '体力持续恢复五秒');
      };
    },
  },
  nightin: {
    name: '街角截货',
    cd: 32,
    tip: '袭击十三米内背矿最多的敌人，减速两秒并转走至多 25 矿。',
    line: '这包矿，我替你拿回来！',
    prepare(g, targets) {
      const a = nearby(g, targets, 13).sort((b, c) => c.bag - b.bag)[0];
      if (!a) return '十三米内没有可截击的目标';
      return () => {
        strike(g, a, 46, 31);
        if (!live(a)) return;
        a.slow = Math.max(a.slow, 2);
        const amount = Math.min(25, a.bag);
        g.player.bag += amount;
        a.bag -= amount;
        if (amount) g.fx(g.player, 'pick', `截货 +${amount}`, '#eef28b');
      };
    },
  },
  michiya: {
    name: '夜袭',
    cd: 28,
    tip: '突袭十八米内一人，优先锁定目标。对还没盯上你的敌人伤害翻倍。',
    line: '嘘，别让她回头。',
    prepare: single(18, (g, b) => strike(g, b, b.target === 0 ? 51 : 102, 41)),
  },
  nailv: {
    name: '现摇续杯',
    cd: 33,
    tip: '解除减速，同时恢复 36 生命、44 体力和 30 战技能量。',
    line: '少冰，三分糖，拿稳咯。',
    prepare(g) {
      const p = g.player;
      if (p.hp >= p.max && p.stamina >= 100 && p.charge >= 100 && p.slow <= 0) return '状态已满，先留着这杯';
      return () => {
        heal(p, 36);
        recover(p, 44);
        g.empower(30);
        p.slow = 0;
        g.say('生命 +36 · 体力 +44 · 战技 +30');
      };
    },
  },
};

export function aidTick(g: Game, dt: number) {
  const h = g.help;
  const p = g.player;
  if (h.counter > 0) {
    h.counter = Math.max(0, h.counter - dt);
    const b = g.actors.find((a) => a.target === 0 && attacking(a) && vulnerable(a) && range(p, a) <= 5 && visible(p, a));
    if (b) {
      h.counter = 0;
      p.immune = Math.max(p.immune, 0.4);
      g.fx(p, 'parry', '花影返刃', '#cea8fb');
      strike(g, b, 59, 110);
    }
  }
  const { pulse } = h;
  if (!pulse) return;
  pulse.wait -= dt;
  while (pulse.wait <= 1e-6 && pulse.left > 0) {
    pulse.left--;
    pulse.wait += pulse.kind === 'hammer' ? 0.38 : 1;
    if (pulse.kind === 'bloom') {
      heal(p, 10);
      recover(p, 12);
      g.fx(p, 'pick', '', '#b4deff');
    } else if (pulse.kind === 'battery') recover(p, 10);
    else if (pulse.kind === 'hammer') {
      hammer(g, g.actors.filter((b) => b !== p && vulnerable(b) && range(p, b) <= 5 && visible(p, b)));
    } else {
      const b = g.actors[pulse.target!];
      if (b && vulnerable(b) && range(p, b) <= 18 && visible(p, b)) strike(g, b, 54, 33);
    }
  }
  if (!pulse.left) h.pulse = null;
}
