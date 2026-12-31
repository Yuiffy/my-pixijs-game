/* eslint-disable no-await-in-loop -- actions build on the preceding save or move */
const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');

const { highSpring, lowSpring, confluence, shoreExit, riverAt } = g;
module.exports = async (browser, url, helpers) => {
  const { args, page, shot, openTrailSave, turnWalk, advance, command, trail } = helpers;
  const mobile = args.includes('phone');
  const pg = await page(browser, url, ...(mobile ? [390, 844, true] : [1400, 850]));
  const snap = (name) => shot(pg, `${mobile ? 'm-' : ''}river-${name}`);
  const jump = async () => {
    if (mobile) await pg.locator('#jump').tap();
    else await pg.keyboard.press('Space');
  };
  const act = async (key, ms = 430) => {
    if (!mobile) return command(pg, key, ms);
    await pg.locator({ e: '#use', q: '#throw', r: '#tool' }[key]).tap({ timeout: 3200 });
    return advance(pg, ms);
  };
  const flowing = (t) => {
    for (const i of [highSpring, lowSpring]) {
      t.trek.marks += 2 ** i;
      t.trek.tasks[i].bits = 15;
      t.trek.tasks[i].win = 110;
    }
  };
  const at = async (p, q, wet = true, pitch = 0.31) => {
    const angle = g.bearing(p, q);
    await openTrailSave(pg, 7, p, angle, wet ? flowing : undefined);
    await turnWalk(pg, [], angle, pitch);
  };
  await openTrailSave(pg, 7, g.start);
  await snap('start');
  await at(g.xy(31, -617), riverAt(1890), false);
  await snap('shore');
  await at(g.xy(98, -571), riverAt(1880), false);
  await snap('rill');
  const duck = g.seaSpring + 14;
  const bank = riverAt(duck, 10);
  const view = g.bearing(bank, riverAt(duck, -4));
  await openTrailSave(pg, 7, bank, view, (t) => {
    t.elapsed = 292.3;
  });
  await turnWalk(pg, [], view, 0.225);
  await snap('duck');
  await at(g.xy(334, 591), g.sites[14], false);
  await snap('spring');
  const step = g.mechanics[7][14][1];
  await openTrailSave(pg, 7, step, g.bearing(step, riverAt(0)), (t) => {
    t.trek.tasks[14].bits = 9;
  });
  await turnWalk(pg, [], g.bearing(step, riverAt(0)), 0.51);
  await snap('petals');
  await jump();
  const open = await advance(pg, 1150);
  assert.equal(open.trek.tasks[14][0], 15);
  assert.equal(open.trek.marks, 2 ** highSpring);
  assert(open.drops.some(([item, n]) => item === 'tea' && n === 700));
  await turnWalk(pg, [], g.bearing(step, g.spouts[0]), 0.136);
  await snap('gift');
  await at(g.xy(334, 591), g.sites[14]);
  await snap('open');
  await at(g.xy(339, 598), riverAt(45), false);
  await snap('empty');
  await at(riverAt(8), riverAt(45));
  await jump();
  const first = await advance(pg, 2700);
  assert(first.self.gliding && first.self.distance > 27);
  await snap('falls');
  await jump();
  const out = await advance(pg, 1370);
  assert(!out.self.gliding && !out.self.air);
  await at(riverAt(512), riverAt(531));
  await jump();
  await advance(pg, 1270);
  await snap('bend');
  await at(g.xy(580, -77), g.sites[7]);
  await snap('pond');
  await at(riverAt(confluence - 46), riverAt(confluence - 15));
  await jump();
  const into = await advance(pg, 4800);
  assert(into.self.gliding && g.riverNear(into.self.x, into.self.z).s > confluence);
  await snap('fish');
  await at(riverAt(shoreExit - 90), riverAt(shoreExit - 64));
  await jump();
  await advance(pg, 2500);
  await snap('return');
  const v = await pg.evaluate(() => {
    for (let i = 0; i < 33; i++) window.advanceTime(130);
    return JSON.parse(window.render_game_to_text());
  });
  assert(!v.self.air && g.distance(v.self, riverAt(shoreExit)) < 0.9);
  await snap('beach');
  const reach = riverAt(confluence + 230);
  await openTrailSave(pg, 7, riverAt(reach.s + 16), g.bearing(riverAt(reach.s + 16), reach), (t) => {
    flowing(t);
    const sender = g.hiker('test', 0, 0);
    sender.body = g.avatar(reach);
    sender.hand = g.held('tea', 700, t.elapsed);
    g.discard(t, sender, 0, 0);
  });
  await turnWalk(pg, [], null, 0.54);
  await advance(pg, 640);
  await snap('tea');
  // Open the fish pool at a much earlier point and let a second bird
  // collect its actual box of eight tarts at the beach, with or without touch.
  const place = g.mechanics[7][lowSpring][1];
  const picnic = (t) => {
    const bird = g.hiker('cook', 1, 0);
    bird.body = g.avatar(place);
    t.elapsed = 60;
    t.trek.tasks[lowSpring].bits = 9;
    g.wildUse(t, bird, place.id);
    t.elapsed = 300;
    return g.dropSpot(
      t,
      t.drops.find((q) => q.item === 'tarts'),
    );
  };
  const snack = picnic(g.expedition(17999, 'open'));
  const box = g.riverNear(snack.x, snack.z, 10);
  const from = riverAt(box.s - 1.91, box.side + 1.85);
  const angle = g.bearing(from, snack);
  await openTrailSave(pg, 7, from, angle, picnic);
  await turnWalk(pg, [], angle, 0.65);
  await snap('tarts');
  const served = await act('e');
  assert.equal(served.self.holding?.item, 'tarts');
  assert.equal(served.self.holding.n, 8);
  await jump();
  const packed = await advance(pg, 160);
  assert(packed.self.gliding && packed.self.holding?.n === 8);
  await snap('packed');
  const shared = await act('r');
  assert.equal(shared.self.holding?.n, 6);
  await openTrailSave(pg, 7, g.mapStacks[0], 0, (_t, p) => {
    p.hand = g.held('map', 0, 0);
  });
  await act('r');
  await snap('map');
  for (const pair of g.twins) {
    const side = g.bearing(pair, pair.stone);
    const start = g.kitchen.offset(pair, Math.sin(side) * 14, Math.cos(side) * 14);
    await at(start, pair, false);
    await snap(`leaves${pair.i}`);
    const [a, b] = pair.leaves;
    const stock = g.devices[7].find((d) => d.device === 'stock' && d.x === pair.stone.x);
    await trail(pg, stock, g.bearing(start, stock));
    const carrying = await act('e');
    assert.equal(carrying.self.holding?.item, 'stone');
    await trail(pg, a, g.bearing(a, b));
    const placed = await act('q', 600);
    assert.equal(placed.self.holding, null);
    await trail(pg, b, g.bearing(b, a), 0.364);
    const raised = await advance(pg, 640);
    assert.equal(raised.trek.pressedLeaves, 3 * 4 ** pair.i);
    if (!pair.i) await snap('springboard');
    await jump();
    const boosted = await advance(pg, 1530);
    assert(boosted.self.y > raised.self.y + 25, JSON.stringify(boosted.self));
    if (!pair.i) {
      await turnWalk(pg, [], g.bearing(b, a), 0.476);
      await snap('soar');
    }
  }
  await pg.close();
  console.log('Stomp, bank exit, confluence, picnic shore, paper map and all four solo leaf launches passed');
};
