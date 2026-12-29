// Only synthetic browser events. Never ask Windows to capture or move its cursor.
const { silentBrowser, serial } = require("./browser-check.cjs");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await silentBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1420, height: 790 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.addInitScript(() => {
      let lock = null;
      let mode = "raw";
      window.lockCases = {
        requests: [],
        set(v) {
          mode = v;
        },
      };
      Object.defineProperty(document, "pointerLockElement", { get: () => lock });
      Element.prototype.requestPointerLock = function lockPointer(options) {
        window.lockCases.requests.push(!!options?.unadjustedMovement);
        if (mode === "denied") return Promise.reject(new DOMException("denied", "NotAllowedError"));
        if (mode === "accelerated" && options?.unadjustedMovement) return Promise.reject(new DOMException("unsupported", "NotSupportedError"));
        lock = this;
        document.dispatchEvent(new Event("pointerlockchange"));
        return Promise.resolve();
      };
      document.exitPointerLock = () => {
        lock = null;
        document.dispatchEvent(new Event("pointerlockchange"));
      };
      window.requestAnimationFrame = () => 0;
      window.motion = (x, y, n) => {
        for (let i = 0; i < n; i++) document.dispatchEvent(new MouseEvent("mousemove", { movementX: x, movementY: y, buttons: 0 }));
      };
    });
    await page.goto(pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href);
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const click = async (id) => page.evaluate((i) => {
        document.getElementById(i).click();
        window.advanceTime(70);
      }, id);
    const look = (x, y, n = 1) => page.evaluate(([dx, dy, m]) => window.motion(dx, dy, m), [x, y, n]);
    const almost = (v, goal) => assert(Math.abs(v - goal) < 0.002, `${String(v)} vs ${goal}`);
    const view = () => page.evaluate(() => {
      const surface = document.querySelector("canvas");
      return [surface.width, surface.height];
    });
    await click("start-btn");
    // The folder version can still be waiting for its first recording.
    // With the display clock frozen, draw the room once it is really ready.
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, { polling: 75 });
    await page.evaluate(() => window.advanceTime(0));
    const waking = await state();
    const shaded = await view();
    assert(shaded[0] * shaded[1] < 450000);
    const eyelids = await page.locator("#lids").evaluate(el => [el.hidden, el.style.getPropertyValue("--eye")]);
    assert.equal(eyelids[0], false, JSON.stringify([waking.mode, waking.story.wake, waking.draws, eyelids]));
    assert.equal(parseFloat(eyelids[1]), 0);
    await page.evaluate(() => {
      window.advanceTime(410);
      window.advanceTime(17);
    });
    const awake = await state();
    const opened = await view();
    assert(opened[0] * opened[1] > 900000);
    assert.equal(awake.quality, waking.quality);
    assert.equal(awake.performance.cap, waking.performance.cap);
    assert(!awake.performance.reduced);
    assert.equal(awake.player.yaw, waking.player.yaw);
    assert.equal(awake.player.pitch, waking.player.pitch);
    assert.equal(await page.evaluate(() => localStorage.getItem("echo.fps")), null);
    console.log("First blink restored the chosen image size", shaded, opened, awake.quality);
    const initial = awake.player;
    await look(28, -14);
    const moved = (await state()).player;
    almost(moved.yaw, initial.yaw - 28 * 0.00255);
    almost(moved.pitch, initial.pitch + 14 * 0.00255);
    await look(1250, -605);
    const spike = (await state()).player;
    const degrees = (change) => Math.round((change * 180) / Math.PI);
    console.log(
      "recenter sample (1250,-605) delta in degrees",
      degrees(spike.yaw - moved.yaw),
      degrees(spike.pitch - moved.pitch),
    );
    if (process.env.SAMPLE_BASELINE) return;
    assert.equal(moved.yaw, spike.yaw);
    assert.equal(moved.pitch, spike.pitch);
    await serial(
      [
        [-1440, 860],
        [257, 0],
        [25, -257],
        [0, 420],
      ],
      ([x, y]) => look(x, y),
    );
    assert.equal((await state()).player.yaw, moved.yaw);
    await look(98, 0, 16);
    const flick = (await state()).player;
    almost(flick.yaw, moved.yaw - 98 * 16 * 0.00255);
    await page.keyboard.down("Alt");
    await look(30, 30);
    assert.equal((await state()).player.yaw, flick.yaw);
    await page.evaluate(() => window.lockCases.set("accelerated"));
    await page.keyboard.up("Alt");
    await look(-930, 612);
    await look(-19, 3);
    const normal = await state();
    assert(normal.mouse.locked);
    almost(normal.player.yaw, flick.yaw + 19 * 0.00255);
    assert.deepEqual(await page.evaluate(() => window.lockCases.requests), [true, true, false]);
    await page.evaluate(() => {
      window.lockCases.set("denied");
      document.exitPointerLock();
    });
    await look(19, 20);
    assert.equal((await state()).mode, "pause");
    await click("resume");
    await look(910, 780);
    await look(-87, 16);
    const fallback = await state();
    assert(!fallback.mouse.locked);
    almost(fallback.player.yaw, normal.player.yaw + 87 * 0.00255);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await look(-42, 8);
    assert.equal((await state()).player.yaw, fallback.player.yaw);
    // Windows can resize an unfocused window repeatedly (snap layouts
    // and monitor changes). Do not redraw until focus AND visibility return.
    const held = await state();
    assert.equal(held.performance.scheduled, false);
    const size = await view();
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.dispatchEvent(new Event("resize")));
    };
    const reveal = () => page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const focus = () => page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await resize(720, 405);
    await resize(970, 560);
    assert.deepEqual(await view(), size);
    await focus();
    assert.deepEqual(await view(), size);
    await reveal();
    assert.deepEqual(await view(), [970, 560]);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await resize(1280, 720);
    await reveal();
    assert.deepEqual(await view(), [970, 560]);
    await focus();
    assert.deepEqual(await view(), [1280, 720]);
    const still = await state();
    assert.equal(still.mode, "pause");
    assert.equal(still.time, held.time);
    assert.deepEqual(still.player, held.player);
    assert.equal(still.performance.scheduled, false);
    assert(still.draws > 0);
    await resize(1420, 790);
    assert.deepEqual(await view(), size);
    console.log("Hidden and blurred resizes coalesced in either event order");
    const slider = page.locator("#mouse-range");
    const field = page.locator("#mouse-number");
    const check = async (value) => {
      assert.equal(Number(await slider.inputValue()), value);
      assert.equal(Number(await field.inputValue()), value);
      assert.equal((await state()).mouse.sensitivity, value);
    };
    await check(1);
    const bounds = await slider.boundingBox();
    assert(bounds && bounds.width > 90);
    await page.mouse.move(bounds.x + bounds.width * 0.32, bounds.y + 10);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.65, bounds.y + 10, { steps: 5 });
    await page.mouse.up();
    const dragged = Number(await field.inputValue());
    assert(dragged > 1.8 && dragged < 2.2);
    await check(dragged);
    await field.fill("0.73");
    await field.press("Enter");
    await check(0.73);
    await slider.press("ArrowRight");
    await check(0.74);
    await field.fill("");
    await field.press("Enter");
    await check(0.74);
    await field.fill("9");
    await field.press("Enter");
    await check(3);
    await field.fill("-1");
    await field.press("Enter");
    await check(0.01);
    await field.fill("0.01");
    await field.press("Enter");
    await check(0.01);
    await click("resume");
    const slow = (await state()).player.yaw;
    await look(100, 0, 10);
    almost((await state()).player.yaw, slow - 0.0255);
    await page.keyboard.press("p");
    await click("mouse-reset");
    await check(1);
    await field.fill("0.85");
    await field.press("Enter");
    if (process.env.MOUSE_SHOT) await page.screenshot({ path: process.env.MOUSE_SHOT });
    await click("resume");
    const before = (await state()).player.yaw;
    await look(100, 0);
    almost((await state()).player.yaw, before - 0.255 * 0.85);
    await page.reload();
    await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
      polling: 80,
      timeout: 45000,
    });
    await click("load");
    await page.keyboard.press("p");
    await check(0.85);
    console.log("Sensitivity drag, manual entry, arrows, range, reset, turn rate and reload passed");
    assert.deepEqual(errors, []);
    console.log("Mouse spike, ordinary fast turn, Alt, raw input fallback, denied lock, blur passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
