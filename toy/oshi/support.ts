import { potential } from './industry';
import type { Game } from './game';
import { names, Actor, Role, live } from './entity';
import { range, angle, visible, delta, clear, point, floor, move } from './world';
import { noise, signal } from './intent';
import { arts } from './arts';
import { profile } from './crew';
import { aidState, aidTick, guestServices, Service, vulnerable } from './reinforcements';

export const services: Partial<Record<Role, Service>> = {
  ...guestServices,
  sui: {
    name: '开播啦',
    cd: 35,
    tip: '震晕周围八米的敌人，打空架势。声音会惊动附近的巡逻队。',
    line: '喂喂，听得到吗？',
  },
  shiori: { name: '叠影斩', cd: 27, tip: '锁定或瞄准一名敌人，十六米内追加一次强力斩击。', line: '这一刀我接上！' },
  otter: {
    name: '打包带走',
    cd: 26,
    tip: '收集附近十五米内看得见的矿石和药品，另送十矿。',
    line: '看我的，一箱都别漏。',
  },
  nana: { name: '拍岸', cd: 33, tip: '前方十米内释放扇形重击，推开敌人。', line: '往后站，浪来了！' },
  mofu: { name: '坚守', cd: 39, tip: '立刻补满体力，四秒内免疫伤害。', line: '这边交给我。' },
  nagisa: {
    name: '追踪信号',
    cd: 36,
    tip: '侦察全图二十秒，优先标记离你最近的未招募干员。',
    line: '找到目标，跟着我走。',
  },
  mizuki: { name: '应急输液', cd: 43, tip: '立刻恢复七十生命，补充一份药品。', line: '留着下一瓶，先喝这个。' },
};
export const supportState = () => ({
  ...aidState(),
  rank: 0,
  fraction: 0,
  walk: 0,
  pace: 0,
  swing: 0,
  victim: -1,
  wait: 0,
  left: 0,
  cool: 0,
  cast: null as Role | null,
  pos: point(0, 0),
  facing: 0,
  protect: 0,
  track: -1,
  tracking: 0,
});
export function availableRole(g: Game) {
  const r = g.save.support;
  return r && services[r] && g.save.owned.includes(r) ? r : g.save.owned.find((id) => services[id]) || null;
}
export function support(g: Game) {
  const p = g.player;
  const r = availableRole(g);
  const { help } = g;
  if (!r) {
    g.say('成功带回第一位住客就能呼叫支援');
    return;
  }
  const spec = services[r]!;
  if (help.cool > 0) {
    g.say(`${spec.name} · ${Math.ceil(help.cool)} 秒后可用`, 1.2);
    return;
  }
  const enemies = g.actors.filter((b) => b !== p && !b.ally && live(b) && b.hp > 0);
  const d = (b: Actor) => range(p, b);
  const score = (b: Actor) => d(b) + Math.abs(delta(g.yaw, angle(p, b))) * 4 - (g.lock === b.id ? 72 : 0);
  const targets = enemies
    .filter((b) => vulnerable(b) && d(b) <= 18 && visible(b, p))
    .sort((a, b) => score(a) - score(b));
  const close = targets.filter((b) => d(b) <= 16);
  const wave = (b: Actor) => d(b) <= 10 && Math.abs(delta(g.yaw, angle(p, b))) <= 1.36;
  const action = spec.prepare?.(g, targets);
  let reason = typeof action === 'string' ? action : '';
  if (r === 'shiori' && !close.length) reason = '十六米内没有目标';
  if (r === 'sui' && !close.some((b) => d(b) <= 8)) reason = '八米内没有可震晕的敌人';
  if (r === 'nana' && !close.some(wave)) reason = '面向十米内的敌人再试';
  if (r === 'nagisa' && !enemies.length) reason = '街上已经没有追踪目标';
  if (r === 'mofu' && !enemies.length && p.stamina >= 100) reason = '周围安全，体力已满';
  if (reason) {
    g.say(`${spec.name} · ${reason}`, 1.7);
    return;
  }
  help.cool = spec.cd * (g.save.projects.includes(5) ? 0.75 : 1);
  Object.assign(help, {
    left: 7.84,
    rank: potential(g.save, r),
    fraction: 0.5,
    walk: 0,
    pace: 0,
    swing: 0,
    victim: -1,
    wait: 0,
  });
  help.cast = r;
  help.facing = g.yaw;
  help.pos = point(p.x, p.z, p.y);
  for (const side of [1, -1]) {
    const q = point(p.x + Math.cos(g.yaw) * 1.34 * side, p.z + Math.sin(g.yaw) * 1.34 * side, p.y);
    if (clear(q) && visible(p, q) && Math.abs(floor(q.x, q.z, q.y) - p.y) < 0.4) {
      help.pos = q;
      break;
    }
  }
  g.fx(help.pos, 'parry', spec.name, profile(r)?.hue || '#8affea');
  signal(g, `${names[r]}\u3000${spec.line}`);
  if (typeof action === 'function') action();
  else if (r === 'otter') {
    for (const l of g.loot) if (!l.taken && l.kind !== 2 && range(p, l) < 15 && visible(p, l)) g.take(p, l);
    p.bag += 10;
    g.say('打包完成 · 额外 +10 矿石');
  } else if (r === 'mizuki') {
    p.hp = Math.min(p.max, p.hp + 70);
    p.med++;
    g.say('恢复生命 · 急救包 +1');
  } else if (r === 'mofu') {
    p.stamina = 100;
    help.protect = 4;
  } else if (r === 'nagisa') {
    g.scan = Math.max(g.scan, g.time + 20);
    const rank = (a: Actor) => d(a) + (g.save.owned.includes(a.role) ? 650 : 0);
    const a = enemies.filter((rival) => rival.role !== 'imp').sort((x, y) => rank(x) - rank(y))[0];
    if (a) {
      help.track = a.id;
      help.tracking = 20;
      g.focus = { ...point(a.x, a.z, a.y), ...{ track: true } };
      g.say(`追踪 ${g.name(a)} · 20 秒`);
    }
  } else if (r === 'sui') {
    noise(g, p, 48, 0);
    for (const b of close) {
      if (d(b) > 8) continue;
      b.posture = 0;
      b.stun = b.boss ? 1.4 : 2.8;
      g.act(b, 'hurt', b.stun);
      b.alert = 3;
      b.target = 0;
      b.lastSeen = point(p.x, p.z, p.y);
      g.fx(b, 'break', '破势');
    }
  } else {
    for (const b of close) {
      if (r === 'nana' && !wave(b)) continue;
      help.facing = angle(p, b);
      g.hit(
        p,
        b,
        true,
        { ...arts[0], damage: r === 'nana' ? 51 : 92, posture: r === 'nana' ? 90 : 55 },
        false,
        true,
      );
      if (r === 'shiori') break;
      if (!b.boss) for (let i = 0; i < 12; i++) move(b, Math.sin(help.facing) * 0.24, -Math.cos(help.facing) * 0.24);
    }
  }
}
export function supportTick(g: Game, dt: number) {
  const h = g.help;
  h.left = Math.max(0, h.left - dt);
  h.cool = Math.max(0, h.cool - dt);
  h.protect = Math.max(0, h.protect - dt);
  aidTick(g, dt);
  if (h.cast && !g.called.includes(h.cast) && h.left > 0 && h.left <= 6) accompany(g, dt);
  if (h.track < 0) return;
  h.tracking -= dt;
  const a = g.actors[h.track];
  if (!a || h.tracking <= 0 || a.act === 'out' || !g.focus || !('track' in g.focus)) {
    if (g.focus && 'track' in g.focus) g.focus = null;
    h.track = -1;
  } else Object.assign(g.focus, point(a.x, a.z, a.y));
}

