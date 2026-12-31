import { chartVersion } from './atlas';
import { deflateRawSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { createHash, randomInt, randomBytes } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import {
  Hiker,
  Trip,
  capacity,
  hiker,
  inktips,
  feathers,
  clean,
  palette,
  names,
  callSigns,
  calls,
  outfits,
  expedition,
  discard,
  arrive,
  nextLeg,
  Notice,
  avatar,
  free,
  note,
  fail,
  jumpTo,
  toss,
  emotes,
  gesture,
  restingPose,
  squeak,
  tag,
  use,
  visit,
  simulate,
  step,
} from './walk';
import { wild } from './routebook';
import { pollWild } from './wildplay';
import { distribute } from './crew';
import { recover, persist, saveKey, isKey } from './vault';
import { checkpoint, restoreBody, type Checkpoint } from './checkpoint';
import { Command, Join, Ask, Roster, Signal, pose, version, packed } from './wire';
import { sample, MotionWriter, moveFrom } from './motion';
import { leanRoster, snapshot, update, View } from './snapshot';
import { Traffic } from './traffic';
import { held, pollPot, eat, handOver, fitTower } from './things';
import { joinPerch, leavePerch, perched, settlePerches } from './perch';
import { playFruit, fruitPose } from './fruit';
import { camp, clamp, pt, distance, ground } from './island';

const assetDir = join(__dirname, 'web');
const routes = new Map<string, { data: Buffer; gzip?: Buffer; br?: Buffer; etag: string; type: string }>();
for (const [url, type] of [
  ['/index.html', 'text/html; charset=utf-8'],
  ['/game.js', 'text/javascript; charset=utf-8'],
  ['/credits.txt', 'text/plain; charset=utf-8'],
  ...['shore', 'wood', 'wind', 'beacon', 'oink'].flatMap((key) => [
    [`/${key}.mp3`, 'audio/mpeg'],
    [`/${key}.ogg`, 'audio/ogg'],
  ]),
]) {
  const file = join(assetDir, url.slice(1));
  const data = readFileSync(file);
  const etag = `W/"${createHash('sha256').update(data).digest('hex').slice(0, 24)}"`;
  const text = type.startsWith('text/');
  routes.set(url, {
    data,
    etag,
    type,
    gzip: text ? readFileSync(`${file}.gz`) : undefined,
    br: text ? readFileSync(`${file}.br`) : undefined,
  });
}

const lan = process.argv.includes('--lan') || process.env.HOST === '0.0.0.0';
const bind = process.env.HOST || (lan ? '0.0.0.0' : '127.0.0.1');
const port = Number(process.env.PORT || 4179);
// A Toy build connects only to its dedicated route from the configured container origin.
const toyOrigin = process.env.SUMMIT_TOY_ORIGIN || '';
const webOrigin = process.env.SUMMIT_WEB_ORIGIN || '';
const maxRooms = clamp(Math.floor(Number(process.env.SUMMIT_MAX_ROOMS)) || 80, 1, 80);
const grace = 60000;
const leaderGrace = 25000;
const rooms = new Map<string, Room>();
const listLAN = () => Object.values(networkInterfaces())
    .flat()
    .filter(
      (i) => i && !i.internal && i.family === 'IPv4' && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address),
    )
    .map((i) => i!.address)
    .sort((a, b) => Number(b.startsWith('192.168.')) - Number(a.startsWith('192.168.')));
