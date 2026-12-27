import { stock } from './finds';
import { musicState, musicTick, musicGoal, resetRun } from './octave';
import { capBelow, deskWind, inTea } from './desktop';
import type { Game } from './game';
import { resetLeap, leapKeys } from './jump';
import { actor, live, clock } from './entity';
import {
  keys,
  bars,
  start,
  little,
  bedside,
  rug,
  codes,
  checkpoint,
  microphone,
  origin,
  approach,
  cross,
} from './mini-plan';
import { range, angle, move, delta, Point, visible, random } from './world';
import { points } from './stamps';

export const dreamState = (trial: boolean) => ({
  trial,
  music: musicState(),
  plug: false,
  lit: 0,
  checkpoint: 0,
  switches: [false, false, false],
  pressed: -1,
  rehearsal: false,
  gust: 0,
  sticky: 0,
  respawns: 0,
  rest: 0,
  guide: 0,
  under: true,
});
export type Dream = ReturnType<typeof dreamState>;
export function dreamStart(g: Game, rehearsal = false, race = false) {
  const trial = rehearsal || !g.save.owned.includes('sui');
  const s = g.save;
  g.reset();
  g.dream = dreamState(trial);
  g.seed = Math.floor(Math.random() * 4294967296);
  g.rng = random(g.seed);
  g.mode = 'raid';
  g.raidName = '岁己的房间';
  g.doors = [];
  const p = actor('cookie', start, 0);
  g.player = p;
  const vac = actor('imp', rug, 1);
  p.max = 165 + (trial ? 0 : s.level * 7);
  p.hp = p.max;
  p.med = 4;
  p.ration = s.ration;
  p.weapon = trial ? 0 : s.gear;
  g.spare = p.weapon === 1 ? 0 : 1;
  vac.machine = true;
  vac.max = 370;
  vac.hp = vac.max;
  vac.weapon = 4;
  vac.yaw = Math.PI;
  g.actors = [p, vac];
  const children = [
    [-12, 12, 0, 0],
    [15, 2, 0, 3],
    [-32, -1, 0, 4],
    [-45, 8, 0, 1],
    [-39, 6, 9, 4],
    [-32, -6, 9, 3],
    [-49, -6, 9, 2],
    [1, -38, 18, 1],
    [15, -25, 18, 3],
    [25, -39, 18, 2],
    [39, -39, 18, 4],
  ];
  for (const [x, z, y, k] of children) {
    const b = actor('imp', little(x, z, y), g.actors.length);
    b.breed = k;
    b.weapon = 1;
    g.actors.push(b);
  }
  g.loot = [
    [8, 31, 0],
    [-15, 19, 0],
    [-43, -7, 0],
    [18, -27, 0],
    [-49, 8, 9],
    [-29, 10, 9],
    [-8, -5, 13.5],
    [2, -24, 18],
    [27, -43, 18],
    [39, -23, 18],
  ].map(([x, z, y], i) => ({
    ...little(x, z, y),
    kind: i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 3,
    value: 20,
    taken: false,
    gun: 2 + Math.floor(g.rng() * 4),
  }));
  stock(g.loot, g.seed);
  if (rehearsal) {
    g.dream.rehearsal = true;
    g.dream.plug = true;
    g.dream.checkpoint = 3;
    g.boss = true;
    g.actors.slice(1).forEach((a) => {
      a.act = 'out';
      a.hp = 0;
    });
    g.loot = [];
    if (race) {
      resetRun(g);
      return;
    }
    Object.assign(p, checkpoint[3]);
    g.yaw = angle(p, codes[0]);
    g.pitch = 0.31;
    p.yaw = g.yaw;
    g.say(`键盘练习 · ${leapKeys(g)} · 踩亮 S、U、I 后去开播`, 5);
    return;
  }
  g.pitch = -0.09;
  g.yaw = angle(p, rug);
  p.yaw = g.yaw;
  g.say(`${leapKeys(g)} · 击败扫地机器人，取回电池`, 5);
}
export function waking(g: Game, won: boolean) {
  const d = g.dream!;
  g.earned = 0;
  if (d.trial || !won) return;
  const s = g.save;
  const complete = d.music.splits.length === 8;
  if (complete) s.octaves++;
  g.earned = 88 + g.player.bag + (complete ? 40 : 0);
  g.bonus = complete ? 6 : 4;
  s.bank += g.earned;
  s.alloy += g.bonus;
  g.collectWeapons();
  s.dreams++;
  const seconds = Math.ceil(g.time);
  s.dreamBest = s.dreamBest ? Math.min(s.dreamBest, seconds) : seconds;
  g.persist();
}
export function returnToBed(g: Game, knocked = false) {
  const p = g.player;
  const d = g.dream!;
  if (d.music.race) {
    resetRun(g);
    return;
  }
  if (!knocked && d.rest > 0) {
    g.say(`回程冷却 ${Math.ceil(d.rest)} s`);
    return;
  }
  const q = checkpoint[d.checkpoint];
  Object.assign(p, q);
  resetLeap(p);
  d.pressed = -1;
  p.immune = 2;
  p.stamina = 100;
  p.posture = 0;
  p.slow = 0;
  p.hold = 0;
  g.act(p, 'idle', 0);
  g.lock = -1;
  g.pitch = 0.16;
  g.bursts = [];
  g.buffer = '';
  g.keys.clear();
  d.rest = 4;
  if (knocked) {
    p.hp = p.max;
    p.med = Math.max(2, p.med);
    g.time += 12;
    d.respawns++;
    g.say('掉了些饼干屑 · 回到存梦点，时间 +12 秒', 3);
  } else g.say('回到存梦点', 1.4);
  g.yaw = angle(p, dreamGoal(g));
  p.yaw = g.yaw;
}
export function dreamGoal(g: Game) {
  const d = g.dream!;
  if (d.music.race) return bars[Math.min(7, d.music.splits.length)];
  const next = musicGoal(g);
  if (next) return next;
  if (!g.boss) return g.actors[1];
  if (!d.plug) return approach[Math.min(3, d.guide)];
  if (d.checkpoint < 3) return cross[Math.min(2, d.guide)];
  return codes.find((k, i) => !keyOn(d, i)) || microphone;
}
export const keyOn = (d: Dream, i: number) => d.switches[i];
export const remainingKeys = (d: Dream) => keys.filter((k, i) => !keyOn(d, i)).join('、');
export function objectiveText(g: Game) {
  const d = g.dream!;
  if (d.music.race || musicGoal(g)) return `八音盒 · ${d.music.splits.length} / 8`;
  if (!g.boss) return '夺回电池 · 扫地机器人';
  if (!d.plug) return d.guide < 2 ? '从书脊爬上床铺' : '找到枕边 U 盘';
  if (d.checkpoint < 3) return '沿耳机线爬上桌面';
  return d.lit < 3 ? `踩亮 ${remainingKeys(d)} · 顺序不限` : '在麦克风旁开播';
}
export function dreamPrompt(g: Game) {
  const d = g.dream!;
  const p = g.player;
  if (d.music.race) return '';
  if (range(p, bedside) < 2.91 && !d.plug) return !g.boss ? '先在地毯上夺回电池' : '拿起开播 U 盘';
  if (range(p, microphone) < 2.84) {
    if (!g.boss) return '先击败扫地机器人，取回电池';
    if (!d.plug) return '先去枕边拿开播 U 盘';
    return d.lit < 3 ? `还要踩亮 ${remainingKeys(d)}` : '连接麦克风 · 开播';
  }
  return '';
}
export function dreamPickup(g: Game) {
  const d = g.dream!;
  if (!dreamPrompt(g)) return false;
  if (!g.boss) return true;
  if (!d.plug && range(g.player, bedside) < 2.91) {
    d.plug = true;
    d.guide = 0;
    g.fx(g.player, 'pick', 'U 盘 +1');
    g.say('走耳机线登桌 · 也可从枕头后面跳八音盒', 3);
    points(g, 38);
  } else if (d.plug && d.lit === 3 && range(g.player, microphone) < 2.84) g.finish(true, '开播成功');
  return true;
}
function savePoint(g: Game, index: number) {
  const d = g.dream!;
  if (index <= d.checkpoint) return;
  d.checkpoint = index;
  g.fx(g.player, 'ready', '存梦点', '#9acfff');
  if (d.music.finish < 0 || g.time - d.music.finish > 3) g.say('存梦点已更新 · 跌落按 T 返回', 2.3);
}
// The footprint is a square, like the rendered keycap. A grounded frame
// registers immediately, including a sprint, a roll or the instant of landing.
export function touchKey(g: Game) {
  const p = g.player;
  const d = g.dream!;
  d.pressed = -1;
  if (p.jumping || p.vy > 0.01) return;
  const i = capBelow(p);
  if (i < 0) return;
  d.pressed = i;
  if (keyOn(d, i)) return;
  d.switches[i] = true;
  d.lit++;
  g.fx(codes[i], 'keycap', `${keys[i]} ✓`, '#8affde');
  if (!d.rehearsal) points(g, 24);
  const detail = !g.boss
    ? '还差扫地机器人的电池'
    : !d.plug
      ? '还差枕边的 U 盘'
      : d.lit === 3
        ? '去麦克风前按 E'
        : `还差 ${remainingKeys(d)}`;
  g.say(`${d.lit === 3 ? '三键已亮' : `${keys[i]} 已点亮`} · ${detail}`, 2.65);
}
export function dreaming(g: Game, dt: number) {
  const p = g.player;
  const d = g.dream!;
  musicTick(g, dt);
  if (d.music.race) return;
  const a = g.actors[1];
  const x = p.x - origin;
  d.rest -= dt;
  d.sticky -= dt;
  if (
    live(a) &&
    a.phase === 2 &&
    a.act === 'heavy' &&
    !a.landed &&
    range(a, p) < 12 &&
    p.act !== 'block' &&
    p.act !== 'roll'
  ) {
    const yaw = angle(p, a);
    move(p, Math.sin(yaw) * dt * 2.7, -Math.cos(yaw) * dt * 2.7);
  }
  if (g.boss && !d.plug && !p.jumping) {
    if (p.y >= 8.9 && x < -22) {
      savePoint(g, 1);
      d.guide = 3;
    } else if (p.y >= 4.44 && x < -22) d.guide = 2;
    else if (d.guide < 2 && range(p, approach[0]) < 2.6) d.guide = 1;
  }
  if (d.plug && !p.jumping && !musicGoal(g)) {
    if (p.y >= 17.92 && p.z <= -21) {
      savePoint(g, 3);
      d.guide = 2;
    } else if (p.y >= 13.45 && x >= -12.01) {
      savePoint(g, 2);
      d.guide = 2;
    } else if (d.guide === 0 && range(p, cross[0]) < 2.7) d.guide = 1;
  }
  d.gust = deskWind(p, dt, g.time, d.rehearsal);
  if (inTea(p)) {
    p.slow = 0.58;
    if (d.sticky <= 0) {
      d.sticky = 1.65;
      g.fx(p, 'guard', '奶茶 · 减速', '#ffc699');
    }
  }
  touchKey(g);
  if (p.y + 5 < checkpoint[d.checkpoint].y && d.rest <= 0 && d.under) {
    d.under = false;
    g.say('摔下来了 · 按 T 回到存梦点', 4);
  } else if (p.y >= checkpoint[d.checkpoint].y) d.under = true;
}
export function dreamMap(g: Game, mini = false) {
  const p = g.player;
  const d = g.dream!;
  const target = dreamGoal(g);
  const pin = (q: Point) => `translate(${q.x - origin} ${q.z})`;
  const pinText = (x: number, z: number, text: string) => `<text text-anchor="middle" x="${x}" y="${z}" fill="#f7f5e8" font-size="3.1" font-weight="bold">${text}</text>`;
  const vb = mini ? [p.x - origin - 23, p.z - 23, 46, 46].join(' ') : '-59 -56 118 112';
  const svg = `<svg id="dreamAtlas" viewBox="${
    vb
  }"><rect x="-56" y="-52" width="112" height="104" rx="3" fill="#172b39"/><rect x="-52" y="-20" width="28" height="34" rx="2" fill="#625378"/><rect x="-15" y="-49" width="68" height="28" rx="2" fill="#315766"/><rect x="1.3" y="-36" width="26" height="8.3" fill="#102c38"/><path d="M-13 30H-27V14M-24 -5H-8V-21" fill="none" stroke="#f49f66" stroke-width="3.7"/><circle cx="-1" cy="11" r="18" fill="#364156"/>${
    mini
      ? ''
      : pinText(-38, -15, '枕边高地') +
        pinText(14, -41, '键盘阵列') +
        pinText(44, -38, '开播') +
        pinText(-1, 14, '地毯原野') +
        pinText(-18, 37, '书脊') +
        pinText(-15, 1, '耳机桥')
  }${bars.map((q, i) => `<rect transform="${pin(q)}" x="${-q.width / 2}" y="${-q.depth / 2}" width="${q.width}" height="${q.depth}" rx=".43" fill="${d.music.notes[i] ? '#7ce7be' : '#d6a0ec'}" stroke="#162b40" stroke-width=".24"/>`).join('')}${mini ? '' : pinText(-27, -28.5, '八音盒')}${g.loot
    .filter((l) => !l.taken && (!l.returned || l.find))
    .map((l) => `<circle transform="${pin(l)}" r=".73" fill="#fbcb6c"/>`)
    .join('')}${g.actors
    .filter((a) => a.id && live(a) && (a.boss || !mini || visible(p, a)))
    .map((a) => `<circle transform="${pin(a)}" r="${a.boss ? 2.5 : 0.96}" fill="#ff6d58"/>`)
    .join('')}<circle transform="${pin(
    target,
  )}" r="2.4" fill="#ffc23370" stroke="#ffdd8c" stroke-width=".62"/><path transform="${pin(p)} rotate(${
    (g.yaw * 180) / Math.PI
  })" d="M0 -2.7L2 2L0 1L-2 2Z" fill="#fff"/></svg>`;
  if (mini) return svg;
  if (d.music.race) return `<div class="dreammap">${svg}<aside><small>岁己的房间</small><h3>${objectiveText(g)}</h3><p>朝前跳上第一块琴键，落地再跳，依次奏响八个音符。移动开始计时，按 T 重跑。</p><p>${leapKeys(g)}<br>金色音符会重走你的个人最佳路线。可在暂停菜单关闭落点提示和音符。</p><button id="resume">继续\u3000M</button></aside></div>`;
  return `<div class="dreammap">${svg}<aside><small>梦境\u3000/\u3000${clock(g.time)}</small><h3>${objectiveText(
    g,
  )}</h3><p>夺回扫地机器人的电池，从书脊登床，取 U 盘，沿耳机线登上桌面。也可绕到枕头后，连跳八音盒到桌面，完成全曲后在正式梦境开播可多得 40 矿石和 2 合金。</p><p>脚踩 S、U、I 键就亮，顺序不限。带上电池和 U 盘，在麦克风前按 E。风起时按住 F 稳住，掉下去按 T 返回上一个存梦点。</p><p>${leapKeys(g)}<br>已激活 ${
    d.checkpoint
  } / 3 存梦点</p><button id="resume">继续\u3000M</button></aside></div>`;
}
export function compass(g: Game) {
  const p = g.player;
  const o = dreamGoal(g);
  const turn = (delta(g.yaw, angle(p, o)) * 180) / Math.PI;
  return `<em><b style="display:inline-block;transform:rotate(${turn}deg)">↑</b>\u3000${objectiveText(
    g,
  )}\u3000${Math.round(range(p, o))} m</em>`;
}
