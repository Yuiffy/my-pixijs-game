const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  readSave,
  decode,
  encode,
  depart,
  bulletin,
  roster,
  draw,
  random,
  range,
} = require('./sim.cjs');
const old = decode('WX-0000014-000005H');
assert(old);
assert.equal(old.seed, 40);
assert.equal(old.mark, 'sui');
assert.equal(encode(old), 'WX-0000014-000005H');
const pilot = new Game(fresh());
pilot.revisit(old);
assert.deepEqual(
  pilot.actors.slice(0, 7).map((a) => [a.role, a.x, a.z]),
  [
    ['cookie', 0, 68],
    ['imp', 0, -56],
    ['sui', 0, 48],
    ['shiori', -31, -56],
    ['nana', 33, -54],
    ['otter', 65, -26],
    ['nagisa', 0, -43],
  ],
);
assert.deepEqual(pilot.parcel.reserve, ['mofu', 'mizuki']);
// Seven-digit expanded tickets must keep the old 27-agent pool, including reserves.
const oldWide = { seed: 234, first:false, remote:true, expanded:true, legacy27:true, mark:roster[26], owned:roster.slice(0,27) };
const classic = new Game(fresh());
classic.revisit(decode(encode(oldWide)));
assert.equal(classic.ticket,encode(oldWide));
const team = ['sui', ...roster.slice(27)];
assert.equal(team.length,5);
for(const id of team.slice(1)){
  assert(!classic.actors.some(a=>a.role===id));
  assert(!classic.parcel.reserve.includes(id));
}
let saved = readSave({owned:['sui'],runs:2,orders:[3],arrivals:[4]});
for(const [i,id] of team.slice(1).entries()){
  const raid = new Game(saved);
  raid.start(77+i,id);
  assert.deepEqual(raid.actors.slice(2,7).map(a=>a.role).sort(),[...team].sort());
  assert(!saved.owned.includes(id));
  raid.captive=id;
  raid.finish(true,'撤离');
  saved=readSave(JSON.parse(JSON.stringify(raid.save)));
  assert.deepEqual(saved.owned,team.slice(0,i+2));
  assert.equal(saved.arrivals[roster.indexOf(id)],1);
  assert.equal(saved.arrivals[0],4);
  assert.equal(saved.orders[0],3);
}
const full={...oldWide,legacy27:false,mark:roster[30],owned:roster};
assert.deepEqual(decode(encode(full)),full);
const eastFull = { ...full, east: true };
assert.deepEqual(decode(encode(eastFull)),eastFull);
const rng = random(1939);
const layout = (g) => [
  g.actors.map(({ role, x, y, z, breed }) => [role, x, y, z, breed]),
  g.weather,
  g.power,
  g.loot,
  g.doors,
  g.raidName,
  g.ticket,
];
for (let i = 0; i < 360; i++) {
  const s = fresh();
  s.runs = i % 3;
  s.orders[0] = i % 4;
  s.owned = draw(roster, rng).slice(0, i % (roster.length + 1));
  const seed = i === 0 ? 0 : i === 1 ? 4294967295 : Math.floor(rng() * 4294967296);
  const g = new Game(s);
  g.start(seed, i % 5 ? roster[i % roster.length] : null);
  const plan = decode(g.ticket);
  assert(plan);
  assert.equal(plan.seed, seed);
  assert.equal(encode(plan), g.ticket);
  assert.deepEqual(plan.owned, plan.expanded ? roster.filter((r) => s.owned.includes(r)) : s.owned);
  assert.equal(depart(plan), g.raidName);
  const save = fresh();
  save.runs = 1 - (s.runs % 2);
  save.orders[1] = s.orders[0] ? 0 : 4;
  save.level = 6;
  save.gear = 3;
  save.owned = roster.slice().reverse();
  const h = new Game(save);
  h.revisit(plan);
  assert.deepEqual(layout(g), layout(h));
  assert.equal(h.player.weapon, 3);
  assert(h.player.max > g.player.max);
  assert.equal(g.rng(), h.rng());
  assert.equal(decode(g.ticket.slice(0, -1) + (g.ticket.endsWith('X') ? 'Y' : 'X')), null);
}
const raw = fresh();
const sim = new Game(raw);
const b = bulletin();
for (let j = 0; j < 12; j++) {
  sim.revisit(b.it);
  assert.equal(sim.daily, b.day);
  sim.captive = b.it.mark;
  sim.time = 128 - j;
  const alloy = raw.alloy;
  const fee = sim.hunt.alloy;
  sim.finish(j !== 0, 'test');
  assert.equal(raw.alloy - alloy, j === 0 ? 0 : fee + (j === 1 ? 2 : 0));
  assert.equal(raw.dayBest, j === 0 ? 0 : (128 - j) * 10);
}
assert.equal(raw.history.length, 8);
assert.deepEqual(readSave(raw).history, raw.history);
const imported = readSave({
  ...raw,
  history: [null, 1, {}, { ...raw.history[0], code: '<input>' }, { ...raw.history[0], ore: '0' }, raw.history[0]],
});
assert.equal(imported.history.length, 1);
assert.equal(bulletin(Date.parse('2026-12-19T15:59:59Z')).date, '12 / 19');
assert.equal(bulletin(Date.parse('2026-12-19T16:00:00Z')).date, '12 / 20');
let near = Infinity,
  far = 0;
for (let i = 0; i < 365; i++) {
  const test = bulletin(Date.UTC(2026, 11, 19 + i));
  sim.revisit(test.it);
  const dist = range(sim.player, sim.actors[2]);
  assert.equal(sim.hunt.role, test.it.mark);
  near = Math.min(near, dist);
  far = Math.max(far, dist);
}
console.log(
  '360 round trips with different saves, history, daily rewards and one year of targets verified',
  near,
  far,
);
if (!process.argv.includes('sim')) {
  process.env.FIXED = '40';
  const { verify } = require('./verify.cjs');
  verify(async ({ page, snap, step, state }) => {
    const key = (k) => page.keyboard.press(k);
    await snap('routeHome');
    await page.click('#launch');
    const old = await state();
    const code = old.ticket;
    const exit = async () => {
      await key('Escape');
      await page.click('#retire');
      await page.click('#retire');
    };
    await step(500);
    await key('Tab');
    await snap('routeBag');
    await key('Tab');
    await exit();
    await snap('routeFailed');
    await page.click('#again');
    const repeat = await state();
    for (const k of ['doors', 'power', 'loot', 'weather', 'actors', 'ticket']) assert.deepEqual(old[k], repeat[k]);
    await exit();
    await page.click('#title');
    await page.reload();
    await page.click('#routes');
    await snap('recent');
    await page.fill('#routeInput', 'WX-ZZZZ');
    assert(await page.isDisabled('#customStart'));
    await page.fill('#routeInput', code.toLowerCase());
    await key('Enter');
    assert.equal((await state()).ticket, code);
    await exit();
    await page.click('#archive');
    await page.click('#routeTab');
    await page.click('#today');
    await step(380);
    const d = await state();
    assert(d.daily);
    assert(d.hunt);
    assert.equal(d.save.history.length, 3);
    await snap('todaysHunt');
    await exit();
    await page.click('#archive');
    await page.click('#routeTab');
    await page.click('.entry .ticket');
    assert.equal(
      await page
        .locator('.entry .ticket')
        .first()
        .evaluate((el) => el.selectionEnd - el.selectionStart),
      d.ticket.length,
    );
    await page.locator('.entry button').first().click();
    assert.equal((await state()).ticket, d.ticket);
    console.log('Replayed from result, imported code and local history after reload');
  }, process.argv[2]);
}
