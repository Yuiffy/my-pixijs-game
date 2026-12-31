import { chartVersion } from './atlas';
import { foodCargo, stations } from './supper';
import {
  Body,
  Hiker,
  Trip,
  Notice,
  closest,
  count,
  Input,
  Packet,
  hiker,
  expedition,
  discard,
  nextLeg,
  arrive,
  move,
  visit,
  note,
  fail,
  gesture,
  setPose,
  restingPose,
  showingPaper,
  clean,
  toss,
  jumpTo,
  use,
  tag,
  squeak,
  simulate,
  ridePosition,
  step,
  idle,
} from './walk';
import { wild, devices } from './routebook';
import { boarding, ports } from './leafride';
import { pollWild } from './wildplay';
import { newId, localTrip, rememberTrip } from './fieldnotes';
import { checkpoint, restoreBody } from './checkpoint';
import { nearPerch, perched } from './perch';
import { Ask, Signal, Roster, version, packed, Command, readPose, SignalReader } from './wire';
import { moveBytes } from './motion';
import { drinks, eat, handOver, pollPot } from './things';
import { delta, distance, mix } from './island';
import { playFruit } from './fruit';
import { Guide, trailSlot } from './guide';
import { FollowStream } from './skim';

export type Identity = Pick<Hiker, 'name' | 'color' | 'hat' | 'wing' | 'down'> & { freeColor?: boolean };
interface Saved {
  code: string;
  token: string;
  at: number;
}
export const recoveryKey = SUMMIT_BOX ? 'summit.toy.recover.1' : 'summit.recover.1';
export function priorRoom(): Saved | undefined {
  try {
    const s = JSON.parse(sessionStorage.getItem(recoveryKey) || 'null');
    if (s && s.at > Date.now() - 60000 && /^\d{6}$/.test(s.code) && s.token) {
      return s;
    }
  } catch {
    /* Embedded browsers can deny storage. */
  }
  return undefined;
}

export type Status = 'title' | 'solo' | 'dial' | 'live' | 'offline';
type Change = 'began' | 'back' | 'retry' | 'roster' | 'new' | 'title' | 'warp' | 'dial' | 'saved';
type Motion = { seq: number; batch: Packet[]; x: number; y: number; z: number };
const randomSeed = () => Math.floor(Math.random() * 1e7);
export class Session {
  status: Status = 'title';
  code = '';
  lan: string[] = [];
  host = 'self';
  me = hiker('旅人', 0, 0);
  players = [this.me];
  t: Trip = expedition(randomSeed());
  ping = 0;
  following = false;
  followWait = 0;
  private lastBoard = -100;
  private guide = new Guide();
  private stream = new FollowStream();
  private ws?: WebSocket;
  private binary = false;
  private auth = '';
  private long: boolean | 'open' = false;
  private slot = '';
  private savedAt = -100;
  savedTime = 0;
  saved: 'pending' | 'done' | 'error' = 'pending';
  private freeColor = false;
  private seq = 0;
  private lastAlive = 0;
  private disconnected = 0;
  private reconnect = 0;
  private timeout = 0;
  private heartbeat = 0;
  private ticket = 0;
  private batch: Packet[] = [];
  private history: Motion[] = [];
  private dest = new Map<string, Body>();
  private batchFrames = 0;
  private sync = 0;
  private stopping = 0;
  private potTime = 0;
  private error = '';
  private announce: (n: Notice) => void;
  private change: (state: Change) => void;
  constructor(announce: (n: Notice) => void, change: (state: Change) => void) {
    this.announce = announce;
    this.change = change;
  }

