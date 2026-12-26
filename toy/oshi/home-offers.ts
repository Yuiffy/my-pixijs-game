import { MathUtils } from 'three';
import { plans, chapters, known, type Story } from './home-stories';
import { interests } from './pastimes';
import { type Activity } from './loft';
import type { House, Worker } from './house';
import { mascot } from './crew';
import { angle, clamp, delta, range, point } from './world';
import { grip } from './home-grip';

const ideas: Partial<Record<Activity, Story>> = {
  sit: 'film',
  sleep: 'pillow',
  look: 'lights',
  drink: 'drinks',
  cook: 'supper',
  dance: 'duet',
  read: 'reading',
  tea: 'tea',
  frame: 'portrait',
  paint: 'muse',
  swing: 'breeze',
  garden: 'portrait',
  pet: 'hug',
  feed: 'drinks',
  wheel: 'sway',
  pole: 'sway',
  cat: 'hug',
  wardrobe: 'hug',
  dry: 'lights',
  ping: 'sway',
  spar: 'sway',
  pool: 'lean',
  pc: 'film',
};
const dialogue: Record<Story, [string, string]> = {
  breeze: ['能帮我推一下秋千吗？', '还想再荡一次秋千。'],
  muse: ['我来当你的模特吧。', '上次那幅画，再画个不同的我？'],
  cakes: ['一起分块蛋糕？', '上次的桂花蛋糕，又买到了！'],
  hug: ['过来，给你个拥抱。', '上次那个拥抱，还算数吗？'],
  sway: ['教我跳两步，好不好？', '上次那个转圈，再来一次？'],
  drinks: ['窗边坐坐？我泡了茶。', '还喝上次的桂花茶吗？'],
  supper: ['饿了没？来帮我切点菜吧。', '今晚还照上回那样做吗？'],
  pillow: ['忙了一天，靠我这儿歇会儿？', '这回换我给你当枕头？'],
  lean: ['沙发那边空着，去坐一会儿？', '还是那个老位置，去吗？'],
  film: ['一起看个片子？', '上次没看完的那集，继续？'],
  lights: ['想跟你去阳台放烟花。', '去阳台看看？我还想许个愿。'],
  duet: ['一起排个双人舞？', '上次的舞步还记得吗？'],
  tea: ['陪我试试这壶新茶？', '今天换种茶叶，好不好？'],
  portrait: ['光线正好，合张影吧？', '再拍一张吧，这次换个姿势。'],
  reading: ['这本书很有意思，一起看？', '上次的故事还差个结尾呢。'],
};
const echoes: Record<Story, string> = {
  hug: '回来啦，今天也抱一下？',
  drinks: '桂花茶刚泡好，闻到了吗？',
  supper: '回来啦，今天换我掌勺！',
  pillow: '累了就过来，借你靠一会儿。',
  sway: '上回的转圈，我学会了！',
  lean: '沙发那边，给你留了位置。',
  film: '你回来啦！刚好一起看下一集。',
  lights: '还记得那朵像糖的烟花吗？',
  duet: '上回的舞，我又练了两遍。',
  tea: '回来得正好，茶还热着呢。',
  portrait: '那天拍合影的地方，还想再去。',
  reading: '你回来啦！书签还夹在那一页。',
  cakes: '留了最后一块蛋糕，等你呢。',
  breeze: '回来啦！这次我扶着秋千。',
  muse: '那天的画，我还想再看看。',
};
export type Offer = { key: Story; line: string };
// Pick a follow-up while both people are still together. The itinerary
// lasts for one continuous visit only. It's separate from the public plaza.
const pairs: Record<Story, Story[]> = {
  hug: ['sway', 'drinks', 'lean'],
  supper: ['cakes', 'tea', 'drinks'],
  drinks: ['supper', 'portrait', 'lights'],
  cakes: ['lean', 'tea', 'film'],
  lean: ['film', 'reading', 'pillow'],
  sway: ['duet', 'breeze', 'hug'],
  duet: ['drinks', 'tea', 'sway'],
  muse: ['portrait', 'breeze', 'tea'],
  lights: ['portrait', 'hug', 'film'],
  portrait: ['lights', 'muse', 'sway'],
  tea: ['breeze', 'muse', 'reading'],
  breeze: ['muse', 'lights', 'drinks'],
  film: ['lean', 'cakes', 'reading'],
  reading: ['pillow', 'hug', 'drinks'],
  pillow: ['reading', 'hug', 'tea'],
};
const replies: Partial<Record<Story, Partial<Record<Story, string>>>> = {
  hug: { sway: '就这样，陪我慢慢转一圈？', lean: '挨着坐会儿吧，沙发那边。' },
  supper: {
    cakes: '留了点肚子吗？还有一份桂花蛋糕。',
    tea: '我去煮壶茶，陪我坐坐？',
    drinks: '吃饱啦，去窗边喝一杯？',
  },
  cakes: { lean: '吃饱了，借你的肩膀靠一下？', tea: '桂花味的，配点茶刚刚好。' },
  duet: { drinks: '跳得有点热了，一起喝点东西？', tea: '跳累了，歇一歇，喝口茶？' },
  lights: { portrait: '趁桥上的灯还亮着，拍张合影吧。', hug: '江边有点凉，抱一会儿好吗？' },
  portrait: { lights: '正好在阳台上，我们放朵烟花吧。', muse: '照片有了，想看看你画的我。' },
  muse: { portrait: '刚刚只有我，这次合照要有你。' },
  reading: { pillow: '有点困了，借你的膝盖枕一会儿。' },
  pillow: { reading: '枕头边上有本书，念给我听吧。' },
  sway: { duet: '换我领舞吧，去镜子前面？' },
  drinks: { portrait: '先把杯子放下，咱们一起拍张照吧？' },
};
export function followUp(h: House, w: Worker, current: Story, trail: Story[]): Offer {
  const { save } = h.g;
  const { role } = w.actor;
  const likes = interests(save, role).map((a) => ideas[a]);
  const link = pairs[current];
  const sky: Story = (['portrait', 'breeze', 'lights', 'tea'] as const)[save.homeSky] || 'drinks';
  const pool = plans(save).filter(
    (p) => p.key !== current && (!(p.prop || p.tea) || p.seats.every((a) => h.free(a.x, a.z))),
  );
  let best = -Infinity;
  let key: Story = 'hug';
  for (const p of pool) {
    const i = link.indexOf(p.key);
    const j = likes.indexOf(p.key);
    const seen = trail.indexOf(p.key);
    // After all available activities have been visited, favour older ones.
    const score =
      (i < 0 ? 0 : 10 - i * 2) +
      (j < 0 ? 0 : 8 - j * 1.65) +
      (sky === p.key ? 3 : 0) +
      (known(save, role, p.key) ? 0 : 5) -
      (seen < 0 ? 0 : 32 + seen * 2) -
      Math.min(3, range(h.player, p.center) / 14);
    if (score > best) {
      key = p.key;
      best = score;
    }
  }
  const line =
    mascot(role) && key === 'supper'
      ? '小锅子里有什么好吃的？'
      : mascot(role) && key === 'pillow'
        ? '想挨着你打个盹儿。'
        : replies[current]?.[key] || dialogue[key][known(save, role, key) ? 1 : 0];
  return { key, line };
}
// A passing suggestion never takes control, starts a date or changes a job.
export class Offers {
  private doorAt = -Infinity;
  private visitor?: { worker: Worker; line: string; start: number; until: number };
  enter(now: number) {
    this.reset();
    this.visitor = undefined;
    this.doorAt = now + 0.42;
  }
  hello(w: Worker) {
    return this.visitor?.worker === w ? this.visitor.line : undefined;
  }
  welcome() {
    const v = this.visitor;
    return v ? { role: v.worker.actor.role, line: v.line } : undefined;
  }
  private atDoor(h: House) {
    const now = h.time;
    const p = h.player;
    const { save } = h.g;
    const eligible = (w: Worker) => {
      const a = w.actor;
      return (
        h.staff.get(a.role) === w &&
        w.job === '休息' &&
        save.jobs[a.role] === '休息' &&
        !h.helpers.helpers[a.role] &&
        w.slot >= 0 &&
        !w.rest &&
        !w.visit &&
        !w.toss &&
        !h.petting(w) &&
        !h.social.has(w) &&
        !h.spar?.has(a) &&
        !h.finish?.has(a) &&
        range(p, a) < 4.14 &&
        Math.abs(delta(h.g.yaw, angle(p, a))) < 1.341
      );
    };
    if (this.visitor) {
      const { worker: w, until } = this.visitor;
      if (now > until || !eligible(w) || p.pace > 1.32) this.visitor = undefined;
      return;
    }
    if (now < this.doorAt || now - this.doorAt > 1.4 || p.pace > 0.15 || p.jumping || h.resident || this.live) return;
    const last = save.lastEvening;
    const w = Array.from(h.staff.values()).find((guest) => !guest.route.length && eligible(guest));
    if (!w) return;
    this.doorAt = -Infinity;
    const { actor: a } = w;
    const { role } = a;
    // Only walk the last few steps if there is room. Never pull a worker off a job.
    if (last?.role === role && range(a, p) > 2.42) {
      const dest = point(p.x + (a.x < p.x ? -1.01 : 1.01), p.z - 1.121);
      if (h.free(dest.x, dest.z) && Array.from(h.places.values()).every((q) => range(q, dest) > 0.91)) {
        const route = h.route(a, dest);
        if (route.length && route.reduce((sum, q, i) => sum + range(q, route[i - 1] || a), 0) < 2.87) {
          w.route = route;
          h.places.set(role, dest);
        }
      }
    }
    const activity = last?.role === role ? chapters[last.chapter] : undefined;
    const line = activity
      ? echoes[activity]
      : save.homeSky === 3
        ? '外面下雨啦，快进来。'
        : save.homeSky === 2
          ? '回来啦，给你留着灯呢。'
          : '你回来啦！';
    const length = w.route.length ? 4.25 : 3.15;
    this.visitor = { worker: w, line, start: now, until: now + length };
    w.pause = Math.max(w.pause, length + 0.17);
    w.breakAt = Math.max(w.breakAt, now + length + 0.24);
  }
  private near?: Worker;
  private since = 0;
  private wait = 0;
  private last = new WeakMap<Worker, number>();
  private live?: { worker: Worker; start: number; offer: Offer };
  reset() {
    this.near = undefined;
    this.live = undefined;
  }
  private choose(h: House, w: Worker): Offer {
    const { save } = h.g;
    const { role } = w.actor;
    const open = plans(save);
    const likes = interests(save, role);
    const preferred = w.visit?.act;
    const recent = this.last.has(w);
    const options = [...(preferred ? [preferred] : []), ...likes].map((k) => ideas[k]);
    const list = [
      ...new Set<Story>([...options.filter((k): k is Story => !!k), 'portrait', 'drinks', 'reading', 'cakes', 'hug']),
    ].filter((k) => open.some((p) => p.key === k));
    const i = recent ? Math.floor(h.time / 62 + w.index) % list.length : 0;
    const key = list[i];
    const line =
      mascot(role) && key === 'supper' ? '有好吃的吗？我想尝一口。' : dialogue[key][known(save, role, key) ? 1 : 0];
    return { key, line };
  }
  suggested(w: Worker) {
    return this.live?.worker === w ? this.live.offer : undefined;
  }
  tick(h: House) {
    const now = h.time;
    if (
      h.companion ||
      h.using ||
      h.together.active ||
      h.together.pending ||
      h.player.riding ||
      h.spar?.manual ||
      h.decor.pick >= 0 ||
      h.meet
    ) {
      this.visitor = undefined;
      this.doorAt = -Infinity;
      this.reset();
      return;
    }
    this.atDoor(h);
    if (!this.live && now < this.wait) return;
    const w = h.resident;
    if (
      !w ||
      w.route.length ||
      h.player.pace > 0.35 ||
      h.player.jumping ||
      h.nearby ||
      h.social.has(w) ||
      h.petting(w) ||
      w.actor.pace > 0.3 ||
      w.job !== '休息' ||
      w.slot === -1 ||
      h.helpers.helpers[w.actor.role] ||
      (h.g.save.jobs[w.actor.role] || '休息') !== '休息' ||
      (w.visit &&
        (!ideas[w.visit.act] ||
          ['sleep', 'pole', 'wheel', 'cat', 'ping', 'pool', 'spar', 'wardrobe', 'pet'].includes(w.visit.act)))
    ) {
      this.reset();
      return;
    }
    if (this.live) {
      if (w !== this.live.worker || now - this.live.start > 7.84) this.reset();
      return;
    }
    if (w !== this.near) {
      this.near = w;
      this.since = now;
      return;
    }
    if (
      now - this.since < 1.07 ||
      now - (this.last.get(w) ?? -120) < 69 ||
      Math.abs(delta(h.g.yaw, angle(h.player, w.actor))) > 1.26
    ) return;
    this.live = { worker: w, start: now, offer: this.choose(h, w) };
    this.last.set(w, now);
    this.wait = now + 22.73;
    // Only extend an idle pause, never pause production or a scheduled task.
    if (!w.visit && !w.rest) {
      w.pause = Math.max(w.pause, 7.93);
      w.breakAt = Math.max(w.breakAt, now + 7.94);
    }
  }
  pose(h: House) {
    const gesture = this.visitor || this.live;
    if (!gesture) return;
    const { worker: w, start } = gesture;
    const age = h.time - start;
    const envelope = MathUtils.smoothstep(age, 0, 0.33) - MathUtils.smoothstep(age, 2.13, 3.08);
    if (envelope <= 0) return;
    const b = w.puppet;
    const facing = angle(w.actor, h.player);
    const yaw = clamp(-delta(Math.PI - b.root.rotation.y, facing), -0.713, 0.713);
    if (mascot(w.actor.role)) {
      b.pivot.rotation.y += yaw * envelope;
      b.pivot.rotation.z += 0.148 * Math.sin(age * 5.5) * envelope;
      return;
    }
    b.turn('Head', 0.065 * Math.sin(age * 4.25), yaw, 0.07, envelope);
    if (w.visit) return;
    const sign = yaw > 0 ? 1 : -1;
    const arm = sign === 1 ? 'Left' : 'Right';
    const forearm = b.rig.get(`${arm}ForeArm`)?.b;
    const upper = b.rig.get(`${arm}Arm`)?.b;
    if (!upper || !forearm) return;
    const q = upper.quaternion.clone();
    const f = forearm.quaternion.clone();
    const wave = Math.sin(7.7 * age);
    grip(b, arm, sign * (0.371 + 0.083 * wave), b.size * 0.881 + 0.025 * Math.sin(age * 3), 0.251, sign, -0.357, -0.41);
    upper.quaternion.slerp(q, 1 - envelope);
    forearm.quaternion.slerp(f, 1 - envelope);
    b.turn(`${arm}Hand`, 0.335, 0.27 * wave, 0.318 * sign, envelope);
  }
}
