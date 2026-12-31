/* eslint-disable no-await-in-loop -- Timed input and handshake order are part of this measurement. */
// All listeners are private and ephemeral. The relay only counts ciphertext
// lengths. No external server, players, account data or saved certificates.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash, randomBytes } = require('node:crypto');
const { once } = require('node:events');
const path = require('node:path');
const net = require('node:net');
const https = require('node:https');
const { Peer, wait, expect } = require('./rooms.cjs');
const { game } = require('./test.cjs');
const { testTLS } = require('./test-toy.cjs');
const { root } = require('./build.cjs');

const ip = '127.0.0.1';
async function meter(http) {
  const dir = path.resolve(__dirname, '../../tmp/summit');
  const cert = testTLS(dir);
  const tls = https.createServer(cert);
  tls.on('upgrade', (req, socket, head) => http.emit('upgrade', req, socket, head));
  tls.listen(0, ip);
  await once(tls, 'listening');
  const totals = { up: 0, down: 0, writes: 0, segments: 0 };
  const live = new Set();
  const relay = net.createServer((s) => {
    const other = net.connect(tls.address().port, ip);
    for (const sock of [s, other]) {
      live.add(sock);
      sock.setNoDelay(true);
      sock.on('error', () => sock.destroy());
      sock.on('close', () => {
        live.delete(sock);
        (sock === s ? other : s).destroy();
      });
    }
    s.on('data', (d) => {
      totals.up += d.length;
    });
    other.on('data', (d) => {
      totals.down += d.length;
      totals.writes++;
      totals.segments += Math.ceil(d.length / 1448);
    });
    s.pipe(other).pipe(s);
  });
  relay.listen(0, ip);
  await once(relay, 'listening');
  return {
    address: `https://${ip}:${relay.address().port}/`,
    totals,
    ca: cert.cert,
    close() {
      for (const s of live) s.destroy();
      relay.close();
      tls.close();
    },
  };
}