let ips: string[] = [];
const roll = () => randomInt(1, 10000000);
interface User {
  p: Hiker;
  token: string;
  sock?: WebSocket;
  left: number;
  lastTalk: number;
  lastMood: number;
  lastWarp: number;
  ack: number;
  credit: number;
  lastMove: number;
  dirty: boolean;
  motion?: MotionWriter;
  view?: View;
}
interface Room {
  toy: boolean;
  code: string;
  host: string;
  t: Trip;
  users: Map<string, User>;
  clock: number;
  changed: boolean;
  lastFull: number;
  joined?: { person: Hiker; total: number };
  nextFrame?: number;
  fruitDirty?: boolean;
  bookmark: string;
  lastSave: number;
  needsSave: boolean;
  manualSave?: boolean;
}
const traffic = new Traffic(Number(process.env.SUMMIT_EGRESS_KBPS));
function transmit(s: WebSocket, data: string | Uint8Array) {
  traffic.write(typeof data === 'string' ? Buffer.byteLength(data) : data.byteLength);
  s.send(data);
}
function send(s: WebSocket | undefined, msg: Signal) {
  if (s?.readyState === WebSocket.OPEN && s.bufferedAmount < 524288) {
    transmit(s, JSON.stringify(msg));
  }
}
// Compress each public event only once for the entire room. Never compress
// reconnect tokens with player-controlled content, or mix player baselines.
function compact(text: string): string | Buffer {
  return text.length > 260 ? Buffer.concat([Buffer.of(0), deflateRawSync(text, { level: 3 })]) : text;
}
function sendAll(r: Room, msg: Signal) {
  const next = msg.op === 'roster' || (msg.op === 'note' && msg.t) ? snapshot(roster(r)) : undefined;
  const diffs = next ? new Map<View, { data?: string | Buffer; rebase: boolean }>() : undefined;
  let plain: string | undefined;
  let reduced: string | Buffer | undefined;
  if (msg.op === 'note' && msg.notice.kind === 'mood' && msg.notice.who && !r.changed) {
    const { who, i = 0, aim = 0 } = msg.notice;
    const packet = Buffer.allocUnsafe(10);
    packet[0] = 2;
    packet.write(who, 1, 6, 'hex');
    packet[7] = i + 1;
    packet.writeInt16BE(Math.round((aim % (2 * Math.PI)) * 4096), 8);
    reduced = packet;
  }
  const stamp = Math.round(r.t.elapsed * 1000);
  let list: (ReturnType<typeof sample> | null)[] | undefined;
  let i = -1;
  for (const u of r.users.values()) {
    i++;
    const { sock, motion } = u;
    if (sock?.readyState !== WebSocket.OPEN) continue;
    if (sock.bufferedAmount > 1048576) {
      sock.terminate();
      continue;
    }
    if (msg.op === 'tick') {
      if (sock.bufferedAmount >= 32768) continue;
      if (motion) {
        list ??= Array.from(r.users.values(), (peer) => (peer.p.here ? sample(peer.p, peer.ack, stamp) : null));
        const payload = motion.frame(list, i, r.host, msg.fruit);
        if (payload) transmit(sock, payload);
        continue;
      }
    }
    if (motion && u.view && next && diffs) {
      let change = diffs.get(u.view);
      if (!change) {
        const delta = update(u.view, next);
        if (msg.op === 'note') delta.notice = msg.notice;
        const changed =
          delta.add ||
          delta.voyage ||
          delta.tasks ||
          delta.remove ||
          delta.edit ||
          delta.host ||
          delta.notice ||
          Object.keys(delta.t).some((k) => k !== 'elapsed');
        change = { data: changed ? compact(JSON.stringify(delta)) : undefined, rebase: !!delta.remove };
        diffs.set(u.view, change);
      }
      if (change.rebase) motion.reset();
      if (change.data) transmit(sock, change.data);
      u.view = next;
      continue;
    }
    plain ??= JSON.stringify(msg);
    if (motion) {
      if (msg.op === 'roster') motion.reset();
      reduced ??= compact(plain);
      transmit(sock, reduced);
    } else {
      transmit(sock, plain);
    }
  }
}
function reject(s: WebSocket, reason: string) {
  send(s, { op: 'lost', reason });
  s.close(4001, reason);
}
function roster(r: Room): Roster {
  return { op: 'roster', host: r.host, crowd: Array.from(r.users.values(), (u) => u.p), t: r.t };
}
function announce(r: Room, n: Notice, sync = false) {
  sendAll(r, { op: 'note', notice: n, t: sync ? r.t : undefined });
}
function tell(u: User, notice: Notice) {
  send(u.sock, { op: 'note', notice });
}
function saveRoom(r: Room, force = false) {
  const owner = r.users.get(r.host);
  if (!owner || !r.bookmark || (!force && (!r.needsSave || r.lastSave + 11000 > Date.now()))) return;
  const ok = persist(
    r.bookmark,
    r.toy,
    checkpoint(
      r.t,
      owner.p,
      Array.from(r.users.values(), (v) => v.p),
    ),
  );
  r.manualSave = false;
  r.lastSave = Date.now();
  r.needsSave = !ok;
  send(owner.sock, { op: 'saved', key: ok ? r.bookmark : '' });
}
function transfer(r: Room, next: User) {
  saveRoom(r, true);
  r.host = next.p.id;
  // Give the new host their own copy. Leaving does not hand a personal
  // resume capability or the right to overwrite an old save to a guest.
  r.bookmark = saveKey();
  r.lastSave = 0;
  saveRoom(r, true);
  announce(r, { kind: 'hint', text: `${next.p.name} 接过了领队旗` });
  r.changed = true;
}
function promote(r: Room) {
  const next = Array.from(r.users.values()).find((x) => x.p.here);
  if (!next) {
    return;
  }
  transfer(r, next);
}
function settle(r: Room) {
  const people = Array.from(r.users.values(), (u) => u.p);
  settlePerches(people, (p) => {
    const u = r.users.get(p.id);
    if (!u) {
      return;
    }
    send(u.sock, { op: 'reset', body: p.body, seq: u.ack });
    u.dirty = true;
  });
  r.changed = true;
}
function remove(r: Room, u: User) {
  if (r.host === u.p.id) saveRoom(r, true);
  if (u.p.hand) {
    discard(r.t, u.p, u.p.body.facing, 0);
  }
  r.users.delete(u.p.id);
  if (perched(u.p.body)) {
    settle(r);
  }
  fitTower(r.t, r.users.size);
  if (r.host === u.p.id) {
    promote(r);
    // If all remaining seats are offline, detach the departing owner's
    // checkpoint now. A returning seat can only lead a fresh copy.
    if (r.host === u.p.id && r.users.size) {
      r.bookmark = saveKey();
      r.lastSave = 0;
      r.needsSave = true;
    }
  }
  if (!r.users.size) {
    rooms.delete(r.code);
  }
  r.changed = true;
}
function asIndex(n: number, l: number) {
  return Number.isInteger(n) ? clamp(n, 0, l - 1) : 0;
}
// Leave space between bodies, including when a full party restarts.
const arrivals = [
  camp,
  ...Array.from({ length: 7 }, (_, row) => [-1, 1, 0, -2, 2, -3, 3, -4, 4].map((col) => pt(col * 2.02, 1.89 + 1.919 * row)),)
    .flat()
    .filter((q) => free(q.x, q.z)),
];
// Guests who have not picked a colour get complementary plumage. Reserve
// disconnected players' combinations for their entire reconnection window.
function firstPlumage(group: User[], color: number) {
  const tip = [0, 6, 7, 1, 3, 2, 5, 4];
  const down = [0, 7, 4, 6, 5, 1, 0, 2];
  const used = new Set(group.filter((u) => u.p.color === color).map((u) => u.p.wing + 8 * u.p.down));
  for (let i = 0; i < 64; i++) {
    const wing = (tip[color] + 3 * i) % 8;
    const shade = (down[color] + 3 * i + Math.floor(i / 8)) % 8;
    if (!used.has(wing + 8 * shade)) {
      return { wing, down: shade };
    }
  }
  return { wing: 0, down: 0 };
}
function newUser(r: Room, data: Join, now: number, saved?: Checkpoint): User {
  const preferred = asIndex(data.color, palette.length);
  const colors = palette.map(() => 0);
  const group = Array.from(r.users.values());
  const taken = new Set(group.map((u) => u.p.name));
  for (const u of group) {
    colors[u.p.color]++;
  }
  const nameFromMenu = clean(data.name, 10);
  const automatic = data.freeColor === true;
  const adjust = automatic && colors[preferred] > Math.min(...colors);
  const color = adjust ? colors.indexOf(Math.min(...colors)) : preferred;
  let name = adjust && nameFromMenu === names[preferred] ? names[color] : nameFromMenu || '旅人';
  if (r.toy || (automatic && nameFromMenu === names[preferred])) {
    if (!callSigns.includes(name)) {
      name = names[color];
    }
    if (taken.has(name)) {
      name = callSigns.find((v) => !taken.has(v)) || names[color];
    }
  }
  const id = randomBytes(6).toString('hex');
  const hat = asIndex(data.hat, outfits.length);
  const { wing, down } =
    automatic && !data.wing && !data.down
      ? firstPlumage(group, color)
      : { wing: asIndex(data.wing ?? 0, inktips.length), down: asIndex(data.down ?? 0, feathers.length) };
  const p = hiker(name, color, hat, id, wing, down);
  let j = 1;
  while (taken.has(p.name)) {
    p.name = `${name}·${++j}`;
  }
  const pos = arrivals.find((q) => group.every((v) => distance(q, v.p.body) > 1.804));
  const leader = r.users.get(r.host)?.p;
  if (r.t.trek || saved || (leader && leader.body.travel > 64)) arrive(
      r.t,
      p,
      group.map((v) => v.p),
      leader?.here ? leader : undefined,
    );
  else p.body = avatar(pos || arrivals[r.users.size]);
  const u: User = {
    p,
    token: randomBytes(24).toString('hex'),
    left: 0,
    lastTalk: 0,
    lastMood: 0,
    lastWarp: 0,
    ack: 0,
    credit: 10,
    lastMove: now,
    dirty: true,
  };
  r.users.set(id, u);
  fitTower(r.t, r.users.size);
  if (!r.host) {
    r.host = id;
    if (saved) restoreBody(r.t, p, saved.guide);
    else p.hand = held('flare');
  }
  return u;
}
function connect(s: WebSocket, cmd: Join, local: boolean, toy: boolean) {
  if (
    cmd.v !== version ||
    typeof cmd.code !== 'string' ||
    (process.env.SUMMIT_PACKED_ONLY === '1' && cmd.packed !== packed)
  ) {
    return reject(s, '版本不同，请刷新页面');
  }
  const now = Date.now();
  let r: Room | undefined;
  let resume: Checkpoint | undefined;
  if (cmd.resume !== undefined) {
    if (cmd.code || cmd.token || !isKey(cmd.resume)) return reject(s, '存档无效');
    const current = Array.from(rooms.values()).find((room) => room.toy === toy && room.bookmark === cmd.resume);
    if (current) {
      const leader = current.users.get(current.host);
      if (!leader || leader.p.here) return reject(s, '这个存档正在另一页带队');
      cmd.code = current.code;
      cmd.token = leader.token;
    } else {
      resume = recover(cmd.resume, toy);
      if (!resume) return reject(s, '没有找到存档，请确认是上次的服务器');
    }
  }
  const mismatch = () => reject(s, '原野地图已更新，请刷新游戏后再加入');
  if (!cmd.code && !cmd.token) {
    if ((resume ? resume.t.trek?.day === 7 : cmd.long === 'open') && cmd.chart !== chartVersion) return mismatch();
    if (rooms.size >= maxRooms) {
      return reject(s, '营地满了，稍后再来吧');
    }
    let code: string;
    do {
      code = String(randomInt(100000, 1000000));
    } while (rooms.has(code));
    r = {
      code,
      toy,
      t: resume?.t ?? expedition(roll(), cmd.long === 'open' ? 'open' : cmd.long === true),
      users: new Map(),
      host: '',
      clock: now,
      changed: false,
      lastFull: 0,
      bookmark: cmd.resume ?? saveKey(),
      lastSave: resume?.time ?? 0,
      needsSave: false,
    };
    rooms.set(code, r);
  } else {
    r = rooms.get(cmd.code);
  }
  if (!r || r.toy !== toy) {
    return reject(s, '没有找到这个房间，请核对六位房号');
  }
  if (r.t.trek?.day === 7 && cmd.chart !== chartVersion) return mismatch();
  let u = cmd.token ? Array.from(r.users.values()).find((v) => v.token === cmd.token) : undefined;
  if (cmd.token && !u) {
    return reject(s, '重连席位已过期，请重新加入');
  }
  if (!u) {
    if (r.t.locked) {
      return reject(s, '领队暂时锁定了房间');
    }
    if (r.users.size >= capacity) {
      return reject(s, '房间已满，请稍后再试');
    }
    u = newUser(r, cmd, now, resume);
  } else if (u.sock) {
    reject(u.sock, '这个席位已在另一页恢复');
  }
  u.motion = cmd.packed === packed ? new MotionWriter() : undefined;
  u.sock = s;
  u.p.here = true;
  u.ack = 0;
  u.credit = 10;
  u.lastMove = now;
  u.dirty = true;
  if (!r.users.has(r.host)) {
    r.host = u.p.id;
  }
  const welcome = { op: 'welcome' as const, chart: r.t.trek?.day === 7 ? chartVersion : undefined, code: r.code, self: u.p.id, state: roster(r), lan: local ? ips : [] };
  if (u.motion) {
    u.view = snapshot(welcome.state);
    const data = deflateRawSync(JSON.stringify({ ...welcome, state: leanRoster(welcome.state), packed }), { level: 5 });
    transmit(s, Buffer.concat([Buffer.of(1), Buffer.from(u.token, 'ascii'), data]));
  } else {
    send(s, { ...welcome, token: u.token });
  }
  r.changed = true;
  if (u.p.id === r.host) saveRoom(r, true);
  if (!cmd.token && r.users.size > 1) {
    r.joined = { person: u.p, total: (r.joined?.total ?? 0) + 1 };
  }
  return { u, r };
}
function act(r: Room, u: User, cmd: Ask) {
  const { p } = u;
  const leader = p.id === r.host;
  const now = Date.now();
  const target = r.users.get(String(cmd.text));
  const { action, i } = cmd;
  if (r.t.trek?.day === 7 && (action === 'split' || action === 'job')) return;
  if (action === 'split') {
    if (!leader) return tell(u, fail('只有领队可以给队伍分工'));
    const plan = distribute(
      r.t,
      Array.from(r.users.values(), (v) => v.p),
      r.host,
    );
    for (const [member, duty] of plan) member.job = duty;
    if (plan.size) r.changed = true;
    return;
  }
  if (action === 'job') {
    if (
      !wild(r.t.trek) ||
      !target ||
      (!leader && target !== u) ||
      !Number.isInteger(i) ||
      i! < -1 ||
      i! > r.t.trek.tasks.length
    ) return;
    target.p.job = i!;
    r.changed = true;
    if (target !== u) tell(target, note(p, 'job', '领队更新了分工', i));
    return;
  }
  if (action === 'exit') {
    remove(r, u);
    u.sock?.close(1000);
    return;
  }
  if (action === 'perch') {
    if (u.lastMood + 620 > now) {
      return;
    }
    u.lastMood = now;
    if (perched(p.body)) {
      leavePerch(p.body);
      settle(r);
    } else {
      const n = joinPerch(
        p,
        Array.from(r.users.values(), (v) => v.p),
        cmd.text,
      );
      if (n.kind === 'fail') {
        return tell(u, n);
      }
      announce(r, n);
    }
    u.dirty = true;
    send(u.sock, { op: 'reset', body: p.body, seq: u.ack });
    r.changed = true;
    return;
  }
  if (action === 'discard' || action === 'pass' || action === 'eat') {
    if (p.body.ride) {
      return tell(u, fail('先下来吧'));
    }
    const others = Array.from(r.users.values(), (x) => x.p);
    const angle = Number.isFinite(i) ? Number(i) : p.body.facing;
    const power = Number.isFinite(cmd.power) ? clamp(Number(cmd.power)) : 0;
    const n =
      action === 'discard'
        ? discard(r.t, p, angle, power)
        : action === 'eat'
          ? eat(r.t, p, others)
          : handOver(p, others, angle, cmd.text);
    if (n.kind === 'fail') {
      tell(u, n);
    } else {
      announce(r, n, true);
      r.changed = true;
    }
    return;
  }
  if (action === 'puff') {
    const n = toss(r.t, p, Number(i));
    if (n.kind === 'fail') {
      tell(u, n);
    } else {
      announce(r, n, true);
    }
    return;
  }
  if (action === 'use') {
    const company = Array.from(r.users.values()).some((other) => other !== u && other.p.here);
    const n = use(r.t, p, leader, cmd.text, i, cmd.power, company ? 2 : 1);
    if (n.kind === 'fail' || n.kind === 'hint') {
      tell(u, n);
    } else {
      if (p.body.ride === 3 || p.body.ride === 5) {
        const occupied = new Set(
          Array.from(r.users.values())
            .filter((v) => v !== u && v.p.body.ride === p.body.ride)
            .map((v) => v.p.body.vehicle),
        );
        let seat = 0;
        while (occupied.has(seat)) {
          seat++;
        }
        p.body.vehicle = seat;
      }
      if (p.body.ride) {
        u.dirty = true;
        send(u.sock, { op: 'reset', body: p.body, seq: u.ack });
      }
      announce(r, n, true);
      r.changed = true;
    }
    return;
  }
  if (action === 'warp') {
    if (u.lastWarp + 1200 > now) {
      return tell(u, fail('稍等一下再赶路'));
    }
    const sitting = perched(p.body);
    const result = jumpTo(
      r.t,
      p,
      Number(i),
      r.users.get(r.host)?.p || p,
      Array.from(r.users.values(), (v) => v.p),
    );
    if (result.kind !== 'fail') {
      if (sitting) {
        settle(r);
      }
      u.lastWarp = now;
      u.dirty = true;
      send(u.sock, { op: 'reset', body: p.body, seq: u.ack });
    }
    tell(u, result);
    return;
  }
  if (action === 'oink') {
    const n = squeak(r.t, p, Number(cmd.power));
    if (!n) {
      return;
    }
    if (n.kind === 'fail') {
      return tell(u, n);
    }
    for (const other of r.users.values()) {
      if (distance(p.body, other.p.body) < 29) {
        tell(other, n);
      }
    }
    return;
  }
  if (action === 'mood') {
    if (u.lastMood + 750 > now || i === undefined || !emotes[i] || !Number.isInteger(i)) {
      return;
    }
    u.lastMood = now;
    const yaw = Number.isFinite(cmd.power) ? Number(cmd.power) : p.body.facing;
    announce(r, gesture(p, i, r.t.elapsed, yaw));
    return;
  }
  if (r.toy && (action === 'chat' || action === 'horn') && !calls.includes(cmd.text || '')) {
    return tell(u, fail('请使用常用短句'));
  }
  if (action === 'chat') {
    if (r.t.quiet && !leader) {
      return tell(u, fail('当前仅领队可以发文字'));
    }
    if (u.lastTalk + (leader ? 600 : 1500) > now) {
      return tell(u, fail('发得太快了'));
    }
    const text = clean(cmd.text, 48);
    if (!text) {
      return;
    }
    u.lastTalk = now;
    for (const other of r.users.values()) {
      const radio = other.p.hand?.item === 'radio' && p.hand?.item === 'radio';
      if (distance(p.body, other.p.body) < 29 || radio) {
        tell(other, note(p, 'say', text));
      }
    }
    return;
  }
  if (!leader) {
    return tell(u, fail('只有领队可以这样操作'));
  }
  if (action === 'save') {
    if (now - r.lastSave < 1150 && !r.needsSave) {
      send(u.sock, { op: 'saved', key: r.bookmark });
    } else if (now - r.lastSave >= 500) saveRoom(r, true);
    else r.manualSave = true;
    return;
  }
  if (action === 'depart') {
    const team = Array.from(r.users.values(), (v) => v.p);
    const n = nextLeg(r.t, team, p, true);
    if (n.kind === 'fail') return tell(u, n);
    fitTower(r.t, team.length);
    for (const v of r.users.values()) {
      v.dirty = true;
      v.view = undefined;
      send(v.sock, { op: 'reset', body: v.p.body, seq: v.ack });
    }
    sendAll(r, { ...roster(r), notice: n });
    const fresh = snapshot(roster(r));
    for (const v of r.users.values()) if (v.motion) v.view = fresh;
    r.nextFrame = 0;
    saveRoom(r, true);
    return;
  }
  if (action === 'horn' || action === 'flare') {
    const n = tag(r.t, p, true, action, cmd.text);
    if (n.kind === 'fail') {
      tell(u, n);
    } else {
      announce(r, n, true);
    }
    return;
  }
  if (action === 'quiet') {
    r.t.quiet = !r.t.quiet;
  }
  if (action === 'lock') {
    r.t.locked = !r.t.locked;
  }
  if (target && target !== u) {
    if (action === 'boot') {
      remove(r, target);
      if (target.sock) {
        reject(target.sock, '领队已将你移出房间');
      }
    }
    if (action === 'lead' && target.p.here) {
      transfer(r, target);
    }
  }
  if (action === 'again' && r.t.lit) {
    saveRoom(r, true);
    r.bookmark = saveKey();
    r.lastSave = 0;
    const next = expedition(roll(), r.t.trek?.day === 7 ? 'open' : !!r.t.trek);
    fitTower(next, r.users.size);
    next.quiet = r.t.quiet;
    next.locked = r.t.locked;
    r.t = next;
    let slot = 0;
    const settled: Hiker[] = [];
    const team = Array.from(r.users.values()).sort((a, b) => Number(b.p.id === r.host) - Number(a.p.id === r.host));
    for (const v of team) {
      if (next.trek) {
        arrive(next, v.p, settled);
        settled.push(v.p);
      } else v.p.body = avatar(arrivals[v.p.id === r.host ? 0 : ++slot]);
      v.p.job = -1;
      v.p.tally = 0;
      v.p.hand = v.p.id === r.host ? held('flare') : null;
      v.p.ate = 0;
      v.p.biting = -50;
      v.p.lastEat = -10;
      v.p.lastOink = -10;
      v.p.until = 0;
      v.p.mood = -1;
      send(v.sock, { op: 'reset', body: v.p.body, seq: v.ack });
    }
    announce(r, note(p, 'new', '领队开启了一次新旅程！'), true);
    saveRoom(r, true);
  }
  r.changed = true;
}

