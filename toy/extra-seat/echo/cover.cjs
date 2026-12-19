// The first-frame still is captured from the game itself. No game UI, TTS,
// simulated input, native pointer lock, or audio output is used.
const path = require("node:path");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-speech-api"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1040 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () =>
        Promise.reject(new Error("stub"));
      document.exitPointerLock = () => {};
      window.requestAnimationFrame = () => 0;
    });
    await page.goto(
      pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html")
        .href,
      { timeout: 60000 },
    );
    await page.waitForFunction(
      () => window.render_game_to_text !== undefined,
      undefined,
      { polling: 125 },
    );
    const state = await page.evaluate(async () => {
      await document.fonts.ready;
      document.getElementById("overlay").hidden = true;
      document.getElementById("veil").hidden = true;
      window.advanceTime(0);
      return JSON.parse(window.render_game_to_text());
    });
    assert.equal(state.mode, "menu");
    assert.equal(state.story.chapter, "feast");
    assert(state.triangles > 10000);
    const image = await page.screenshot({ type: "jpeg", quality: 84 });
    const ok = await page.evaluate(async (data) => {
      const bmp = await createImageBitmap(
        await (await fetch("data:image/jpeg;base64," + data)).blob(),
      );
      const ctx = new OffscreenCanvas(89, 50).getContext("2d");
      ctx.drawImage(bmp, 0, 0, 89, 50);
      const pixels = ctx.getImageData(0, 0, 89, 50).data;
      let count = 0,
        min = 255,
        max = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const value = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
        if (value > 24 && pixels[i + 3]) count++;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      return (
        max - min > 69 &&
        count > 1200 &&
        document.querySelector("canvas").width >= 1500
      );
    }, image.toString("base64"));
    assert(ok);
    assert.deepEqual(errors, []);
    const target =
      process.env.COVER_FILE || path.join(__dirname, "panoramas/rental.jpg");
    fs.writeFileSync(target, image);
    console.log(target, image.length, state.location, state.triangles);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
