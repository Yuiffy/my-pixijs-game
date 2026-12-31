/* eslint-disable no-bitwise, max-classes-per-file -- The two halves of this bit-packed wire format share layout constants. */
// Room movement over an ordered, reliable WebSocket. A stream belongs to one
// receiver. Its baseline is the last packet actually queued for that socket,
// never the last simulation step. Membership changes reset both ends.
import { ground } from './island';
import { wide as onIsland } from './atlas';
import type { Hiker, Packet, Trip } from './walk';
import type { Command, Pose, Signal } from './wire';

const unit = 16; // position cells per metre, at most 3.125 cm error per axis
const turns = 64 / (2 * Math.PI);
const absolute = 1023;
const escape = 31;
// The reserved z=31 row has 31 free tags (31/31 is an absolute anchor).
// These codes only occur on the revised island. Both endpoints must already
// agree on the chart before joining that room.
const wake = escape << 5;
const courseAngle = (x: number, z: number) => round(Math.atan2(x, z) * turns);
const waterY = (x: number, z: number) => round((ground(x / unit, z / unit) + 0.13) * unit);
const header = 9; // largest header, reserve it then fill backwards
const stream = 128;
const hasFruit = 64;
const absoluteTime = 32;
const everyone = 16;
const ownerOnly = 8;
const { abs, hypot, round } = Math;

type Frame = Extract<Signal, { op: 'tick' }>;
type Move = Extract<Command, { op: 'move' }>;
type Sample = {
  id: string;
  x: number;
  y: number;
  z: number;
  mode: number;
  angle: number;
  run: number;
  ack: number;
  stamp: number;
  simple: boolean;
  surface: boolean;
  timer: number;
  travel: number;
};
export function sample(actor: Hiker, ack: number, stamp: number): Sample {
  const { body } = actor;
  const x = round(body.x * unit);
  const y = round(body.y * unit);
  const z = round(body.z * unit);
  const mode = body.ride ? body.ride + 2 : body.fly ? 2 : Number(body.air);
  return {
    id: actor.id,
    x,
    y,
    z,
    ack,
    stamp,
    timer: round(body.timer * 100),
    travel: round(body.travel * 10),
    mode,
    angle: round(body.facing * turns) & 63,
    run: round(body.run * 15),
    // Use the server elevation instead at the lip of a cliff or bridge.
    simple: !mode && abs(ground(x / unit, z / unit) - body.y) < 0.074,
    // Reconstruct only if the original sixteenth-metre cell is exact.
    surface: mode === 2 && body.vy === 0 && onIsland(body.z) && waterY(x, z) === y,
  };
}

// Remote motion quality depends on what the recipient is looking at. The
// leader and everyone within hand-off distance get each network update.
function due(a: Sample, prev: Sample, viewer: Sample, leader: string) {
  if (a.id === viewer.id) return a.ack !== prev.ack || a.x !== prev.x || a.y !== prev.y || a.z !== prev.z || a.mode !== prev.mode;
  // A rider's seat follows the shared clock. The transition is reliable,
  // and the viewer evaluates the same curve at render time.
  if ((a.mode === 5 || a.mode === 7) && prev.mode === a.mode) return false;
  const dx = a.x - prev.x;
  const dz = a.z - prev.z;
  if (!dx && !dz && a.y === prev.y && a.mode === prev.mode && a.angle === prev.angle && !!a.run === !!prev.run) return false;
  if (a.id === leader || a.mode !== prev.mode || (a.run === 0) !== (prev.run === 0) || abs(dx) + abs(dz) > unit * 9) return true;
  const dist2 = ((viewer.x - a.x) / unit) ** 2 + ((viewer.z - a.z) / unit) ** 2;
  const wait = dist2 < 9 ** 2 ? 0 : dist2 < 23 ** 2 ? 156 : dist2 < 52 ** 2 ? 280 : dist2 < 96 ** 2 ? 446 : 820;
  return a.stamp - prev.stamp >= wait;
}

function writeFruit(v: DataView, at: number, b: Trip['fruit'], list: (Sample | null)[]) {
  for (const n of [b.x, b.y, b.z, b.vx, b.vy, b.vz]) {
    v.setInt16(at, round(n * 100));
    at += 2;
  }
  for (const n of [b.kick, b.scored, b.touch]) {
    v.setInt32(at, round(n * 1000));
    at += 4;
  }
  v.setInt8(at, b.gate);
  v.setInt8(
    at + 1,
    list.findIndex((s) => s?.id === b.last),
  );
  v.setUint16(at + 2, b.tally[0]);
  v.setUint16(at + 4, b.tally[1]);
  return at + 6;
}
function readFruit(v: DataView, at: number, party: Hiker[]): Trip['fruit'] {
  return {
    x: v.getInt16(at) / 100,
    y: v.getInt16(at + 2) / 100,
    z: v.getInt16(at + 4) / 100,
    vx: v.getInt16(at + 6) / 100,
    vy: v.getInt16(at + 8) / 100,
    vz: v.getInt16(at + 10) / 100,
    kick: v.getInt32(at + 12) / 1000,
    scored: v.getInt32(at + 16) / 1000,
    touch: v.getInt32(at + 20) / 1000,
    gate: v.getInt8(at + 24),
    last: party[v.getInt8(at + 25)]?.id || '',
    tally: [v.getUint16(at + 26), v.getUint16(at + 28)],
  };
}

