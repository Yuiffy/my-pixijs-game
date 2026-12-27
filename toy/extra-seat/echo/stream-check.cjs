// Run against the packaged standalone game with a local H.264 test signal.
// ffmpeg -f lavfi -i testsrc2=size=1920x1080:rate=60 -t 45 -an -preset ultrafast -pix_fmt yuv420p tmp/echo-stream.mp4
// ECHO_CLIP, ECHO_FILE, ECHO_ENTRY (start-btn, dates-btn, walk-btn or preview lab-btn), ECHO_FPS (30 or 60).
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { silentBrowser, serial } = require("./browser-check.cjs");

const movie = pathToFileURL(process.env.ECHO_CLIP || "tmp/echo-stream.mp4");
const game = pathToFileURL(process.env.ECHO_FILE || "public/games/extra-seat-echo/play.html");
const cap = process.env.ECHO_FPS === "30" ? 30 : 60;
const entry = process.env.ECHO_ENTRY || "start-btn";
const round = n => Math.round(n * 10) / 10;

// Video activity must be observed on the other pages. The game's own FPS
// cannot detect a stalled compositor or a starved video decoder.
async function monitor(context, index) {
  const page = await context.newPage();
  await page.goto(movie.href);
  return page.evaluateHandle(async offset => {
    const v = document.querySelector("video");
    v.loop = true;
    v.muted = true;
    v.controls = false;
    v.currentTime = offset;
    await v.play();
    let last = 0;
    let gap = 0;
    function frame(now) {
      if (last) gap = Math.max(gap, now - last);
      last = now;
      v.requestVideoFrameCallback(frame);
    }
    v.requestVideoFrameCallback(frame);
    return () => {
      const { droppedVideoFrames, totalVideoFrames } = v.getVideoPlaybackQuality();
      const sample = {
        lost: droppedVideoFrames,
        total: totalVideoFrames,
        wait: Math.max(gap, last ? performance.now() - last : 0),
        seen: !document.hidden && !v.paused,
      };
      gap = 0;
      return sample;
    };
  }, index);
}

(async () => {
  const browser = await silentBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 2560, height: 1440 } });
    await context.addInitScript(rate => {
      Element.prototype.requestPointerLock = () => Promise.reject(new Error("stub"));
      document.exitPointerLock = () => {};
      if (!window.location.pathname.endsWith(".html")) return;
      localStorage.setItem("echo.fps", String(rate));
      localStorage.setItem("chopsticks.echo.reunion.river", "1");
      window.graphics = 0;
      const { getContext } = HTMLCanvasElement.prototype;
      HTMLCanvasElement.prototype.getContext = function count(kind, ...args) {
        if (kind.startsWith("webgl")) window.graphics++;
        return getContext.call(this, kind, ...args);
      };
    }, cap);
    const channels = [];
    await serial([0, 1], async i => { channels.push(await monitor(context, i)); });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", e => { if (e.type() === "error") errors.push(e.text()); });
    const read = () => Promise.all(channels.map(m => m.evaluate(sample => sample())));
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const measure = async (label, action) => {
      const before = await read();
      const start = performance.now();
      await action();
      const after = await read();
      const time = (performance.now() - start) / 1000;
      const video = after.map(({ total, lost, wait, seen }, i) => ({
        fps: round((total - before[i].total) / time),
        lost: lost - before[i].lost,
        maxGapMs: Math.round(wait),
        seen,
      }));
      console.log(label, round(time), video);
      video.forEach(v => assert(v.seen && v.fps > 0, "video stopped or backgrounded"));
      return time;
    };
    await page.waitForTimeout(950);
    await measure("video only", () => page.waitForTimeout(1800));
    await measure("open", async () => {
      await page.goto(game.href);
      await page.waitForFunction(() => typeof window.render_game_to_text === "function");
      await page.waitForTimeout(500);
    });
    await measure("title", () => page.waitForTimeout(2200));
    assert.equal(await page.evaluate(() => window.graphics), 0);
    assert(!(await state()).performance.scheduled);
    await measure("enter", async () => {
      await page.locator(`#${entry}`).click();
      await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, { timeout: 60000 });
      await page.waitForTimeout(600);
    });
    const start = await state();
    assert.equal(start.mode, "play");
    const time = await measure("playing", () => page.evaluate(() => new Promise(resolve => {
      let j = 0;
      const hand = setInterval(() => {
        document.dispatchEvent(new MouseEvent("mousemove", { movementX: 2 * Math.cos(j / 25) }));
        j++;
        if (j >= 200) { clearInterval(hand); resolve(); }
      }, 25);
    })));
    const end = await state();
    const fps = (end.performance.count - start.performance.count) / time;
    console.log("game", { fps: round(fps), cap, draws: end.draws, textures: end.performance.textures });
    assert(fps > 0 && fps <= cap + 1 && end.draws > 0);
    if (entry === "lab-btn") {
      // Distinguish the cost of actively developing a print from that
      // of preparing the wedding hall behind the stairwell.
      await page.keyboard.down("w");
      await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).player.z >= 2.61);
      await page.keyboard.up("w");
      assert.equal((await state()).lab.near, "tray");
      await page.keyboard.press("e");
      await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).lab.zoom >= 0.98);
      const tray = await state();
      const elapsed = await measure("develop", async () => {
        await serial(["a", "d", "a", "d"], async (key, i) => {
          await page.keyboard.down(key);
          await page.waitForFunction(count => JSON.parse(window.render_game_to_text()).lab.passes === count, i + 1);
          await page.waitForTimeout(455);
          await page.keyboard.up(key);
        });
        await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).lab.developed);
        await page.waitForTimeout(870);
      });
      const film = await state();
      console.log("darkroom", { fps: round((film.performance.count - tray.performance.count) / elapsed), cap, passes: film.lab.passes });
      assert(film.lab.developed && film.lab.passes === 4);
      await page.keyboard.press("e");
      await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).lab.zoom === 0);
      await measure("stairs", async () => {
        await page.keyboard.down("d");
        await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).player.x <= -2.17);
        await page.keyboard.up("d");
        assert.equal((await state()).lab.near, "door");
        await page.keyboard.press("e");
        await page.waitForFunction(() => {
          const s = JSON.parse(window.render_game_to_text());
          return !s.lab && s.ready && s.stage === 6 && s.player.z > 128;
        });
      });
      assert.equal((await state()).keptPrint, false);
    }
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    const held = await state();
    await measure("background", () => page.waitForTimeout(1500));
    assert.equal(held.mode, "pause");
    assert(!held.performance.scheduled);
    assert.equal((await state()).performance.count, held.performance.count);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
