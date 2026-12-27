import type { House, Worker } from './house';
import type { Spot } from './loft';
import { suiTeam, type Role } from './entity';
import { mealPose } from './meal-pose';
import { activityPose } from './life-pose';
import { flushFace, urgency } from './dinner-pose';
import { cookTime, eatHere, mealTempo } from './supper';
import { validMeal, favourites, dishes } from './provisions';
import { angle, clamp, delta, range, point, type Point } from './world';

type Beat = '尝辣' | '等大家' | '排队' | '进隔间' | '使用隔间' | '缓过来了';
type Guest = {
  w: Worker; n: number; beat: Beat; since: number; here?: number; at: Point; spot?: Spot;
};
type Rush = {
  queue: Guest[]; dish: number; start: number; manual: boolean; first?: number; next?: number; release?: number;
};
const hurry = ['谁说微辣的！', '还有人吗……', '我的肚子，咕噜咕噜。', '我不行了……', '快一点，拜托啦！', '下次我要清汤！'];
const spicy = ['就一小勺嘛。', '闻着还挺香？', '给我留一口！', '我超会吃辣的！', '真的这么辣吗？'];
const after = ['呼……我活过来了！', '下回只点可乐。', '还是椰子鸡好。', '这回真的服了。'];
const isHot = (n: number) => n === 3 || n === 5 || n === 7;
const ready = (w: Worker) => !w.route.length && w.visitedAt !== undefined && validMeal(w.visit?.dish);
const flavour = (r: Role, id: number) => {
  if (suiTeam.includes(r)) {
    if (id === 6) return ['外卖到了，猜我点了什么？', '怎么只有一杯可乐？', '对呀！光是可乐就很快乐。'];
    if (id === 7) return ['蛋炒饭，一粒一粒的！', '你炒的？看起来好专业。', '刚才翻锅，少了一半。'];
    if (id === 5) return ['藏了一只麦辣鸡翅。', '左手那只？', '糟糕，藏错手了！'];
    if (id === 4) return ['看！这杯全是果肉！', '吸管都堵住了。', '借我把勺子。'];
    if (id === 1) return ['谁拿了最后一只蛋挞？', '你嘴边还粘着酥皮呢。', '……我先去照个镜子。'];
  }
  if (r === 'shiori' || r === 'otter') {
    if (id === 2) return ['喝口汤，猜猜我加了什么？', '闻起来好甜，椰子？', '还有偷偷藏起来的马蹄。'];
    if (id === 3) return ['酸笋味都飘进鸡汤了。', '那我坐远一点？', '别走，分我一筷子。'];
  }
  if (r === 'nana' && id === 3) return ['小料我只加了一样。', '这一整碗腐竹都快溢出来了！', '我说的是种类嘛。'];
  if (r === 'rhea' && id === 1) return ['趁热，给你留了一个蛋挞。', '真的只剩一个了？', '我的那份，一人一半。'];
  if (r === 'nailv' && id === 4) return ['这杯果茶有点眼熟。', '我让店员换成了绿茶底。', '好，我宣布这杯归我。'];
  return [
    [],
    ['趁热咬一口。', '哎，烫烫烫！', '我给你吹吹。'],
    ['最后一勺汤了！', '两个人怎么分？', '再加颗椰子。'],
    ['汤底留一点。', '还没吃够吗？', '明天想拿它煮面。'],
    ['这块柠檬给你。', '好酸呀！', '你还真咬了啊？'],
    ['鸡翅拿在手里太烫了。', '我帮你拿。', '你怎么就剩根骨头了！'],
    ['可乐可以续杯吗？', '你看我像饮料机吗？', '那我拿个空杯来试试。'],
    ['多炒了一份，谁要？', '锅底焦的那块归我！', '行，锅也归你洗。'],
    ['刚才冰箱里还有两根。', '你怎么拿了两根？', '因为有一根是给你的。'],
  ][id];
};

