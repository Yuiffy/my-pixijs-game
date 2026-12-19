const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [
      process.cwd(),
      path.join(
        process.env.USERPROFILE || process.env.HOME,
        ".codex/skills/develop-web-game",
      ),
    ],
  }),
);
const dest = path.resolve(__dirname, "../../output/suirun/box");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-speech-api"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 640 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => {};
      document.exitPointerLock = () => {};
      if (window.speechSynthesis) speechSynthesis.speak = () => {};
      window.requestAnimationFrame = () => 1;
    });
    await page.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (u.hostname === "parent.test")
        return route.fulfill({
          contentType: "text/html",
          body: '<button id="other">Parent</button><iframe style="position:absolute;left:0;top:65px;border:0" width="960" height="540" sandbox="allow-scripts allow-same-origin" src="https://child.test/index.html"></iframe>',
        });
      if (u.hostname === "child.test")
        return route.fulfill({
          path: path.join(dest, path.basename(u.pathname)),
        });
      return route.fulfill({ contentType: "application/javascript", body: "" });
    });
    await page.goto("https://parent.test/");
    const f = page.frame({ url: /child\.test/ });
    await f.waitForFunction(
      () =>
        window.render_game_to_text &&
        JSON.parse(render_game_to_text()).mode === "menu",
      null,
      { polling: 50 },
    );
    const read = async (ms = 0) =>
      f.evaluate((dt) => {
        window.advanceTime(dt);
        const { mode, p } = JSON.parse(render_game_to_text());
        return {
          focus: document.hasFocus(),
          target: document.activeElement.tagName,
          mode,
          x: p.x,
          y: p.y,
        };
      }, ms);
    await page.click("#other");
    await page.mouse.click(302, 341);
    const start = await read();
    await page.keyboard.down("d");
    const run = await read(350);
    await page.keyboard.up("d");
    console.log({ start, run });
    assert.equal(start.mode, "play");
    assert(run.x > start.x + 50);
    await page.keyboard.down("Space");
    const jump = await read(130);
    await page.keyboard.up("Space");
    assert(jump.y < start.y - 25);
    await page.click("#other");
    assert.equal((await read()).mode, "pause");
    await page.mouse.click(480, 296);
    assert.equal((await read()).mode, "play");
    await page.keyboard.down("ArrowLeft");
    const back = await read(460);
    await page.keyboard.up("ArrowLeft");
    assert(back.x < jump.x);
    assert.deepEqual(errors, []);
    console.log(
      "PASS embedded movement, jump, blur pause, click resume and arrow keys",
      jump,
      back,
    );
  } finally {
    await browser.close();
  }
})();
