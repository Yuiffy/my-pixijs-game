// Replay the live Game simulation. --stress includes every boss pairing and 128 full street starts.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const build = require('../../tmp/oshi/node_modules/esbuild');
const out = path.resolve('tmp/oshi/navqa');
fs.mkdirSync(out, { recursive: true });
const outfile = path.join(out, 'pursuit-sim.cjs');
build.buildSync({
  stdin: {
    contents: ['game', 'nav', 'world', 'crew', 'tunnel', 'district'].map((m) => "export * from './" + m + "'").join('\n'),
    resolveDir: __dirname,
  },
  platform: 'node', format: 'cjs', bundle: true, outfile,
});
const {
  Game, fresh, actor, roster, point, angle, armament, range, visible, random, live, shortcut,
  exits, outerDoors, lowerCrates, vault,
} = require(outfile);
const stress = process.argv.includes('--stress');
const dt = 1 / 60;
const position = (p) => point(p.x, p.z, p.y);
function scene(seed = 826, player) {
  const g = new Game({ ...fresh(), runs: 3 });
  g.mode = 'raid';
  g.player = actor('cookie', player || point(0, 48), 0);
  if (!player) g.player.act = 'out';
  g.actors = [g.player, actor('imp', point(0, -56), 1)];
  g.actors[1].act = 'out';
  g.doors = [...exits, ...outerDoors];
  g.parcel.at = Infinity;
  g.seed = seed;
  g.rng = random(seed);
  return g;
}
function operator(g, role, start) {
  const a = actor(role, start, g.actors.length);
  a.med = 1;
  a.weapon = armament(role);
  a.yaw = angle(a, g.player);
  g.actors.push(a);
  return a;
}

// A glancing sight line to the far side of a palm should not result in
// repeated attacks sliding into the trunk. The target never moves.
{
  const g = scene(36, point(10.72, -57.32));
  const king = g.actors[1];
  Object.assign(king, point(13.68, -57.77), { act: 'idle' });
  assert(visible(king, g.player), 'the initial line just misses the trunk');
  for (let i = 0; i < 4 * 60 && g.player.hp === g.player.max; i++) g.tick(dt);
  assert(g.player.hp < g.player.max, 'boss failed to flank the palm');
}

// A clear line of sight over the planter permits a long melee swing, but walking
// into its solid sides used to pin two combatants together for the entire raid.
const east = point(-93.51, 149.38,-6);
const west = point(-96.51, 149.38,-6);
assert(visible(east, west));
assert(!shortcut(east, west));
{
  const g = scene(15, west);
  operator(g, 'nana', east);
  for (let i = 0; i < 120; i++) g.tick(dt);
  assert(g.player.hp < g.player.max, 'long melee must still clear low cover');
}
for (const seed of [15, 76, 102, 2789022526]) {
  const g = new Game({ ...fresh(), runs: 3 });
  // This replay predates the two new eastern spawn points. Its number
  // alone now puts an operator at Dongmen instead of the riverside park.
  if (seed === 2789022526) g.start(seed,null,{seed,mark:null,expanded:true,east:false,owned:[],first:false});
  else g.start(seed);
  const a = g.actors.find((v) => v.id && v.role !== 'imp' && range(v, point(-97, 149, -6)) < 1);
  assert(a, 'expected riverside park spawn for ' + seed);
  // Reinforcement positions vary with the cache pool. Always stage a real
  // opponent across the same planter, regardless of which supplies spawned.
  const attacker=operator(g,'nana',east);
  attacker.yaw=angle(attacker,a);
  a.yaw=angle(a,attacker);
  for (let i = 0; i < 300; i++) g.tick(dt);
  assert(a.hp < a.max, seed + ' never reached combat around the planter');
}

// The shortcut across the inside corner of the elevated walkway used to lose 4.5 m.
assert(!shortcut(point(-13.18, -16.28, 4.5), point(-11, -20, 4.5)));
function traverse(start, goal, seed) {
  const g = scene(seed);
  const a = operator(g, 'sui', start);
  const loot = goal && { ...goal, kind: 0, value: 8, gun: 1, taken: false };
  if (loot) {
    g.loot = [loot];
    a.goal = loot;
  } else {
    const carried = operator(g, 'mofu', start);
    carried.act = 'out';
    a.cargo = carried.id;
  }
  for (let i = 0; i < 120 * 60; i++) {
    g.tick(dt);
    assert(a.vy > -7, 'fell off the route near ' + JSON.stringify(position(a)));
    if (loot ? loot.taken : a.act === 'out') return;
  }
  assert.fail('did not reach destination from ' + JSON.stringify(start));
}
traverse(point(-50.15, 113.48), point(-9, -20, 4.5), 1932475679);
traverse(point(-9, -20, 4.5), point(0, 68), 2642);
traverse(point(-31, -56), lowerCrates[1], 16);
traverse(lowerCrates[1], null, 17);
traverse(vault, null, 18);

// On landing, the supply crate has a collision radius and a brief pickup delay.
{
  const g = scene();
  const a = operator(g, 'otter', point(1.25, -43));
  Object.assign(g.parcel, { stage: 'landed', escorts: [a.id], drop: point(0, -43), grace: 2.4, expires: 20 });
  for (let i = 0; i < 120; i++) {
    g.tick(dt);
    assert.equal(a.pace, 0, 'walking in place against the crate');
  }
  for (let i = 0; i < 45; i++) g.tick(dt);
  assert.equal(g.parcel.carrier, a.id);
}