const ms = () => performance.now();
const precision = (n) => Math.round(n * 1000) / 1000;
function record(link, peers) {
  const snapshot = { ...link.totals, time: ms(), bytes: 0, ticks: 0, frames: 0, resets: 0 };
  for (const p of peers) {
    for (const key of ['bytes', 'ticks', 'frames', 'resets']) snapshot[key] += p[key];
    p.gaps = [];
    p.lastTick = 0;
    p.inFlight = 0;
  }
  return snapshot;
}
function report(kind, link, start, peers, host) {
  const gaps = peers.flatMap((p) => p.gaps).sort((a, b) => a - b);
  const inflight = Math.max(...peers.map((p) => p.inFlight));
  const finish = record(link, peers);
  const diff = (n) => finish[n] - start[n];
  const elapsed = diff('time') / 1000;
  const mbps = (n) => precision((n * 8) / 1000000 / elapsed);
  const result = {
    kind,
    users: peers.length,
    rssMiB: Math.round(process.memoryUsage().rss / 1048576),
    seconds: precision(elapsed),
    applicationBytes: diff('bytes'),
    tlsBytes: diff('down'),
    payloadMbps: mbps(diff('bytes')),
    tlsDownMbps: mbps(diff('down')),
    // 20 IPv4 + 32 TCP bytes with timestamps per assumed 1448-byte segment.
    // Does not claim to count ACK-only packets, retransmissions, or HTTP assets.
    ipv4EstimateMbps: mbps(diff('down') + 52 * diff('segments')),
    tlsUpMbps: mbps(diff('up')),
    pushPerUser: precision(diff('frames') / peers.length / elapsed),
    framesPerUser: precision(diff('ticks') / peers.length / elapsed),
    p95GapMs: gaps[Math.floor(0.95 * gaps.length)] ?? 0,
    maxUnacked: inflight,
    corrections: diff('resets'),
    intervalMs: host.traffic.interval,
  };
  console.log(JSON.stringify(result));
  return result;
}
function onWater() {
  const t = game.expedition(17999, 'open');
  const p = game.hiker('leader', 0, 0);
  t.elapsed = 180;
  for (const i of [game.highSpring, game.lowSpring]) {
    t.trek.marks = game.addBit(t.trek.marks, i);
    t.trek.tasks[i].bits = 15;
    t.trek.tasks[i].win = 110;
  }
  for (let i = 0; i < 12; i++) {
    p.body = game.avatar(game.riverAt(214 + 12 * i, (i % 3) - 1));
    p.hand = game.held('tea', ++t.cups, t.elapsed);
    game.discard(t, p, 0, 0);
  }
  assert(t.drops.length === 12 && t.drops.every((q) => q.raft));
  p.body = game.avatar(game.riverAt(203));
  const key = randomBytes(24).toString('hex');
  const dir = process.env.SUMMIT_SAVES;
  fs.mkdirSync(dir, { recursive: true });
  const file = createHash('sha256').update(`web/${key}`).digest('hex');
  fs.writeFileSync(path.join(dir, `${file}.json`), JSON.stringify(game.checkpoint(t, p)));
  return key;
}
async function bench(link, host, rooms, size, kind) {
  const peers = [];
  const parties = [];
  const legacy = kind === 'json';
  const long = kind === 'open' || kind === 'brook' ? 'open' : kind === 'trek';
  const before = record(link, peers);
  for (let r = 0; r < rooms; r++) {
    const peer = (code, i, resume) => new Peer(link.address, code, i, null, false, { ca: link.ca, legacy, long, resume }).ready();
    const lead = await peer('', 0, kind === 'brook' ? onWater() : undefined);
    const team = [lead, ...(await Promise.all(Array.from({ length: size - 1 }, (_, i) => peer(lead.code, i + 1))))];
    parties.push(team);
    peers.push(...team);
    await expect('every seat visible', () => team.every((p) => p.room.crowd.length === size && p.room.host === lead.id),);
  }
  if (long === 'open') assert(peers.every((p) => p.t.trek?.day === 7));
  await wait(355);
  const joined = report(`join-${rooms}x${size}`, link, before, peers, host);
  if (!legacy) assert(joined.applicationBytes / peers.length < 8000, 'Unexpectedly large welcome');
  const keepAlive = () => peers.forEach((p) => p.send({ op: 'ping', at: ms() }));
  const timer = setInterval(keepAlive, 4500);
  const allCaughtUp = () => peers.every((p) => p.ack === p.seq && p.open);
  async function move(group, steps, drive, mood = false) {
    const start = record(link, peers);
    const dt = (7 * 1000) / 60;
    for (let i = 0; i < steps; i++) {
      const [dx, dz, up, glide] = drive(i);
      peers.forEach((p, j) => {
        const k = j % size;
        p.move(dx(k), dz(k), 7, up, glide);
        if (mood && i === k * 2) p.act('mood', k % 8);
      });
      await wait(Math.max(0, start.time + (i + 1) * dt - ms()));
    }
    await expect('all inputs acknowledged', allCaughtUp, 4000);
    const reading = report(group, link, start, peers, host);
    for (const team of parties) {
      for (const p of team) {
        assert.equal(p.room.crowd.length, size);
        assert.equal(p.room.host, team[0].id);
        assert.equal(p.reason, '');
        assert(p.pos.travel > 1);
        assert(Math.abs(p.pos.z - team[0].find(p.id).body.z) < 6);
      }
    }
    assert(reading.maxUnacked < 9 && reading.p95GapMs < 575);
    return reading;
  }
  try {
    const together = (i) => [(k) => Math.sin(k * 3.41 + i * 0.31) * 0.79, () => 0.78, i === 8 || i === 51, i % 42 < 21];
    if (kind === 'brook') {
      const ride = (i, enter = false) => [
        (k) => 0.31 * Math.sin(i * 0.16 + k),
        (k) => 0.24 * Math.cos(i * 0.13 + k),
        enter,
        false,
      ];
      const surfing = (distance) => peers.every((p) => p.pos.fly && p.pos.travel > distance && p.t.drops.length === 12);
      await move(`splash-${rooms}x${size}`, 62, (i) => ride(i, !i));
      assert(surfing(93));
      await move(`surf-${rooms}x${size}`, 100, ride);
      assert(surfing(248));
      assert(peers.every((p) => p.t.drops.every((d) => game.distance(game.dropSpot(p.t, d), d) > 120)));
    } else if (kind === 'mix' || legacy) {
      assert(joined.tlsBytes > joined.applicationBytes);
      const idle = record(link, peers);
      await wait(9200);
      const reading = report('idle', link, idle, peers, host);
      assert(reading.applicationBytes < peers.length * 220);
      const team = parties[0];
      const trade = record(link, peers);
      const { id } = team[1];
      for (let i = 0; i < 12; i++) {
        const from = team[i % 2];
        const to = team[1 - (i % 2)];
        from.act('pass', 0, to.id);
        await expect('single owner', () => team.every((p) => p.find(to.id)?.hand?.item === 'flare' && !p.find(from.id).hand),);
        await wait(205);
      }
      assert(!team[0].find(id).hand);
      report('12-passes', link, trade, peers, host);
      const heavy = await move('crowd', 77, together, true);
      if (!legacy) assert(heavy.payloadMbps < 0.33 && heavy.tlsDownMbps < 0.43);
      const fan = (i) => [
        (k) => Math.sin(((k % 8) - 3.5) * 0.342),
        (k) => Math.cos(((k % 8) - 3.5) * 0.342),
        i === 17,
        true,
      ];
      await move('fan-out', 60, fan);
      const along = () => [(k) => ((k % 4) - 1.5) * 0.05, () => 1, false, false];
      await move('spread', 70, along);
    } else {
      await move(`warmup-${rooms}x${size}`, 62, together, false);
      await move(`steady-${rooms}x${size}`, 100, together, false);
    }
  } finally {
    clearInterval(timer);
    for (const p of peers) p.close();
  }
}

async function main() {
  const rooms = Number(process.argv[2] || 1);
  const size = Number(process.argv[3] || 32);
  const mode = process.argv[4] || 'mix';
  assert(rooms >= 1 && rooms <= 32 && size > 1 && size <= 32);
  process.env.HOST = ip;
  process.env.PORT = '0';
  process.env.SUMMIT_SAVES = path.resolve(__dirname, '../../tmp/summit/checkpoints');
  process.env.SUMMIT_EGRESS_KBPS ??= '2000';
  const host = module.require(path.join(root, 'online/server.cjs'));
  if (!host.http.listening) await once(host.http, 'listening');
  const link = await meter(host.http);
  try {
    await bench(link, host, rooms, size, mode);
  } finally {
    link.close();
    for (const s of host.hub.clients) s.terminate();
    host.hub.close();
    host.http.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
