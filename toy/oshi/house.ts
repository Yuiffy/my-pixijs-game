import { indoorPaths } from './indoor-paths';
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
};
export class House {
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(64, 1, 0.035, 124);
  world = apartment(this.scene);
  player = actor('cookie', point(0, 2.24), 0);
  puppet = new Puppet(this.scene, 'cookie');
  staff = new Map<Role, Worker>();
  roster: Role[] = [];
  helpers: ReturnType<typeof teams>;
  layout?: number[][];
  paths?: ReturnType<typeof indoorPaths>;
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
  prepare(roles: Role[]) {
    this.layout = undefined;
    this.roster = roles;
    this.helpers = teams(this.g.save);
    for (const [r, w] of Array.from(this.staff)) {
      if (roles.includes(r)) continue;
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
    this.player = actor('cookie', point(0, 2.28), 0);
    this.g.pitch = 0.12;
    this.g.yaw = 0;
    this.g.lock = -1;
    this.say('按 B 管理住客和设备，靠近矿机按 E 采矿');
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
      .filter((w) => range(w.actor, this.player) < 1.72)
      .sort((a, b) => range(a.actor, this.player) - range(b.actor, this.player))[0];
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
      j === 2
        ? deliveries.filter((q) => (q.x < -5 ? save.room >= 1 : q.x > 5 ? save.room >= 2 : true))
        : this.corners;
    if (w.slot !== slot || w.job !== next) {
      w.job = next;
      w.slot = slot;
      w.stop = (j === 2 ? slot * 2 : i * 17) % stops.length;
      w.pause = moving ? (j === 2 ? 0.65 : 2 + i * 0.82) : 0;
      w.route = [];
      const offset = slot === 1 ? 1.06 : slot === 2 ? -1.06 : 0;
      const target = moving
        ? stops[w.stop]
        : point(anchor.x + (j === 5 ? 0 : offset), anchor.z + (j === 5 ? offset : 0));
      Object.assign(a, this.reserve(a.role, target));
    }
    a.pace = 0;
    if (moving && !w.route.length) {
      w.pause -= dt;
      if (w.pause <= 0) {
        w.stop = (w.stop + (j === 2 ? 1 : 31)) % stops.length;
        w.route = this.paths!(a, this.reserve(a.role, stops[w.stop]));
        w.pause = j === 2 ? 1.25 : 4.5 + i * 0.53;
      }
    }
    const target = w.route[0];
    if (target) {
      const d = range(a, target);
      if (d < 0.035) w.route.shift();
      else {
        a.yaw = angle(a, target);
        const step = Math.min(dt * (j === 2 ? 1.93 : 1.04), d);
        a.x += Math.sin(a.yaw) * step;
        a.z -= Math.cos(a.yaw) * step;
        a.walk += step * 3.75;
        a.pace = step / Math.max(dt, 0.001);
      }
    } else if (!moving) {
      const machine = stations[[0, 1, 1, 6, 7, 10, 8, 9][j]];
      a.yaw = angle(a, machine);
    } else if (!j) a.yaw = Math.atan2(-a.x, a.z) + Math.sin(this.time * 0.67 + i) * 0.22;
    a.act = 'idle';
    b.indoor = true;
    b.update(a, this.time, dt);
    b.arm.visible = false;
    b.offhand.visible = false;
    if (j === 2 && !w.load) w.load = parcel(b.root, mascot(a.role));
    if (w.load) w.load.visible = j === 2 && (!!target || w.pause < 0.6);
    if (j) {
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
    const speed = g.keys.has('ShiftLeft') ? 5.4 : 3.1;
    p.pace = dir === null ? 0 : speed;
    if (dir !== null) {
      p.yaw = dir;
      p.walk += dt * speed * 2.15;
      const x = p.x + Math.sin(dir) * speed * dt;
      const z = p.z - Math.cos(dir) * speed * dt;
      if (clear(x, p.z, save.room) && !this.decor.walls.some((o) => overlaps(x, p.z, o, 0.3))) p.x = x;
      if (clear(p.x, z, save.room) && !this.decor.walls.some((o) => overlaps(p.x, z, o, 0.3))) p.z = z;
    }
    p.act = this.time - this.lastMine < 0.45 ? 'light' : 'idle';
    p.duration = 0.46;
    p.elapsed = this.time - this.lastMine;
    this.puppet.update(p, this.time, dt);
    this.puppet.arm.visible = false;
    if (this.layout !== this.decor.walls) {
      this.layout = this.decor.walls;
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
      this.paths = indoorPaths(
        (x, z) => clear(x, z, save.room) && !this.decor.walls.some((o) => overlaps(x, z, o, 0.31)),
      );
      for (const worker of Array.from(this.staff.values())) {
        worker.route = [];
        worker.slot = -1;
      }
    }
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
        };
        this.staff.set(r, w);
      }
      w.index = save.jobs[r] === '休息' && !this.helpers.helpers[r] ? lounge++ : i;
      this.updateWorker(w, dt);
    }
  }
  render() {
    const v = this.view;
    const { g } = this;
    const p = this.player;
    this.world(g.save, this.time);
    this.decor.update(p);
    const { yaw } = g;
    const up = clamp(g.pitch, -0.23, 0.86);
    const cam = this.camera;
    let d = 0.1;
    for (let j = 0.15; j <= 3.22; j += 0.067) {
      const x = p.x - Math.sin(yaw) * j * Math.cos(up);
      const y = 1.46 + Math.sin(up) * j + 0.12 * j;
      const z = p.z + Math.cos(yaw) * j * Math.cos(up);
      if (
        !clear(x, z, g.save.room, y, 0.13) ||
        y > 3.58 ||
        this.decor.walls.some((o) => overlaps(x, z, o, 0.13, y))
      ) break;
      d = j;
    }
    this.puppet.root.visible = d > 0.73;
    cam.position.set(
      p.x - Math.sin(yaw) * d * Math.cos(up),
      1.46 + Math.sin(up) * d + 0.12 * d,
      p.z + Math.cos(yaw) * d * Math.cos(up),
    );
    cam.rotation.set(-up - 0.027, -yaw, 0, 'YXZ');
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    v.count = 0;
    v.positions = [];
    const raidCam = v.camera;
    v.camera = cam;
    const close = this.nearby;
    for (const q of this.spots()) {
      if (range(q, p) > 7 || Math.abs(q.x - p.x) > 5.6) continue;
      if ((q.id === 'lease1' || q.id === 'lease2') && q !== close) continue;
      if (Math.abs(delta(yaw, angle(p, q))) < 1.62 && q !== close) v.mark(q, q.id === 'drill' ? 2.42 : 1.93, `<small>◇\u3000${q.label}</small>`, 'station');
    }
    for (const [r, w] of Array.from(this.staff)) {
      const a = w.actor;
      if (range(p, a) < 5.7 && (w.job !== '休息' || r === g.save.lastHome || range(p, a) < 2.7)) v.mark(
          a,
          mascot(r) ? 1.55 : 2.04,
          `${names[r]}\u3000<small>${duty(g.save, r, this.helpers).replace('休息', '闲逛')}</small>`,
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
  text() {
    return {
      decor: this.decor.pick,
      tip: this.decor.tip(this.player),
      time: this.time,
      player: this.player,
      near: this.nearby,
      staff: Array.from(this.staff.values(), (w) => ({
        role: w.actor.role,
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