type Conversation = {
  host: Worker;
  guest?: Worker;
  line: string[];
  begin: number;
  dish: number;
  seat: Spot;
  otherSeat?: Spot;
  answered?: boolean;
};
const stillSeated = (s: Conversation) => s.host.visit === s.seat && s.guest?.visit === s.otherSeat;
const singleLine = [
  '', '蛋挞先给你，刚出炉的最好吃。', '等你喝完热汤，我再去盛一碗。',
  '嘘……最后那块腐竹是我留给你的。', '这杯给你，多加了两片柠檬。',
  '猜猜看，我把最后一只鸡翅藏哪儿啦？', '只点一杯冰可乐，也是种快乐。',
  '米饭炒成功了，锅还是得交给你洗。', '冰箱里给你留了一根雪糕，记得拿！',
];
export class TableStories {
  private story?: Conversation;
  private rush?: Rush;
  private again = 0;
  private next = 0;
  private inspect = 0;
  private served = new WeakMap<Spot, number>();
  private spicyMeals = 0;
  private finished = 0;
  constructor(private h: House) {}
  get canSpice() {
    return !!this.h.staff.size && this.h.choices.some((q) => q.act === 'wc');
  }
  get active() { return !!this.rush; }
  get cooldown() {
    return Math.max(this.rush ? 1 : 0, Math.ceil(this.again - this.h.time));
  }
  has(w: Worker) {
    return !!this.rush?.queue.some((e) => e.w === w);
  }
  release(w: Worker) {
    if (this.story?.host === w || this.story?.guest === w) this.story = undefined;
    const s = this.rush;
    if (!s) return;
    const j = s.queue.findIndex((g) => g.w === w);
    if (j < 0) return;
    s.queue.splice(j, 1);
    flushFace(w.puppet, 0, false, 0);
    if (!s.queue.length) {
      this.again = this.h.time + (s.manual ? 35 : 124);
      this.rush = undefined;
    }
  }
  reset() {
    this.story = undefined;
    const queue = this.rush?.queue || [];
    this.rush = undefined;
    for (const { w } of queue) {
      flushFace(w.puppet, 0, false, 0);
      this.h.dismiss(w);
    }
    this.next = this.h.time + 2;
    this.spicyMeals = 0;
  }
  private notice() {
    const { h } = this;
    const guests = Array.from(h.staff.values()).filter((w) => ready(w) && !h.busy(w) && !h.social.has(w) &&
      h.time - w.visitedAt! - (w.visit?.served || 0) - cookTime(w.visit!) >= 3.19);
    const player = h.using && eatHere(h.using) && validMeal(h.using.dish) && h.time - h.startedUsing - (h.using.served || 0) >= 2.43
      ? h.using : undefined;
    const meals = guests.filter((w) => this.served.get(w.visit!) !== (w.visit?.served || 0));
    const ordered = player && this.served.get(player) !== (player.served || 0);
    if (ordered) this.served.set(player, player.served || 0);
    for (const w of meals) {
      const q = w.visit!;
      this.served.set(q, q.served || 0);
      if (!w.manual && isHot(q.dish!) && q.act === 'dine' && !player && this.canSpice && !this.cooldown &&
        guests.some((v) => v !== w && v.visit?.act === 'dine' && !v.manual)) {
        // The accidental extra spoonful is rare and independent of combat RNG.
        this.spicyMeals++;
        if ((this.spicyMeals + h.g.save.runs) % 5 === 0) {
          this.start(q, false);
          return;
        }
      }
    }
    const first = ordered ? player : meals[0]?.visit;
    if (!first) return;
    const id = first.dish!;
    const nearby = guests.filter((w) => range(w.visit!, first) < 4.36);
    const speaking = nearby.find((w) => favourites(w.actor.role).includes(id)) || nearby[0];
    if (!speaking) {
      // Someone may still be on their way to a reserved chair.
      if (ordered) this.served.delete(player);
      return;
    }
    const listening = nearby.find((w) => w !== speaking);
    const close = range(h.player, first) < 4.3;
    if (!listening && !close) {
      this.served.delete(first);
      return;
    }
    const line = flavour(speaking.actor.role, id);
    this.story = {
      host: speaking,
      guest: listening,
      dish: id,
      line: listening || player ? line : [singleLine[id]],
      begin: h.time,
      seat: speaking.visit!,
      otherSeat: listening?.visit,
    };
    this.next = h.time + 13.1;
  }
  private free(q: Point, taken: Point[]) {
    const { h } = this;
    return h.free(q.x, q.z) && taken.every((p) => range(q, p) > 0.706) && range(h.player, q) > 0.575 &&
      Array.from(h.places.values()).every((p) => range(q, p) > 0.602);
  }
  private start(source: Spot, manual: boolean) {
    const { h } = this;
    const id = source.dish;
    if (!this.canSpice || this.cooldown || !id || !isHot(id)) return;
    const home = source.x < 17;
    const prefer = (w: Worker) => (w.visit?.act === 'dine' ? -130 : 0) + range(w.actor, source) -
      (favourites(w.actor.role).includes(id) ? 6.8 : 0);
    const guests = Array.from(h.staff.values()).filter((w) => !h.busy(w) && !h.social.has(w) && w !== h.gestureWorker() &&
      (w.visit?.act === 'dine' || (!w.manual && !['sleep', 'shower', 'wc', 'soak', 'pc', 'sit'].includes(w.visit?.act || ''))) &&
      (manual || (w.visit?.act === 'dine' && !w.manual && ready(w)))).sort((a, b) => prefer(a) - prefer(b));
    const picked: Guest[] = [];
    // A cook can share in the downstairs kitchen even before buying a table.
    // Let the extra guests cluster at the opposite end first, so a standing
    // taster doesn't obscure the host in the dining chair's side view.
    const points = home
      ? [[-2.34, 2.83], [-1.11, 2.74], [-3.48, 2.61], [-1.63, 1.62], [-3.013, 1.48]]
      : [[42.04, 3.42], [46.06, 3.54], [42.13, 2.44], [45.93, 2.37], [42.094, 1.48], [45.97, 1.48]];
    if (source.act === 'dine') points.sort(([x], [y]) => (source.x < 44 ? y - x : x - y));
    for (const w of guests) {
      if (picked.length >= 5) break;
      const seat = !home && w.visit?.act === 'dine' ? w.visit : undefined;
      let at: Point | undefined = seat;
      let path: Point[] = [];
      if (seat) path = h.route(w.actor, at!);
      else {
        for (const [x, z] of points) {
          const p = point(x, z);
          if (!this.free(p, picked.map((g) => g.at))) continue;
          path = h.route(w.actor, p);
          if (path.length && range(path[path.length - 1], p) < 0.078) {
            at = p;
            break;
          }
        }
      }
      if (!at || (!path.length && range(w.actor, at) > 0.13)) continue;
      h.dismiss(w);
      w.route = path;
      w.manual = true;
      w.rest = 40;
      if (seat) {
        w.visit = { ...seat, dish: id, served: 0 };
        w.visitedAt = !path.length ? h.time : undefined;
      }
      h.places.set(w.actor.role, at);
      picked.push({ w, n: picked.length, beat: '尝辣', since: h.time, at, spot: w.visit });
    }
    if (!picked.length) {
      if (manual) h.say('大家都在忙，辣椒酱先放桌上吧。');
      return;
    }
    this.story = undefined;
    this.rush = { queue: picked, dish: id, start: h.time, manual };
    if (manual) h.say(`${dishes[id].name}加了魔鬼辣，喊了 ${picked.length} 人一起尝。`);
  }
  spicy() {
    const { h } = this;
    if (h.using && h.canEat) this.start(h.using, true);
  }
  private move(g: Guest, q: Point, beat: Beat) {
    const { h } = this;
    const { w } = g;
    const path = h.route(w.actor, q);
    if (range(w.actor, q) > 0.073 && (!path.length || range(path[path.length - 1], q) > 0.087)) return false;
    w.route = path;
    w.visit = undefined;
    w.visitedAt = undefined;
    g.at = q;
    g.spot = undefined;
    g.beat = beat;
    g.here = undefined;
    g.since = h.time;
    h.places.set(w.actor.role, q);
    return true;
  }
  private wait(g: Guest, i: number) {
    const { h } = this;
    const x = 41.962 + Math.min(i, 1) * 0.03 + 0.904 * Math.max(0, i - 1);
    const z = -2.85 + Math.min(i, 1) * 0.89;
    if (g.beat === '排队' && Math.hypot(x - g.at.x, z - g.at.z) < 0.035) return true;
    const targets = [point(x, z), point(x + 0.4, z + 0.36), point(x - 0.42, z), point(x, z + 0.71)];
    for (const q of targets) {
      if (!h.free(q.x, q.z) ||
        Array.from(h.places.entries()).some(([r, p]) => r !== g.w.actor.role && range(q, p) < 0.708)) continue;
      if (range(q, g.at) < 0.035) return true;
      if (this.move(g, q, '排队')) return true;
    }
    return false;
  }
  private seatNext(s: Rush) {
    const { h } = this;
    if ((s.next || 0) > h.time) return;
    const first = s.queue.find((g) => g.beat === '排队');
    if (!first || first.here === undefined) return;
    if (s.first === undefined) {
      s.first = h.time;
      if (s.manual || range(h.player, first.w.actor) < 5) h.say('肚子咕噜咕噜的……谁还要用洗手间？');
      return;
    }
    if (h.time - s.first < 3.37) return;
    const choices = h.choices.filter((q) => q.act === 'wc' && h.availableFor(first.w, q) &&
      !Array.from(h.staff.values()).some((v) => v.visit?.id === q.id));
    for (const spot of choices) {
      if (!this.move(first, spot, '进隔间')) continue;
      first.spot = spot;
      first.w.visit = spot;
      s.next = h.time + 1.64;
      break;
    }
  }
  private finish(g: Guest) {
    const { h } = this;
    const { w } = g;
    h.dismiss(w);
    this.finished++;
    w.rest = 0.74;
  }
  tick() {
    const { h } = this;
    const s = this.rush;
    const { story } = this;
    if (story) {
      const t = h.time - story.begin;
      if (!stillSeated(story) || t > story.line.length * 3.07 ||
        (!story.guest && range(story.host.actor, h.player) > 4.6)) this.story = undefined;
      else if (!story.guest && story.line.length === 3 && !story.answered && t > 3.07) {
        if (h.using && h.canEat && h.ttl <= 0) h.say(`你\u3000「${story.line[1]}」`);
        else this.story = undefined;
        story.answered = true;
      }
    }
    if (!s) {
      if (!this.story && h.time >= this.next && h.time >= this.inspect) {
        this.inspect = h.time + 0.42;
        this.notice();
      }
      return;
    }
    let place = 0;
    let allReady = true;
    let firstTaster = Infinity;
    for (const g of [...s.queue]) {
      const { w } = g;
      if (w.visit && g.spot && w.visit.id === g.spot.id) g.spot = w.visit;
      if (h.staff.get(w.actor.role) !== w || h.time - s.start > 107 || w.visit !== g.spot) {
        this.finish(g);
        continue;
      }
      if (!w.route.length && g.here === undefined) {
        if (range(w.actor, g.at) > 0.17) {
          this.finish(g);
          continue;
        }
        g.here = h.time;
        w.visitedAt = h.time;
      }
      const age = h.time - (g.here ?? h.time);
      if (g.beat === '尝辣') {
        allReady = false;
        if (age > 3.44) g.beat = '等大家';
      }
      if (g.beat === '等大家') {
        firstTaster = Math.min(firstTaster, g.here!);
        if (s.release !== undefined && h.time > s.release + g.n * 0.264 && !this.wait(g, place)) this.finish(g);
      }
      if (g.beat === '排队') {
        this.wait(g, place++);
      } else if (g.beat === '进隔间' && g.here !== undefined) {
        g.beat = '使用隔间';
      } else if (g.beat === '使用隔间' && age > 6.28 + 0.57 * (g.n % 3)) {
        const exit = [point(g.at.x - 0.35, -1.171), point(g.at.x, -0.817), point(g.at.x + 0.86, -0.84)];
        if (!exit.some((p) => h.free(p.x, p.z) && this.move(g, p, '缓过来了'))) this.finish(g);
      } else if (g.beat === '缓过来了' && age > 2.34) this.finish(g);
    }
    if (s.release === undefined && (allReady || h.time - firstTaster > 9.8)) {
      s.release = h.time + 0.743;
      if (s.manual || s.queue.some((g) => range(g.w.actor, h.player) < 5.8)) h.say('哎哟……肚子疼！快去洗手间！');
    }
    this.seatNext(s);
  }
  update(w: Worker, dt: number) {
    const s = this.rush;
    const g = s?.queue.find((r) => r.w === w);
    if (!s || !g) return false;
    const { h } = this;
    const { actor: a, puppet: b } = w;
    if (w.route.length) h.walkRoute(w, dt, g.beat === '缓过来了' ? 1.63 : 3.404);
    else {
      a.pace = 0;
      const yaw = g.spot?.yaw ?? (g.beat === '排队' ? angle(a, point(41.77, -4.1)) : angle(a, h.player));
      a.yaw += clamp(delta(a.yaw, yaw), -dt * 7.3, dt * 7.3);
    }
    a.act = 'idle';
    b.update(a, h.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (w.route.length) return true;
    const age = h.time - (g.here ?? h.time);
    if (g.spot) activityPose(b, g.spot, h.time, age);
    else if (g.beat === '尝辣') mealPose(b, s.dish, Math.min(1, age / 3.41), age, undefined, true);
    return true;
  }
  pose() {
    const { h } = this;
    if (this.rush) for (const g of this.rush.queue) {
      const t = h.time - g.since;
      const b = g.w.puppet;
      const uncomfortable = g.beat === '排队' || g.beat === '进隔间';
      if (uncomfortable) urgency(b, t, !!g.w.route.length, g.n);
      const flush = g.beat === '等大家' ? 0.61 : uncomfortable ? 0.914 : 0;
      flushFace(b, flush, uncomfortable, h.time + g.n * 0.392);
    }
    // An NPC can finish eating or join a group in updateWorker(), between
    // the conversation clock and this frame's final pose.
    if (this.story && !stillSeated(this.story)) this.story = undefined;
    if (this.story) {
      const a = this.story.host;
      const t = h.time - this.story.begin;
      const answer = t > 3.07 && t < 6.15;
      const other = answer && this.story.guest ? this.story.guest : a;
      if (ready(other)) {
        const b = other.puppet;
        const q = other.visit!;
        const age = h.time - other.visitedAt! - (q.served || 0) - cookTime(q);
        const phase = (age / mealTempo(q.dish!)) % 1;
        // Turn to exchange a line between bites. Keep the lips aligned
        // with the actual food while the cup or chopsticks are lifted.
        const free = clamp(Math.max(0.4 - phase, phase - 0.795) * 5.5, 0, 1);
        const listener = other === a ? this.story.otherSeat || h.player : this.story.seat;
        const turn = clamp(delta(q.yaw, angle(q, listener)), -0.524, 0.524);
        b.turn('Head', -0.031 + Math.cos(t * 5.87) * 0.133, turn, Math.sin(t * 2.97) * 0.098, 0.86 * free);
      }
    }
  }
  speech(w: Worker) {
    const { h } = this;
    const g = this.rush?.queue.find((e) => e.w === w);
    if (g) {
      const age = h.time - (g.here ?? h.time);
      if (g.beat === '尝辣' && !w.route.length && age < 2.7) {
        if (w.actor.role === 'nana') return '我有螺蛳粉经验！';
        if (w.actor.role === 'shiori') return '比椰子鸡辣一点点？';
        if (suiTeam.includes(w.actor.role)) return '可乐呢？我得有可乐！';
        return spicy[g.n % spicy.length];
      }
      if (g.beat === '等大家') return ['等等……这后劲！', '辣到冒汗了。', '肚子有点疼……'][g.n % 3];
      if (g.beat === '排队') {
        if (w.actor.role === 'nana' && age < 3) return '怎么比螺蛳粉辣这么多！';
        if (suiTeam.includes(w.actor.role) && age < 3) return '可乐救不了我了……';
        return hurry[(g.n + Math.floor(age / 3.7)) % hurry.length];
      }
      if (g.beat === '缓过来了') return after[g.n % after.length];
      return '';
    }
    const s = this.story;
    if (!s) return '';
    const k = Math.floor((h.time - s.begin) / 3.07);
    if (k === 1 && !s.guest) return '';
    return w === (k === 1 ? s.guest : s.host) ? s.line[k] || '' : '';
  }
  label(w: Worker) {
    const g = this.rush?.queue.find((e) => e.w === w);
    if (g) return g.beat === '尝辣' && w.route.length ? '去尝辣' : g.beat;
    return '';
  }
  text() {
    const s = this.story;
    return {
      spicy: !!this.rush,
      wait: this.cooldown,
      queue: this.rush?.queue.map((g) => ({ role: g.w.actor.role, beat: g.beat, stall: g.spot?.id, x: g.at.x, z: g.at.z })),
      conversation: s && { host: s.host.actor.role, guest: s.guest?.actor.role, dish: s.dish },
      returned: this.finished,
    };
  }
}
