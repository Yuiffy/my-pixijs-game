import type { Game, Save } from './game';
import { names, Role, roster } from './entity';
import { outposts, random, spawns, zone } from './world';

export type Itinerary = {
  seed: number;
  mark: Role | null;
  first: boolean;
  remote: boolean;
  owned: Role[];
  expanded?: boolean;
  legacy27?: boolean;
  east?: boolean;
};
export type Visit = {
  code: string;
  won: boolean;
  paid: boolean;
  captured: Role | null;
  second?: Role | null;
  seconds: number;
  ore: number;
};

export function draw<T>(items: T[], rng: () => number) {
  const b = items.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
// Two new player pads change the length of the shuffle. Retain the previous
// pool for every pre-extension replay, including its rival draw.
const eastFlag = 2 ** 40;
export function streetStarts(first: boolean, rng: () => number, east = true) {
  return draw(first ? spawns : [...spawns, ...(east ? outposts : outposts.slice(0, 10))], rng);
}
const base = (n: number, digits: number) => n.toString(36).toUpperCase().padStart(digits, '0');
function check(text: string) {
  let n = 3;
  for (const c of text) n = (n * 11 + parseInt(c, 36)) % 36;
  return base(n, 1);
}
// Legacy codes include the original seven residents in acquisition order. Wide
// codes use a fixed roster mask, with canonical ordering before the shuffle.
export function encode(it: Itinerary) {
  if (it.expanded) {
    const residents = it.owned.reduce((n, r) => n + 2 ** roster.indexOf(r), 0);
    const options = Number(it.first) + 2 * Number(it.remote) + 4 * (it.mark ? roster.indexOf(it.mark) + 1 : 0);
    const a = base(it.seed, 7);
    const b = base(128 * residents + options + (it.east && !it.legacy27 ? eastFlag : 0), it.legacy27 ? 7 : 8);
    return `WX-${a}-${b}${check(a + b)}`;
  }
  const residents = it.owned.reduce((n, r) => n * 8 + roster.indexOf(r) + 1, 0);
  const f = (it.first ? 1 : 0) + (it.remote ? 2 : 0) + (it.mark ? 4 * (roster.indexOf(it.mark) + 1) : 0);
  const a = base(it.seed, 7);
  const b = base(residents * 32 + f, 6);
  return `WX-${a}-${b}${check(a + b)}`;
}
export function decode(raw: string): Itinerary | null {
  const text = raw.toUpperCase().replace(/[-\s]/g, '');
  if (/^WX[A-Z0-9]{15,16}$/.test(text)) {
    const legacy27 = text.length === 17;
    const limit = legacy27 ? 27 : roster.length;
    if (check(text.slice(2, -1)) !== text.slice(-1)) return null;
    const seed = parseInt(text.slice(2, 9), 36);
    const payload = parseInt(text.slice(9, -1), 36);
    const east = payload >= eastFlag;
    const value = east ? payload - eastFlag : payload;
    const mask = Math.floor(value / 128);
    const index = Math.floor((value % 128) / 4);
    if (seed >= 4294967296 || mask >= 2 ** limit || index > limit) return null;
    return {
      seed,
      first: value % 2 === 1,
      remote: value % 4 >= 2,
      mark: roster[index - 1] || null,
      owned: roster.filter((r, i) => Math.floor(mask / 2 ** i) % 2 === 1),
      expanded: true,
      legacy27,
      ...(east ? { east } : {}),
    };
  }
  if (!/^WX[A-Z0-9]{14}$/.test(text) || check(text.slice(2, -1)) !== text.slice(-1)) return null;
  const seed = parseInt(text.slice(2, 9), 36);
  const flags = parseInt(text.slice(9, 15), 36);
  if (seed >= 4294967296 || flags >= 67108864) return null;
  const owned: Role[] = [];
  for (let n = Math.floor(flags / 32); n > 0; n = Math.floor(n / 8)) {
    const r = roster[(n % 8) - 1];
    if (!r || owned.includes(r)) return null;
    owned.unshift(r);
  }
  const mark = roster[Math.floor((flags % 32) / 4) - 1] || null;
  return { seed, first: flags % 2 === 1, remote: flags % 4 >= 2, mark, owned };
}

export function recent(v: unknown): Visit[] {
  if (!Array.isArray(v)) return [];
  const rows: Visit[] = [];
  for (const obj of v.slice(0, 8)) {
    if (!obj || typeof obj.code !== 'string' || obj.code.length > 30) continue;
    const it = decode(obj.code);
    if (
      !it ||
      !Number.isInteger(obj.ore) ||
      obj.ore < 0 ||
      obj.ore > 1e8 ||
      !Number.isFinite(obj.seconds) ||
      obj.seconds < 0 ||
      obj.seconds > 730
    ) continue;
    rows.push({
      code: encode(it),
      won: obj.won === true,
      paid: obj.won === true && obj.paid === true,
      captured: obj.won === true && roster.includes(obj.captured) ? obj.captured : null,
      second: obj.won === true && roster.includes(obj.captured) && roster.includes(obj.second) ? obj.second : null,
      ore: obj.ore,
      seconds: obj.seconds,
    });
  }
  return rows;
}
export function bulletin(now = Date.now()) {
  // Midnight in Liuzhou. Identical on every PC regardless of system time zone.
  const day = Math.floor((now + 28800000) / 86400000);
  const date = new Date(day * 86400000).toISOString().slice(5, 10).replace('-', ' / ');
  const rng = random(Math.imul(day, 0x357af12d));
  const seed = Math.floor(rng() * 4294967296);
  const mark = roster[day % roster.length];
  const it = { seed, mark, first: false, remote: true, owned: [], expanded: true, east: true };
  return { day, date, it, code: encode(it) };
}

export function logVisit(g: Game) {
  if (!g.ticket || g.practice || g.dream) return;
  const s = g.save;
  const paid = !!g.hunt?.paid;
  s.history.unshift({
    code: g.ticket,
    won: g.won,
    captured: g.won ? g.captive : null,
    second: g.won ? g.secondRecovery?.role ?? null : null,
    paid,
    ore: g.earned,
    seconds: g.time,
  });
  s.history.length = Math.min(8, s.history.length);
  if (!paid || !g.daily || g.daily < s.dayWon) return;
  const t = Math.max(1, Math.round(g.time * 10));
  if (g.daily !== s.dayWon) {
    s.dayWon = g.daily;
    s.dayBest = t;
    g.bonus += 2;
    g.extraDaily = true;
  } else if (!s.dayBest || t < s.dayBest) s.dayBest = t;
}
function displayTime(seconds: number) {
  const n = Math.round(seconds * 10);
  return `${String(Math.floor(n / 600)).padStart(2, '0')}:${String(Math.floor(n / 10) % 60).padStart(2, '0')}.${
    n % 10
  }`;
}
export function dayInfo(s: Save, day: number) {
  return s.dayWon === day ? `最快 ${displayTime(s.dayBest / 10)}` : '今日首次带回额外奖励 2 合金';
}
export const depart = (it: Itinerary) => zone(streetStarts(it.first, random(it.seed), !!it.east)[0]);
const label = (it: Itinerary) => `${it.mark ? `追猎 ${names[it.mark]}` : '自由行动'} · ${depart(it)} 出生`;
export function readTicket(raw: string) {
  const it = decode(raw);
  return it ? label(it) : raw.trim() ? '路线码无效，请检查字母和数字。' : '在这里输入结算页的路线码';
}
export const copyField = (code: string) => `<input class="ticket" aria-label="本局路线码，点击全选" value="${code}" readonly>`;
export function headline(s: Save) {
  const d = bulletin();
  return `<button id="routes"><b>今日追猎</b>\u3000${names[d.it.mark]} · ${depart(d.it)}\u3000<small>${
    s.dayWon === d.day ? '已完成' : '首胜 +2 合金'
  }</small>\u3000 / \u3000战绩与路线码 →</button>`;
}
export function routeBook(s: Save) {
  const d = bulletin();
  const history = s.history
    .map((r) => {
      const it = decode(r.code)!;
      const status = r.paid ? '悬赏完成' : r.won ? '成功撤离' : '撤离失败';
      return `<div class="entry"><span class="${r.won ? 'escaped' : 'missed'}">${status}</span><b>${label(
        it,
      )}${r.captured ? `<span class="arrived">带回 ${names[r.captured]}${r.second ? `、${names[r.second]}` : ''}</span>` : ''}</b><span>${displayTime(r.seconds)}</span><span>+${r.ore} 矿石</span>${copyField(
        r.code,
      )}<button data-replay="${r.code}">再战</button></div>`;
    })
    .join('');
  return (
    `<div class="calendar"><div><small>今日追猎\u3000${d.date}\u3000/ 每天零点更换</small><h3>${
      names[d.it.mark]
    } <span>从 ${depart(d.it)} 出发</span></h3>${dayInfo(s, d.day)}</div><div>${copyField(
      d.code,
    )}<button id="today" class="primary" data-replay="${d.code}">开始追猎\u3000↗</button></div></div>` +
    `<div class="custom"><input type="text" maxlength="26" id="routeInput" placeholder="WX-XXXXXXX-XXXXXXX" aria-label="输入路线码" spellcheck="false" autocomplete="off"><button id="customStart" disabled>按码出击</button><span id="routeMsg">${readTicket(
      '',
    )}</span></div>` +
    `<p>点路线码全选，按 Ctrl+C 复制。复现出生点、天气、物资、干员和出口。装备与追猎难度沿用当前存档。</p>` +
    `<small>最近八局\u3000 / \u3000五星街</small><div class="history">${
      history || '<p>先去街上跑一局，再来这里重走老路。</p>'
    }</div>`
  );
}
