const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  readSave,
  actor,
  point,
  visible,
  range,
  arts,
  specs,
  weapons,
  decode,
  suiTeam,
  armament,
  practice,
  find,
  stock,
  gardenCaches,
  cutters,
  parasol,
  anchor,
  dreamStart,
  npcLoot,
} = require('./sim.cjs');

function setup(n = 0, z = 19) {
  const g = new Game(fresh());
  g.mode = 'raid';
  const p = actor('cookie', point(0, 21), 0);
  g.player = p;
  const b = actor('nana', point(0, z), 2);
  g.actors = [p, b];
  p.weapon = n;
  p.hp = 64;
  b.max = 600;
  b.hp = b.max;
  g.act(b, 'hurt', 10);
  const hit = (heavy = false, art = undefined) => {
    b.immune = 0;
    const prev = b.hp;
    g.hit(p, b, heavy, art);
    return prev - b.hp;
  };
  return { g, p, b, hit };
}
const box = (n, ...traits) => ({ ...point(0, 20), kind: 2, taken: false, value: 0, gun: n, find: find(...traits) });
const rounds = Number(process.env.CASES || 240);
const stats = Array(9).fill(0);
const perks = new Set();
const combos = new Set();
for (let seed = 0; seed < rounds; seed++) {
  const s = fresh();
  s.runs = seed % 4;
  const g = new Game(s);
  g.start(seed);
  const drops = g.loot.filter((l) => l.kind === 2);
  // The two v50 expansions have isolated draws so old route codes keep
  // their original street loot. Check the jackpot in every bag, including
  // the short garden and lane draws, not just a whole-map average.
  const garden = drops.filter((d) => gardenCaches.some(([x, z]) => x === d.x && z === d.z));
  const lane = drops.filter((d) => (d.x === -20.26 && d.z === 101.6) || (d.x === -31.31 && d.z === 101.46));
  const street = drops.filter((d) => !garden.includes(d) && !lane.includes(d));
  assert.equal(garden.length, 3);
  assert.equal(lane.length, 1);
  assert.equal(new Set(street.map((l) => l.gun)).size, 9);
  for (const bag of [street, garden, lane]) {
    for (let i = 0; i < bag.length; i += 4) {
      assert.equal(bag.slice(i, i + 4).filter((d) => d.find.traits.length === 2).length, 1);
    }
  }
  for (const d of drops) {
    const { traits } = d.find;
    assert.equal(new Set(traits).size, traits.length);
    assert(traits.length === 1 || traits.length === 2);
    for (const perk of traits) perks.add(perk);
    if (traits.length === 2) combos.add(traits.slice().sort().join(','));
    if (d.gun >= 6) assert.equal(npcLoot(g.actors[3], d), false);
    stats[d.gun]++;
  }
  const h = new Game(fresh());
  h.revisit(decode(g.ticket));
  assert.deepEqual(h.loot, g.loot);
  assert(!g.loot.some((l) => l.kind !== 2 && l.find));
}
assert.equal(perks.size, 7);
assert.equal(combos.size, 21);
console.log(rounds, 'maps replayed', stats.join('/'), perks.size, 'effects', combos.size, 'pairs');
assert.equal(specs.length, weapons.length);
for (const r of suiTeam) assert.equal(armament(r), cutters);
assert.equal(armament('shiori'), parasol);
assert.equal(armament('nana'), anchor);
{
  const { g, p, b, hit } = setup();
  const a = box(cutters, 'clap');
  const c = box(cutters, 'wind', 'spark');
  g.take(p, a);
  const { score } = g.album;
  assert.equal(g.held.traits[0], 'clap');
  assert.equal(a.gun, 0);
  assert(!a.taken && a.returned);
  hit();
  assert.equal(g.held.hits, 1);
  g.take(p, a);
  assert.equal(g.held, undefined);
  assert.equal(a.find.hits, 1);
  g.take(b, a);
  assert.equal(a.find.hits, 1);
  g.take(p, a);
  assert.equal(g.album.score, score);
  assert.equal(g.held.hits, 1);
  g.key('Digit2');
  assert.equal(g.held, undefined);
  g.take(p, c);
  assert.equal(p.weapon, g.spare);
  assert.equal(g.held.traits[0], 'wind');
  assert.equal(g.reserve.traits[0], 'clap');
  g.key('Digit1');
  const normal = hit();
  assert.equal(hit(), normal + 28);
  assert.equal(g.reserve.hits, 0);
  g.finish(true, '撤离');
  assert.deepEqual(g.discovered, [cutters]);
  assert.deepEqual(g.save.unlock, [0, 1, cutters]);
  const saved = readSave({ ...g.save, gear: cutters, guise: 1, jacket: 2 });
  assert.equal(saved.gear, cutters);
  assert.equal(saved.guise, 1);
  assert.equal(saved.jacket, 2);
  g.start(2354);
  assert(!g.held && !g.reserve && !g.discovered.length);
  g.take(g.player, box(anchor, 'gold'));
  g.finish(false, '倒地');
  assert(!g.save.unlock.includes(anchor));
  const old = readSave({ gear: 3, unlock: [3, 5, 6, 6, 51, -1, '7'] });
  assert.deepEqual(old.unlock, [0, 1, 3, 5, 6]);
  assert.equal(old.gear, 3);
  assert.equal(old.guise, 0);
  assert.equal(old.jacket, 0);
  assert.equal(readSave({ jacket: 4, unlock: [6, 8] }).jacket, 0);
  assert.equal(readSave({ jacket: 4, unlock: [8, 6, 7] }).jacket, 4);
  assert.equal(readSave({ gear: anchor }).gear, 0);
  practice(g, 'sui');
  assert(!g.held && !g.reserve);
  dreamStart(g);
  assert(g.dream.trial);
  assert(g.loot.filter((l) => l.kind === 2).every((l) => l.find));
  g.take(g.player, box(parasol, 'sip'));
  g.finish(true, '试玩');
  assert(!g.save.unlock.includes(parasol));
  g.save.owned = ['sui'];
  dreamStart(g);
  g.take(g.player, box(parasol, 'sip'));
  g.finish(true, '正式');
  assert(g.save.unlock.includes(parasol));
}
{
  const { g, p, b, hit } = setup();
  g.held = find('sip', 'spark');
  p.charge = 0;
  hit();
  assert.equal(p.hp, 69);
  assert.equal(p.charge, 25);
  hit();
  assert.equal(p.hp, 69);
  g.time += 1.1;
  hit();
  assert.equal(p.hp, 74);
  assert.equal(g.benefits.hp, 10);
  assert.equal(g.benefits.charge, 30);
  p.charge = 0;
  hit(true, arts[0]);
  assert.equal(p.charge, 0);
  g.held = find('ice', 'break');
  b.posture = 0;
  const base = hit(true);
  assert(b.slow > 1.5);
  assert.equal(b.posture, specs[0][3] * 3.2);
  assert.equal(hit(true), Math.round(base * 1.25));
  assert.equal(g.benefits.damage, Math.round(base * 1.25) - base);
  assert.equal(g.benefits.ice, 1);
  assert(g.benefits.posture > 0);
  p.stamina = 27;
  g.held = find('wind', 'gold');
  hit();
  assert.equal(p.stamina, 36);
  b.hp = 1;
  const { g: q, p: r, b: t, hit: other } = setup();
  t.hp = 1;
  hit();
  other();
  assert.equal(g.benefits.ore, 12);
  assert.equal(g.benefits.stamina, 18);
  assert.equal(p.bag, r.bag + 12);
  assert(!q.held);
}
{
  const { g, p, b } = setup(cutters);
  g.held = find('sip', 'clap');
  g.hit(p, b, true, { ...arts[0] }, false, true);
  g.hit(p, b, true, { ...arts[0] });
  b.immune = 0.2;
  g.hit(p, b, false);
  assert.equal(g.held.hits, 0);
  assert.equal(p.hp, 64);
  g.act(p, 'art', 1);
  g.take(p, box(anchor, 'gold'));
  assert.equal(p.weapon, cutters);
  b.immune = 0;
  p.contact = 0;
  for (let i = 0; i < 3; i++) {
    b.immune = 0;
    p.contact = i;
    g.hit(p, b, true, arts[cutters]);
  }
  assert.equal(b.marked, 3);
  assert.equal(g.held.hits, 3);
  assert(g.events.some((e) => e.text === '断线'));
  assert(g.events.some((e) => e.text === '响雷 +28'));
  assert.equal(p.hp, 69);
  assert.equal(g.benefits.damage, 28);
  g.start(587);
  assert(Object.values(g.benefits).every((n) => !n));
}
{
  const { g, p, b, hit } = setup();
  p.charge = 81;
  g.held = find('spark', 'clap');
  g.held.hits = 2;
  b.hp = 1;
  hit();
  assert.equal(g.benefits.damage, 0);
  assert.equal(g.benefits.charge, 4);
  assert.equal(p.charge, 100);
}
{
  for (const type of ['front', 'red', 'rear', 'burst']) {
    const { g, p, b, hit } = setup(parasol);
    g.key('KeyC');
    b.tech = type === 'red' ? 'slam' : 'wave';
    if (type === 'rear') b.z = p.z + 1;
    g.hit(b, p, true, undefined, type === 'burst');
    if (type === 'front') {
      assert(p.rainGuard && p.hp === 64);
      p.contact = 0;
      assert.equal(hit(true, arts[parasol]), 93);
    } else {
      assert(!p.rainGuard && p.hp < 64, type);
    }
  }
  for (const kind of ['普通', 'boss', 'wild', 'wave', 'machine', 'jumping', 'ally', 'riding', 'chief']) {
    const { g, p, b } = setup(anchor, 16.1);
    p.contact = 0;
    if (kind !== '普通') b[kind] = kind === 'wild' ? 'xingsha' : true;
    const before = range(p, b);
    assert(visible(p, b));
    g.strike(p, arts[anchor]);
    if (kind === '普通') assert(range(p, b) < 1.8);
    else assert.equal(range(p, b), before);
    if (kind === 'ally') assert.equal(b.hp, b.max);
  }
  const cases = [box(1), box(2), box(3)];
  stock(cases, 0);
  assert(cases.some((i) => i.find.traits.length === 2));
}
console.log(
  'PASS reversible loot, persistent base gear, trials, all perks, support exclusion, guard/mark/pull boundaries',
);