  // E, R and the two touch targets must agree on a handoff. The
  // availability checks (distance, occupancy, heat) live in nearby().
  acceptsHand(o: { kind: string; index: number }) {
    const item = this.me.hand?.item;
    if (!item) return false;
    if (o.kind === 'deliver') return item === 'chicken';
    if (o.kind === 'plate') return item === 'tarts';
    if (o.kind === 'load' || o.kind === 'guest') return drinks.includes(item);
    if (o.kind !== 'wild' || !this.t.trek) return false;
    const { device, slot } = devices[this.t.trek.day][o.index];
    if (device === 'supper') return foodCargo(item) && ['guest', 'dispatch', 'cook'].includes(stations[slot].kind);
    return (
      (item === 'egg' && device === 'nest') ||
      (item === 'ember' && device === 'fire') ||
      (drinks.includes(item) && device === 'picnic')
    );
  }
  gatedLight(o: { kind: string; icon?:string }) {
    return (o.kind === 'light' && (count(this.t.sent) < this.t.need || !this.leader)) ||
      (o.kind === 'wild' && o.icon === 'flag' && !this.leader);
  }
  nearby() {
    const normal = closest(this.t, this.me);
    if (!this.remote || (normal && !(normal.kind === 'wild' && normal.offered))) {
      return normal;
    }
    const base = nearPerch(this.me, this.players);
    return base
      ? { x: base.body.x, z: base.body.z, index: 0, kind: 'perch' as const, base: base.id, label: '一起叠小鸟' }
      : normal;
  }
  get leader() {
    return this.host === this.me.id;
  }
  get remote() {
    return this.status === 'live' || this.status === 'offline';
  }
  get playing() {
    return this.remote || this.status === 'solo';
  }
  get captain() {
    return this.players.find((p) => p.id === this.host);
  }
  get present() {
    return this.players.filter((p) => p.here);
  }

