import type { House, Worker } from './house';
import type { Spot } from './loft';
import { activityPose } from './life-pose';
import { bringTray, stowTray } from './dinner-pose';
import { names, type Role, suiTeam } from './entity';
import { mealPose } from './meal-pose';
import { dishes, pickMeal } from './provisions';
import { mealTempo } from './supper';
import { angle, clamp, delta, point, range, type Point } from './world';

type Order = { w: Worker; id: number };
type Course = Order & { start: number; seat?: Spot; yaw: number };
type Service = {
  chef: Worker;
  start: number;
  stove?: Spot;
  orders: Order[];
  offered?: number;
  target?: Point;
  retry: number;
  departed: number;
};
const chefLabel = ['鸡蛋先打散……', '出锅啦，先给加班的送去。'];
function thanks(r: Role, id: number, seed: number) {
  if (r === 'nana' && id === 3) return '又多加了腐竹！懂我。';
  if ((r === 'shiori' || r === 'otter') && id === 2) return '椰子鸡！我从楼下就闻到了。';
  if (r === 'rhea' && id === 1) return '这只蛋挞的酥皮烤得刚好。';
  if (suiTeam.includes(r)) {
    if (id === 6) return '可乐单点，满分！';
    if (id === 1) return '蛋挞？练手速的时候到了！';
    if (id === 5) return '鸡翅还热着呢，快吃！';
    if (id === 7) return '回礼是我下次做的蛋炒饭。';
    if (id === 4) return '我的果茶！少冰多加芒果。';
  }
  return ['给我留一勺！', '正好饿了，谢谢！', '香味早就飘过来啦。', '吃完这口我就有劲了。'][seed % 4];
}
const seated = (q?: Spot) => q?.act === 'sit' || q?.act === 'read' || q?.act === 'pc' || q?.act === 'tea';

// Do not change the resident's saved job or booked seat when handing over
// a meal. A short break in the animation is enough, even during a shift.
export class Chef {
  private round?: Service;
  private eating = new Map<Worker, Course>();
  private last = new Map<Role, number>();
  private count = 0;
  private next = 0;
  constructor(private h: House) {}
  has(w: Worker) {
    return this.round?.chef === w || this.eating.has(w);
  }
  release(w: Worker) {
    this.eating.delete(w);
    const s = this.round;
    if (!s) return;
    if (s.chef === w) {
      this.round = undefined;
      stowTray(w.puppet);
      if (s.offered !== undefined) this.eating.delete(s.orders[0]?.w);
    } else {
      if (s.orders[0]?.w === w) {
        s.start = this.h.time;
        s.offered = undefined;
        s.target = undefined;
        s.retry = 0;
        s.chef.route = [];
      }
      s.orders = s.orders.filter((q) => q.w !== w);
    }
  }
  reset() {
    if (this.round) {
      const { chef } = this.round;
      stowTray(chef.puppet);
      if (chef.visit === this.round.stove) chef.visit = undefined;
      chef.manual = false;
      chef.rest = 0;
      chef.slot = -2;
      chef.route = [];
      this.h.places.delete(chef.actor.role);
    }
    this.round = undefined;
    this.eating.clear();
    this.next = 0;
  }
  private eligible(w: Worker) {
    const { h } = this;
    const q = w.visit;
    return !h.busy(w) && !h.social.has(w) && w.slot !== -1 && !w.manual && w.job !== '厨师' &&
      w !== h.gestureWorker() && h.staff.get(w.actor.role) === w && (!q || seated(q)) &&
      !q?.id.startsWith('sofa') && q?.id !== 'pcGuest' &&
      !(q?.act === 'pc' && (h.using?.id === 'pcGuest' || h.seats.at('pcGuest'))) &&
      !w.route.length && w.actor.pace < 0.15;
  }
  private start(w: Worker) {
    const { h } = this;
    const stove = h.choices.filter((q) => q.act === 'cook' && h.availableFor(w, q) &&
      !Array.from(h.staff.values()).some((v) => v !== w && v.visit?.id === q.id)).sort((a, b) => b.x - a.x)[0];
    if (!stove) return;
    const init = w.slot === -1;
    w.job = '厨师';
    w.slot = 0;
    if (init || !h.free(w.actor.x, w.actor.z)) {
      Object.assign(w.actor, point(stove.x, stove.z));
      w.actor.yaw = stove.yaw;
    }
    const route = range(w.actor, stove) < 0.051 ? [] : h.route(w.actor, stove);
    if (!route.length && range(w.actor, stove) > 0.12) return;
    const s: Service = { chef: w, start: h.time, stove, orders: [], retry: 0, departed: 0 };
    this.round = s;
    w.visit = stove;
    w.visitedAt = undefined;
    w.manual = true;
    w.route = route;
    h.places.set(w.actor.role, stove);
  }
  private end(s: Service, rest: number) {
    const { h } = this;
    const { chef: w } = s;
    this.release(w);
    h.places.delete(w.actor.role);
    w.slot = -2;
    w.rest = rest;
    w.route = [];
    w.manual = false;
    w.actor.pace = 0;
    w.visit = undefined;
    w.visitedAt = undefined;
    this.next = h.time + rest;
    if (rest > 11) h.pauseWorker(w);
  }
  private pack(s: Service) {
    const { h } = this;
    const w = s.chef;
    const score = (v: Worker) => {
      const delay = h.time - (this.last.get(v.actor.role) ?? -240);
      const distance = range(w.actor, v.actor);
      return (v.job === '休息' || v.visit ? 0 : 45) + delay - distance * 0.37;
    };
    const orders = Array.from(h.staff.values())
      .filter((v) => v !== w && this.eligible(v) && h.time - (this.last.get(v.actor.role) ?? -240) > 24)
      .sort((a, b) => score(b) - score(a)).slice(0, 3);
    if (!orders.length) {
      // No-one is free yet. The cook tastes the batch and tries again later.
      const stove = s.stove!;
      this.end(s, 7);
      if (!stove || h.using?.id === stove.id) return;
      h.restAt(w, { ...stove, dish: undefined }, 6);
      return;
    }
    s.orders = orders.map((v, i) => {
      // Time the next break to allow for this person's delivery, not the
      // next full shift. A direct interaction can still supersede an order.
      if (!v.visit && !['休息', '搬运', '清洁'].includes(v.job)) {
        const eta = range(w.actor, v.actor) / 2.56 + 6.4 + i * 7.6;
        v.breakAt = Math.max(v.breakAt, h.time + Math.min(eta, 42));
      }
      return { w: v, id: pickMeal(v.actor.role, h.g.save.runs + (v.meals || 0)) };
    });
    s.stove = undefined;
    w.visit = undefined;
    w.visitedAt = undefined;
    h.places.delete(w.actor.role);
    s.departed = h.time;
    s.start = h.time;
  }

