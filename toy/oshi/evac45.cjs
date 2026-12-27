// Run actual extraction timers and the ordinary raid result path. The square
// can stay active while the player retreats; it must never count as a clear.
const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  point,
  range,
  clear,
  floor,
  sights,
  route,
  walkingDistance,
  walkingExit,
  districtDoors,
  bridgeWalkExit,
  Tactical,
  streetDistances,
  exitPad,
  padDistance,
  altitude,
  outerDoors,
} = require('./sim.cjs');

const permanent = [...districtDoors, bridgeWalkExit];
const make = () => new Game(fresh());
const loc = (name) => sights.find((p) => p.name === name);
const cases = [
  [loc('地王 · 步步高'), 0, 6],
  [loc('柳州文化艺术中心'), 1, 20],
  [loc('柳州博物馆'), 2, 28],
  [loc('东门城楼'), 3, 48],
  [point(223, -30), 4, 24],
  [point(231, -199), 5, 16],
  [point(214, 104.98, -6), 6, 40],
];
const g = make();
for (let k = 1; k <= 140; k++) {
  g.start(k * 21519229);
  const doors = g.doors.map((q) => q.name);
  assert.equal(new Set(doors).size, doors.length);
  assert(permanent.every((q) => doors.includes(q.name)));
  assert.equal(g.extractAt, -1);
  const giant = g.actors.find((a) => a.wild === 'xingsha');
  if (giant) assert(range(giant, districtDoors[3]) > 24, 'no exit inside the giant’s camp');
  assert(g.knownDoors.every((q) => q.z > -124));
}
for (const door of new Set([...permanent, ...outerDoors])) {
  for (const d of [0, 1.4, 3.58]) for (let a = 0; a < Math.PI * 2; a += 0.28) {
      const { scale, yaw } = exitPad(door);
      const u = d * Math.sin(a);
        const v = d * Math.cos(a) * scale;
      const here = point(
        door.x + u * Math.cos(yaw) + v * Math.sin(yaw),
        door.z + v * Math.cos(yaw) - u * Math.sin(yaw),
        door.y,
      );
      assert(Math.abs(padDistance(here, door) - d) < 1e-6);
      assert(Math.abs(altitude(here) - altitude(door)) < 0.015, JSON.stringify({ door, here }));
      assert(clear(here, 0.37), JSON.stringify({ door, here }));
      assert(Math.abs(floor(here.x, here.z, here.y) - here.y) < 0.04, JSON.stringify({ door, here }));
    }
}
for (const [start, i, limit] of cases) {
  const door = permanent[i];
  const raid = make();
  raid.start(706548 * (i + 3));
  const actor = raid.player;
  Object.assign(actor, start);
  const next = walkingExit(actor, raid.knownDoors);
  assert.equal(next.door.name, door.name);
  assert(next.meters < limit);
  const p = route(actor, door);
  assert.equal(walkingDistance(actor, p, door), next.meters);
  const map = new Tactical(raid);
  map.reset();
  const markup = map.full();
  assert.equal(map.nearest.name, door.name);
  assert(markup.includes(`最近出口</small> ${door.name}`));
  assert(map.exitHint.includes(door.name));
  raid.key('KeyN');
  assert.equal(raid.focus.name, door.name);
  raid.key('KeyN');
  assert.equal(raid.focus, null);
  // No unrelated kills or inventory changes during this check.
  raid.actors = [actor];
  if (i < 3) {
    Object.assign(actor, point(0, -175));
    raid.tick(1 / 60);
    assert(raid.finale.active && raid.save.foundPassage);
    assert(!raid.finale.won);
  }
  Object.assign(actor, door);
  actor.bag = 167;
  actor.hp = 1600;
  actor.max = 1600;
  assert(raid.prompt().includes('呼叫撤离'));
  raid.key('KeyE');
  assert.equal(raid.doors[raid.extractAt], door);
  raid.tick(1 / 60);
  assert(raid.prompt().includes('守住撤离点'));
  assert(raid.extract > 5);
  // The hysteresis band follows the local axes, including the rotated quay.
  const { yaw } = exitPad(door);
  actor.x = door.x - 3.69 * Math.cos(yaw);
  actor.z = door.z + 3.69 * Math.sin(yaw);
  assert(Math.abs(padDistance(actor, door) - 3.69) < 0.01);
  raid.tick(1 / 60);
  assert.equal(raid.doorHere, undefined);
  assert(raid.prompt().includes('守住撤离点'));
  actor.x = door.x - 4.12 * Math.cos(yaw);
  actor.z = door.z + 4.12 * Math.sin(yaw);
  raid.tick(1 / 60);
  assert.equal(raid.extractAt, -1);
  assert(!raid.prompt().includes('守住撤离点'));
  Object.assign(actor, door);
  const before = raid.save.bank;
  raid.key('KeyE');
  for (let n = 0; n < 385 && raid.mode === 'raid'; n++) raid.tick(1 / 60);
  assert.equal(raid.mode, 'result', door.name);
  assert.equal(raid.won, true);
  assert.equal(raid.reason, '成功撤离');
  assert.equal(raid.save.bank, before + 167);
  assert.equal(raid.save.wins, 1);
  assert.equal(raid.save.clears, 0);
  assert.equal(raid.save.soloClears, 0);
  assert.equal(raid.finale.won, false);
  raid.start(3922);
  assert.equal(raid.extractAt, -1);
  console.log(door.name, Math.round(next.meters * 10) / 10, 'm');
}
const wholeCity = make();
wholeCity.start(553);
const overview = new Tactical(wholeCity);
overview.reset();
const plan = overview.pins();
for (const d of permanent) assert(plan.includes(`<title>${d.name}</title>`), `missing on unzoomed map ${d.name}`);
const crossed = make();
crossed.start(77466);
const map = new Tactical(crossed);
Object.assign(crossed.player, point(-80, -120));
map.reset();
assert(crossed.beforeCrossing && crossed.knownDoors.every((q) => q.z > -124));
[crossed.focus] = permanent;
assert(!map.plan().length);
assert(map.full().includes('未探明过街路线'));
Object.assign(crossed.player, point(-110, -151));
crossed.tick(1 / 60);
assert(crossed.save.foundPassage && !crossed.finale.active);
Object.assign(crossed.player, point(-80, -120));
map.reset();
assert(map.plan().some((p) => p.y < -5.9));
assert(!map.plan().some((p) => p.z >= -135 && p.z <= -125 && p.y >= -0.4));
for (const p of [point(-120, -123, -6), point(0, -255), point(218, 94, -6), point(0, 6)]) {
  const list = map.destinations;
  const ds = streetDistances(p, list);
  for (let i = 0; i < list.length; i++) {
    const individual = walkingDistance(p, route(p, list[i]), list[i]);
    assert.equal(Number.isFinite(ds[i]), Number.isFinite(individual));
    if (Number.isFinite(individual)) assert(Math.abs(ds[i] - individual) < 3, JSON.stringify([p, list[i], ds[i], individual]));
  }
}
console.log('140 raids, 7 extraction zones, cash, interrupted timers, navigation and first crossing verified.');
