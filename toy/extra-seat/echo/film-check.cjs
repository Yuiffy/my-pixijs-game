const assert = require("node:assert/strict");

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
  if (fromWork) {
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
  const skip = process.env.LAB === "skip";
  await step(1122);
  await shot("darkroom");
  if (!skip) {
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
    const { yaw, pitch } = (await state()).player;
    await hold("a", 1093);
    assert.equal((await frame()).passes, 1);
    await shot("wetBath");
    if (shortcut) {
      await hold("a", 866);
      assert.equal((await frame()).passes, 1);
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
    await press("e");
    await step(1091);
    assert.equal((await frame()).sheet, "held");
    await toward(2.31, 3.67);
    await shot("inHand");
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
    await go(0.19, 0.107);
    await look(0, -0.096);
    await shot("leavePrint");
  }
  await go(-2.38, 2.741);
  await toward(-2.38, 4.25);
  await shot("downstairs");
  assert.equal((await frame()).near, "door");
  if (skip) await hold("w", 551);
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
      await go(0, 135);
      await go(10, 135);
      await press("e");
      await step(966);
      await go(0, 135);
      await go(0, 142);
      await step(967);
      const unlocked = await state();
      assert(unlocked.gatesAfter[1] && unlocked.side.visit.overtime);
      await shot("leaveWedding");
    }
  }
  if (shortcut && !fromWork) assert.equal(await store(), before);
};
