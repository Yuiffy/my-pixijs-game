import type { House, Worker } from './house';
import { names, type Role } from './entity';
import type { Spot } from './loft';
import { mascot } from './crew';
import { point, range } from './world';

export function circle(q?: Spot) {
  if (!q) return '';
  if (q.id.startsWith('sofa')) return 'sofa';
  if (q.id.startsWith('lounge')) return 'lounge';
  if (q.act === 'tea') return q.id.replace(/r$/, '');
  if (['ping', 'pool', 'dance', 'dine', 'pc'].includes(q.act)) return q.act;
  return '';
}
const nearSide = (id: string) => id === 'ping' || id === 'ping3';
const needsHands = (q: Spot) => ['pool', 'ping'].includes(q.act);

// Seats are reservations from the moment a walk or a throw starts, not just
// after arrival. Reuse the house's visit records, including for ambient pairs.
export class Seats {
  private claim?: { q: Spot; w: Worker; start: number };
  private called = new Map<Worker, Spot>();
  private playerSeat?: Spot;
  private ownParty = false;
  constructor(private h: House) {}
  get waiting() {
    for (const [w, q] of this.called) {
      if (w.visit === q && this.invited(w) && (w.route.length || w.visitedAt === undefined || this.h.time - w.visitedAt < 0.48)) return true;
    }
    return false;
  }
  get group() { return circle(this.h.using); }
  get panel() { return ['sofa', 'pc', 'ping', 'pool', 'lounge', 'dance'].includes(this.group); }
  get curated() { return this.ownParty && this.h.using === this.playerSeat; }
  at(id: string) {
    for (const w of this.h.staff.values()) if (w.visit?.id === id) return w;
  }
  compatible(q: Spot, w?: Worker) {
    const { h } = this;
    if (q.id === 'pc' && w && (h.using?.id === 'pcGuest' || this.at('pcGuest'))) return !mascot(w.actor.role);
    if (q.id !== 'pcGuest') return true;
    const owner = this.at('pc');
    return h.using?.id === 'pc' || (!!owner && owner !== w && !mascot(owner.actor.role));
  }
  // A free pillow beside someone already watching wins over asking them to leave.
  choose(q: Spot | undefined, taken: Set<string | undefined>) {
    if (!q) return;
    const { h } = this;
    const group = circle(q);
    if (!group) return q;
    const usable = (s: Spot) => !taken.has(s.id) && !h.together.reserved(s) && this.compatible(s, h.companion);
    if (usable(q) && !(group === 'ping' && /[34]$/.test(q.id))) return q;
    const options = h.choices.filter(s => circle(s) === group && range(s, h.player) < 1.79 && usable(s));
    if (group === 'ping') {
      const sameEnd = options.filter(s => nearSide(s.id) === nearSide(q.id));
      return sameEnd.find(s => !/[34]$/.test(s.id)) || sameEnd[0] || q;
    }
    return options.sort((a, b) => range(a, h.player) - range(b, h.player))[0] ||
      (q.id === 'pcGuest' && !this.compatible(q) ? h.choices.find(s => s.id === 'pc') : q);
  }
  join(q?: Spot) {
    const group = circle(q);
    if (!q || !group || this.at(q.id)) return false;
    return Array.from(this.h.staff.values()).some(w => circle(w.visit) === group);
  }
  all() {
    const q = this.h.using;
    if (!q || !this.panel) return [];
    return this.h.choices.filter(s => circle(s) === this.group).sort((a, b) => a.x - b.x || a.z - b.z);
  }
  invited(w: Worker) {
    return !!w.visit && circle(w.visit) === this.group && !!this.group;
  }
  private best(w: Worker, preferred?: string) {
    const { h } = this;
    const mine = h.using;
    if (!mine) return;
    const pool = this.all().filter(q => q.id !== mine.id && !this.at(q.id) && h.availableFor(w, q));
    if (preferred) return pool.find(q => q.id === preferred);
    const rank = (q: Spot) => {
      if (mine.act === 'ping') {
        const same = nearSide(mine.id) === nearSide(q.id);
        const occupied = this.all().some(s => nearSide(s.id) === nearSide(q.id) && this.at(s.id));
        return (same ? 1 : occupied ? 2 : 0) + (/[34]$/.test(q.id) ? 0.4 : 0);
      }
      return range(mine, q);
    };
    return pool.sort((a, b) => rank(a) - rank(b))[0];
  }
  reason(w: Worker) {
    const { h } = this;
    if (w.toss) return '正在落地';
    if (this.invited(w)) return '';
    if (h.busy(w) || w.visit?.act === 'wc' || w.visit?.act === 'shower') return '暂时走不开';
    if (h.using && needsHands(h.using) && mascot(w.actor.role)) return '拿不动球拍';
    if (!this.best(w)) return '已满座';
    return '';
  }
  invite(r: Role, preferred?: string) {
    const { h } = this;
    const w = h.staff.get(r);
    if (!this.panel || !w) return '暂时不在家';
    const reason = this.reason(w);
    if (reason) return reason;
    this.playerSeat = h.using;
    this.ownParty = true;
    if (this.invited(w)) {
      h.dismiss(w);
      this.called.delete(w);
      return `${names[r]} 去忙自己的事了`;
    }
    const q = this.best(w, preferred);
    if (!q) return preferred ? '这个位置已经有人了' : '没有空位了';
    const route = h.route(w.actor, q);
    if (range(w.actor, q) > 0.1 && (!route.length || range(route[route.length - 1], q) > 0.075)) return '通道被挡住了';
    h.dismiss(w);
    h.restAt(w, q, 48);
    w.manual = true;
    this.called.set(w, w.visit!);
    return `给${names[r]}留了位置`;
  }
  cancel() { this.claim = undefined; }
  request(q: Spot, w: Worker) {
    if (w.toss) { this.h.say('等她先落地'); return; }
    this.claim = { q, w, start: this.h.time };
    this.h.ttl = 0;
  }
  hint() {
    if (!this.claim) return '';
    const { w, start } = this.claim;
    return `<kbd>T</kbd> 请${names[w.actor.role]}让位<progress max="0.58" value="${this.h.time - start}"></progress>`;
  }
  private take() {
    const { h } = this;
    if (!this.claim) return;
    const { q, w, start } = this.claim;
    if (!h.g.keys.has('KeyT') || h.using || h.companion || h.g.input() !== null || h.together.active ||
      w.visit?.id !== q.id || w.toss || h.player.jumping || range(q, h.player) > 1.8 || h.decor.pick >= 0 ||
      !h.choices.includes(q) || h.staff.get(w.actor.role) !== w) return this.cancel();
    if (h.time - start < 0.58) return;
    this.cancel();
    h.dismiss(w);
    // Residents reserve seats before they start walking. Only someone
    // within a step of the seat needs to move out of the aisle.
    const step = 0.92;
    if (range(w.actor, q) < step) {
      const occupied = [h.player, ...h.places.values()];
      for (const other of h.staff.values()) if (other !== w) occupied.push(other.actor);
      for (const d of [step, -step]) {
        const exit = point(q.x + Math.cos(q.yaw) * d, q.z + Math.sin(q.yaw) * d);
        if (!h.free(exit.x, exit.z) || occupied.some(p => range(exit, p) < 0.61)) continue;
        const route = h.route(w.actor, exit);
        if (!route.length || range(route[route.length - 1], exit) > 0.075) continue;
        w.route = route;
        w.rest = 0.8;
        break;
      }
    }
    h.useSpot(q);
    h.say(`${names[w.actor.role]} 让出了位置`);
  }
  tick() {
    const { h } = this;
    this.take();
    if (this.playerSeat !== h.using) this.ownParty = false;
    for (const [w, q] of this.called) {
      if (w.visit && w.manual && w.visit !== q && w.visit.id === q.id && range(q, w.visit) < 0.1 && this.invited(w) && h.staff.get(w.actor.role) === w) {
        this.called.set(w, w.visit);
        continue;
      }
      if (w.visit !== q || h.staff.get(w.actor.role) !== w || !this.invited(w)) {
        if (w.visit === q) w.rest = Math.min(14, w.rest);
        this.called.delete(w);
      } else w.rest = Math.max(18, w.rest);
    }
    // When the supporting player gets up, leave the remaining person on
    // the cushion. Never leave them sitting in the air at lap height.
    if (h.using?.id === 'pc' || this.at('pc')) return;
    const guest = this.at('pcGuest');
    if (!guest && h.using?.id !== 'pcGuest') return;
    const pc = h.choices.find(q => q.id === 'pc');
    if (!pc) return;
    if (guest && !guest.toss) {
      guest.visit = pc;
      if (this.called.has(guest)) this.called.set(guest, pc);
      h.places.set(guest.actor.role, pc);
      if (guest.route.length) guest.route = h.route(guest.actor, pc);
    } else if (h.using?.id === 'pcGuest') {
      Object.assign(h.using, pc);
      h.games.anchor = pc.id;
    }
  }
}