// Ordered delivery lets the common case carry a single-byte increment.
// A discontinuity (including a trip reset) sends a full uint32.
function counter(v: DataView, pos: number, n: number, prev = 0) {
  if (n >= prev && n - prev < 255) {
    v.setUint8(pos, n - prev);
    return pos + 1;
  }
  v.setUint8(pos, 255);
  v.setUint32(pos + 1, n);
  return pos + 5;
}

export class MotionWriter {
  private previous: Sample[] = [];
  private anchors: number[] = [];
  private lastFruit = -1e6;
  private movingFruit = false;
  private lastStamp = -1;
  // Worst case = 9 header + 10*32 rebase + 3*5 counters + 30 fruit.
  private scratch = new DataView(new ArrayBuffer(448));
  reset() {
    this.previous.length = 0;
    this.anchors.length = 0;
    this.lastStamp = -1;
    this.lastFruit = -1e6;
    this.movingFruit = false;
  }
  frame(list: (Sample | null)[], index: number, leader: string, fruit?: Trip['fruit']): Uint8Array | undefined {
    const self = list[index];
    if (!self) return undefined;
    const v = this.scratch;
    let mask = 0;
    let at = header;
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (!q) continue;
      const p = this.previous[i];
      const first = !p || p.id !== q.id || q.stamp < p.stamp;
      if (!first && !due(q, p, self, leader)) continue;
      mask |= 1 << i;
      const dx = first ? 0 : q.x - p.x;
      const dz = first ? 0 : q.z - p.z;
      const angle = q.angle << 10;
      const step = Math.max(abs(dx), abs(dz));
      const refresh = first || q.stamp - this.anchors[i] > 30000 + i * 67;
      const key = refresh || step > 127;
      const level = !key && q.simple && step <= 31 && !!step === !!q.run;
      const onWater = !refresh && q.surface && step > 0 && step <= 511 && q.run;
      const turn = onWater ? ((q.angle - courseAngle(dx, dz) + 32) & 63) - 32 : 0;
      if (onWater && step <= 127 && abs(turn) <= 3) {
        // 3B. Route heading plus a signed correction retains all six angle
        // bits. Tags 0..27 hold the correction and two high bits of x.
        const horizontal = dx + 127;
        const tag = ((turn + 3) << 2) | (horizontal >>> 6);
        v.setUint16(at, ((horizontal & 63) << 10) | wake | tag);
        v.setInt8(at + 2, dz);
        at += 3;
      } else if (onWater && abs(turn) <= 3) {
        // 4B. A distant peer may travel almost 32 m between updates.
        const stride = ((turn + 3) << 20) | ((dx + 511) << 10) | (dz + 511);
        v.setUint16(at, (((stride >>> 16) & 63) << 10) | wake | 28 | (stride >>> 22));
        v.setUint16(at + 2, stride & 65535);
        at += 4;
      } else if (onWater && !key) {
        // 4B. A sharp turn, side slip or first splash uses the full angle.
        v.setUint16(at, angle | wake | 30);
        v.setInt8(at + 2, dx);
        v.setInt8(at + 3, dz);
        at += 4;
      } else if (level && step <= 15) {
        // 2B footstep: two 5-bit offsets plus 6-bit heading. Value 31
        // on either axis is reserved, never an ordinary coordinate.
        v.setUint16(at, angle | ((dz + 15) << 5) | (dx + 15));
        at += 2;
      } else if (level) {
        // 3B longer stride, with six bits per axis for less frequent peers.
        const wide = ((dz + 31) << 6) | (dx + 31);
        v.setUint16(at, angle | ((wide >>> 8) << 5) | escape);
        v.setUint8(at + 2, wide);
        at += 3;
      } else if (!key && abs(q.y - p.y) < 123) {
        // The low eight bits reconstruct the exact elevation from any
        // nearby reference, including a terrain estimate off by 1-2 cells.
        // Modes 0..6 cover bridges, jumping, gliding and the four rides.
        // Tag 30 is a stationary posture on a moving wind leaf.
        const mode = q.mode === 7 ? 30 : q.mode + 16 + (q.run ? 0 : 7);
        v.setUint16(at, angle | (mode << 5) | escape);
        v.setInt8(at + 2, dx);
        v.setInt8(at + 3, dz);
        v.setUint8(at + 4, q.y);
        at += 5;
      } else {
        v.setUint16(at, angle | absolute);
        // A single extra byte on a rare anchor reaches the entire long
        // traverse. The normal two-byte movement sample remains unchanged.
        const extended = q.z < -32768 || q.z > 32767;
        v.setUint8(at + 2, (extended ? 128 : 0) | (q.mode << 4) | q.run);
        v.setInt16(at + 3, q.x);
        v.setInt16(at + 5, q.z);
        v.setInt16(at + 7, q.y);
        at += 9;
        if (extended) v.setInt8(at++, q.z >> 16);
        this.anchors[i] = q.stamp;
      }
      if (i === index) {
        at = counter(v, at, q.ack, first ? 0 : p.ack);
        at = counter(v, at, q.travel, first ? 0 : p.travel);
        if (q.mode >= 3) at = counter(v, at, q.timer, first || p.mode < 3 ? 0 : p.timer);
      }
      this.previous[i] = q;
    }
    let flags = stream;
    if (fruit) {
      const flying = !!(fruit.vx || fruit.vy || fruit.vz || fruit.y);
      const close = hypot(self.x / unit - fruit.x, self.z / unit - fruit.z) < 63;
      if ((flying || this.movingFruit) && (close || !flying || self.stamp - this.lastFruit >= 480)) {
        flags |= hasFruit;
        at = writeFruit(v, at, fruit, list);
        this.lastFruit = self.stamp;
      }
      this.movingFruit = flying;
    }
    if (!mask && flags === stream) return undefined;
    let start = header;
    if (mask >>> 0 === 2 ** list.length - 1) {
      flags |= everyone;
    } else if (mask === 1 << index) {
      flags |= ownerOnly;
    } else if (list.length <= 8) {
      v.setUint8(--start, mask);
    } else if (list.length <= 16) {
      start -= 2;
      v.setUint16(start, mask);
    } else {
      start -= 4;
      v.setUint32(start, mask);
    }
    const dt = self.stamp - this.lastStamp;
    if (this.lastStamp < 0 || dt < 0 || dt > 255) {
      start -= 4;
      v.setUint32(start, self.stamp);
      flags |= absoluteTime;
    } else {
      v.setUint8(--start, dt);
    }
    this.lastStamp = self.stamp;
    v.setUint8(--start, flags);
    // A queued WebSocket send may retain this packet beyond the next tick.
    return new Uint8Array(v.buffer, start, at - start).slice();
  }
}

