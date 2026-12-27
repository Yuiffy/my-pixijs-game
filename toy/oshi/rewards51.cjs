// Real key paths, timers and settlement. No render loop and no browser save.
const assert = require('node:assert/strict');
const { Game, fresh, readSave, point, actor, find, decode, dreamStart, ferry, vault, circuits } = require('./sim.cjs');

function street() {
  const g = new Game(fresh());
  g.revisit(decode('WX-0002IU0-000001K'));
  g.actors = [g.player];
  return g;
}
function wait(g, frames) {
  for (let i = 0; i < frames && g.mode === 'raid'; i++) g.tick(1 / 60);
}
function offer(g, kind = 2, gun = 6) {
  const p = g.player;
  const item = { ...point(p.x, p.z, p.y), kind, gun, value: 17, taken: false, find: kind === 2 ? find('gold') : undefined };
  g.loot = [item];
  return item;
}
function progress(g) {
  const value = g.prompt(true).match(/data-hold="(\d+)"/);
  assert(value, g.prompt(true));
  return Number(value[1]);
}

for (const won of [false, true]) {
  const g = street();
  const p = g.player;
  g.album.stamps.push(13);
  Object.assign(p, point(-31, -55));
  assert.match(g.prompt(true), /双效.*响雷·冰镇 双美工刀 · 带回解锁 · 矿石 \+10/);
  const before = p.bag;
  g.key('KeyE');
  assert.match(g.prompt(true), /换回 折刃.*双美工刀将留在箱内/);
  const { score } = g.album;
  for (let i = 0; i < 4; i++) {
    assert.doesNotMatch(g.prompt(true), /矿石 \+10/);
    g.key('KeyE');
  }
  assert.equal(g.album.score, score);
  assert.equal(p.bag, before + 10);
  Object.assign(p, point(9, -51.05));
  assert.match(g.prompt(true), /未收藏的双美工刀 · 先按 2 可保留/);
  g.key('Digit2');
  assert.match(g.prompt(true), /替换 \[2\] 消防斧/);
  g.key('KeyE');
  assert.equal(p.bag, before + 20);
  assert.deepEqual([p.weapon, g.spare], [8, 6]);
  const item = offer(g, 2, 7);
  assert.match(g.prompt(), /两格都有新武器/);
  item.gun = 6;
  assert.doesNotMatch(g.prompt(), /带回解锁|两格都有新武器/);
  assert.match(g.prompt(), /先按 1 可保留/);
  item.gun = 8;
  assert.doesNotMatch(g.prompt(), /未收藏|带回解锁/);
  g.finish(won, won ? '成功撤离' : '战败');
  assert.deepEqual(readSave(g.save).unlock.sort(), won ? [0, 1, 6, 8] : [0, 1]);
}
for (const trial of [false, true]) {
  const g = new Game(readSave(trial ? {} : { owned: ['sui'] }));
  dreamStart(g);
  offer(g);
  assert.equal(g.prompt(true).includes('通关后解锁'), !trial);
  assert.doesNotMatch(g.prompt(), /带回解锁/);
  g.key('KeyE');
  offer(g, 2, 7);
  assert.equal(g.prompt(true).includes('未收藏'), !trial);
  g.finish(true, '通关');
  assert.equal(g.save.unlock.includes(6), !trial);
}
for (const kind of [0, 1, 3]) {
  const g = street();
  g.album.stamps.push(13);
  const p = g.player;
  const item = offer(g, kind);
  const ore = kind === 3 ? 45 : kind === 0 ? item.value : 0;
  const { med, bag } = p;
  assert(g.prompt().includes(`+${ore || 1} · 夜市批发 +10 矿石`), g.prompt());
  g.key('KeyE');
  g.key('KeyE');
  assert.equal(p.bag - bag, ore + 10);
  assert.equal(p.med - med, Number(kind === 1));
}
console.log('Weapon warnings, repeated swaps, food, ore, dream trial and permanent collection verified.');

