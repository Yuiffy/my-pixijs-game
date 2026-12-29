// Normal keyboard and mouse gestures, with deterministic time from verify.cjs.
// No teleport, invulnerability or bypass of locks or prop collisions.
const assert = require("node:assert/strict");
const takeEvening = require("./hours-check.cjs");
const meetAtTable = require("./beforeLin-check.cjs");
const { serial } = require("./browser-check.cjs");

module.exports = async ({ page, go, step, state, start, press, shot, look, toward, door }) => {
  const story = async () => (await state()).story;
  const chapter = async (key) => assert.equal((await story()).chapter, key);
  const through = async (x, z, ms) => {
    await toward(x, z);
    await page.keyboard.down("w");
    await step(ms);
    await page.keyboard.up("w");
  };
  const path = async (points, speed = "Shift") => {
    await serial(points, ([x, z]) => go(x, z, speed));
  };
  async function followUntil(test, ms, left) {
    if (!(await test())) return;
    assert(left > 0, "The chase failed to finish within the expected time");
    await step(ms);
    await followUntil(test, ms, left - 1);
  }
  async function home(second) {
    await step(2270);
    await chapter(second ? "second" : "feast");
    await shot(second ? "woke" : "bed");
    await look(0, -0.13);
    await shot(second ? "invitation" : "flat");
    if (process.env.LIFE) {
      if (!second) {
        await press("Tab");
        assert((await story()).messages.includes("landlord"));
        await press("r");
        assert.equal((await story()).phrase, "landlord");
        await press("Tab");
        await path(
          [
            [100, 2.45],
            [97.45, 2.45],
            [97.45, 2.662],
          ],
          "",
        );
        await toward(96.712, 2.662, -0.56);
        assert.equal((await state()).nearby?.kind, "sink");
        await press("e");
        await step(1060);
        await shot("splash");
        assert((await story()).homeLife.sink > 1.7);
        await step(2300);
        assert.equal((await story()).homeLife.sink, 0);
        await go(97.45, 1.8);
        await toward(96.864, 1.779, -0.84);
        assert.equal((await state()).nearby?.kind, "washer");
        await press("e");
        await step(3200);
        assert((await story()).homeLife.washer > 8);
        assert.equal((await state()).nearby, null);
        await shot("drum");
        await step(5700);
        await shot("drain");
        await path(
          [
            [97.45, 2.45],
            [100, 2.45],
          ],
          "",
        );
      } else {
        await go(100, 3.81);
        await toward(98.862, 4.565, -0.13);
        assert.equal((await state()).nearby?.kind, "umbrella");
        await shot("hook");
        await press("e");
        await step(800);
        assert((await story()).packed);
        await shot("pickUp");
      }
    }
    await go(100, 4.23);
    if (process.env.PHONE_INPUT) {
      assert.equal((await state()).nearby?.kind, "portal");
      await press("Tab");
      await press("e");
      await step(395);
      assert((await story()).phone);
      assert(!(await story()).doors[0].open, "E opened the apartment door through the phone");
      assert.equal((await state()).nearby, null);
      await press("Tab");
      assert.equal((await state()).nearby?.kind, "portal");
    }
    if (process.env.PHONE_INPUT && second) {
      // With the lock stubbed, click(x,y) would also turn the camera.
      await page.mouse.down();
      await page.mouse.up();
      await step(380);
    } else await door();
    assert((await story()).doors[0].open);
    if (second) assert((await story()).packed);
    await go(100, 8.7);
    if (!second) await shot("hall");
    if (second) {
      await step(2200);
      assert((await story()).messages.includes("one"));
      await press("Tab");
      await shot("phone");
      await page.mouse.wheel(0, -120);
      await step(51);
      await press("r");
      assert.equal((await story()).phrase, "home");
      const note = await page.locator("#messages .focus img").evaluate(async img => {
        await img.decode();
        const frame = img.closest("#messages").getBoundingClientRect();
        const rect = img.getBoundingClientRect();
        return [img.naturalWidth, img.naturalHeight, rect.y >= frame.y && rect.bottom <= frame.bottom];
      });
      assert.deepEqual(note, [432, 324, true]);
      assert.equal(await page.locator("#messages > div").count(), (await story()).messages.length);
      await shot("firstPhoto");
      assert.equal((await story()).extraCalls ?? 0, 0);
      await press("Tab");
      if (process.env.REPEAT) {
        await press("Tab");
        await press("r");
        assert.equal((await story()).extraCalls, 1);
        await press("Tab");
      }
    }
    const side = second ? 102.55 : 97.45;
    const listen = second && process.env.QUIET_CROSSING;
    await path([[100, 16.1], [side, 16.1]]);
    await path([[side, 24.9], [100, 24.9]], listen ? "q" : "Shift");
    if (process.env.DOOR_206) {
      if (second && !(await story()).homeLife.doorVoice) {
        await followUntil(async () => !(await story()).homeLife.doorVoice, 202, 60);
      }
      await go(99.84, 26.71, listen ? "q" : "");
      await toward(101.29, 28.052, -0.526);
      await shot(second ? "twoShadows" : "empty206");
      const age = (await story()).homeLife.doorVoice;
      assert.equal(age > 0, second);
      if (second) {
        assert(age < 3.42, "both shadows should still be visible from 206");
        assert.equal((await story()).phrase, "firstOmen");
        await press("r");
        assert.equal((await story()).phrase, "firstOmen");
        await step(4030 - (await story()).homeLife.doorVoice * 1000);
        await shot("oneShadow");
        await step(991);
        await shot("gone206");
        assert.equal((await story()).phrase, null);
        await go(100, 24.9);
        assert((await story()).homeLife.doorVoice > 4.8);
      }
    }
    await go(100, 42.3, "Shift");
    if (!second) await shot("hallway");
    await go(100, 44.7);
    await door();
    assert((await story()).doors[1].open);
    await step(242);
    assert.notEqual((await state()).nearby?.kind, "portal");
    await shot(second ? "rainDoor" : "powderDoor");
    if (process.env.QUIET_CROSSING) {
      await toward(101.033, 45.839, -0.31);
      assert.equal((await state()).nearby?.label, "关门");
      if (second) await shot("closeLift");
      await look(0, -0.12);
      await page.keyboard.down("q");
      await step(480);
      assert.notEqual((await state()).nearby?.kind, "portal");
      if (second) await shot("rainListen");
      await page.keyboard.up("q");
    }
    if (second) {
      await through(100, 48, 970);
      await step(890);
      await chapter("date");
      return;
    }
    await go(100, 48.3);
    await look(0, -0.04);
    await shot("powder");
    await go(100, 52.5);
    await shot("table");
    if (process.env.LIFE) {
      await go(100, 54.64);
      await look(0, -0.105);
      assert.equal((await state()).nearby?.kind, "chair");
      await press("e");
      await step(4380);
      assert((await story()).homeLife.seated === 1);
      assert.equal((await story()).phrase, "seatHome");
      await press("r");
      assert.equal((await story()).phrase, "seatHome");
      await shot("seated");
      await go(100, 53.67);
      assert((await story()).homeLife.seated < 0.1);
    }
    await go(98.1, 54.52);
    const uncle = (await story()).people[0];
    await toward(uncle.x, uncle.z, -0.17);
    assert.equal((await state()).nearby?.kind, "clink");
    await press("e");
    await step(520);
    assert((await story()).toasts.length);
    await shot("toast");
    await step(2625);
    await shot("uncle");
    await go(95, 54.43);
    assert.equal((await story()).phrase, "seat", "The toast gets a reply after the previous speaker finishes");
    await press("Tab");
    await press("r");
    assert.equal((await story()).phrase, "seat");
    await press("Tab");
    await shot("titleToast");
    await go(95, 58);
    await toward(100, 58, -0.24);
    await step(2350);
    await shot("family");
    assert((await story()).people.some((q) => q.following && q.standing === 1 && q.x < 96));
    await go(95, 64.3);
    await go(100, 64.3);
    await look(Math.PI, -0.13);
    await step(2060);
    await shot("follow");
    assert.equal((await state()).lost, 0);
    await go(100, 65.55);
    await door();
    await shot("hotelDoor");
    await go(100, 69.48);
    await shot("hallway");
    assert.equal((await story()).falling, 0);
    await through(100, 73, 890);
    assert((await story()).falling > 0);
    await step(928);
    await shot("sinkDown");
    await step(670);
    await shot("blink");
    await step(440);
    await chapter("second");
    await shot("openEyes");
  }
  async function approach(round) {
    await look(0, -0.082);
    await shot(`water${round}`);
    await go(220, 7.6);
    if (!round) {
      await toward(222.15, 11.9, -0.09);
      await shot("wait0");
      await go(220, 10.95);
    } else {
      await go(220, 14);
      assert(!(await story()).chase, "An empty table must not start a chase");
      const lane = round === 1 ? 231.5 : 208.5;
      await toward(lane, 15, -0.014);
      await shot(`sign${round}`);
      await go(lane, 14, "Shift");
      const stop = round === 1 ? 17.22 : 22.11;
      await go(lane, stop);
      const seat = (await story()).meetingAt;
      await toward(seat.x, seat.z, -0.139);
      await shot(`wait${round}`);
      assert(!(await story()).chase);
      if (round === 1) await go(231.5, 18.8);
      else await path(
          [
            [208.5, 23.5],
            [207.46, 23.5],
          ],
          "",
        );
    }
    const resume = async () => {
      await page.reload();
      await start("load");
      assert.equal((await story()).round, round);
      const { player, story: { meetingAt, appointment } } = await state();
      assert(Math.hypot(player.x - meetingAt.x, player.z - meetingAt.z) < 3.5);
      assert(!appointment.inPhoto && !appointment.lens);
    };
    await meetAtTable(round, { page, state, toward, step, shot, press, go, resume });
    assert((await story()).chase);
    const intro = await story();
    assert.equal(intro.pursuers.length, round + 1 + (process.env.REPEAT && !process.env.DATES && !round && !intro.retry ? 1 : 0));
    // A scripted turn towards the bridge masked the off-screen first rush.
    const atTable = !round && !intro.retry;
    const facing = (await state()).player;
    if (!atTable) await look(0, -0.034);
    await step(915);
    if (atTable) {
      const view = (await state()).player;
      assert.equal(facing.yaw, view.yaw);
      assert.equal(facing.pitch, view.pitch);
    }
    if (process.env.TURN_BACK && atTable) {
      assert.equal(await page.locator(".mark:visible", { hasText: "脚步" }).count(), 1);
      await shot("behind");
      await look(0, -0.08);
      await step(62);
      assert.equal(await page.locator(".mark:visible", { hasText: "脚步" }).count(), 0);
    }
    if (process.env.CLOSE_CUPS && atTable) {
      assert.equal(await page.locator(".mark:visible", { hasText: "脚步" }).count(), 1);
      await shot("liftEyes");
      await look(facing.yaw, -0.09);
      await step(42);
      assert.equal(await page.locator(".mark:visible", { hasText: "脚步" }).count(), 0);
    }
    await shot(`alarm${round}`);
  }
  await shot("title");
  assert.equal((await state()).river, false);
  assert.equal(await page.locator("#chapter-btn").count(), 0);
  if (!(await page.evaluate(() => document.body.dataset.preview))) {
    assert.equal(await page.locator("nav button").first().getAttribute("id"), "start-btn");
  }
  assert(!(await page.locator("#coffee-btn").isVisible()));
  assert(!(await page.locator("#walk-btn").isVisible()));
  if (process.env.DATES) {
    await start("dates-btn");
    if (process.env.CHECK_LINES) {
      await step(5150);
      assert.equal((await story()).phrase, "wholeYear");
      assert(!(await story()).messages.includes("one"));
      await step(2550);
      assert.equal((await story()).phrase, "one");
      assert((await story()).messages.includes("one"));
      await shot("firstMessage");
    }
  } else {
    await start();
    await home(false);
    await home(true);
    if (process.env.HOME_ONLY) return;
  }
  async function dateAndChase(i) {
    assert.equal((await story()).round, i);
    await approach(i);
    if (i === 0) {
      const far = (await story()).pursuers[0].distance;
      assert(far > 17);
      await step(2660);
      const closing = (await story()).pursuers[0];
      assert(closing.distance < far - 6);
      await shot("charge");
      await step(1320);
      await shot("near");
      await followUntil(
        async () => (await state()).mode === "play" && (await story()).chaseTime < 13,
        106,
        130,
      );
      assert.equal((await state()).mode, "fail");
      await step(2700);
      assert.equal((await story()).retry, 1);
      await approach(0);
      if (process.env.HIDE_SHOP) {
        await look(0, -0.078);
        await press("Space");
        await step(225);
        await path([[220, 14], [239.5, 14], [239.5, 17.5]]);
        await go(239.5, 23.45);
        const last = (await story()).pursuers[0].attention;
        await go(234.5, 23.45, "c");
        await page.keyboard.down("c");
        await toward(last.x, last.z, 0.045);
        await step(4950);
        const lost = (await story()).pursuers[0];
        assert(lost.search > 0.96 && !lost.tracking, JSON.stringify(lost));
        assert(Math.hypot(lost.x - last.x, lost.z - last.z) < 0.36);
        await page.keyboard.down("q");
        await step(330);
        assert.equal(await page.locator(".mark:visible", { hasText: "脚步停了" }).count(), 1);
        await shot("stayQuiet");
        await page.keyboard.up("q");
        await press("Escape");
        assert.match(await page.locator("#desc").innerText(), /按住 C/);
        const paused = (await story()).chaseTime;
        await step(2400);
        assert.equal((await story()).chaseTime, paused);
        await start("resume");
        await step(330);
        assert((await state()).player.crouch);
        await shot("stillLow");
        await page.keyboard.up("c");
        await press("p");
        await start("resume");
        await step(100);
        assert(!(await state()).player.crouch);
        await page.keyboard.down("c");
        await step(120);
        await page.evaluate(() => window.dispatchEvent(new Event("blur")));
        await step(320);
        assert.equal((await state()).mode, "pause");
        await page.evaluate(() => window.dispatchEvent(new Event("focus")));
        await start("resume");
        await step(120);
        assert(!(await state()).player.crouch);
        await page.keyboard.up("c");
        await go(236.31, 23.45, "c");
        await page.keyboard.down("c");
        await toward(lost.x, lost.z, 0.01);
        await step(375);
        assert((await story()).pursuers[0].tracking);
        await shot("spotted");
        await page.keyboard.up("c");
        return;
      }
      if (process.env.WATCH_COIN) {
        await look(0, -0.143);
        await press("Space");
        const lead = async () => (await story()).pursuers[0];
        await followUntil(async () => (await lead()).listening < 0.75, 113, 18);
        await shot("heardCoin");
        await followUntil(async () => (await lead()).stoop < 0.88, 79, 44);
        const q = await lead();
        await toward(q.x, q.z, -0.114);
        await shot("overCoin");
        await followUntil(async () => (await lead()).listening > 0.05, 110, 32);
        await shot("raisedHead");
        if (process.env.COIN_ONLY) return;
      }
    }
    if (i === 2) {
      if (process.env.REPEAT) {
        await press("Tab");
        await shot("warning");
        await press("Tab");
        await serial([0, 1, 2], async (j) => {
          await press("r");
          const current = await story();
          assert.equal(current.extraCalls, j + 1);
          assert.equal(current.pursuers.length, j + 4);
          assert(current.pursuers[j + 3].distance > 9);
          assert(current.pursuers.some((q) => q.bait > 2.5));
          await step(672);
        });
        await page.keyboard.down("q");
        await shot("six");
        await page.keyboard.up("q");
        await press("r");
        assert.equal((await story()).pursuers.length, 6);
      }
      await look(-Math.PI / 2, -0.078);
      await press("Space");
      await step(880);
      assert((await story()).pursuers.some((q) => q.bait > 0));
      await path([
        [208.5, 23.5],
        [220, 23.5],
      ]);
      if (process.env.REPEAT) {
        await look(-Math.PI * 0.43, -0.17);
        await press("Space");
      }
      await path([
        [process.env.REPEAT ? 222.4 : 220, 27],
        [220, 35],
      ]);
      await shot("mist");
    } else {
      const col = i ? 231.5 : 208.5;
      if (!i) await path([
          [220, 14],
          [col, 14],
        ]);
      await go(col, 23.5, "Shift");
      await shot(i ? "shop" : "florist");
      const lane = i ? 239.5 : 200.5;
      await go(lane, 23.5, "Shift");
      await path([
        [lane, 34],
        [lane, 43.5],
        [220, 43.5],
      ]);
    }
    await go(220, 48.2, "Shift");
    {
      await look(i ? 0.113 : 0, i ? 0.066 : -0.07);
      await shot(`gate${i}`);
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await step(109);
      await shot(`beforeLoop${i}`);
      const a = await state();
      await step(66);
      await shot(`afterLoop${i}`);
      const b = await state();
      assert(a.player.z > 48.5 && b.player.z > 0.45 && b.player.z < 1);
      assert.equal(a.player.yaw, b.player.yaw);
      assert.equal(a.player.pitch, b.player.pitch);
      assert(b.player.running && b.story.arrival === 0 && b.story.transition === 0);
      assert(await page.evaluate(() => document.getElementById("lids").hidden));
      await step(480);
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      await shot(`runOn${i}`);
    }
    await takeEvening(i, { page, state, go, look, toward, press, step, shot, start });
    if (i === 2 && process.env.EARLY_END) return;
    await step(1060);
    await chapter(i === 2 ? "last" : "date");
  }
  if (process.env.ALARM_ONLY) { await approach(0); return; }
  if (process.env.HIDE_SHOP || (process.env.WATCH_COIN && process.env.COIN_ONLY)) { await dateAndChase(0); return; }
  await serial([0, 1, 2], dateAndChase);
  if (process.env.CHECK_RETURN && process.env.RECOVER) {
    const from = (await story()).round;
    assert(process.env.EARLY_END && from > 0);
    delete process.env.EARLY_END;
    process.env.HOURS = "111";
    await takeEvening(from, { page, state, go, look, toward, press, step, shot, start });
    await step(1060);
    if (from < 2) await dateAndChase(2);
  }
  if (process.env.EARLY_END) return;
  await go(220, 53.6);
  await toward(222.15, 56.9, -0.16);
  await shot("lastDate");
  await go(220, 55.85);
  assert((await story()).chase);
  if (process.env.PICKUP) {
    await step(745);
    const grip = (await story()).flight.dropped;
    await toward(grip.x, grip.z, -0.602);
    await shot("dropped");
    await step(985);
    await toward(grip.x, grip.z, -0.397);
    await shot("stoop");
    await step(373);
    await shot("retrieve");
  }
  const run = [
    [220, 58.25],
    [224.8, 58.25],
    [224.8, 61.5],
    [215.2, 61.5],
    [215.2, 67.4],
    [224.8, 67.4],
    [224.8, 73],
    [220, 73],
    [220, 76.3],
  ];
  let exposed = false;
  await serial(run, async ([x, z]) => {
    const gate = { 61.5: 59.15, 67.4: 64.45, 73: 70.28 }[z];
    const { player } = await state();
    if (process.env.SLAT && gate && player.z < gate - 0.45 && (await story()).chase) {
      await go(x, gate - 0.87, "Shift");
      assert.equal((await state()).nearby?.kind, "slat");
      await shot(`arming${Math.floor(gate)}`);
      await press("e");
    }
    await go(x, z, "Shift");
    if (z === 58.25 && x === 220) {
      await toward(224.65, 59.15, -0.069);
      await shot("guide");
    }
    if (process.env.SLAT && gate && player.z < gate - 0.45 && (await story()).chase) {
      await toward(x, gate, 0.088);
      await shot(`blind${Math.floor(gate)}`);
    }
    if (z === 76.3 && !exposed) {
      await followUntil(async () => (await story()).chase, 95, 70);
    }
    const s = await story();
    console.log("race", s.chaseTime, s.woman.distance, s.chapter);
    if (!s.chase) {
      if (!exposed) {
        assert(s.met);
        assert((await state()).river);
        assert(s.hours.kept.filter(Boolean).length >= 2);
        exposed = true;
        await toward(s.woman.x, s.woman.z, -0.077);
        await shot("caught");
        await step(2680);
        await shot("kind");
        assert.equal((await story()).phrase, "meet");
        await step(4220);
        await shot("name");
        if (process.env.TAKE) {
          const lady = (await story()).woman;
          await toward(lady.x, lady.z, -0.045);
          await press("e");
          assert((await story()).umbrella);
          await step(842);
          await shot("take");
          if ((await story()).phrase === "both") await step(5120);
          assert.equal((await story()).phrase, "take");
          await step(1781);
        }
      }
    }
  });
  await step(1770);
  await chapter("together");
  assert.equal((await state()).lost, 1);
  assert(exposed);
  await through(220, 80, 1490);
  await step(3020);
  await chapter("city");
  // They still share the lift here. Her message only arrives after
  // the two platforms part, not while she is at your side.
  const landing = await state();
  assert(landing.walk && !landing.story.messages.includes("msg"));
  assert(landing.walk.lin.x > -8 && landing.walk.lin.x < -4);
  await shot("return");
  assert.equal((await story()).lobby.open, 1);
  await go(-6, 1.75);
  await go(-7.62, 1.75);
  await look(-Math.PI / 2, -0.205);
  await shot("letter");
  assert.equal((await state()).nearby?.kind, "photo");
  await press("e");
  await step(1200);
  assert((await story()).photo);
  await shot("photo");
  await press("e");
  await go(-6, 1.75);
  await go(-6, 5.37, "Shift");
  await shot("out");
  const s = await state();
  assert(s.story.met && !s.story.messages.includes("msg") && s.walk);
  assert.deepEqual(s.story.toasts, process.env.DATES ? [] : [0]);
  if (process.env.DATES) return;
  if (process.env.FULL && process.env.THROUGH) return;
  await page.reload();
  await start("load");
  await chapter("city");
  assert((await story()).met);
  if (process.env.TAKE) assert((await story()).umbrella);
};