  // Approach from the front or the free side of a workstation. Keep the
  // aisle between people clear. A valid path to an adjacent tile is not
  // enough when a partition would still separate the two hands.
  private approach(w: Worker, dst: Worker) {
    const { h } = this;
    const q = dst.visit;
    const b = q?.seat || dst.actor;
    const yaw = q?.yaw ?? angle(dst.actor, w.actor);
    const choices: Point[] = [];
    const spacing = q ? 0.99 : 0.932;
    for (const shift of [0, -0.53, 0.53, -1.06, 1.06, -1.57, 1.57, 2.18, -2.18, 2.68, -2.68, Math.PI]) {
      if (q && Math.abs(shift) > 1.37) continue;
      const x = b.x + spacing * Math.sin(yaw + shift);
      const z = b.z - spacing * Math.cos(yaw + shift);
      if (!h.free(x, z) || !h.free((b.x + x) * 0.5, (b.z + z) * 0.5, 1.112, 0.056)) continue;
      const candidate = point(x, z);
      if (range(h.player, candidate) < 0.57 || Array.from(h.staff.values()).some((v) => v !== dst && v !== w && !v.route.length && range(v.visit?.seat || v.actor, candidate) < 0.67)) continue;
      choices.push(candidate);
    }
    for (const goal of choices.sort((a, c) => range(a, w.actor) - range(c, w.actor))) {
      const route = h.route(w.actor, goal);
      if (route.length && range(route[route.length - 1], goal) < 0.07) {
        h.places.set(w.actor.role, goal);
        w.route = route;
        return goal;
      }
    }
  }
  private deliver(s: Service) {
    const { h } = this;
    const w = s.chef;
    const order = s.orders[0];
    if (!order || h.time - s.departed > 97) {
      this.end(s, s.orders.length ? 4 : 13);
      return;
    }
    const guest = order.w;
    const dst = guest.visit?.seat || guest.actor;
    if (s.offered !== undefined) {
      if (h.time - s.offered >= 1.421) {
        this.count++;
        guest.meals = (guest.meals || 0) + 1;
        this.last.set(guest.actor.role, h.time);
        s.orders.shift();
        s.target = undefined;
        s.offered = undefined;
        s.retry = 0;
        s.start = h.time;
        if (!s.orders.length) this.end(s, 13);
      }
      return;
    }
    if (s.retry > h.time) return;
    s.retry = h.time + 0.38;
    if (!this.eligible(guest) || h.time - s.start > 49) {
      s.orders.shift();
      s.start = h.time;
      w.route = [];
      s.target = undefined;
      return;
    }
    if (!s.target || Math.hypot(s.target.x - dst.x, s.target.z - dst.z) > 1.172) {
      s.target = this.approach(w, guest);
      if (!s.target) {
        s.orders.shift();
        s.start = h.time;
        w.route = [];
      }
      return;
    }
    if (w.route.length) return;
    if (Math.hypot(w.actor.x - dst.x, w.actor.z - dst.z) > 1.17) {
      s.target = undefined;
      return;
    }
    s.offered = h.time;
    this.eating.set(guest, { ...order, seat: guest.visit, start: h.time, yaw: angle(guest.actor, w.actor) });
  }
  tick() {
    const { h } = this;
    for (const [w, c] of this.eating) {
      if (w.visit !== c.seat || h.staff.get(w.actor.role) !== w || h.time - c.start > 1.41 + mealTempo(c.id) + 0.5) {
        this.eating.delete(w);
      }
    }
    const s = this.round;
    if (!s) return;
    if (h.staff.get(s.chef.actor.role) !== s.chef || h.g.save.jobs[s.chef.actor.role] !== '厨师' ||
      h.time - s.start > 103 || (s.stove && s.chef.visit?.id !== s.stove.id)) {
      this.end(s, 2);
      return;
    }
    if (!s.stove) this.deliver(s);
    else if (s.chef.visitedAt !== undefined && h.time - s.chef.visitedAt >= 5.72) this.pack(s);
  }
  update(w: Worker, dt: number) {
    const { h } = this;
    const { actor: a, puppet: b } = w;
    const receiving = this.eating.get(w);
    if (!this.has(w) && h.g.save.jobs[a.role] === '厨师' && !h.busy(w) && w.rest <= dt && !w.visit &&
      h.time >= this.next && !this.round) this.start(w);
    if (!this.has(w)) return false;
    const s = this.round;
    const chef = s?.chef === w;
    const to = chef ? s.orders[0]?.w : undefined;
    const goal = to?.visit?.seat || to?.actor;
    const stove = chef ? s.stove : undefined;
    if (w.route.length && chef) h.walkRoute(w, dt, 2.841);
    else {
      a.pace = 0;
      const yaw = receiving?.seat?.yaw ?? receiving?.yaw ?? stove?.yaw ?? (goal ? angle(a, goal) : a.yaw);
      a.yaw += clamp(delta(a.yaw, yaw), -dt * 7.41, dt * 7.41);
    }
    a.act = 'idle';
    b.update(a, h.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (stove && !w.route.length) {
      w.visitedAt ??= h.time;
      activityPose(b, stove, h.time, h.time - w.visitedAt);
      if (stove.id === 'homeCook') b.turn('Spine', 0.21, 0.135 * Math.sin(h.time * 3.16));
    }
    if (receiving) {
      const { id, seat, start } = receiving;
      const t = h.time - start - 1.41;
      const duration = mealTempo(id);
      // Set down books and tea before reaching for a meal. The saved seat
      // remains occupied, so the old activity resumes without a rejoin.
      if (seat) activityPose(b, { ...seat, act: 'sit' }, h.time, h.time - (w.visitedAt || 0));
      if (t >= 0 && t < duration) {
        mealPose(b, id, t / duration, t, seat ? { ...seat, act: 'dine' } : undefined, true);
      }
    }
    return true;
  }
  pose() {
    const s = this.round;
    if (!s || s.stove || !s.orders.length) return;
    const order = s.orders[0];
    bringTray(
      s.chef.puppet,
      order.id,
      s.orders.length,
      this.h.time,
      s.offered === undefined ? undefined : order.w.puppet,
      this.h.time - (s.offered ?? this.h.time),
    );
  }
  label(w: Worker) {
    const s = this.round;
    const receiving = this.eating.get(w);
    if (receiving) return (this.h.time - receiving.start < 1.414 ? '接过' : '吃') + dishes[receiving.id].name;
    if (!s || s.chef !== w) return '';
    if (s.stove) return w.route.length ? '去厨房备餐' : '准备工作餐';
    return s.orders.length ? `给${names[s.orders[0].w.actor.role]}送${dishes[s.orders[0].id].name}` : '收拾餐盘';
  }
  speech(w: Worker) {
    const s = this.round;
    const dt = this.h.time;
    const c = this.eating.get(w);
    if (c && dt - c.start > 1.344 && dt - c.start < 4.5) return thanks(w.actor.role, c.id, w.actor.id + c.id);
    if (s?.chef !== w) return '';
    if (s.stove && w.visitedAt !== undefined) return chefLabel[Number(dt - w.visitedAt > 3.1)];
    if (s.offered !== undefined && s.orders.length) return `${names[s.orders[0].w.actor.role]}，趁热！`;
    return '';
  }
  text() {
    const s = this.round;
    return {
      chef: s?.chef.actor.role,
      task: s && this.label(s.chef),
      orders: s?.orders.map((q) => ({ role: q.w.actor.role, dish: q.id })),
      receiving: [...this.eating.values()].map((q) => ({ role: q.w.actor.role, dish: q.id, elapsed: this.h.time - q.start })),
      delivered: this.count,
    };
  }
}
