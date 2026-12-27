const sequential = require('./serial.cjs');
const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  tastings,
  point,
  clear,
  ringsAt,
  trinkets,
  ringFlight,
  releaseRing,
  counterAt,
  angle,
} = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const fixture = require('./fixture.cjs');

function checkPrizes() {
  const g = new Game(fresh());
  g.start(58092);
  g.mode = 'raid';
  g.actors = [g.player];
  const p = g.player;
  const step = (span) => {
    const n = Math.ceil(span * 60);
    for (let k = 0; k < n; k++) g.tick(span / n);
  };
  const { med, ration } = p;
  for (const [i, shop] of tastings.entries()) {
    const pos = shop.at(0, 1.84);
    Object.assign(p, pos, { hp: 25 });
    assert(clear(p, 0.37), shop.name);
    assert.equal(counterAt(g), i);
    assert.match(g.prompt(), new RegExp(shop.dish), `${shop.name} ${g.prompt()}`);
    g.key('KeyE');
    assert.equal(p.tasting, i);
    step(0.66);
    assert.equal(p.hp, 25);
    g.act(p, 'hurt', 0.113);
    step(0.24);
    assert.equal(p.tasting, -1);
    assert.equal(p.med, med);
    assert(!g.tasted.includes(i));
    g.key('KeyE');
    p.stamina = 0;
    step(0.98);
    assert.equal(p.stamina, shop.stamina);
    assert.equal(p.hp, 25 + shop.hp);
    step(0.55);
    assert.equal(p.act, 'idle');
    assert.equal(p.med, med);
    assert.equal(p.ration, ration);
    assert.equal(counterAt(g), -1);
    assert.equal(g.tasted.length, i + 1);
  }
  assert.deepEqual(g.visited, []);
  Object.assign(p, point(ringsAt.x, ringsAt.z));
  const begin = () => {
    g.keys.add('KeyE');
    g.key('KeyE');
  };
  const pitch = (prize) => {
    g.yaw = angle(p, prize);
    begin();
    const span = ((Math.hypot(prize.x - p.x, prize.z - p.z) - 1.915) * 1.4) / 5.63;
    step(span);
    releaseRing(g);
    g.keys.delete('KeyE');
  };
  const balance = p.bag;
  begin();
  step(0.056);
  assert(g.hoops.since >= 0);
  g.keys.clear();
  step(0.09);
  assert(g.hoops.since < 0 && g.hoops.flight < 0);
  pitch(point(-37.53, 103.63));
  step(2.1);
  assert.equal(p.bag, balance);
  let prize = 0;
  for (const target of trinkets) {
    pitch(target);
    assert.equal(g.hoops.aim, target.id);
    step(ringFlight - 0.073);
    assert.equal(p.bag, balance + prize);
    step(0.09);
    prize += target.ore;
    assert.equal(p.bag, balance + prize);
    assert(g.hoops.won.includes(target.id));
    begin();
    assert(g.hoops.since < 0);
    g.keys.clear();
    step(1.379);
    pitch(target);
    step(2.081);
    assert.equal(p.bag, balance + prize);
  }
  assert.equal(g.hoops.won.length, 6);
  g.start(58092);
  assert.equal(g.tasted.length + g.hoops.won.length, 0);
  console.log(
    'All ten counters survive interruption, leave rations intact and serve once. No duplicate ring prizes.',
    prize,
  );
}
checkPrizes();
if (!process.argv.includes('sim')) {
  process.env.FIXED = '58092';
  fixture('tasting50');
  verify(
    async ({ page, state, step, snap }) => {
      await page.click('#roam');
      await step(530);
      const set = async (x, z, yaw, pitch = 0, y = 0) => {
        await page.evaluate(
          (view) => {
            const { g } = window.stage;
            Object.assign(g.player, { x: view.x, z: view.z, y: view.y, yaw: view.yaw, vy: 0 });
            Object.assign(g, { pitch: view.pitch, yaw: view.yaw, msgLife: 0 });
          },
          { x, z, yaw, pitch, y },
        );
        await step(430);
      };
      const before = await page.evaluate(() => JSON.stringify(window.stage.g.save));
      const half = -Math.PI / 2;
      await set(ringsAt.x, ringsAt.z, half);
      const s = await state();
      assert.match(s.prompt, /套圈/);
      await page.keyboard.down('e');
      await step(371);
      assert.equal((await state()).hoops.aim, 1);
      assert(await page.locator('#action progress').isVisible());
      await snap('fair50_aim');
      await page.keyboard.up('e');
      await step(316);
      assert((await state()).hoops.flight >= 0);
      await snap('fair50_throw');
      await step(519);
      const hit = await state();
      assert.deepEqual(hit.hoops.won, [1]);
      assert.equal(hit.player.bag, s.player.bag);
      await snap('fair50_win');
      await step(1600);
      await page.keyboard.down('e');
      await step(289);
      await page.evaluate(() => window.turnOshi(74));
      await step(469);
      const aim = await state();
      assert(Math.abs(aim.hoops.endZ - ringsAt.z) > 0.4);
      await snap('fair50_rotate');
      await page.keyboard.press('Escape');
      await page.keyboard.up('e');
      assert.equal((await state()).mode, 'pause');
      await page.keyboard.press('Escape');
      await step(1262);
      assert.deepEqual((await state()).hoops.won, [1]);
      await sequential(tastings, async (stall, i) => {
        const { x, z } = stall.at(0, 2.18);
        const yaw = Math.atan2(-stall.u, stall.v);
        await set(x, z, yaw, 0, stall.y);
        assert.match((await state()).prompt, new RegExp(stall.dish), stall.name);
        await page.keyboard.press('e');
        await step(969);
        assert.equal((await state()).player.tasting, i);
        // Walk the camera around the player to see what they hold.
        await page.evaluate((side) => {
          window.stage.g.yaw = side;
        }, yaw + 1.417);
        await step(354);
        await snap(`fair50_snack${i}`);
        await step(1002);
        assert.equal((await state()).player.med, s.player.med);
        assert.equal((await state()).tasted.length, 0);
        await step(3074);
      });
      assert.equal(await page.evaluate(() => JSON.stringify(window.stage.g.save)), before);
    },
    'dev',
    1344,
    756,
  );
}
