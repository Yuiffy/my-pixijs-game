// CPU-only: jump to interactables, run the real timers and save migration.
const assert = require('node:assert/strict');
const {
  Game, fresh, readSave, decode, range, point, buy, settlementNote, posts, mail, sending,
} = require('./sim.cjs');

const codes = ['WX-0000006-0000014', 'WX-0000002-0000010', 'WX-0000007-0000015'];
const move = (g, q) => Object.assign(g.player, point(q.x, q.z, q.y));
function open(code, old) {
  const s = old ? readSave({
    version: 2,
runs: 12,
wins: 6,
bank: 104,
level: 2,
alloy: 3,
    owned: ['sui'],
worker: 'sui',
jobs: { sui: '采矿' },
  }) : fresh();
  const g = new Game(s);
  g.revisit(decode(code));
  const p = g.player;
  const core = g.loot.filter(l => l.kind === 3 && l.y === 0)
    .sort((a, b) => range(a, p) - range(b, p))[0];
  move(g, core);
  g.take(p, core);
  assert.equal(p.bag, 45);
  return g;
}
function enter(g) {
  move(g, g.focus);
  g.key('KeyE');
  assert(g.extractAt >= 0);
}
for (const code of codes) for (const old of [false, true]) for (const rush of [false, true]) {
  const g = open(code, old);
  const { bank, alloy, produced, level } = g.save;
  const { max } = g.player;
  const count = g.actors.length;
  assert(g.selectDelivery());
  const destination = g.focus;
  g.key('KeyN');
  assert(!g.rushDoor && g.focus !== destination);
  if (rush) assert(g.selectDelivery());
  const exit = g.focus.name;
  enter(g);
  assert.equal(g.holdSeconds, rush ? 9 : 6);
  assert.equal(g.actors.length, count + Number(rush));
  for (let i = 0; i < 550 && g.mode === 'raid'; ++i) g.tick(1 / 60);
  assert(g.won);
  assert.equal(g.earned, rush ? 70 : 45);
  assert.equal(g.save.history[0].ore, g.earned);
  assert.equal(g.save.bank, bank + g.earned + g.save.produced - produced);
  assert.equal(g.save.alloy, alloy + Number(rush));
  assert.equal(settlementNote(g).includes('已含加急奖励'), rush);
  const home = readSave(JSON.parse(JSON.stringify(g.save)));
  buy(home, 'gear');
  const raised = old || rush;
  assert.equal(home.level, level + Number(raised));
  const next = new Game(readSave(home));
  next.revisit(decode(code));
  assert.equal(next.player.max, max + 9 * Number(raised));
  assert(!next.express && !next.player.bag);
  console.log(code, g.raidName, old ? '成长' : '新档', exit, g.earned, 'Lv.', home.level, 'HP', next.player.max);
}
const retry = open(codes[1], false);
retry.album.stamps.push(10);
retry.selectDelivery();
enter(retry);
assert.equal(retry.holdSeconds, 6);
const guards = retry.actors.length;
retry.player.x += 7;
retry.tick(1 / 60);
assert.equal(retry.extractAt, -1);
assert.equal(retry.player.bag, 45);
assert(retry.selectDelivery());
enter(retry);
assert.equal(retry.actors.length, guards);
retry.finish(false, '被击倒');
assert.deepEqual([retry.save.bank, retry.save.alloy, retry.earned], [0, 0, 0]);
assert(!settlementNote(retry).includes('加急奖励'));
retry.revisit(decode(codes[1]));
assert(!retry.express);
const mailed = open(codes[0], false);
mailed.selectDelivery();
mailed.save.projects.push(0);
move(mailed, posts[0]);
assert(mail(mailed));
sending(mailed, 3.1);
assert(!mailed.rushDoor && !mailed.selectDelivery());
assert.equal(mailed.save.bank, 45);
console.log('Interrupted hold, stamp, no duplicate guard, defeat, reset and early delivery OK');
