// Pass an optional previous site entry after the current one. Compare the
// same cold/warm title under identical serving and gzip rules. Payload bytes
// exclude headers. No browser cache is shared between separate versions.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { silentBrowser, serial } = require("./browser-check.cjs");
const { serveEcho } = require("./web-fixture.cjs");

async function measure(browser, file, current) {
  const { url, requests, close } = await serveEcho(file);
  const context = await browser.newContext({ viewport: { width: 760, height: 430 } });
  const errors = [];
  const capture = async () => {
    requests.length = 0;
    const page = await context.newPage();
    page.on("pageerror", err => errors.push(err.message));
    page.on("response", r => { if (!r.ok()) errors.push(String(r.status())); });
    await page.goto(url);
    await page.waitForFunction(() => typeof window.render_game_to_text === "function");
    await page.waitForFunction(() => document.getElementById("first-view").naturalWidth > 0);
    const state = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
    assert.equal(state.mode, "menu");
    assert.equal(state.quality, null);
    assert(!state.performance.scheduled);
    assert(await page.locator("#start-btn").isVisible());
    await page.close();
    assert.deepEqual(errors, []);
    return {
      requests: requests.length,
      raw: requests.reduce((sum, item) => sum + item.raw, 0),
      gzip: requests.reduce((sum, item) => sum + item.bytes, 0),
    };
  };
  try {
    await context.addInitScript(() => {
      Element.prototype.requestPointerLock = () => Promise.reject(new Error("Quiet title test"));
      document.exitPointerLock = () => {};
      if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    });
    const cold = await capture();
    const warm = await capture();
    console.log(JSON.stringify({ file, cold, warm }));
    if (current) {
      assert.equal(cold.requests, 4);
      assert.equal(warm.requests, 1);
      assert(warm.raw < 80 * 1024);
      assert(cold.gzip < 1.5 * 1024 * 1024);
      const local = await context.newPage();
      local.on("pageerror", err => errors.push(err.message));
      await local.goto(pathToFileURL(path.resolve(file)).href);
      assert(await local.locator("#echo-local").isVisible());
      assert.equal(await local.evaluate(() => typeof window.render_game_to_text), "undefined");
      assert.deepEqual(errors, []);
      await local.close();
      console.log("Local site copy identifies the offline player");
    }
  } finally {
    close();
    await context.close();
  }
}

(async () => {
  const browser = await silentBrowser();
  const files = process.argv.slice(2);
  if (!files.length) files.push(process.env.ECHO_FILE || "public/games/extra-seat-echo/play.html");
  try {
    await serial(files, (file, i) => measure(browser, file, !i));
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
