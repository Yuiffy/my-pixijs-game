import { anchor, availableWeapon, coats, looks, missingGear, neon } from './loadout';
import { decor, decorLimit, canTint, swatches } from './home-catalogue';
import { hobbies } from './pastimes';
import type { Activity } from './loft';
import { readTech } from './home-tech';
import { zips } from './zip';
import { recent } from './itinerary';
import { fresh, roster, Role, Save } from './game';
import { oreFloors, alloyFloors, jobs, shifts, Job, migrate, available, offline } from './industry';

const key = 'oshi.wuxing.1';
const undo = `${key}.previous`;
const name = 'wuxing.raid';
const limits: Record<string, number> = {
  mopeds: 6,
  gear: anchor,
  ration: 8,
  supper: 8,
  guise: looks.length - 1,
  jacket: coats.length - 1,
  rota: shifts.length - 1,
  level: 8,
  rig: 6,
  belt: 3,
  kits: 5,
  scans: 3,
  blades: 3,
  style: 3,
  homeSky: 4,
  homeFinish: 3,
  homeFloor: 3,
  homeWall: 3,
  homeShades: 2,
  homeLight: 2,
  painter: 4,
  room: 2,
  radio: 1,
  quality: 2,
  jumpMode: 2,
  volume: 1,
  sensitivity: 2.5,
  lastShift: Date.now() + 3600000,
};
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const valid = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max;
const indexes = (v: unknown, n: number) => (Array.isArray(v) ? Array.from(new Set(v.filter((k) => Number.isInteger(k) && valid(k, n - 1)))) : []);
const role = (v: unknown): v is Role => roster.includes(v as Role);
// Only known primitive fields, role IDs and bounded furniture coordinates may enter a live session.
export function readSave(v: unknown): Save {
  if (!object(v)) throw new Error('存档格式不正确');
  const s = fresh();
  for (const [k, base] of Object.entries(s)) {
    const value = v[k];
    if (k === 'version') continue;
    if (typeof base === 'number' && valid(value, limits[k] ?? 1e10)) {
      Object.assign(s, { [k]: ['volume', 'sensitivity', 'dreamBest'].includes(k) ? value : Math.floor(value) });
    } else if (typeof base === 'boolean' && typeof value === 'boolean') Object.assign(s, { [k]: value });
  }
  if (!s.supper) s.supper = 1;
  if (!oreFloors.includes(s.oreFloor)) s.oreFloor = 30;
  if (!alloyFloors.includes(s.alloyFloor)) s.alloyFloor = 0;
  s.sensitivity = Math.max(0.25, s.sensitivity);
  s.owned = Array.isArray(v.owned) ? Array.from(new Set(v.owned.filter(role))) : [];
  if (Array.isArray(v.dates)) s.dates = s.owned.filter(r => (v.dates as unknown[]).includes(r));
  if (object(v.homeDates)) for (const r of s.owned) {
    const bits = v.homeDates[r];
    if (valid(bits, 0xffff) && Number.isInteger(bits)) s.homeDates[r] = bits;
  }
  if (object(v.lastEvening)) {
    const { role: r, chapter } = v.lastEvening;
    if (role(r) && s.owned.includes(r) && valid(chapter, 15) && Number.isInteger(chapter) &&
      Math.floor((s.homeDates[r] || 0) / 2 ** chapter) % 2 === 1) s.lastEvening = { role: r, chapter };
  }
  const splits = v.octaveSplits;
  if (
    Array.isArray(splits) &&
    splits.length === 8 &&
    splits.every((x, i) => Number.isInteger(x) && x > 0 && x <= 720000 && (!i || x > splits[i - 1]))
  ) {
    s.octaveSplits = splits.slice();
    const trail = v.octaveTrail;
    if (
      Array.isArray(trail) &&
      trail.length <= 4320 &&
      trail.length % 3 === 0 &&
      trail.every((n) => Number.isInteger(n) && Math.abs(n) <= 6000)
    ) s.octaveTrail = trail.slice();
  }
  s.support = role(v.support) && s.owned.includes(v.support) ? v.support : null;
  s.unlock = Array.from(new Set([0, 1, ...indexes(v.unlock, anchor + 1)]));
  if (!availableWeapon(s, s.gear)) s.gear = 0;
  if (s.jacket === neon && missingGear(s).length) s.jacket = 0;
  s.projects = indexes(v.projects, 6);
  s.claims = indexes(v.claims, 32);
  s.routes = indexes(v.routes, zips.length);
  s.history = recent(v.history);
  // Older saves can recover the last successful capture from their route book.
  const latest = s.history.find((q) => q.captured && s.owned.includes(q.captured));
  s.lastHome = role(v.lastHome) && s.owned.includes(v.lastHome) ? v.lastHome : latest?.captured ?? null;
  s.homeTech = readTech(v.homeTech);
  const used: Job[] = [];
  if (object(v.jobs)) for (const k of s.owned) {
      const j = v.jobs[k] as Job;
      if (jobs.includes(j) && available(s, j) && (!used.includes(j) || j === '休息')) {
        s.jobs[k] = j;
        used.push(j);
      }
    }
  if (Array.isArray(v.orders)) for (let i = 0; i < roster.length; i++) if (valid(v.orders[i], 1e7)) s.orders[i] = Math.floor(v.orders[i]);
  roster.forEach((r, i) => {
    if (!s.owned.includes(r)) return;
    const n = Array.isArray(v.arrivals) ? v.arrivals[i] : 0;
    s.arrivals[i] = Math.max(1, s.orders[i], valid(n, 1e8) ? Math.floor(n) : 0);
  });
  if (Array.isArray(v.progress)) for (let i = 0; i < 8; i++) if (valid(v.progress[i], 1)) s.progress[i] = v.progress[i];
  if (object(v.pastimes)) for (const r of s.owned) {
    const pref = v.pastimes[r];
    if (typeof pref === 'string' && Object.prototype.hasOwnProperty.call(hobbies, pref)) s.pastimes[r] = pref as Activity;
  }
  if (Array.isArray(v.layout)) for (const f of v.layout.slice(0, decorLimit)) {
      if (
        !object(f) ||
        !valid(f.kind, decor.length - 1) ||
        !Number.isInteger(f.kind) ||
        !valid(f.turn, 3) ||
        !Number.isInteger(f.turn)
      ) continue;
      const { x, z } = f;
      if (typeof x !== 'number' || typeof z !== 'number') continue;
      const upstairs = s.homeTech.loft && x >= 20 && x <= 31 && valid(Math.abs(z), 7);
      if (!upstairs && (!valid(Math.abs(x), 14.25) || !valid(Math.abs(z), 5.24))) continue;
      if (Math.hypot(x, z - 2.28) < 0.65) continue;
      const tint = valid(f.tint, swatches.length - 1) && Number.isInteger(f.tint) && f.tint && canTint(f.kind) ? { tint: f.tint } : {};
      s.layout.push({ x, z, kind: f.kind, turn: f.turn, ...tint });
    }
  s.hiddenResidents = Array.isArray(v.hiddenResidents) ? Array.from(new Set(v.hiddenResidents.filter(role).filter(r => s.owned.includes(r) && s.jobs[r] === '休息'))) : [];
  s.onBreak = Array.isArray(v.onBreak)
    ? Array.from(new Set(v.onBreak.filter(role).filter((r) => s.owned.includes(r) && s.jobs[r] === '休息')))
    : [];
  migrate(s);
  s.worker = s.owned.find((r) => s.jobs[r] === '采矿') || 'cookie';
  return s;
}
export class Journal {
  data = fresh();
  stored = true;
  previous = false;
  revision = 0;
  away = 0;
  report = '';
  pending: Save | null = null;
  notice = '';
  recover = false;
  constructor() {
    try {
      const raw = localStorage.getItem(key);
      if (raw) this.data = readSave(JSON.parse(raw));
      this.previous = !!localStorage.getItem(undo);
    } catch {
      this.stored = false;
    }
    this.revision = this.data.lastShift;
    const pack = this.data;
    const inventory = () => [pack.bank, pack.alloy, pack.blades, pack.kits, pack.scans];
    const before = inventory();
    this.away = offline(pack, Date.now());
    if (this.away > 0) this.report = inventory()
        .map((v, i) => {
          const n = v - before[i];
          return n === 0 ? '' : `${(n > 0 ? '+' : '') + n} ${['矿石', '合金', '强化刃', '药包', '侦察'][i]}`;
        })
        .filter(Boolean)
        .join(' · ');
    window.addEventListener('storage', (e) => {
      if (e.key === key && e.newValue !== null) this.stored = false;
    });
  }
  commit() {
    if (!this.stored) return;
    try {
      const old = JSON.parse(localStorage.getItem(key) || '{}');
      if (old.lastShift > this.revision) {
        this.stored = false;
        return;
      }
      this.data.lastShift = Math.max(Date.now(), this.revision + 1);
      localStorage.setItem(key, JSON.stringify(this.data));
      this.revision = this.data.lastShift;
    } catch {
      this.stored = false;
    }
  }
  download() {
    const file = new Blob([JSON.stringify({ game: name, version: 2, data: this.data }, null, 2)], {
      type: 'application/json',
    });
    const link = document.createElement('a');
    link.download = `猛攻我推-五星街-${new Date().toISOString().replace(/:/g, '-').slice(0, 19)}.json`;
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1200);
  }
  prepare(raw: string, restore = false) {
    this.pending = null;
    this.recover = restore;
    try {
      const incoming = JSON.parse(raw);
      if (!restore && (incoming.game !== name || incoming.version !== 2)) throw new Error();
      const payload = restore ? incoming : incoming.data;
      if (
        !object(payload) ||
        !valid(payload.bank, 1e10) ||
        !Array.isArray(payload.owned) ||
        !payload.owned.every(role) ||
        payload.version !== 2
      ) throw new Error();
      this.pending = readSave(payload);
      this.notice = restore ? '要恢复到上次导入前的进度吗？' : '导入后将重载游戏，当前进度会留作一份可恢复的备份。';
    } catch {
      this.notice = '这份文件无法识别。请选择《猛攻我推》导出的 JSON 存档。';
    }
  }
  async inspect(file: File) {
    try {
      if (file.size > 131072) throw new Error();
      this.prepare(await file.text());
    } catch {
      this.pending = null;
      this.notice = '读取失败，请选择小于 128 KB 的存档。';
    }
  }
  restore() {
    try {
      this.prepare(localStorage.getItem(undo) || '', true);
    } catch {
      this.notice = '无法读取本地备份。';
    }
  }
  apply() {
    if (!this.pending || !this.stored) return;
    try {
      const old = JSON.parse(localStorage.getItem(key) || '{}');
      if (old.lastShift > this.revision) {
        this.stored = false;
        return;
      }
      this.pending.lastShift = Math.max(Date.now(), this.revision + 1);
      localStorage.setItem(undo, JSON.stringify(this.data));
      localStorage.setItem(key, JSON.stringify(this.pending));
      this.stored = false;
      window.location.reload();
    } catch {
      this.notice = '写入失败。可先把当前存档导出到本地。';
    }
  }
}
