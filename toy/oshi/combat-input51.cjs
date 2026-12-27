// CPU only. Keep this test separate from the common sim.cjs output.
const assert = require('node:assert/strict');
const path = require('node:path');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');

esbuild.buildSync({
  stdin: {
    contents: "export * from './game'; export { landingPoint } from './jump'; export { point } from './world'; export { Look } from './look';",
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  outfile: path.resolve(__dirname, '../../tmp/oshi/night51/keys/combat-input51.cjs'),
});
const { Game, fresh, actor, point, landingPoint, Look } = require('../../tmp/oshi/night51/keys/combat-input51.cjs');

function street(jumpMode = 1) {
  const g = new Game({ ...fresh(), jumpMode });
  g.start(40);
  g.actors = [g.player];
  g.yaw = 0;
  return g;
}
function frames(g, n) {
  for (let i = 0; i < n; i++) g.tick(1 / 60);
}
function press(g, code) {
  g.keys.add(code);
  g.key(code);
}
function tap(g, code) {
  press(g, code);
  g.keys.delete(code);
}

for (const mode of [0, 1, 2]) {
  const jump = mode === 2 ? 'KeyZ' : 'Space';
  const roll = mode === 2 ? 'Space' : 'KeyZ';
  for (const [code, action] of [
    [jump, 'jump'], ['KeyJ', 'jump'], [roll, 'roll'], ['KeyF', 'parry'],
    ['KeyC', 'art'], ['KeyR', 'heal'], ['light', 'light'], ['heavy', 'heavy'],
  ]) {
    const g = street(mode);
    const p = g.player;
    p.hp -= 25;
    p.charge = 100;
    g.act(p, 'hurt', 0.12);
    tap(g, code);
    frames(g, 2);
    const { expiry } = g;
    press(g, 'KeyD');
    press(g, 'ShiftRight');
    assert.equal(g.expiry, expiry);
    frames(g, 9);
    assert.equal(p.jumping ? 'jump' : p.act, action, `mode ${mode}: ${code}`);
    if (action === 'roll') assert.equal(p.yaw, Math.PI / 2);
  }
}

// A newer combat action still wins, and movement cannot extend the window.
const chain = street();
chain.act(chain.player, 'hurt', 0.12);
tap(chain, 'heavy');
tap(chain, 'KeyZ');
press(chain, 'KeyW');
frames(chain, 12);
assert.equal(chain.player.act, 'roll');
const late = street();
late.act(late.player, 'hurt', 0.28);
tap(late, 'KeyZ');
frames(late, 9);
press(late, 'KeyA');
frames(late, 12);
assert.equal(late.player.act, 'idle');

const charge = street();
press(charge, 'heavy');
frames(charge, 27);
assert(charge.player.hold > 0);
press(charge, 'KeyD');
tap(charge, 'KeyZ');
assert.equal(charge.player.act, 'roll');
const carry = street();
const down = actor('sui', point(carry.player.x + 1, carry.player.z), 1);
carry.actors.push(down);
down.act = 'down';
down.down = 12;
carry.act(carry.player, 'hurt', 0.12);
press(carry, 'light');
tap(carry, 'heavy');
tap(carry, 'KeyE');
assert(carry.handsFull);
frames(carry, 15);
assert.equal(carry.player.act, 'idle');
assert.match(carry.msg, /已俘获/);
press(carry, 'light');
assert.match(carry.msg, /双手正抱着人/);
const warning = carry.msgLife;
frames(carry, 8);
assert(carry.msgLife < warning);
tap(carry, 'KeyY');
frames(carry, 5);
assert.equal(carry.captive, null);
assert.equal(carry.player.act, 'idle');
press(carry, 'light');
assert.equal(carry.player.act, 'light');

// Real Alt handler with no DOM or pointer-lock request. A pending heavy strike
// must not fire after releasing the mouse, but the current swing can finish.
for (const code of ['AltLeft', 'AltRight']) {
  const g = street();
  press(g, 'light');
  frames(g, Math.floor((g.player.duration - 0.13) * 60));
  press(g, 'heavy');
  press(g, 'KeyD');
  assert.equal(g.buffer, 'heavy');
  const alt = new Set();
  const look = { g, alt, release: () => assert(alt.has(code)) };
  const event = { code, type: 'keydown', preventDefault() { this.prevented = true; } };
  assert(Look.prototype.key.call(look, event));
  assert(event.prevented);
  assert.equal(g.player.act, 'light');
  assert.deepEqual([...g.keys], ['KeyD']);
  frames(g, 14);
  assert.equal(g.player.act, 'idle');
}

const leap = street();
tap(leap, 'Space');
frames(leap, 18);
leap.clearCombatInput();
assert(leap.player.jumping);
frames(leap, 22);
assert(leap.player.vy < 0);
tap(leap, 'Space');
frames(leap, 10);
assert(leap.player.jumping && leap.player.vy > 0);

function sprint(shift) {
  const g = street();
  press(g, 'KeyW');
  press(g, shift);
  const start = g.player.z;
  frames(g, 18);
  assert(Math.abs(start - g.player.z - 2.58) < 0.001);
  tap(g, 'Space');
  const goal = landingPoint(g);
  for (let i = 0; i < 70 && g.player.jumping; i++) frames(g, 1);
  assert(!g.player.jumping && Math.abs(g.player.z - goal.z) < 0.001);
  return goal;
}
assert.deepEqual(sprint('ShiftLeft'), sprint('ShiftRight'));
const bike = street();
tap(bike, 'KeyH');
assert(bike.player.riding);
press(bike, 'KeyW');
press(bike, 'ShiftLeft');
press(bike, 'ShiftRight');
bike.keys.delete('ShiftLeft');
frames(bike, 4);
assert(bike.mob.boost);
bike.keys.delete('ShiftRight');
frames(bike, 1);
assert(!bike.mob.boost);
console.log('Combat input passed: 24 buffered actions, replacement, expiry, charge, carry, Alt, jump, sprint, landing and boost');
