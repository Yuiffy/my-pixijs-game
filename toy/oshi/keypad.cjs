process.env.FIXED = '36';
const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  dreamStart,
  dreaming,
  touchKey,
  codes,
  dreamGoal,
  microphone,
  bedside,
  point,
  clear,
  range,
} = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
function game() {
  const g = new Game(fresh());
  dreamStart(g, true);
  return g;
}
const tick = (g, n) => {
  for (let i = 0; i < n; i++) g.tick(1 / 60);
};
for (const order of ['012', '021', '120', '102', '201', '210']) {
  const g = game(),
    p = g.player,
    d = g.dream;
  for (const item of order) {
    const i = Number(item);
    for (const dx of [-0.9, 0.9])
      for (const dz of [-0.9, 0.9]) {
        const k = codes[i];
        Object.assign(p, point(k.x + dx, k.z + dz, k.y));
        tick(g, 1);
        assert.equal(d.lit, order.indexOf(item) + 1);
        assert(d.switches[i]);
        assert(!codes.includes(dreamGoal(g)) || !d.switches[codes.indexOf(dreamGoal(g))]);
      }
  }
  assert.deepEqual(d.switches, [true, true, true]);
  assert.equal(dreamGoal(g), microphone);
  g.key('KeyT');
  assert.equal(d.lit, 3);
}
{
  const g = game(),
    d = g.dream,
    p = g.player;
  g.boss = false;
  d.plug = false;
  for (const k of codes) {
    Object.assign(p, point(k.x, k.z, 0));
    touchKey(g);
    assert.equal(d.lit, codes.indexOf(k));
    Object.assign(p, k);
    touchKey(g);
    touchKey(g);
    assert.equal(d.lit, codes.indexOf(k) + 1);
  }
  Object.assign(p, microphone);
  g.interact();
  assert.equal(g.mode, 'raid');
  g.boss = true;
  g.interact();
  assert.equal(g.mode, 'raid');
  Object.assign(p, bedside);
  g.interact();
  assert(d.plug);
  Object.assign(p, microphone);
  g.interact();
  assert.equal(g.mode, 'result');
  assert.equal(g.save.dreams, 0);
}
for (const hz of [30, 60, 120]) {
  const g = game(),
    d = g.dream,
    p = g.player;
  const u = codes[1];
  d.rehearsal = false;
  g.time = 1.3;
  Object.assign(p, point(u.x - 1.51, u.z - 0.45, u.y));
  g.yaw = Math.PI / 2;
  g.keys.add('KeyW');
  g.keys.add('ShiftLeft');
  for (let i = 0; i < hz / 2; i++) g.tick(1 / hz);
  assert(d.switches[1] && d.switches[2] && !d.switches[0]);
  assert.equal(d.lit, 2);
}
{
  const g = game(),
    d = g.dream,
    p = g.player;
  Object.assign(p, codes[0]);
  g.key('Space');
  tick(g, 18);
  assert(p.jumping && p.y > 19.35 && p.vy > 0);
  g.key('Space');
  tick(g, 7);
  assert(p.vy < 0 && !d.lit, 'No double jump or phantom press in the air');
  tick(g, 24);
  assert(!p.jumping && p.landTime > 0 && d.lit === 1);
  assert(Math.abs(p.y - codes[0].y) < 0.001);
  const k = codes[2];
  Object.assign(p, point(k.x, k.z + 3.8, k.y));
  g.yaw = 0;
  g.keys.add('KeyW');
  g.key('Space');
  tick(g, 21);
  assert(!d.switches[2] && p.jumping);
  tick(g, 25);
  assert(d.switches[2] && !p.jumping && clear(p));
  g.key('Space');
  tick(g, 12);
  g.key('KeyT');
  assert(!p.jumping && p.vy === 0 && d.lit === 2);
  g.key('KeyZ');
  assert.equal(p.act, 'roll');
}
{
  const g = new Game(fresh());
  g.start(40);
  const p = g.player;
  g.save.jumpMode=0;
  g.key('KeyZ');
  assert.equal(p.act, 'roll');
  tick(g, 34);
  g.key('Space');
  tick(g, 20);
  assert(p.jumping && p.y > 1);
  tick(g, 30);
  assert(!p.jumping);
  g.save.jumpMode = 1;
  g.key('Space');
  assert(p.jumping);
}
console.log(
  'All six key orders, cap corners, no hidden item locks, gust+sprint, jump trajectory, landing, respawn and street bindings passed.',
);
if (!process.argv.includes('sim'))
  verify(
    async (ctx) => {
      const { page, step, snap, state } = ctx,
        { move, aim } = drive(ctx);
      const key = (k) => page.keyboard.press(k);
      await key('F1');
      await snap('padMenu');
      await page.click('#rehearse');
      await step(60);
      assert((await state()).dream.rehearsal);
      await snap('padStart');
      await page.keyboard.down('w');
      await step(150);
      await key('Space');
      await step(290);
      let s = await state();
      assert(s.player.jumping && s.player.y > 19.23 && !s.dream.lit);
      await snap('padAir');
      await page.keyboard.up('w');
      await step(610);
      assert(!(await state()).player.jumping);
      await key('Escape');
      await snap('padPause');
      await page.selectOption('#jumpMode', '2');
      await page.click('#resume');
      await key('Space');
      await step(220);
      assert.equal((await state()).player.act, 'roll');
      await step(460);
      await key('Escape');
      await page.selectOption('#jumpMode', '1');
      await page.click('#resume');
      const go = (q) => move(q.x, q.z, q.y, true, 60);
      await go(point(codes[2].x, codes[2].z + 3.8, codes[2].y));
      await aim(0, 0.35);
      await page.keyboard.down('w');
      await key('Space');
      await step(370);
      await snap('padLeap');
      await step(390);
      await page.keyboard.up('w');
      s = await state();
      assert.deepEqual(s.dream.switches, [false, false, true]);
      await snap('padI');
      await go(codes[1]);
      assert.deepEqual((await state()).dream.switches, [false, true, true]);
      await go(codes[0]);
      assert.deepEqual((await state()).dream.switches, [true, true, true]);
      await aim(0, -0.25);
      await step(270);
      await snap('padOn');
      await go(microphone);
      await key('e');
      await step(120);
      s = await state();
      assert.equal(s.mode, 'result');
      assert.equal(s.save.dreams, 0);
      assert.equal(s.save.bank, 0);
      await snap('padWin');
    },
    process.argv[2],
    1280,
    720,
  );
