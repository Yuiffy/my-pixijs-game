// Ordinary WebSocket clients. Restart the actual built server and verify
// that only a host can open a private saved trip. Test fixtures use a
// dedicated temporary directory, never the live or packaged save folder.
const { once } = require('node:events');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { createHash, randomBytes } = require('node:crypto');
const { root } = require('./build.cjs');
const { Peer, expect, wait } = require('./rooms.cjs');
const { game: g } = require('./test.cjs');
const { start } = require('./traverse.cjs');

const temp = path.resolve(__dirname, '../../tmp/summit');
const folder = fs.mkdtempSync(path.join(temp, 'party-'));
const build = path.join(root, 'online/server.cjs');
const peer = (url, code = '', index = 0, options = {}) => new Peer(url, code, index, null, false, options).ready();
const filename = (key, channel = 'web/') => path.join(
    folder,
    `${createHash('sha256')
      .update(channel + key)
      .digest('hex')}.json`,
  );
function prepare(chapter, q, m = 0, d = false) {
  const { t, p } = start(chapter);
  p.body = g.avatar(q);
  p.body.travel = 1897;
  t.elapsed = 571;
  t.trek.marks = m;
  t.trek.docked = d;
  const key = randomBytes(24).toString('hex');
  fs.writeFileSync(filename(key), JSON.stringify(g.checkpoint(t, p)));
  return key;
}
async function fresh(run) {
  process.env.PORT = '0';
  process.env.HOST = '127.0.0.1';
  process.env.SUMMIT_SAVES = folder;
  delete require.cache[require.resolve(build)];
  const { http, hub } = module.require(build);
  if (!http.listening) await once(http, 'listening');
  const url = `http://127.0.0.1:${http.address().port}/`;
  try {
    await run(url);
  } finally {
    for (const s of hub.clients) s.terminate();
    await new Promise((resolve) => {
      hub.close(resolve);
    });
    await new Promise((resolve) => {
      http.close(resolve);
    });
  }
}
async function main() {
  if (process.argv.includes('brook')) {
    await module.require('./brook-room.cjs')({ fresh, peer, filename });
    return;
  }
  if (process.argv.includes('supper')) {
    await module.require('./supper-room.cjs')({ fresh, peer, filename });
    return;
  }
  let resume;
  await fresh(async (url) => {
    await assert.rejects(peer(url, '', 0, { long: 'open', chart: 1 }), /地图/);
    const old = await peer(url, '', 0, { chart: 1 });
    assert(!old.t.trek);
    old.act('exit');
    const host = await peer(url, '', 0, { long: 'open' });
    await expect('new island saved', () => host.save);
    await assert.rejects(peer(url, host.code, 1, { chart: 1 }), /地图/);
    await assert.rejects(peer(url, '', 1, { resume: prepare(7, g.start), chart: 1 }), /地图/);
    const team = [host, ...(await Promise.all(Array.from({ length: 31 }, (_, j) => peer(url, host.code, j + 1))))];
    await expect('32 on the island', () => team.every(v => v.t.trek?.day === 7 && v.room.crowd.length === 32));
    assert(team.every(v => g.distance(v.pos, g.start) < 12 && g.free(v.pos.x, v.pos.z)));
    for (const v of team) v.move(0, 1, 5);
    await expect('32 walking', () => team.every(v => v.ack > 0 && v.pos.travel > 0), 4000);
    console.log('32 walkers enter together. Old map clients rejected on open create, join and restore, still admitted on short.');
  });
  await fresh(async (url) => {
    const owner = await peer(url, '', 0, { long: true });
    const guest = await peer(url, owner.code, 1);
    await expect('initial host checkpoint', () => owner.save && owner.room.crowd.length === 2);
    const key = owner.save;
    const before = owner.saves;
    owner.act('discard', 0, '', 0);
    owner.act('save');
    await expect('manual save right after an automatic save', () => owner.saves > before);
    assert(g.parseCheckpoint(fs.readFileSync(filename(key), 'utf8')).t.drops.some((v) => v.item === 'flare'));
    guest.close();
    await expect('last guest offline', () => !owner.find(guest.id)?.here);
    owner.act('exit');
    await once(owner.ws, 'close');
    const next = await new Peer(url, owner.code, 1, guest.token).ready();
    await expect('guest elected on return', () => next.save && next.room.host === guest.id);
    assert.notEqual(next.save, key);
    const back = await peer(url, '', 0, { resume: key });
    assert.notEqual(back.code, next.code);
    assert.equal(back.room.host, back.id);
    back.act('exit');
    next.act('exit');
    await wait(100);
    console.log('Rapid manual save confirms new state, offline guest gets a separate save on reconnect.');
  });
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { long: true });
    const b = await peer(url, a.code, 1);
    const c = await peer(url, a.code, 2);
    await expect('save issued', () => a.save && b.room.crowd.length === 3);
    assert(a.save !== a.token && !b.save && !c.save);
    assert.equal(a.t.trek.day, 0);
    assert(!JSON.stringify(b.room).includes(a.save));
    assert(g.distance(b.pos, a.pos) > 1.4 && g.distance(c.pos, a.pos) < 6.2);
    a.act('job', 2, b.id);
    await expect('assignment', () => b.me.job === 2 && a.find(b.id).job === 2 && c.find(b.id).job === 2);
    b.act('job', 1, c.id);
    await b.action('split', 'fail');
    await wait(170);
    assert.equal(c.me.job, -1);
    b.act('job', 3, b.id);
    await expect('claim', () => c.find(b.id).job === 3);
    await b.action('depart', 'fail');
    await a.action('depart', 'fail');
    await b.action('save', 'fail');
    assert(!b.save);
    const q = g.devices[0].find((v) => v.item === 'horn');
    await b.reach(q, 'take');
    await a.walk(g.pathAt(0, 23));
    await a.action('discard', 'put', 0, '', 0);
    await a.action('chat', 'say', 0, 'a message stays in this room');
    const count = a.saves;
    a.act('save');
    await expect('forced save', () => a.saves > count);
    resume = a.save;
    const file = filename(resume);
    const raw = fs.readFileSync(file, 'utf8');
    assert(![a.token, b.token, a.save, a.id, b.id, c.id, 'message stays', '旅人'].some((k) => raw.includes(k)));
    const save = g.parseCheckpoint(raw);
    assert(save && save.t.drops.some((v) => v.item === 'horn') && save.t.drops.some((v) => v.item === 'flare'));
    assert.equal((await fetch(`${url}saves/${path.basename(file)}`)).status, 404);
    await assert.rejects(peer(url, '', 4, { resume }), /另一页/);
    a.act('lead', 0, b.id);
    await expect('new owner', () => b.save && b.room.host === b.id);
    assert.notEqual(b.save, resume);
    assert(!c.save);
    assert.equal(b.hand, 'horn');
    a.act('exit');
    b.act('exit');
    c.act('exit');
    await wait(185);
    console.log('Assignment, guest claim, single-owner save, privacy, channel keys and leadership fork passed.');
  });
  await fresh(async (url) => {
    await assert.rejects(peer(url, '', 0, { resume: 'invalid' }), /存档/);
    const other = randomBytes(24).toString('hex');
    fs.copyFileSync(filename(resume), filename(other, 'toy/'));
    await assert.rejects(peer(url, '', 0, { resume: other }), /存档/);
    const a = await peer(url, '', 0, { resume });
    assert(g.distance(a.pos, g.pathAt(0, 23)) < 2);
    assert(!a.hand && a.t.drops.length === 2);
    const newcomer = await peer(url, a.code, 2);
    assert(g.distance(newcomer.pos, a.pos) < 5);
    assert(!newcomer.save);
    a.act('exit');
    newcomer.act('exit');
    await wait(170);
    const key = prepare(0, g.camps[0], 5, true);
    const lead = await peer(url, '', 0, { resume: key });
    const guest = await peer(url, lead.code, 1);
    await expect('both clients', () => lead.room.crowd.length === 2);
    lead.act('depart');
    await expect('leg change', () => lead.t.trek.day === 1 && guest.t.trek.day === 1);
    assert.equal(lead.hand, 'flare');
    assert(!guest.hand);
    assert.deepEqual(lead.t.trek.previous, [5]);
    assert(g.distance(guest.pos, g.pathAt(1, 0)) < 5);
    const later = await peer(url, lead.code, 3);
    assert.equal(later.t.trek.day, 1);
    assert(g.distance(later.pos, guest.pos) > 1.24);
    await lead.walk(g.pathAt(1, 10));
    await expect('fresh movement anchors', () => g.distance(lead.pos, guest.find(lead.id).body) < 1);
    lead.act('exit');
    guest.act('exit');
    later.act('exit');
    await wait(275);
    const stored = g.parseCheckpoint(fs.readFileSync(filename(key), 'utf8'));
    assert.equal(stored.t.trek.day, 1);
    console.log(
      'Reload after server restart, guest near saved position, actual two-of-three camp handoff and late join passed.',
    );
  });
  await fresh(async (url) => {
    const key = prepare(2, g.ports[2][0]);
    const a = await peer(url, '', 0, { resume: key });
    const team = [a, ...(await Promise.all(Array.from({ length: 31 }, (_, j) => peer(url, a.code, j + 1))))];
    await expect('a packed leaf', () => team.every((v) => v.room.crowd.length === 32));
    const leaf = g.devices[2].find((q) => q.device === 'leaf');
    for (const p of team) p.act('use', leaf.id, 'wild');
    await expect('every seat', () => team.every((v) => v.pos.ride === 5 && v.t.trek.sailAt >= 0), 4000);
    assert.equal(new Set(team.map((v) => v.pos.vehicle)).size, 32);
    for (const p of team) p.move(0, 0, 5);
    await wait(375);
    for (const p of team) p.move(0, 0, 23);
    await wait(270);
    assert(team.every((q) => q.open && q.pos.ride === 5 && q.ack >= 1));
    team[20].move(0, 0, 5, true);
    await expect('one left its seat', () => !team[20].pos.ride && a.find(team[20].id).body.ride === 0);
    assert(!a.reason);
    console.log('32 simultaneous boardings have distinct seats and only the jumping passenger leaves.');
  });
  await fresh(async (url) => {
    const nest = g.clearings[0][0];
    const key = prepare(0, nest);
    const a = await peer(url, '', 0, { resume: key });
    const b = await peer(url, a.code, 1);
    const work = async (v, j) => {
      const egg = g.devices[0].find((o) => o.item === 'egg' && o.slot === j);
      await v.reach(egg, 'take');
      assert.equal(v.hand, 'egg');
      await v.walk(g.mechanics[0][0][j]);
    };
    await Promise.all([work(a, 0), work(b, 1)]);
    await b.use('brew');
    await a.use('prize');
    await expect(
      'one physical whistle',
      () => b.t.trek.marks === 1 && b.t.drops.filter((v) => v.item === 'snout').length === 1,
    );
    const whistle = g.hub(0, 0);
    await Promise.all([a.walk(whistle), b.walk(whistle)]);
    const d = a.t.drops.find((v) => v.item === 'snout');
    a.act('use', d.uid, 'carry');
    b.act('use', d.uid, 'carry');
    await expect('only one winner', () => !!a.hand !== !!b.hand);
    await wait(250);
    assert.equal([a, b].filter((v) => v.hand === 'snout').length, 1);
    assert(!a.t.drops.some((v) => v.item === 'snout'));
    console.log('Two clients split to recover both eggs and raced for the single whistle. Ownership remained unique.');
  });
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