// A hit updates lastSeen before the next perception pass. Do not walk back to
// an old destination or stare at a faraway enemy after reaching the last sighting.
{
  const g = scene(11, point(46, 0));
  const a = operator(g, 'mizuki', point(0, -43));
  Object.assign(a, { target: 0, alert: 4, goal: g.doors[0], lastSeen: point(0, -46) });
  g.tick(dt);
  assert.deepEqual(a.goal, a.lastSeen);
  for (let i = 0; i < 120; i++) g.tick(dt);
  assert.equal(a.target, -1);
}

// A search based on memory should not let the pursuer hear a silent player behind it.
{
  const g = scene(12, point(0, -43));
  g.time = 5;
  const a = operator(g, 'manqu', point(0, -53));
  a.yaw = 0;
  a.heard = 3;
  a.lastSeen = point(0, -56);
  a.investigate = a.lastSeen;
  g.tick(dt);
  assert.equal(a.target, -1);
  a.brain = 0;
  a.investigate = position(g.player);
  g.tick(dt);
  assert.equal(a.target, 0, 'fresh noise still draws attention');
}

// The stairs break sight of the stationary player on the walkway. If the player
// instead leaves, two different hidden paths must produce identical AI movement.
function balcony(away, retreat = {}) {
  const seen = point(-12, -19, 4.5);
  const g = scene(826, seen);
  const a = operator(g, 'manqu', point(-15.92, -30.89));
  let searchFrames = 0;
  let searches = 0;
  let searching = false;
  const frames = [];
  for (let i = 0; i < 20 * 60; i++) {
    if (i === 42) Object.assign(a, retreat);
    if (away && i >= 42) Object.assign(g.player, away(i));
    g.tick(dt);
    if (!i) assert.equal(a.target, 0);
    if (!away) {
      if (g.player.hp < g.player.max) return;
      continue;
    }
    if (i >= 42) {
      assert.deepEqual(a.lastSeen, seen);
      if (g.time > 3.8) assert.equal(a.target, -1);
    }
    const active = a.heard > 0 && a.investigate === a.lastSeen;
    if (active) {
      assert.equal(a.target, -1);
      assert.deepEqual(a.investigate, seen);
      searchFrames++;
      if (!searching) searches++;
    }
    searching = active;
    frames.push([position(a), a.act, a.target, a.goal && position(a.goal)]);
  }
  assert(away, 'kept turning back at the stairs');
  assert.equal(searches, Object.keys(retreat).length ? 0 : 1);
  assert(searchFrames <= 601, 'search should stop after 10 seconds');
  return frames;
}
balcony();
const far = () => point(46, 0);
assert.deepEqual(balcony(far), balcony((i) => point(-91 + Math.sin(i / 50), 149 + Math.cos(i / 50))));
for (const retreat of [{ cargo: 1 }, { bag: 100 }, { depart: 0 }, { hp: 10, med: 0 }]) balcony(far, retreat);

// All operators are rivals. In a clean pincer both should be able to hit the king,
// even though they may later turn on one another.
function pincer(left, right) {
  const g = scene(39);
  const king = g.actors[1];
  king.act = 'idle';
  const pair = [operator(g, left, point(0, -51)), operator(g, right, point(0, -61))];
  for (const a of pair) a.yaw = angle(a, king);
  const hit = g.hit.bind(g);
  const landed = new Set();
  g.hit = (a, b, ...args) => {
    const hp = b.hp;
    const result = hit(a, b, ...args);
    if (b === king && hp > b.hp) landed.add(a.role);
    return result;
  };
  for (let i = 0; i < 22 * 60 && live(king) && pair.some(live) && landed.size < 2; i++) g.tick(dt);
  assert.equal(landed.size, 2, 'no pincer by ' + left + ' and ' + right);
}
if (stress) {
  for (let i = 0; i < roster.length; i++) for (const b of roster.slice(i + 1)) pincer(roster[i], b);
  for (let seed = 1; seed <= 128; seed++) {
    const g = new Game({ ...fresh(), runs: 3 });
    g.start(seed);
    const travel = g.travel.bind(g);
    const blocked = new Map();
    g.travel = (a, yaw, speed, dt) => {
      const before = position(a);
      travel(a, yaw, speed, dt);
      if (!a.id || a.act !== 'idle' || !a.goal || range(a, a.goal) < 0.61 || speed === 2.3) return;
      const prior = blocked.get(a);
      const still = range(a, before) < speed * dt * 0.2;
      const since = still && prior && g.time - prior.at < dt * 1.5 ? prior.since : g.time;
      blocked.set(a, { at: g.time, since });
      if (g.time - since >= 2) assert.fail(seed + ' blocked ' + a.role + ' at ' + JSON.stringify(before));
    };
    for (let i = 0; i < 60 * 60 && g.mode === 'raid'; i++) {
      g.tick(dt);
      g.events.length = 0;
    }
  }
} else {
  pincer('sui', 'mofu');
  pincer('viridis', 'chu2u');
}
console.log('PASS pursuit, escape, multilevel routes, low cover, supply pickup and boss pincers' + (stress ? ' (stress)' : ''));