type Seen = {
  x: number;
  y: number;
  z: number;
  walk: number;
  travel: number;
  ack: number;
  timer: number;
  stamp: number;
};
export class MotionReader {
  private previous: Seen[] = [];
  private lastStamp = 0;
  reset() {
    this.previous.length = 0;
    this.lastStamp = 0;
  }
  frame(bytes: Uint8Array, party: Hiker[], owner: string): Frame {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const flags = v.getUint8(0);
    if (!(flags & stream)) throw Error('Unknown movement format');
    let at = flags & absoluteTime ? 5 : 2;
    const stamp = flags & absoluteTime ? v.getUint32(1) : this.lastStamp + v.getUint8(1);
    if (stamp < this.lastStamp) this.reset();
    this.lastStamp = stamp;
    let mask = 0;
    if (flags & everyone) {
      mask = -1;
    } else if (flags & ownerOnly) {
      mask = 1 << party.findIndex((p) => p.id === owner);
    } else if (party.length <= 8) {
      mask = v.getUint8(at++);
    } else if (party.length <= 16) {
      mask = v.getUint16(at);
      at += 2;
    } else {
      mask = v.getUint32(at);
      at += 4;
    }
    const nextCounter = (previous = 0) => {
      const n = v.getUint8(at++);
      if (n !== 255) return previous + n;
      at += 4;
      return v.getUint32(at - 4);
    };
    const moved: Pose[] = [];
    for (let i = 0; i < party.length; i++) {
      if (!(mask & (1 << i))) continue;
      const actor = party[i];
      const prior = this.previous[i];
      const bits = v.getUint16(at);
      at += 2;
      let angle = (bits >>> 10) / turns;
      const code = bits & 1023;
      let x: number;
      let y: number;
      let z: number;
      let run = -1;
      let mode = 0;
      if (code === absolute) {
        const state = v.getUint8(at);
        run = (state & 15) / 15;
        mode = (state >>> 4) & 7;
        x = v.getInt16(at + 1);
        z = v.getInt16(at + 3);
        y = v.getInt16(at + 5) / unit;
        at += 7;
        if (state & 128) z = (v.getInt8(at++) << 16) | (z & 65535);
      } else if (code >= wake) {
        const tag = code - wake;
        mode = 2;
        if (tag === 30) {
          x = prior.x + v.getInt8(at++);
          z = prior.z + v.getInt8(at++);
        } else {
          let correction = tag >>> 2;
          if (tag < 28) {
            x = prior.x + (((tag & 3) << 6) | (bits >>> 10)) - 127;
            z = prior.z + v.getInt8(at++);
          } else {
            const stride = ((tag & 1) << 22) | ((bits >>> 10) << 16) | v.getUint16(at);
            at += 2;
            x = prior.x + ((stride >>> 10) & 1023) - 511;
            z = prior.z + (stride & 1023) - 511;
            correction = stride >>> 20;
          }
          angle = ((courseAngle(x - prior.x, z - prior.z) + correction - 3) & 63) / turns;
        }
        y = waterY(x, z) / unit;
      } else if ((code & 31) === escape && code >>> 5 >= 16) {
        const tag = (code >>> 5) - 16;
        mode = tag === 14 ? 7 : tag % 7;
        if (tag >= 7) run = 0;
        x = prior.x + v.getInt8(at++);
        z = prior.z + v.getInt8(at++);
        const low = v.getUint8(at++);
        y = (low + 256 * round((prior.y - low) / 256)) / unit;
      } else {
        if ((code & 31) === escape) {
          const wide = ((code >>> 5) << 8) | v.getUint8(at++);
          x = prior.x + (wide & 63) - 31;
          z = prior.z + (wide >>> 6) - 31;
        } else {
          x = prior.x + (code & 31) - 15;
          z = prior.z + (code >>> 5) - 15;
        }
        y = ground(x / unit, z / unit);
      }
      const ride = Math.max(0, mode - 2);
      const d = prior && !ride ? hypot(x - prior.x, z - prior.z) / unit : 0;
      const step = d < 9 ? d : 0;
      if (run < 0) run = Math.min(1, (step * 1000) / (4.8 * Math.max(1, stamp - prior.stamp)));
      const walk = (prior?.walk ?? actor.body.walk) + step * 2.8;
      let travel = (prior?.travel ?? actor.body.travel) + step;
      let ack = 0;
      let timer = 0;
      if (actor.id === owner) {
        ack = nextCounter(prior?.ack);
        travel = nextCounter(round((prior?.travel ?? 0) * 10)) / 10;
        if (ride) timer = nextCounter(prior?.timer);
      }
      this.previous[i] = { x, y: round(y * unit), z, walk, travel, stamp, ack, timer };
      moved.push([
        actor.id,
        ack,
        (x * 100) / unit,
        y * 100,
        (z * 100) / unit,
        angle * 100,
        run * 50,
        ride ? 0 : mode,
        walk * 10,
        travel * 10,
        ride,
        timer,
      ]);
    }
    if (at + (flags & hasFruit ? 30 : 0) !== bytes.length) throw Error('Unexpected movement frame length');
    return {
      op: 'tick',
      time: stamp / 1000,
      moved,
      fruit: v.getUint8(0) & hasFruit ? readFruit(v, at, party) : undefined,
    };
  }
}

