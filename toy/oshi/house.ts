import { choosePastime, interestLabel } from './pastimes';
import { RecHall } from './rec-hall';
import { homeCamera } from './home-camera';
import { indoorPaths } from './indoor-paths';
import { loftClear, loftSpots, Spot } from './loft';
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
function amenities(save: Save) {
  const choices: Spot[] = [
    ...loftSpots(save),
    ...[2.09, 3.11].map(
      (z, n): Spot => ({
        id: `homeBed${n}`,
        act: 'sleep',
        label: '躺床休息',
        yaw: -Math.PI / 2,
        ...point(1.58, z),
        seat: point(3.82, z, 0.74),
      }),
    ),
    { id: 'homeWash', act: 'wash', label: '洗脸', yaw: Math.PI, ...point(-3.75, 3.91) },
    { id: 'homeCook', act: 'cook', label: '准备晚餐', yaw: Math.PI, ...point(-2.13, 3.91) },
    { id: 'homeDrink', act: 'drink', label: '拿冷饮', yaw: Math.PI * 0.75, ...point(3.36, 4.07) },
  ];
  if (save.room >= 2) {
    for (let n = 0; n < 3; n++) {
      const z = -1.24 + n * 1.16;
      choices.push({
        id: `lounge${n}`,
        act: 'sit',
        label: '坐沙发',
        yaw: -Math.PI / 2,
        ...point(11.64, z),
        seat: point(12.54, z, 0.625),
      });
    }
  }
  return choices;
}
function landing(up: boolean) {
  return up ? point(26, 2) : point(0, 2.28);
}
type Worker = {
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
  prior?: string;
  toss?: { start: Point; age: number; duration: number };
  rest: number;
  rounds: number;
};
export class House {
  orbitStart = 0;
  pitchStart = 0;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(64, 1, 0.035, 124);
  games = new RecHall();
  world = apartment(this.scene, this.games);
  player = actor('cookie', point(0, 2.24), 0);
  puppet = new Puppet(this.scene, 'cookie');
  staff = new Map<Role, Worker>();
  landingRing = new T.Mesh(
    new T.RingGeometry(0.37, 0.44, 48),
    new T.MeshBasicMaterial({
      color: '#7cffe1',
      side: T.DoubleSide,
      depthTest: false,
      transparent: true,
      opacity: 0.8,
    }),
  );
  roster: Role[] = [];
  helpers: ReturnType<typeof teams>;
  layout?: number[][];
  paths?: ReturnType<typeof indoorPaths>;
  loftPaths?: ReturnType<typeof indoorPaths>;
  choices: Spot[] = [];
  companion?: Worker;
  holding = false;
  using?: Spot;
  startedUsing = 0;
  occupied = new Set<string>();
  pet?: Puppet;
  petActor = actor('manqu', point(32.3, -2.85), 0);
  free(x: number, z: number, y = 0, pad = 0.31) {
    const s = this.g.save;
    return (
      (x > 17 ? loftClear(s, x, z, y, pad) : clear(x, z, s.room, y, pad)) &&
      !this.decor.walls.some((o) => overlaps(x, z, o, pad, y))
    );
  }
  zone() {
    const { x } = this.player;
    return x > 17 ? '二楼' : x < -5.5 ? '装备工坊' : x > 5.5 ? '侦察厅' : '我的出租屋';
  }
  // The lift is a discontinuous edge between two independently walkable floors.
  route(a: Point, b: Point) {
    const startUp = a.x > 17;
    const endUp = b.x > 17;
    const start = startUp ? this.loftPaths : this.paths;
    const end = endUp ? this.loftPaths : this.paths;
    if (!start || !end) return [];
    if (startUp === endUp) return start(a, b);
    const from = start(a, landing(startUp));
    const target = landing(endUp);
    const to = end(target, b);
    return from.length && to.length ? [...from, target, ...to] : [];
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
      (q) => clear(q.x, q.z, this.g.save.room) && !this.decor.walls.some((o) => overlaps(q.x, q.z, o, 0.31)),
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
    const where =
      at.x > 17 ? '二楼' : at.x < -5.5 ? '工坊' : at.x > 5.5 ? '侦察厅' : '一楼';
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
    this.layout = undefined;
    this.roster = roles;
    this.helpers = teams(this.g.save);
    if (this.companion && !roles.includes(this.companion.actor.role)) this.companion = undefined;
    for (const [r, w] of Array.from(this.staff)) {
      if (roles.includes(r) && !w.puppet.outdated) continue;
      if (this.companion === w) this.companion = undefined;
      w.puppet.dispose();
      this.staff.delete(r);
    }
  }
  time = 0;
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
    this.decor = new Interior(this.scene, g, walls, routes, (footprint) => check(g.save.room, this.spots(), this.decor.walls, footprint),);
    this.puppet.indoor = true;
    if (this.puppet.bag) this.puppet.bag.visible = false;
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = o.material instanceof T.MeshStandardMaterial;
        o.receiveShadow = true;
      }
    });
  }
  enter() {
    this.using = undefined;
    this.companion = undefined;
    this.player = actor('cookie', point(0, 2.28), 0);
    this.g.pitch = 0.12;
    this.g.yaw = 0;
    this.g.lock = -1;
    this.say('靠近住客按 F 牵手、G 抱起，走到家具旁按 T 安置');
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
      if (s.id === 'lease2') return r === 1;
      return s.x < -5.5 ? r >= 1 : s.x > 5.5 ? r === 2 : true;
    });
  }
  get nearby() {
    return this.spots()
      .filter((s) => range(s, this.player) < 2.1)
      .sort((a, b) => range(a, this.player) - range(b, this.player))[0];
  }
  get resident() {
    return Array.from(this.staff.values())
      .filter((w) => !w.toss && range(w.actor, this.player) < 1.72)
      .sort((a, b) => this.focus(a.actor) - this.focus(b.actor))[0];
  }
  focus(q: Point) {
    return range(q, this.player) + 0.37 * Math.abs(delta(this.g.yaw, angle(this.player, q)));
  }
  option() {
    const pet = this.staff.get('manqu');
    if (pet && pet !== this.companion && !this.companion && !pet.visit && range(pet.actor, this.player) < 1.42) {
      const a = pet.actor;
      const yaw = angle(this.player, a);
      return { ...point(this.player.x, this.player.z), act: 'pet', label: '摸摸满区', id: 'manqu', yaw } as Spot;
    }
    const offers = this.choices.filter((q) => range(q, this.player) < 1.51);
    const taken = new Set(Array.from(this.staff.values(), (w) => w.visit?.id));
    const rank = (q: Spot) => this.focus(q) + (taken.has(q.id) ? 0.54 : 0);
    return offers.sort((a, b) => rank(a) - rank(b))[0];
  }
  // Aiming is based on the camera, including while strafing or standing still.
  // Only accept the approach side of an item, never toss across walls.
  aimSpot() {
    if (!this.holding || !this.companion || this.decor.pick >= 0) return;
    const p = this.player;
    const { yaw } = this.g;
    let best: Spot | undefined;
    let score = Infinity;
    for (const q of this.choices) {
      const d = range(p, q);
      if (d > 4.8 || (q.act === 'pet' && this.companion.actor.role === 'manqu')) continue;
      const turn = Math.abs(delta(yaw, angle(p, q)));
      if (d > 0.52 && turn > 0.64) continue;
      const rating = d * 0.29 + turn * 3;
      if (rating >= score || Array.from(this.staff.values()).some((w) => w.visit?.id === q.id)) continue;
      let blocked = false;
      for (let f = 0.06; f < 1; f += 0.06) {
        if (!this.free(p.x + (q.x - p.x) * f, p.z + (q.z - p.z) * f, 0.58 + 3.2 * f * (1 - f), 0.17)) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        best = q;
        score = rating;
      }
    }
    return best;
  }
  assign(w: Worker, spot: Spot, toss = false) {
    const start = point(this.player.x, this.player.z);
    this.restAt(w, spot, 55, true);
    w.toss = toss ? { start, age: 0, duration: 0.36 + range(start, spot) * 0.072 } : undefined;
    this.companion = undefined;
    this.holding = false;
    const s = this.g.save;
    if (!['wc', 'shower', 'wash', 'dry', 'sweep', 'mop'].includes(spot.act)) {
      s.pastimes[w.actor.role] = spot.act;
      this.g.persist();
    }
    this.say(`${names[w.actor.role]} · ${spot.label} · 稍后自动归队`);
  }
  sendToSpot() {
    if (!this.companion || !this.holding) return;
    const q = this.aimSpot();
    if (!q) {
      this.say('对准空闲设施，看到薄荷绿落点后再抛送');
      return;
    }
    this.assign(this.companion, q, true);
  }
  lifeTip() {
    if (this.using) return `${this.games.hint() || this.using.label}\u3000<kbd>T</kbd> 结束`;
    const w = this.companion || this.resident;
    const items: string[] = [];
    if (w) {
      const action = this.companion ? (this.holding ? '牵手\u3000G 放下' : '松手\u3000G 抱起') : '牵手\u3000G 抱起';
      if (this.g.save.homeTech.spar) items.push('<kbd>R</kbd> 约战');
      items.push(`${names[w.actor.role]}\u3000<kbd>F</kbd> ${action}`);
    }
    const aim = this.aimSpot();
    if (aim) items.push(`<kbd>左键</kbd> 抛送 · ${aim.label}`);
    const spot = this.option();
    if (spot) items.push(`<kbd>T</kbd> ${this.companion ? '安排' : ''}${spot.label}`);
    if (this.g.save.homeTech.loft && (!items.length || this.companion)) items.push(`<kbd>L</kbd> ${this.player.x > 17 ? '下楼' : '上楼'}`);
    return items.join('\u3000');
  }
  lifeKey(key: string) {
    const p = this.player;
    if (this.using && this.games.game && (key === 'Space' || key === 'KeyE')) {
      this.games.hit();
      return true;
    }
    if (key === 'KeyJ' && this.companion && this.holding) {
      this.sendToSpot();
      return true;
    }
    if (key === 'KeyL') {
      if (!this.g.save.homeTech.loft) {
        this.say('按 U 扩建二楼');
        return true;
      }
      this.using = undefined;
      Object.assign(p, landing(p.x < 17));
      this.g.yaw = p.x > 17 ? Math.PI / 2 : 0;
      p.yaw = this.g.yaw;
      this.g.pitch = 0.14;
      this.say(p.x > 17 ? '沿中廊通往客厅、厨房和体能馆' : '回到出租屋');
      return true;
    }
    if (this.decor.pick >= 0) return false;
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
      const busy = Array.from(this.staff.values()).find((w) => w.visit?.id === spot.id);
      if (busy) {
        this.say(`${names[busy.actor.role]} 正在使用这里，换个位置吧`);
        return true;
      }
      const w = this.companion;
      if (w) {
        this.assign(w, spot);
      } else {
        this.using = spot;
        this.ttl = 0;
        this.games.start(spot);
        this.startedUsing = this.time;
        this.orbitStart = this.g.yaw;
        this.pitchStart = this.g.pitch;
        p.yaw = spot.yaw;
      }
      return true;
    }
    if (!['KeyF', 'KeyG'].includes(key)) return false;
    this.using = undefined;
    const w = this.companion || this.resident;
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
      w.route = [];
      w.visit = undefined;
      this.places.delete(w.actor.role);
      this.companion = w;
      this.holding = hold;
      this.say(
        `${names[w.actor.role]} · 喜欢${interestLabel(this.g.save, w.actor.role)} · ${hold ? '左键抛送' : '靠近家具按 T 安置'}`,
      );
    }
    return true;
  }
  restAt(w: Worker, spot: Spot, seconds: number, manual = false) {
    w.visit = spot;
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
    const side = p.yaw + Math.PI / 2;
    const options = [side, p.yaw + Math.PI, side - Math.PI, p.yaw].map((yaw) => point(p.x + 0.78 * Math.sin(yaw), p.z - 0.78 * Math.cos(yaw)),);
    const q = options.find((pos) => this.free(pos.x, pos.z)) || p;
    a.x = q.x;
    a.z = q.z;
    a.yaw = p.yaw;
    a.walk = p.walk;
    a.pace = p.pace;
    b.root.visible = !this.holding;
    b.shadow.visible = !this.holding;
    if (this.holding) return;
    b.update(a, this.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (q === options[0] && !mascot(a.role)) {
      this.puppet.turn('RightArm', -0.2, 0, -0.12);
      this.puppet.turn('RightForeArm', -0.19);
      b.turn('LeftArm', -0.17, 0, 0.14);
      b.turn('LeftForeArm', -0.22);
    }
  }
  pauseWorker(w: Worker) {
    const taken = new Set(Array.from(this.staff.values(), (v) => v.visit?.id));
    if (this.using) taken.add(this.using.id);
    const round = w.rounds++;
    const seed = this.roster.indexOf(w.actor.role) + round * 11;
    const open = this.choices.filter((q) => !taken.has(q.id) && range(q, this.player) > 1.18);
    const selected = choosePastime(this.g.save, w.actor.role, open, seed, round, w.prior);
    // Some breaks are short chores, even before the player buys furnishings.
    const chore = (round > 0 && seed % 6 === 0) || !selected;
    const q = this.corners[(seed * 37) % this.corners.length];
    const spot: Spot = chore
      ? {
          ...this.reserve(w.actor.role, q),
          id: `clean${w.actor.role}`,
          act: seed % 2 ? 'sweep' : 'mop',
          yaw: angle(q, point(0, 0)),
          label: seed % 2 ? '扫地' : '拖地',
        }
      : selected!;
    w.prior = spot.id;
    this.restAt(w, spot, (w.job === '休息' ? 26 : 13) + (seed % 12));
  }
  updateWorker(w: Worker, dt: number) {
    const { actor: a, puppet: b, index: i } = w;
    const { save } = this.g;
    const helper = this.helpers.helpers[a.role];
    const next = helper?.job || save.jobs[a.role] || '休息';
    const j = jobs.indexOf(next);
    const slot = helper ? this.roster.filter((r) => this.helpers.helpers[r]?.job === next).indexOf(a.role) + 1 : 0;
    const anchor = assignments[j];
    const moving = j === 2 || !j;
    const stops =
      j === 2 ? deliveries.filter((q) => (q.x < -5 ? save.room >= 1 : q.x > 5 ? save.room >= 2 : true)) : this.corners;
    b.indoor = true;
    hideTool(b);
    if (w.load) w.load.visible = false;
    if (w.toss && !w.visit) w.toss = undefined;
    if (w.toss && w.visit) {
      const flight = w.toss;
      flight.age += dt;
      const f = Math.min(1, flight.age / flight.duration);
      if (a.x > 17 === this.player.x > 17) {
        b.update(a, this.time, dt);
        const land = w.visit.act === 'cat' ? w.visit : w.visit.seat || w.visit;
        b.root.position.set(
          flight.start.x + (land.x - flight.start.x) * f,
          0.52 * (1 - f) + land.y * f + 3.25 * f * (1 - f),
          flight.start.z + (land.z - flight.start.z) * f,
        );
        b.pivot.rotation.x = -0.66 * (1 - f);
        b.arm.visible = false;
        b.offhand.visible = false;
        b.shadow.visible = false;
        for (const side of ['Right', 'Left']) {
          b.turn(`${side}UpLeg`, -1.16 * (1 - f));
          b.turn(`${side}Leg`, 1.36 * (1 - f));
        }
      } else b.root.visible = false;
      if (f >= 1) w.toss = undefined;
      return;
    }
    if (this.companion === w) {
      this.follow(w, dt);
      return;
    }
    if (this.using?.id === 'manqu' && a.role === 'manqu') {
      a.pace = 0;
      a.yaw = angle(a, this.player);
      b.update(a, this.time, dt);
      b.arm.visible = false;
      b.offhand.visible = false;
      return;
    }
    if (w.rest > 0 && !w.route.length) {
      w.rest -= dt;
      if (w.rest <= 0) {
        w.visit = undefined;
        w.slot = -2;
        if (!j && w.rounds % 3 !== 0) this.pauseWorker(w);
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
      const target = moving
        ? stops[w.stop]
        : point(anchor.x + (j === 5 ? 0 : offset), anchor.z + (j === 5 ? offset : 0));
      const goal = this.reserve(a.role, target);
      if (init || !this.free(a.x, a.z)) Object.assign(a, goal);
      else w.route = this.route(a, goal);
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
      const d = range(a, target);
      if (a.x > 17 !== target.x > 17) {
        Object.assign(a, point(target.x, target.z));
        w.route.shift();
      } else if (d < 0.035) w.route.shift();
      else {
        a.yaw = angle(a, target);
        const step = Math.min(dt * (a.x > 17 ? 2.63 : j === 2 ? 1.93 : 1.4), d);
        a.x += Math.sin(a.yaw) * step;
        a.z -= Math.cos(a.yaw) * step;
        a.walk += step * 3.75;
        a.pace = step / Math.max(dt, 0.001);
      }
    } else if (w.rest > 0) {
      a.yaw = w.visit?.yaw ?? angle(a, this.player);
    } else if (!moving) {
      const machine = stations[[0, 1, 1, 6, 7, 10, 8, 9][j]];
      a.yaw = angle(a, machine);
    } else if (!j) a.yaw = Math.atan2(-a.x, a.z) + Math.sin(this.time * 0.67 + i) * 0.22;
    a.act = 'idle';
    if (a.x > 17 !== this.player.x > 17) {
      b.root.visible = false;
      b.shadow.visible = false;
      return;
    }
    b.update(a, this.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (w.rest > 0) {
      if (!target && w.visit) {
        w.visitedAt ??= this.time;
        activityPose(b, w.visit, this.time + i, this.time - w.visitedAt);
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
    this.ttl -= dt;
    production(save, dt);
    this.lastSave += dt;
    if (this.lastSave > 7) {
      g.persist();
      this.lastSave = 0;
    }
    const dir = g.input();
    if (dir !== null || this.decor.pick >= 0) this.using = undefined;
    const speed = (g.keys.has('ShiftLeft') ? 5.4 : 3.1) * (this.companion && this.holding ? 0.79 : 1);
    p.pace = dir === null ? 0 : speed;
    if (dir !== null) {
      p.yaw = dir;
      p.walk += dt * speed * 2.15;
      const x = p.x + Math.sin(dir) * speed * dt;
      const z = p.z - Math.cos(dir) * speed * dt;
      if (this.free(x, p.z)) p.x = x;
      if (this.free(p.x, z)) p.z = z;
    }
    p.act = this.time - this.lastMine < 0.45 ? 'light' : 'idle';
    p.duration = 0.46;
    p.elapsed = this.time - this.lastMine;
    this.puppet.carry(this.companion && this.holding ? this.companion.actor.role : null, 'cradle');
    this.puppet.update(p, this.time, dt);
    this.puppet.arm.visible = false;
    this.puppet.offhand.visible = false;
    hideTool(this.puppet);
    if (save.layout.length !== this.decor.placed) this.decor.rebuild();
    if (this.layout !== this.decor.walls) {
      this.layout = this.decor.walls;
      this.choices = amenities(save).filter((q) => this.free(q.x, q.z));
      if (this.using && !this.choices.some((q) => q.id === this.using?.id)) this.using = undefined;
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
      this.roster.sort((a, b) => priority(a) - priority(b));
      this.paths = indoorPaths((x, z) => this.free(x, z));
      this.loftPaths = save.homeTech.loft ? indoorPaths((x, z) => this.free(x, z), true) : undefined;
      for (const worker of Array.from(this.staff.values())) {
        const q = worker.visit;
        const visit = q && this.choices.find((v) => v.id === q.id && range(v, q) < 0.1);
        if (visit) {
          worker.visit = visit;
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
      activityPose(this.puppet, this.using, this.time, this.time - this.startedUsing);
    } else if (this.games.anchor) this.games.start();
    if (save.homeTech.pet && p.x > 17) {
      if (!this.pet) {
        this.pet = new Puppet(this.scene, 'manqu');
        this.pet.indoor = true;
      }
      this.petActor.yaw = Math.PI + Math.sin(this.time * 1.64) * 0.22;
      this.petActor.y = 0.23;
      this.pet.update(this.petActor, this.time, dt);
      this.pet.arm.visible = false;
      this.pet.offhand.visible = false;
      this.pet.shadow.visible = false;
    } else if (this.pet) this.pet.root.visible = false;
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
      this.updateWorker(w, dt);
    }
    if (this.meet) {
      this.using = undefined;
      this.findResident(this.meet);
      this.meet = undefined;
    }
  }
  render() {
    const v = this.view;
    const { g } = this;
    const p = this.player;
    const aim = this.aimSpot();
    this.landingRing.visible = !!aim;
    if (aim) {
      const at = aim.seat || aim;
      this.landingRing.position.set(at.x, at.y + 0.07, at.z);
      this.landingRing.scale.setScalar(1 + 0.09 * Math.sin(this.time * 6));
    }
    this.occupied.clear();
    if (this.using) this.occupied.add(this.using.id);
    for (const w of Array.from(this.staff.values())) if (w.visit && !w.toss && !w.route.length) this.occupied.add(w.visit.id);
    this.world(g.save, this.time, this.occupied, p.x > 17);
    this.decor.update(p);
    const { yaw } = g;
    const up = clamp(g.pitch, -0.23, 0.86);
    const cam = this.camera;
    let d = 0.1;
    for (let j = 0.15; j <= 3.22; j += 0.067) {
      const x = p.x - Math.sin(yaw) * j * Math.cos(up);
      const y = 1.46 + Math.sin(up) * j + 0.12 * j;
      const z = p.z + Math.cos(yaw) * j * Math.cos(up);
      if (!this.free(x, z, y, 0.13) || y > 3.58) break;
      d = j;
    }
    this.puppet.root.visible = d > 0.73 || !!this.using;
    cam.position.set(
      p.x - Math.sin(yaw) * d * Math.cos(up),
      1.46 + Math.sin(up) * d + 0.12 * d,
      p.z + Math.cos(yaw) * d * Math.cos(up),
    );
    cam.rotation.set(-up - 0.027, -yaw, 0, 'YXZ');
    if (this.using) homeCamera(cam, this.using, yaw - this.orbitStart, g.pitch - this.pitchStart, (x, z, y, pad) => this.free(x, z, y, pad),);
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    v.count = 0;
    v.positions = [];
    const raidCam = v.camera;
    v.camera = cam;
    if (aim) v.mark(aim.seat || aim, 1.05, `<em>▼ 抛送 · ${aim.label}</em>`, 'station');
    const close = this.nearby;
    for (const q of this.spots()) {
      if (range(q, p) > 7 || Math.abs(q.x - p.x) > 5.6) continue;
      if ((q.id === 'lease1' || q.id === 'lease2') && q !== close) continue;
      if (Math.abs(delta(yaw, angle(p, q))) < 1.62 && q !== close) v.mark(q, q.id === 'drill' ? 2.42 : 1.93, `<small>◇\u3000${q.label}</small>`, 'station');
    }
    for (const [r, w] of Array.from(this.staff)) {
      const a = w.actor;
      if ((this.companion === w && this.holding) || w.toss) continue;
      if (range(p, a) < 5.7 && (w.job !== '休息' || r === g.save.lastHome || range(p, a) < 2.7)) v.mark(
          a,
          mascot(r) ? 1.55 : 2.04,
          `${names[r]}\u3000<small>${this.activity(w) || duty(g.save, r, this.helpers).replace('休息', '闲逛')}</small>`,
          'resident',
        );
    }
    for (let i = v.count; i < v.labels.length; i++) v.labels[i].hidden = true;
    v.camera = raidCam;
    const { renderer } = v;
    renderer.shadowMap.enabled = true;
    renderer.render(this.scene, cam);
    renderer.shadowMap.enabled = false;
  }
  activity(w: Worker) {
    if (this.companion === w) return this.holding ? '公主抱' : '牵手';
    if (w.visit) return (w.route.length ? '准备' : '') + w.visit.label;
    return w.rest > 0 ? '小憩' : '';
  }
  text() {
    return {
      decor: this.decor.pick,
      tip: this.decor.tip(this.player),
      time: this.time,
      player: this.player,
      near: this.nearby,
      zone: this.zone(),
      aim: this.aimSpot()?.id || '',
      choices: this.choices,
      action: this.using?.id || '',
      recreation: this.games.game ? this.games : undefined,
      companion: this.companion?.actor.role || '',
      holding: !!this.companion && this.holding,
      lifeTip: this.lifeTip(),
      staff: Array.from(this.staff.values(), (w) => ({
        role: w.actor.role,
        task: this.activity(w),
        likes: interestLabel(this.g.save, w.actor.role),
        tossing: !!w.toss,
        using: !w.route.length && !w.toss ? w.visit?.id || '' : '',
        job: duty(this.g.save, w.actor.role, this.helpers),
        pace: w.actor.pace,
        stop: w.stop,
        x: w.actor.x,
        z: w.actor.z,
      })),
      rates: rates(this.g.save),
      stations: this.spots(),
    };
  }
}