  private remember(remove = false) {
    try {
      if (remove) {
        sessionStorage.removeItem(recoveryKey);
      } else if (this.auth) {
        sessionStorage.setItem(recoveryKey, JSON.stringify({ code: this.code, token: this.auth, at: Date.now() }));
      }
    } catch {
      /* Optional refresh recovery. */
    }
  }
  private startSolo(identity: Identity, long: boolean | 'open' = false, resume = '') {
    const loaded = resume ? localTrip(resume) : undefined;
    if (resume && !loaded) {
      this.announce(fail('这份存档读不出来了'));
      return false;
    }
    this.slot = resume || newId();
    this.status = 'solo';
    this.me = hiker(identity.name, identity.color, identity.hat, 'self', identity.wing, identity.down);
    this.t = loaded?.t ?? expedition(randomSeed(), long);
    if (loaded) restoreBody(this.t, this.me, loaded.guide);
    else arrive(this.t, this.me, []);
    this.players = [this.me];
    this.host = this.me.id;
    this.potTime = 0;
    this.saveSolo();
    return true;
  }
  private saveSolo() {
    if (this.status !== 'solo') return;
    this.savedAt = this.t.elapsed;
    const record = checkpoint(this.t, this.me);
    this.saved = rememberTrip(this.slot, this.t, this.me.body.safeZ, record) ? 'done' : 'error';
    this.savedTime = record.time;
    this.change('saved');
  }
  save() {
    if (this.status === 'solo') {
      this.saveSolo();
    }
    if (this.status === 'live' && this.leader) {
      this.flush();
      this.saved = 'pending';
      this.change('saved');
      this.send({ op: 'act', action: 'save' });
    }
  }
  solo(identity: Identity, long: boolean | 'open' = true, resume = '') {
    this.clear();
    if (this.startSolo(identity, long, resume)) this.change('began');
  }
  join(identity: Identity, code = '', token = '', long: boolean | 'open' = true, resume = '') {
    this.clear();
    this.long = long;
    this.slot = resume;
    this.status = 'dial';
    this.change('dial');
    this.code = code;
    this.auth = token;
    this.freeColor = !!identity.freeColor;
    this.me = hiker(identity.name, identity.color, identity.hat, 'self', identity.wing, identity.down);
    this.dial();
  }
  leave() {
    this.saveSolo();
    if (this.status === 'live') {
      this.send({ op: 'act', action: 'exit' });
    }
    this.clear();
    this.change('title');
  }
  private clear() {
    clearTimeout(this.reconnect);
    clearInterval(this.heartbeat);
    clearTimeout(this.timeout);
    if (this.auth) {
      this.remember(true);
    }
    this.ticket++;
    this.status = 'title';
    this.lan = [];
    this.ws?.close();
    this.ws = undefined;
    this.auth = '';
    this.saved = 'pending';
    this.slot = '';
    this.savedTime = 0;
    this.savedAt = -100;
    this.code = '';
    this.ping = 0;
    this.sync = 0;
    this.dest.clear();
    this.players = [];
    this.follow(false);
    this.error = '';
    this.clearMoves();
  }
  private clearMoves() {
    this.seq = 0;
    this.history = [];
    this.batch = [];
    this.batchFrames = 0;
    this.stopping = 0;
  }
  private send(cmd: Command) {
    const s = this.ws;
    if (s?.readyState === 1) {
      s.send(this.binary && cmd.op === 'move' ? moveBytes(cmd.seq, cmd.batch) : JSON.stringify(cmd));
    }
  }
  private dial() {
    if (!SUMMIT_ONLINE) {
      return;
    }
    const serial = ++this.ticket;
    const active = () => this.ticket === serial;
    const { me } = this;
    const retry = this.status === 'offline';
    const lost = () => {
      if (!active()) {
        return;
      }
      clearTimeout(this.timeout);
      clearInterval(this.heartbeat);
      if (!this.error && this.remote) {
        if (this.status === 'live') {
          this.disconnected = Date.now();
          this.status = 'offline';
          this.change('retry');
        }
        if (Date.now() - this.disconnected < 55000) {
          this.reconnect = window.setTimeout(() => this.dial(), 1350);
          return;
        }
      }
      const message = this.error || (this.remote ? '连接中断，席位已过期' : '连接失败，请确认房间服务已开启');
      this.clear();
      this.change('title');
      this.announce(fail(message));
    };
    try {
      const s = new WebSocket(
        SUMMIT_BOX ? SUMMIT_TOY_SOCKET : new URL('ridge', window.location.href).href.replace(/^http/, 'ws'),
      );
      const reader = new SignalReader();
      this.binary = false;
      s.binaryType = 'arraybuffer';
      this.ws = s;
      this.timeout = window.setTimeout(() => s.close(), 9500);
      s.onopen = () => {
        if (!active()) {
          return;
        }
        this.send({
          op: 'join',
          v: version,
          chart: chartVersion,
          packed,
          freeColor: this.freeColor,
          name: me.name,
          color: me.color,
          hat: me.hat,
          wing: me.wing,
          down: me.down,
          code: this.code,
          token: this.auth || undefined,
          long: this.long,
          resume: this.code ? undefined : this.slot || undefined,
        });
      };
      s.onmessage = (e) => {
        if (!active()) {
          return;
        }
        this.lastAlive = performance.now();
        let msg: Signal;
        try {
          msg = reader.read(e.data, this.players, this.me.id);
        } catch {
          // Never keep a broken delta chain. The next join supplies new anchors.
          s.close();
          return;
        }
        if (msg.op === 'welcome') {
          if (msg.state.t.trek?.day === 7 && msg.chart !== chartVersion) {
            this.error = '原野地图版本不同，请更新游戏和房间服务';
            s.close();
            return;
          }
          clearTimeout(this.timeout);
          this.binary = msg.packed === packed;
          this.code = msg.code;
          this.auth = msg.token;
          this.lan = msg.lan || [];
          this.status = 'live';
          this.clearMoves();
          this.dest.clear();
          this.me = msg.state.crowd.find((p) => p.id === msg.self)!;
          this.players = [];
          this.sync = 0;
          this.merge(msg.state, true);
          this.remember();
          this.heartbeat = window.setInterval(() => {
            if (performance.now() - this.lastAlive > 11000) {
              s.close();
            } else {
              this.send({ op: 'ping', at: performance.now() });
              this.remember();
            }
          }, 4500);
          this.send({ op: 'ping', at: performance.now() });
          this.change(retry ? 'back' : 'began');
        } else {
          this.receive(msg);
        }
      };
      s.onclose = lost;
      s.onerror = () => s.close();
    } catch {
      lost();
    }
  }
  private merge(state: Roster, init = false) {
    const old = this.players;
    if (this.host !== state.host) {
      if (state.host !== this.me.id) {
        this.slot = '';
        this.saved = 'pending';
      }
    }
    this.host = state.host;
    this.t = state.t;
    this.players = state.crowd.map((p) => {
      const prior = old.find((x) => x.id === p.id);
      // A compact gesture may have arrived between two inventory updates.
      // When the paper leaves the wing, don't raise the next object as well.
      if (prior && showingPaper(prior) && p.hand?.item !== 'map' && p.mood === 7) {
        setPose(p, -1, this.t.elapsed, p.aim);
      }
      if (p.id === this.me.id) {
        const b = init ? p.body : this.me.body;
        b.rush = p.body.rush;
        this.me = { ...p, body: b };
        return this.me;
      }
      const destination = this.dest.get(p.id);
      if (state.incremental && destination && prior?.here === p.here) {
        destination.rush = p.body.rush;
        destination.extra = p.body.extra;
        destination.vehicle = p.body.vehicle;
      } else {
        this.dest.set(p.id, { ...p.body });
      }
      if (prior?.here && p.here && state.notice?.kind !== 'new') {
        p.body = prior.body;
      }
      return p;
    });
    for (const id of this.dest.keys()) {
      if (!this.players.some((p) => p.id === id)) {
        this.dest.delete(id);
      }
    }
    if (this.leader) {
      this.follow(false);
    }
  }
  private receive(msg: Signal) {
    switch (msg.op) {
      case 'saved':
        if (msg.key) this.slot = msg.key;
        this.savedTime = Date.now();
        this.savedAt = this.t.elapsed;
        this.saved = rememberTrip(msg.key, this.t, this.me.body.safeZ) ? 'done' : 'error';
        this.change('saved');
        break;
      case 'lost':
        this.error = msg.reason;
        this.ws?.close();
        break;
      case 'roster':
        this.merge(msg);
        if (msg.notice) this.receive({ op: 'note', notice: msg.notice });
        this.change('roster');
        break;
      case 'reset': {
        const warp = distance(this.me.body, msg.body) > 2;
        this.me.body = msg.body;
        this.history = this.history.filter((h) => h.seq > msg.seq);
        // Preserve all inputs already in flight on a high latency link.
        for (const m of this.history) {
          for (const packet of m.batch) {
            simulate(this.me.body, this.t, packet);
          }
        }
        for (const packet of this.batch) {
          simulate(this.me.body, this.t, packet);
        }
        if (warp && !perched(msg.body)) {
          this.change('warp');
        }
        break;
      }
      case 'note': {
        const n = msg.notice;
        if (msg.t) {
          this.t = msg.t;
        }
        if (n.kind === 'mood' || n.kind === 'oink') {
          const p = this.players.find((v) => v.id === n.who);
          if (p) {
            setPose(p, n.kind === 'oink' ? 9 : (n.i ?? -1), this.t.elapsed, n.aim ?? p.body.facing);
          }
        }
        if (n.kind === 'kick' && n.who === this.me.id && n.aim !== undefined) {
          this.me.body.facing = n.aim;
        }
        if (n.kind === 'job' && n.i !== undefined) this.me.job = n.i;
        if (n.kind === 'new') {
          this.follow(false);
          this.change('new');
        }
        this.announce(n);
        break;
      }
      case 'pong':
        this.ping = Math.max(0, Math.round(performance.now() - msg.at));
        if (msg.time !== undefined && Math.abs(msg.time - this.t.elapsed) > 0.36) {
          this.t.elapsed = msg.time;
          this.sync = 0;
        }
        break;
      case 'tick':
        if (msg.fruit) {
          this.t.fruit = msg.fruit;
        }
        this.sync = msg.time - this.t.elapsed;
        if (Math.abs(this.sync) > 0.36) {
          this.t.elapsed = msg.time;
          this.sync = 0;
        }
        for (const a of msg.moved) {
          if (a[0] === this.me.id) {
            const ack = this.history.find((h) => h.seq === a[1]);
            this.history = this.history.filter((h) => h.seq > a[1]);
            if (ack && Math.hypot(ack.x - a[2] / 100, ack.y - a[3] / 100, ack.z - a[4] / 100) > 0.43) {
              readPose(this.me.body, a);
              for (const h of this.history) {
                for (const input of h.batch) {
                  simulate(this.me.body, this.t, input);
                }
              }
              for (const packet of this.batch) {
                simulate(this.me.body, this.t, packet);
              }
            }
          } else {
            const dest = this.dest.get(a[0]);
            if (dest) {
              readPose(dest, a);
            }
          }
        }
        break;
      default:
        break;
    }
  }
  private queue(input: Input) {
    const [x, z, jump, hold] = input;
    const b = this.me.body;
    if (x || z || jump || b.air || (b.ride && !perched(b)) || b.run > 0.015) {
      this.stopping = 14;
    } else if (this.stopping <= 0) {
      return;
    }
    this.stopping--;
    const v = this.batch[this.batch.length - 1];
    if (v && v[0] === x && v[1] === z && !jump && v[3] === hold) {
      v[4]++;
    } else {
      this.batch.push([x, z, jump, hold, 1]);
    }
    this.batchFrames++;
    if (this.batchFrames >= 7 || jump || !this.stopping) {
      this.flush();
    }
  }
  private flush() {
    if (!this.batchFrames || this.status !== 'live') {
      return;
    }
    const { batch } = this;
    const seq = ++this.seq;
    const { x, y, z } = this.me.body;
    this.history.push({ batch, seq, x, y, z });
    if (this.history.length > 110) {
      this.history.shift();
    }
    this.send({ op: 'move', batch, seq });
    this.batch = [];
    this.batchFrames = 0;
  }

