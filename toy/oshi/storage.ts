import { readFrameLimit } from './frame-rate';
import { anchor, availableWeapon, coats, frames, shirts, suits, looks, missingGear, neon } from './loadout';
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
  body: frames.length - 1,
  suit: suits.length - 1,
  shirt: shirts.length - 1,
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
  s.frameLimit = readFrameLimit(v.frameLimit);
  for (const [k, base] of Object.entries(s)) {
    const value = v[k];
    if (k === 'version' || k === 'frameLimit') continue;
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
// A conflict copy is separate from the main save and the import undo slot.
// It belongs to a single page. Neither tab can replace another page's copy.
const copyPrefix = `${key}.copy.`;
const copyLimit = 3;
type Copy = { id: string; data: Save; raw: string };
type Problem = '' | 'conflict' | 'blocked' | 'damaged';
export class Journal {
  data = fresh();
  stored = true;
  previous = false;
  away = 0;
  report = '';
  pending: Save | null = null;
  notice = '';
  recover = false;
  problem: Problem = '';
  copySaved = false;
  copyFailed = false;
  copyRemoved = false;
  onStatus?: () => void;
  private live: string | null = null;
  private baseline: string;
  private copyId = '';
  private lastCopy = '';
  private source?: Copy;
  private applying = false;

  constructor() {
    try {
      this.live = localStorage.getItem(key);
      if (this.live !== null) {
        const value = JSON.parse(this.live);
        if (!object(value) || (value.version !== undefined && value.version !== 1 && value.version !== 2)) throw new Error();
        this.data = readSave(value);
      }
      this.previous = !!localStorage.getItem(undo);
    } catch {
      this.problem = this.live === null ? 'blocked' : 'damaged';
      this.stored = false;
    }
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
    // Loading, migrating and previewing offline income do not claim the save.
    this.baseline = JSON.stringify(pack);
    window.addEventListener('storage', (e) => {
      if (e.key === key || e.key === null || e.key === this.copyId) this.recheck();
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) this.recheck();
    });
  }

  private recheck() {
    // Inspect the value now. A queued event can describe a previous write.
    if (this.stored) {
      if (!this.current() && this.problem === 'conflict') this.commit();
    } else if (this.problem === 'conflict' && this.copySaved) {
      try {
        this.verifyCopy();
      } catch {
        this.copySaved = false;
        this.copyFailed = true;
      }
      if (!this.copySaved) this.onStatus?.();
    }
  }

  private verifyCopy() {
    if (localStorage.getItem(key) === null) {
      // Clearing browser data must not be undone by a background tab.
      this.problem = 'blocked';
      this.copySaved = false;
      this.copyFailed = true;
      return;
    }
    if (!this.copyId || localStorage.getItem(this.copyId) === (this.lastCopy || null)) return;
    // Never revive a removed slot. Keep the last baseline so closing the
    // page does nothing. Subsequent progress can get its own new slot.
    this.copyId = '';
    this.lastCopy = '';
    this.copySaved = false;
    this.copyFailed = true;
    this.copyRemoved = true;
  }

  private suspend(problem: Problem) {
    if (!this.stored) return;
    this.stored = false;
    this.problem = problem;
    this.pending = null;
    this.notice = '';
    this.onStatus?.();
  }

  private current() {
    if (!this.stored) return false;
    try {
      // lastShift alone misses different writes in the same millisecond,
      // a removed save and legacy records which have no timestamp at all.
      const latest = localStorage.getItem(key);
      if (latest !== this.live) this.suspend(latest === null ? 'blocked' : 'conflict');
    } catch {
      this.suspend('blocked');
    }
    return this.stored;
  }

  private keys() {
    const ids: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const id = localStorage.key(i);
      if (id?.startsWith(copyPrefix) && /^\d+-\d+-\d+$/.test(id.slice(copyPrefix.length))) ids.push(id);
    }
    return ids;
  }

  private readCopy(id: string): Copy | undefined {
    if (!id.startsWith(copyPrefix)) return;
    try {
      const raw = localStorage.getItem(id);
      if (!raw) return;
      const v = JSON.parse(raw);
      if (!object(v) || v.version !== 2 || !Array.isArray(v.owned) || !valid(v.bank, 1e10)) return;
      return { id, raw, data: readSave(v) };
    } catch {
      // A bad secondary copy must not prevent recovery of the other saves.
    }
  }

  copies() {
    try {
      return this.keys()
        .map(id => this.readCopy(id))
        .filter((c): c is Copy => !!c)
        .sort((a, b) => b.data.lastShift - a.data.lastShift);
    } catch {
      return [];
    }
  }

  private copy() {
    if (this.problem !== 'conflict') return;
    const previous = this.copySaved;
    const id = this.copyId;
    const failed = this.copyFailed;
    const removed = this.copyRemoved;
    try {
      this.verifyCopy();
      if (this.problem !== 'conflict') {
        this.onStatus?.();
        return;
      }
      if (!this.copyId) {
        if (this.keys().length >= copyLimit) throw new Error();
        this.copyId = copyPrefix + [...crypto.getRandomValues(new Uint32Array(3))].join('-');
      }
      if (localStorage.getItem(this.copyId) !== (this.lastCopy || null)) throw new Error();
      const raw = JSON.stringify({ ...this.data, lastShift: Date.now() });
      localStorage.setItem(this.copyId, raw);
      this.lastCopy = raw;
      this.copySaved = true;
      this.copyFailed = false;
      this.baseline = JSON.stringify(this.data);
    } catch {
      this.copySaved = false;
      this.copyFailed = true;
    }
    this.copyRemoved = false;
    if (removed || id !== this.copyId || previous !== this.copySaved || failed !== this.copyFailed) this.onStatus?.();
  }

  commit() {
    if (this.applying || JSON.stringify(this.data) === this.baseline) return;
    if (!this.current()) {
      this.copy();
      return;
    }
    try {
      const stamp = Math.max(Date.now(), this.data.lastShift + 1);
      const raw = JSON.stringify({ ...this.data, lastShift: stamp });
      localStorage.setItem(key, raw);
      this.data.lastShift = stamp;
      this.live = raw;
      this.baseline = raw;
    } catch {
      this.suspend('blocked');
    }
  }

  download(data = this.data) {
    const file = new Blob([JSON.stringify({ game: name, version: 2, data }, null, 2)], {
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
    this.source = undefined;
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
  previewCopy(copy: Copy) {
    this.prepare(copy.raw, true);
    if (!this.pending) return;
    this.source = copy;
    this.notice = '确认后将用这份副本替换主存档并重新载入。当前进度会保留在导入前备份中，两份进度不会合并。';
  }
  get selectingCopy() {
    return !!this.source && !!this.pending;
  }
  private unchangedCopy(copy: Copy) {
    if (this.readCopy(copy.id)?.raw === copy.raw) return true;
    this.pending = null;
    this.notice = '副本已更新或移除，请重新查看。';
    return false;
  }
  removeCopy() {
    const copy = this.source;
    if (!copy || !this.pending || !this.current() || !this.unchangedCopy(copy)) return;
    try {
      localStorage.removeItem(copy.id);
      this.pending = null;
      this.notice = '已移除这份副本。主存档未改变。';
    } catch {
      this.notice = '移除失败。可先导出这份副本。';
    }
  }
  apply() {
    if (!this.pending || !this.current() || (this.source && !this.unchangedCopy(this.source))) return;
    const backup = JSON.stringify(this.data);
    let before: string | null = null;
    let wrote = false;
    try {
      const stamp = Math.max(Date.now(), this.data.lastShift + 1);
      before = localStorage.getItem(undo);
      localStorage.setItem(undo, backup);
      wrote = true;
      if (!this.current()) return;
      localStorage.setItem(key, JSON.stringify({ ...this.pending, lastShift: stamp }));
      this.applying = true;
      this.stored = false;
    } catch {
      this.notice = '写入失败。可先把当前存档导出到本地。';
    } finally {
      // The backup may have fit even if the larger import didn't. Preserve
      // the existing undo record when neither main nor backup has moved on.
      if (wrote && !this.applying) {
        try {
          if (localStorage.getItem(key) === this.live && localStorage.getItem(undo) === backup) {
            if (before === null) localStorage.removeItem(undo);
            else localStorage.setItem(undo, before);
          }
        } catch {
          this.notice = '备份写入受限，请先导出本页进度。';
        }
      }
    }
    if (this.applying) window.location.reload();
  }
}
