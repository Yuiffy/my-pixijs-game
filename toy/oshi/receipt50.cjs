// A short, CPU-only check. Use the original route codes and the real loot,
// extraction, production and save code. Move directly to the interaction points.
const assert = require('node:assert/strict');
const {
  Game, fresh, readSave, decode, point, production, posts, mail, sending,
  settlementNote, recoveredAlloy, celebrating, introduction,
} = require('./sim.cjs');

const market = decode('WX-0000006-E13WU1S0M');
const tutorial = decode('WX-0000006-0000014');
const hint = '回出租屋按 B 看库存，选「战备」换补给。';

function street(save, plan) {
  const g = new Game(save);
  g.revisit(plan);
  assert.equal(g.raidName, plan === market ? '青云菜市' : '风情港内街');
  return g;
}

function extract(g) {
  Object.assign(g.player, point(-112, 48));
  assert.match(g.prompt(), /稀有矿芯/);
  g.key('KeyE');
  assert.equal(g.player.bag, 45);
  g.key('KeyN');
  assert.equal(g.focus.name, '中山中路西段');
  Object.assign(g.player, g.focus);
  assert.match(g.prompt(), /呼叫撤离/);
  g.key('KeyE');
  assert.match(g.prompt(), /守住撤离点/);
  for (let i = 0; i < 375 && g.mode === 'raid'; ++i) g.tick(1 / 60);
  assert(g.won && g.mode === 'result' && !celebrating(g));
  assert.equal(g.save.history[0].ore, 45);
  const before = JSON.stringify(g.save);
  const note = settlementNote(g);
  assert.equal(JSON.stringify(g.save), before);
  console.log(g.raidName, note, '库存', g.save.bank);
  return note;
}

// A new player can enter a non-tutorial code, and a veteran can replay
// a tutorial code. Only the first successful extraction needs the hint.
assert(!market.first && tutorial.first);
const first = street({ ...fresh(), ration: 1 }, market);
assert.equal(first.player.ration, 1);
assert.equal(extract(first), `45 矿石已入库。${hint}`);
assert.equal(first.save.bank, 45);
assert.equal(first.save.owned.length, 0);
const replay = street(readSave(first.save), tutorial);
assert.equal(replay.player.ration, 1);
assert.equal(replay.player.bag, 0);
assert.equal(extract(replay), '45 矿石已入库。');
assert.equal(replay.save.bank, 90);

const old = street(
  readSave({
    runs: 1,
    wins: 1,
    bank: 104,
    alloy: 3,
    owned: ['sui'],
    worker: 'sui',
    jobs: { sui: '采矿' },
    arrivals: [1],
  }),
  market,
);
// Model the walk only. The six-second hold in extract() also runs production.
for (let i = 0; i < 190; i++) production(old.save, 0.1);
assert.equal(extract(old), '45 矿石已入库。');
assert.equal(old.save.produced, 11);
assert.equal(old.save.bank, 160);
assert.deepEqual(old.save.owned, ['sui']);

function sendOre(g) {
  g.save.projects.push(0);
  Object.assign(g.player, posts[0]);
  g.player.bag = 20;
  assert(mail(g));
  sending(g, 3.1);
  assert.equal(g.save.bank, 20);
  assert.equal(g.player.bag, 0);
}
const mailed = street(fresh(), market);
sendOre(mailed);
mailed.player.bag = 8;
mailed.bonus = 2;
mailed.boss = true;
mailed.finish(true, '成功撤离');
assert.equal(settlementNote(mailed), `已提前寄回 20 矿石。8 矿石、5 合金已入库。${hint}`);
assert.deepEqual([mailed.save.bank, mailed.save.alloy, recoveredAlloy(mailed)], [28, 5, 5]);

const failed = street(fresh(), market);
sendOre(failed);
failed.album.stamps.push(12);
failed.player.bag = 25;
failed.boss = true;
failed.finish(false, '错过末班车');
assert.equal(settlementNote(failed), '已提前寄回 20 矿石。零钱袋保住了 10 矿石。遗失 15 矿石。已入库的矿石不受影响。');
for (const [bag, kept] of [[0, 0], [1, 0], [13, 5]]) {
  const down = street(fresh(), market);
  sendOre(down);
  down.album.stamps.push(12);
  down.player.bag = bag;
  down.finish(false, '被击倒');
  const note = settlementNote(down);
  assert(note.includes(bag ? `遗失 ${bag - kept} 矿石。` : '没有损失矿石。'));
  assert.equal(note.includes('零钱袋'), kept > 0);
  assert.equal(down.save.bank, 20 + kept);
}
assert.deepEqual([failed.save.bank, failed.save.wins, recoveredAlloy(failed)], [30, 0, 0]);
const empty = street(failed.save, market);
empty.finish(true, '成功撤离');
assert.equal(settlementNote(empty), `本次撤离未携带矿石或合金。${hint}`);
const onlyPost = street(fresh(), market);
sendOre(onlyPost);
onlyPost.finish(true, '乘船撤离');
assert.equal(settlementNote(onlyPost), `已提前寄回 20 矿石。${hint}`);
const onlyMetal = street(fresh(), market);
onlyMetal.bonus = 1;
onlyMetal.finish(true, '成功撤离');
assert.equal(settlementNote(onlyMetal), `1 合金已入库。${hint}`);
const guest = street(fresh(), market);
guest.captive = 'sui';
guest.finish(true, '成功撤离');
assert(celebrating(guest));
assert.match(introduction(guest, 'sui', ''), /首次入住/);
console.log('Receipt, first win after a loss, early delivery, recovery and resident result OK');
