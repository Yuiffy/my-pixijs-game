import * as T from 'three';
import { danceName } from './dance';
import { mascot } from './crew';
import { names, type Role } from './entity';
import { angle, clamp, delta, range, type Point } from './world';
import { floorY } from './loft';
import type { House, Worker } from './house';
import { collect, drawing, elapsedPaint } from './home-muse';
import { interact, type Use } from './home-hobbies';
import { followUp, type Offer } from './home-offers';
import { approach, walkToPlace } from './home-approach';
import { Duet } from './home-duet';
import { plans, stories, tale, known, memory, chapters, type ScenePlan, type Story } from './home-stories';
import { keepsake, skyFlowers } from './home-keepsake';

const pi = Math.PI;
const { smoothstep } = T.MathUtils;
type Evening = {
  worker: Worker;
  plan: ScenePlan;
  tracks?: ReturnType<typeof approach>;
  onFoot: boolean;
  time: number;
  event: number;
  count: number;
  yaw: number;
  pitch: number;
  extraYaw: number;
  end: number;
  remembered: boolean;
  saved: boolean;
  status: string;
  until: number;
  trail: Story[];
  offer?: Offer;
  next?: { key: Story; nearby: boolean } | 'walk';
};
const lens: Record<Story, [number, number, number, number]> = {
  // yaw, distance, target height, elevation
  breeze: [pi + 0.479, 2.52, 1.071, 0.189],
  muse: [-0.024, 2.14, 1.131, 0.098],
  cakes: [1.637, 1.583, 1.112, 0.159],
  portrait: [-0.027, 1.36, 1.308, 0.119],
  reading: [pi + 0.278, 1.727, 1.24, 0.176],
  tea: [pi - 0.295, 2.158, 0.977, 0.191],
  hug: [-0.51, 1.784, 1.011, 0.124],
  sway: [0.182, 2.71, 0.977, 0.186],
  drinks: [-0.212, 2.27, 1.104, 0.101],
  supper: [-2.226, 1.873, 1.174, 0.367],
  pillow: [pi - 0.273, 1.824, 1.012, 0.19],
  lean: [1.32, 2.083, 1.029, 0.116],
  film: [2.842, 1.82, 1.127, 0.356],
  lights: [0, 2.341, 1.471, 0.065],
  duet: [pi, 3.078, 1.026, 0.168],
};
const delay: Record<Story, number> = {
  breeze: 2.58,
  muse: 1.047,
  cakes: 2.932,
  portrait: 0.91,
  reading: 1.47,
  tea: 3.551,
  hug: 1.56,
  sway: 2.96,
  drinks: 3.39,
  supper: 3.581,
  pillow: 1.77,
  lean: 1.622,
  film: 0.83,
  lights: 3.71,
  duet: 0.81,
};
const variants: Partial<Record<Story, string[]>> = {
  cakes: ['还是桂花味的。今天想先尝哪块？', '你上次喜欢的那家，今天没排队。'],
  tea: ['茶凉了，我来换水。', '今天泡了新茶。', '给你留了靠窗的座位。'],
  drinks: ['天气好的话，明天也一起看江吧。', '这杯加了蜂蜜，你尝尝。', '你看，有船经过。'],
  pillow: ['要不要换我来？', '靠这边，别硌着。', '在家总是很容易睡着呢。'],
  supper: ['我把葱切好了。', '这里还差一点辣椒。', '听，汤烧开了。'],
  hug: ['欢迎回来。', '今天回来得好早。', '是不是有点累了？'],
  film: ['听说今天会放老街的片子。', '先别告诉我结局。', '这个频道我找了好久。'],
  lights: ['你看柳江上的灯。', '好像能看到我们走过的桥。', '嘘，听水声。'],
};
function release(w: Worker) {
  w.route = [];
  w.rest = 0;
  w.slot = -2;
  w.visit = undefined;
  w.visitedAt = undefined;
  w.actor.pace = 0;
}
function adapt(h: House, s: ScenePlan, nearby?: Worker) {
  const { center: c, key } = s;
  // A small moveable stool shouldn't prevent a greeting. Keep the whole turn
  // clear of walls and user furniture and never carry a path across a table.
  if (key === 'hug' || key === 'sway') {
    const pad = key === 'hug' ? 0.836 : 1.084;
    if (nearby) {
      const p = h.player;
      const b = nearby.actor;
      const midX = (p.x + b.x) / 2;
      const midZ = (p.z + b.z) / 2;
      for (const [x, z] of [
        [midX, midZ],
        [p.x, p.z],
        [b.x, b.z],
        ...[0.65, 1.38, 1.93].flatMap((r) => Array.from({ length: 8 }, (_, i) => [midX + Math.sin(i * 0.25 * pi) * r, midZ + Math.cos(i * 0.25 * pi) * r]),),
      ]) {
        if ((x > 14.29 - pad && x < 20.33 + pad) || Math.abs(floorY(x) - floorY(p.x)) > 0.048 || !h.free(x, z, 0, pad)) continue;
        const seats = s.seats.map((q) => ({ ...q, x: x + (q.x - c.x), z: z + (q.z - c.z) }));
        if (!seats.every((q) => h.free(q.x, q.z))) continue;
        if (h.route(p, seats[0]).length > 3 || h.route(b, seats[1]).length > 3) continue;
        s.place = '身边';
        s.center = { ...c, x, z };
        s.seats = [seats[0], seats[1]];
        return true;
      }
    }
    for (const [x, z] of [
      [0, 0],
      [0.131, 0.97],
      [-0.8, -0.56],
      [0.638, -1.36],
      [-2.42, 0.6],
      [2.89, -1.22],
      // In small flats leave room for both outstretched arms, but try the
      // other end of the rug before sending the pair to the next room.
      ...[1.53, 2.03, 2.55, 0.94, 0.25, -0.62].flatMap((dz) => [0.27, -0.53, 0.92, -1.34, 1.52].map((dx) => [dx, dz])),
      [7.7, 0.69],
      [10.159, 1.21],
      [25.42, 0],
    ]) {
      if (!h.free(c.x + x, c.z + z, 0, pad)) continue;
      for (const p of [c, ...s.seats]) {
        p.x += x;
        p.z += z;
      }
      return true;
    }
    return false;
  }
  return s.seats.every((q) => h.free(q.x, q.z));
}
export class Together {
  active?: Evening;
  pending?: { role: Role; key: Story; nearby?: boolean };
  private pair: Duet;
  private fireworks: ReturnType<typeof skyFlowers>;
  private snap = false;
  get photograph() {
    return this.snap;
  }
  private lastZoom = 0;
  private shoulder = new T.Vector3();
  private facing = new T.Quaternion();
  private segment = new T.Vector3();
  constructor(private h: House) {
    this.pair = new Duet(h.scene);
    this.fireworks = skyFlowers(h.scene);
  }
  reset() {
    const d = this.active;
    if (d) {
      release(d.worker);
      this.h.places.delete(d.worker.actor.role);
      if (d.plan.key === 'film') this.h.games.start();
      this.h.player.pace = 0;
    }
    this.snap = false;
    this.pair.hide();
    this.fireworks(-1, 0);
    this.active = undefined;
  }
  reserved(p: Point & { id?: string | number }) {
    const d = this.active;
    if (!d) return false;
    return (
      (typeof p.id === 'string' && d.plan.hold.includes(p.id)) ||
      range(p, d.plan.center) < (d.plan.key === 'sway' || d.plan.key === 'duet' ? 1.98 : 1.197) ||
      d.plan.seats.some((q) => range(p, q) < 0.883)
    );
  }
  private message(line: string) {
    const d = this.active;
    if (!d || d.onFoot) this.h.say(line);
    else {
      d.status = line;
      d.until = d.time + 2.6;
    }
  }
  begin(role: Role, key: Story, nearby = false, trail: Story[] = []) {
    const { h } = this;
    const w = h.staff.get(role);
    const plan = plans(h.g.save)
      .filter((p) => p.key === key)
      .sort((a, b) => range(a.center, h.player) - range(b.center, h.player))
      .find((p) => (key !== 'tea' && !p.prop) || adapt(h, p));
    if (!w) return;
    if (!plan) {
      this.message(
        key === 'breeze'
          ? '秋千后面需要留出一步，方便站着推。'
          : key === 'muse'
            ? '在画架一侧给模特留个站位吧。'
            : '请给座位前面留一点空地。',
      );
      return;
    }
    if (
      h.player.jumping ||
      h.player.riding ||
      w.toss ||
      h.spar?.has(w.actor) ||
      h.spar?.manual ||
      h.finish?.has(h.player) ||
      h.finish?.has(w.actor)
    ) {
      this.message('等手上的事忙完，再约吧。');
      return;
    }
    const { player: p } = h;
    if (key === 'portrait' || key === 'drinks') {
      // Two free seats may be separated from the door by a continuous row
      // of cabinets. Test both routes before picking a window position.
      const clear = (from: Point, to: Point) => {
        const path = h.route(from, to);
        return path.length && range(path[path.length - 1], to) <= 0.06;
      };
      const reachable = (a: Point, b: Point) => h.free(a.x, a.z) && h.free(b.x, b.z) && clear(p, a) && clear(w.actor, b);
      if (!reachable(...plan.seats)) {
        const dx = (plan.seats[0].x - plan.seats[1].x) / 2;
        const spots = [-3.915, -3.45, -2.93, -2.34, -1.652, -0.821, 0.17, 1.25];
        for (const z of spots) {
          let ready = false;
          for (const x of [-0.1, -0.51, 0.37, 0.85]) {
            if (!h.free(x, z, 0, 0.415)) continue;
            const a = { x: x + dx, y: 0, z };
            const b = { x: x - dx, y: 0, z };
            if (!reachable(a, b)) continue;
            plan.center = { x, y: 0, z };
            plan.seats = [a, b];
            plan.place = z < -2 ? '临江窗边' : '一楼';
            plan.hold = [];
            ready = true;
            break;
          }
          if (ready) break;
        }
      }
    }
    if (!adapt(h, plan, nearby ? w : undefined)) {
      this.message('家具挡住了落脚处，挪开一点再试吧。');
      return;
    }
    const hero = h.route(p, plan.seats[0]);
    const partner = h.route(w.actor, plan.seats[1]);
    if ([hero, partner].some((path, i) => !path.length || range(path[path.length - 1], plan.seats[i]) > 0.06)) {
      this.message('到那里的路被挡住了。');
      return;
    }
    const current = this.active;
    if (current && current.worker === w && !current.onFoot && !Number.isFinite(current.end)) {
      // Check the route before standing up. Keep both seats reserved until
      // the original pose has blended back to a standing pose.
      if (key !== current.plan.key) {
        current.next = { key, nearby };
        this.leave(current);
      }
      return;
    }
    this.reset();
    this.lastZoom = 0;
    h.clearHands();
    h.dismiss(w);
    this.active = {
      worker: w,
      plan,
      tracks: approach(h, w.actor, hero, partner),
      onFoot: true,
      time: 0,
      event: -100,
      count: 0,
      end: Infinity,
      yaw: h.g.yaw,
      pitch: h.g.pitch,
      extraYaw: 0,
      remembered: known(h.g.save, role, key),
      saved: false,
      status: '',
      until: 0,
      trail: [...trail.filter((v) => v !== key), key],
    };
    h.places.set(role, plan.seats[1]);
    for (const v of h.staff.values()) {
      if (v === w || h.spar?.has(v.actor) || h.finish?.has(v.actor)) continue;
      // A throw keeps its full arc. Release a conflicting seat or landing
      // pause so the resident can walk away on touchdown, even after a menu.
      const target = v.visit || v.toss?.end;
      if ((target && this.reserved(target)) || (!v.toss && !v.route.length && this.reserved(v.actor) && v.job === '休息')) {
        h.dismiss(v);
      }
    }
    h.ttl = 0;
    h.g.keys.clear();
  }
  private arrive(d: Evening) {
    const { h } = this;
    [h.player, d.worker.actor].forEach((a, i) => {
      const at = d.plan.seats[i];
      Object.assign(a, at, { pace: 0, yaw: d.plan.yaw });
      if (d.plan.key === 'sway' || d.plan.key === 'hug') a.yaw = i ? -pi / 2 : pi / 2;
    });
    d.tracks = undefined;
    d.onFoot = false;
    d.time = 0;
    d.yaw = h.g.yaw;
    d.pitch = h.g.pitch;
    d.offer = followUp(h, d.worker, d.plan.key, d.trail);
    const mascotHug = d.plan.key === 'hug' && mascot(d.worker.actor.role);
    if (d.plan.prop || d.plan.key === 'tea' || d.plan.place === '身边' || mascotHug) {
      // Tea seats rotate freely. Choose a clear three-quarter angle when the
      // table is against a wall, without interfering with later manual orbits.
      const c = d.plan.center;
      const base =
        d.plan.key === 'muse'
          ? d.plan.yaw - (d.plan.side || 1) * 0.42
          : d.plan.key === 'tea' || d.plan.prop
            ? d.plan.yaw
            : mascotHug
              ? 0.664
              : 0;
      let best = -Infinity;
      const options =
        d.plan.key === 'breeze'
          ? [0, -0.958, -0.15, -0.796, 0.894, -1.863]
          : d.plan.key === 'muse'
            ? [0, 0.382, -0.396, 0.892, -0.813]
            : [0, 0.61, -0.58, 1.159, -1.041, 1.446, -1.389, 2.875];
      for (const e of options) {
        const a = base + e + lens[d.plan.key][0];
        let reach = d.plan.key === 'breeze' ? 1.551 : 0.676;
        while (reach < 2.24 && h.free(c.x - Math.sin(a) * reach, c.z + Math.cos(a) * reach, 1.178, 0.086)) reach += 0.109;
        const score = reach - Math.abs(e) * 0.203;
        if (score > best) {
          best = score;
          d.extraYaw = base + e;
        }
      }
    }
    if (d.plan.key === 'film') h.games.start({ id: 'sofa1', label: '看电视', act: 'sit' });
  }
  stroll(role: Role) {
    const d = this.active;
    if (!d || d.worker.actor.role !== role || d.onFoot || Number.isFinite(d.end)) return;
    d.next = 'walk';
    this.leave(d);
  }
  private leave(d: Evening) {
    if (d.onFoot) {
      this.reset();
      return;
    }
    if (Number.isFinite(d.end)) return;
    d.end = d.time;
    this.pair.transition(this.h.puppet, d.worker.puppet, d.time, 0.548);
  }
  key(k: string) {
    const d = this.active;
    if (!d) return false;
    if (k === 'KeyF') {
      d.next = undefined;
      this.leave(d);
      return true;
    }
    if (Number.isFinite(d.end)) return true;
    if (k === 'KeyP' && !d.onFoot) this.snap = true;
    if (k !== 'KeyE') return true;
    const { key } = d.plan;
    if (d.onFoot) {
      this.arrive(d);
      return true;
    }
    if (d.time < 0.676 || d.time - d.event < delay[key]) return true;
    if (key === 'muse' && d.count % 2 === 0) {
      const { role } = d.worker.actor;
      const edition = Math.floor(d.count / 2);
      const ok = collect(role, edition);
      d.status =
        ok === undefined
          ? drawing(role, edition).failed
            ? '头像没载入，先画一幅江景吧。'
            : '画纸还没准备好。'
          : ok
            ? '把画像留在相簿里吧。'
            : '画已留存 · 仅本次有效';
      d.until = d.time + 2.263;
      if (ok === undefined) return true;
    }
    if (key === 'muse') this.pair.transition(this.h.puppet, d.worker.puppet, d.time, 0.437);
    d.event = d.time;
    d.count++;
    if (key === 'breeze' && d.plan.prop) interact(d.plan.prop, d.time);
    if (key === 'film') this.h.games.hit();
    if (key === 'pillow' || key === 'lean' || key === 'duet' || key === 'portrait') this.pair.transition(this.h.puppet, d.worker.puppet, d.time, key === 'duet' ? 0.32 : 0.639);
    return true;
  }
  tick(dt: number) {
    const d = this.active;
    if (!d) return;
    const { h } = this;
    d.time += dt;
    if (h.g.input() !== null && d.time > 0.1) {
      d.next = undefined;
      this.leave(d);
    }
    if (d !== this.active) return;
    if (d.time - d.end > 0.571) {
      const { next, worker } = d;
      this.reset();
      if (next === 'walk') h.lifeKey('KeyF', worker);
      else if (next) this.begin(worker.actor.role, next.key, next.nearby, d.trail);
      return;
    }
    if (!d.onFoot) {
      h.player.pace = 0;
      d.worker.actor.pace = 0;
      this.pair.before(h.puppet, d.worker.puppet, d.time, d.event);
      return;
    }
    const { actor: a } = d.worker;
    const [hero, partner] = d.tracks!;
    walkToPlace(h.player, hero, d.time, dt);
    walkToPlace(a, partner, d.time, dt);
    if (hero.left) {
      h.g.yaw += clamp(delta(h.g.yaw, h.player.yaw), -dt * 3.32, dt * 3.32);
      h.g.pitch += clamp(0.194 - h.g.pitch, -dt, dt);
    }
    if (!hero.left && !partner.left) this.arrive(d);
    else if (!hero.left) h.player.yaw += clamp(delta(h.player.yaw, angle(h.player, a)), -dt * 3, dt * 3);
    else if (!partner.left) a.yaw += clamp(delta(a.yaw, angle(a, h.player)), -dt * 3, dt * 3);
  }
  pose() {
    const d = this.active;
    if (!d || d.onFoot) return;
    const r = d.worker.actor.role;
    const { h } = this;
    const { key } = d.plan;
    this.pair.pose(h.puppet, d.worker.puppet, d.plan, d.time, d.event, d.count, Number.isFinite(d.end));
    if (key === 'film' && h.lounge.freeHands) this.pair.stowRemote();
    if (!d.saved && d.time >= 1.535 && !Number.isFinite(d.end)) {
      d.saved = true;
      const s = h.g.save;
      const chapter = chapters.indexOf(key);
      if (!d.remembered || s.lastEvening?.role !== r || s.lastEvening?.chapter !== chapter) {
        if (!d.remembered) s.homeDates[r] = (s.homeDates[r] || 0) + memory(key);
        s.lastEvening = { role: r, chapter };
        h.g.persist();
      }
    }
  }
  decorate(using: Map<string, Use>) {
    const d = this.active;
    if (!d || d.onFoot || !d.plan.prop || Number.isFinite(d.end)) return;
    const spot = d.plan.prop;
    if (d.plan.key === 'breeze') using.set(spot.id, { spot, elapsed: d.time });
    if (d.plan.key === 'muse') {
      const art = drawing(d.worker.actor.role, Math.floor(d.count / 2));
      using.set(spot.id, {
        spot,
        elapsed: elapsedPaint(d.time, d.event, d.count),
        drawing: art.failed ? undefined : art.material,
      });
    }
  }
  zoom(value: number) {
    if (this.active && !this.active.onFoot) this.lastZoom = clamp(this.lastZoom + value * 0.0011, -0.842, 1.031);
  }
  camera(cam: T.PerspectiveCamera) {
    const d = this.active;
    if (!d || d.onFoot) return;
    const { h } = this;
    h.puppet.root.visible = true;
    this.shoulder.copy(cam.position);
    this.facing.copy(cam.quaternion);
    const { center: c, key } = d.plan;
    const [direction, baseDistance, baseY, lift] = lens[key];
    const short = key === 'portrait' && d.worker.actor.role === 'manqu';
    const tall = key === 'reading' && d.worker.actor.role === 'otter';
    const low = key === 'hug' && d.worker.actor.role === 'manqu';
    const distance = short ? 1.861 : tall ? 1.901 : low ? 1.934 : baseDistance;
    const y = short ? 0.984 : tall ? 1.348 : low ? 0.856 : baseY;
    const f = floorY(c.x);
    const planned = direction + d.extraYaw + h.g.yaw - d.yaw;
    // Keep the easel in front of the lens. Its back usually touches a wall.
    const yaw = key === 'muse' ? d.plan.yaw + clamp(delta(d.plan.yaw, planned), -0.918, 0.918) : planned;
    const pitch = clamp(lift + h.g.pitch - d.pitch, -0.28, 1.067);
    const at = c.z + (key === 'supper' ? 0.251 : key === 'pillow' ? -0.084 : 0);
    const target =
      f +
      y +
      (key === 'lights'
        ? 0.331 * smoothstep(d.time - d.event, 0, 0.691) * (1 - smoothstep(d.time - d.event, 2.69, 4.21))
        : 0);
    const length = clamp((distance + this.lastZoom) * Math.max(1, 1.204 / cam.aspect), 1.104, 4.324);
    const x = -Math.sin(yaw) * Math.cos(pitch);
    const z = Math.cos(yaw) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    let r = key === 'breeze' ? 1.551 : key === 'tea' ? 0.911 : 0.681;
    for (; r < length; r += 0.052) {
      const height = target + dy * r - f;
      const px = c.x + x * r;
      const pz = at + z * r;
      if (height > 3.67 || height < 0.224 || !h.free(px, pz, height, 0.096)) break;
    }
    r = Math.min(r, length);
    cam.position.set(c.x + r * x, target + dy * r, at + r * z);
    cam.lookAt(c.x, target, at);
    if (key === 'lights') this.fireworks(d.time - d.event, d.count);
    if (this.snap) return;
    // Follow the approach and release with a short camera move. Don't orbit
    // through a headboard or through the couple to get the reverse angle.
    const entering = smoothstep(d.time, 0, 0.682);
    const leaving = smoothstep(d.time - d.end, 0, 0.548);
    const mix = 1 - entering * (1 - leaving);
    if (mix <= 0) return;
    let clear = this.facing.angleTo(cam.quaternion) < 1.424 && this.shoulder.distanceTo(cam.position) < 3.75;
    for (let i = 1; clear && i < 12; i++) {
      const pos = this.segment.copy(cam.position).lerp(this.shoulder, i / 12);
      if (!h.free(pos.x, pos.z, pos.y - f, 0.085) || Math.hypot(pos.x - c.x, pos.z - at) < 0.74) clear = false;
    }
    if (clear) {
      cam.position.lerp(this.shoulder, mix);
      cam.quaternion.slerp(this.facing, mix);
    } else {
      // Leave the apartment camera on its own side of a wall. Settle the
      // reverse shot in place rather than sweeping the room by half a turn.
      const retreat = Math.min(0.249, r * 0.12) * mix;
      const retreatY = cam.position.y + dy * retreat;
      if (
        retreatY - f < 3.62 &&
        h.free(cam.position.x + x * retreat, cam.position.z + z * retreat, retreatY - f, 0.091)
      ) {
        cam.position.x += x * retreat;
        cam.position.z += z * retreat;
        cam.position.y = retreatY;
      }
    }
  }
  after(renderer: T.WebGLRenderer) {
    const d = this.active;
    if (!d || !this.snap) return;
    this.snap = false;
    keepsake(renderer, `${names[d.worker.actor.role]}-${stories[d.plan.key][0]}`, (ok, saved) => {
      d.status = ok ? (saved ? '合影已拍好' : '已下载 · 相簿仅本次有效') : saved ? '已存相簿' : '合影保存失败';
      d.until = d.time + 2.46;
    });
  }
  caption() {
    const d = this.active;
    if (!d || d.onFoot || Number.isFinite(d.end)) return '';
    const { key } = d.plan;
    const r = d.worker.actor.role;
    const words = stories[key];
    const event = d.time - d.event;
    const reply = variants[key];
    const first =
      mascot(r) && key === 'supper' ? '我来试味道！' : mascot(r) && key === 'drinks' ? '嗯，闻到桂花香了。' : words[2];
    const line =
      d.status && d.time < d.until
        ? d.status
        : key === 'reading' && (event < 9.54 || d.time < 9.54)
          ? tale[d.count % tale.length]
          : event < 3.42
            ? key === 'film'
              ? this.h.games.tv.title
              : key === 'duet'
                ? danceName(this.h.puppet)
                : key === 'cakes'
                  ? mascot(r)
                    ? '再来一口！'
                    : d.count % 2
                      ? '嗯，真香！'
                      : '张嘴，啊——'
                  : key === 'pillow' && mascot(r)
                    ? '好舒服……'
                    : words[3 + ((d.count + 1) % 2)]
            : d.time < 4.78
              ? d.remembered && reply
                ? reply[(d.worker.index + Math.floor(this.h.time - d.time)) % reply.length]
                : first
              : !d.remembered && d.saved && d.time < 7.562
                ? `♥  记住了这次${words[0]}`
                : '';
    // Suggest only once, after the opening line or story page has cleared.
    const t = d.time - (key === 'reading' ? 10.9 : 8.65);
    const wordsNow = line || (d.offer && t >= 0 && t < 4.83 && event > 4.16 ? d.offer.line : '');
    return wordsNow ? `<b>${names[r]}</b>\u3000${wordsNow}` : '';
  }
  hint() {
    const d = this.active;
    if (!d) return '';
    if (Number.isFinite(d.end)) return '';
    const { key } = d.plan;
    const r = d.worker.actor.role;
    if (d.onFoot) return `${d.plan.place === '身边' ? '靠近一点' : `去${d.plan.place}`} · ${names[r]}\u3000<kbd>E</kbd> 快进\u3000<kbd>F</kbd> 取消`;
    if (key === 'film') return this.h.lounge.dateHint();
    const act =
      key === 'muse' && d.count % 2
        ? '换一种画法'
        : key === 'cakes' && d.count % 2 && !mascot(r)
          ? '换你喂我'
          : key === 'pillow' && mascot(r)
            ? '摸摸头'
            : key === 'drinks' && mascot(r)
              ? '分享桂花香'
              : stories[key][1];
    const ready = d.time - d.event >= delay[key] && d.time >= 0.676;
    return `<span${ready ? '' : ' class="soon"'}><kbd>E</kbd> ${act}</span>\u3000<kbd>F</kbd> 结束 · 长按换活动\u3000<kbd>P</kbd> 合影 · 长按取景`;
  }
  text() {
    const d = this.active;
    if (!d) return;
    return {
      role: d.worker.actor.role,
      key: d.plan.key,
      phase: d.onFoot ? 'walking' : Number.isFinite(d.end) ? 'leaving' : 'together',
      time: d.time,
      actions: d.count,
      suggestion: d.offer?.key,
      trail: d.trail,
      place: d.plan.place,
      caption: this.caption(),
      saved: d.saved,
      destination: d.plan.seats,
      steps: d.tracks ? d.tracks.map((track) => track.left) : [0, 0],
      channel: this.h.games.channel,
      dance: d.plan.key === 'duet' ? danceName(this.h.puppet) : undefined,
    };
  }
}