for (const byBoat of [false, true]) for (const fast of [false, true]) {
  const g = street();
  const p = g.player;
  const site = byBoat ? ferry : g.doors[0];
  if (fast) g.album.stamps.push(10);
  if (byBoat) Object.assign(g.boat, { called: true, arrival: 0, paid: fast ? 28 : 0 });
  Object.assign(p, site);
  const item = offer(g, 3);
  const seconds = fast ? 3 : 6;
  const active = () => (byBoat ? g.boat.boarding : g.extractAt >= 0);
  g.key('KeyE');
  assert(active());
  assert.equal(progress(g), 0);
  if (!fast) g.album.stamps.push(10);
  g.key('KeyE');
  assert.equal(item.taken, false, 'do not pick up invisible loot');
  assert.equal(g.holdSeconds, seconds);
  wait(g, 30 * seconds);
  assert.equal(progress(g), 50);
  p.x = site.x + (byBoat ? 4.52 : 3.69);
  wait(g, 1);
  assert(active());
  assert.match(g.prompt(true), /往圈内走/);
  if (!byBoat) assert(!g.doorHere);
  p.x = site.x + (byBoat ? 4.7 : 4);
  wait(g, 1);
  assert(!active());
  assert.equal(byBoat ? g.boat.hold : g.extract, 0);
  assert.doesNotMatch(g.prompt(true), /data-hold/);

  if (!fast) g.album.stamps.pop();
  Object.assign(p, site);
  g.key('KeyE');
  assert.equal(progress(g), 0);
  wait(g, 60 * seconds - 1);
  assert.match(g.prompt(true), /0\.1 s/);
  assert(active());
  const a = actor('sui', point(p.x + 1, p.z, p.y), 1);
  Object.assign(a, { act: 'down', hp: 0, down: 24 });
  g.actors.push(a);
  assert.equal(g.nearby().down, a);
  g.key('KeyE');
  assert.deepEqual(g.passengers, ['sui']);
  assert.equal(g.focus, null, 'no route leading out of an active hold');
  const { bank, alloy } = g.save;
  const { bag } = p;
  wait(g, 5);
  assert.equal(g.mode, 'result');
  assert(g.won && g.save.owned.includes('sui'));
  assert.equal(g.save.bank, bank + bag + (byBoat ? (fast ? 18 : 35) : 0));
  assert.equal(g.save.alloy, alloy + (byBoat ? 4 : 0));
  assert.equal(g.save.sailings, Number(byBoat));
  assert.doesNotMatch(g.prompt(true), /data-hold/);
}
{
  const g = street();
  const p = g.player;
  Object.assign(p, g.doors[0]);
  g.key('KeyE');
  const a = actor('sui', point(p.x + 1, p.z, p.y), 1);
  Object.assign(a, { act: 'hurt', stun: 1.5 });
  g.actors.push(a);
  assert.match(g.prompt(true), /<kbd>E<\/kbd> 破势追击.*守住撤离点/);
  g.key('KeyE');
  assert.equal(p.act, 'riposte');
  assert(g.extractAt >= 0);
}
for (const [i, source] of circuits.entries()) {
  const g = street();
  const p = g.player;
  g.power = i;
  Object.assign(p, vault);
  assert(g.prompt().includes(`导航到${source.name}`));
  g.key('KeyE');
  assert.equal(g.focus, source);
  Object.assign(p, source);
  g.key('KeyE');
  assert.equal(g.focus, vault);
  Object.assign(p, vault);
  g.key('KeyE');
  g.actors = [p];
  assert.equal(progress(g), 0);
  p.x += 5.25;
  assert.match(g.prompt(true), /守住天台 8.0 s.*往圈内走/);
  p.x += 1;
  wait(g, 1);
  assert.equal(g.unlock, 0);
  assert.equal(g.open, false);
  Object.assign(p, vault);
  const { bag } = p;
  g.key('KeyE');
  g.actors = [p];
  wait(g, 240);
  assert.equal(progress(g), 50);
  wait(g, 243);
  assert.equal(g.open, true);
  assert.equal(p.bag - bag, 150);
  assert.equal(g.bonus, 5);
  assert.doesNotMatch(g.prompt(true), /data-hold/);
}
console.log('Land and ferry holds (3/6s), edge, cancel, clutch capture, counter and all vault circuits verified.');
