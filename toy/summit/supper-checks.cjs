/* eslint-disable no-await-in-loop -- each game action depends on the last one */
const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');
const { createParty } = require('./rooms.cjs');

const k = g.kitchen;
module.exports = async (browser, url, helpers) => {
  const { args, page, shot, openTrailSave, turnWalk, advance, trail, tap, command, until, walkLive, state } = helpers;
  if (args.includes('supperDuo')) {
    const a = await page(browser, url, 1280, 780);
    await tap(a, 'host');
    await tap(a, 'startTeam.2');
    const host = await until(a, (v) => v.leader && v.panel === 'team' && v.saved === 'done', 'open kitchen');
    const b = await page(browser, url, 390, 844, true);
    await tap(b, 'join');
    await b.locator('#code').fill(host.room);
    await b.locator('form#enterCode button').tap();
    const guest = await until(b, (v) => v.mode === 'live' && v.trek?.day === 7, 'join kitchen');
    await until(a, (v) => v.peers.length === 1, 'room for two');
    const noOrders = '.assignments,.divide,.survey,[data-do^="job."],[data-do^="chart."],[data-do^="split"]';
    assert.equal(await a.locator(noOrders).count(), 0);
    await tap(a, `member.${guest.self.id}`);
    assert.equal(await a.locator(noOrders).count(), 0);
    assert.match(await a.locator('#inside').innerText(), /交出领队/);
    await tap(a, 'close');
    if (guest.panel) await tap(b, 'close');
    await a.keyboard.press('q');
    await until(a, (v) => !v.self.holding, 'put the flare down');
    const desk = g.mapStacks[0];
    const target = k.offset(desk, -0.4, -2);
    const friend = k.offset(desk, 0.94, -4.63);
    await walkLive(a, target, Math.PI);
    await walkLive(b, friend, 0);
    await a.keyboard.press('e');
    await until(a, (v) => v.self.holding?.item === 'map', 'paper copy');
    await until(b, (v) => v.peers[0].holding?.item === 'map', 'see the paper');
    await shot(b, 'm-supper-friend');
    await b.keyboard.press('v');
    await until(b, (v) => v.eye, 'step close');
    await a.keyboard.press('b');
    const showPaper = a.locator('[data-do="mood.7"]');
    assert.match(await showPaper.innerText(), /展开给大家看/);
    await showPaper.click();
    await until(b, (v) => v.peers[0].mood === 7 && !v.reading && v.paperHost === host.self.id, 'see the leader hold the map up');
    await b.waitForTimeout(3850);
    assert.equal((await state(b)).peers[0].mood, 7, 'keep showing the map longer than an ordinary wave');
    await shot(b, 'm-supper-show');
    await b.keyboard.press('v');
    await until(b, (v) => !v.eye, 'return to third person');
    await a.keyboard.press('r');
    await until(a, (v) => v.reading && !v.panel, 'open paper locally');
    assert(!(await state(b)).reading);
    await a.keyboard.press('r');
    await until(a, (v) => v.passTo === guest.self.id && !v.reading, 'hold it out');
    await a.keyboard.press('x');
    await until(a, (v) => !v.self.holding && !v.reading && v.self.mood < 0, 'map left my hand');
    await until(b, (v) => v.self.holding?.item === 'map' && !v.reading && v.peers[0].mood < 0, 'guest receives the same map');
    await b.locator('#tool').tap();
    await until(b, (v) => v.reading && !v.panel, 'touch opens paper');
    assert.equal(await b.locator('#myJob').isVisible(), false);
    assert.equal(await b.locator('#reticle,#receiver,#clue').evaluateAll((els) => els.every((o) => o.hidden)), true);
    await shot(b, 'm-supper-hand');
    await b.locator('#tool').tap();
    await until(b, (v) => !v.reading, 'fold paper');
    const crowd = args.includes('crowdPaper');
    if (crowd) {
      const party = await createParty(url, host.room, 30);
      a.once('close', () => party.forEach((peer) => peer.close()));
      await until(a, (v) => v.peers.length === 31, 'a full audience');
    }
    // Get clear of the parasol and face one another. The other player
    // leaves the stand with the copy we handed over.
    await walkLive(a, k.offset(g.start, 0.5, 4), 0, 0.14);
    await walkLive(b, k.offset(g.start, 0.5, 8.55), Math.PI, 0.15);
    await a.keyboard.press('v');
    await until(a, (v) => v.eye, 'look across the clearing');
    await b.locator('#emoteBtn').tap();
    await b.locator('[data-do="mood.7"]').tap();
    const watching = await until(a, (v) => v.paperHost === guest.self.id && v.peers[0].holding?.item === 'map', 'guest shows the map back');
    if (crowd) {
      assert.equal(watching.peers.length, 31);
      assert(g.distance(watching.self, watching.peers[0]) > 3.32);
      if (args.includes('baseline')) assert(!watching.screen.instancing);
      await a.waitForTimeout(450);
      assert.equal(await a.locator('#reticle').isVisible(), false);
    }
    await shot(a, crowd ? 'supper-crowd-paper' : 'supper-show');
    await b.waitForTimeout(820);
    await b.locator('#emoteBtn').tap();
    const lower = b.locator('[data-do="mood.7"]');
    assert.match(await lower.innerText(), /收起地图/);
    await lower.tap();
    await until(a, (v) => !v.paperHost && v.peers[0].mood < 0 && v.peers[0].holding?.item === 'map', 'hide the sheet but keep the map');
    if (crowd) await shot(a, 'supper-crowd-folded');
    await b.waitForTimeout(820);
    await b.locator('#emoteBtn').tap();
    await lower.tap();
    await until(a, (v) => v.peers[0].mood === 7, 'hold the map up again');
    await walkLive(b, k.offset(g.start, 0.5, 6.44), Math.PI, 0.15);
    await until(a, (v) => v.peers[0].mood < 0 && v.peers[0].holding?.item === 'map', 'walking folds the paper');
    await b.close();
    await a.close();
    console.log('No job board. Showed the map and handed it from a desktop host to a touch guest.');
    if (!args.includes('supper')) return;
  }
  const phone = args.includes('phone');
  const pg = await page(browser, url, ...(phone ? [390, 844, true] : [1366, 788, false]));
  const view = (name) => shot(pg, `${phone ? 'm-' : ''}supper-${name}`);
  const open = async (where, yaw, pitch, setup) => {
    await openTrailSave(pg, 7, where, yaw, setup);
    return turnWalk(pg, [], yaw, pitch);
  };
  const { offset, presses, ladles, springPot, spuds, pantry, wok, sand, packet, launch, shoals, nests, seats, jug } = k;
  const ready = (t) => Object.assign(t.trek.supper, {
      sent: [120, 135, 159, 180],
      mash: 7,
      stir: 255,
      fish: k.sizeWanted(t.seed),
    });
  const end = (t) => {
    ready(t);
    Object.assign(t.trek.supper, { served: 3, built: 7, prints: 7, refill: [214, 223] });
  };
  await open(g.start, 0, 0.3);
  await view('arrival');
  await trail(pg, offset(k.standee, -0.74, -2.31), 0.26, 0.31);
  await view('rack');
  if (phone) await pg.locator('#use').tap({ timeout: 2400 });
  else await command(pg, 'e', 150);
  assert.equal((await state(pg)).self.holding?.item, 'map');
  await view('holding');
  const unfold = async () => {
    if (phone) await pg.locator('#tool').tap({ timeout: 2500 });
    else await pg.keyboard.press('r');
    return advance(pg, 510);
  };
  const reading = await unfold();
  assert(reading.reading && reading.eye && !reading.panel);
  assert.equal(reading.cue, undefined);
  await view('map');
  if (phone) {
    assert((await pg.locator('#joystick').evaluate((e) => Number(getComputedStyle(e).opacity))) < 0.2);
  }
  if (args.includes('paperOnly')) {
    if (phone) {
      await pg.setViewportSize({ width: 320, height: 568 });
      await advance(pg, 500);
      await view('map-small');
      await pg.setViewportSize({ width: 844, height: 390 });
      await advance(pg, 500);
      await view('map-wide');
    }
    return pg.close();
  }
  assert(!(await unfold()).reading);
  if (phone) {
    assert((await pg.locator('#joystick').evaluate((e) => Number(getComputedStyle(e).opacity))) > 0.8);
  }
  await unfold();
  const dropped = await command(pg, 'q', 760);
  assert(!dropped.reading && !dropped.self.holding);
  assert(dropped.drops.some((q) => q[0] === 'map'));
  const campPaper = g.mapStacks[4];
  await open(offset(campPaper, 0, -2.26), 0, 0.27);
  await view('camp');
  await command(pg, 'e', 200);
  const newSheet = await unfold();
  assert.equal(newSheet.self.holding?.n, 4);
  assert(newSheet.reading);
  await view('camp-paper');
  await open(offset(g.beach, 0, 12), Math.PI, 0.29);
  await view('shore');
  await open(offset(sand[1], 0, 3.4), Math.PI, 0.44);
  await view('molds');
  await open(offset(spuds, 0, -7), 0, 0.41);
  await view('mash');
  await open(offset(wok, 0, -8), 0, 0.48);
  await view('wok');
  await open(offset(pantry, 0, -6.5), 0, 0.32);
  await view('packet');
  await open(offset(springPot, 0, 14), Math.PI, 0.5);
  await view('pond');
  await open(offset(g.beach, -1.6, 7), Math.PI, 0.28, ready);
  await view('delivery');
  await open(offset(g.beach, -1.6, 7), Math.PI, 0.28, end);
  await view('party');
  if (args.includes('viewsOnly')) return pg.close();
  const interact = async (key = 'e', ms = 320) => {
    if (!phone) return command(pg, key, ms);
    const id = { e: 'use', r: 'tool', Space: 'jump' }[key];
    await pg.locator(`#${id}`).tap({ timeout: 2800 });
    return advance(pg, ms);
  };
  const walk = (q, yaw = 0, tilt = 0.42) => trail(pg, q, yaw, tilt);
  const face = (q, dx = 0, dz = -2.36) => walk(offset(q, dx, dz), Math.atan2(-dx, -dz));
  let v = await open(offset(spuds, 0, -7), 0, 0.44);
  for (const [i, q] of presses.entries()) {
    v = await walk(q);
    assert.equal(v.trek.supper.mash, 2 ** i - 1);
    v = await interact('Space', 1360);
    assert.equal(v.trek.supper.mash, 2 ** (i + 1) - 1);
  }
  assert(v.trek.supper.sent[0] >= 0);
  await view('mashed');
  await open(offset(wok, 0, -8.6), 0, 0.36, (t) => {
    t.trek.supper.sent[0] = t.elapsed - 17;
    t.trek.supper.mash = 7;
  });
  for (const i of [4, 5, 6, 7, 0, 1, 2, 3]) v = await walk(ladles[i], g.bearing(ladles[i], wok), 0.49);
  v = await advance(pg, 240);
  assert.equal(v.trek.supper.stir, 255);
  assert(v.trek.supper.sent[2] > 0);
  await view('cooked');
  await open(offset(packet, 0, -2.47), 0, 0.31);
  v = await interact();
  assert.equal(v.self.holding?.item, 'broth');
  await face(launch);
  await view('bag');
  v = await interact('r');
  assert(v.trek.supper.sent[1] > 0 && !v.self.holding);
  await view('air');
  await open(offset(springPot, 0, 15), Math.PI, 0.44, (t) => {
    t.trek.supper.sent[1] = 274;
  });
  const n = k.sizeWanted(17999);
  for (const i of [(n + 1) % 3, n]) {
    await walk(shoals[i], Math.PI);
    v = await interact();
    assert.equal(v.self.holding?.n, i);
    await face(springPot, 0, 2.76);
    if (i !== n) await view('mismatch');
    v = await interact('r');
    assert(!v.self.holding);
    assert.equal(v.trek.supper.fish, i === n ? i : -1);
  }
  v = await advance(pg, 240);
  assert(v.trek.supper.sent[3] >= 0);
  await open(offset(g.beach, 0, 11), Math.PI, 0.31, ready);
  for (const i of [1, 0]) {
    await face(nests[i], 0, 2.36);
    v = await interact();
    assert.equal(v.self.holding?.item, k.dishItems[i]);
    if (i === 1) {
      await face(seats[k.plateFor(17999, 0)], 0, 2.89);
      await view('changed');
      v = await interact('r');
      assert.equal(v.trek.supper.served, 0);
      assert.equal(v.self.holding?.item, 'fishpot');
    }
    await face(seats[k.plateFor(17999, i)], 0, 2.74);
    v = await interact(i ? 'r' : 'e');
    assert(!v.self.holding);
    assert(g.hereBit(v.trek.supper.served, i));
  }
  for (const q of sand) {
    await face(q, 0, 2.21);
    v = await interact();
  }
  assert.equal(v.trek.supper.built, 7);
  await walk(offset(sand[2], 3.65, 0), -Math.PI / 2);
  await view('castle');
  await walk(offset(sand[0], -3.65, 0), Math.PI / 2);
  v = await advance(pg, 385);
  assert(k.served(v.trek.supper), JSON.stringify(v.trek.supper));
  await view('prints');
  await face(jug, 0, 2.25);
  v = await interact();
  assert.equal(v.self.holding?.item, 'tea');
  v = await interact('r');
  assert(!v.self.holding && v.self.rush > 0);
  assert.equal(v.trek.supper.served, 3);
  assert.equal(v.trek.supper.prints, 7);
  assert.equal(await pg.locator('.meal-task,.survey,.map-tabs').count(), 0);
  const postcard = async (name) => {
    await interact();
    const img = pg.locator('img.postcard');
    await img.waitFor({ timeout: 2500 });
    assert(await img.evaluate((el) => el.naturalWidth > 360 && el.alt.includes('大海')));
    await view(name);
    await tap(pg, 'close');
  };
  await walk(k.photoSpot, Math.PI);
  await postcard('photo');
  await open(k.photoSpot, Math.PI, 0.21, (t) => {
    end(t);
    t.lit = true;
    t.finish = 170;
    t.trek.docked = true;
    t.trek.marks = 3;
  });
  await postcard('whale');
  console.log('All six island picnic tasks, wrong orders, courier dispatch and shared tea passed');
  await pg.close();
};
