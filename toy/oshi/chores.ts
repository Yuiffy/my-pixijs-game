import type { House, Worker } from './house';
import { clamp, delta, dist, point, type Point } from './world';
import type { Actor } from './game';
import type { Spot } from './loft';
import { cleaningNames, cleaningSpot, toolNames, utensils, type Utensil } from './cleaning-rack';
import { cleanPose, shelfPose, stow, utilityShelf } from './cleaning-tools';
import { Housekeeping, wallDistance, type Mess } from './cleaning-spots';

type Shift = {
  job: boolean;
  tool: Utensil;
  phase: 'fetch' | 'pick' | 'move' | 'work' | 'return' | 'hang';
  since: number;
  rack: Spot;
  task?: Mess;
  count: number;
  limit: number;
  power: number;
  origin: Point;
  lastMove: number;
  skipped: Set<Mess>;
};

function approach(a: Actor, yaw: number, dt: number) {
  a.yaw += clamp(delta(a.yaw, yaw), -dt * 5.81, dt * 5.81);
}

// The rack is an interaction point, not an animation anchor. After pickup
// the walker is free to leave its approach circle and use the stairs.
export class Chores {
  private closet?: ReturnType<typeof utilityShelf>;
  private stains?: Housekeeping;
  private shifts = new Map<Worker, Shift>();
  private occupied = new Set<Utensil>();
  private tool?: Utensil;
  private reach = 0;
  private strength = 0;
  private done = 0;
  private lastTask = '';
  private lastTime = -10;
  private laps = 0;
  private lastPath?: House['paths'];
  constructor(private h: House) {}
  get active() {
    return !!this.tool;
  }
  busy(w: Worker) {
    return this.shifts.has(w);
  }
  label(w: Worker) {
    const s = this.shifts.get(w);
    if (!s) return '';
    if (s.phase === 'fetch' || s.phase === 'pick') return `去取${toolNames[s.tool]}`;
    if (s.phase === 'return' || s.phase === 'hang') return '送回清洁工具';
    const work = (s.phase === 'move' ? '去' : '') + cleaningNames[s.tool];
    return s.job && s.count ? `${work} · 已清理 ${s.count} 处` : work;
  }
  private end() {
    stow(this.h.puppet);
    this.tool = undefined;
    this.strength = 0;
    this.reach = 0;
  }
  reset() {
    this.end();
    for (const w of this.shifts.keys()) this.interrupt(w);
  }
  interrupt(w: Worker) {
    if (!this.shifts.delete(w)) return;
    stow(w.puppet);
    if (cleaningSpot(w.visit)) {
      w.visit = undefined;
      w.manual = false;
      w.rest = 0;
    }
    w.slot = -2;
    w.actor.pace = 0;
    w.route = [];
    this.h.places.delete(w.actor.role);
  }
  take(q: Spot) {
    const { h } = this;
    if (!cleaningSpot(q) || !h.g.save.homeTech.loft || h.companion || h.using || h.spar?.manual || h.decor.pick >= 0) return false;
    this.tool = q.act;
    this.strength = 0;
    this.done = 0;
    this.lastTime = -10;
    h.ttl = 0;
    return true;
  }
  key(k: string, repeat = false) {
    if (!this.tool) return false;
    if (k === 'KeyF' || k === 'KeyT') {
      if (!repeat) {
        this.end();
        this.h.say(this.done ? `已收好工具 · 清理了 ${this.done} 处` : '已收好清洁工具');
      }
      return true;
    }
    if (k === 'KeyE') {
      if (!repeat) {
        this.tool = utensils[(utensils.indexOf(this.tool) + 1) % utensils.length];
        this.strength = 0;
        this.lastTime = -10;
      }
      return true;
    }
    return k === 'KeyG' || k === 'KeyJ' || k === 'KeyR';
  }
  hint() {
    if (!this.tool) return '';
    const message =
      this.h.time - this.lastTime < 2.45
        ? `${this.lastTask} · 已清理 ${this.done} 处`
        : this.tool === 'wipe' && !this.reach
          ? '拿着抹布 · 面向墙壁'
          : `${cleaningNames[this.tool]} · 移动清洁`;
    const next = utensils[(utensils.indexOf(this.tool) + 1) % utensils.length];
    return `${message}\u3000<kbd>E</kbd> 换${toolNames[next]}\u3000<kbd>F</kbd> 收起`;
  }
  tick(dt: number) {
    const { h } = this;
    const open = !!h.g.save.homeTech.loft;
    if (
      !open ||
      h.using ||
      h.companion ||
      h.together.active ||
      h.spar?.manual ||
      h.finish?.has(h.player) ||
      h.decor.pick >= 0 ||
      h.player.riding
    ) {
      if (this.active) this.end();
    }
    this.occupied.clear();
    for (const [w, s] of this.shifts) {
      if (
        !open ||
        h.staff.get(w.actor.role) !== w ||
        h.companion === w ||
        w.toss ||
        h.together.active?.worker === w ||
        h.spar?.has(w.actor) ||
        h.finish?.has(w.actor) ||
        h.petting(w) ||
        h.social.has(w)
      ) {
        this.interrupt(w);
      } else if (
        s.phase !== 'fetch' &&
        (s.phase !== 'pick' || h.time - s.since > 0.46) &&
        (s.phase !== 'hang' || h.time - s.since < 0.6)
      ) this.occupied.add(s.tool);
    }
    if (!open) {
      this.closet?.(this.occupied, false);
      this.stains?.hide();
      return;
    }
    this.closet ||= utilityShelf(h.scene);
    if (this.tool) this.occupied.add(this.tool);
    this.closet(this.occupied, h.player.x > 10);
    this.stains ||= new Housekeeping(h);
    if (this.lastPath !== h.paths) {
      this.lastPath = h.paths;
      this.stains.arrange();
      for (const [w, s] of this.shifts) {
        const goal = s.task?.goal || s.rack;
        h.places.set(w.actor.role, goal);
        if (s.phase === 'move' || s.phase === 'return' || s.phase === 'fetch') w.route = h.route(w.actor, goal);
      }
    }
    this.stains.tick(this.active || !!this.shifts.size);
    if (!this.tool) return;
    const p = h.player;
    const b = h.puppet;
    stow(b);
    if (p.jumping || p.act === 'roll') {
      this.strength = 0;
      return;
    }
    this.reach = this.tool === 'wipe' ? wallDistance(h, p) : 0;
    // Keep long heads clear of stair risers, cabinets and shut doors.
    const forward = (d: number) => h.free(p.x + Math.sin(p.yaw) * d, p.z - Math.cos(p.yaw) * d, 0, 0.099);
    const ahead = this.tool !== 'wipe' && forward(0.408) && forward(0.683);
    const working = p.pace > 4 || (p.x > 14.25 && p.x < 20.4) ? 0 : Number(this.tool === 'wipe' ? !!this.reach : ahead);
    this.strength += (working - this.strength) * Math.min(1, dt * 8);
    const hit = cleanPose(b, p, this.tool, h.time, this.strength, this.reach);
    if (working && this.strength > 0.46) {
      // A full walking pass should collect crumbs, without stopping repeatedly over a tiny decal.
      const n = this.stains.stroke(hit, this.tool, dt * (p.pace > 0.32 && this.tool !== 'wipe' ? 1.82 : 1));
      if (n) {
        this.done += n;
        this.lastTime = h.time;
        this.lastTask = this.tool === 'sweep' ? '碎屑扫干净了' : this.tool === 'mop' ? '地板亮了' : '墙面擦干净了';
      }
    }
  }
  private start(w: Worker, rack: Spot, job: boolean) {
    const { h } = this;
    const a = w.actor;
    if (job && (w.slot === -1 || !h.free(a.x, a.z))) {
      const spawn = point(42.37, -1.61);
      if (
        h.free(spawn.x, spawn.z) &&
        dist(spawn, h.player) > 0.8 &&
        !Array.from(h.staff.values()).some((other) => other !== w && dist(spawn, other.actor) < 0.68)
      ) Object.assign(a, spawn);
      else Object.assign(a, h.reserve(a.role, point(2, 0)));
    }
    const tool = cleaningSpot(rack) ? rack.act : 'sweep';
    const s: Shift = {
      tool,
      job,
      rack,
      phase: 'fetch',
      since: h.time,
      power: 0,
      count: 0,
      limit: job ? Infinity : w.manual ? 4 : 2,
      skipped: new Set(),
      origin: point(a.x, a.z),
      lastMove: h.time,
    };
    this.shifts.set(w, s);
    if (job) {
      w.job = '清洁';
      w.slot = 0;
      w.route = h.route(a, rack);
      h.places.set(a.role, rack);
    }
    return s;
  }
  private phase(s: Shift, state: Shift['phase']) {
    s.phase = state;
    s.since = this.h.time;
    s.lastMove = this.h.time;
  }
  private next(w: Worker, s: Shift) {
    const { h } = this;
    const a = w.actor;
    s.task = undefined;
    w.visit = undefined;
    w.visitedAt = undefined;
    w.rest = 0;
    w.manual = false;
    if (s.count < s.limit) {
      const others = Array.from(this.shifts.values(), (o) => o.task);
      const candidates = this.stains!.targets(a, s.tool, s.skipped, others, s.job);
      for (const task of candidates) {
        const path = h.route(a, task.goal);
        if (!path.length || dist(path[path.length - 1], task.goal) > 0.15) {
          s.skipped.add(task);
          continue;
        }
        w.route = path;
        s.task = task;
        s.tool = task.kind;
        h.places.set(a.role, task.goal);
        this.phase(s, 'move');
        return;
      }
    }
    this.phase(s, 'return');
    s.rack = h.choices.find((q) => q.id === s.tool) || s.rack;
    w.route = h.route(a, s.rack);
    h.places.set(a.role, s.rack);
  }
  private finish(w: Worker, s: Shift) {
    const { h } = this;
    this.interrupt(w);
    if (s.job && s.count) this.laps++;
    w.route = [];
    w.visit = undefined;
    w.visitedAt = undefined;
    w.manual = false;
    w.rest = 0;
    if (s.job) {
      h.pauseWorker(w);
      if (!w.rest || cleaningSpot(w.visit)) {
        w.visit = undefined;
        w.route = [];
        h.places.delete(w.actor.role);
        w.rest = 8;
      }
    } else {
      w.rest = 0.5;
      w.breakAt = h.time + 17;
    }
  }
  worker(w: Worker, dt: number) {
    const { h } = this;
    if (!this.stains || !h.g.save.homeTech.loft) return false;
    const { actor: a, puppet: b } = w;
    let s = this.shifts.get(w);
    const job = h.g.save.jobs[a.role] === '清洁' && w.rest <= 0;
    const visit = cleaningSpot(w.visit);
    if (s && ((s.job && !job) || (w.visit && !visit) || h.social.has(w) || h.dinner.has(w))) {
      // Other activities may already have written their own destination.
      this.shifts.delete(w);
      stow(b);
      return false;
    }
    if (!s) {
      if ((!job && !visit) || h.social.has(w) || h.dinner.has(w)) return false;
      if (job && !this.stains.todo()) {
        w.job = '清洁';
        w.slot = -2;
        w.rest = 9;
        w.route = [];
        h.pauseWorker(w);
        return false;
      }
      const rack = job ? h.choices.find((q) => cleaningSpot(q) && this.stains!.has(q.act)) : w.visit;
      if (!rack) return false;
      // One volunteer can help the caretaker. Other housemates should not
      // congregate at the rack when the sofa or a game is already busy.
      if (!job && !w.manual && (this.shifts.size >= 2 || !this.stains.has(rack.act))) {
        w.visit = undefined;
        w.rest = 0;
        w.route = [];
        w.slot = -2;
        h.places.delete(a.role);
        return false;
      }
      s = this.start(w, rack, job);
    }
    stow(b);
    a.act = 'idle';
    a.pace = 0;
    const { task } = s;
    const age = h.time - s.since;
    const goal = task?.goal || s.rack;
    if (s.phase === 'move' && task && (!task.enabled || task.remaining <= 0)) {
      // A player can finish a patch while a cleaner is still walking to it.
      s.skipped.add(task);
      this.next(w, s);
    } else if (s.phase === 'move' || s.phase === 'fetch' || s.phase === 'return') {
      if (dist(s.origin, a) > 0.09) {
        s.lastMove = h.time;
        s.origin = point(a.x, a.z);
      }
      const blocked = h.time - s.lastMove > 2.6 || age > 64;
      if (!blocked && w.route.length) {
        h.walkRoute(w, dt, s.phase === 'move' && dist(a, goal) < 1.62 ? 1.16 : 2.57);
      } else if (blocked || dist(a, goal) > 0.22) {
        // Never pretend to pick up a tool through a blocked doorway.
        if (!task) {
          this.finish(w, s);
          return false;
        }
        s.skipped.add(task);
        this.next(w, s);
      } else if (s.phase === 'return') {
        this.phase(s, 'hang');
      } else if (s.phase === 'fetch') {
        this.phase(s, 'pick');
      } else this.phase(s, 'work');
    } else if (s.phase === 'pick' || s.phase === 'hang') {
      approach(a, s.rack.yaw, dt);
      if (age > 1.05) {
        if (s.phase === 'hang') {
          this.finish(w, s);
          return false;
        }
        this.next(w, s);
      }
    } else if (task) {
      approach(a, task.yaw, dt);
      if (task.remaining <= 0 || !task.enabled || age > 5.9) {
        s.skipped.add(task);
        this.next(w, s);
      }
    }
    b.update(a, h.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    const use = s.phase === 'work' && s.task && Math.abs(delta(a.yaw, s.task.yaw)) < 0.36;
    // Lower the broom on the approach, well before both feet stop.
    const lower = s.phase === 'move' && s.tool !== 'wipe' && s.task && dist(a, s.task.at) < 1.953 && w.route.length <= 1;
    const power = use ? 1 : lower ? 0.74 : 0;
    s.power += (power - s.power) * Math.min(1, dt * 7.5);
    if (s.phase === 'fetch') return true;
    if (s.phase === 'pick' || s.phase === 'hang') {
      const t = h.time - s.since;
      const pick = s.phase === 'pick';
      const pos = pick ? t : 1.05 - t;
      if (pos >= 0.46) cleanPose(b, a, s.tool, h.time, 0, 0);
      shelfPose(b, s.tool, pos);
      return true;
    }
    const reach = s.tool === 'wipe' && s.task ? Math.min(0.79, dist(a, s.task.at)) : 0;
    const hit = cleanPose(b, a, s.tool, h.time + 0.837 * w.index, s.power, reach);
    if ((use || lower) && s.power > 0.56) s.count += this.stains.stroke(hit, s.tool, dt);
    return true;
  }
  state() {
    return {
      tool: this.tool,
      cleaned: this.done,
      wall: this.reach,
      laps: this.laps,
      spots: this.stains?.state(),
      workers: Array.from(this.shifts, ([w, s]) => ({
        role: w.actor.role,
        tool: s.tool,
        duty: s.job,
        phase: s.phase,
        done: s.count,
        target: s.task?.id,
      })),
    };
  }
}