// Client input is still only a direction and buttons, never a position.
// A normal five-frame keyboard batch is nine bytes including its sequence.
export function moveBytes(seq: number, batch: Packet[]) {
  const out = new Uint8Array(4 + batch.length * 5);
  const v = new DataView(out.buffer);
  v.setUint32(0, seq);
  let at = 4;
  for (const [x, z, jump, glide, frames] of batch) {
    v.setInt16(at, round(x * 32000));
    v.setInt16(at + 2, round(z * 32000));
    v.setUint8(at + 4, frames | (jump ? 128 : 0) | (glide ? 64 : 0));
    at += 5;
  }
  return out;
}
export function moveFrom(bytes: Uint8Array): Move {
  if (bytes.length < 9 || bytes.length > 124 || (bytes.length - 4) % 5 !== 0) throw Error('Invalid movement packet');
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const batch: Packet[] = [];
  for (let at = 4; at < bytes.length; at += 5) {
    const flags = v.getUint8(at + 4);
    const x = v.getInt16(at) / 32000;
    const z = v.getInt16(at + 2) / 32000;
    const frames = flags & 63;
    if (abs(x) > 1.01 || abs(z) > 1.01 || !frames || frames > 24) throw Error('Invalid input');
    batch.push([x, z, !!(flags & 128), !!(flags & 64), frames]);
  }
  return { op: 'move', seq: v.getUint32(0), batch };
}
