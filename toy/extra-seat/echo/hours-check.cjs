const { lightTest, findBoth, clinicTest, progressBar, avoidStamp } = require("./glimmer-check.cjs");
const throughYears = require("./schedule-check.cjs");
const screening = require("./wharf-check.cjs");
const supper = require("./years-check.cjs");
const assert = require("node:assert/strict");

module.exports = async function takeEvening(i, tools) {
  const { page, state, go, look, toward, press, step, shot, start } = tools;
  const shift = async () => (await state()).story.shift;
  const hold = async (key, duration) => {
    await page.keyboard.down(key);
    await step(duration);
    await page.keyboard.up(key);
    await step(25);
  };
  const free = (process.env.HOURS || "111")[i] === "1";
  const check = async (target) => {
    const s = await shift();
    assert.equal(s.offer, target, JSON.stringify(s));
  };
  assert.equal((await shift()).stage, "entry");
  await look(0, -0.062);
  await step(170);
  await shot(`arrive${i}`);
  await go(300, 5.19);
  await look(0, -0.163);
  await shot(`central${i}`);
  if (process.env.LIGHT_TEST && i === 0) await lightTest(tools);
  if (i === 1) {
    await go(300.99, 5.88);
    await toward(303.97, 5.9, -0.27);
    await step(125);
    await shot("flatRooms");
    await go(300, 6.71);
  } else if (i === 2 && process.env.PASS_REGISTRY) {
    const side = free ? 298.25 : 301.75;
    await go(side, 5.203);
    await page.keyboard.down("e");
    await go(side, 6.219);
    await shot("byTheRegistry");
    await step(1731);
    assert.equal((await shift()).charge, 0);
    await page.keyboard.up("e");
    await go(300, 6.71);
  } else await go(300, 6.71);
  await toward(300, 8.33, -0.24);
  if (i === 2) {
    const pass = await shift();
    assert.equal(pass.stage, "task");
    assert.equal(pass.offer, null);
    assert(pass.beam && !pass.charge);
  } else {
    await check("desk");
    await press("e");
  }
  await step(1320);
  await shot(`useDesk${i}`);
  if (process.env.LINGER) {
    await step(21250);
    await look(0.15, -0.038);
    await shot(`buried${i}`);
  }
  if (i === 1) {
    const wheel = async (direction) => {
      await page.evaluate((deltaY) => {
        for (let j = 0; j < 3; j++) window.dispatchEvent(new WheelEvent("wheel", { deltaY }));
      }, direction * 115);
      await step(118);
    };
    if (process.env.WHEEL) await wheel(-1);
    else await hold("a", 621);
    const low = await shift();
    assert.equal(low.months, 240);
    assert.equal(low.profit, -1810);
    await shot("twentyYears");
    const { x } = (await state()).player;
    if (process.env.WHEEL) await wheel(1);
    else await hold("d", 1030);
    assert.equal((await state()).player.x, x);
    const high = await shift();
    assert.equal(high.months, 360);
    assert.equal(high.profit, -440);
    assert.equal(high.stage, "task");
    await shot("thirtyYears");
    await step(1483);
    await shot("tall");
  }
  if (process.env.LIGHT_TEST && i === 0) await findBoth(tools);
  const inspect = process.env.CLINIC && i === 1;
  const lane = free || inspect ? 298.25 : 301.75;
  await go(lane, 7.12);
  await go(lane, 11.42);
  if (inspect) await clinicTest(tools);
  // Holding a key while walking up to a prop must never choose for you.
  const carry = process.env.LIGHT_TEST && !i;
  if (carry) await page.keyboard.down("e");
  const release = async () => {
    await step(1831);
    const q = await shift();
    assert.equal(q.charge, 0);
    assert(!q.open);
    assert.match(q.task, /松手/);
    assert.equal(await page.locator("#hour-main .key-hold").count(), 0);
    await shot("heldOnArrival");
    await page.keyboard.up("e");
    await step(80);
  };
  if (free) {
    if (i === 2) {
      await look(-0.31, -0.435);
      await shot("inTheBeam");
      await step(4570);
      assert((await shift()).stain > 0);
      await shot("myOwnWill");
      if (process.env.LIGHT_TEST) await avoidStamp(tools);
      else await hold("c", 1797);
      assert.equal((await shift()).stain, 0);
    }
    if (!inspect && !(process.env.LIGHT_TEST && i === 2)) {
      await go(lane, 12.87, i === 2 ? "c" : "");
      await go(296.57, 12.87, i === 2 ? "c" : "");
    }
    if (i === 2 && process.env.CLINIC === "1") {
      assert((await shift()).clinic.held);
      await step(310);
      await go(295.59, 13.46);
      await toward(294.883, 13.79, -0.776);
      await step(244);
      await shot("glasses");
      await go(296.57, 12.87);
    }
    await toward(295.05, 13.12, -0.36);
    if (carry) await release();
    await step(1013);
    await shot(`refuse${i}`);
    await check("release");
    if (i === 0) {
      const t = (await shift()).clock % 2.9;
      await step((2.94 - t) * 1000);
      await hold("e", 1720);
      const progress = (await shift()).charge;
      assert(progress > 0.71 && progress < 0.9);
      await progressBar(page, progress);
      await shot("loosenHalf");
      await step(320);
      assert(!(await shift()).quiet);
      assert.equal(await page.locator("#hour-main .key-hold").count(), 0);
      await shot("waitLight");
      await step(860);
      assert.equal((await shift()).charge, progress);
      await hold("e", 543);
    } else {
      await hold("e", 1250);
    }
  } else {
    await go(302.12, 14.67);
    await toward(302.12, 16.48, -0.26);
    if (carry) await release();
    await check("assign");
    await shot(`assign${i}`);
    // Release and press again without an intervening simulation step.
    await page.keyboard.down("e");
    await step(995);
    await page.keyboard.up("e");
    await page.keyboard.down("e");
    await step(250);
    const again = await shift();
    assert(again.charge > 0.18 && again.charge < 0.25, JSON.stringify(again));
    assert.equal((await state()).story.hours.kept[i], null);
    await page.keyboard.up("e");
    await step(32);
    await hold("e", 526);
    assert(!(await shift()).open);
    await hold("e", 1352);
  }
  const s = await state();
  assert.equal(s.story.hours.kept[i], free, JSON.stringify(s.story.shift));
  await step(1915);
  await shot(`secured${i}`);
  await go(300, 14.25);
  await go(300, 17.73);
  await look(0, -0.054);
  await shot(`newPath${i}`);
  await go(300, 20.68);
  await step(720);
  await shot(`hall${i}`);
  if (i === 2 && process.env.EARLY_END) {
    const target = process.env.EARLY_END;
    const home = target === "rest";
    const x = home ? 295.75 : 304.25;
    await go(x, 21.48);
    await go(x, 22.58);
    await toward(x, 24.35, -0.036);
    await check(home ? "home" : "scheduled");
    await shot(`door${target}`);
    await hold("e", 1350);
    if (!home) await throughYears(target, x, tools);
    assert.equal((await shift()).ending, target);
    await step(target === "rest" ? 3560 : 2644);
    await shot(`${target}First`);
    await step(target === "rest" ? 3700 : 4143);
    await shot(`${target}Middle`);
    await step(2890);
    if (target === "loan") await shot(s.story.hours.reserved ? "remembered" : "unclaimed");
    await shot(`${target}Contact`);
    await step(2425);
    await shot(`${target}Late`);
    await step(4230);
    await shot(`${target}After`);
    await step(17433);
    assert.equal((await state()).mode, "end");
    await shot(`${target}Title`);
    const expected = { loan: "第三百六十期", loop: "这个男孩，你见一下", rest: "自然醒" };
    assert.equal((await page.locator("h1").textContent()).trim(), expected[target]);
    const { kept } = s.story.hours;
    const missed = kept.indexOf(false);
    const earliest = missed < 0 ? 2 : missed;
    const replay = s.replay >= 0 || !!s.shortcut;
    const controls = await page.locator("nav button").allTextContents();
    const rewindLabel = earliest === 2 ? "重回春茗阁" : `从${["设计部", "样板间"][earliest]}${replay ? "重温" : "重走"}`;
    assert.equal(await page.locator("#restart-night").textContent(), rewindLabel);
    assert.equal(controls.filter(text => text === "重回春茗阁").length, 1);
    assert.equal(await page.locator("#retry-tonight").count(), Number(earliest < 2));
    if (earliest < 2) {
      assert.deepEqual(controls.slice(0, 3), ["回到连廊", "重回春茗阁", rewindLabel]);
      const notice = await page.locator("#save-note").textContent();
      assert.match(notice, replay ? /不影响主线存档/ : /覆盖后续进度|重置本页后续进度/);
      assert.equal(notice.includes("剪片、放映各要一晚"), !kept[0] && !kept[1]);
    }
    if (target === "loan") {
      const note = await page.locator("#desc").textContent();
      assert.match(note, s.story.hours.reserved ? /小宁陪我来的/ : /没去复诊/);
      assert.doesNotMatch(note, s.story.hours.reserved ? /没去复诊/ : /小宁陪我来的/);
    }
    assert(!(await page.locator("#chapter-btn").count()));
    assert(!(await page.locator("#coffee-btn").isVisible()));
    await page.locator("#replay-film").click();
    await step(4700);
    assert.equal((await shift()).ending, target);
    assert.equal((await state()).mode, "play");
    assert(await page.locator("#skip-film").isVisible());
    if (home) await page.locator("#skip-film").click();
    else await press(target === "loan" ? "Space" : "Escape");
    await step(75);
    const skipped = await state();
    assert.equal(skipped.mode, "end");
    assert.equal(skipped.story.phrase, null);
    assert.equal((await page.locator("h1").textContent()).trim(), expected[target]);
    assert(!(await page.locator("#skip-film").isVisible()));
    await shot(`${target}Skip`);
    await page.locator("#replay-film").click();
    await step(29500);
    assert.equal((await state()).mode, "end");
    await page.locator("#again").click();
    await step(70);
    assert.equal((await shift()).stage, "hall");
    assert((await state()).player.z > 19);
    assert(!(await state()).story.messages.some((id) => ["quietMom", "loanReady", "loopAsk"].includes(id)));
    if (process.env.CHECK_RETURN) {
      await page.reload();
      await start("load");
      await step(200);
      assert.equal((await shift()).stage, "hall");
      assert.deepEqual((await state()).story.hours.kept, s.story.hours.kept);
      assert.equal((await state()).story.hours.reserved, s.story.hours.reserved);
      await go(295.75, 21.46);
      await go(295.75, 22.55);
      await toward(295.75, 24.35, -0.032);
      await hold("e", 1193);
      await step(31700);
      assert.equal((await state()).mode, "end");
      assert.equal((await shift()).ending, "rest");
      // CHECK_RETURN=tonight changes just the seat card, even when a prior
      // evening can be revisited. The original button still rewinds further.
      const tonight = process.env.CHECK_RETURN === "tonight" && earliest < 2;
      const from = tonight ? 2 : earliest;
      await page.locator(tonight ? "#retry-tonight" : "#restart-night").click();
      await step(97);
      const rewind = (await state()).story;
      assert.equal(rewind.round, from);
      assert.equal(rewind.shift.stage, "entry");
      if (from < 2) assert(!rewind.hours.reserved);
      else assert.equal(rewind.hours.reserved, s.story.hours.reserved);
      assert.deepEqual(
        rewind.hours.kept,
        s.story.hours.kept.map((r, j) => (j < from ? r : null)),
      );
      assert.deepEqual(rewind.meetings, s.story.meetings.map((answer, index) => (index <= from ? answer : null)));
      assert(!rewind.messages.includes("forkMom"));
      assert(!rewind.messages.includes("quietMom"));
      if (from < 2) assert(!rewind.messages.includes("three"));
      await shot(`rewound${from}`);
    }
    return;
  }
  assert((await shift()).allowed || i < 2);
  await go(300, 25.81);
  await look(0.008, -0.034);
  await shot(`port${i}`);
  await hold("w", 584);
  if (!i) {
    const entry = await state();
    assert.equal(entry.years?.year, 0, "The first shift ends on the train home");
    await supper(tools, 1, process.env.FAMILY || "home");
  }
  if (i === 2) await screening(tools);
  const crossed = await state();
  assert.equal(crossed.story.shift, null);
  assert(Math.abs(crossed.player.x - 220) < 0.06);
  assert(crossed.player.z > (i === 2 ? 50 : 0.6));
  assert(!crossed.story.arrival);
  await shot(`streetAgain${i}`);
};
