/* eslint-disable no-await-in-loop -- ordered actions in an interactive protocol */
// Server integration checks. All users are real socket clients on an ephemeral
// loopback listener, using the ordinary movement protocol and room commands.
const { once } = require('node:events');
const path = require('node:path');
const { setTimeout: wait } = require('node:timers/promises');
const assert = require('node:assert/strict');
const WebSocket = require('ws');
const { root } = require('./build.cjs');
const { game } = require('./test.cjs');

const { pt, distance, bearing, Guide, closest } = game;
const active = new Set();
async function expect(what, test, ms = 2250) {
  const limit = Date.now() + ms;
  while (Date.now() < limit) {
    if (test()) {
      return;
    }
    await wait(22);
  }
  throw Error(`Timed out waiting for ${what}`);
}
class Peer {
  id = '';
  reason = '';
  seq = 0;
  ack = 0;
  notices = [];
  bytes = 0;
  sent = 0;
  frames = 0;
  gaps = [];
  lastTick = 0;
  synced = 0;
  inFlight = 0;
  ticks = 0;
  resets = 0;
  constructor(url, code, index = 0, token = null, fresh = false, options = {}) {
    const { origin } = new URL(url);
    const reader = new game.SignalReader();
    const socket = new WebSocket(new URL('ridge', url).href.replace(/^http/, 'ws'), { origin, ca: options.ca });
    this.legacy = options.legacy;
    active.add(socket);
    this.ws = socket;
    const identity = fresh
      ? { name: game.names[0], color: 0, wing: 0, down: 0, hat: 0, freeColor: true }
      : { name: `旅人${index}`, color: index % 8, wing: (index * 3) % 8, down: (index * 5) % 8, hat: index % 6 };
    socket.on('open', () => this.send({
        op: 'join',
        v: game.version,
        chart: options.chart ?? game.chartVersion,
        code,
        packed: this.legacy ? undefined : game.packed,
        ...identity,
        long: options.long,
        resume: options.resume,
        token,
      }),);
    socket.on('error', (e) => {
      this.reason = e.message;
    });
    socket.on('close', () => active.delete(socket));
    socket.on('message', (data, binary) => {
      this.bytes += data.length;
      this.frames++;
      const msg = reader.read(binary ? data : data.toString(), this.room?.crowd ?? [], this.id);
      if (['roster', 'tick', 'welcome'].includes(msg.op) || msg.t) this.synced = performance.now();
      switch (msg.op) {
        case 'saved':
          this.save = msg.key;
          this.saves = (this.saves || 0) + 1;
          break;
        case 'welcome':
          this.id = msg.self;
          this.token = msg.token;
          this.code = msg.code;
          this.room = msg.state;
          break;
        case 'lost':
          this.reason = msg.reason;
          break;
        case 'roster':
          this.room = msg;
          if (msg.notice) this.notices.push(msg.notice);
          break;
        case 'tick':
          this.ticks++;
          if (this.lastTick) this.gaps.push(Date.now() - this.lastTick);
          this.lastTick = Date.now();
          this.room.t.elapsed = msg.time;
          for (const a of msg.moved) {
            const p = this.find(a[0]);
            if (p) {
              game.readPose(p.body, a);
            }
            if (a[0] === this.id) {
              [, this.ack] = a;
            }
          }
          break;
        case 'reset':
          this.resets++;
          this.me.body = msg.body;
          this.ack = msg.seq;
          break;
        case 'note':
          if (msg.t) {
            this.room.t = msg.t;
          }
          this.notices.push(msg.notice);
          break;
        default:
          break;
      }
    });
  }
  send(obj) {
    const data = !this.legacy && obj.op === 'move' ? game.moveBytes(obj.seq, obj.batch) : JSON.stringify(obj);
    this.sent += typeof data === 'string' ? Buffer.byteLength(data) : data.byteLength;
    this.ws.send(data);
  }
  find(id) {
    return this.room.crowd.find((p) => p.id === id);
  }
  get me() {
    return this.find(this.id);
  }
  get t() {
    // Like the real client, keep animating the delivery on the local
    // clock while a still room sends no movement ticks.
    return { ...this.room.t, elapsed: this.room.t.elapsed + (performance.now() - this.synced) / 1000 };
  }
  get hand() {
    return this.me.hand?.item;
  }
  get pos() {
    return this.me.body;
  }
  get open() {
    return this.ws.readyState === WebSocket.OPEN;
  }
  async ready() {
    await expect('admission', () => this.id || this.reason, 9500);
    if (this.reason) {
      throw Error(this.reason);
    }
    return this;
  }
  clear() {
    this.notices = [];
  }
  heard(msg) {
    return this.notices.some((n) => n.text.includes(msg));
  }
  async next(kind, ms = 2000) {
    await expect(kind, () => this.notices.some((n) => n.kind === kind), ms).catch((e) => {
      console.error('Last replies', this.notices.slice(-3));
      throw e;
    });
    return this.notices.find((n) => n.kind === kind);
  }
  act(action, i = 0, text = '', power = 0) {
    this.clear();
    this.send({ op: 'act', action, i, text, power });
  }
  async action(name, reply, i = 0, text = '', power = 0) {
    this.act(name, i, text, power);
    const result = await this.next(reply);
    await wait(112);
    return result;
  }
  async use(reply) {
    if (reply === 'take' && !closest(this.t, this.me)) {
      await wait(110);
    }
    const o = closest(this.t, this.me);
    assert(o, JSON.stringify({ id: this.id, pos: this.pos, hand: this.hand }));
    return this.action('use', reply, o.index, o.kind);
  }
  move(x, z, frames = 5, jump = false, hold = false) {
    this.seq++;
    this.inFlight = Math.max(this.inFlight, this.seq - this.ack);
    this.send({ op: 'move', seq: this.seq, batch: [[x, z, jump, hold, frames]] });
  }
  async walk(target, stop = 0.63) {
    const nav = new Guide();
    const point = pt(this.pos.x, this.pos.z);
    if (target.device) {
      const stand = game.footing(target, bearing(target, point));
      assert(stand && distance(stand, target) <= 2.6);
      target = stand;
    }
    let limit = distance(point, target) * 0.34 + 15;
    const clock = Date.now();
    while (limit > 0) {
      const b = this.pos;
      const d = distance(b, target);
      if (d < stop && !b.air) {
        break;
      }
      const goal = nav.point(b, target, 0.09);
      assert(goal, `route to ${JSON.stringify(target)}`);
      const ang = bearing(b, goal);
      const k = Math.min(1, d / 1.76);
      this.move(Math.sin(ang) * k, Math.cos(ang) * k);
      await wait(83);
      limit -= 0.083;
      if (!this.open) {
        throw Error(this.reason || 'disconnected');
      }
    }
    this.move(0, 0, 12);
    await wait(268);
    assert(
      distance(this.pos, target) < 1.65,
      JSON.stringify({ target, b: this.pos, start: point, elapsed: Date.now() - clock }),
    );
    return this;
  }
  async reach(target, reply) {
    await this.walk(target);
    return this.use(reply);
  }
  close() {
    this.ws.close();
  }
}
async function createParty(url, code, count, fresh = false) {
  return Promise.all(Array.from({ length: count }, (_, i) => new Peer(url, code, i + 1, null, fresh).ready()));
}
async function crowd(url) {
  const host = await new Peer(url, '').ready();
  assert.equal(host.hand, 'flare');
  const team = await createParty(url, host.code, 31);
  const all = [host, ...team];
  await expect('32 in room', () => all.every((p) => p.room.crowd.length === 32));
  assert.equal(new Set(all.map((p) => p.id)).size, 32);
  for (const a of all) {
    for (const b of all) {
      if (a !== b) {
        assert(distance(a.pos, b.pos) > 1.14);
      }
    }
  }
  const over = new Peer(url, host.code, 33);
  await expect('full', () => over.reason);
  assert.match(over.reason, /满/);
  const [a, b] = team;
  await host.action('discard', 'put');
  assert.equal(host.t.drops.length, 1);
  await wait(383);
  const { uid } = host.t.drops[0];
  for (const p of [a, b]) {
    p.act('use', uid, 'carry');
  }
  await expect('only one owner', () => host.room.crowd.filter((q) => q.hand).length === 1 && host.t.drops.length === 0);
  assert([a.id, b.id].includes(host.room.crowd.find((q) => q.hand).id));
  const holder = a.hand ? a : b;
  const other = a.hand ? b : a;
  assert(other.notices.some((n) => n.kind === 'fail'));
  await holder.action('flare', 'fail');
  assert.equal(host.t.flare, null);
  await holder.action('lock', 'fail');
  assert(!host.t.locked);
  await host.action('chat', 'say', 0, '准备开跑！');
  assert(all.every((p) => p.heard('准备开跑')));
  const before = all.map((p) => p.bytes);
  const start = Date.now();
  for (let i = 0; i < 72; i++) {
    all.forEach((p, k) => {
      p.move(Math.sin(k * 3.41 + i * 0.31) * 0.79, 0.78, 5, i === 8 || i === 54, i % 42 < 21);
      if (i === k * 2) {
        p.act('mood', k % 8);
      }
    });
    await wait(84);
  }
  await expect('32 acknowledged', () => all.every((p) => p.ack === p.seq));
  const seconds = (Date.now() - start) / 1000;
  const kb = all.reduce((sum, p, k) => sum + p.bytes - before[k], 0) / all.length / 1000 / seconds;
  assert(all.every((p) => p.open && p.pos.travel > 12 && p.ticks > 47));
  const otherView = all[19].find(host.id);
  assert(distance(otherView.body, host.pos) < 0.18);
  const mismatches = all.reduce((n, p) => n + p.resets, 0);
  console.log('32 joined, #33 denied, contested drop and simultaneous play passed.', {
    seconds,
    averageKiB: Math.round((kb / 1.024) * 10) / 10,
    serverMbit: Math.round((kb * 32 * 8) / 100) / 10,
    minTicks: Math.min(...all.map((p) => p.ticks)),
    moves: all[0].seq * 32,
    resets: mismatches,
  });
  host.act('lock');
  await expect('locked', () => team.every((p) => p.t.locked));
  host.act('boot', 0, holder.id);
  await expect('release on removal', () => host.t.drops.some((g) => g.item === 'flare') && holder.reason);
  const locked = new Peer(url, host.code, 35);
  await expect('lock message', () => locked.reason);
  assert.match(locked.reason, /锁/);
  host.act('exit');
  await expect('leadership after exit', () => other.room.host !== host.id);
  for (const p of team) {
    if (p.open) {
      p.close();
    }
  }
}
async function absentHost(url) {
  const host = await new Peer(url, '').ready();
  const friend = await new Peer(url, host.code, 1).ready();
  assert.equal(host.hand, 'flare');
  const leftAt = Date.now();
  host.close();
  await expect('interrupted', () => !friend.find(host.id).here);
  assert.equal(friend.room.host, host.id);
  await expect('promoted after grace period', () => friend.room.host === friend.id, 28500);
  const transfer = Date.now() - leftAt;
  assert(transfer >= 24900 && !friend.t.drops.length);
  assert.equal(friend.find(host.id).hand.item, 'flare');
  console.log('New leader during reservation', transfer);
  await expect('disconnected player removed', () => !friend.find(host.id), 39500);
  const expired = Date.now() - leftAt;
  assert(expired >= 59800);
  assert.equal(friend.t.drops.length, 1);
  const [tool] = friend.t.drops;
  assert.equal(tool.item, 'flare');
  const stale = new Peer(url, host.code, 0, host.token);
  await expect('expired seat', () => stale.reason);
  assert.match(stale.reason, /过期/);
  await wait(360);
  await friend.action('use', 'take', tool.uid, 'carry');
  assert.equal(friend.hand, 'flare');
  assert.equal(friend.t.drops.length, 0);
  await friend.action('flare', 'flare');
  console.log('Exactly one tool recovered and used by the new leader', expired);
  friend.close();
}

