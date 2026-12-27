import type { House, Worker } from './house';
import type { Activity, Spot } from './loft';
import { type Point, range, angle, delta, clamp } from './world';
import { mascot } from './crew';
import { interests } from './pastimes';
import { Duet } from './home-duet';
import { plans, type ScenePlan } from './home-stories';

const lines = {
  drinks: ['窗边小酌', '喝茶吗？刚泡的。', '好香，有桂花。'],
  supper: ['一起下厨', '帮我尝尝咸淡？', '再来一点点葱花。'],
  lights: ['凭栏看江', '那条船开得好慢。', '待会儿去楼下转转？'],
  tea: ['品茶聊天', '给我也留个杯子。', '今天这壶真不错。'],
  chat: ['坐着聊聊', '你猜我今天遇见谁了？', '快讲快讲。'],
  film: ['一起看电视', '我也想看这个。', '上次我们看到哪儿啦？'],
  dance: ['一起跳舞', '这一支我也会！', '跟上啦。'],
  pool: ['切磋台球', '就差这颗了。', '看我的。'],
  pc: ['共用电脑', '这关我陪你过。', '往左一点，就快了！'],
  ping: ['打乒乓球', '来一局？', '接好了！'],
} as const;
type ActivityKey = keyof typeof lines;
type Gathering = {
  key: ActivityKey;
  place: Spot[];
  workers: Worker[];
  invited: boolean[];
  player?: Spot;
  plan?: ScenePlan;
  arrival: number;
  start?: number;
  duration: number;
};
type Choice = { key: ActivityKey; place: Spot[]; plan?: ScenePlan };
function common(spot: Spot): ActivityKey | undefined {
  if (spot.act === 'tea' || spot.act === 'dance' || spot.act === 'ping' || spot.act === 'pool') return spot.act;
  if (spot.act === 'pc') return 'pc';
  if (spot.id.startsWith('sofa')) return 'film';
  if (spot.id.startsWith('lounge')) return 'chat';
}
function matches(a: Spot, b: Spot) {
  if (a.id === b.id || !common(a) || common(a) !== common(b)) return false;
  if (a.act === 'ping') return /[24]$/.test(a.id) !== /[24]$/.test(b.id);
  if (a.act === 'tea') return a.id.replace(/r$/, '') === b.id.replace(/r$/, '');
  if (a.act === 'sit') return range(a, b) < 1.36;
  return true;
}
const isHere = (w: Worker) => !w.route.length && w.visitedAt !== undefined;
function reserved(place: Spot[], target: Point & { id?: string }) {
  return place.some((q) => q.id === target.id || range(q, target) < 0.64);
}
// Small get-togethers share the existing routes and seat reservations. No
// economic role is changed. Picking up a guest supersedes the invitation.
export class Household {
  private groups: Gathering[] = [];
  private duos = new Map<ActivityKey, Duet>();
  private next = 8.24;
  private round = 0;
  private nextJoin = 0;
  private tried?: Spot;
  constructor(private h: House) {}
  has(w: Worker) {
    return this.groups.some((g) => g.workers.includes(w));
  }
  staged(w: Worker) {
    return this.groups.some((g) => !!g.plan && g.workers.includes(w));
  }
  private interrupted(w: Worker) {
    const { h } = this;
    const a = w.actor;
    return (
      h.staff.get(a.role) !== w ||
      (h.g.save.jobs[a.role] || '休息') !== '休息' ||
      !!h.helpers.helpers[a.role] ||
      h.busy(w)
    );
  }
  private available(w: Worker, join: boolean) {
    const { h } = this;
    if (
      this.interrupted(w) ||
      this.has(w) ||
      w.slot === -1 ||
      w.job !== '休息' ||
      (w.visit && w.manual) ||
      w === h.gestureWorker() ||
      h.meet === w.actor.role
    ) return false;
    if (w.visit) {
      if ((w.visit.dish && w.rest > 3) || !isHere(w) || w.visit.act === 'wc' || w.visit.act === 'shower' || (w.visit.act === 'sleep' && w.rest > 5)) return false;
      const duration = h.time - w.visitedAt!;
      if (duration < (join ? 4.1 : 14.6) && w.rest > 3.1) return false;
    }
    return true;
  }
  private volunteers(q: Spot, join: boolean, leader = false) {
    const { h } = this;
    const motive: Activity = q.act;
    const score = (w: Worker) => {
      const likes = interests(h.g.save, w.actor.role);
      const d = range(q, w.actor);
      const interest = likes.indexOf(motive);
      return (
        d * 0.43 +
        (w.visit ? 1.3 : 0) +
        (interest < 0 ? 0 : interest * 0.483 - 3.137) +
        Math.sin(w.index * 3 + this.round) * 1.562
      );
    };
    return Array.from(h.staff.values())
      .filter(
        (w) => this.available(w, join) && (!leader || !mascot(w.actor.role)) && range(q, w.actor) < (join ? 29.4 : 30.8),
      )
      .sort((a, b) => score(a) - score(b));
  }
  private sit(w: Worker, q: Spot) {
    // A duet provides its own cups and cookware. Keep the exact reservation
    // object so clean() can tell whether either partner actually left.
    this.h.arrangeVisit(w, q, 125);
    w.prior = q.id;
  }
  private add(choice: Choice, workers: Worker[], player?: Spot) {
    const { h } = this;
    if (
      workers.some((w, i) => {
        if (w.visit === choice.place[i]) return false;
        const route = h.route(w.actor, choice.place[i]);
        return !route.length || range(route[route.length - 1], choice.place[i]) > 0.064;
      })
    ) return false;
    const invited = workers.map((w, i) => w.visit !== choice.place[i]);
    for (const [i, w] of workers.entries()) if (invited[i]) this.sit(w, choice.place[i]);
    this.groups.push({ ...choice, invited, workers, player, arrival: h.time, duration: 21 + ((this.round * 11) % 17) });
    return true;
  }
  private drop(g: Gathering, leaving?: Worker) {
    this.duos.get(g.key)?.hide();
    for (const [i, w] of g.workers.entries()) {
      if (w.visit !== g.place[i] || w.manual || w.toss) continue;
      // A resident who was already seated before the player remains there.
      if (!g.invited[i]) continue;
      // One person leaving a shared activity shouldn't pull the others
      // out of their chairs. Staged duets need both participants.
      if (leaving && w !== leaving && !g.plan) {
        w.rest = Math.min(w.rest, Math.max(12, g.duration - (this.h.time - (g.start ?? this.h.time))));
        continue;
      }
      if (g.player && isHere(w)) {
        w.rest = 8.6;
        continue;
      }
      w.route = [];
      w.visit = undefined;
      w.rest = 0;
      w.slot = -2;
      w.visitedAt = undefined;
      this.h.places.delete(w.actor.role);
    }
  }
  private clean() {
    const { h } = this;
    this.groups = this.groups.filter((g) => {
      const ok =
        (!g.player || g.player === h.using) &&
        (!g.plan || !h.together.reserved(g.plan.center)) &&
        !g.workers.some((w, i) => this.interrupted(w) || w.visit !== g.place[i] || h.together.reserved(g.place[i])) &&
        (g.start === undefined ? h.time - g.arrival < 34 : h.time - g.start < g.duration);
      if (!ok) this.drop(g);
      return ok;
    });
  }
  release(worker: Worker) {
    this.groups = this.groups.filter((g) => {
      if (!g.workers.includes(worker)) return true;
      this.drop(g, worker);
      return false;
    });
  }
  reset() {
    this.groups.forEach((g) => this.drop(g));
    this.groups = [];
    this.next = this.h.time + 8.24;
    this.tried = undefined;
  }
  // Reopening the menu should not interrupt a conversation. Only retire a
  // reservation when the actual furniture changed underneath its occupants.
  retain(w: Worker) {
    const q = w.visit;
    if (!q || !this.has(w)) return false;
    return (
      this.h.free(q.x, q.z) &&
      (q.id.startsWith('windowGuest') ||
        this.h.choices.some((v) => v.id === q.id && v.act === q.act && range(q, v) < 0.01 && v.yaw === q.yaw))
    );
  }
  private join() {
    const { h } = this;
    const q = h.using;
    if (!q) {
      this.tried = undefined;
      return;
    }
    const key = common(q);
    if (h.seats.curated || !key || q === this.tried || h.time - h.startedUsing < 1.67 || h.time < this.nextJoin) return;
    this.nextJoin = h.time + 2.1;
    if (h.time - h.startedUsing > 15) {
      this.tried = q;
      return;
    }
    const options = h.choices
      .filter((b) => matches(q, b) && !h.together.reserved(b) && h.seats.compatible(b))
      .sort((a, b) => range(a, q) - range(b, q));
    const crew = Array.from(h.staff.values());
    for (const b of options) {
      const w = crew.find((v) => v.visit?.id === b.id);
      if (w && !this.interrupted(w) && !this.has(w) && w.visit && this.add({ key, place: [w.visit] }, [w], q)) {
        this.tried = q;
        return;
      }
    }
    for (const b of options) {
      if (crew.some((w) => w.visit?.id === b.id)) continue;
      const guest = this.volunteers(b, true, key === 'ping' || key === 'pool').find(w => h.availableFor(w, b));
      if (guest && this.add({ key, place: [b] }, [guest], q)) {
        this.tried = q;
        return;
      }
    }
  }
  private propose() {
    const { h } = this;
    const crew = Array.from(h.staff.values());
    const choices: Choice[] = [];
    const floor = plans(h.g.save);
    // Only the named working places need an alternative pose. The others
    // retain the same animation clock, channel and equipment as a solo guest.
    for (const key of ['drinks', 'supper', 'lights'] as const) {
      const plan = floor.find((s) => s.key === key);
      if (!plan) continue;
      const place: Spot[] = plan.seats.map((q, i) => ({
        ...q,
        id: plan.hold[i] || `windowGuest-${key}-${i}`,
        yaw: plan.yaw,
        act: key === 'drinks' ? 'drink' : key === 'supper' ? 'cook' : 'look',
        label: lines[key][0],
      }));
      if (place.every((q) => h.free(q.x, q.z))) choices.push({ key, plan, place });
    }
    const present = h.choices.filter(
      (q) => !h.together.reserved(q) && common(q) && !crew.some((w) => w.visit?.id === q.id),
    );
    for (const key of ['tea', 'film', 'chat', 'dance', 'pool', 'ping', 'pc'] as const) {
      const free = present.filter((q) => common(q) === key);
      const first = free.find((q) => free.some((r) => matches(q, r)));
      if (first) choices.push({ key, place: [first, free.find((q) => matches(first, q))!] });
    }
    const preferred = ['drinks', 'supper', 'tea', 'film', 'lights', 'chat', 'dance', 'ping', 'pool', 'pc'] as const;
    const rank = (q: Choice) => (preferred.indexOf(q.key) - this.round + preferred.length) % preferred.length;
    for (const choice of choices.sort((a, b) => rank(a) - rank(b))) {
      const { key, place } = choice;
      if (
        this.groups.some((g) => g.key === key) ||
        (h.using && h.seats.curated && common(h.using) === key) ||
        place.some((q) => h.together.reserved(q) || range(q, h.player) < 1.1) ||
        (h.using && reserved(place, h.using)) ||
        crew.some((w) => w.visit && reserved(place, w.visit))
      ) continue;
      const first = this.volunteers(
        place[0],
        false,
        key === 'supper' || key === 'drinks' || key === 'pool' || key === 'ping' || key === 'pc',
      )[0];
      if (!first) continue;
      const second = this.volunteers(place[1], false, key === 'ping' || key === 'pool').find((w) => w !== first);
      if (!second) continue;
      const guests = [first, second];
      if (key === 'ping' && !h.using?.id.startsWith('ping')) {
        const sidelines = present.filter(q => q.id === 'ping3' || q.id === 'ping4');
        const bench = this.volunteers(place[0], false, true).filter(w => !guests.includes(w));
        if (sidelines.length === 2 && bench.length >= 2 && sidelines.every(q => !place.includes(q) && range(q, h.player) > 1.1)) {
          guests.push(...bench.slice(0, 2));
          place.push(...sidelines);
        }
      }
      if ((key === 'film' || key === 'dance') && (!h.using || common(h.using) !== key)) {
        const others = present.filter(q => common(q) === key && !place.includes(q) && range(q, h.player) > 1.1);
        for (const q of others) {
          if (guests.length >= 4 || crew.some(w => w.visit && reserved([q], w.visit))) continue;
          const extra = this.volunteers(q, false).find(w => !guests.includes(w) && h.availableFor(w, q));
          if (!extra) break;
          guests.push(extra);
          place.push(q);
        }
      }
      if (!this.add(choice, guests)) continue;
      this.round = (preferred.indexOf(key) + 1) % preferred.length;
      return true;
    }
    return false;
  }
  tick() {
    const { h } = this;
    this.clean();
    if (h.decor.pick >= 0 || h.together.pending || h.spar?.manual || h.meet) return;
    this.join();
    if (h.time < this.next || h.staff.size < 2 || h.together.active) return;
    const count = this.groups.length;
    const ok = count < Math.min(3, Math.ceil(h.staff.size / 9)) && this.propose();
    this.next = h.time + (ok ? 10.8 + this.round * 0.59 : 3.77);
  }
  pose() {
    this.clean();
    const { h } = this;
    for (const g of this.groups) {
      const { workers, key, plan, player } = g;
      if (!workers.every(isHere)) {
        for (const w of workers) {
          if (!isHere(w)) continue;
          const other = workers.find((r) => r !== w);
          if (other) w.puppet.turn('Head', 0.025, clamp(-delta(w.actor.yaw, angle(w.actor, other.actor)), -0.51, 0.51));
        }
        continue;
      }
      if (g.start === undefined && key === 'film' && h.g.save.homeTech.tv) {
        // Stay for the rest of the feature, including the score screen.
        const { tv } = h.games;
        g.duration = Math.max(g.duration, Math.min(62, tv.duration - tv.time + 3.3));
      }
      g.start ??= h.time;
      const t = h.time - g.start;
      if (plan) {
        let duo = this.duos.get(key);
        if (!duo) {
          duo = new Duet(h.scene);
          this.duos.set(key, duo);
        }
        const [a, b] = workers;
        const action = 2.63 + Math.floor((t - 2.63) / 8.14) * 8.14;
        duo.pose(a.puppet, b.puppet, plan, t, action, 0);
        continue;
      }
      if (key === 'pool' || key === 'ping' || key === 'dance' || key === 'film' || key === 'pc') continue;
      const pair = player ? [workers[0].puppet, h.puppet] : workers.map((w) => w.puppet);
      for (const [i, b] of pair.entries()) {
        const o = pair[1 - i];
        const from = b.root.position;
        const to = o.root.position;
        const gaze = clamp(-delta(Math.PI - b.root.rotation.y, angle(from, to)), -0.631, 0.631);
        const nod = 0.064 * Math.sin(t * 4.861 + i);
        const when = Math.sin(t * 0.71 + i * 0.618);
        const focus = (key === 'chat' ? 0.87 : 0.52) + 0.29 * when;
        if (mascot(b.role)) b.pivot.rotation.y += gaze * focus;
        else {
          b.turn('Spine', 0.071 * focus, 0.232 * gaze * focus);
          b.turn('Head', nod * focus, gaze * focus, 0.026 * when);
        }
      }
    }
  }
  speech(w: Worker) {
    const offer = this.h.offers.suggested(w);
    if (offer) return offer.line;
    const g = this.groups.find((group) => group.workers.includes(w));
    if (!g || g.start === undefined) return '';
    const age = this.h.time - g.start;
    if (age < 3.44 && w === g.workers[0]) return lines[g.key][1];
    if (age > 3.57 && age < 6.87 && w === g.workers[1]) return lines[g.key][2];
    return '';
  }
  label(w: Worker) {
    const g = this.groups.find((group) => group.workers.includes(w));
    if (!g) return '';
    const words = lines[g.key];
    if (g.start === undefined) return isHere(w) ? '等同伴' : words[0];
    return words[0];
  }
  text() {
    return this.groups.map((g) => ({
      key: g.key,
      workers: g.workers.map((w) => w.actor.role),
      player: !!g.player,
      place: g.place.map((q) => q.id),
      elapsed: g.start === undefined ? -1 : this.h.time - g.start,
    }));
  }
}
