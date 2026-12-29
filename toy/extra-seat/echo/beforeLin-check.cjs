const checkKeys = require("./controls-check.cjs");
const assert = require("node:assert/strict");

module.exports = async function meetAtTable(round, { page, state, toward, step, shot, press, go, resume }) {
  const appointment = async () => (await state()).story.appointment;
  const waitFor = async (test, left = 38, interval = 622) => {
    const { story } = await state();
    const { appointment: a } = story;
    if (test(a, story)) return a;
    assert(left > 0, JSON.stringify(a));
    await step(interval);
    return waitFor(test, left - 1, interval);
  };
  const s = (await state()).story;
  if (s.chase) {
    assert(s.meetings?.[round], "A retry should resume the escape");
    return;
  }
  const alt = process.env.DECLINE;
  const pos = s.meetingAt;
  // A player can keep moving during the answer. Walk well beyond the
  // table and turn around so the old nine-metre cutoff is exercised.
  const stepOut = async () => {
    if (!process.env.DATE_STEP_OUT) return;
    if (round === 0) await go(220, 2.08, "Shift");
    else if (round === 1) {
      await go(231.5, 14, "Shift");
      await go(222.2, 14, "Shift");
    } else await go(216.52, 23.5, "Shift");
    await shot(`leftTable${round}`);
    const now = await state();
    assert(Math.hypot(now.player.x - pos.x, now.player.z - pos.z) > 9);
    assert.equal(now.story.appointment.phase, "farewell", now.story.phrase);
    assert.equal(now.story.appointment.tickets, 0);
    if (round === 0) await go(220, 10.95, "Shift");
    else if (round === 1) {
      await go(231.5, 14, "Shift");
      await go(231.5, 18.8, "Shift");
    } else await go(207.46, 23.5, "Shift");
    await toward(pos.x, pos.z, -0.22);
  };
  const hesitate = async () => {
    if (!process.env.TICKET_TURN) return;
    const { x, z } = (await state()).player;
    await page.keyboard.down("q");
    await step(195);
    await shot(`paperRim${round}`);
    await page.keyboard.up("q");
    await toward(2 * x - pos.x, 2 * z - pos.z, -0.1);
    await step(405);
    assert.equal((await appointment()).input, "");
    assert.equal((await page.locator("#date-motion").innerText()).trim(), "");
    assert((await appointment()).tickets < 0.5);
    await shot(`lookAway${round}`);
    await page.keyboard.down("e");
    await step(480);
    await toward(pos.x, pos.z, -0.208);
    await step(530);
    assert.equal((await appointment()).result, null);
    assert.equal((await appointment()).push, 0);
    if (round === 2) {
      assert.match(await page.locator("#date-motion").innerText(), /先松手/);
      await shot("ticketRelease");
    }
    await page.keyboard.up("e");
    await step(80);
    assert.equal((await appointment()).tickets, 1);
    assert((await appointment()).input);
    if (round === 2) await checkKeys(page, "#date-motion", ["左键", "E"], false, true);
    await shot(`returnToSeat${round}`);
  };
  if (round === 0 && process.env.CLOSE_CUPS) await go(221.25, 11);
  await toward(pos.x, pos.z, round === 0 ? -0.13 : -0.208);
  assert.equal(s.appointment.phase, "hello");
  await step(500);
  await shot(`chat${round}`);
  // Walk out during the greeting, before the phone or tickets have
  // even been touched. The live save must keep the interrupted speaker.
  const leaveEarly = !!process.env.DATE_WALK_OUT;
  const greeting = ["benchPhone", "reelHello", "flowerHi"][round];
  if (leaveEarly || process.env.CHECK_LINES) {
    await waitFor((a, story) => story.phrase === greeting && a.phase === "hello", 65, 217);
    if (process.env.CHECK_LINES) {
      const before = (await state()).story;
      if (round === 1) {
        await press("Tab");
        await page.evaluate(() => window.dispatchEvent(new WheelEvent("wheel", { deltaY: -100 })));
      }
      await press("r");
      const after = (await state()).story;
      assert.equal(after.phrase, greeting);
      assert.equal(after.extraCalls, before.extraCalls);
      if (round === 1) {
        assert.match(await page.locator("#trace").innerText(), /说完/);
        await press("Tab");
        assert.equal(await page.locator("#trace").textContent(), "");
      }
    }
  }
  if (leaveEarly) {
    if (round === 0) await go(220, 6.54, "Shift");
    else if (round === 1) await go(231.5, 14, "Shift");
    else await go(212.51, 23.5, "Shift");
    const left = (await state()).story;
    assert.equal(left.appointment.phase, "farewell");
    assert.equal(left.appointment.result, "left");
    assert.equal(left.phrase, greeting);
    assert(!left.appointment.thirdCup && !left.appointment.offered);
    await shot(`walkOut${round}`);
    if (process.env.DATE_RELOAD !== "answer" && !process.env.TURN_BACK) {
      if (round === 0) await go(220, 10.95, "Shift");
      else if (round === 1) await go(231.5, 18.8, "Shift");
      else await go(207.46, 23.5, "Shift");
    }
  } else {
    await waitFor((a) => a.input);
    await checkKeys(page, "#date-motion", ["左键", "E"], false);
    await shot(`greet${round}`);
    if (process.env.DATE_PICK) {
      await page.mouse.down();
      await step(32);
      await page.mouse.up();
    } else await press("e");
  }
  if (!leaveEarly && round === 0) {
    assert(!(await appointment()).lens.ok);
    assert(!(await page.locator("#two-cups").getAttribute("class") || "").includes("clear"));
    await step(495);
    const frame = await appointment();
    assert.equal(frame.phase, "lens");
    assert(frame.lens.seen);
    await shot("noFaces");
    if (process.env.CHECK_LINES) {
      const replies = (await state()).story.meetings;
      await press("Tab");
      await step(650);
      const back = await appointment();
      assert.equal(back.phase, "hello");
      assert.equal(back.result, null);
      assert.deepEqual((await state()).story.meetings, replies);
      await shot("backToTea");
      await press("e");
      await step(530);
      assert.equal((await appointment()).phase, "lens");
    }
    await checkKeys(page, "#date-motion", ["左键", "空格", "E"], true);
    await press("Space");
    assert.equal((await appointment()).phase, "lens");
    if (alt) {
      await press("e");
      assert.equal((await appointment()).result, "declined");
      assert(!(await appointment()).thirdCup);
    } else {
      await toward(222.15, 11, process.env.CLOSE_CUPS ? -0.75 : -0.421);
      await step(393);
      await shot("twoCups");
      assert.equal(await page.locator("#two-cups em:visible").count(), 2);
      const both = await appointment();
      assert(both.lens.ok, JSON.stringify(both));
      await page.mouse.click(470, 271);
      if (process.env.DATE_STEP_OUT) await stepOut();
      else {
        await step(740);
        assert((await appointment()).inPhoto);
        assert.equal(await page.locator("#lens-note").isVisible(), false);
        assert.equal(await page.locator("#two-cups em:visible").count(), 0);
        await shot("another");
        await step(1368);
        assert(!(await appointment()).thirdCup, "the cup is still only in the photo");
        await shot("twoAgain");
      }
      const landed = await waitFor((a) => a.cupAge >= 0, 60, 95);
      assert(landed.thirdCup && !landed.inPhoto && landed.cupAge >= 0);
      if (!process.env.DATE_STEP_OUT) {
        assert(!(await state()).story.phrase);
        await step(258);
        await shot("saucer");
        if (process.env.DATE_RELOAD === "saucer") {
          await resume();
          await waitFor((a) => a.phase === "farewell");
          assert.equal((await state()).story.phrase, "benchShiver");
          assert((await appointment()).thirdCup && !(await appointment()).inPhoto);
        } else await step(383);
      } else if (landed.cupAge < 0.51) await step(580);
      await shot("threeCups");
    }
  } else if (!leaveEarly && round === 1) {
    await step(720);
    assert.equal((await appointment()).phase, "reel");
    await shot("startFilm");
    if (process.env.REEL_STOPS) {
      await page.keyboard.down("a");
      await step(350);
      await page.keyboard.up("a");
      assert.equal((await appointment()).spool, 0);
      assert.match(await page.locator("#date-spare").innerText(), /片头.*D/);
      await shot("firstFrame");
      await step(290);
    }
    await checkKeys(page, "#date-motion", ["A", "D", "滚轮", "E"], true);
    await press("Escape");
    const atPause = await state();
    await step(3100);
    assert.equal(atPause.story.time, (await state()).story.time);
    await page.locator("#resume").evaluate((e) => e.click());
    await step(355);
    const from = (await state()).player;
    if (alt) {
      // Keep the crank down while putting the viewer away. The same
      // physical press must not walk the player away from Fang's table.
      await page.keyboard.down("a");
      await step(125);
      await press(process.env.TICKET_TURN ? "Tab" : "e");
      await step(320);
      await page.keyboard.up("a");
      assert.equal((await appointment()).phase, "hello");
      assert.equal((await state()).player.x, from.x);
      assert.equal((await state()).player.z, from.z);
      await press("e");
      await page.evaluate((mode) => {
        const deltaY = [100, 3, 1][mode];
        for (let n = 0; n < 12; n++) window.dispatchEvent(new WheelEvent("wheel", { deltaMode: mode, deltaY }));
      }, Number(process.env.TICKET_UNIT || 0));
      await step(540);
    } else {
      await page.keyboard.down("d");
      await step(830);
      await shot("riverFilm");
      await step(1490);
      await page.keyboard.up("d");
    }
    const after = (await state()).player;
    assert.equal(after.x, from.x);
    assert.equal(after.z, from.z);
    assert.equal((await appointment()).phase, "found");
    await shot("thePier");
    await waitFor((a) => a.phase === "offer");
    await step(880);
    await shot("rightTicket");
    await hesitate();
    await checkKeys(page, "#date-motion", ["左键", "E"], false);
    if (alt) {
      await go(231.5, 14);
      assert.equal((await appointment()).result, "kept");
      await go(231.5, 18.8);
    } else {
      await press("e");
      if (process.env.DATE_STEP_OUT) await stepOut();
      else {
        await step(1482);
        await shot("movieInvite");
        await step(6790);
      }
      await shot("movieNo");
    }
  } else if (!leaveEarly) {
    await step(1120);
    await shot("flowerAsk");
    const crossing = process.env.CHECK_LINES && !alt && !process.env.TICKET_TURN && !process.env.PHONE_INPUT;
    const ready = (a) => a.ready && a.phase === "receive";
    if (crossing) {
      // Start the push on the last words and hold through the first silence.
      await waitFor(ready, 48, 195);
      await step(2200);
      assert.equal((await state()).story.phrase, "flowerPrivate");
    } else await waitFor(ready);
    await hesitate();
    if (alt) {
      await go(211.25, 23.5);
      assert.equal((await appointment()).result, "left");
      await go(207.46, 23.5);
    } else {
      if (process.env.PHONE_INPUT) {
        await press("Tab");
        assert((await state()).story.phone);
        await page.keyboard.down("e");
        await page.mouse.down();
        await step(830);
        await shot("phoneOverTicket");
        assert.equal((await appointment()).push, 0);
        await press("Tab");
        await step(680);
        assert.equal((await appointment()).push, 0);
        await page.keyboard.up("e");
        await page.mouse.up();
        await step(96);
      }
      const key = process.env.MOUSE_TICKET;
      if (key) await page.mouse.down();
      else await page.keyboard.down("e");
      await step(624);
      const active = key ? "hold-mouse" : "hold-e";
      assert(await page.locator("#game").evaluate((el, cls) => el.classList.contains(cls), active));
      if (crossing) assert.equal((await state()).story.phrase, null);
      assert.equal(await page.locator("#date-spare").textContent(), "松手暂停");
      await shot("holdingTicket");
      if (key) await page.mouse.up();
      else await page.keyboard.up("e");
      const partial = (await appointment()).push;
      assert(partial > 0 && partial < 1);
      await step(475);
      assert.equal((await appointment()).push, partial);
      assert.equal(await page.locator("#game.hold-e, #game.hold-mouse").count(), 0);
      assert.equal(await page.locator("#date-spare").textContent(), "");
      assert.match(await page.locator("#date-motion").innerText(), /继续推回去/);
      await shot("thinking");
      await checkKeys(page, "#date-motion", ["左键", "E"], false, true);
      await page.keyboard.down("e");
      await step(1130);
      await page.keyboard.up("e");
      await shot("flowerNo");
      assert.equal((await appointment()).result, "returned");
      await stepOut();
    }
  }
  const reload = async (phase) => {
    const before = (await state()).story;
    const reply = before.phrase;
    assert.equal(before.appointment.phase, phase);
    assert(reply);
    await resume();
    await waitFor((a) => a.phase === phase);
    const after = (await state()).story;
    assert.equal(after.phrase, reply);
    assert.deepEqual(after.meetings, before.meetings);
    assert.deepEqual(after.messages, before.messages);
    await shot(`resumeDate${round}`);
  };
  if (process.env.DATE_RELOAD === "answer") await reload("farewell");
  await waitFor((a) => a.phase === "report");
  if (process.env.DATE_RELOAD === "call") await reload("report");
  if (leaveEarly) {
    const fromHome = (await state()).story;
    assert.equal(fromHome.phrase, ["firstOther", "secondRumor", "thirdRumor"][round]);
    assert.equal(fromHome.meetings[round], "left");
    assert(!fromHome.appointment.thirdCup && !fromHome.appointment.offered);
  }
  await shot(`rumor${round}`);
  await waitFor((a) => a.phase === "run");
  assert.equal((await state()).story.phrase, null, "Leave a quiet beat after the phone call");
  await shot(`separate${round}`);
  if (!round) {
    // Keep the view the player actually left on the cups or the guest.
    await step(68);
    await shot("bothStillHere");
  }
  assert((await state()).story.chase);
};
