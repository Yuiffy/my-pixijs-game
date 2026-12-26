const checkKeys = require("./controls-check.cjs");
const assert = require("node:assert/strict");

module.exports = async function meetAtTable(round, { page, state, toward, step, shot, press, go }) {
  const appointment = async () => (await state()).story.appointment;
  const waitFor = async (test, left = 38) => {
    const a = await appointment();
    if (test(a)) return a;
    assert(left > 0, JSON.stringify(a));
    await step(622);
    return waitFor(test, left - 1);
  };
  const s = (await state()).story;
  if (s.chase) {
    assert(s.meetings?.[round], "A retry should resume the escape");
    return;
  }
  const alt = process.env.DECLINE;
  const pos = s.meetingAt;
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
    await page.keyboard.up("e");
    await step(80);
    assert.equal((await appointment()).tickets, 1);
    assert((await appointment()).input);
    await shot(`returnToSeat${round}`);
  };
  await toward(pos.x, pos.z, round === 0 ? -0.13 : -0.208);
  assert.equal(s.appointment.phase, "hello");
  await step(500);
  await shot(`chat${round}`);
  await waitFor((a) => a.input);
  await shot(`greet${round}`);
  if (round === 0) {
    await press("e");
    await step(495);
    const frame = await appointment();
    assert.equal(frame.phase, "lens");
    assert(frame.lens.seen);
    await shot("noFaces");
    await checkKeys(page, "#date-motion", ["左键", "空格", "E"], true);
    await press("Space");
    assert.equal((await appointment()).phase, "lens");
    if (alt) {
      await press("e");
      assert.equal((await appointment()).result, "declined");
    } else {
      await toward(222.15, 11, -0.421);
      await step(393);
      await shot("twoCups");
      const both = await appointment();
      assert(both.lens.ok, JSON.stringify(both));
      await page.mouse.click(470, 271);
      await step(740);
      assert((await appointment()).thirdCup);
      await shot("another");
      await step(2263);
      await shot("threeCups");
    }
  } else if (round === 1) {
    await press("e");
    await step(720);
    assert.equal((await appointment()).phase, "reel");
    await shot("startFilm");
    await checkKeys(page, "#date-motion", ["A", "D", "滚轮", "E"], true);
    await press("Escape");
    const atPause = await state();
    await step(3100);
    assert.equal(atPause.story.time, (await state()).story.time);
    await page.locator("#resume").evaluate((e) => e.click());
    await step(355);
    const from = (await state()).player;
    if (alt) {
      await press("e");
      assert.equal((await appointment()).phase, "hello");
      await press("e");
      await page.evaluate(() => {
        for (let n = 0; n < 12; n++) window.dispatchEvent(new WheelEvent("wheel", { deltaY: 100 }));
      });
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
      await step(1482);
      await shot("movieInvite");
      await step(6790);
      await shot("movieNo");
    }
  } else {
    await press("e");
    await step(1120);
    await shot("flowerAsk");
    await waitFor((a) => a.ready && a.phase === "receive");
    await hesitate();
    if (alt) {
      await go(211.25, 23.5);
      assert.equal((await appointment()).result, "left");
      await go(207.46, 23.5);
    } else {
      const key = process.env.MOUSE_TICKET;
      if (key) await page.mouse.down();
      else await page.keyboard.down("e");
      await step(624);
      const active = key ? "hold-mouse" : "hold-e";
      assert(await page.locator("#game").evaluate((el, cls) => el.classList.contains(cls), active));
      await shot("holdingTicket");
      if (key) await page.mouse.up();
      else await page.keyboard.up("e");
      const partial = (await appointment()).push;
      assert(partial > 0 && partial < 1);
      await step(475);
      assert.equal((await appointment()).push, partial);
      assert.equal(await page.locator("#game.hold-e, #game.hold-mouse").count(), 0);
      await shot("thinking");
      await checkKeys(page, "#date-motion", ["左键", "E"], false, true);
      await page.keyboard.down("e");
      await step(1130);
      await page.keyboard.up("e");
      await shot("flowerNo");
      assert.equal((await appointment()).result, "returned");
    }
  }
  await waitFor((a) => a.phase === "report");
  await shot(`rumor${round}`);
  await waitFor((a) => a.phase === "run");
  await shot(`separate${round}`);
  if (!round) {
    await toward(222.08, 14, -0.04);
    await step(68);
    await shot("bothStillHere");
  }
  assert((await state()).story.chase);
};
