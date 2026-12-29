const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

module.exports = async function throughLab(tools, shortcut = false) {
  const { page, state, step, press, look, shot, start, go, toward } = tools;
  const frame = async () => (await state()).lab;
  const hold = async (key, dt) => {
    await page.keyboard.down(key);
    await step(dt);
    await page.keyboard.up(key);
    await step(45);
  };
  const left = async () => {
    await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      for (const type of ["mousedown", "mouseup"]) canvas.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true }));
    });
    await step(45);
  };
  const roll = async (sign) => {
    await page.evaluate((x) => {
      for (let i = 0; i < 4; i++) document.dispatchEvent(new MouseEvent("mousemove", { movementX: x, movementY: 11 }));
    }, 33 * sign);
    await step(889);
  };
  const store = () => page.evaluate(() => localStorage.getItem(
    document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion",
  ));
  const before = await store();
  const fromWork = shortcut && !!process.env.LAB_FROM_WORK;
  if (process.env.LAB_CUT && shortcut) {
    assert(!(await state()).river);
    await shot("cutTitle");
    await start("cut-btn");
    await go(220, 53.6);
    await toward(222.15, 56.9, -0.16);
    await shot("lastDate");
    await go(220, 55.85);
    assert((await state()).story.chase);
    const hurry = !!process.env.CUT_RUSH;
    let met = false;
    const aisle = [
      [220, 58.25], [224.8, 58.25], [224.8, 61.5], [215.2, 61.5], [215.2, 67.4],
      [224.8, 67.4], [224.8, 73], [220, 73], [220, 76.3],
    ];
    await serial(aisle, async ([x, z]) => {
      await go(x, z, "Shift");
      if (process.env.CUT_SHUTTER && z === 58.25 && x > 224) {
        await toward(224.65, 59.15, 1.13);
        await page.keyboard.down("q");
        await step(245);
        const clearVoice = () => page.evaluate(() => {
          const caption = document.getElementById("subtitle");
          const a = caption.getBoundingClientRect();
          return !caption.hidden && [...document.querySelectorAll(".mark:not([hidden]) small")].every(el => {
            const b = el.getBoundingClientRect();
            return b.right <= a.left || b.left >= a.right || b.bottom < a.top || b.top > a.bottom;
          });
        });
        assert(await clearVoice(), "A gate or pursuer label obscured the shout");
        await shot("beforeShutter");
        assert((await state()).focusLight.surfaces.includes("shutter"));
        await left();
        await shot("afterShutter");
        const locked = await state();
        assert(locked.story.flight.gates[0].armed);
        assert(await clearVoice());
        assert(!(await page.locator("#help").textContent()).includes("落闸"));
        assert(!locked.focusLight.surfaces.includes("shutter"));
        await page.keyboard.up("q");
      }
      if (z === 76.3 && !hurry) await step(3500);
      const { story } = await state();
      if (!met && story.met) {
        met = true;
        await toward(story.woman.x, story.woman.z, -0.077);
        await step(2740);
        await shot("caught");
        await step(4250);
        if (hurry) return;
        const { woman } = (await state()).story;
        await toward(woman.x, woman.z, -0.045);
        await press("e");
        assert((await state()).story.umbrella);
        await step(6130);
      }
    });
    assert(met);
    await toward(220, 80);
    await hold("w", 1470);
    let inside = await state();
    if (hurry) {
      assert(!inside.lab && inside.player.z >= 78.54);
      assert.equal(inside.story.phrase, "both");
      await toward(inside.story.woman.x, inside.story.woman.z, -0.08);
      await shot("liftName");
    }
    await serial(Array.from({ length: 33 }), async () => {
      if (inside.lab) return;
      await step(395);
      inside = await state();
    });
    assert(inside.lab);
    await step(1122);
    assert(!(await state()).river, "A preview must not unlock the full chapter menu");
    await shot("may");
  } else if (fromWork) {
    await page.evaluate(() => {
      const slot = document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(slot, JSON.stringify({
        stage: 5,
        items: [0, 1],
        lost: 0,
        time: 178,
        echoGates: [true, false],
        homecoming: { past: ["spoke", "sat"] },
        dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
        walk: { seen: true, supper: true, photo: false, misses: 0 },
      }));
    });
    await page.reload();
    await start("load");
    await go(0, 121);
    await shot("litDoor");
    await go(0, 125.37);
    await shot("nextFrame");
    await go(0, 127.872);
    await shot("throughFrame");
    await hold("w", 451);
  } else if (shortcut) await start("lab-btn");
  const at = await state();
  assert.equal(at.stage, 6);
  assert(at.lab && !at.years);
  assert.equal(at.lab.paper, at.walk.photo ? at.walk.print ? "own" : "station" : "river");
  const wetExit = process.env.LAB === "wet";
  const skip = process.env.LAB === "skip" || wetExit;
  await step(1122);
  await shot("darkroom");
  if (!skip || wetExit) {
    if (shortcut) {
      await look(1.23);
      await shot("leftWall");
      await look(-1.41);
      await shot("rightWall");
      await look(3.1);
      await shot("cabinet");
      await look(0, -0.15);
      await hold("q", 406);
    }
    await go(0.16, 2.444);
    await look(0, -0.35);
    await shot("closeTray");
    assert.equal((await frame()).near, "tray");
    await left();
    await step(1001);
    assert((await frame()).close);
    await shot("emptyBath");
    if (process.env.TURN_SIGN) {
      const hint = () => page.locator("#lab-action").innerText();
      assert.match(await hint(), /轮流按住/);
      await hold("a", 85);
      await hold("d", 85);
      await step(510);
      assert.equal((await frame()).passes, 0);
      assert.match(await hint(), /轮流按住/);
    }
    const { yaw, pitch } = (await state()).player;
    await hold("a", 1093);
    assert.equal((await frame()).passes, 1);
    await shot("wetBath");
    if (shortcut) {
      await hold("a", 866);
      assert.equal((await frame()).passes, 1);
      if (process.env.TURN_SIGN) {
        await step(450);
        assert.match(await page.locator("#lab-action").innerText(), /按住，向右晃/);
        await shot("nextTilt");
      }
      await press("Tab");
      await step(615);
      assert(!(await frame()).close);
      await press("e");
      await step(793);
      await press("Escape");
      assert.equal((await state()).mode, "pause");
      await shot("pauseLab");
      await start("resume");
      await step(651);
    }
    await roll(1);
    assert.equal((await frame()).passes, 2);
    await shot("wrongPrint");
    if (process.env.LAB_RELOAD && (!shortcut || fromWork)) {
      await page.reload();
      await start("load");
      const res = await frame();
      assert.equal(res.passes, 2);
      assert.equal(res.paper, at.lab.paper);
      await go(0.16, 2.444);
      await look(0, -0.35);
      await press("e");
      await step(799);
    }
    await hold("a", 1059);
    assert.equal((await frame()).passes, 3);
    await shot("riverFlow");
    await roll(1);
    await step(1027);
    assert((await frame()).developed);
    const current = (await state()).player;
    assert(Math.abs(current.yaw - yaw) < 0.01 && Math.abs(current.pitch - pitch) < 0.01);
    await shot("myPrint");
    if (process.env.LAB_RELOAD && fromWork) {
      await page.reload();
      await start("load");
      assert.equal((await frame()).passes, 4);
      await go(0.16, 2.444);
      await look(0, -0.35);
      await page.keyboard.press("e");
      await step(550);
      assert(!(await frame()).canLift);
      assert(!(await page.locator("#lab-action").innerText()).includes("捞起"));
      await page.keyboard.press("e");
      await step(36);
      assert((await frame()).canLift);
      assert((await page.locator("#lab-action").innerText()).includes("捞起"));
    }
    await press("e");
    await step(1091);
    assert.equal((await frame()).sheet, "held");
    await toward(2.31, 3.67);
    await shot("inHand");
    assert(!(await page.locator("#lab-line").isVisible()));
    if (fromWork) {
      await step(1800);
      assert.match(await page.locator("#lab-line").textContent(), /夹子/);
      await hold("q", 400);
      await shot("findClip");
    }
    if (wetExit && fromWork && process.env.LAB_RELOAD) {
      await page.reload();
      await start("load");
      assert.equal((await frame()).sheet, "held");
    }
  }
  if (!skip) {
    await go(2.31, 2.72);
    await toward(2.31, 3.67, 0.042);
    assert.equal((await frame()).near, "clip");
    await shot("atTheClip");
    await left();
    await step(204);
    await shot("liftingPrint");
    await step(3373);
    assert((await frame()).warm >= 1);
    await look(0, -0.072);
    await shot("myWindow");
    if (fromWork && process.env.LAB_RELOAD) {
      const line = page.locator("#lab-line");
      assert(await line.isVisible());
      await page.reload();
      await start("load");
      assert.equal((await frame()).sheet, "hung");
      assert.equal((await frame()).warm, 1);
      await step(1120);
      assert.equal((await frame()).warm, 1);
      assert(!(await line.isVisible()));
      await shot("dryAgain");
      await press("m");
      assert((await state()).muted);
      await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      const frozen = await frame();
      assert.equal((await state()).mode, "pause");
      await step(1900);
      assert.equal((await frame()).age, frozen.age);
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      assert.equal((await state()).mode, "pause");
      await start("resume");
      assert((await state()).muted);
      await press("m");
      assert(!(await state()).muted);
      await step(1770);
      assert(!(await line.isVisible()));
    }
    await go(0.19, 0.107);
    await look(0, -0.096);
    await shot("leavePrint");
  }
  await go(-2.38, 2.741);
  await toward(-2.38, 4.25);
  await shot("downstairs");
  assert.equal((await frame()).near, "door");
  assert.equal((await page.locator("#lab-action").innerText()).includes("放下湿相纸"), wetExit);
  if (wetExit) {
    await go(-1.9, 2.74);
    await look(Math.PI, 0);
    await page.keyboard.down("Shift");
    await hold("s", 772);
    await page.keyboard.up("Shift");
    await step(969);
    assert.equal((await frame()).sheet, "held");
    assert.equal((await frame()).near, "door");
    assert((await page.locator("#lab-action").innerText()).includes("放下湿相纸"));
    await shot("backFromSill");
    await toward(-2.38, 4.25);
    await hold("w", 477);
    assert.equal((await frame()).sheet, "held");
  }
  if (skip && !wetExit && !process.env.EXIT_BY_KEY) await hold("w", 551);
  else await press("e");
  await step(430);
  await shot("doorLight");
  if (process.env.LAB_LIVE) {
    const timing = await page.evaluate(() => window.finishTrip("lab"));
    console.log("Walking downstairs", timing);
    assert.equal(timing.card, 0);
    assert.deepEqual(timing.resumed, { stopped: true, muted: true, resumed: true, visible: true });
  }
  await step(1707);
  const done = await state();
  assert(!done.lab && done.stage === 6 && done.player.z > 128);
  assert.equal(done.keptPrint, !skip);
  await shot("banquetReturn");
  await step(246);
  await shot("glint");
  if (!process.env.LAB_LIVE) assert.equal((await state()).printGlint > 0.7, !skip);
  if (fromWork && process.env.LAB_RELOAD) {
    await press("Escape");
    await start("to-title");
    await start("load");
    await step(1450);
    const again = await state();
    assert.equal(again.printGlint, 0);
    assert.equal(again.keptPrint, !skip);
    assert(!again.lab && again.stage === 6);
    await page.keyboard.down("q");
    await step(400);
    await shot("hallListen");
    assert(!(await page.locator("#street-season").isVisible()));
    assert.equal((await page.locator("#help").innerText()).includes("这张婚照"), !skip);
    await page.keyboard.up("q");
    await step(180);
    // When approaching the red lintel the chores run right across the top
    // of the screen. Check at the same distance as the normal story route.
    await go(0, 131);
    const season = page.locator("#street-season");
    assert.match(await season.innerText(), /32 岁/);
    const rect = await season.boundingBox();
    const { height } = page.viewportSize();
    assert(rect && rect.y > height * 0.5 && rect.y + rect.height < height * 0.82);
    await shot("atBanquetSign");
  }
  if (shortcut && process.env.LAB_BACK) {
    assert.equal((await state()).phase, 2);
    await go(0, 119);
    await go(0, 109);
    await go(0, 100);
    await toward(2.44, 104.5);
    await press("Space");
    await step(1150);
    assert.equal((await state()).phase, 1);
    await go(-12, 100);
    await toward(-17.5, 100);
    await press("Space");
    await step(1160);
    assert.equal((await state()).phase, 0);
    await go(-12, 92);
    await go(-14, 92);
    await toward(-14, 87);
    await shot("backAt1804");
    await go(-14, 85.4);
    await shot("backToTrack");
    await go(-14, 92);
    await go(-12, 92);
    await go(-12, 100);
    await toward(-17.5, 100);
    await press("Space");
    await step(1140);
    await go(0, 100);
    await toward(2.44, 104.5);
    await press("Space");
    await step(1160);
    await go(0, 109);
    await go(0, 129.46);
    const back = await state();
    assert(!back.lab && back.stage === 6 && back.keptPrint === !skip);
    await shot("noSecondLab");
  }
  if (shortcut && (process.env.TURN_SIGN || skip)) {
    await go(-0.53, 130.997);
    await toward(-1.89, 132.51, -0.11);
    await shot("invitation");
    if (skip) {
      assert.notEqual((await state()).nearby?.activity, "portrait");
    } else {
      assert.equal((await state()).nearby?.activity, "portrait");
      await left();
      await step(292);
      await shot("turning");
      await step(1096);
      const switched = await state();
      assert(switched.side.visit.excused);
      assert.deepEqual(switched.occupied, [false, true, false]);
      await shot("notComing");
      if (fromWork) {
        await page.reload();
        await start("load");
        await step(787);
        const restored = await state();
        assert(restored.keptPrint && restored.side.visit.excused && !restored.lab);
        assert.deepEqual(restored.occupied, [false, true, false]);
        await shot("signed");
      }
    }
    if (!skip || process.env.TURN_SIGN) {
      await go(0, 135);
      await go(10, 135);
      await press("e");
      await step(966);
      if (skip) {
        // The greeting sign is inert. Leave a past self at the dinner,
        // sprint to childcare and let the delayed footsteps join us.
        assert(!(await state()).side.visit.excused);
        await go(-10, 135, "Shift");
        await step(4000);
        assert(!(await state()).gatesAfter[1]);
        await shot("stayForDinner");
        await go(0, 135, "Shift");
        await go(0, 142, "Shift");
        await step(2700);
      } else {
        await go(0, 135);
        await go(0, 142);
        await step(967);
      }
      const unlocked = await state();
      assert(unlocked.gatesAfter[1] && unlocked.side.visit.overtime);
      assert.equal(!!unlocked.side.visit.excused, !skip);
      await shot("leaveWedding");
    }
  }
  if (shortcut && !fromWork) assert.equal(await store(), before);
};
