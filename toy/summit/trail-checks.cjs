/* eslint-disable no-await-in-loop -- follow one continuous sequence of player actions */
const assert = require('node:assert/strict');
const { game } = require('./test.cjs');
// Reuse the isolated, muted, Pointer Lock-free browser fixture from verify.cjs.
module.exports = async (
  browser,
  url,
  { args, page, shot, advance, trail, command, at, tap, press, openTrailSave, until, turnWalk, walkLive, state },
) => {
  if (args.includes('stamps')) await stampDuo();
  if (args.includes('takeout')) await liveMeals();
  if (args.includes('shareTarts')) await shareTarts();
  if (args.includes('clues')) await mealChecks();
  if (args.includes('insignia')) await picnic();
  if (args.includes('scout')) await scouting();
  if (args.includes('flight')) await flight();
  if (args.includes('signs')) await signs();
  if (args.includes('album')) await album();
  if (args.includes('inputs')) await contextInputs();
  if (args.includes('relayDuo')) await relayDuo();
  if (args.includes('stroll')) await stroll();
  async function stampDuo() {
    const a = await page(browser, url, 1120, 672);
    await press(a, 'host');
    const seed = await until(a, (v) => v.mode === 'live' && v.panel === 'team', 'opened');
    await press(a, 'close');
    const b = await page(browser, `${url}?room=${seed.room}`, 390, 844, true);
    await b.locator('[data-do=invite]').tap();
    await until(b, (v) => v.mode === 'live', 'guest');
    const q = game.keepsakes[0];
    const one = game.pt(q.x + 3.3, q.z - 1.2);
    const two = game.pt(q.x + 1.1, q.z + 3);
    const initial = await Promise.all([
      walkLive(a, one, game.bearing(one, q) + 0.12, 0.24),
      walkLive(b, two, game.bearing(two, q) - 0.16, 0.24),
    ]);
    for (const v of initial) assert.equal(v.nearby.kind, 'find');
    await Promise.all([shot(a, 'hostBefore'), shot(b, 'guestBefore')]);
    await b.locator('#use').tap();
    for (const pg of [a, b]) {
      const seen = await until(pg, (v) => v.stamps === 1, 'received shared completion');
      assert.notEqual(seen.nearby?.kind, 'find');
      await pg.locator('#imprint .postmark').waitFor({ state: 'visible', timeout: 1600 });
    }
    await a.waitForTimeout(540);
    await Promise.all([shot(a, 'hostStamped'), shot(b, 'guestStamped')]);
    await a.waitForTimeout(2300);
    for (const pg of [a, b]) {
      assert(await pg.locator('#imprint').isHidden());
      await tap(pg, 'menu');
      await tap(pg, 'book');
      await pg.locator('.press.inked').waitFor({ state: 'visible' });
      assert.equal(await pg.locator('.press.inked').count(), 1);
      assert.equal(await pg.locator('.press .postmark').count(), 15);
      const marks = await pg.locator('.press .postmark').evaluateAll((nodes) => nodes.map((n) => {
          const { x, y, width, height } = n.getBoundingClientRect();
          return { x, y, width, height };
        }),);
      console.log('stamp', pg.viewportSize(), marks[0], marks[marks.length - 1]);
      assert(marks.every((m) => m.width < 92 && m.width > 27 && Math.abs(m.width - m.height) < 1));
      assert.match(await pg.locator('.press.inked').innerText(), /浪花螺/);
    }
    await Promise.all([shot(a, 'hostAlbum'), shot(b, 'guestAlbum')]);
    for (const pg of [a, b]) await tap(pg, 'close');
    await tap(a, 'menu');
    await tap(a, 'checkpoint');
    await until(a, (v) => v.saved === 'done', 'checkpoint');
    await b.reload();
    await b.locator('[data-do=resume]').click();
    const restored = await until(b, (v) => v.mode === 'live' && v.stamps === 1, 'rejoin booking');
    assert.equal(restored.room, seed.room);
    assert.equal(restored.self.id, initial[1].self.id);
    assert.notEqual(restored.nearby?.kind, 'find');
    assert(await b.locator('#imprint').isHidden());
    await shot(b, 'returnedGuest');
    await tap(b, 'menu');
    await tap(b, 'book');
    assert.equal(await b.locator('.press.inked').count(), 1);
    await b.close();
    await a.close();
  }
  async function shareTarts() {
    const host = await page(browser, url, 390, 844, true);
    await press(host, 'host');
    const { room } = await until(host, (s) => s.mode === 'live', 'tart party');
    await tap(host, 'close');
    await host.keyboard.press('q');
    const crew = [host];
    for (let i = 0; i < 3; i++) {
      const pg = await page(browser, `${url}?room=${room}`, 660, 390, true);
      await tap(pg, 'invite');
      await until(pg, (s) => s.mode === 'live', 'guest ready');
      crew.push(pg);
    }
    const positions = [game.stalls[2], game.pt(-12, 120), game.pt(-9, 120), game.pt(-7, 122)];
    await Promise.all(crew.map((pg, i) => walkLive(pg, positions[i], Math.PI, 0.34)));
    await host.locator('#use').tap();
    await until(host, (s) => s.cue === 'share' && s.self.holding?.n === 8, 'tray with friends');
    assert.equal(await host.locator('#clue .bird').count(), 4);
    await walkLive(host, game.plates[1]);
    await until(host, (s) => s.cue === 'tarts' && s.nearby?.kind === 'plate', 'table takes priority');
    await walkLive(host, positions[0], Math.PI, 0.36);
    for (let i = 1; i <= 4; i++) {
      await until(host, (s) => s.cue === 'share', 'four tarts icons');
      await host.locator('#tool').tap();
      const v = await until(host, (s) => s.sharedWith === i, `unique diner ${i}`);
      if (i < 4) {
        assert.equal(v.self.holding?.n, 8 - i * 2);
        assert.equal(await host.locator('#clue .resolved').count(), i);
        if (i === 2) await shot(host, 'm-shareFriends');
        await host.waitForTimeout(923);
      }
    }
    for (const pg of crew) {
      const v = await until(pg, (s) => s.earned === 2 && s.sharedWith === 4, 'eight shared between four');
      assert.equal(v.plates, 0);
      assert.equal(v.drops.filter(([item]) => item === 'snout').length, 1);
    }
    await shot(host, 'm-shareSuccess');
    console.log('Four birds shared eight tarts, updated face icons on each pair and earned a single whistle.');
    await Promise.all(crew.map((pg) => pg.close()));
  }
  async function liveMeals() {
    const a = await page(browser, url, 1080, 656);
    await press(a, 'host');
    const live = await until(a, (v) => v.mode === 'live', 'joined');
    await press(a, 'close');
    const b = await page(browser, `${url}?room=${live.room}`, 390, 844, true);
    await b.locator('[data-do=invite]').tap();
    await until(b, (v) => v.mode === 'live', 'phone ready');
    await until(a, (v) => v.peers.length === 1, 'players connected');
    const { stalls, prizes, pt, dinner, baskets } = game;
    if (live.self.holding) await a.keyboard.press('q');
    await until(a, (v) => !v.self.holding, 'host hand free');
    const go = async (pg, q, yaw = 0, pitch = 0.25) => {
      let v;
      for (let n = 0; n < 3; n++) try {
          if (game.distance((await state(pg)).self, q) < 0.65) return;
          await walkLive(pg, q, yaw, pitch);
          return;
        } catch (e) {
          v = e;
        }
      throw v;
    };
    console.log('Both players walking to separate pressure plates');
    await Promise.all([go(a, stalls[4], 0.59, 0.302), go(b, stalls[5], -0.51, 0.314)]);
    await until(b, (v) => v.vote[0] && v.vote[1], 'both standing');
    await shot(b, 'm-livePot');
    await Promise.all([a, b].map((pg) => until(pg, (v) => v.earned === 4, 'pot opened')));
    await shot(a, 'livePotReady');
    console.log('Both plates and shared reward okay, moving to kitchen');
    await Promise.all([go(a, stalls[3], 1.28, 0.21), go(b, pt(7.18, 443.52), -1.15, 0.154)]);
    await a.keyboard.press('e');
    const first = await until(a, (v) => v.self.holding?.item === 'chicken', 'hot dish');
    await shot(a, 'liveTakeout');
    await a.waitForTimeout(1120);
    await a.keyboard.press('x');
    const got = await until(b, (v) => v.self.holding?.item === 'chicken', 'dish handed over to phone');
    assert(Math.abs(first.self.holding.made - got.self.holding.made) < 0.1);
    assert(got.now - got.self.holding.made > 1);
    console.log('handoff, remaining', 22 - got.now + got.self.holding.made);
    await shot(b, 'm-liveHandoff');
    await Promise.all([go(a, pt(42.31, 466.47), 0.6, 0.171), go(b, dinner, 0, 0.25)]);
    await shot(b, 'm-liveServe');
    await b.locator('#use').tap();
    await Promise.all([a, b].map((pg) => until(pg, (v) => v.earned === 12, 'meal delivered')));
    await shot(a, 'liveThanks');
    await go(a, prizes[3], 0.17, 0.32);
    await a.keyboard.press('e');
    await until(a, (v) => v.self.holding?.item === 'snout', 'host got whistle');
    await go(a, baskets[3], 0, 0.19);
    await a.keyboard.press('e');
    await until(b, (v) => v.shipped === 8, 'parcel sent by host');
    await until(a, (v) => v.cue === 'posted', 'local balloon confirmation');
    await b.waitForTimeout(400);
    assert.notEqual((await state(b)).cue, 'posted', 'no pop-up for a distant team');
    await b.waitForTimeout(2710);
    await shot(b, 'm-liveAfterShipping');
    console.log(
      'Both users saw pot opened then the reward from the still hot dish sent away and the satisfied bird remained.',
    );
    await a.close();
    await b.close();
  }
  async function mealChecks() {
    const pg = await page(browser, url, 390, 844, true);
    const load = (q, f) => openTrailSave(pg, -1, q, 0, f);
    await load(game.stalls[3]);
    await turnWalk(pg, [], 0, 0.22);
    for (const width of [390, 320, 412]) {
      await pg.setViewportSize({ width, height: 844 });
      await shot(pg, `m-sign${width}`);
    }

    await load(game.pt(6, 296.5), (t) => {
      for (const i of [4, 5]) {
        const pad = game.stalls[i];
        game.dropAt(
          t,
          game.held(i === 4 ? 'soup' : 'milk', 1, t.elapsed),
          pad,
          pad,
          game.ground(pad.x, pad.z) + 1,
          0.1,
        );
      }
    });
    await turnWalk(pg, [], 0, 0.33);
    const locked = await advance(pg, 3020);
    assert.equal(locked.earned, 0);
    assert.deepEqual(locked.vote, [0, 0]);
    await shot(pg, 'm-weightsOnly');
    await trail(pg, game.stalls[4], 0.56, 0.24);
    const opened = await advance(pg, 2150);
    assert.equal(opened.earned, 4);
    await shot(pg, 'm-weightBird');
    for (const [n, s] of [
      [3, 5],
      [4, 21],
      [4, 127],
    ]) {
      const v = await load(game.summit, (t) => {
        t.need = n;
        t.sent = s;
        t.drafted = s;
      });
      await turnWalk(pg, [], 0, 0.188);
      console.log('mouths', n, s, 'shown', v.need, v.delivered);
      assert.equal(v.delivered, s);
      await shot(pg, `m-sockets${s}`);
    }
    const v = await load(game.dinner, (t, p) => {
      p.hand = game.held('chicken', 1, t.elapsed - 12);
    });
    assert.equal(v.self.holding?.item, 'chicken');
    await turnWalk(pg, [], 0, 0.28);
    await shot(pg, 'm-resumeWarm');
    await pg.locator('#use').tap();
    await until(pg, (item) => item.earned === 8, 'delivered from save');
    await load(game.dinner, (t) => {
      t.drafted = 8;
      t.dishes = 8;
      t.shipped = 8;
    });
    await turnWalk(pg, [], 0, 0.28);
    await shot(pg, 'm-resumeDone');
    await pg.close();
    const wide = await page(browser, url, 1120, 680);
    await openTrailSave(wide, -1, game.stalls[3]);
    await turnWalk(wide, [], 0, 0.22);
    await shot(wide, 'signDesktop');
    await press(wide, 'menu');
    await press(wide, 'gear');
    await press(wide, 'tips');
    await press(wide, 'close');
    await shot(wide, 'signDetailed');

    await openTrailSave(wide, -1, game.pt(6, 296));
    await turnWalk(wide, [], 0, 0.26);
    await shot(wide, 'potDetailed');
    await openTrailSave(wide, -1, game.dinner, 0, (t, p) => {
      p.hand = game.held('chicken', 1, t.elapsed - 7);
    });
    await turnWalk(wide, [], 0, 0.227);
    await shot(wide, 'tableDetailed');
    await command(wide);
    await shot(wide, 'tableDetailedDone');
    await wide.close();
  }
  async function picnic() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 412 : 1120, phone ? 838 : 680, phone);
    await press(pg, 'solo');
    await until(pg, (v) => v.mode === 'solo', 'Started');
    const scene = (name) => shot(pg, (phone ? 'm-' : '') + name);
    const look = (yaw, pitch) => turnWalk(pg, [], yaw, pitch);
    const { stalls, pt, plates, prizes, baskets, dinner, bells } = game;
    const approaching = await trail(pg, pt(game.pearlGoal.x + 1.2, game.pearlGoal.z + 4.6), Math.PI, 0.31);
    assert.equal(approaching.cue, 'pearl');
    await scene('cupApproach');
    await at(pg, game.pearlSpot, 'bead', 0.1, 0.234);
    await scene('pearl');
    await command(pg, 'r', 1000);
    await scene('pearled');
    await at(pg, pt(prizes[0].x - 1.2, prizes[0].z - 1.2), 'carry', 0.28);
    await trail(pg, pt(baskets[0].x + 0.8, baskets[0].z - 4), 0, 0.256);
    assert.equal((await state(pg)).cue, 'ship');
    await scene('basket');
    await at(pg, baskets[0], 'basket');
    await trail(pg, pt(-15, 108), -0.2, 0.255);
    assert.equal((await state(pg)).cue, 'tarts');
    await scene('guests');
    await trail(pg, pt(plates[2].x - 6, plates[2].z + 3), 1.92, 0.24);
    assert.equal((await state(pg)).cue, 'tarts');
    await scene('backTable');
    await at(pg, stalls[2], 'serve', 1.11, 0.42);
    await scene('coat');
    await trail(pg, pt(-17, 111.1), 0, 0.385);
    await scene('tarts');
    await at(pg, plates[1], 'plate', 0, 0.42);
    await scene('served');
    for (const i of [0, 2, 3]) await at(pg, plates[i], 'plate', 0, 0.49);
    await trail(pg, pt(6, 291), 0, 0.25);
    assert.equal((await state(pg)).cue, 'soup');
    await scene('pot');
    await at(pg, stalls[4], 'serve', 0.5, 0.38);
    await scene('soupy');
    await command(pg, 'q');
    await trail(pg, pt(6, 297), 0, 0.433);
    await scene('soupOne');
    await trail(pg, stalls[5], -0.79, 0.3);
    await scene('soupTwo');
    await advance(pg, 2200);
    await scene('soupWin');
    await trail(pg, pt(2, 436), 0.245, 0.26);
    assert.equal((await state(pg)).cue, 'order');
    await scene('cafe');
    await trail(pg, stalls[3], 0, 0.22);
    await scene('kitchen');
    await command(pg);
    await look(1.09, 0.174);
    assert.equal((await state(pg)).cue, 'hot');
    await scene('chicken');
    await trail(pg, pt(22, 449), 0.877, 0.17);
    await scene('chickenMid');
    await trail(pg, pt(36, 459), 0.63, 0.19);
    await scene('approach');
    await trail(pg, dinner, 0, 0.262);
    await scene('dinner');
    if (args.includes('cold')) {
      const fresh = await state(pg);
      const old = fresh.now - fresh.self.holding.made;
      await advance(pg, (19 - old) * 1000);
      assert.equal(await pg.locator('#clue .dial.last').count(), 1);
      await scene('last');
      await advance(pg, 4200);
      const stale = await command(pg);
      assert.equal(stale.self.holding?.item, 'chicken');
      assert.equal(game.hasBit(stale.earned, 3), false);
      assert.equal(stale.cue, 'cold');
      await scene('cold');
      await command(pg, 'r');
      await at(pg, stalls[3], 'serve', 1.04, 0.23);
      await trail(pg, dinner, 0, 0.23);
    }

    let v = await command(pg);
    console.log(v.earned, v.self.holding, v.now);
    assert.equal(v.earned, 15);
    assert.equal(v.self.holding, null);

    await scene('supper');
    await advance(pg, 1440);
    v = await at(pg, prizes[3], 'carry', Math.PI * 0.18, 0.28);
    assert.equal(v.self.holding?.item, 'snout');
    assert.equal(v.self.holding?.n, 3);
    v = await at(pg, baskets[3], 'basket', 0.14, 0.25);
    assert.equal(v.shipped, 9);
    await trail(pg, dinner, 0, 0.273);
    await scene('shipped');
    await at(pg, stalls[3], 'serve', 0.14, 0.22);
    await trail(pg, dinner, 0, 0.273);
    await scene('second');

    await trail(pg, pt(-23, 491), 0.1, 0.24);
    assert.equal((await state(pg)).cue, 'chimes');
    await scene('bells');
    await at(pg, bells[0], 'chime', 0, 0.324);
    await scene('bellStrike');
    assert.equal(await pg.locator('#clue .resolved').count(), 1);
    assert.equal(Number.parseInt(await pg.locator('#clue .dial b').innerText(), 10), game.soloChimeClock);
    await advance(pg, 10500);
    await scene('bellHalf');
    await advance(pg, 11400);
    await scene('bellExpiry');
    assert.equal(await pg.locator('#clue .resolved').count(), 0);
    await command(pg);
    await at(pg, bells[1], 'chime', game.bearing(bells[1], bells[2]), 0.24);
    const struck = await at(pg, bells[2], 'chime', game.bearing(bells[2], prizes[4]), 0.245);
    assert.equal(struck.cue, 'reward');
    assert(game.hasBit(struck.earned, 4));
    assert(await pg.locator('#parcel .snout').isVisible());
    const metres = Number.parseInt(await pg.locator('#parcel b').innerText(), 10);
    assert(Math.abs(game.distance(struck.self, prizes[4]) - metres) < 1);
    await scene('bellsSolved');
    await look(0, 0.24);
    assert(await pg.locator('#parcel').isHidden());
    assert(await pg.locator('#clue .needle').isVisible());
    await advance(pg, 5600);
    assert.equal((await state(pg)).cue, undefined);
    if (args.includes('phone')) console.log('phone ready');

    await trail(pg, pt(19, 582), 0, 0.225);
    await scene('depot');
    await trail(pg, game.picnic, -0.21, 0.217);
    await scene('picnicStart');
    const stale = await command(pg);
    assert.equal(stale.self.mood, 1);
    assert.equal(stale.self.holding?.item, 'chicken');
    await scene('picnicEating');
    await command(pg, 'r');
    await trail(pg, game.summit, 0, 0.171);
    await scene('emptyTower');
    for (const i of [0, 3]) {
      await press(pg, 'team');
      await press(pg, 'warp.5');
      await until(pg, (a) => a.self.z < 596, 'back to depot');
      v = await at(pg, game.parcels[i], 'carry');
      assert.equal(v.self.holding?.item, 'snout');
      assert.equal(v.self.holding?.n, i);
      await trail(pg, game.summit, 0, 0.212);
      await scene(`socket${i}`);
      v = await command(pg);
      assert.equal(v.delivered, i === 0 ? 1 : 9);
      await scene(`installed${i}`);
    }
    v = await command(pg);
    assert(v.lit);
    await advance(pg, 4170);
    await scene('towerOn');

    await pg.close();
  }

  async function signs() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 375 : 1180, phone ? 812 : 720, phone);
    const shotName = (name) => `${phone ? 'm-' : ''}hint-${name}`;
    const atSign = async (name, kind = name) => {
      const v = await state(pg);
      assert.equal(v.cue, kind, JSON.stringify([name, v.nearby, v.self, v.trek.marks]));
      const fit = await pg.locator('#clue').evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.left >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight;
      });
      assert(fit);
      await shot(pg, shotName(name));
    };
    const pads = game.mechanics[7];
    const stock = (i, item) => game.devices[7].find((q) => q.area === i && q.item === item);
    const land = async (q, setup, d = 1.6, yaw = 0) => {
      const target = game.pt(q.x - Math.sin(yaw) * d, q.z - Math.cos(yaw) * d);
      await openTrailSave(pg, 7, target, yaw, setup);
      return advance(pg, 101);
    };
    const ready =
      (item, n = 1) => (t, p) => {
        p.hand = game.held(item, n, t.elapsed);
      };
    await land(pads[0][0], ready('egg', 1));
    await atSign('nest');
    let v = await command(pg);
    assert.equal(v.trek.tasks[0][1], 1);
    await atSign('misplaced', 'nest');
    assert.equal(await pg.locator('#clue .wrong').count(), 1);
    v = await command(pg);
    assert.equal(v.self.holding?.n, 1);
    await land(pads[1][0], ready('stone'), 0.6);
    await atSign('choir');
    await command(pg, 'r', 500);
    await trail(pg, game.pt(pads[1][0].x, pads[1][0].z - 4), 0, 0.22);
    v = await advance(pg, 390);
    assert.equal(v.trek.tasks[1][0], 1);
    await atSign('rock', 'choir');
    await land(pads[2][0], undefined, 5);
    await atSign('flight');
    v = await turnWalk(pg, [pads[2][0]], 0, 0.25);
    assert(game.hasBit(v.trek.tasks[2][0], 0));
    await atSign('flightOne', 'flight');
    assert.equal(await pg.locator('#clue .resolved').count(), 1);
    const chick = pads[3][0];
    await land(chick, undefined, 2, game.bearing(chick, game.hub(7, 3)));
    await atSign('herd');
    await command(pg);
    await atSign('following', 'followBird');
    await trail(pg, game.hub(7, 3), 0, 0.3);
    v = await advance(pg, 510);
    assert.equal(v.trek.tasks[3][0], 1);
    await land(
      pads[4][0],
      (t) => {
        t.trek.tasks[4].state = [5, 2, 1];
      },
      2,
      game.bearing(pads[4][0], game.hub(7, 4)),
    );
    await atSign('sun');
    v = await command(pg);
    assert.equal(v.trek.tasks[4][1], 0);
    await atSign('litPrism', 'sun');
    const pine = stock(5, 'cone');
    await land(pine, undefined, 0);
    await atSign('pitch');
    await command(pg);
    await atSign('aim', 'pitch');
    assert.equal(await pg.locator('#clue .selected').count(), 1);
    v = await command(pg, 'r', 1200);
    assert.equal(v.trek.tasks[5][0], 1);
    await land(
      pads[6][1],
      (t, p) => {
        p.hand = game.held(game.drinks[game.wantsOf(t, 6)[1]], 1, t.elapsed);
      },
      2.45,
    );
    await atSign('picnic');
    v = await command(pg);
    assert(v.trek.tasks[6][2] >= 0 && !v.self.holding);
    await atSign('seated', 'picnic');
    await land(
      pads[7][3],
      (t) => {
        t.trek.tasks[7].bits = 3;
      },
      2,
    );
    await atSign('flow');
    assert.equal(await pg.locator('#clue .selected').count(), 2);
    v = await command(pg);
    assert.equal(v.trek.tasks[7][0], 10);
    await atSign('flowAfter', 'flow');
    await land(pads[13][0], ready('ember'));
    await atSign('fire');
    await command(pg);
    await advance(pg, 1660);
    await atSign('litLantern', 'fire');
    assert.equal(await pg.locator('#clue .resolved').count(), 1);
    await advance(pg, 60000);
    assert.equal(await pg.locator('#clue .resolved').count(), 0);
    await land(game.peak, ready('snout', 8));
    await atSign('summit');
    v = await command(pg);
    assert(v.trek.docked);
    await atSign('docked', 'summit');
    await advance(pg, 5100);
    assert.equal((await state(pg)).cue, undefined);
    await pg.close();
    console.log(
      'Nine island activities: recovery from mistakes, persistent weights, returns, aim, interactions and timeout passed.',
    );
  }
  // With no captions over the world, every stamp must still be visible
  // from the path, register once, and persist through a real reload.
  async function readGuide(pg, open, name) {
    await tap(pg, 'menu');
    await tap(pg, 'help');
    const guide = pg.locator('.route-guide');
    const text = await guide.innerText();
    assert.match(text, open ? /环山原野/ : /灯塔短线/);
    assert.doesNotMatch(text, open ? /纪念戳|穿山长途/ : /追风果|穿山长途/);
    assert.equal(await guide.locator('.trip-art').count(), 3);
    assert(await guide.evaluate((el) => el.scrollWidth === el.clientWidth));
    await shot(pg, name);
    await tap(pg, 'close');
  }

  async function album() {
    const touch = args.includes('phone');
    const side = args.includes('side');
    const pg = await page(browser, url, ...(touch ? (side ? [844, 390, true] : [390, 844, true]) : [1216, 706, false]));
    await press(pg, 'solo');
    await until(pg, (v) => v.mode === 'solo', 'short island');
    if (args.includes('less')) for (const id of ['menu', 'gear', 'motion', 'close']) await tap(pg, id);
    await readGuide(pg, false, touch ? 'm-guide' : 'guide');
    const inspect = async (i, earned) => {
      const key = pg.locator(`[data-do="seal.${i}"].stampDetail`);
      if (touch) await key.tap();
      else await key.click();
      const card = pg.locator('.stampNote');
      await card.waitFor();
      assert.equal(await key.getAttribute('aria-expanded'), 'true');
      assert.equal(await card.locator('span').innerText(), game.keepsakes[i].hint);
      if (earned) assert.equal(await card.locator('strong').innerText(), game.keepsakes[i].name);
      else assert.match(await card.innerText(), /待盖/);
      assert(
        await card.evaluate((el) => {
          const { left, right, top, bottom } = el.getBoundingClientRect();
          const sheet = document.getElementById('inside').getBoundingClientRect();
          return (
            left >= 0 &&
            right <= window.innerWidth + 1 &&
            top >= sheet.top - 1 &&
            bottom <= sheet.bottom + 1 &&
            el.scrollWidth === el.clientWidth
          );
        }),
      );
      await shot(pg, `${side ? 'side' : touch ? 'touch' : 'desk'}Seal${i}`);
      if (touch) await card.locator('.sealClose').tap();
      else await card.locator('.sealClose').click();
      assert.equal(await key.getAttribute('aria-expanded'), 'false');
      assert.equal(await card.count(), 0);
    };
    await tap(pg, 'menu');
    await tap(pg, 'book');
    await inspect(3, false);
    await tap(pg, 'close');
    const all = [];
    for (const [i, q] of game.keepsakes.entries()) {
      const stop =
        Array.from({ length: 24 }, (_, j) => ({
          x: q.x + 3.5 * Math.sin((j * Math.PI) / 12),
          z: q.z - 3.5 * Math.cos((j * Math.PI) / 12),
        })).find((v) => game.free(v.x, v.z) && Math.abs(game.ground(v.x, v.z) - game.ground(q.x, q.z)) < 0.9) ?? q;
      const v = await trail(pg, stop, game.bearing(stop, q) - 0.13, 0.244);
      assert.equal(v.nearby?.kind, 'find');
      assert.equal(v.nearby?.index, i);
      if (!i) await shot(pg, side ? 'stampSideBefore' : 'stampDeskBefore');
      if (touch) await pg.locator('#use').tap();
      else await pg.keyboard.press('e');
      const r = await advance(pg, 220);
      assert.equal(r.stamps, i + 1);
      assert(r.imprint);
      assert.notEqual(r.nearby?.kind, 'find');
      if (args.includes('less')) assert(await pg.locator('#imprint.still').isVisible());
      const glyph = await pg.locator('#imprint .postmark').innerHTML();
      assert(!all.includes(glyph));
      all.push(glyph);
      if (!i || i === 14) await shot(pg, side ? `stampSidePress${i}` : `stampDeskPress${i}`);
      assert(!(await advance(pg, 3100)).imprint);
      await shot(pg, (side ? 'stampSide' : 'stampDesk') + i);
    }
    assert.equal(all.length, 15);
    await tap(pg, 'menu');
    await tap(pg, 'checkpoint');
    await until(pg, (v) => v.saved === 'done', 'saved all');
    await tap(pg, 'book');
    await pg.locator('.press.inked').last().waitFor({ state: 'visible' });
    assert.equal(await pg.locator('.press.inked').count(), 15);
    await shot(pg, side ? 'sideAlbum' : touch ? 'touchAlbum' : 'completeAlbum');
    await inspect(0, true);
    await inspect(14, true);
    await pg.reload();
    await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
    await tap(pg, 'saves');
    await tap(pg, 'continue.0');
    await until(pg, (v) => v.mode === 'solo' && v.stamps === 15, 'restored album');
    assert(await pg.locator('#imprint').isHidden());
    await tap(pg, 'menu');
    await tap(pg, 'book');
    assert.equal(await pg.locator('.press.inked').count(), 15);
    await pg.setViewportSize({ width: 344, height: 668 });
    await inspect(7, true);
    await pg.locator('.press.inked').last().scrollIntoViewIfNeeded();
    assert(
      !(await pg
        .locator('.album .press')
        .evaluateAll((seals) => seals.some(
            (seal) => seal.querySelector('.icon').getBoundingClientRect().bottom >
              seal.querySelector('figcaption').getBoundingClientRect().top + 5,
          ),)),
    );
    await shot(pg, side ? 'sideNarrow' : 'narrowAll');
    console.log('All 15 distinct imprints, persistence and album fit passed.');
    await pg.close();
  }
  async function contextInputs() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 390 : 1180, phone ? 844 : 720, phone);
    const view = (name) => shot(pg, (phone ? 'm-' : '') + name);
    const load = async (day, q, setup) => {
      await openTrailSave(pg, day, q, 0, setup);
      return advance(pg, 87);
    };
    const { width, height } = pg.viewportSize();
    for (const [x, y] of phone
      ? [
          [320, 568],
          [844, 390],
          [390, 844],
        ]
      : [[width, height]]) {
      await pg.setViewportSize({ width: x, height: y });
      await load(-1, game.keepsakes[9], (t, p) => {
        p.hand = game.held('chicken', 1, t.elapsed - 15);
      });
      const stamped = await command(pg, 'e', 450);
      assert(stamped.imprint);
      assert.equal(stamped.cue, 'hot');
      assert.equal(stamped.self.holding.item, 'chicken');
      assert(await pg.locator('#imprint.timed').isVisible());
      assert(await pg.locator('#clue .dial').isVisible());
      const stampGap = await pg.evaluate(() => {
        const a = document.querySelector('#imprint .seal').getBoundingClientRect();
        const b = document.getElementById('clue').getBoundingClientRect();
        return [a.top - b.bottom, window.innerHeight - a.bottom, a.height, b.height, a.top, b.top];
      });
      console.log('stamp/timer', x, stampGap);
      await view(`stampTimer${x}`);
      assert(stampGap[0] > 0 && stampGap[1] > 0, JSON.stringify(stampGap));
    }
    await load(-1, game.pt(45, 465.9), (t, p) => {
      p.hand = game.held('chicken', 1, t.elapsed - 17);
    });
    let v = await command(pg, 'q', 511);
    assert(!v.self.holding);
    assert.equal(v.cue, 'hot');
    assert(Number.parseInt(await pg.locator('#clue .dial b').innerText(), 10) <= 5);
    await view('droppedHot');
    v = await advance(pg, 5700);
    assert.equal(v.cue, 'cold');
    assert.equal(await pg.locator('#use .cold').count(), 1);
    await view('droppedCold');
    v = await command(pg);
    assert.equal(v.cue, 'cold');
    assert(v.now - v.self.holding.made > 22);
    assert.equal(v.earned, 0);
    v = await load(-1, game.pt(-8, 8), (t, p) => {
      p.hand = game.held('pearl', 1, t.elapsed);
    });
    assert.equal(await pg.locator('#clue .resolved').count(), 0);
    await pg.keyboard.down('q');
    v = await advance(pg, 1450);
    assert.equal(v.power, 1);
    assert.equal(await pg.locator('#clue .resolved').count(), 1);
    await view('aimCharge');
    if (phone) await pg.locator('#tool').tap();
    else await pg.keyboard.press('r');
    v = await advance(pg, 1510);
    assert.equal(v.earned, 1);
    assert(v.power < 0);
    await pg.keyboard.up('q');
    assert(!(await advance(pg, 83)).toast);
    await load(-1, game.plates[0], (t, p) => {
      p.hand = game.held('tarts', 8, t.elapsed);
    });
    assert.equal(await pg.locator('#tool .portion').innerText(), '8');
    assert.equal(await pg.locator('#tool .serve').count(), 1);
    await view('tartTable');
    v = await command(pg, 'r');
    assert.equal(v.plates, 1);
    assert.equal(v.self.holding.n, 6);
    assert.equal(await pg.locator('#tool .portion').innerText(), '6');
    await view('tartShare');
    await load(-1, game.summit);
    assert(await pg.locator('#use').isHidden());
    await view('noWhistle');
    v = await command(pg);
    assert(!v.lit && !v.toast);
    const mirror = game.mechanics[7][4][0];
    for (const which of ['egg', 'ember']) {
      const near = game.pt(mirror.x, mirror.z - 1.7);
      const x = await load(7, near, (t, p) => {
        p.hand = game.held(which, 1, t.elapsed);
      });
      assert.equal(x.nearby.kind, 'wild');
      assert.equal(await pg.locator('#tool').isDisabled(), which === 'ember');
      const y = await command(pg, 'r');
      assert.deepEqual(y.trek.tasks[4], x.trek.tasks[4]);
      if (which === 'ember') assert.equal(y.self.holding.item, 'ember');
      else assert(!y.self.holding);
    }
    const table = game.mechanics[7][6][0];
    await load(7, game.pt(table.x, table.z - 1.75), (t) => {
      t.trek.tasks[6].state[0] = (game.wantsOf(t, 6)[0] + 1) % 3;
    });
    const item = await pg.locator('#use .trip-art').getAttribute('class');
    await view('wrongCup');
    v = await command(pg);
    assert(item.split(' ').includes(v.self.holding.item));
    const dropCup = async () => {
      assert.equal(await pg.locator('#tool .eat').count(), 0);
      if (phone) await pg.locator('#tool').tap();
      else await pg.keyboard.press('r');
      return advance(pg, 483);
    };
    v = await dropCup();
    assert(!v.self.holding);
    assert(v.trek.tasks[6][1] >= 0);
    await load(7, game.pt(table.x, table.z - 1.75), (t, p) => {
      const right = game.wantsOf(t, 6)[0];
      t.trek.tasks[6].state[0] = (right + 1) % 3;
      p.hand = game.held(game.drinks[right], 1, t.elapsed);
    });
    assert.equal(await pg.locator('#use .exchange').count(), 1);
    v = await dropCup();
    assert.equal(v.self.holding.item, game.drinks[(v.trek.tasks[6][1] + 1) % 3]);
    await load(-1, game.cableSend[0], (t, p) => {
      p.hand = game.held('juice', 1, t.elapsed);
    });
    assert.equal(await pg.locator('#tool .basket').count(), 1);
    await view('loadCup');
    v = await dropCup();
    assert(!v.self.holding && v.rails[0] === 1);
    await load(-1, game.callers[0], (t, p) => {
      const right = game.preferences(t.seed)[0];
      t.tables[0] = (right + 2) % 3;
      p.hand = game.held(game.drinks[right], 1, t.elapsed);
    });
    assert.equal(await pg.locator('#use .exchange').count(), 1);
    await view('swapCup');
    v = await dropCup();
    assert.equal(v.tables[0], v.ticket[0]);
    assert.equal(v.self.holding.item, game.drinks[(v.ticket[0] + 2) % 3]);
    console.log(
      'Clock while dropped, cold pickup, Q/R combined throw, plating, gated beacon, held items and actual cup identity passed.',
    );
    await pg.close();
  }
  async function scouting() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 390 : 1280, phone ? 844 : 780, phone);
    const view = (name) => shot(pg, (phone ? 'm-' : '') + name);
    await tap(pg, 'solo');
    await tap(pg, 'startWalk.2');
    await until(pg, (v) => v.trek?.day === 7 && v.saved === 'done', 'start');
    await view('fieldStart');
    await readGuide(pg, true, phone ? 'm-guideOpen' : 'guideOpen');
    await tap(pg, 'team');
    await until(pg, (v) => v.panel === 'camps', 'chart');
    assert.equal(await pg.locator('.survey-pin').count(), 24);
    const testPins = async () => {
      const checks = await pg.locator('.survey-pin').evaluateAll((buttons) => buttons.map((b) => {
          const rect = b.getBoundingClientRect();
          const x = rect.x + rect.width / 2;
          const y = rect.y + rect.height / 2;
          const target = document.elementFromPoint(x, y)?.closest('button');
          return [b.dataset.do, target?.dataset.do, rect.width, x, y];
        }),);
      console.log(
        'map',
        pg.viewportSize(),
        checks[0],
        checks.filter(([q, k]) => k && k !== q),
      );
      for (const [q, k] of checks) if (k) assert.equal(q, k);
    };
    await testPins();
    const pin = async (i) => {
      const q = pg.locator(`[data-do="chart.${i}"]`);
      if (phone) await q.tap({ timeout: 3200 });
      else await q.click({ timeout: 3200 });
      assert.equal(await q.getAttribute('aria-pressed'), 'true');
      assert.match(
        await pg.locator('.survey-note strong').innerText(),
        new RegExp(game.stopTitles[i < 18 ? i + 7 : i - 17]),
      );
    };
    await pin(0);
    assert.equal(await pg.locator('.survey-note [data-do^="warp"]').count(), 0);
    await view('fieldMapEarly');
    if (phone) {
      await pg.setViewportSize({ width: 320, height: 568 });
      await testPins();
      await pin(1);
      await view('mapSmall');
      await pg.setViewportSize({ width: 844, height: 390 });
      await testPins();
      await pin(23);
      await view('mapSide');
      await pg.setViewportSize({ width: 390, height: 844 });
    }
    await tap(pg, 'close');
    const [a, b, c] = game.chases[0].points;
    for (const [i, q] of [game.pt(0, a.z), b, c].entries()) {
      const dir = game.bearing(q, [b, c, game.sites[0]][i]);
      const v = await trail(pg, q, dir, 0.23);
      assert.equal(v.trek.relays?.[0]?.[0], i + 1, JSON.stringify(v.trek.relays));
      await view(`fieldRelay${i}`);
    }
    let v = await advance(pg, 880);
    assert(v.self.rush > 5 && v.drops.some((q) => q[0] === 'juice'));
    v = await command(pg);
    assert.equal(v.self.holding?.item, 'juice');
    v = await command(pg, 'r');
    assert(!v.self.holding);
    await trail(pg, game.stopPoints[7], 0, 0.23);
    await view('fieldHatchery');
    await tap(pg, 'team');
    await pin(0);
    assert.equal(await pg.locator('.survey-pin.visited .eggs').count(), 1);
    assert.equal(await pg.locator('.survey-note .eggs').count(), 1);
    await view('fieldMapNest');
    await tap(pg, 'close');
    const eggs = game.devices[7].filter((d) => d.area === 0 && d.item === 'egg');
    for (const [i, d] of eggs.entries()) {
      await trail(pg, d, game.bearing(d, game.sites[0]), 0.44);
      v = await command(pg);
      assert.equal(v.self.holding?.item, 'egg');
      assert.equal(v.self.holding.n, i);
      const nest = game.mechanics[7][0][i];
      await trail(pg, nest, 0, 0.36);
      await view(`fieldNest${i}`);
      v = await command(pg);
      assert(!v.self.holding);
    }
    assert.equal(v.trek.marks, 1);
    await trail(pg, game.pt(game.sites[0].x, game.sites[0].z - 9), 0, 0.26);
    await advance(pg, 2300);
    await view('fieldBloom');
    const bud = game.hub(7, 0);
    const back = game.pt(game.sites[0].x - 12, game.sites[0].z - 47);
    await trail(pg, back, game.bearing(back, bud), 0.182);
    await view('fieldReturn');
    await trail(pg, game.pt(game.sites[0].x, game.sites[0].z - 9), 0, 0.26);
    await tap(pg, 'team');
    await pin(0);
    assert.equal(await pg.locator('.survey-pin.done').count(), 1);
    assert.equal(await pg.locator('.survey-note [data-do="warp.7"]').count(), 1);
    assert.match(await pg.locator('.whistle-note').innerText(), /白花/);
    await view('fieldMapDone');
    await pg.locator('.survey-note [data-do="warp.7"]').click();
    v = await until(pg, (q) => !q.panel && game.distance(q.self, game.stopPoints[7]) < 2, 'return to marked nest');
    assert.equal(v.trek.marks, 1);
    await trail(pg, bud, 0, 0.28);
    v = await command(pg);
    assert.equal(v.self.holding?.item, 'snout');
    await trail(pg, game.pt(bud.x + 9, bud.z - 9), 0, 0.26);
    v = await command(pg, 'q', 1500);
    assert(!v.self.holding);
    await tap(pg, 'team');
    await pin(0);
    assert.match(await pg.locator('.whistle-note').innerText(), /唤回/);
    await view('fieldRecallMap');
    await tap(pg, 'close');
    v = await trail(pg, bud, 0, 0.28);
    assert.equal(v.cue, 'recall');
    await view('fieldRecall');
    v = await command(pg);
    assert.equal(v.self.holding?.item, 'snout');
    await tap(pg, 'team');
    await pin(0);
    assert.match(await pg.locator('.whistle-note').innerText(), /在你手上/);
    console.log(
      'Map selection and return, winged fruit, shared gust, real pickup, both eggs, dropped whistle + recall passed.',
    );
    await pg.close();
  }
  async function flight() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 390 : 1280, phone ? 844 : 780, phone);
    const view = (name) => shot(pg, (phone ? 'm-' : '') + name);
    await openTrailSave(pg, 7, { x: game.peak.x, z: game.peak.z - 1.7 }, 0, (t) => {
      t.trek.docked = true;
      t.trek.marks = 3;
    });
    await view('peakFire');
    let v = await command(pg);
    assert(v.lit, 'host lit the beacon');
    const start = v.now;
    for (const [i, t] of [2.6, 5.6, 8, 11.7].entries()) {
      v = await advance(pg, Math.max(0, t + start - (await state(pg)).now) * 1000);
      await view(`peakArrival${i}`);
    }
    v = await command(pg);
    assert.equal(v.self.ride, 3);
    for (const [i, t] of [13, 41, 64, 104, 148].entries()) {
      const { now } = await state(pg);
      v = await advance(pg, Math.max(0, t + start - now) * 1000);
      assert.equal(v.self.ride, 3);
      assert(v.self.y > v.support + 17);
      for (let j = 0; j < 12; j++) await advance(pg, 27);
      await view(`peakFlight${i}`);
    }
    v = await command(pg, 'Space');
    assert(!v.self.ride);
    await tap(pg, 'menu');
    await tap(pg, 'reset');
    assert.match(await pg.locator('#inside').innerText(), new RegExp(game.stopTitles[0]));
    await tap(pg, 'again');
    await until(pg, (s) => !s.lit && s.trek?.day === 7, 'new island after landing');
    console.log('Summoned, boarded, flew the whole circuit, leapt off and started another walk.');
    await pg.close();
  }
  // A real local WebSocket room, two viewport sizes. Only the server
  // decides who touched the fruit and which nest contains an egg.
  async function relayDuo() {
    const a = await page(browser, url, 1200, 720);
    await tap(a, 'host');
    await tap(a, 'startTeam.2');
    const room = await until(
      a,
      (v) => v.leader && v.trek?.day === 7 && v.panel === 'team' && v.saved === 'done',
      'open room',
    );
    const b = await page(browser, url, 390, 844, true);
    await tap(b, 'join');
    await b.locator('input#code').fill(room.room);
    await b.locator('form#enterCode button').click();
    const guest = await until(b, (v) => v.mode === 'live' && v.trek?.day === 7, 'second hiker');
    await until(a, (v) => v.peers.length === 1, 'joined');
    await tap(a, `member.${guest.self.id}`);
    assert.equal(await a.locator('.assignments .trip-art').count(), 19);
    await shot(a, 'crewMissions');
    await tap(a, `job.0.${guest.self.id}`);
    await until(b, (v) => v.self.job === 0, 'egg duty');
    assert(await b.locator('#myJob .eggs').isVisible());
    await tap(a, 'close');
    await a.keyboard.press('q');
    await until(a, (v) => !v.self.holding, 'set flare down');
    const [p0, p1, p2] = game.chases[0].points;
    const both = async (fn, msg) => Promise.all([a, b].map((pg) => until(pg, fn, msg)));
    await walkLive(a, p0, game.bearing(p0, p1));
    await both((v) => v.trek.relays?.[0]?.[0] === 1, 'first fruit');
    await shot(b, 'm-friendFruit');
    await walkLive(b, p1, game.bearing(p1, p2));
    await both((v) => v.trek.relays?.[0]?.[0] === 2, 'teammate fruit');
    await shot(a, 'friendReturn');
    await walkLive(a, p2, game.bearing(p2, game.sites[0]));
    await both(
      (v) => v.trek.relays?.[0]?.[0] === 3 && v.drops.filter((q) => q[0] === 'juice').length === 1 && v.self.rush > 5,
      'shared gust and fruit',
    );
    await shot(a, 'friendBoost');
    const eggs = game.devices[7].filter((d) => d.area === 0 && d.item === 'egg');
    const close = async (pg, target, yaw) => {
      const v = await state(pg);
      const stand = game.footing(target, game.bearing(target, v.self));
      assert(stand && game.distance(stand, target) < 2.6);
      return walkLive(pg, stand, yaw, 0.32);
    };
    const home = game.hub(7, 0);
    await Promise.all(
      [a, b].map(async (pg, i) => {
        const d = eggs[i];
        await close(pg, d, game.bearing(d, home));
        await pg.keyboard.press('e');
        await until(pg, (v) => v.self.holding?.item === 'egg' && v.self.holding.n === i, 'my egg');
        await close(pg, game.mechanics[7][0][i], i === 0 ? 1.24 : -1.24);
      }),
    );
    await shot(b, 'm-friendEgg');
    await Promise.all([a.keyboard.press('e'), b.keyboard.press('e')]);
    await both(
      (v) => v.trek.marks === 1 && v.drops.filter((q) => q[0] === 'snout').length === 1,
      'two eggs, one whistle',
    );
    await Promise.all([walkLive(a, game.pt(home.x, home.z - 14), 0, 0.24), walkLive(b, home, Math.PI, 0.22)]);
    await shot(a, 'friendsNest');
    await b.keyboard.press('e');
    await both((v) => !v.drops.some((q) => q[0] === 'snout'), 'whistle carried');
    await until(a, (v) => v.peers[0].holding?.item === 'snout', 'guest has the whistle');
    await tap(a, 'team');
    await shot(a, 'friendList');
    console.log('WS host + guest shared a gust, carried different eggs, one flowering, one whistle held by guest.');
    await a.close();
    await b.close();
  }
  // Replay a continuous climb with simulated keyboard input and real GPU
  // frames. Sample the scenery cache over a round trip, not a teleport.
  async function stroll() {
    const phone = args.includes('phone');
    const pg = await page(browser, url, phone ? 390 : 1280, phone ? 844 : 780, phone);
    await tap(pg, 'solo');
    await tap(pg, 'startWalk.2');
    await until(pg, (v) => v.trek?.day === 7 && v.saved === 'done', 'walk started');
    for (let i = 0; i < 55; i++) await advance(pg, 34);
    const origin = (await state(pg)).screen;
    const route = [0, 8, 33, 42, 44];
    const samples = [];
    const cost = [];
    const pass = async (id, back) => {
      const pts = game.paths[id].slice();
      if (back) pts.reverse();
      const checkpoints = [pts.slice(0, Math.ceil(pts.length / 2)), pts.slice(Math.ceil(pts.length / 2))];
      for (const [half, list] of checkpoints.entries()) {
        const stats = await pg.evaluate((points) => {
          const read = () => JSON.parse(window.render_game_to_text());
          const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
          const rotate = (v, yaw, pitch) => {
            const unit = Math.max(340, Math.min(window.innerWidth, window.innerHeight, 900)) / 2.73;
            window.simulateLook((yaw - v.yaw) * unit, (pitch - v.pitch) * (unit / 0.789));
          };
          const views = [];
          const delays = [];
          const frame = (ms) => {
            const start = performance.now();
            window.advanceTime(ms);
            delays.push(performance.now() - start);
            const v = read();
            const { calls, triangles, textures, geometries } = v.screen;
            views.push([calls, triangles, textures, geometries]);
            return v;
          };
          let v = read();
          key('ShiftLeft', true);
          key('KeyW', true);
          for (const p of points) {
            let tries = 0;
            for (;;) {
              const dx = p.x - v.self.x;
              const dz = p.z - v.self.z;
              const d = Math.hypot(dx, dz);
              if (d < 1.4) break;
              rotate(v, Math.atan2(dx, dz), 0.21);
              v = frame(Math.min(417, d * 137));
              if (++tries > 26) throw Error(JSON.stringify({ target: p, self: v.self, d }));
            }
          }
          key('KeyW', false);
          key('ShiftLeft', false);
          v = frame(330);
          return { samples: views, cost: delays, self: v.self };
        }, list);
        assert(game.distance(stats.self, list.at(-1)) < 2.6, `stayed on trail ${id}`);
        samples.push(...stats.samples);
        cost.push(...stats.cost);
        const tag = `${(phone ? 'm-' : '') + (back ? 'return' : 'walk') + id}-${half}`;
        if (!back) await shot(pg, tag);
        console.log('climb', tag, Math.round(stats.self.distance), stats.samples.at(-1));
      }
    };
    for (const id of route) await pass(id, false);
    assert(game.distance((await state(pg)).self, game.peak) < 2.6);
    for (const id of route.reverse()) await pass(id, true);
    for (let i = 0; i < 35; i++) await advance(pg, 34);
    const end = await state(pg);
    assert(game.distance(end.self, game.nodes[24]) < 2.7);
    const peak = [0, 1, 2, 3].map((i) => Math.max(...samples.map((q) => q[i])));
    const med = (p) => Math.round(cost[Math.floor(cost.length * p)] * 10) / 10;
    cost.sort((a, b) => a - b);
    console.log(
      'Coast-summit-coast',
      JSON.stringify({
        metres: end.self.distance,
        samples: samples.length,
        peaks: peak,
        p50: med(0.5),
        p95: med(0.95),
        p99: med(0.99),
        end: end.screen,
      }),
    );
    // The first trip can warm shader and object caches. Keep some room
    // for trail tiles around the boundary, never retain a whole climb.
    assert(end.screen.geometries < origin.geometries + 140, JSON.stringify({ origin, end: end.screen }));
    assert(end.screen.textures <= origin.textures + 4);
    await pg.close();
  }
};
