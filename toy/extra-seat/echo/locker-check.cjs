const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

// STARE=brief|phone|long|repeat|ignore|block. Run from the actual stairs or
// from JUMP=1, using only relative mouse events in the quiet test tab.
module.exports = async function checkLockers({ page, state, step, toward, look, go, press, shot }) {
  const scenario = process.env.STARE;
  const latest = async () => (await state()).walk.lockers;
  const follow = async (seconds, target = "lockers", pitch = -0.104) => {
    let left = Math.round(seconds * 1000);
    await serial(Array(Math.ceil(left / 124)).fill(0), async () => {
      const actor = (await state()).walk[target];
      await toward(actor.x, actor.z, pitch);
      const span = Math.min(left, 124);
      await step(span);
      left -= span;
    });
  };
  const waitFor = async (phase, left = 80) => {
    if ((await latest()).phase === phase) return;
    assert(left > 0, JSON.stringify([phase, await latest(), (await state()).story.phrase]));
    await step(156);
    await waitFor(phase, left - 1);
  };
  if ((await state()).player.z < 24.4) await go(0, 24.66);
  await look(0, -0.128);
  await shot("walkOut");
  if (scenario === "block") {
    await go(-3.81, 24.91, "Shift");
    await look(-Math.PI / 2, -0.86);
    await step(6350);
    const passer = await latest();
    assert(passer.posted && Math.abs(passer.z - 24.91) > 0.58, JSON.stringify(passer));
    await step(13500);
    assert.equal((await latest()).leg, 6);
    assert(!(await state()).walk.looked);
    await go(0, 24.66);
    return;
  }
  if (scenario === "brief" || scenario === "phone") {
    await follow(0.34);
    assert((await latest()).attention < 0.47);
    if (scenario === "phone") {
      await press("Tab");
      await follow(2.3);
      await press("Tab");
    }
    await follow(2.56, "lockers", -1.05);
    await look(0);
    await step(3350);
    assert(!(await state()).walk.looked);
    assert.equal((await latest()).phase, "passing");
    return;
  }
  if (scenario === "repeat") {
    await serial([0, 1, 2], async (index) => {
      if (index) await follow(0.34, "lin");
      await follow(0.432);
    });
    assert.equal((await latest()).looks, 3);
  } else {
    await follow(0.71);
    await shot("redBraid");
    await follow(0.75);
    await shot("redCardigan");
    await follow(0.87);
    assert.equal((await latest()).looks, 1);
    assert((await latest()).attention > 2.04);
  }
  await follow(0.67);
  await waitFor("waiting");
  await step(391);
  assert.equal((await state()).story.phrase, "passLook");
  assert((await state()).walk.looked);
  await shot("postOffice");
  if (scenario === "ignore") {
    await look(0, -0.7);
    await waitFor("silence");
    assert.equal((await state()).story.phrase, "passLeave");
    await shot("withdraw");
  } else {
    await follow(0.68, "lin");
    const current = await state();
    assert.equal(current.nearby?.kind, "apologize");
    assert(current.walk.lockers.frown > 0.86);
    assert(await page.locator('#cmd kbd[data-key="E"]').isVisible());
    await shot("linNoticed");
    await press("e");
    await waitFor("sorry");
    assert.equal((await state()).story.phrase, "passSorry");
    await shot("sorry");
    await waitFor("friends");
    await follow(0.72, "lin");
    assert((await latest()).soft > 0.73);
    assert.equal((await state()).story.phrase, "passBack");
    await shot("linAnswer");
  }
  await waitFor("done");
  assert((await latest()).posted);
  assert((await latest()).leg >= 3);
  assert(!(await state()).walk.alarm);
  assert.equal((await state()).stage, 1);
  if (process.env.RELOAD_LOOK) {
    const slot = await page.evaluate(() => {
      const key = document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      return JSON.parse(localStorage.getItem(key));
    });
    assert(slot.walk.looked && slot.stage === 1);
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 40,
    });
    await page.evaluate(() => document.getElementById("load").click());
    await step(546);
    await follow(3.65);
    assert.equal((await latest()).phase, "done");
    assert.equal((await latest()).looks, 0);
  }
};
