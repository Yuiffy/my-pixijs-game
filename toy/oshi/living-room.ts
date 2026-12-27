import { MathUtils, type PerspectiveCamera } from 'three';
import type { Worker, House } from './house';
import { names, type Role } from './entity';
import { mascot } from './crew';
import { floorY } from './loft';
import { clamp } from './world';
import { posture, hands, putAway, sharedDesk, type Watch } from './sofa-pose';
import { familiar, response, quip, tastes } from './sofa-cast';
import type { ScreenCue } from './screen-programs';

const { smoothstep } = MathUtils;
type Guest = Watch & { worker?: Worker; line?: string; seed: number; since: number };
type Beat = { cue: ScreenCue; at: number; part: number };
const shots = ['自动', '看大家', '看屏幕', '看客厅'];
const byRole = Object.keys(names);
const noInput = new Set<string>();
const visible = (w: Worker) => !w.route.length && !w.toss && w.visitedAt !== undefined;

// The physical TV has one clock. It runs for an NPC-only audience too.
// The event clock is independent so a recoil eases out after the shot ends.
export class LivingRoom {
  private viewers: Guest[] = [];
  private beat?: Beat;
  private channel = -1;
  private loop = -1;
  private credits = 0;
  private speaker = 0;
  private watchStart = 0;
  private lastTime = -1;
  private playerSeen = false;
  private answer?: { guest: Role; at: number };
  private invitation?: Guest;
  private deskStarted = 0;
  private desk = false;
  private inside = false;
  private insert = false;
  private chosen = 0;
  private turn = 0;
  private available = false;
  private until = -1;
  private responseTime = 0;
  constructor(private h: House) {}
  private get tv() { return this.h.games.tv; }
  private get film() {
    const e = this.h.together.active;
    return e?.plan.key === 'film' && !e.onFoot && !Number.isFinite(e.end) ? e : undefined;
  }
  get seated() {
    return !!this.film || this.h.seats.group === 'sofa';
  }
  get angle() { return shots[this.chosen]; }
  get hasScreen() { return this.seated && !!this.h.g.save.homeTech.tv; }
  get comment() { return this.invitation ? names[this.invitation.b.role] : ''; }
  get canCut() { return this.hasScreen || this.h.seats.group === 'pc'; }
  private get prompt() {
    return this.comment ? `<kbd>Q</kbd> 回应${this.comment}` : '';
  }
  key(key: string) {
    if (!this.canCut) return false;
    if (this.hasScreen && this.tv.keydown(key)) return true;
    if (key === 'KeyC') {
      this.chosen = (this.chosen + 1) % (this.hasScreen ? 4 : 3);
      this.h.orbitStart = this.h.g.yaw;
      this.h.pitchStart = this.h.g.pitch;
      this.h.ttl = 0;
      return true;
    }
    if (key === 'KeyQ' && this.invitation && this.seated) {
      this.answer = { guest: this.invitation.b.role, at: this.h.time };
      this.invitation = undefined;
      return true;
    }
    if (key === 'Space' && this.film) {
      this.h.games.hit();
      return true;
    }
    return false;
  }
  hint(activity = '') {
    if (!this.h.using || !this.h.seats.panel) return '';
    const label = this.hasScreen ? '节目 / 邀请' : this.h.seats.group === 'ping' ? '组队' : '邀请';
    const shot = this.canCut ? `<kbd>C</kbd> 镜头 · ${this.angle}` : '';
    const finish = this.h.using.act === 'sit' || this.h.using.act === 'pc' ? '起身' : '结束';
    return [activity || this.h.games.hint() || this.h.using.label, this.prompt, `<kbd>E</kbd> ${label}`, shot, `<kbd>F</kbd> ${finish}`].filter(Boolean).join('\u3000');
  }
  dateHint() {
    return [this.prompt, this.tv.game || this.tv.kind === 'local' ? this.tv.hint() : '<kbd>E</kbd> 换台', '<kbd>M</kbd> 节目', `<kbd>C</kbd> 镜头 · ${this.angle}`, '<kbd>F</kbd> 结束 · 长按换活动', '<kbd>P</kbd> 合影'].filter(Boolean).join('\u3000');
  }
  label(w: Worker) {
    const v = this.viewers.find(r => r.worker === w);
    if (v) return v.mood && v.amount > 0.3 ? v.mood : this.available ? this.tv.title : v.pose;
    if (this.desk && w.visit?.act === 'pc' && visible(w)) return '共用电脑';
    return '';
  }
  speech(w: Worker) {
    if (this.seated) return '';
    return this.viewers.find(r => r.worker === w)?.line || '';
  }
  caption() {
    if (!this.seated) return '';
    if (this.answer && this.h.time - this.answer.at < 1.03) return '';
    const winner = this.tv.game && this.tv.console.over ? this.viewers[this.tv.console.source] : undefined;
    const saying = this.invitation || this.viewers.find(v => v.line && v.b.role === this.answer?.guest) ||
      this.viewers.find(v => v.line && v.mood === '抱住') || (winner?.line ? winner : undefined) ||
      this.viewers.find(v => v.line && v.seed === this.speaker) || this.viewers.find(v => v.line);
    if (saying?.line) return `<b>${names[saying.b.role]}</b>\u3000${saying.line}`;
    return '';
  }
  private people() {
    const { h } = this;
    const date = this.film;
    const last = this.viewers;
    const list: Guest[] = [];
    const add = (worker: Worker | undefined, id: string, x: number) => {
      const b = worker?.puppet || h.puppet;
      const seed = byRole.indexOf(b.role);
      const old = last.find(v => v.b === b && v.id === id);
      const v: Guest = old || {
        b,
        id,
        worker,
        x,
        t: 0,
        seat: 0,
        aside: 0,
        pose: tastes[b.role][2],
        seed,
        amount: 0,
        pad: false,
        date: !!date,
        lie: 0,
        resting: 0,
        turn: 0,
        press: 0,
        since: h.time,
      };
      v.x = x;
      v.seat = list.length;
      v.t = h.time + seed * 0.743;
      v.line = undefined;
      v.mood = undefined;
      v.friend = undefined;
      list.push(v);
    };
    if (date) {
      add(undefined, 'date-p', date.plan.center.x - 0.305);
      add(date.worker, 'date-g', date.plan.center.x + 0.305);
    } else {
      if (h.using?.id.startsWith('sofa')) add(undefined, h.using.id, h.using.x);
      // Keep current controller assignments when someone earlier on the roster joins late.
      for (const { worker: w, id } of last) {
        if (w?.visit?.id === id && visible(w)) add(w, id, w.visit.x);
      }
      for (const w of h.staff.values()) {
        if (w.visit?.id.startsWith('sofa') && visible(w) && !list.some(v => v.worker === w)) add(w, w.visit.id, w.visit.x);
      }
    }
    for (const v of last) if (!list.includes(v)) {
      putAway(v.b);
      v.friend = undefined;
    }
    this.viewers = list;
    for (const v of list) {
      const adjacent = list.filter(c => c !== v && !mascot(c.b.role) && Math.abs(c.x - v.x) < 1.025);
      v.friend = adjacent.find(c => !c.worker) || adjacent[0];
      v.aside = v.friend ? Math.sign(v.friend.x - v.x) : v.x > 35 ? -1 : 1;
    }
  }
  private programme(dt: number) {
    const { h, tv, viewers: list } = this;
    const { seated } = this;
    const crew = list.map(v => v.b.role);
    const occupied = this.available;
    this.available = !!(list.length && h.g.save.homeTech.tv);
    if (!this.available) {
      if (occupied) tv.tick(0, noInput, [], 0);
      this.playerSeen = false;
      this.answer = undefined;
      this.invitation = undefined;
      this.beat = undefined;
      this.credits = 0;
      return;
    }
    if (seated && !this.playerSeen) {
      this.chosen = 0;
      this.watchStart = h.time;
      if (tv.game && !occupied && tv.console.over) tv.restart();
    }
    this.credits = !seated && tv.game && tv.console.over ? this.credits + dt : 0;
    const ended = tv.game ? this.credits > 3.55 : this.loop !== tv.episode && this.channel === tv.channel;
    if (!seated && (!occupied || tv.kind === 'local' || ended)) {
      this.credits = 0;
      const owner = list[this.turn++ % list.length];
      const pref = tastes[owner.b.role];
      const next = pref[0] === tv.channel ? pref[1] : pref[0];
      tv.tune(next);
      this.speaker = owner.seed;
      this.watchStart = h.time;
    }
    this.playerSeen = seated;
    this.loop = tv.episode;
    if (tv.waiting) this.watchStart = h.time;
    tv.tick(dt, seated ? h.g.keys : noInput, crew, h.g.save.volume, seated && h.seats.waiting);
    const cue = tv.event;
    const local = tv.kind === 'local';
    const part = local ? tv.momentIndex : Number(tv.time >= tv.duration / 2);
    if (tv.channel !== this.channel || tv.time + 0.1 < this.lastTime) {
      this.watchStart = h.time;
      this.channel = tv.channel;
      this.beat = undefined;
      this.answer = undefined;
      this.responseTime = 0;
    }
    this.lastTime = tv.time;
    if (local && !cue && this.beat && (tv.pause || tv.video?.ended || tv.video?.seeking || !tv.moments[this.beat.part])) {
      this.answer = undefined;
      this.responseTime = 0;
      this.beat = undefined;
    }
    if (cue && (!this.beat || this.beat.cue !== cue || this.beat.part !== part || this.until + 0.8 < h.time)) {
      this.beat = { cue, at: h.time, part };
      this.speaker = list.find(v => v.worker && familiar(v.b.role, tv.channel))?.seed ?? list[1]?.seed ?? 0;
      this.until = h.time;
      this.answer = undefined;
    }
    if (cue) this.until = h.time + 0.68;
    if (this.answer && (h.time > this.answer.at + 2.14 || !list.some(v => v.b.role === this.answer?.guest))) this.answer = undefined;
    if (this.beat && h.time > this.until && !this.answer) this.beat = undefined;
  }
  private react(dt: number) {
    const { h, tv, viewers: list, beat } = this;
    const now = h.time;
    const t = now - this.watchStart;
    this.invitation = undefined;
    const claimed: number[] = [];
    for (const v of list) {
      const r = v.b.role;
      v.pad = this.available && tv.game && now - v.since > 0.34;
      v.press = !v.worker && (h.g.keys.has('Space') || h.g.keys.has('ArrowRight') || h.g.keys.has('ArrowLeft')) ? 1 : 0.43 + 0.41 * Math.sin(v.t * 8.74);
      v.turn = this.available ? Math.atan2(35.55 - v.x, 3.31) : v.aside * 0.36;
      const room = !v.date && !v.pad && v.pose === '斜躺' && now - v.since > 0.83;
      const free = (x: number) => x > 33.55 && x < 36.68 && !list.some(g => Math.abs(g.x - x) < 0.41) && claimed.every(pos => Math.abs(pos - x) > 0.41);
      const direction = room ? [v.lie || 1, -1, 1].find(d => free(v.x + 0.87 * d)) || 0 : 0;
      if (direction) claimed.push(v.x + 0.87 * direction);
      if (v.resting < 0.02) v.lie = direction;
      const target = direction && direction === v.lie && !beat ? 1 : 0;
      v.resting = clamp(v.resting + dt * (target ? 0.97 : -2.36), 0, 1);
      if (beat) {
        let moment = beat.cue;
        // A race has one winner. Catching sweets is a shared victory.
        if (tv.game && !tv.console.game && tv.console.over) {
          moment = tv.console.source === v.seat ? 'cheer' : 'oops';
        }
        v.mood = response(r, moment, v.friend?.b.role, v.seed + tv.episode + beat.part);
        const delay = 0.052 + ((v.seed * 13) % 9) * 0.038;
        v.amount = smoothstep(now - beat.at - delay, 0, beat.cue === 'scare' ? 0.206 : 0.488) * smoothstep(this.until - now, 0, 0.68);
        if (v.mood === '心动' && !this.invitation && !this.answer && v.amount > 0.37) this.invitation = v;
        if (v.mood === '心动' && this.invitation && this.invitation !== v) v.mood = '捂脸';
      } else {
        v.amount = 0;
        if (this.available && !tv.waiting && v.worker && t > 0.8 && t < 3.7 && familiar(r, tv.channel) && !v.pad) {
          v.line = v.seed === this.speaker && !this.seated ? `我选了《${tv.title}》，一起来看呀。` :
            tv.channel === 3 ? '看饿了，等下去厨房吧。' : `我最爱看《${tv.title}》了！`;
        }
      }
    }
    if (beat?.cue === 'scare') {
      for (const v of list) if (v.mood === '抱住' && v.friend) {
        const f = v.friend;
        if (f.mood === '安慰') { v.mood = '躲起来'; continue; }
        f.mood = '安慰';
        f.friend = v;
        f.aside = -v.aside;
        f.amount = v.amount;
      }
    }
    if (this.answer) {
      const a = list.find(v => v.b.role === this.answer?.guest);
      const b = list[0];
      const age = now - this.answer.at;
      if (a && a !== b && !b.worker) {
        for (const v of [a, b]) {
          v.mood = '脸颊吻';
          v.friend = v === a ? b : a;
          v.aside = Math.sign(v.friend.x - v.x);
          v.amount = smoothstep(age, 0, 0.65) * smoothstep(2.14 - age, 0, 0.701);
        }
      }
    }
    for (const v of list) {
      const m = v.mood;
      if (!m || !v.worker || v.amount < 0.32) continue;
      if (m === '脸颊吻' && this.answer && now - this.answer.at < 1.03) continue;
      v.line = quip(m, v.seed + tv.episode, beat?.part || 0, tv.kind === 'local');
      if (tv.game && tv.console.over && !tv.console.game && m === '欢呼') v.line = '第一名！下回让你先划。';
    }
    if (list.length > 1 && (list.some(v => v.amount > 0.15) || this.answer)) this.responseTime = now + 0.57;
  }
  private pose() {
    for (const v of this.viewers) posture(v);
    for (const v of this.viewers) hands(v);
  }
  tick(dt: number) {
    const { h } = this;
    this.people();
    this.programme(dt);
    if (this.viewers.length) this.react(dt);
    if (!this.film) this.pose();
    const member = (id: string) => {
      if (h.using?.id === id) return h.puppet;
      const w = h.seats.at(id);
      return w && visible(w) ? w.puppet : undefined;
    };
    const back = member('pc');
    const front = member('pcGuest');
    if (front && back) {
      if (!this.desk) this.deskStarted = h.time;
      const weight = smoothstep(h.time - this.deskStarted, 0, 0.537);
      sharedDesk(back, false, h.time, weight);
      sharedDesk(front, true, h.time, weight);
    } else if (front) {
      // The person who reserved the chair may still be on the stairs.
      const seat = h.choices.find(q => q.id === 'pc')?.seat;
      if (seat) front.root.position.set(seat.x, seat.y + floorY(seat.x), seat.z);
    }
    this.desk = !!(back && front);
    if (!this.canCut) this.chosen = 0;
  }
  get freeHands() { return !!(this.tv.game || this.beat || this.answer); }
  pair() {
    const d = this.film;
    if (d && d.time > 0.67) {
      if (this.freeHands) this.pose();
      else for (const v of this.viewers) putAway(v.b);
    }
  }
  hide(id: string, x: number, z: number) {
    if (this.h.using?.act === 'pc' && this.inside) return id === 'pc' || id === 'pcGuest' || Math.hypot(x - 38.69, z + 5.72) < 0.7;
    if (!this.hasScreen || id.startsWith('sofa') || this.film) return false;
    // Keep only a passer-by between the lens and the screen out of the shot.
    return z > 3.74 && z < 6.59 && x > 33.1 && x < 37.57;
  }
  showFeed(hud: HTMLElement) {
    const canvas = this.tv.surface;
    if (!canvas) return;
    if (!this.insert) {
      if (canvas.parentElement === hud) canvas.remove();
    } else if (canvas.parentElement !== hud) hud.prepend(canvas);
  }
  camera(cam: PerspectiveCamera, orbit: number, pitch: number) {
    this.inside = false;
    this.insert = false;
    const { h } = this;
    const pc = h.seats.group === 'pc';
    if (!this.canCut) return;
    const autoFilm = !this.chosen && !this.freeHands && this.tv.kind !== 'local';
    if (this.film && (this.film.time < 0.72 || autoFilm)) return;
    if (Math.abs(orbit) > 0.55 && !this.film) return;
    if (this.film) { orbit = 0; pitch = 0; }
    const height = floorY(h.player.x);
    if (pc) {
      if (this.chosen === 2 || (!this.chosen && (h.games.playing || !this.desk))) {
        this.inside = true;
        h.puppet.root.visible = false;
        cam.position.set(38.69 - 0.15 * orbit, height + 1.383, -5.527);
        cam.lookAt(38.69, height + 1.345, -6.257);
      } else {
        cam.position.set(37.581, height + clamp(1.469 + pitch, 1.13, 2.07), -5.912 + orbit);
        cam.lookAt(38.69, height + 1.145, -5.42);
      }
      return;
    }
    const { tv } = this;
    const guests = this.viewers;
    const wide = this.chosen === 3 || (!this.chosen && !tv.waiting && !tv.game && tv.kind !== 'local' && h.time - this.watchStart < 1.464);
    const credits = tv.game && tv.console.over && this.beat && h.time - this.beat.at > 0.91 && h.time - this.beat.at < 3.34;
    const reaction = tv.game ? credits : this.responseTime > h.time;
    const close = this.chosen === 1 || (!this.chosen && reaction);
    if (close) {
      this.insert = this.chosen === 0;
      const cx = guests.reduce((s, v) => s + v.x, 0) / (guests.length || 1) || 35.115;
      const span = Math.max(0.82, ...guests.map(v => Math.abs(v.x - cx) + 0.543));
      const dist = clamp(span / (0.572 * cam.aspect) + 0.26, 1.838, 2.95);
      cam.position.set(cx - orbit * 2.6, height + clamp(1.324 + pitch, 0.93, 2.54), 3.22 + dist);
      cam.lookAt(cx, height + 1.022, 3.22);
    } else if (wide) {
      cam.position.set(35.03 + orbit, height + clamp(2.16 + pitch, 1.78, 2.83), 0.918);
      cam.lookAt(35.23, height + 1.214, 4.41);
    } else {
      const d = clamp(Math.max(1.724, 2.796 / cam.aspect) + 0.164, 1.851, 2.56);
      cam.position.set(35.55 + orbit * 0.341, height + clamp(1.617 + pitch * 0.361, 1.3, 2.1), 6.403 - d);
      cam.lookAt(35.55, height + 1.568, 6.4);
    }
  }
  text() {
    return {
      angle: this.angle,
      desk: this.desk,
      reply: this.comment,
      screen: this.available ? this.tv.toJSON() : undefined,
      watching: this.viewers.map(v => ({
        id: v.id,
        role: v.b.role,
        pose: v.pose,
        lying: Math.abs(v.lie * v.resting),
        reaction: v.mood,
        level: v.amount,
        looking: v.friend?.b.role,
        line: v.line,
        pad: v.pad,
      })),
    };
  }
}
