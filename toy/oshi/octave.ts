import type { Game } from './game';
import type { Point } from './world';
import { range, footRadius } from './world';
import { bars, musicStart, origin } from './mini-plan';
import { resetLeap } from './jump';

export const syllables = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
export const pitches = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
export const musicState = () => ({
  race: false,
  started: -1,
  pressed: -1,
  finish: -1,
  notes: bars.map(() => false),
  splits: [] as number[],
  trail: [] as number[],
  previous: [] as number[],
  delta: 0,
  splitUntil: 0,
  record: false,
});
export type PerformanceRun = ReturnType<typeof musicState>;
export function barAt(p: Point) {
  if (Math.abs(p.z - musicStart.z) > 3.55 || p.y < 10 || p.y > 18.16) return -1;
  return bars.findIndex(
    (q) => Math.abs(q.y - p.y) < 0.075 &&
      Math.abs(p.x - q.x) <= q.width / 2 + footRadius &&
      Math.abs(p.z - q.z) <= q.depth / 2 + footRadius,
  );
}
export const noteTime = (ms: number) => (ms / 1000).toFixed(2);
export function resetRun(g: Game, fallen = false) {
  const d = g.dream!;
  const p = g.player;
  d.music = musicState();
  d.music.race = true;
  d.music.previous = g.save.octaveSplits.slice();
  d.rest = 0;
  d.pressed = -1;
  p.posture = 0;
  p.slow = 0;
  p.hold = 0;
  p.chain = 0;
  p.stamina = 100;
  p.hp = p.max;
  g.yaw = Math.PI / 2;
  p.yaw = g.yaw;
  g.pitch = 0.19;
  g.lock = -1;
  g.shake = 0;
  g.buffer = '';
  g.expiry = 0;
  g.keys.clear();
  g.act(p, 'idle', 0);
  Object.assign(p, musicStart);
  resetLeap(p);
  g.time = 0;
  d.checkpoint = 1;
  if (fallen) d.respawns++;
  g.say(fallen ? '回到起点 · 移动后重新计时' : '跳上 8 块琴键 · 移动开始计时', 2.4);
}
export function musicGoal(g: Game) {
  const d = g.dream!;
  const run = d.music;
  const k = run.notes.indexOf(false);
  if (k === -1) return null;
  if (run.race) return bars[k];
  const p = g.player;
  const onRoute =
    p.x > musicStart.x - 3.8 && p.x < bars[7].x + 1.58 && p.y >= 8.92 && Math.abs(p.z - musicStart.z) < 3.5;
  return onRoute && d.plug && d.checkpoint < 3 ? bars[k] : null;
}
export function musicTick(g: Game, dt: number) {
  const d = g.dream!;
  const run = d.music;
  const p = g.player;
  if (run.race) {
    if (run.finish >= 0) {
      if (g.time - run.finish >= 0.43) g.finish(true, '八音齐鸣');
      return;
    }
    if (p.y < 8.56 || p.x < musicStart.x - 3.3 || p.x > bars[7].x + 3.3 || Math.abs(p.z - musicStart.z) > 4.55) {
      resetRun(g, true);
      return;
    }
    if (run.started < 0 && (p.jumping || range(p, musicStart) > 0.02)) {
      run.started = Math.max(0, g.time - dt);
      g.msgLife = 0;
    }
    if (
      run.started >= 0 &&
      run.trail.length < 4320 &&
      run.trail.length / 3 <= Math.floor((g.time - run.started) * 16)
    ) {
      run.trail.push(Math.round((p.x - origin) * 100), Math.round(p.y * 100), Math.round(p.z * 100));
    }
  }
  const i = p.jumping || Math.abs(p.vy) > 0.025 ? -1 : barAt(p);
  if (run.pressed === i) return;
  run.pressed = i;
  if (i === -1) return;
  g.fx(bars[i], 'tone');
  if (run.notes[i]) return;
  if (run.race && i !== run.splits.length) return;
  run.notes[i] = true;
  const elapsed = Math.round((g.time - Math.max(run.started, 0)) * 1000);
  run.splits.push(elapsed);
  run.delta = run.previous.length === 8 ? elapsed - run.previous[i] : 0;
  run.splitUntil = g.time + 0.56;
  g.fx(bars[i], 'keyglow', syllables[i], '#bcfff6');
  if (run.splits.length !== 8) return;
  run.finish = g.time;
  g.fx(bars[i], 'concerto');
  if (run.race) {
    g.keys.clear();
    run.record = !run.previous.length || elapsed < run.previous[7];
    if (run.record) {
      g.save.octaveSplits = run.splits.slice();
      g.save.octaveTrail = run.trail.slice();
      g.persist();
    }
  } else {
    g.say(d.trial ? '八音齐鸣 · 去桌面点亮 S、U、I' : '八音齐鸣 · 开播后额外带回 40 矿石和 2 合金', 3);
  }
}
export function scoreStrip(run: PerformanceRun) {
  return `<div class="keyStatus musicNotes">${run.notes.map((v, i) => `<b class="${v ? 'lit' : ''}">${i + 1}</b>`).join('')}</div>`;
}
const gapTime = (ms: number) => (Math.abs(ms) < 10 ? '＜0.01' : noteTime(Math.abs(ms)));
export function raceFeedback(g: Game) {
  const r = g.dream!.music;
  if (r.finish >= 0) return r.record ? '个人新纪录' : '八音齐鸣';
  if (r.started < 0) return '保持向前 · 看准落点再跳';
  if (r.previous.length === 8 && g.time < r.splitUntil) {
    return r.delta === 0 ? '与最佳持平' : `${r.delta < 0 ? '快' : '慢'} ${gapTime(r.delta)} 秒`;
  }
  return r.previous.length === 8 && g.save.arrows && g.save.octaveTrail.length
    ? '金色音符 · 个人最佳路线'
    : 'T 重新开始';
}

export function liveTime(g: Game) {
  const r = g.dream!.music;
  if (r.finish >= 0) return r.splits[7];
  return r.started < 0 ? 0 : Math.round((g.time - r.started) * 1000);
}
export function splitTable(r: PerformanceRun) {
  return `<div class="octaveScores">${syllables
    .map((name, i) => {
      const t = r.splits[i];
      const prev = r.previous[i];
      const delta = t - prev;
      let tag = '—';
      if (t && prev) tag = delta === 0 ? '持平' : (delta > 0 ? '+' : '−') + gapTime(delta);
      return `<div><small>${name}</small><b>${t ? noteTime(t) : '—'}</b><span class="${delta < 0 ? 'fast' : ''}">${tag}</span></div>`;
    })
    .join('')}</div>`;
}
