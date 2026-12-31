import { compact } from './mobile-profile';
import { LivingRoom } from './living-room';
import { cleaningSpot } from './cleaning-rack';
import { Seats, circle } from './home-seats';
import { Chores } from './chores';
import { flightFor, fly, planLob, ThrowGuide, type Flight } from './home-lob';
import { Dinner } from './dinner-service';
import { warming, callGuest, description as mealStatus, eatHere, favouriteOrder, foodSpeech, guestList, putOrder } from './supper';
import { validMeal } from './provisions';
import { parkingSpace, bays } from './carport';
import { SparFinish } from './spar-finish';
import { jumpButton } from './jump';
import { HomeSpar } from './home-spar';
import { danceName } from './dance';
import { choosePastime, interestLabel } from './pastimes';
import { commands, interact, type Use } from './home-hobbies';
import { keepsake } from './home-keepsake';
import { HomeMotion } from './home-motion';
import { Offers } from './home-offers';
import { known } from './home-stories';
import { releasePose } from './home-grip';
import { behindWall, hideFittings, openMirrors, reflected } from './home-sight';
import { FootTraffic } from './home-traffic';
import { HomeWalk } from './home-walk';
import { Household } from './household';
import { Together } from './home-together';
import { RecHall } from './rec-hall';
import { homeCamera } from './home-camera';
import { indoorPaths } from './indoor-paths';
import { floorY, stairZ, loftClear, amenities, Spot } from './loft';
import { activityPose, hideTool } from './life-pose';
import { box, std } from './materials';
import type { Point } from './world';
import * as T from 'three';
import { mascot } from './crew';
import { Game, actor, Save, names, Role, Actor } from './game';
import { point, clamp, range, angle, delta } from './world';
import { jobs, Job, production, rates, teams, duty } from './industry';
import { Puppet } from './actors';
import { Interior, overlaps } from './furnish';
import { roomAccess } from './room-access';
import { apartment } from './room';
import type { View } from './view';

const loftHint = '沿右侧 2F 指示上楼';
const stations = [
  { ...point(2.47, 1.14), id: 'bed', label: '进入岁己的房间' },
  { ...point(-2.72, -3.78), id: 'drill', label: '手动采矿' },
  { ...point(3.49, -3.89), id: 'desk', label: '据点管理' },
  { ...point(0, 5.08), id: 'door', label: '前往五星街' },
  { ...point(-5.15, 0), id: 'lease1', label: '扩租工坊' },
  { ...point(5.15, 0), id: 'lease2', label: '扩租客厅' },
  { ...point(-11.75, -3.5), id: 'forge', label: '熔炉' },
  { ...point(-11.44, 4.05), id: 'work', label: '装备工坊' },
  { ...point(8.12, -4.03), id: 'scout', label: '街区侦察' },
  { ...point(12.45, -4.03), id: 'recycle', label: '回收台' },
  { ...point(-4.3, 2.61), id: 'clinic', label: '医药柜' },
];
const assignments = [
  point(0, 1),
  point(-2.26, -3.19),
  point(-4.12, -1.36),
  point(-11.7, -2.81),
  point(-11.37, 3.43),
  point(-3.72, 2.58),
  point(8.17, -3.42),
  point(12.51, -3.39),
];
const resting = [
  point(-3.02, 0.78), // The first lounge guest is visible from the front door.
  point(1.47, 3.78),
  point(3.86, 0.36),
  point(-1.29, 3.95),
  point(-2.13, 2.21),
  point(2.95, -2.07),
  point(0.58, -3.9),
];

const deliveries = [
  point(-2.36, -2.21),
  point(-10.6, -2.05),
  point(-10.37, 2.59),
  point(-2.64, 2.57),
  point(2.96, -2.65),
  point(8.4, -2.29),
  point(11.65, -2.25),
];
const crate = std('#bb6939');
const strap = std('#ffc869');
function parcel(parent: T.Group, small: boolean) {
  const boxRoot = new T.Group();
  parent.add(boxRoot);
  boxRoot.position.set(0, small ? 0.49 : 0.96, small ? 0.55 : 0.42);
  box(boxRoot, crate, 0, 0, 0, 0.53, 0.37, 0.36);
  for (const x of [-0.16, 0.16]) box(boxRoot, strap, x, 0, 0, 0.05, 0.39, 0.38);
  return boxRoot;
}
// Each blocker is [centre X,Z,half size X,Z,height].
const walls = [
  [-2.7, -4.6, 1.45, 0.76, 2.22],
  [3.5, -4.55, 1.71, 0.69, 1.91],
  [-4.62, -2.33, 0.66, 0.48, 1.86],
  [-3.12, 4.99, 2.04, 0.56, 1.21],
  [4.59, 4.93, 0.61, 0.56, 2.03],
  [3.65, 2.58, 1.58, 1.16, 0.84],
  [-4.91, 2.61, 0.56, 0.64, 2.1],
  [-11.7, -4.45, 1.06, 1.08, 3.82],
  [-8.62, -4.3, 2.11, 0.57, 1.21],
  [-11.43, 4.74, 2.23, 0.69, 1.12],
  [12.72, 0, 0.61, 1.83, 0.91],
  [10.28, -4.68, 3.72, 0.63, 1.8],
  [9.89, 4.55, 2.97, 0.68, 2.1],
];
function clear(x: number, z: number, room: number, y = 0, pad = 0.31) {
  if (Math.abs(z) > 5.28 - pad || x < (room >= 1 ? -14.34 : -5.34) + pad || x > (room >= 2 ? 14.34 : 5.34) - pad) return false;
  if (Math.abs(Math.abs(x) - 5.5) < 0.11 + pad && (Math.abs(z) > 1.14 - pad || y > 2.61)) return false;
  return !walls.some((w) => Math.abs(x - w[0]) < w[2] + pad && Math.abs(z - w[1]) < w[3] + pad && w[4] > y);
}
export function present(s: Save) {
  return s.owned.filter((r) => !s.hiddenResidents.includes(r));
}
export type Worker = {
  actor: Actor;
  puppet: Puppet;
  job: Job;
  index: number;
  route: Point[];
  stop: number;
  pause: number;
  slot: number;
  load?: T.Group;
  breakAt: number;
  visit?: Spot;
  visitedAt?: number;
  manual?: boolean;
  prior?: string;
  toss?: Flight;
  rest: number;
  rounds: number;
  meals?: number;
};
export class House {
  orbitStart = 0;
  pitchStart = 0;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(64, 1, 0.035, 425);
  chores = new Chores(this);
  dinner = new Dinner(this);
  games = new RecHall();
  seats = new Seats(this);
  lounge = new LivingRoom(this);
  world = apartment(this.scene, this.games);
  together = new Together(this);
  social = new Household(this);
  offers = new Offers();
  private pairWalk = new HomeWalk();
  private traffic = new FootTraffic(this);
  private schedule = '';
  slow = false;
  private motion = new HomeMotion();
  player = actor('cookie', point(0, 2.24), 0);
  puppet = new Puppet(this.scene, 'cookie');
  staff = new Map<Role, Worker>();
  landingRing = new T.Mesh(
    new T.RingGeometry(0.37, 0.44, 48),
    new T.MeshBasicMaterial({
      color: '#7cffe1',
      side: T.DoubleSide,
      depthTest: true,
      transparent: true,
      opacity: 0.8,
    }),
  );
  roster: Role[] = [];
  helpers: ReturnType<typeof teams>;
  layout?: number[][];
  paths?: ReturnType<typeof indoorPaths>;

