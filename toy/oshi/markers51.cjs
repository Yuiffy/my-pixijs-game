// Check the SVG produced by the game against its interaction rules, without a browser.
const assert = require('node:assert/strict');
const {
  Game, Tactical, angle, clear, drillTip, exits, floorNumber, fresh, interactDrill, lifts,
  mines, nearLift, outerDoors, overview, padDistance, point, pumping, range, readSave,
  roam, sights, steer, tastings, zone,
} = require('./sim.cjs');

const at = (p, q) => Object.assign(p, point(q.x, q.z, q.y));
const click = (m, dataset) => m.handle({ target: { closest: () => ({ dataset }) } });
const marker = (q) => `cx="${q.x}" cy="${q.z}"`;

// Angles in SVG run clockwise. Check the actual outline at eight points
// per door, including both axes of the skewed riverside walkway.
const g = new Game(fresh());
g.start(36);
g.doors = [exits[0], ...outerDoors];
const map = new Tactical(g);
for (const mini of [false, true]) {
  for (const d of g.doors) {
    // Position the camera over the pad. The radar only draws local pins.
    at(g.player, d);
    const svg = map.objects(mini);
    if (mini) for (const other of g.doors) {
      if (range(other, d) > 60) assert(!svg.includes(`translate(${other.x} ${other.z})"><ellipse`));
    }
    const pos = svg.indexOf(`<g transform="translate(${d.x} ${d.z})"><ellipse`);
    assert(pos >= 0, d.name);
    const group = svg.slice(pos, svg.indexOf('</g>', pos));
    const [, rx, ry, degrees] = group.match(/<ellipse rx="([^"]+)" ry="([^"]+)" transform="rotate\(([^)]+)\)"/);
    const yaw = (Number(degrees) * Math.PI) / 180;
    const arrow = group.match(/<path [^>]+>/)[0];
    assert.doesNotMatch(arrow, /transform/);
    assert(arrow.includes('M-1.9 0L0 -1.8 1.9 0M0 -1.8V2'), d.name);
    for (let i = 0; i < 8; i++) {
      const x = rx * Math.cos((i * Math.PI) / 4);
      const z = ry * Math.sin((i * Math.PI) / 4);
      const p = point(d.x + x * Math.cos(yaw) - z * Math.sin(yaw), d.z + x * Math.sin(yaw) + z * Math.cos(yaw), d.y);
      assert(Math.abs(padDistance(p, d) - 3.6) < 1e-6, d.name);
    }
  }
}

// In an old save the freight lift can already be unlocked. Both landings
// share X/Z with other floors where the interaction is unavailable.
for (const [unlocked, save] of [fresh(), readSave({ runs: 3, deep: 1 })].entries()) {
  assert.equal(save.deep, unlocked);
  const run = new Game(save);
  run.start(36);
  const m = new Tactical(run);
  const p = run.player;
  for (const layer of [0, 1, 2, 3, 0]) {
    const gate = lifts[layer === 3 ? 0 : 1];
    at(p, layer === 3 ? gate : point(gate.x, gate.z, layer * 4.5));
    assert(click(m, { layer: String(layer) }));
    const available = !!save.deep && floorNumber(gate) === layer;
    assert.equal(nearLift(run) >= 0, available);
    for (const mini of [false, true]) assert.equal(m.objects(mini).includes('#73ffcf'), available);
  }
  at(p, mines[0]);
  m.layer = 3;
  assert(interactDrill(run));
  for (let i = 0; i < 211; i++) pumping(run, 1 / 30);
  assert.match(drillTip(run), /收矿/);
  assert(m.objects(true).includes(marker(mines[0])));
  assert(interactDrill(run));
  assert.equal(drillTip(run), '');
  for (const [i, q] of mines.entries()) {
    assert.equal(m.destinations.some((d) => d.name === q.name), i !== 0);
    at(p, q);
    for (const mini of [false, true]) assert.equal(m.objects(mini).includes(marker(q)), i !== 0);
  }
}

// Walk from the original camera, the plaza and Jiefang Road. Stop at the
// same 2 m threshold as the live HUD, before walking to the exact pin.
const index = sights.findIndex((s) => s.name === '东都百货');
const target = sights[index];
assert(clear(target, 0.43));
assert.equal(zone(target), target.name);
for (const from of [null, sights[0], point(0, -15)]) {
  roam(g, index);
  const p = g.player;
  if (from) at(p, from);
  assert(click(map, { sight: String(index) }));
  assert.equal(g.focus, target);
  g.keys.add('KeyW');
  for (let i = 0; i < 360 && range(p, target) >= 2; i++) {
    if (i % 6 === 0) g.yaw = angle(p, steer(p, target, map.plan().slice(0, 4)));
    g.tick(1 / 60);
    assert(clear(p, 0.32));
  }
  assert(range(p, target) < 2);
  assert.equal(zone(p), target.name);
}
g.focus = null;
for (const q of [target, sights.find((s) => s.name === '青云路')]) {
  at(g.player, q);
  const svg = overview(g, 0, q.x, q.z, 123, false);
  assert(svg.includes(`data-sight="${sights.indexOf(q)}"`) && svg.includes(`${q.name}</text>`), q.name);
  for (const snack of tastings.filter((s) => !s.y && range(s, q) < 19)) {
    assert(svg.includes(`<title>${snack.name}</title>`), snack.name);
  }
}
console.log('PASS exit outlines, lift floors, drill payout, Dongdu arrival and counter labels');