// A short-lived ally uses the existing support puppet, never a capturable street spawn.
function accompany(g: Game, dt: number) {
  const h = g.help;
  const p = g.player;
  const q = h.pos;
  h.pace = 0;
  h.wait = Math.max(0, h.wait - dt);
  if (h.swing > 0) {
    const old = h.swing;
    h.swing = Math.max(0, old - dt);
    const b = g.actors[h.victim];
    if (old > 0.3 && h.swing <= 0.3 && b && vulnerable(b) && range(q, b) < 2.55 && visible(q, b) && visible(p, b)) {
      g.hit(p, b, false, { ...arts[0], damage: 14, posture: 10 }, false, true);
      g.fx(q, 'light', '', '#8affea');
    }
    return;
  }
  const target = g.actors
    .filter((b) => b !== p && vulnerable(b) && range(p, b) < 9 && visible(p, b) && visible(q, b))
    .sort((a, b) => range(q, a) - range(q, b) + (b.id === g.lock ? 12 : 0) - (a.id === g.lock ? 12 : 0))[0];
  const goal = target || p;
  const distance = range(q, goal);
  h.facing = angle(q, goal);
  if (target && distance < 1.94) {
    if (!h.wait && h.left > 0.35) {
      h.victim = target.id;
      h.swing = 0.56;
      h.wait = 1.29;
    }
    return;
  }
  if (!target && distance < 2) {
    h.facing = p.yaw;
    return;
  }
  const step = Math.min(dt * 5.6, distance);
  const next = { ...q };
  move(next, Math.sin(h.facing) * step, -Math.cos(h.facing) * step);
  const ground = floor(next.x, next.z, next.y);
  if (Math.abs(ground - q.y) > 0.31) return;
  next.y = ground;
  const travel = range(q, next);
  Object.assign(q, next);
  h.walk += travel * 2.45;
  h.pace = travel / Math.max(0.001, dt);
}
