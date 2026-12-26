const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

module.exports = async ({ page, step, state, shot, start, press }) => {
  const preview = await page.evaluate(() => document.body.dataset.preview === "rain");
  const stored = () => page.evaluate(() => [
      localStorage.getItem("chopsticks.echo.saturday"),
      localStorage.getItem("chopsticks.echo.reunion"),
    ]);
  const open = () => start("chapter-btn");
  const reload = async () => {
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 75,
      timeout: 45000,
    });
    await step(350);
  };
  if (!preview) {
    assert.equal(await page.locator("#chapter-btn").count(), 0);
    assert.equal(
      await page.locator("#coffee-btn,#studio-btn").evaluateAll((nodes) => nodes.every((n) => n.hidden)),
      true,
    );
    await page.evaluate(() => localStorage.setItem("chopsticks.echo.lin.photo", "open"));
    await reload();
  }
  await shot("title");
  // Seed the actual, ordinary save slot. The following replays must not move it.
  await start("walk-btn");
  await step(1400);
  const prior = await stored();
  await press("Escape");
  await start("to-title");
  assert.equal((await state()).mode, "menu");
  assert.deepEqual(await stored(), prior);
  const save = JSON.parse(prior[Number(!preview)]);
  assert(save.dream.met && save.stage === 0);
  await reload();
  await shot("loadedTitle");
  // A returning player can drop into the lift or the original solo route
  // without silently replacing their night, even when restarting the shortcut.
  await serial(preview ? ["walk"] : ["walk", "city"], async (kind) => {
    await start(`${kind}-btn`);
    await step(850);
    assert.equal((await state()).shortcut, kind);
    await press("Escape");
    await start("restart-chapter");
    assert.equal((await state()).shortcut, kind);
    await press("Escape");
    await start("leave-replay");
    assert.equal((await state()).shortcut, null);
    assert.deepEqual(await stored(), prior);
  });
  await open();
  assert.equal((await state()).desk, 4);
  await page.evaluate(() => document.querySelector("#chapter-photo").decode());
  await shot("desk");
  await press("ArrowDown");
  assert.equal((await state()).desk, 5);
  await press("ArrowRight");
  assert.equal((await state()).desk, 6);
  await shot("deskTrain");
  await press("Escape");
  assert.equal((await state()).desk, null);
  assert.equal((await state()).mode, "menu");
  const stops = Array.from({ length: 11 }, (_, i) => i);
  await serial(stops, async (i) => {
    await open();
    if (!i) await press("Home");
    else if (i === 10) await press("End");
    else await page
        .locator("#chapters button")
        .nth(i)
        .evaluate((n) => n.click());
    await page.evaluate(() => document.querySelector("#chapter-photo").decode());
    assert(await page.locator("#chapter-photo").evaluate((el) => el.naturalWidth >= 540));
    assert.equal((await state()).desk, i);
    if (i % 2) await start("chapter-go");
    else await press("Enter");
    await step(330);
    const s = await state();
    assert.equal(s.mode, "play");
    assert.equal(s.ready, true);
    assert.equal(s.desk, null);
    assert.equal(s.replay, i);
    assert.equal(s.stage, Math.max(0, i - 3));
    assert.equal(s.story.chapter, ["feast", "date", "last"][i] || "city");
    assert.equal(!!s.walk?.signal, i >= 5);
    assert.equal(!!s.side.visit.drawing, i >= 8);
    assert(s.draws > 0);
    await shot(`stop${i}`);
    await press("Escape");
    assert.equal((await state()).mode, "pause");
    if (i === 4) {
      await shot("revisitPause");
      await start("restart-chapter");
      assert.equal((await state()).replay, 4);
      await press("Escape");
      await open();
      await press("ArrowUp");
      await press("Escape");
      assert.equal((await state()).mode, "pause");
    }
    await start("leave-replay");
    assert.equal((await state()).mode, "menu");
    assert.equal((await state()).replay, -1);
    assert.deepEqual(await stored(), prior);
  });
  await start("load");
  const s = await state();
  assert.equal(s.mode, "play");
  assert.equal(s.stage, save.stage);
  assert.equal(s.story.chapter, save.dream.chapter);
  assert.equal(s.story.met, true);
  assert.equal(s.replay, -1);
  console.log("11 chapter starts and original save verified", preview ? "preview" : "release");
};