async function run() {
  process.env.PORT = '0';
  process.env.SUMMIT_SAVES = path.resolve(__dirname, '../../tmp/summit/checkpoints');
  process.env.HOST = '127.0.0.1';
  const { http, hub } = module.require(path.join(root, 'online/server.cjs'));
  try {
    if (!http.listening) {
      await once(http, 'listening');
    }
    const url = `http://127.0.0.1:${http.address().port}/`;
    assert.equal((await fetch(url)).status, 200);
    if (!process.argv[2] || process.argv.includes('crowd')) {
      await crowd(url);
    }
    if (process.argv.includes('expiry')) {
      await absentHost(url);
    }
    if (process.argv.includes('pair')) {
      await relay(url);
    }
  } finally {
    for (const s of active) {
      s.terminate();
    }
    for (const s of hub.clients) {
      s.terminate();
    }
    hub.close();
    http.close();
  }
}
if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
module.exports = { Peer, createParty, expect, wait };

async function relay(url) {
  const { gear, callers, brewer, stalls, prizes, parcels, baskets, summit } = game;
  const a = await new Peer(url, '').ready();
  const b = await new Peer(url, a.code, 2).ready();
  const both = [a, b];
  const start = Date.now();
  const report = (step) => console.log(
      Math.round((Date.now() - start) / 1000),
      'seconds:',
      step,
      both.map((p) => [Math.round(p.pos.x), Math.round(p.pos.z), p.hand || '-']),
    );
  try {
    await a.action('discard', 'put');
    await Promise.all(both.map((p, i) => p.reach(gear[4 + i], 'take')));
    assert.equal(a.hand, 'radio');
    assert.equal(b.hand, 'radio');
    await Promise.all([a.walk(pt(-31, 137)), b.walk(pt(-27.5, 213.8))]);
    report('On separate river banks');
    assert(distance(a.pos, b.pos) > 65);
    await a.action('chat', 'say', 0, '你看得到吗');
    assert(b.heard('你看得到吗'));
    await b.action('discard', 'put');
    await wait(648);
    await a.action('chat', 'say', 0, '普通话听得到吗');
    assert(!b.heard('普通话听得到吗'));
    const ticket = game.preferences(b.t.seed);
    await a.action('discard', 'put');
    for (const seat of [1, 2, 0]) {
      const i = ticket[seat];
      await Promise.all([b.walk(callers[seat]), a.walk(brewer[i])]);
      await b.use('hoist');
      assert.equal(a.t.flag, i);
      await a.use('take');
      await Promise.all([b.walk(game.cableReceive[seat]), a.walk(game.cableSend[seat])]);
      await a.use('hoist');
      await expect('drink delivery', () => closest(b.t, b.me)?.kind === 'unload', 5300);
      await b.use('take');
      const n = await b.reach(callers[seat], seat === 0 ? 'prize' : 'brew');
      report(n.text);
    }
    assert.equal(a.t.drafted, 32);
    await b.walk(prizes[5]);
    await wait(3220);
    await expect('parcel landed', () => closest(b.t, b.me)?.kind === 'carry', 3550);
    await b.use('take');
    assert.equal(b.hand, 'snout');
    a.clear();
    await b.action('oink', 'oink', 2000);
    await wait(280);
    assert.equal(b.notices.find((n) => n.kind === 'oink').i, 5);
    assert(!a.heard('哼哼'));
    await b.action('warp', 'fail', 0);
    assert.equal(b.hand, 'snout');
    await a.action('warp', 'hint', 2);
    await Promise.all([a.walk(stalls[4]), b.walk(stalls[5])]);
    report('Split vote at the pot');
    await expect('soup', () => a.t.drafted === 36 && b.t.drafted === 36, 3650);
    assert.deepEqual(a.t.crowd, [1, 1]);
    await wait(775);
    await a.reach(prizes[2], 'take');
    assert.equal(a.hand, 'snout');
    await Promise.all(both.map((p) => p.walk(baskets[2])));
    b.clear();
    await a.action('oink', 'oink');
    assert.equal((await b.next('oink')).i, 2);
    assert.equal(a.hand, 'snout');
    await a.use('send');
    await b.use('send');
    assert.equal(b.t.shipped, 36);
    assert.equal(a.t.sent, 0);
    report('Freight dispatched');
    const [west, mid, east] = game.bells;
    await Promise.all([a.walk(west), b.walk(east)]);
    await a.use('chime');
    assert.equal(b.t.chimeSeconds, game.chimeClock);
    await b.use('chime');
    await a.reach(mid, 'festival');
    await expect('both hear the same festival', () => a.t.festival === b.t.festival && b.t.festival > 0);
    assert.equal(b.t.drops.filter(d => d.item === 'snout' && d.n === 4).length, 1);
    report('Ten-second duet and single bell prize');
    await Promise.all([a.walk(parcels[2]), b.walk(parcels[5])]);
    await a.use('take');
    await b.use('take');
    assert(a.hand === 'snout' && b.hand === 'snout');
    assert.notEqual(a.me.hand.n, b.me.hand.n);
    report('Each reclaimed one parcel');
    await Promise.all(both.map((p) => p.walk(summit)));
    await a.use('send');
    await b.use('send');
    assert.equal(b.t.sent, 36);
    await b.use('fail');
    assert(!a.t.lit);
    await a.use('light');
    assert(b.t.lit && b.t.finish > 0);
    report('The light is on');
    await a.use('whale');
    await b.use('whale');
    assert.equal(a.pos.ride, 3);
    assert.equal(b.pos.ride, 3);
    assert.notEqual(a.pos.vehicle, b.pos.vehicle);
    for (let j = 0; j < 37; j++) {
      a.move(0, 0);
      b.move(0, 0);
      await wait(86);
    }
    assert(distance(a.pos, b.pos) > 1 && distance(a.pos, b.pos) < 2.5);
    assert.equal(a.find(b.id).body.vehicle, b.pos.vehicle);
    report('On the same whale with separate seats');
    await a.action('again', 'new');
    assert(a.hand === 'flare' && !b.hand && !a.t.lit && !b.t.shipped && !b.t.drops.length);
    assert(distance(a.pos, b.pos) > 1.18);
    report('Round reset');
  } catch (e) {
    console.error(
      'Last state',
      both.map((p) => ({ body: p.pos, hand: p.me.hand, near: game.closest(p.t, p.me), notice: p.notices.slice(-3) })),
    );
    throw e;
  } finally {
    a.close();
    b.close();
  }
}
