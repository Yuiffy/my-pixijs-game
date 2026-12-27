// Benchmark in a disposable, muted Chrome context. No real pointer lock,
// mouse movement or system setting changes. Only call public game controls.
const { silentBrowser, serial } = require("./browser-check.cjs");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const base = process.env.SHOT_DIR || "tmp/echo-v3/profile/";
(async () => {
  fs.mkdirSync(base, { recursive: true });
  const browser = await silentBrowser();
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: { width: Number(process.env.WIDTH) || 2497, height: Number(process.env.HEIGHT) || 1160 },
    });
    page.on("pageerror", (e) => {
      errors.push(String(e));
      console.error(e);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => Promise.reject(new Error("stub"));
      document.exitPointerLock = () => {};
      const raf = window.requestAnimationFrame.bind(window);
      window.raf = raf;
      // Game frames are fully controlled. The sampling clock is still RAF.
      window.requestAnimationFrame = () => 0;
      window.press = (key, down) => window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code: key }));
      window.clickId = (id) => document.getElementById(id).click();
      window.statusGame = () => JSON.parse(window.render_game_to_text());
      window.hold = (keys, duration) => {
        keys.forEach((k) => window.press(k, true));
        window.advanceTime(duration);
        keys.forEach((k) => window.press(k, false));
      };
      window.moveView = (dx, dy = 0) => {
        const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 93);
        for (let i = 0; i < m; i++) {
          const d = (v) => Math.round((v * (i + 1)) / m) - Math.round((v * i) / m);
          document.dispatchEvent(new MouseEvent("mousemove", { movementX: d(dx), movementY: d(dy) }));
        }
      };
      window.face = (x, z) => {
        const { player: p } = window.statusGame();
        const target = Math.atan2(x - p.x, z - p.z);
        window.moveView((p.yaw - target) / 0.00255, p.pitch / 0.00255);
      };
      window.go = (x, z) => {
        const p = window.statusGame().player;
        window.face(x, z);
        window.hold(["KeyW", "ShiftLeft"], Math.hypot(x - p.x, z - p.z) / 0.00465);
      };
      window.enter = (id) => new Promise((resolve) => {
          window.clickId(id);
          setTimeout(() => {
            window.advanceTime(2500);
            resolve();
          }, 30);
        });
      window.sample = (ms = 1750) => new Promise((resolve) => {
          let start = -1;
          let prior = -1;
          const d = [];
          let n = 0;
          let lag = 0;
          function frame(now) {
            if (start < 0) start = now;
            if (now - start > 240) d.push(now - prior);
            prior = now;
            // Don't let the time of day steal control of the test player's gaze.
            const rotation = Math.round(4 * Math.cos(n * 0.157));
            window.moveView(rotation);
            const begin = performance.now();
            window.advanceTime(4);
            lag = Math.max(lag, performance.now() - begin);
            n++;
            if (now - start < ms || d.length < 7) return window.raf(frame);
            const status = window.statusGame();
            const can = document.querySelector("canvas");
            d.sort((a, b) => a - b);
            resolve({
              quality: status.quality,
              area: status.location,
              draws: status.draws,
              triangles: status.triangles,
              buffer: [can.width, can.height],
              fps: Math.round((d.length * 1000) / d.reduce((a, b) => a + b, 0)),
              median: +d[Math.floor(0.5 * d.length)].toFixed(2),
              p95: +d[Math.floor(0.95 * d.length)].toFixed(2),
              maxSubmit: +lag.toFixed(2),
            });
          }
          window.raf(frame);
        });
    });
    const url = pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href;
    const time = Date.now();
    await page.goto(url);
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    await page.evaluate(() => window.enter("start-btn"));
    console.log("ready", Date.now() - time);
    const read = () => page.evaluate(() => window.statusGame());
    const ran = [];
    const measure = async (id, shot = false) => {
      const result = await page.evaluate(() => window.sample());
      console.log(id, JSON.stringify(result));
      ran.push({ id, ...result });
      assert.deepEqual(errors, []);
      assert(result.draws > 7 && result.triangles > 6000);
      if (shot && process.env.CAPTURE) {
        const png = await page.screenshot({ path: `${base + id}.png` });
        const visible = await page.evaluate(async (data) => {
          const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
          const ctx = new OffscreenCanvas(97, 58).getContext("2d");
          ctx.drawImage(img, 0, 0, 97, 58);
          const pixels = ctx.getImageData(0, 0, 97, 58).data;
          let light = 0;
          let lo = 255;
          let hi = 0;
          for (let n = 0; n < pixels.length; n += 4) {
            const v = Math.max(pixels[n], pixels[n + 1], pixels[n + 2]);
            if (v > 22 && pixels[n + 3]) light++;
            lo = Math.min(v, lo);
            hi = Math.max(v, hi);
          }
          return light > 500 && hi - lo > 45;
        }, png.toString("base64"));
        assert(visible);
      }
    };
    await measure("apartment", true);
    await page.evaluate(() => {
      window.go(100, 4.23);
      window.hold(["KeyE"], 560);
      window.go(100, 16.1);
      window.go(97.45, 16.1);
      window.go(97.45, 24.9);
      window.go(100, 24.9);
      window.go(100, 44.7);
      window.hold(["KeyE"], 710);
      window.go(100, 52.6);
    });
    assert((await read()).player.z > 52);
    await measure("family", true);
    assert.equal((await read()).quality, "balanced");
    await serial(["light", "fine", "balanced"], async (expected) => {
      await page.evaluate(() => {
        window.hold(["Escape"], 25);
        window.clickId("quality");
        window.clickId("resume");
        window.advanceTime(33);
      });
      assert.equal((await read()).quality, expected);
      await measure(expected, true);
    });
    await page.evaluate(() => {
      window.go(95, 52.6);
      window.go(95, 64.3);
      window.go(100, 64.3);
      window.go(100, 65.55);
      window.hold(["KeyE"], 510);
      // Step past the private dining room and finish the full waking motion.
      window.go(100, 69.48);
      window.face(100, 73);
      window.hold(["KeyW"], 890);
      window.advanceTime(4308);
      window.go(100, 4.2);
      window.hold(["KeyE"], 510);
      window.go(100, 16.1);
      window.go(102.55, 16.1);
      window.go(102.55, 24.9);
      window.go(100, 24.9);
      window.go(100, 44.7);
      window.hold(["KeyE"], 510);
      window.face(100, 48);
      window.hold(["KeyW"], 970);
      window.advanceTime(890);
      window.go(220, 7.6);
    });
    assert.equal((await read()).story.chapter, "date");
    await measure("terrace", true);
    await page.evaluate(() => {
      window.go(220, 11);
      // Leaving the table ends the meeting. The chase starts only after
      // the message, so wait for it before measuring the run.
      window.go(220, 5.3);
      window.face(220, 18);
      for (let i = 0; i < 76 && !window.statusGame().story.chase; i++) window.advanceTime(196);
      window.advanceTime(1400);
    });
    await measure("pursuit", true);
    const end = await read();
    assert(end.story.chase);
    assert.equal(end.mix.failures, 0);
    assert.deepEqual(errors, []);
    fs.writeFileSync(`${base}profile.json`, JSON.stringify(ran, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