function command(r: Room, u: User, cmd: Command) {
  if (!r.users.has(u.p.id)) {
    return;
  }
  if (cmd.op === 'ping' && Number.isFinite(cmd.at)) {
    send(u.sock, { op: 'pong', at: cmd.at, time: Math.round(r.t.elapsed * 1000) / 1000 });
  }
  if (cmd.op === 'act') {
    if (!['split', 'job', 'mood', 'chat', 'save', 'flare', 'horn'].includes(cmd.action)) r.needsSave = true;
    act(r, u, cmd);
  }
  if (cmd.op !== 'move' || !Array.isArray(cmd.batch) || cmd.batch.length > 24 || cmd.seq !== u.ack + 1) {
    return;
  }
  const now = Date.now();
  u.credit = Math.min(43, u.credit + (now - u.lastMove) / (step * 1000));
  u.lastMove = now;
  u.ack = cmd.seq;
  if (u.p.id === r.host) r.needsSave = true;
  u.dirty = true;
  let clipped = false;
  const sitting = perched(u.p.body);
  for (const entry of cmd.batch) {
    if (!Array.isArray(entry)) {
      continue;
    }
    const [x, z, up, fly, frames] = entry;
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(z) ||
      Math.abs(x) > 1.01 ||
      Math.abs(z) > 1.01 ||
      !Number.isInteger(frames) ||
      frames < 1 ||
      frames > 24
    ) {
      continue;
    }
    const n = Math.min(Math.floor(u.credit), frames);
    if (n !== frames) {
      clipped = true;
    }
    if (!n) {
      continue;
    }
    u.credit -= n;
    if ((Math.hypot(x, z) > 0.05 || up) && restingPose(u.p)) {
      announce(r, gesture(u.p, -1, r.t.elapsed, u.p.aim));
    }
    simulate(u.p.body, r.t, [x, z, !!up, !!fly, n]);
    const stop = visit(r.t, u.p);
    if (stop) {
      announce(r, stop, true);
    }
  }
  if (sitting && !perched(u.p.body)) {
    settle(r);
  }
  if (clipped) {
    send(u.sock, { op: 'reset', body: u.p.body, seq: u.ack });
  }
}
// Admit a small party immediately. When several audiences arrive together,
// batch excess first joins so the current parties keep receiving updates.
// Resume is never queued. LAN hosts without an egress budget are unlimited.
const budget = Number(process.env.SUMMIT_EGRESS_KBPS);
const arrivalsPerWave = budget > 0 ? Math.min(24, Math.max(1, Math.floor(budget / 145))) : 0;
const entryLine = new Set<() => void>();
let waveAt = 0;
let spots = 0;
function intake(now: number) {
  if (!arrivalsPerWave || now < waveAt) return;
  waveAt = now + 338;
  spots = arrivalsPerWave;
  for (const admit of entryLine) {
    if (!spots) break;
    spots--;
    entryLine.delete(admit);
    admit();
  }
}
function tick() {
  const now = Date.now();
  intake(now);
  traffic.sample(now);
  for (const r of rooms.values()) {
    const dt = Math.min(250, now - r.clock);
    r.clock = now;
    for (const u of r.users.values()) {
      if (!u.p.here && now - u.left > grace) {
        remove(r, u);
      }
    }
    const active = Array.from(r.users.values()).filter((u) => u.p.here);
    if (!active.length) {
      continue;
    }
    r.t.elapsed += dt / 1000;
    const before = r.t.crowd.join(',') + r.t.soupSince;
    const present = active.map((u) => u.p);
    const ball = !wild(r.t.trek) && playFruit(r.t, present, dt / 1000);
    if (ball && typeof ball !== 'boolean') {
      announce(r, ball, true);
    }
    const leaves = r.t.trek?.pressedLeaves;
    const event = wild(r.t.trek) ? pollWild(r.t, present) : pollPot(r.t, present);
    if (leaves !== r.t.trek?.pressedLeaves) r.changed = true;
    if (event) {
      r.needsSave = true;
      announce(r, event, true);
    }
    if (before !== r.t.crowd.join(',') + r.t.soupSince) {
      r.changed = true;
    }
    const host = r.users.get(r.host);
    if (!host || (!host.p.here && now - host.left > leaderGrace)) {
      promote(r);
    }
    saveRoom(r, r.manualSave && now - r.lastSave >= 500);
    if (r.changed) {
      sendAll(r, roster(r));
      r.changed = false;
      if (r.joined) {
        const { person, total } = r.joined;
        const label = total === 1 ? person.name : `${person.name} 等 ${total} 只小鸟`;
        announce(r, note(person, 'hint', `${label} 加入了队伍`, 1));
        r.joined = undefined;
      }
      r.nextFrame = 0;
    }
    if (ball) r.fruitDirty = true;
    if (now < (r.nextFrame ?? 0)) continue;
    r.nextFrame = now + traffic.interval - 16;
    const full = now > r.lastFull + 2500;
    const needsUpdate = full || active.some((u) => u.dirty);
    const legacy = active.some((u) => !u.motion);
    const moved = legacy ? active.filter((u) => full || u.dirty).map((u) => pose(u.p, u.ack)) : [];
    for (const u of active) u.dirty = false;
    if (full) {
      r.lastFull = now;
    }
    if (r.fruitDirty || needsUpdate) {
      sendAll(r, {
        op: 'tick',
        time: r.t.elapsed,
        moved,
        fruit: r.fruitDirty || full ? fruitPose(r.t.fruit) : undefined,
      });
      r.fruitDirty = false;
    }
  }
}
const http = createServer((req, res) => {
  const path = req.url?.split('?')[0];
  if (
    process.env.SUMMIT_STATUS === '1' &&
    path === '/_summit_status' &&
    req.socket.remoteAddress === '127.0.0.1' &&
    req.headers.host === `127.0.0.1:${port}`
  ) {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ rooms: rooms.size, peers: hub.clients.size, interval: traffic.interval, packed }));
    return;
  }
  const file = routes.get(path === '/' ? '/index.html' : path || '');
  if (!file || !['GET', 'HEAD'].includes(req.method || '')) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('ETag', file.etag);
  const immutable = path !== '/' && path !== '/index.html' && req.url === `${path}?v=${file.etag.slice(3, 19)}`;
  res.setHeader('Cache-Control', immutable ? 'public, max-age=31536000, immutable' : 'no-cache');
  if (req.headers['if-none-match'] === file.etag) {
    res.writeHead(304);
    res.end();
    return;
  }
  const accept = req.headers['accept-encoding'] || '';
  const br = file.br && /(?:^|,)\s*br\s*(?:,|$)/i.test(accept);
  const gzip = file.gzip && /(?:^|,)\s*gzip\s*(?:,|$)/i.test(accept);
  const body = br ? file.br! : gzip ? file.gzip! : file.data;
  if (br || gzip) {
    res.setHeader('Content-Encoding', br ? 'br' : 'gzip');
  }
  res.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': body.length,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'microphone=(), camera=(), geolocation=()',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
});
const hub = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
const alive = new WeakSet<WebSocket>();
http.on('upgrade', (req, socket, head) => {
  let same = false;
  try {
    const origin = new URL(req.headers.origin || '');
    same = (origin.protocol === 'http:' || origin.protocol === 'https:') && origin.host === req.headers.host;
  } catch {
    same = false;
  }
  const toy = req.url === '/ridge/toy' && /^https:\/\//.test(toyOrigin) && req.headers.origin === toyOrigin;
  const web = req.url === '/ridge' && same && (!webOrigin || req.headers.origin === webOrigin);
  if ((!toy && !web) || hub.clients.size >= maxRooms * capacity) {
    socket.destroy();
    return;
  }
  hub.handleUpgrade(req, socket, head, (s) => hub.emit('connection', s, req));
});
hub.on('connection', (s, req) => {
  const toy = req.url === '/ridge/toy';
  const local = !toy && /^127\.|^localhost/.test(req.headers.host || '') && req.socket.remoteAddress === '127.0.0.1';
  alive.add(s);
  let pair: { r: Room; u: User } | undefined;
  let pending: (() => void) | undefined;
  const timeout = setTimeout(() => {
    if (!pair) {
      s.terminate();
    }
  }, 10000);
  s.on('pong', () => alive.add(s));
  s.on('error', () => s.terminate());
  let tokens = 60;
  let last = Date.now();
  let actions = 9;
  s.on('message', (data, binary) => {
    const time = Date.now();
    tokens = Math.min(60, tokens + (time - last) * 0.035) - 1;
    actions = Math.min(9, actions + (time - last) * 0.005);
    last = time;
    if (tokens < 0) {
      return reject(s, '消息太密集，请稍后再试');
    }
    let msg: Command;
    try {
      if (binary && (!pair?.u.motion || !Buffer.isBuffer(data))) return s.close(1003);
      msg = binary ? moveFrom(data as Buffer) : JSON.parse(data.toString());
    } catch {
      return s.close(1003);
    }
    if (!msg || typeof msg !== 'object') {
      return;
    }
    if (msg.op === 'act') {
      if (actions < 1) {
        return;
      }
      actions--;
    }
    if (pair) {
      if (pair.u.sock === s) {
        command(pair.r, pair.u, msg);
      }
    } else if (msg.op === 'join' && !pending) {
      const admit = () => {
        pending = undefined;
        if (s.readyState !== WebSocket.OPEN) return;
        clearTimeout(timeout);
        pair = connect(s, msg, local, toy) || undefined;
      };
      if (!arrivalsPerWave || msg.token || msg.resume) admit();
      else {
        intake(time);
        if (spots > 0) {
          spots--;
          admit();
        } else if (entryLine.size < arrivalsPerWave * 18) {
          pending = admit;
          entryLine.add(admit);
        } else reject(s, '同时进山的人太多了，请稍后再来');
      }
    }
  });
  s.on('close', () => {
    clearTimeout(timeout);
    if (pending) entryLine.delete(pending);
    if (!pair || pair.u.sock !== s || !pair.r.users.has(pair.u.p.id)) {
      return;
    }
    if (pair.r.host === pair.u.p.id) saveRoom(pair.r, true);
    pair.u.p.here = false;
    if (perched(pair.u.p.body)) {
      leavePerch(pair.u.p.body);
      pair.u.p.body.y = ground(pair.u.p.body.x, pair.u.p.body.z);
      pair.u.p.body.air = false;
      settle(pair.r);
    }
    pair.u.sock = undefined;
    pair.u.view = undefined;
    pair.u.motion = undefined;
    pair.u.left = Date.now();
    pair.r.changed = true;
  });
});
setInterval(tick, 40).unref();
setInterval(() => {
  for (const s of hub.clients) {
    if (!alive.has(s)) {
      s.terminate();
    } else {
      alive.delete(s);
      s.ping();
    }
  }
}, 15000).unref();
http.on('error', (err: NodeJS.ErrnoException) => {
  console.error(err.code === 'EADDRINUSE' ? `端口 ${port} 已占用，请先关闭旧服务或另设 PORT。` : err.message);
  process.exitCode = 1;
});
http.listen(port, bind, () => {
  const addr = http.address();
  const boundPort = addr && typeof addr === 'object' ? addr.port : port;
  ips = lan ? listLAN().map((ip) => `http://${ip}:${boundPort}`) : [];
  console.log(`山顶见！  http://127.0.0.1:${boundPort}/`);
  for (const address of ips) {
    console.log(`同一局域网 · ${address}/`);
  }
  console.log('保持窗口开启，按 Ctrl+C 关闭。');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    execFile(
      'rundll32.exe',
      ['url.dll,FileProtocolHandler', `http://127.0.0.1:${boundPort}/`],
      { windowsHide: true },
      (err) => {
        if (err) {
          console.log('请自行在浏览器中打开上方地址。');
        }
      },
    );
  }
});

if (require.main === module) {
  const close = () => {
    for (const r of rooms.values()) saveRoom(r, true);
    process.exit(0);
  };
  process.once('SIGINT', close);
  process.once('SIGTERM', close);
}
// The local verifier owns an ephemeral instance and closes its own listeners.
export { http, hub, traffic };
