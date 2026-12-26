// A prior playthrough at the player's old-house checkpoint. The former
// storage entry must stay usable even after starting another night.
const { silentBrowser } = require("./browser-check.cjs");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await silentBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => Promise.reject(new Error("test, no native mouse capture"));
      document.exitPointerLock = () => {};
      window.requestAnimationFrame = () => 0;
    });
    const slot = "chopsticks.echo.full";
    const save = {
      stage: 7,
      items: [1, 5, 8],
      time: 741.5,
      lost: 2,
      echoGates: [true, true],
      open: [true, true, true],
    };
    await page.goto(pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href);
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [slot, save]);
    const start = (id) => page.evaluate((target) => {
        document.getElementById(target).click();
        window.advanceTime(51);
        return JSON.parse(window.render_game_to_text());
      }, id);
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    const fresh = await start("start-btn");
    assert.equal(fresh.story.chapter, "feast");
    assert.equal(fresh.lost, 0);
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    const current = () => page.evaluate(() => localStorage.getItem(
          document.body.dataset.preview === "rain"
            ? "chopsticks.echo.saturday"
            : "chopsticks.echo.reunion",
        ),);
    const latest = await current();
    assert(latest);
    const fromOld = await start("legacy-btn");
    assert.equal(fromOld.shortcut, "legacy");
    assert.equal(await current(), latest);
    assert.equal(fromOld.story.chapter, "city");
    assert.equal(fromOld.stage, 7);
    assert.equal(fromOld.lost, 2);
    assert.equal(fromOld.location, "老屋");
    assert.deepEqual(fromOld.items, save.items);
    assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), slot), save);
    assert.deepEqual(errors, []);
    console.log("Legacy old-house slot intact, three items and two previous deaths restored");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
