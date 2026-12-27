// Real RAF, normal pointer events. Do not request native mouse capture in tests.
const { silentBrowser } = require("./browser-check.cjs");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs");

(async () => {
  const browser = await silentBrowser();
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      window.attempts = 0;
      Element.prototype.requestPointerLock = () => {
        window.attempts++;
        return Promise.reject(new Error("stub: blocked"));
      };
      document.exitPointerLock = () => {};
      const { connect } = DynamicsCompressorNode.prototype;
      DynamicsCompressorNode.prototype.connect = function connectLevel(...args) {
        const analyser = this.context.createAnalyser();
        connect.call(this, analyser);
        window.level = () => {
          const samples = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(samples);
          return Math.sqrt(samples.reduce((a, b) => a + b * b, 0) / samples.length);
        };
        return connect.apply(this, args);
      };
      window.times = [];
      function frame(t) {
        window.times.push(t);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    await page.goto(pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href);
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    const status = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const move = (x, y) => page.evaluate(
        ([dx, dy]) => document.dispatchEvent(
            new MouseEvent("mousemove", {
              movementX: dx,
              movementY: dy,
              buttons: 0,
            }),
          ),
        [x, y],
      );
    const level = () => page.evaluate(() => window.level());
    const title = await status();
    assert.equal(title.performance.cap, 60);
    assert.equal(title.performance.scheduled, false);
    assert.equal(title.quality, null);
    await page.locator("#fps-limit").click();
    assert.equal((await status()).performance.cap, 30);
    assert.equal((await status()).quality, null);
    await page.locator("#fps-limit").click();
    await page.locator("#dates-btn").click();
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, {
      polling: 70,
      timeout: 30000,
    });
    await page.locator("#threshold").waitFor({ state: "hidden" });
    const first = await status();
    assert.equal(first.mode, "play");
    assert.equal(first.mouse.locked, false);
    assert.equal(await page.evaluate(() => window.attempts), 1);
    await move(120, -36);
    const after = await status();
    assert(Math.abs(after.player.yaw - first.player.yaw + 0.306) < 0.002);
    assert(Math.abs(after.player.pitch - first.player.pitch - 0.0918) < 0.002);
    assert(!after.player.listen);
    await page.keyboard.down("Alt");
    await move(300, 40);
    assert.equal((await status()).player.yaw, after.player.yaw);
    await page.keyboard.up("Alt");
    const button = (index, pressed) => page.evaluate(
        ([b, down]) => document.querySelector("canvas").dispatchEvent(
            new MouseEvent(down ? "mousedown" : "mouseup", {
              bubbles: true,
              button: b,
            }),
          ),
        [index, pressed],
      );
    await button(2, true);
    assert((await status()).player.listen);
    await page.keyboard.down("q");
    await button(2, false);
    assert((await status()).player.listen);
    await page.keyboard.up("q");
    assert(!(await status()).player.listen);
    await button(0, true);
    await button(0, false);
    assert((await status()).ammo.some((t) => t > 0));
    await page.waitForTimeout(680);
    const playing = await level();
    assert(playing > 0.001);
    await page.evaluate(() => {
      window.times = [];
    });
    const tally = () => page.evaluate(() => ({ ...JSON.parse(window.render_game_to_text()).performance, t: performance.now() }));
    const rate = (a, b) => ((b.count - a.count) * 1000) / (b.t - a.t);
    const from = await tally();
    await page.waitForTimeout(2310);
    const capped = rate(from, await tally());
    assert(capped > 0 && capped < 61.5, `60 fps limit was exceeded, got ${capped}`);
    const sample = await page.evaluate(() => {
      const { times } = window;
      const dt = times
        .slice(1)
        .map((t, i) => t - times[i])
        .sort((a, b) => a - b);
      const canvas = document.querySelector("canvas");
      return {
        displayHz: Math.round((dt.length * 1000) / (times.at(-1) - times[0])),
        median: dt[Math.floor(dt.length * 0.5)],
        p95: dt[Math.floor(dt.length * 0.95)],
        size: [canvas.width, canvas.height],
      };
    });
    assert(sample.displayHz > 0);
    console.log({ sample, playing, capped });
    await page.keyboard.press("Escape");
    const paused = await status();
    assert.equal(paused.mode, "pause");
    await move(-230, 100);
    await page.setViewportSize({ width: 1056, height: 660 });
    await page.waitForTimeout(855);
    const silent = await level();
    console.log({ silent });
    assert(silent < 0.0001);
    const frozen = await status();
    assert.equal(frozen.focusLight.mode, "自然");
    await page.locator("#edge-mode").click();
    assert.equal((await status()).focusLight.mode, "明亮");
    assert(!frozen.performance.scheduled);
    assert.equal(frozen.performance.count, paused.performance.count);
    assert.equal(frozen.time, paused.time);
    assert.equal(frozen.player.yaw, paused.player.yaw);
    fs.mkdirSync("tmp/echo", { recursive: true });
    await page.screenshot({ path: "tmp/echo/resized.png" });
    await page.locator("#mouse-number").fill("1.50");
    await page.locator("#mouse-number").press("Enter");
    assert.equal(await page.locator("#mouse-range").inputValue(), "1.5");
    await page.locator("#fps-limit").click();
    assert.equal((await status()).performance.cap, 30);
    await page.locator("#resume").click();
    const resumed = await status();
    assert.equal(resumed.mouse.sensitivity, 1.5);
    await move(100, 0);
    assert(Math.abs((await status()).player.yaw - resumed.player.yaw + 0.3825) < 0.003);
    const slow = await tally();
    await page.waitForTimeout(1120);
    const saving = rate(slow, await tally());
    assert(saving > 0 && saving < 32, `30 fps limit was exceeded, got ${saving}`);
    console.log({ saving });
    assert((await level()) > 0.001);
    await page.keyboard.press("m");
    await page.waitForTimeout(840);
    assert((await level()) < 0.0001);
    await page.keyboard.press("m");
    await page.keyboard.down("w");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await page.keyboard.up("w");
    assert.equal((await status()).mode, "pause");
    const blur = await tally();
    assert(!blur.scheduled);
    await page.waitForTimeout(310);
    assert.equal((await tally()).count, blur.count);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.locator("#resume").click();
    await page.waitForTimeout(210);
    assert((await tally()).count > blur.count);
    await page.keyboard.press("Escape");
    const live = await tally();
    await page.locator("#to-title").click();
    assert.equal((await status()).mode, "menu");
    assert.equal(await page.locator("#first-view").isVisible(), true);
    const asleep = await tally();
    assert(!asleep.scheduled);
    assert(asleep.textures < live.textures && asleep.geometries < live.geometries);
    // Re-enter through the real loader, without window.advanceTime(). A
    // released scene must upload again without duplicating its colliders.
    await page.locator("#dates-btn").click();
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, {
      polling: 75,
      timeout: 30000,
    });
    await page.locator("#threshold").waitFor({ state: "hidden" });
    const replay = await status();
    assert.equal(replay.mode, "play");
    assert(replay.performance.textures > asleep.textures && replay.performance.geometries > asleep.geometries);
    assert(replay.draws > 0 && replay.triangles > 0);
    await page.keyboard.down("w");
    await page.waitForTimeout(340);
    await page.keyboard.up("w");
    const walked = await status();
    assert(Math.hypot(replay.player.x - walked.player.x, replay.player.z - walked.player.z) > 0.05);
    console.log({ textures: [live.textures, asleep.textures, replay.performance.textures] });
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    assert.equal((await status()).performance.cap, 30);
    assert.equal((await status()).mouse.sensitivity, 1.5);
    assert.equal((await status()).focusLight.mode, "明亮");
    assert.deepEqual(errors, []);
    console.log("Live movement, sensitivity, pause, audio and blur passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