  choices: Spot[] = [];
  companion?: Worker;
  holding = false;
  using?: Spot;
  startedUsing = 0;
  occupied = new Set<string>();
  spar?: HomeSpar;
  finish?: SparFinish;
  finishKey(k: string) {
    if (!this.finish) return false;
    if (
      k === 'KeyF' &&
      !this.companion &&
      !this.using &&
      !this.player.jumping &&
      this.decor.pick < 0 &&
      this.finish.help()
    ) {
      this.ttl = 0;
      this.gesture = undefined;
      return true;
    }
    return this.finish.has(this.player);
  }
  private nextBout = 18;
  private endBout(message = '') {
    const match = this.spar;
    if (!match) return;
    if (match.done || message) this.finish = new SparFinish(match, this.player, (x, z) => this.free(x, z));
    this.spar = undefined;
    this.nextBout = this.time + 48 + Math.random() * 42;
    for (const w of Array.from(this.staff.values())) {
      if (!match.has(w.actor)) continue;
      if (!match.manual && w.visit) {
        w.route = this.route(w.actor, w.visit);
        continue;
      }
      w.actor.pace = 0;
      w.rest = 1.4;
      w.slot = -2;
      w.breakAt = this.time + 10;
      this.places.delete(w.actor.role);
    }
    if (message) this.say(message);
  }
  challenge() {
    if (this.finish) return;
    if (this.player.jumping || this.time < this.dodgeUntil) return;
    if (this.spar?.manual) {
      this.endBout('切磋结束');
      return;
    }
    const other = this.companion || this.resident;
    if (!other || other.toss || this.using) return;
    if (this.spar) this.endBout();
    this.beginBout(other);
  }
  private beginBout(other: Worker, first?: Worker) {
    const a = first?.actor || this.player;
    const b = other.actor;
    const lower = a.x < 14.5;
    const free = (x: number, z: number) => (lower ? x < 14.5 : x > 20) && this.free(x, z);
    if (!free(a.x, a.z) || !free(b.x, b.z) || !free((a.x + b.x) * 0.5, (a.z + b.z) * 0.5)) {
      if (!first) this.say('到旁边的平地切磋吧');
      return;
    }
    if (!first) {
      this.companion = undefined;
      this.gesture = undefined;
      this.holding = false;
      this.ttl = 0;
    }
    this.greeting = undefined;
    for (const w of first ? [first, other] : [other]) {
      if (!first) this.dismiss(w);
      else w.route = [];
    }
    if (!first) {
      this.g.yaw = angle(a, b);
      this.g.pitch = 0.23;
    }
    this.spar = new HomeSpar(a, b, !first, free);
  }
  private bouts(dt: number) {
    if (this.finish) {
      this.finish.tick(dt);
      if (!this.finish.done) return;
      const { loser } = this.finish;
      const w = loser && this.staff.get(loser.role);
      if (w?.visit) w.route = this.route(w.actor, w.visit);
      this.finish = undefined;
    }
    if (this.spar) {
      const match = this.spar;
      if (match.manual && range(match.a, match.b) > 0.35) {
        const offset = delta(this.g.yaw, angle(match.a, match.b));
        this.g.yaw += clamp(offset, -dt * 4, dt * 4);
      }
      match.tick(dt, match.manual ? this.g.input() : null, false, match.manual && this.g.keys.has('heavy'));
      if (match.done) this.endBout(match.manual ? match.result : '');
      return;
    }
    if (this.together.active || !this.g.save.homeTech.spar || this.time < this.nextBout || this.greeting || this.using || this.companion) return;
    this.nextBout = this.time + 3;
    const available = Array.from(this.staff.values()).filter(
      (w) => !mascot(w.actor.role) &&
        !w.toss &&
        !this.social.has(w) && !this.busy(w) && !w.manual &&
        (w.job === '休息' || w.rest > 0) &&
        (!w.visit || w.route.length) &&
        range(w.actor, this.player) > 1.85,
    );
    for (const first of available) {
      const other = available.find(
        (w) => w !== first && range(first.actor, w.actor) < 2.6 && Math.abs(floorY(w.actor.x) - floorY(first.actor.x)) < 0.1,
      );
      if (other) {
        this.beginBout(other, first);
        if (this.spar) return;
      }
    }
  }
  private greeting?: { visitor: Worker; start: number };
  private nextGreeting = 0;
  petting(w: Worker) {
    return this.greeting?.visitor === w || (w.actor.role === 'manqu' && (!!this.greeting || this.using?.id === 'manqu'));
  }
  gestureWorker() {
    return this.gesture?.worker;
  }
  private petSpot(at: Point): Spot | undefined {
    const pet = this.staff.get('manqu');
    if (!pet || pet === this.companion || pet.toss || (pet.visit && !pet.route.length && pet.visit.id !== 'nest')) return;
    const a = pet.actor;
    const d = range(a, at);
    if (d > 1.48 || Math.abs(floorY(a.x) - floorY(at.x)) > 0.28) return;
    const yaw = angle(at, a);
    const x = a.x - 0.69 * Math.sin(yaw);
    const z = a.z + 0.69 * Math.cos(yaw);
    if (!this.free(x, z) || !this.free((a.x + at.x) / 2, (a.z + at.z) / 2, 0.65, 0.08)) return;
    return { ...point(x, z), act: 'pet', label: '摸摸满区', id: 'manqu', yaw };
  }
  private greetings() {
    if (this.together.active) return;
    const pet = this.staff.get('manqu');
    const active = this.greeting;
    if (
      active &&
      (!pet ||
        this.time - active.start > 2.6 ||
        this.using?.id === 'manqu' ||
        this.companion === active.visitor ||
        !this.petSpot(active.visitor.actor) ||
        !this.staff.has(active.visitor.actor.role))
    ) {
      this.nextGreeting = this.time + 7;
      this.greeting = undefined;
    }
    if (!pet || this.finish || this.spar || this.greeting || this.time < this.nextGreeting || this.using?.id === 'manqu') return;
    for (const visitor of Array.from(this.staff.values())) {
      if (
        visitor === pet ||
        this.social.has(visitor) || this.busy(visitor) || visitor.manual ||
        visitor === this.companion ||
        visitor.toss ||
        mascot(visitor.actor.role) ||
        (!visitor.route.length && visitor.visit)
      ) continue;
      if (!visitor.route.length && !pet.route.length) continue;
      if (range(visitor.actor, pet.actor) > 1.07 || !this.petSpot(visitor.actor)) continue;
      this.greeting = { visitor, start: this.time };
      break;
    }
  }
  private syncSport(a: Actor, b: Puppet, q: Spot) {
    if (q.act !== 'pool' && q.act !== 'ping') return;
    const { x, z } = b.root.position;
    if (this.free(x, z)) {
      a.x = x;
      a.z = z;
    }
  }
  free(x: number, z: number, y = 0, pad = 0.31) {
    const s = this.g.save;
    if (x < -14.34 + pad) return parkingSpace(s, x, z, pad, pad < 0.2) && !this.decor.walls.some(o => overlaps(x, z, o, pad, y));
    const loft = !!s.homeTech.loft;
    const open = loft && Math.abs(z - stairZ) < 1.16 - pad && x > 14.33 - pad && x < 20.13 + pad;
    const hall =
      loft &&
      s.room < 2 &&
      x > 5.5 &&
      x <= 14.34 - pad &&
      Math.abs(z) <= 5.28 - pad &&
      (x > 5.61 + pad || (Math.abs(z) <= 1.14 - pad && y <= 2.61));
    return (
      (open || hall || (x > 17 ? loftClear(s, x, z, y, pad) : clear(x, z, loft ? 2 : s.room, y, pad))) &&
      !this.decor.walls.some((o) => overlaps(x, z, o, pad, y))
    );
  }
  private get upstairs() {
    return this.player.x >= 20;
  }
  zone() {
    const { x } = this.player;
    if (x < -14.5) return '车库';
    return this.upstairs
      ? '二楼'
      : x > 14.5
        ? '楼梯'
        : x > 5.5 && this.g.save.room < 2
          ? '走廊'
          : x < -5.5
            ? '装备工坊'
            : x > 5.5
              ? '侦察厅'
              : '我的出租屋';
  }
  route(a: Point, b: Point) {
    return this.paths?.(a, b) || [];
  }
  places = new Map<Role, Point>();
  corners: Point[] = [];
  // Reserve a distinct resting point for each visible person, including helpers.
  // Mobile residents release their previous stop when they set off.
  reserve(r: Role, goal: Point) {
    const occupied = [
      this.player,
      ...Array.from(this.places.entries())
        .filter(([id]) => id !== r)
        .map(([, q]) => q),
    ];
    const options = [goal, ...this.corners].filter(
      (q) => !this.together.reserved(q) && clear(q.x, q.z, this.g.save.room) && !this.decor.walls.some((o) => overlaps(q.x, q.z, o, 0.31)),
    );
    let best = goal;
    let score = Infinity;
    for (const q of options) {
      const d = range(q, goal);
      if (d >= score) continue;
      const cost = d + occupied.reduce((sum, p) => sum + Math.max(0, 0.92 - range(q, p)) * 25, 0);
      if (cost < score) {
        score = cost;
        best = q;
      }
    }
    this.places.set(r, best);
    return best;
  }
  meet?: Role;
  whereabouts(role: Role) {
    const w = this.staff.get(role);
    if (!w) return '入住中';
    const at = w.actor;
    const where = at.x > 17 ? '二楼' : at.x < -5.5 ? '工坊' : at.x > 5.5 ? '侦察厅' : '一楼';
    return `${where} · ${this.activity(w) || duty(this.g.save, role, this.helpers).replace('休息', '闲逛')}`;
  }
  findResident(role: Role) {
    const w = this.staff.get(role);
    if (!w || w.toss || this.companion === w) return;
    const a = w.actor;
    const target = w.visit && !w.route.length && w.visit.seat ? w.visit.seat : a;
    const start = angle(a, target);
    // Stand on the approach side. Looking at the visible pose also works
    // when its interaction marker is in front of a deep bed or booth.
    let best = -Infinity;
    for (const radius of [1.13, 0.84, 0.48, 0.2]) {
      for (const shift of [0, 0.57, -0.57, 1.15, -1.15, 1.85, -1.85, Math.PI]) {
        const x = a.x - Math.sin(start + shift) * radius;
        const z = a.z + Math.cos(start + shift) * radius;
        if (!this.free(x, z)) continue;
        const at = point(x, z);
        const dir = angle(at, target);
        let space = 0;
        for (let d = 0.18; d <= 3.5; d += 0.13) {
          if (!this.free(x - Math.sin(dir) * d, z + Math.cos(dir) * d, 1.45 + d * 0.28, 0.34)) break;
          space = d;
        }
        const crowd = Array.from(this.staff.values()).reduce((cost, o) => {
          if (o === w) return cost;
          return cost + Math.max(0, 1.26 - range(at, o.actor)) * 2;
        }, 0);
        const rank = space + radius - crowd - 0.28 * Math.abs(shift);
        if (rank <= best) continue;
        best = rank;
        Object.assign(this.player, at);
        this.g.yaw = dir;
        this.player.yaw = this.g.yaw;
        this.g.pitch = 0.19;
      }
    }
    this.say(`${names[role]} · ${this.whereabouts(role)}`);
  }
  prepare(roles: Role[]) {
    this.puppet.dress?.(this.g.save.guise, this.g.save.jacket, this.g.save.body, this.g.save.suit, this.g.save.shirt);
    const partner = this.together.active?.worker;
    if (partner && (this.meet || this.decor.pick >= 0 || !roles.includes(partner.actor.role) || partner.puppet.outdated)) this.together.reset();
    if (
      this.spar &&
      (this.meet ||
        this.decor.pick >= 0 ||
        Array.from(this.staff.values()).some((w) => this.spar?.has(w.actor) && !roles.includes(w.actor.role)))
    ) this.endBout();
    if (
      this.finish &&
      (this.meet ||
        this.decor.pick >= 0 ||
        Array.from(this.staff.values()).some((w) => this.finish?.has(w.actor) && !roles.includes(w.actor.role)))
    ) this.finish = undefined;
    // Opening the camera or browsing an invitation does not change the
    // household. Retain delivery progress, queues and the current seat map.
    // Furniture changes already replace decor.walls and invalidate paths.
    const { save } = this.g;
    const schedule = JSON.stringify([roles, save.jobs, save.autoTeam, save.room, save.homeTech, save.mopeds, save.van]);
    if (schedule !== this.schedule) {
      this.chores.reset();
      this.dinner.reset();
      this.layout = undefined;
      this.roster = roles;
      this.schedule = schedule;
    }
    this.gesture = undefined;
    this.helpers = teams(this.g.save);
    if (this.companion && !roles.includes(this.companion.actor.role)) {
      this.companion = undefined;
      this.holding = false;
    }
    for (const [r, w] of Array.from(this.staff)) {
      if (roles.includes(r) && !w.puppet.outdated) {
        // A manual change of duty supersedes an old break or social outing.
        const next = this.helpers.helpers[r]?.job || this.g.save.jobs[r] || '休息';
        if (w.job !== next && w.rest > 0 && !w.toss && w !== this.companion) {
          w.visit = undefined;
          w.route = [];
          w.rest = 0;
          w.slot = -2;
          this.places.delete(r);
        }
        continue;
      }
      if (this.companion === w) this.companion = undefined;
      w.puppet.dispose();
      this.places.delete(r);
      this.staff.delete(r);
    }
  }
  time = 0;
  photo = false;
  lastMine = -1;
  msg = '';
  ttl = 0;
  lastSave = 0;
  powered = 0;
  decor: Interior;
  constructor(
    public g: Game,
    public view: View,
  ) {
    this.landingRing.rotation.x = -Math.PI / 2;
    this.landingRing.visible = false;
    this.scene.add(this.landingRing);
    this.helpers = teams(g.save);
    const check = roomAccess(walls);
    const routes = [...resting, ...stations, ...assignments.slice(1), ...deliveries];
    this.decor = new Interior(this.scene, g, walls, routes, (footprint, other, seats, added) => check(g.save.room, this.spots(), other, footprint, seats, added),);
    this.puppet.dress?.(g.save.guise, g.save.jacket, g.save.body, g.save.suit, g.save.shirt);
    this.puppet.indoor = true;
    if (this.puppet.bag) this.puppet.bag.visible = false;
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = o.material instanceof T.MeshStandardMaterial && o.position.y < 3.41 && o.scale.y < 3.7;
        o.receiveShadow = true;
      }
    });
  }
  clearHands() {
    this.seats.cancel();
    if (this.chores.active) this.chores.key('KeyF');
    if (this.companion) {
      this.companion.slot = -2;
      this.companion.route = [];
      this.companion.visit = undefined;
      this.companion.rest = 0;
    }
    this.gesture = undefined;
    this.greeting = undefined;
    this.companion = undefined;
    this.using = undefined;
    this.holding = false;
    this.cancelThrow();
    this.dodgeUntil = 0;
    this.decor.pick = -1;
    this.puppet.carry(null);
    if (this.games.anchor) this.games.start();
  }
  enter() {
    this.chores.reset();
    this.dinner.reset();
    this.offers.enter(this.time);
    this.social.reset();
    this.together.reset();
    this.endBout();
    this.finish = undefined;
    this.gesture = undefined;
    this.using = undefined;
    this.companion = undefined;
    this.holding = false;
    this.dodgeUntil = 0;
    this.player = actor('cookie', point(0, 2.28), 0);
    this.g.pitch = 0.12;
    this.g.yaw = 0;
    this.g.lock = -1;
    this.msg = '';
    this.ttl = 0;
    const { save } = this.g;
    if (!save.homeTech.loft) this.say('走近住客，轻按 F 牵手，长按抱起');
    else if (!save.loftVisited) {
      // Older saves have no visit flag. These dates only take place upstairs.
      save.loftVisited = save.owned.some((r) => known(save, r, 'film') || known(save, r, 'lights') || known(save, r, 'duet'));
      if (!save.loftVisited) this.say(loftHint);
    }
  }
  say(text: string) {
    this.msg = text;
    this.ttl = 3.1;
  }
  spots() {
    return stations.filter((s) => {
      const r = this.g.save.room;
      if (s.id === 'bed') return this.g.save.owned.includes('sui');
      if (s.id === 'lease1') return r === 0;
      if (s.id === 'lease2') return r === 1 && !this.g.save.homeTech.loft;
      return s.x < -5.5 ? r >= 1 : s.x > 5.5 ? r === 2 : true;
    });
  }
  get nearby() {
    return this.spots()
      .filter((s) => range(s, this.player) < 2.1)
      .sort((a, b) => range(a, this.player) - range(b, this.player))[0];
  }
  get resident() {
    const p = this.player;
    let best: Worker | undefined;
    let score = Infinity;
    for (const w of this.staff.values()) {
      const a = w.actor;
      if (w.toss || this.spar?.has(a) || this.finish?.has(a)) continue;
      // A bed or chair can be a full metre from its approach marker. Aim
      // at the seated resident, while keeping the foot of the bed usable.
      const seat = (!w.route.length && w.visit?.seat) || a;
      const d = range(a, p);
      const close = seat !== a && range(seat, p) < 1.73;
      if (d >= 1.72 && !close) continue;
      if (Math.abs(floorY(a.x) - floorY(p.x)) > 1.06) continue;
      const rate = close ? Math.min(this.focus(seat), this.focus(a) + 0.32) : this.focus(a);
      if (rate >= score) continue;
      const at = close ? seat : a;
      let visible = true;
      for (let i = 1; i <= 4; i++) {
        if (!this.free(p.x + (at.x - p.x) * (i / 5), p.z + (at.z - p.z) * (i / 5), 1.36, 0.052)) {
          visible = false;
          break;
        }
      }
      if (!visible && (d >= 1.72 || seat === a)) continue;
      best = w;
      score = rate;
    }
    return best;
  }
  focus(q: Point) {
    return range(q, this.player) + 0.37 * Math.abs(delta(this.g.yaw, angle(this.player, q)));
  }
  option() {
    const pet = !this.companion && this.petSpot(this.player);
    if (pet) return pet;
    const offers = this.choices.filter((q) => range(q, this.player) < 1.51 && (!cleaningSpot(q) || this.player.x > 40.45));
    const taken = new Set(Array.from(this.staff.values(), (w) => w.visit?.id));
    const dance = offers.filter((q) => q.act === 'dance' && !taken.has(q.id));
    if (dance.length) return dance.sort((a, b) => range(this.player, a) - range(this.player, b))[0];
    // The oven faces a chair across a narrow aisle. Standing at an
    // appliance wins even if the camera is still looking over the table.
    const rank = (q: Spot) => (cleaningSpot(q) ? range(q, this.player) + 0.595 * Math.abs(delta(this.g.yaw, q.yaw)) :
      q.act === 'wc' ? range(q, this.player) + 0.37 * Math.abs(delta(this.g.yaw, 0)) : eatHere(q) ? range(q, this.player) + 0.204 * Math.abs(delta(this.g.yaw, q.yaw)) : this.focus(q)) +
      (taken.has(q.id) ? q.act === 'dine' ? 1.6 : 0.54 : 0);
    return this.seats.choose(offers.sort((a, b) => rank(a) - rank(b))[0], taken);
  }
  // Aiming is based on the camera, including while strafing or standing still.
  // Only accept the approach side of an item, never toss across walls.
  private guide = new ThrowGuide(this.scene);
  private chargeStart?: number;
  private aimCache?: { time: number; yaw: number; x: number; z: number; power: number; worker: Worker; target: ReturnType<typeof planLob> };
  private plan() {
    const w = this.companion;
    if (!w || !this.holding || this.decor.pick >= 0) return;
    const { time, player: { x, z }, throwPower: power, g: { yaw }, aimCache: prev } = this;
    if (prev && prev.time === time && prev.yaw === yaw && prev.worker === w &&
        prev.x === x && prev.z === z && prev.power === power) return prev.target;
    const target = planLob(this, w);
    this.aimCache = { time, yaw, x, z, power, worker: w, target };
    return target;
  }
  get throwPower() {
    return this.chargeStart === undefined ? 0 : clamp((this.time - this.chargeStart - 0.12) / 1.08, 0, 1);
  }
  startThrow() {
    if (this.holding && this.companion && this.decor.pick < 0 && this.chargeStart === undefined) this.chargeStart = this.time;
  }
  cancelThrow() {
    this.chargeStart = undefined;
    this.aimCache = undefined;
  }
  releaseThrow() {
    if (this.chargeStart === undefined) return;
    this.sendToSpot();
    this.cancelThrow();
  }
  private dodgeUntil = 0;
  private dodgeYaw = 0;
  traversalKey(key: string) {
    if (this.player.riding || this.using || this.decor.pick >= 0 || (key === 'KeyJ' && this.holding)) return false;
    const input = jumpButton(this.g, key);
    if (input !== 'Jump' && input !== 'Space') return false;
    const p = this.player;
    if (p.jumping || this.time < this.dodgeUntil) return true;
    if (input === 'Jump') {
      p.jumping = true;
      p.vy = this.holding ? 5.15 : 6.1;
      p.jumpHigh = 0;
      p.landTime = 0;
    } else {
      this.dodgeUntil = this.time + 0.43;
      this.dodgeYaw = this.g.input() ?? p.yaw;
    }
    return true;
  }
  availableFor(w: Worker, q: Spot) {
    if (w.actor.role === 'manqu' && q.act === 'pet') return false;
    return this.seats.compatible(q, w) && !this.together.reserved(q) && q.id !== this.using?.id;
  }
  aimSpot() {
    return this.plan()?.spot;
  }
  assign(w: Worker, spot: Spot, toss = false) {
    this.restAt(w, spot, 55, true);
    if (toss) {
      w.toss = flightFor(this, spot);
      Object.assign(w.actor, point(this.player.x, this.player.z));
    }
    this.cancelThrow();
    this.companion = undefined;
    this.holding = false;
    const s = this.g.save;
    if (!['wc', 'shower', 'wash', 'dry', 'sweep', 'mop', 'wipe'].includes(spot.act)) {
      s.pastimes[w.actor.role] = spot.act;
      this.g.persist();
    }
    this.say(`${names[w.actor.role]} · ${spot.label} · 稍后自动归队`);
  }
  freeLanding() {
    return this.plan()?.point;
  }
  sendToSpot() {
    const w = this.companion;
    if (!w || !this.holding) return;
    // Revalidate the reservation on release in case another guest arrived
    // between the last rendered frame and the mouse-up event.
    this.aimCache = undefined;
    const target = this.plan();
    if (!target) return;
    if (target.spot) return this.assign(w, target.spot, true);
    this.companion = undefined;
    this.holding = false;
    this.cancelThrow();
    w.rest = 2.4;
    w.actor.pace = 0;
    w.toss = flightFor(this, target.point);
    this.ttl = 0;
  }
  private gesture?: { worker: Worker; start: number };
  beginGesture() {
    const worker = this.companion || this.resident;
    if (worker && !this.using && this.decor.pick < 0) this.gesture = { worker, start: this.time };
  }
  finishGesture(long = false) {
    const press = this.gesture;
    this.gesture = undefined;
    if (
      !press ||
      this.spar?.has(press.worker.actor) ||
      press.worker.toss ||
      (this.companion ? press.worker !== this.companion : range(press.worker.actor, this.player) > 2.1 && this.resident !== press.worker)
    ) return;
    if (!long && !this.companion && (this.joinDance() || this.mealTarget() || this.seats.join(this.option()))) {
      this.lifeKey('KeyT');
      return;
    }
    if (!long && !this.companion && press.worker.actor.role === 'manqu' && this.petSpot(this.player)) {
      this.lifeKey('KeyT');
      return;
    }
    this.lifeKey(this.holding || long ? 'KeyG' : 'KeyF', press.worker);
  }
  mealTarget() {
    const q = this.option();
    if (!q || !eatHere(q) || (range(q, this.player) > 0.34 && Math.abs(delta(this.g.yaw, q.yaw)) > 1.32)) return;
    if (!Array.from(this.staff.values()).some((w) => w.visit?.id === q.id)) return q;
  }
  joinDance() {
    const q = this.option();
    return (
      q?.act === 'dance' &&
      !Array.from(this.staff.values()).some((w) => w.visit?.id === q.id) &&
      Math.abs(delta(this.g.yaw, Math.PI)) < 1.22
    );
  }
  get testRide() {
    const p = this.player;
    if (this.companion || this.using || p.jumping || this.decor.pick >= 0 || p.x > -14.5) return undefined;
    return bays.find((b, i) => i < this.g.save.mopeds && Math.abs(b.x - p.x) <= 0.73 && Math.abs(b.z - p.z) < 1.83);
  }
  get canEat() {
    return eatHere(this.using) && !this.together.active && !this.player.riding && this.decor.pick < 0;
  }
  diners() {
    return guestList(this);
  }
  inviteDiner(r: Role) {
    return callGuest(this, r);
  }
  serve(id: number) {
    if (!this.canEat || !this.using || !validMeal(id)) return;
    putOrder(this.using, id, this.time - this.startedUsing);
    this.ttl = 0;
  }
  // The full-length mirror and the wardrobe are usable even when their
  // dance or hide spot is occupied. Never interrupt an ongoing activity.
  get atMirror() {
    if (this.player.x < 17 || this.decor.pick >= 0 || this.companion || this.using || this.chores.active ||
      this.player.jumping || this.player.riding || this.together.active || this.spar?.manual ||
      this.finish?.has(this.player) || this.time < this.dodgeUntil) return false;
    return this.choices.some((q) => (q.act === 'dance' || q.act === 'wardrobe') && range(this.player, q) < 1.51);
  }
  lifeTip() {
    if (this.chores.active) return this.chores.hint();
    if (this.together.active) return this.together.hint();
    if (this.player.riding) return '<kbd>F</kbd> 下车\u3000·\u3000室内仅可试坐';
    if (this.testRide) return '<kbd>F</kbd> 试坐电摩';
    const aid = !this.using && !this.companion && this.finish?.hint();
    if (aid) return aid;
    if (this.spar?.manual) return this.spar.hint();
    if (this.using && this.seats.panel) return this.lounge.hint(this.using.act === 'dance' ? danceName(this.puppet) : '');
    if (this.using && this.canEat) return `${mealStatus(this.using, this.time - this.startedUsing)}\u3000<kbd>E</kbd> ${this.using.act === 'dine' ? '点餐 / 邀请' : '选餐'}\u3000<kbd>F</kbd> 结束`;
    if (this.using && commands[this.using.act]) return `<kbd>E</kbd> ${commands[this.using.act]}\u3000<kbd>F</kbd> 结束`;
    if (this.using) return `${this.games.hint() || this.using.label}\u3000<kbd>F</kbd> 结束`;
    if (this.seats.hint()) return this.seats.hint();
    const spot = this.option();
    if (this.companion) {
      if (this.chargeStart !== undefined) {
        const q = this.aimSpot() || this.freeLanding();
        const distance = q ? range(q, this.player) : 0;
        const label = this.aimSpot()?.label;
        return `松开左键${label ? ` · ${label}` : '抛出'} · ${Math.round(this.throwPower * 100)}% · ${distance.toFixed(1)} 米<progress max="1" value="${this.throwPower}"></progress>`;
      }
      const aim = this.holding && this.aimSpot();
      const drop =
        spot && !Array.from(this.staff.values()).some((w) => w.visit?.id === spot.id)
          ? spot.label
          : this.holding
            ? '放下'
            : '松手';
      return `<kbd>F</kbd> ${drop}${this.holding ? `\u3000<kbd>左键</kbd> ${aim ? '抛送 · 长按蓄力' : '抛出 · 长按蓄力'}` : '\u3000长按抱起\u3000<kbd>E</kbd> 相约'}`;
    }
    const w = this.resident;
    const holder = spot && this.seats.at(spot.id);
    if (holder && !holder.toss && spot) return `<kbd>T</kbd> 长按请${names[holder.actor.role]}让位\u3000·\u3000${spot.label}`;
    if (w && spot && (cleaningSpot(spot) || spot.act === 'wc')) return `<kbd>T</kbd> ${spot.label}\u3000<kbd>F</kbd> 牵手 · 长按抱起`;
    if (w && spot && this.mealTarget()) return `<kbd>F</kbd> ${spot.act === 'dine' ? '一起吃饭' : spot.label} · 长按抱起`;
    if (w && this.joinDance()) return '<kbd>F</kbd> 加入对镜跳舞';
    if (spot && this.seats.join(spot)) return `<kbd>F</kbd> ${spot.id === 'pcGuest' ? '坐到膝上 · 共用电脑' : `加入 · ${spot.label}`}`;
    if (w?.actor.role === 'manqu' && spot?.id === 'manqu') return '<kbd>F</kbd> 摸摸满区 · 长按抱起';
    if (w && this.offers.suggested(w)) return `<kbd>E</kbd> 回应${names[w.actor.role]}\u3000<kbd>F</kbd> 牵手 · 长按抱起`;
    if (w) return `${names[w.actor.role]}\u3000<kbd>F</kbd> 牵手 · 长按抱起`;
    if (spot) return `<kbd>F</kbd> ${spot.label}`;
    return '';
  }
  lifeKey(key: string, selected?: Worker) {
    const p = this.player;
    if ((p.jumping || this.time < this.dodgeUntil) && ['KeyT', 'KeyF', 'KeyG', 'KeyE'].includes(key)) return true;
    if (key === 'KeyF' && p.riding) {
      p.riding = false;
      p.z += 1.42;
      return true;
    }
    const bike = this.testRide;
    if (key === 'KeyF' && bike) {
      Object.assign(p, bike, { yaw: Math.PI, riding: true });
      return true;
    }
    if (this.using && commands[this.using.act] && key === 'KeyE') {
      interact(this.using, this.time - this.startedUsing);
      return true;
    }
    if (this.using && this.games.game && (key === 'Space' || key === 'KeyE')) {
      this.games.hit();
      return true;
    }
    if (key === 'KeyJ' && this.companion && this.holding) {
      this.sendToSpot();
      return true;
    }
    if (this.decor.pick >= 0) return false;
    if (!selected && key === 'KeyF' && !this.companion && (this.using || (!this.resident && this.option()))) key = 'KeyT';
    if (key === 'KeyT') {
      if (this.using) {
        this.using = undefined;
        return true;
      }
      const spot = this.option();
      if (!spot) {
        this.say('靠近床边、沙发或其他生活设施');
        return true;
      }
      if (!this.companion && this.chores.take(spot)) return true;
      const busy = Array.from(this.staff.values()).find((w) => w.visit?.id === spot.id);
      if (busy) {
        if (!this.companion && this.g.keys.has('KeyT')) this.seats.request(spot, busy);
        else this.say(`${names[busy.actor.role]} 正在这里 · 长按 T 请她让位`);
        return true;
      }
      const w = this.companion;
      if (w) {
        this.assign(w, spot);
      } else {
        this.useSpot(spot);
      }
      return true;
    }
    if (!['KeyF', 'KeyG'].includes(key)) return false;
    this.using = undefined;
    const w = selected || this.companion || this.resident;
    if (!w) {
      this.say('先走到想互动的住客身边');
      return true;
    }
    const hold = key === 'KeyG';
    if (this.companion && this.holding === hold) {
      const spot = this.option();
      if (spot && !Array.from(this.staff.values()).some((v) => v.visit?.id === spot.id)) {
        this.assign(w, spot);
        return true;
      }
      this.companion = undefined;
      this.holding = false;
      w.rest = 4;
      w.visit = undefined;
      this.say(`已松开 · ${names[w.actor.role]}`);
    } else {
      this.dismiss(w);
      this.companion = w;
      this.holding = hold;
      this.cancelThrow();
      this.ttl = 0;
    }
    return true;
  }
  useSpot(spot: Spot) {
    this.using = { ...spot };
    if (spot.act === 'dine' || spot.act === 'reheat') putOrder(this.using, spot.act === 'reheat' ? 7 : this.g.save.supper, 0);
    if (spot.act === 'drink') putOrder(this.using, [4, 6, 8].includes(this.g.save.supper) ? this.g.save.supper : spot.id === 'fridge' ? 8 : 4, 1.23);
    this.ttl = 0;
    this.games.start(spot);
    this.startedUsing = this.time;
    this.orbitStart = this.g.yaw;
    this.pitchStart = this.g.pitch;
    this.player.yaw = spot.yaw;
  }
  restAt(w: Worker, spot: Spot, seconds: number, manual = false) {
    this.arrangeVisit(w, favouriteOrder(w, spot, this.g.save.runs), seconds, manual);
  }
  arrangeVisit(w: Worker, spot: Spot, seconds: number, manual = false) {
    w.visit = spot;
    w.manual = manual;
    w.visitedAt = undefined;
    w.rest = seconds;
    this.places.set(w.actor.role, spot);
    w.route = manual ? [] : this.route(w.actor, spot);
    if (manual) Object.assign(w.actor, point(spot.x, spot.z));
  }
  interact() {
    if (this.decor.pick >= 0) {
      const result = this.decor.place(this.player);
      if (this.decor.pick < 0) this.say(result);
      else this.ttl = 0; // The placement preview already shows the reason.
      return '';
    }
    const s = this.nearby;
    if (!s) {
      const w = this.resident;
      if (w) return 'staff';
      this.say('走近设备，或直接按 B 管理');
      return '';
    }
    if (s.id !== 'drill') return s.id;
    if (this.time - this.lastMine < 0.45) return '';
    this.lastMine = this.time;
    const k = this.g.save;
    const n = k.manual % 5 === 4 ? 5 : 2;
    k.bank += n;
    k.manual++;
    this.g.persist();
    this.say(`${n > 2 ? '富矿！' : '开采成功'}\u3000矿石 +${n}`);
    return 'mine';
  }
  follow(w: Worker, dt: number) {
    const p = this.player;
    const { puppet: b, actor: a } = w;
    b.root.visible = !this.holding;
    b.shadow.visible = !this.holding;
    if (this.holding) {
      const side = p.yaw + Math.PI / 2;
      const at = [side, p.yaw + Math.PI, side - Math.PI, p.yaw]
        .map(yaw => point(p.x + 0.78 * Math.sin(yaw), p.z - 0.78 * Math.cos(yaw)))
        .find(q => this.free(q.x, q.z)) || p;
      a.x = at.x;
      a.z = at.z;
      a.yaw = p.yaw;
      a.pace = p.pace;
      a.walk = p.walk;
      return;
    }
    this.pairWalk.tick(this, w, dt);
    b.update(a, this.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
  }
  // The flat is already lived in when the door opens. Keep the first two
  // idle guests nearby, then start other residents at their favourite free
  // amenities. This only runs when their model first joins the household.
  private settle(w:Worker) {
    const { save } = this.g;
    const { role } = w.actor;
    if (w.slot !== -1 || w.index < 2 || save.jobs[role] !== '休息' || this.helpers.helpers[role]) return;
    const taken = new Set(Array.from(this.staff.values(), o => o.visit?.id));
    if (this.using)taken.add(this.using.id);
    const open = this.choices.filter(q => !taken.has(q.id) && !['pcGuest', 'ping3', 'ping4', 'mop', 'sweep', 'wipe'].includes(q.id) && q.act !== 'wc' && q.act !== 'shower' &&
      !this.together.reserved(q) && range(q, this.player) > 1.37 &&
      Array.from(this.places.values()).every(p => range(p, q) > 0.72));
    const seed = w.index * 47 + save.runs * 13;
    const spot = choosePastime(save, role, open, seed, 0);
    if (!spot) return;
    w.slot = 0;
    w.prior = spot.id;
    w.visit = favouriteOrder(w, spot, save.runs);
    w.actor.x = spot.x;
    w.actor.z = spot.z;
    w.actor.yaw = spot.yaw;
    w.visitedAt = this.time - 1.3 - (seed % 66) * 0.11;
    w.rest = 9.7 + (seed % 176) * 0.154;
    w.rounds = 1;
    this.places.set(role, spot);
    this.motion.seated(w.puppet, spot, this.time);
  }
  pauseWorker(w: Worker) {
    const taken = new Set(Array.from(this.staff.values(), (v) => v.visit?.id));
    if (this.using) taken.add(this.using.id);
    const round = w.rounds++;
    const seed = this.roster.indexOf(w.actor.role) + round * 11;
    const open = this.choices.filter((q) => this.availableFor(w, q) && !taken.has(q.id) && range(q, this.player) > 1.18 &&
      (!this.seats.curated || circle(q) !== this.seats.group) &&
      (q.id !== 'pcGuest' || taken.has('pc') || this.using?.id === 'pc') &&
      (!['ping3', 'ping4'].includes(q.id) || (taken.has('ping') && taken.has('ping2'))));
    if (w.actor.role === 'manqu' && this.g.save.homeTech.pet && round % 2 === 0) {
      this.restAt(
        w,
        { ...point(32.3, -1.83), seat: point(32.3, -2.85, 0.21), id: 'nest', label: '回窝打盹', act: 'sleep', yaw: Math.PI },
        17,
      );
      return;
    }
    const hungry = (round > 0 || !this.g.save.pastimes[w.actor.role]) && (round + Math.max(0, this.roster.indexOf(w.actor.role))) % 4 === 0;
    const seat = hungry ? open.find((o) => o.act === 'dine' && w.prior !== o.id) : undefined;
    const selected = seat || choosePastime(this.g.save, w.actor.role, open, seed, round, w.prior);
    const rack = round > 0 && seed % 6 === 0 && !seat
      ? open.find(q => q.act === (round % 2 ? 'sweep' : 'mop'))
      : undefined;
    const spot = rack || selected;
    if (!spot) {
      w.breakAt = this.time + 7;
      return;
    }
    w.prior = spot.id;
    this.restAt(w, spot, (w.job === '休息' ? 26 : 13) + (seed % 12));
  }
  // Long tasks (delivery, chores and invitations) use the same turn,
  // traffic priority, wall clearance and animation clock as ordinary jobs.
  walkRoute(w: Worker, dt: number, speed: number) {
    const a = w.actor;
    a.pace = 0;
    const flow = w.route.length ? this.traffic.progress(w) : 1;
    const target = w.route[0];
    if (target) {
      const d = range(a, target);
      if (d < 0.003) w.route.shift();
      else {
        const heading = angle(a, target);
        const turn = delta(a.yaw, heading);
        a.yaw += clamp(turn, -dt * 6.16, dt * 6.16);
        // Turn before striding, but never round a corner through a wall.
        const stride = Math.max(0.06, Math.cos(Math.min(1.52, Math.abs(turn) * 0.812)));
        const step = Math.min(d, dt * flow * stride * Math.min(speed, w.route.length > 1 ? speed : 0.511 + d * 3.48));
        const x = a.x + Math.sin(heading) * step;
        const z = a.z - Math.cos(heading) * step;
        const ax = a.x;
        const az = a.z;
        // A smoothed segment can graze the very tip of a bed or a games
        // table between grid samples. Follow its edge for the final step.
        if (this.free(x, z) || !this.free(ax, az)) {
          a.x = x;
          a.z = z;
        } else if (Math.abs(x - ax) > 0.0001 && this.free(x, az)) a.x = x;
        else if (Math.abs(z - az) > 0.0001 && this.free(ax, z)) a.z = z;
        else w.route = this.route(a, w.route[w.route.length - 1]);
        const travel = Math.hypot(a.x - ax, a.z - az);
        a.walk += travel * 3.75;
        a.pace = travel / Math.max(dt, 0.001);
      }
    }
  }
  busy(w: Worker) {
    return this.chores.busy(w) || this.dinner.has(w) || !!w.toss || this.companion === w || this.together.active?.worker === w ||
      !!this.spar?.has(w.actor) || !!this.finish?.has(w.actor) || this.petting(w);
  }
  dismiss(w: Worker) {
    this.chores.interrupt(w);
    this.dinner.release(w);
    this.social.release(w);
    this.places.delete(w.actor.role);
    w.visit = undefined;
    w.visitedAt = undefined;
    w.rest = 0;
    w.manual = false;
    w.slot = -2;
    w.route = [];
    w.actor.pace = 0;
  }
  updateWorker(w: Worker, dt: number) {
    const { actor: a, puppet: b, index: i } = w;
    const { save } = this.g;
    const helper = this.helpers.helpers[a.role];
    const next = helper?.job || save.jobs[a.role] || '休息';
    const j = next === '厨师' || next === '清洁' ? 0 : jobs.indexOf(next);
    const slot = helper ? this.roster.filter((r) => this.helpers.helpers[r]?.job === next).indexOf(a.role) + 1 : 0;
    const anchor = assignments[j];
    const moving = j === 2 || !j;
    const stops =
      j === 2 ? deliveries.filter((q) => (q.x < -5 ? save.room >= 1 : q.x > 5 ? save.room >= 2 : true)) : this.corners;
    b.indoor = true;
    hideTool(b);
    if (w.load) w.load.visible = false;
    if (this.together.active?.worker === w) {
      b.update(a, this.time, dt);
      b.arm.visible = false;
      b.offhand.visible = false;
      return;
    }
    if (this.spar?.has(a) || this.finish?.has(a)) {
      b.update(a, this.time, dt);
      b.arm.visible = false;
      b.offhand.visible = false;
      if (this.finish) this.finish.pose(a, b);
      else this.spar?.pose(a, b);
      return;
    }
    if (w.toss) {
      fly(w, w.toss, this.time, dt);
      return;
    }
    if (this.companion === w) {
      this.follow(w, dt);
      return;
    }
    if (this.greeting?.visitor === w) {
      const q = this.petSpot(a);
      if (q) {
        a.pace = 0;
        b.update(a, this.time, dt);
        b.arm.visible = false;
        b.offhand.visible = false;
        activityPose(b, q, this.time, this.time - this.greeting.start);
        return;
      }
    }
    if ((this.using?.id === 'manqu' || this.greeting) && a.role === 'manqu') {
      a.pace = 0;
      a.yaw = angle(a, this.greeting?.visitor.actor || this.player);
      b.update(a, this.time, dt);
      b.arm.visible = false;
      b.offhand.visible = false;
      return;
    }
    if (this.dinner.update(w, dt)) return;
    if (this.chores.worker(w, dt)) return;
    if (w.rest > 0 && !w.route.length) {
      w.rest -= dt;
      if (w.rest <= 0) {
        w.visit = undefined;
        w.manual = false;
        w.visitedAt = undefined;
        w.slot = -2;
        if (next === '休息' && w.rounds % 3 !== 0) this.pauseWorker(w);
      }
    }
    if (w.rest <= 0 && (w.slot !== slot || w.job !== next)) {
      const init = w.slot === -1;
      w.job = next;
      w.slot = slot;
      w.stop = (j === 2 ? slot : i * 17) % stops.length;
      w.pause = moving ? (j === 2 ? 0.6 + slot * 0.26 : 2 + i * 0.82) : 0;
      w.breakAt = this.time + (init ? 6 + ((this.roster.indexOf(a.role) * 19 + 17) % 47) : 45 + ((i * 5) % 36));
      if (!j || slot > 2) w.breakAt = this.time + (init ? 2 + i * 0.47 : 8 + i * 0.61);
      w.route = [];
      const offset = slot === 1 ? 1.06 : slot === 2 ? -1.06 : 0;
      const target = moving ? stops[w.stop] : point(anchor.x + (j === 5 ? 0 : offset), anchor.z + (j === 5 ? offset : 0));
      const goal = this.reserve(a.role, target);
      if (init || !this.free(a.x, a.z)) {
        Object.assign(a, goal);
        a.yaw = moving ? angle(a, this.player) : angle(a, stations[[0, 1, 1, 6, 7, 10, 8, 9][j]]);
      } else w.route = this.route(a, goal);
    }
    a.pace = 0;
    // Stagger breaks so the same fixed station never sends two people off
    // at once. Income is the long-run output of a shift, including downtime.
    if (w.rest <= 0 && this.time >= w.breakAt && !w.route.length) {
      if (!moving && Array.from(this.staff.values()).some((v) => v !== w && v.job === next && v.rest > 0)) {
        w.breakAt = this.time + 5;
      } else this.pauseWorker(w);
    }
    if (moving && !w.route.length && w.rest <= 0) {
      w.pause -= dt;
      if (w.pause <= 0) {
        w.stop = (w.stop + (j === 2 ? 1 : 31)) % stops.length;
        w.route = this.route(a, this.reserve(a.role, stops[w.stop]));
        w.pause = j === 2 ? 1.25 : 4.5 + i * 0.53;
      }
    }
    const target = w.route[0];
    if (target) {
      const invited = w.manual && w.visit && range(a, w.visit) > 3.4;
      const speed = invited ? 3.04 : a.x > 17 ? 2.63 : j === 2 ? 1.93 : this.social.has(w) && w.visit && range(a, w.visit) > 2.3 ? 2.34 : 1.4;
      this.walkRoute(w, dt, speed);
    } else if (w.rest > 0) {
      a.yaw = w.visit?.yaw ?? angle(a, this.player);
    } else if (!moving) {
      const machine = stations[[0, 1, 1, 6, 7, 10, 8, 9][j]];
      a.yaw += clamp(delta(a.yaw, angle(a, machine)), -dt * 5.27, dt * 5.27);
    } else if (!j) {
      const near = range(a, this.player) < 2.86;
      const look = near ? angle(a, this.player) : Math.atan2(-a.x, a.z) + Math.sin(this.time * 0.53 + i * 2.17) * 0.52;
      a.yaw += clamp(delta(a.yaw, look), -dt * 2.43, dt * 2.43);
    }
    a.act = 'idle';
    b.update(a, this.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (w.rest > 0) {
      if (!target && w.visit) {
        w.visitedAt ??= this.time;
        if (this.social.staged(w)) return;
        activityPose(
          b,
          w.visit,
          w.visit.act === 'spar' || w.visit.act === 'dance' ? this.time : this.time + i,
          this.time - w.visitedAt,
          this.games,
        );
        this.syncSport(a, b, w.visit);
      }
      return;
    }
    if (j === 2 && !w.load) w.load = parcel(b.root, mascot(a.role));
    if (w.load) w.load.visible = j === 2 && (!!target || w.pause < 0.6);
    if (j && (!target || j === 2)) {
      const work = j === 2 ? 0 : Math.sin(this.time * 3.15 + i);
      b.pivot.rotation.x += 0.07 + 0.062 * work;
      for (const side of [-1, 1]) {
        const arm = side > 0 ? 'Left' : 'Right';
        b.turn(`${arm}Arm`, -0.78 + 0.21 * side * work, 0, -side * 0.29);
        b.turn(`${arm}ForeArm`, -0.68 + 0.19 * work);
      }
    }
    b.shadow.position.y = 0.028;
  }
  tick(dt: number) {
    const { g } = this;
    const p = this.player;
    const { save } = g;
    this.time += dt;
    if (!this.holding || !this.companion) this.cancelThrow();
    if (p.jumping) {
      p.y += dt * (p.vy - 10.5 * dt);
      p.vy -= 21 * dt;
      p.jumpHigh = Math.max(p.jumpHigh, p.y);
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.jumping = false;
        p.landTime = 0.16;
      }
    } else p.landTime = Math.max(0, p.landTime - dt);
    if (this.gesture) {
      if (!g.keys.has('KeyF')) this.gesture = undefined;
      else if (this.time - this.gesture.start >= 0.32) this.finishGesture(true);
    }
    this.ttl -= dt;
    production(save, dt);
    this.lastSave += dt;
    if (this.lastSave > 7) {
      g.persist();
      this.lastSave = 0;
    }
    this.bouts(dt);
    this.seats.tick();
    const rolling = this.time < this.dodgeUntil && !this.spar?.manual;
    const dir = this.together.active || p.riding || this.spar?.manual || this.finish?.has(p) ? null : rolling ? this.dodgeYaw : g.input();
    if (dir !== null || this.decor.pick >= 0) this.using = undefined;
    const speed = rolling ? 6.4 : (g.keys.has('ShiftLeft') || g.keys.has('ShiftRight') ? 5.4 : this.slow ? 1.268 : this.chores.active ? 1.64 : 3.1) * (this.companion && this.holding ? 0.79 : 1);
    if (!this.spar?.manual) p.pace = dir === null ? 0 : speed;
    if (dir !== null) {
      p.yaw = dir;
      p.walk += dt * speed * 2.15;
      const x = p.x + Math.sin(dir) * speed * dt;
      const z = p.z - Math.cos(dir) * speed * dt;
      if (this.free(x, p.z)) p.x = x;
      if (this.free(p.x, z)) p.z = z;
    }
    p.act = rolling && !this.holding ? 'roll' : this.time - this.lastMine < 0.45 ? 'light' : 'idle';
    p.duration = rolling ? 0.43 : 0.46;
    p.elapsed = rolling ? 0.43 + this.time - this.dodgeUntil : this.time - this.lastMine;
    this.together.tick(dt);
    if (save.homeTech.loft && !save.loftVisited && this.upstairs) {
      save.loftVisited = true;
      if (this.msg === loftHint) this.ttl = 0;
      g.persist();
    }
    this.puppet.carry(this.companion && this.holding ? this.companion.actor.role : null, 'cradle');
    this.motion.enter(this.puppet, this.time, this.using, !!this.together.active || !!this.spar?.manual ||
      !!this.finish?.has(p) || rolling || !!p.jumping || !!p.riding || !!this.meet);
    releasePose(this.puppet);
    this.puppet.update(p, this.time, dt);
    this.puppet.arm.visible = false;
    this.puppet.offhand.visible = false;
    hideTool(this.puppet);
    if (this.spar?.manual) this.spar.pose(p, this.puppet);
    if (this.finish?.has(p)) this.finish.pose(p, this.puppet);
    if (save.layout.length !== this.decor.placed) this.decor.rebuild();
    if (this.layout !== this.decor.walls) {
      this.layout = this.decor.walls;
      this.choices = amenities(save).filter((q) => this.free(q.x, q.z));
      if (this.using && this.using.id !== 'manqu' && !this.choices.some((q) => q.id === this.using?.id)) this.using = undefined;
      this.places.clear();
      this.corners = [...resting];
      for (let x = -13.5; x <= 13.5; x += 0.9) for (let z = -4.5; z <= 4.5; z += 0.9) {
          if (
            Math.abs(Math.abs(x) - 5.5) < 0.85 ||
            !clear(x, z, save.room) ||
            this.decor.walls.some((o) => overlaps(x, z, o, 0.31))
          ) continue;
          this.corners.push(point(x, z));
        }
      const priority = (r: Role) => (this.helpers.helpers[r] ? 1 : save.jobs[r] === '休息' ? 2 : 0);
      const last = save.lastEvening?.role;
      // Seat the last date by the front door only when they are free to lounge.
      this.roster.sort((a, b) => priority(a) - priority(b) ||
        (priority(a) === 2 ? Number(b === last) - Number(a === last) : 0));
      this.paths = indoorPaths((x, z) => this.free(x, z), !!save.homeTech.loft);
      for (const worker of Array.from(this.staff.values())) {
        const q = worker.visit;
        if (q?.id === 'nest' && save.homeTech.pet) continue;
        if (q && this.social.retain(worker)) {
          this.places.set(worker.actor.role, q);
          if (worker.route.length) worker.route = this.route(worker.actor, q);
          continue;
        }
        const visit = q && this.choices.find((v) => v.id === q.id && range(v, q) < 0.1);
        if (visit) {
          worker.visit = q?.dish ? { ...visit, dish: q.dish, served: q.served } : visit;
          worker.route = this.route(worker.actor, visit);
          this.places.set(worker.actor.role, visit);
          continue;
        }
        worker.visit = undefined;
        worker.rest = 0;
        worker.route = [];
        worker.slot = worker.slot === -1 ? -1 : -2;
      }
    }
    if (this.using) {
      this.games.tick(dt, g.keys);
      activityPose(this.puppet, this.using, this.time, this.time - this.startedUsing, this.games);
      this.syncSport(p, this.puppet, this.using);
    } else if (this.games.anchor && this.together.active?.plan.key !== 'film') this.games.start();
    this.chores.tick(dt);
    this.puppet.root.position.y += floorY(p.x);
    this.puppet.shadow.position.y += floorY(p.x);
    this.dinner.tick(dt);
    this.greetings();
    this.social.tick();
    this.games.residents(
      dt,
      Array.from(this.staff.values(), (w) => (w.visit && !w.toss && !w.route.length ? w.visit.id : '')),
    );
    let lounge = 0;
    for (let i = 0; i < this.roster.length; i++) {
      const r = this.roster[i];
      let w = this.staff.get(r);
      if (!w) {
        w = {
          actor: actor(r, assignments[0], i + 1),
          puppet: new Puppet(this.scene, r),
          job: '休息',
          index: i,
          route: [],
          stop: 0,
          pause: 0,
          slot: -1,
          breakAt: 0,
          rest: 0,
          rounds: 0,
        };
        this.staff.set(r, w);
      }
      w.index = save.jobs[r] === '休息' && !this.helpers.helpers[r] ? lounge++ : i;
      if (w.slot === -1) this.settle(w);
      const seated = w.rest > dt && !w.route.length ? w.visit : undefined;
      this.motion.enter(w.puppet, this.time, seated, !!w.toss || this.companion === w ||
        this.together.active?.worker === w || !!this.finish?.has(w.actor) || !!this.spar?.has(w.actor) || this.social.staged(w));
      releasePose(w.puppet);
      this.updateWorker(w, dt);
      w.puppet.root.position.y += floorY(w.puppet.root.position.x);
      w.puppet.shadow.position.y += floorY(w.actor.x);
    }
    if (this.together.pending) {
      const { role, key, nearby } = this.together.pending;
      this.together.pending = undefined;
      this.together.begin(role, key, nearby);
    }
    this.social.pose();
    this.offers.tick(this);
    this.offers.pose(this);
    this.lounge.tick(dt);
    this.motion.apply(this.puppet, this.time);
    for (const w of this.staff.values()) this.motion.apply(w.puppet, this.time);
    this.dinner.pose();
    if (this.companion && !this.holding) this.pairWalk.pose(this, this.companion);
    else this.pairWalk.clear();
    this.together.pose();
    this.lounge.pair();
    if (this.meet) {
      this.using = undefined;
      this.findResident(this.meet);
      this.meet = undefined;
    }
  }
  // Prepare the visible apartment in one batch. Compiling the full scene
  // would also compile every locked room and hidden furnishing. Reuse the
  // scene's lights, and do not reparent the meshes used by the simulation.
  prime() {
    this.world(this.g.save, this.time, this.occupied, this.player.x);
    const { renderer } = this.view;
    const batch = new T.Group();
    this.scene.traverseVisible((o) => {
      if (o instanceof T.Mesh) batch.children.push(o);
    });
    const prior = renderer.shadowMap.enabled;
    try {
      renderer.shadowMap.enabled = !compact;
      return renderer.compileAsync(batch, this.camera, this.scene);
    } finally {
      renderer.shadowMap.enabled = prior;
    }
  }
  render() {
    const v = this.view;
    const { g } = this;
    const p = this.player;
    const aim = this.aimSpot();
    this.guide.show(this, this.plan(), this.chargeStart !== undefined);
    this.occupied.clear();
    const evening = this.together.active;
    if (evening && !evening.onFoot) for (const id of evening.plan.hold) this.occupied.add(id);
    if (evening?.plan.key === 'film' && !evening.onFoot) this.occupied.add('film');
    const active = (q: Spot, elapsed: number) => {
      this.occupied.add(q.id);
      if (warming(q, elapsed)) this.occupied.add(`heat:${q.dish}`);
    };
    if (this.using) active(this.using, this.time - this.startedUsing);
    for (const w of Array.from(this.staff.values())) if (w.visit && !w.toss && !w.route.length) active(w.visit, this.time - (w.visitedAt ?? this.time));
    this.world(g.save, this.time, this.occupied, p.x);
    const using = new Map<string, Use>();
    if (this.using)using.set(this.using.id, { spot: this.using, elapsed: this.time - this.startedUsing });
    for (const w of this.staff.values()) if (w.visit && !w.toss && !w.route.length && w.visitedAt !== undefined)using.set(w.visit.id, { spot: w.visit, elapsed: this.time - w.visitedAt });
    this.together.decorate(using);
    this.decor.update(p, this.time, using);
    // A small three-quarter view keeps both walkers in the frame. Use
    // the ordinary obstruction ray for the offset, including on the stairs.
    const walking = evening?.onFoot ? evening : undefined;
    const coverage = walking ? T.MathUtils.smoothstep(walking.time, 0, 0.52) : 0;
    const yaw = g.yaw + coverage * 0.168;
    const slope = clamp((p.x - 12.5) / 2, 0, 1) * clamp((22 - p.x) / 2, 0, 1);
    const lift = p.y * 0.62;
    const up = this.decor.pick >= 0 ? clamp(0.497 + g.pitch * 0.63, 0.231, 0.912) : clamp(g.pitch + coverage * 0.14 - Math.sin(yaw) * 0.52 * slope, -0.55, 0.96);
    const cam = this.camera;
    let d = 0.1;
    for (let j = 0.15; j <= 3.22; j += 0.067) {
      const x = p.x - Math.sin(yaw) * j * Math.cos(up);
      const y = floorY(p.x) - floorY(x) + lift + 1.46 + Math.sin(up) * j + 0.12 * j;
      const z = p.z + Math.cos(yaw) * j * Math.cos(up);
      // At high pitch the ray through the centre still clears the balcony
      // door, while the lintel covers the upper third of the actual viewport.
      if (p.x > 31 && p.x < 37.37 && p.z < -5.08 && z > -4.736 && y > 2.169) break;
      if (!this.free(x, z, y, 0.13) || y > 3.58 || y < 0.24) break;
      d = j;
    }
    this.puppet.root.visible = d > 0.73 || !!this.using || p.riding;
    cam.position.set(
      p.x - Math.sin(yaw) * d * Math.cos(up),
      1.46 + Math.sin(up) * d + 0.12 * d,
      p.z + Math.cos(yaw) * d * Math.cos(up),
    );
    cam.rotation.set(-up - 0.027, -yaw, 0, 'YXZ');
    if (this.using) homeCamera(
        cam,
        this.using,
        yaw - this.orbitStart,
        g.pitch - this.pitchStart,
        (x, z, y, pad) => this.free(x, z, y, pad),
        this.games,
      );
    cam.position.y += floorY(p.x) + lift;
    cam.aspect = window.innerWidth / window.innerHeight;
    if (walking && coverage && d > 1.17) {
      const other = walking.worker.actor;
      const weight = (1 - T.MathUtils.smoothstep(range(p, other), 1.56, 3.41)) * 0.445;
      const target = this.tag.set(
        p.x + (other.x - p.x) * weight,
        floorY(p.x) + 1.104 + (floorY(other.x) - floorY(p.x)) * weight,
        p.z + (other.z - p.z) * weight,
      );
      if (target.distanceTo(cam.position) > 0.91) {
        this.walkView.copy(cam.quaternion);
        cam.lookAt(target);
        cam.quaternion.slerp(this.walkView, 1 - coverage * T.MathUtils.smoothstep(d, 1.17, 2.37));
      }
    }
    if (evening) this.together.camera(cam);
    this.lounge.camera(cam, yaw - this.orbitStart, g.pitch - this.pitchStart);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    v.count = 0;
    v.positions = [];
    const raidCam = v.camera;
    v.camera = cam;
    if (aim) v.mark(aim, floorY(aim.x) + 1.05, `<em>▼ 抛送 · ${aim.label}</em>`, 'station');
    if (!evening && !this.lounge.hasScreen && this.decor.pick < 0 && !this.spar?.manual) this.markRoom(v);
    for (let i = v.count; i < v.labels.length; i++) v.labels[i].hidden = true;
    v.camera = raidCam;
    this.draw(cam);
    this.together.after(v.renderer);
    if (this.photo) {
      this.photo = false;
      keepsake(v.renderer, this.zone(), (ok, saved) => this.say(ok ? (saved ? '已拍照 · B 约会页可翻看相簿' : '已下载 · 相簿仅本次有效') : saved ? '已存相簿' : '拍照失败'));
    }
  }
  private walkView = new T.Quaternion();
  private tag = new T.Vector3();
  private markRoom(v: View) {
    const { player: p, g } = this;
    const near = this.using ? undefined : this.resident;
    const speechOf = (w: Worker) => this.dinner.speech(w) || this.lounge.speech(w) || foodSpeech(w, this.time) || this.offers.hello(w) || this.social.speech(w);
    const rank = (w:Worker) => (w === near ? -2 : speechOf(w) ? -1 : this.focus(w.actor));
    const visible = Array.from(this.staff.values()).filter(w => {
      if (w.toss || (this.companion === w && this.holding)) return false;
      const d = range(w.actor, p);
      if (d > 5.25 || Math.abs(floorY(p.x) - floorY(w.actor.x)) > 1.43) return false;
      if (speechOf(w)) return true;
      if (this.using || this.companion) return false;
      return w === near || d < 2.61 || w.actor.role === g.save.lastHome;
    }).sort((a, b) => rank(a) - rank(b));
    for (const w of visible) {
      if (v.count >= 2) break;
      const r = w.actor.role;
      const speech = speechOf(w);
      const { puppet: b } = w;
      const head = b.rig.get('Head')?.b;
      if (head)head.getWorldPosition(this.tag);
      else b.pivot.localToWorld(this.tag.set(0, b.size * 0.83, 0));
      const status = speech || this.activity(w) || duty(g.save, r, this.helpers).replace('休息', '闲逛');
      const cls = speech ? 'resident saying' : 'resident';
      v.mark(this.tag, head ? 0.386 : 0.397, `${names[r]}\u3000<small>${status}</small>`, cls);
    }
    if (this.using || this.companion) return;
    const close = this.nearby;
    for (const q of this.spots()) {
      if (q === close || range(q, p) > 5.61 || Math.abs(delta(g.yaw, angle(p, q))) > 1.24) continue;
      if (q.id === 'lease1' || q.id === 'lease2') continue;
      v.mark(q, q.id === 'drill' ? 2.42 : 1.93, `<small>◇\u3000${q.label}</small>`, 'station');
    }
  }
  private frustum = new T.Frustum();
  private bounds = new T.Sphere(new T.Vector3(), 2.23);
  private worldToClip = new T.Matrix4();
  private culled: T.Object3D[] = [];
  draw(cam: T.PerspectiveCamera, portrait = false) {
    const { renderer } = this.view;
    const { x, z } = cam.position;
    // The rigged meshes have no usable animation bounds. Cull a whole resident
    // conservatively, and keep reflected dancers (even behind the main camera).
    this.frustum.setFromProjectionMatrix(this.worldToClip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const date = portrait || cam === this.camera ? this.together.active : undefined;
    const glass = openMirrors(this.scene, cam.position, this.frustum);
    hideFittings(this.scene, cam.position, this.culled, glass);
    for (const [i, o] of this.decor.content.children.entries()) {
      const b = this.decor.walls[i];
      if (o.visible && b && behindWall(cam.position, b[0], b[1], b[2] + 0.18, b[3] + 0.18)
        && !reflected(glass, b[0], b[1], b[2] + 0.18, b[3] + 0.18)) {
        this.culled.push(o);
        o.visible = false;
      }
    }
    for (const w of this.staff.values()) {
      const { root, shadow } = w.puppet;
      if (!root.visible) continue;
      this.bounds.center.copy(root.position).y += 0.92;
      let inFront = !portrait && cam === this.camera && this.lounge.hide(w.visit?.id || '', root.position.x, root.position.z);
      if (date && date.worker !== w) {
        // Clear just the narrow view of the walkers on the way there,
        // then make room for the close-up. Restore before the next draw.
        const dest = date.onFoot ? this.player : date.plan.center;
        const dx = dest.x - x;
        const dz = dest.z - z;
        const along = clamp(((root.position.x - x) * dx + (root.position.z - z) * dz) /
          Math.max(0.01, dx * dx + dz * dz), 0, 1);
        const side = Math.hypot(root.position.x - x - along * dx, root.position.z - z - along * dz);
        inFront = date.onFoot
          ? side < (mascot(w.actor.role) ? 0.806 : 0.628)
          : side < 0.943 + (mascot(w.actor.role) ? 0.373 : 0.072) + 0.182 * along;
      }
      if (inFront && shadow.visible) {
        shadow.visible = false;
        this.culled.push(shadow);
      }
      const reach = w.visit?.act === 'sleep' ? 1.47 : 1.113;
      const hidden = !this.frustum.intersectsSphere(this.bounds) || behindWall(cam.position, root.position.x, root.position.z, reach);
      if (inFront || (x < 9 && root.position.x > 24) || (x > 29 && root.position.x < 9) ||
          (hidden && !reflected(glass, root.position.x, root.position.z, reach))) {
        this.culled.push(root);
        root.visible = false;
      }
    }
    renderer.shadowMap.enabled = !compact;
    try {
      renderer.render(this.scene, cam);
    } finally {
      renderer.shadowMap.enabled = false;
      for (const root of this.culled) root.visible = true;
      this.culled.length = 0;
      if (glass) for (const { o } of glass)o.visible = false;
    }
  }
  activity(w: Worker) {
    if (this.together.active?.worker === w) return '宅家约会';
    if (this.finish?.loser === w.actor) return this.finish.text().gettingUp ? '正在起身' : '倒地休息';
    if (this.spar?.has(w.actor)) return '切磋中';
    if (this.greeting?.visitor === w) return '摸摸满区';
    if (w.actor.role === 'manqu' && (this.greeting || this.using?.id === 'manqu')) return '被摸摸';
    if (this.companion === w) return this.holding ? '公主抱' : '牵手';
    const scene = this.chores.label(w) || this.dinner.label(w) || this.lounge.label(w) || this.social.label(w);
    if (scene) return scene;
    if (w.visit) return (w.route.length ? '准备' : '') + mealStatus(w.visit, this.time - (w.visitedAt ?? this.time));
    return w.rest > 0 ? '小憩' : '';
  }
  text() {
    return {
      chores: this.chores.state(),
      dinner: this.dinner.text(),
      living: this.lounge.text(),
      evening: this.together.text(),
      gatherings: this.social.text(),
      hello: this.offers.welcome(),
      offer: this.resident && this.offers.suggested(this.resident),
      homeDates: this.g.save.homeDates,
      spar: this.spar?.text(),
      finish: this.finish?.text(),
      decor: this.decor.pick,
      move: this.decor.move,
      preview: this.decor.pick >= 0 ? this.decor.target(this.player) : undefined,
      homeSky: this.g.save.homeSky,
      homeFinish: this.g.save.homeFinish,
      tip: this.decor.tip(this.player),
      time: this.time,
      player: { ...this.player, y: floorY(this.player.x) + this.player.y },
      slow: this.slow,
      throwPower: this.throwPower,
      near: this.nearby,
      zone: this.zone(),
      aim: this.aimSpot()?.id || '',
      landing: this.holding ? this.aimSpot() || this.freeLanding() : undefined,
      choices: this.choices,
      action: this.using?.id || '',
      dish: this.using?.dish,
      dance: this.using?.act === 'dance' ? danceName(this.puppet) : '',
      recreation: this.games.game ? this.games : undefined,
      companion: this.companion?.actor.role || '',
      holding: !!this.companion && this.holding,
      lifeTip: this.lifeTip(),
      staff: Array.from(this.staff.values(), (w) => ({
        role: w.actor.role,
        task: this.activity(w),
        likes: interestLabel(this.g.save, w.actor.role),
        tossing: !!w.toss,
        flight: w.toss && { ...w.toss.end, progress: w.toss.age / w.toss.duration },
        dance: w.visit?.act === 'dance' && !w.route.length && !w.toss ? danceName(w.puppet) : '',
        using: !w.route.length && !w.toss ? w.visit?.id || '' : '',
        food: w.visit?.dish,
        destination: w.visit?.id,
        job: duty(this.g.save, w.actor.role, this.helpers),
        pace: w.actor.pace,
        stop: w.stop,
        y: floorY(w.actor.x),
        x: w.actor.x,
        z: w.actor.z,
      })),
      rates: rates(this.g.save),
      stations: this.spots(),
    };
  }
}