  follow(on: boolean) {
    this.following = on && !this.leader && this.status === 'live';
    this.stream.reset();
    this.followWait = 0;
    this.lastBoard = -100;
    this.guide.reset();
  }
  private chase(input: Input): Input {
    const lead = this.captain;
    if (!lead || input[0] || input[1] || input[2]) {
      this.follow(false);
      return input;
    }
    const b = this.me.body;
    const target = lead.body;
    if (b.ride || !lead.here) {
      return idle();
    }
    const w = this.t.trek;
    const age = w ? this.t.elapsed - w.sailAt : Infinity;
    const landing = target.ride === 5 && wild(w) && age >= 0 && age < boarding - 0.19 ? ports[w.day][0] : undefined;
    // Follow is opt-in. Board only the same leaf while it is still berthed.
    // Do not pick up nearby gear or call the next crossing for a latecomer.
    if (landing && distance(b, landing) < 6.94 && this.t.elapsed - this.lastBoard > 0.66 && wild(w)) {
      const o = closest(this.t, this.me);
      if (o?.kind === 'wild' && devices[w.day][o.index].device === 'leaf') {
        this.lastBoard = this.t.elapsed;
        this.act('use', o.index, 'wild');
        return idle();
      }
    }
    const rank = this.players.filter((q) => q.here && q.id !== lead.id).indexOf(this.me);
    if (w?.day === 7 && (b.fly || target.fly || this.stream.entry)) {
      const steering = this.stream.steer(this.t, b, target, Math.max(0, rank));
      if (steering) return steering;
    }
    const entry = w?.day === 7 && target.fly ? this.stream.entry : undefined;
    const tracks = landing ?? entry ?? (target.air ? { x: target.safeX, z: target.safeZ } : target);
    const group = !landing && !entry && rank >= 0;
    // Leave a sightline straight over the leader's shoulder in a pair.
    const flank = this.players.length === 2 ? 1 : rank;
    const goal = group ? trailSlot(tracks, target.facing, flank) : tracks;
    if (distance(goal, b) < (goal === tracks ? 2.5 : 0.47)) {
      return idle();
    }
    const q = this.guide.point(b, goal, step);
    if (!q) {
      this.followWait += step;
      return idle();
    }
    const d = distance(q, b);
    const rate = Math.min(1, distance(goal, b) / (group ? 1.86 : 5)) / Math.max(0.13, d);
    return [(q.x - b.x) * rate, (q.z - b.z) * rate, false, false];
  }
  advance(input: Input) {
    if (!this.playing || this.status === 'offline') {
      return;
    }
    const { me, t } = this;
    const dt = step + this.sync * 0.04;
    this.sync *= 0.96;
    t.elapsed += dt;
    const cmd = this.following ? this.chase(input) : input;
    if ((cmd[0] || cmd[1] || cmd[2]) && restingPose(me)) {
      setPose(me, -1, t.elapsed, me.aim);
    }
    move(me.body, t, cmd);
    if (this.remote) {
      this.queue(cmd);
      for (const p of this.players) {
        const to = this.dest.get(p.id);
        if (!p.here || !to) {
          continue;
        }
        const b = p.body;
        if (to.ride === 3 || (to.ride === 5 && wild(t.trek))) {
          const seat = ridePosition(to.ride, to.vehicle, 0, t);
          b.x = seat.x;
          b.y = seat.y;
          b.z = seat.z;
          b.facing = seat.facing;
          b.ride = to.ride;
          b.vehicle = to.vehicle;
          b.fly = false;
          b.air = false;
          b.run = 0;
          continue;
        }
        const range = distance(me.body, b);
        const k =
          distance(to, b) > 7
            ? 1
            : p.id === this.host || range < 9
              ? 0.193
              : range < 23
                ? 0.124
                : range < 52
                  ? 0.089
                  : range < 96
                    ? 0.067
                    : 0.048;
        b.x = mix(b.x, to.x, k);
        b.y = mix(b.y, to.y, k);
        b.z = mix(b.z, to.z, k);
        b.facing += delta(b.facing, to.facing) * k;
        b.run = mix(b.run, to.run, k);
        b.walk = mix(b.walk, to.walk, k);
        b.bank = mix(b.bank, to.fly ? Math.max(-0.57, Math.min(0.57, delta(b.facing, to.facing))) : to.bank, k);
        b.air = to.air;
        b.fly = to.fly;
        b.ride = to.ride;
        b.vehicle = to.vehicle;
        b.travel = to.travel;
        b.rush = to.rush;
        if (!b.air) {
          b.safeX = b.x;
          b.safeZ = b.z;
        }
      }
    } else {
      const fruit = !wild(t.trek) && playFruit(t, this.players, step);
      if (fruit && typeof fruit !== 'boolean') {
        this.announce(fruit);
      }
      const stop = visit(t, me);
      if (stop) {
        this.announce(stop);
        this.saveSolo();
      }
      if (t.elapsed > this.potTime) {
        this.potTime = t.elapsed + 0.08;
        const n = wild(t.trek) ? pollWild(t, this.players) : pollPot(t, this.players);
        if (n) {
          this.announce(n);
          this.saveSolo();
        }
      }
      if (t.elapsed >= this.savedAt + 8) this.saveSolo();
    }
  }
  act(action: Ask['action'], i = 0, text = '', power = 0) {
    if (!this.playing || this.status === 'offline') {
      return;
    }
    if (this.remote) {
      this.flush();
      this.send({ op: 'act', action, text, i, power });
      return;
    }
    const { me, t } = this;
    if (me.body.ride && (action === 'discard' || action === 'eat' || action === 'pass')) {
      this.announce(fail('先下来吧'));
      return;
    }
    let n: Notice | undefined;
    switch (action) {
      case 'depart':
        n = nextLeg(t, this.players, me, false);
        if (n.kind === 'new') this.change('new');
        break;
      case 'use':
        n = use(t, me, true, text, i, power);
        break;
      case 'discard':
        n = discard(t, me, i, power);
        break;
      case 'eat':
        n = eat(t, me, this.players);
        break;
      case 'pass':
        n = handOver(me, this.players, i);
        break;
      case 'warp':
        n = jumpTo(t, me, i, me);
        if (n.kind !== 'fail') {
          this.change('warp');
        }
        break;
      case 'oink':
        n = squeak(t, me, power);
        break;
      case 'puff':
        n = toss(t, me, i);
        break;
      case 'horn':
      case 'flare':
        n = tag(t, me, true, action, text);
        break;
      case 'chat':
        n = note(me, 'say', clean(text, 48));
        break;
      case 'mood':
        n = gesture(me, i, t.elapsed, power);
        break;
      case 'again':
        if (!t.lit) {
          return;
        }
        this.startSolo(me, t.trek?.day === 7 ? 'open' : !!t.trek);
        this.change('new');
        return;
      default:
        break;
    }
    if (n && n.text) {
      if (!['mood', 'oink', 'say', 'fail', 'horn', 'flare'].includes(n.kind)) this.saveSolo();
      this.announce(n);
    }
  }
}
