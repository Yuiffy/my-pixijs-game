import { inflateSync, strFromU8 } from 'fflate';
import { MotionReader } from './motion';
import { Hiker, Trip, Notice, Packet, Body, note, emotes } from './walk';

import { readRoster, unpackPerson, type Arrival, type Passenger } from './snapshot';
import type { Voyage, Puzzle } from './routebook';

export const version = 4;
export const packed = 5;
export interface Join {
  op: 'join';
  v: number;
  name: string;
  color: number;
  hat: number;
  wing?: number;
  down?: number;
  code: string;
  token?: string;
  freeColor?: boolean;
  long?: boolean | 'open';
  chart?:number;
  resume?: string;
  packed?: number;
}
export interface Ask {
  op: 'act';
  action:
    | 'use'
    | 'perch'
    | 'puff'
    | 'oink'
    | 'eat'
    | 'discard'
    | 'pass'
    | 'warp'
    | 'mood'
    | 'chat'
    | 'horn'
    | 'flare'
    | 'quiet'
    | 'lock'
    | 'boot'
    | 'lead'
    | 'again'
    | 'save'
    | 'depart'
    | 'job'
    | 'split'
    | 'exit';
  i?: number;
  text?: string;
  power?: number;
}
export type Command = Join | Ask | { op: 'move'; seq: number; batch: Packet[] } | { op: 'ping'; at: number };
export type ChangeSet = Partial<Omit<Hiker, 'body'>> & { body?: Partial<Body> };
export interface Update {
  op: 'patch';
  host?: string;
  t: Partial<Trip>;
  voyage?: Partial<Voyage>;
  tasks?: [number, Partial<Puzzle>][];
  add?: Passenger[];
  remove?: string[];
  edit?: [string, ChangeSet][];
  notice?: Notice;
}
export interface Roster {
  incremental?: boolean;
  notice?: Notice;
  op: 'roster';
  host: string;
  crowd: Hiker[];
  t: Trip;
}
export interface Welcome {
  op: 'welcome';
  chart?:number;
  self: string;
  token: string;
  code: string;
  lan?: string[];
  packed?: number;
  state: Roster;
}
export type Pose = [string, number, number, number, number, number, number, number, number, number, number, number];
export type Signal =
  | Roster
  | Welcome
  | { op: 'saved'; key: string }
  | { op: 'lost'; reason: string }
  | { op: 'note'; notice: Notice; t?: Trip }
  | { op: 'tick'; time: number; moved: Pose[]; fruit?: Trip['fruit'] }
  | { op: 'reset'; body: Body; seq: number }
  | { op: 'pong'; at: number; time?: number };
export const pose = (p: Hiker, ack: number): Pose => {
  const b = p.body;
  return [
    p.id,
    ack,
    Math.round(b.x * 100),
    Math.round(b.y * 100),
    Math.round(b.z * 100),
    Math.round((b.facing % (Math.PI * 2)) * 100),
    Math.round(b.run * 50),
    b.fly ? 2 : Number(b.air),
    Math.round(b.walk * 10),
    Math.round(b.travel * 10),
    b.ride,
    Math.round(b.timer * 100),
  ];
};
export function readPose(b: Body, a: Pose) {
  b.x = a[2] / 100;
  b.y = a[3] / 100;
  b.z = a[4] / 100;
  b.facing = a[5] / 100;
  b.run = a[6] / 50;
  b.air = a[7] !== 0;
  b.fly = a[7] === 2;
  b.walk = a[8] / 10;
  b.travel = a[9] / 10;
  [, , , , , , , , , , b.ride] = a;
  b.timer = a[11] / 100;
}

// Zero prefixes a compressed game event. Motion has a separate, stateful
// reader bound to a single connection, including on reconnect.
export class SignalReader {
  private motion = new MotionReader();
  private current?: Roster;
  private apply(patch: Update, party: Hiker[]): Roster {
    if (!this.current) throw Error('Patch without a roster');
    const edits = new Map(patch.edit);
    const crowd = party
      .filter((p) => !patch.remove?.includes(p.id))
      .map((p) => {
        const edit = edits.get(p.id);
        if (!edit) return p;
        return { ...p, ...edit, body: edit.body ? { ...p.body, ...edit.body } : p.body };
      });
    if (patch.add) crowd.push(...patch.add.map(unpackPerson));
    // Join order is preserved by Map. Removing a seat can renumber every
    // following slot. Only this case invalidates movement baselines.
    if (patch.remove) this.motion.reset();
    const t = { ...this.current.t, ...patch.t };
    if (t.trek && (patch.voyage || patch.tasks)) {
      t.trek = { ...t.trek, ...patch.voyage };
      if (patch.tasks) {
        t.trek.tasks = t.trek.tasks.slice();
        for (const [i, fields] of patch.tasks) t.trek.tasks[i] = { ...t.trek.tasks[i], ...fields };
      }
    }
    const host = patch.host ?? this.current.host;
    this.current = { op: 'roster', host, crowd, t, incremental: true, notice: patch.notice };
    return this.current;
  }
  read(data: string | ArrayBuffer | Uint8Array, party: Hiker[], owner: string): Signal {
    let msg: Signal | Update;
    if (typeof data === 'string') {
      msg = JSON.parse(data);
    } else {
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      if (bytes[0] === 2) {
        const id = Array.from(bytes.subarray(1, 7), (n) => n.toString(16).padStart(2, '0')).join('');
        const actor = party.find((p) => p.id === id);
        const i = bytes[7] - 1;
        const text = i < 0 ? '起身' : emotes[i];
        if (!actor) return { op: 'note', notice: { kind: 'mood', who: id, i, text } };
        const aim = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getInt16(8) / 4096;
        return { op: 'note', notice: { ...note(actor, 'mood', text, i), aim } };
      }
      if (bytes[0] === 1) {
        // The reconnect token is literal, separate from the public state.
        const token = strFromU8(bytes.subarray(1, 49));
        const envelope: Omit<Welcome, 'token' | 'state'> & { state: Arrival } = JSON.parse(
          strFromU8(inflateSync(bytes.subarray(49))),
        );
        msg = { ...envelope, state: readRoster(envelope.state), token };
      } else if (bytes[0] === 0) {
        msg = JSON.parse(strFromU8(inflateSync(bytes.subarray(1))));
      } else {
        const tick = this.motion.frame(bytes, party, owner);
        if (this.current) {
          // The live session advances its own clock between messages. Keep the
          // patch baseline separate so receive() can correct drift gradually.
          this.current.t = { ...this.current.t, elapsed: tick.time, fruit: tick.fruit ?? this.current.t.fruit };
        }
        return tick;
      }
    }
    if (msg.op === 'patch') return this.apply(msg, party);
    if (msg.op === 'roster' || msg.op === 'welcome') {
      this.current = msg.op === 'roster' ? msg : msg.state;
      this.motion.reset();
    } else if (msg.op === 'note' && msg.t && this.current) {
      this.current.t = msg.t;
    }
    return msg;
  }
}
