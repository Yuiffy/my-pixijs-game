const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

module.exports = async ({ page, step, state, shot, start, press }) => {
  const preview = await page.evaluate(() => document.body.dataset.preview === "rain");
  const stored = () => page.evaluate(() => [
      localStorage.getItem("chopsticks.echo.saturday"),
      localStorage.getItem("chopsticks.echo.reunion"),
    ]);
  const open = () => start("chapter-btn");
  async function decoded() {
    await page.waitForFunction(() => !!document.querySelector("#chapter-photo").src, undefined, { polling: 50, timeout: 17000 });
    await page.evaluate(() => document.querySelector("#chapter-photo").decode());
  }
  const reload = async () => {
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 75,
      timeout: 45000,
    });
    await step(350);
  };
  if (!(await state()).river) {
    // On a genuinely fresh title these are still locked. Check that opening
    // the catalog cannot set either the badge or a checkpoint on its own.
    assert.equal(await page.locator("#chapter-btn,#walk-btn,#city-btn").count(), 0);
    assert.equal((await state()).quality, null);
    assert.deepEqual(await stored(), [null, null]);
    await page.evaluate((trial) => {
      const slot = trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(`${slot}.river`, "1");
    }, preview);
    await reload();
    assert((await state()).river);
  }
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
  await start("start-btn");
  assert(await page.locator("#new-night").isVisible());
  assert.equal(await page.evaluate(() => document.activeElement.id), "keep-save");
  assert.equal(await page.locator("#keep-print").isVisible(), false);
  assert.match(await page.locator("#previous-stop").textContent(), /先别发群里/);
  await press("Enter");
  assert(!await page.locator("#new-night").isVisible());
  await start("start-btn");
  await press("Escape");
  assert(!await page.locator("#new-night").isVisible());
  assert.deepEqual(await stored(), prior);
  assert.equal((await state()).mode, "menu");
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
  await decoded();
  await shot("desk");
  await press("ArrowDown");
  assert.equal((await state()).desk, 5);
  await press("ArrowRight");
  assert.equal((await state()).desk, 6);
  await shot("deskTrain");
  await press("Escape");
  assert.equal((await state()).desk, null);
  assert.equal((await state()).mode, "menu");
  const stops = Array.from({ length: 12 }, (_, i) => i);
  await serial(stops, async (i) => {
    await open();
    if (!i) await press("Home");
    else if (i === 11) await press("End");
    else await page
        .locator("#chapters button")
        .nth(i)
        .evaluate((n) => n.click());
    await decoded();
    assert(await page.locator("#chapter-photo").evaluate((el) => el.naturalWidth >= 540));
    assert.equal((await state()).desk, i);
    if (i % 2) await start("chapter-go");
    else await press("Enter");
    if (process.env.ECHO_HTTP) {
      await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, {
        polling: 50,
        timeout: 16000,
      });
    }
    await step(330);
    const s = await state();
    assert.equal(s.mode, "play");
    assert.equal(s.ready, true);
    assert.equal(s.desk, null);
    assert.equal(s.replay, i);
    assert.equal(s.stage, Math.max(0, i - (i > 9 ? 4 : 3)));
    assert.equal(!!s.lab, i === 9);
    assert.equal(s.story.chapter, ["feast", "date", "last"][i] || "city");
    assert.equal(!!s.walk?.signal, i >= 5);
    assert.equal(!!s.side.visit.drawing, i >= 8);
    assert(s.draws > 0);
    assert(s.mix.voiceCount <= 36 && s.mix.scoreCount <= 4);
    assert(s.mix.network.cached <= 3 && s.mix.network.tracks <= 7);
    assert.equal(s.mix.failures, 0);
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
  console.log("12 chapter starts and original save verified", preview ? "preview" : "release");
};
