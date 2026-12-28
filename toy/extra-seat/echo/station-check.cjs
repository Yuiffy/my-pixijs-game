const assert = require("node:assert/strict");
const fs = require("node:fs");

module.exports = async ({ page, state, step, start, press, look, go, toward, shot }) => {
  // One starting checkpoint. All later saves, replay transitions and retakes use gameplay controls.
  const slot = await page.evaluate(() => {
    const preview = document.body.dataset.preview === "rain";
    const key = preview ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
    if (!preview) localStorage.setItem("chopsticks.echo.lin.photo", "open");
    localStorage.setItem(
      key,
      JSON.stringify({
        stage: 2,
        items: [],
        time: 56,
        lost: 0,
        open: [true, true, false],
        walk: { seen: true, photo: false, misses: 0, supper: false },
        dream: { met: true, chapter: "city", umbrella: true, messages: [], toasts: [], round: 2, retry: 0 },
      }),
    );
    return key;
  });
  const stored = () => page.evaluate((key) => localStorage.getItem(key), slot);
  const image = (id = "shoe") => page.locator(`#${id}`).evaluate(async (el) => {
      await el.decode();
      return el.src;
    });
  const openAlbum = async (expected) => {
    await press("Tab");
    assert.equal((await state()).walk.album, 2);
    assert((await image("picture-print")) === expected);
  };
  const frame = async (yaw) => {
    await step(930);
    await go(-5, 60);
    await look(Math.PI / 2);
    await step(2425);
    assert((await state()).gates[2].open);
    await go(0, 63.45);
    await toward(0.75, 64.32);
    await step(1545);
    await press("e");
    await step(550);
    await look(yaw ?? (await state()).player.yaw, -1.37);
    await step(1150);
    assert((await state()).walk.ready);
  };
  const expose = async (name) => {
    await press("Space");
    await step(1620);
    const src = await image();
    const { walk } = await state();
    assert(walk.photo && !walk.framing && walk.print === src.length);
    await page.locator("#portrait").evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((a) => a.finished));
    });
    await shot(name);
    return src;
  };

  await page.reload();
  await start("load");
  const stock = await image();
  await frame();
  const first = await expose("stationA");
  const prior = await stored();
  assert(first !== stock && JSON.parse(prior).walk.print === first);
  await openAlbum(first);
  await press("PageUp");
  assert.equal((await state()).walk.album, 1);
  await shot("firstPage");
  await press("PageDown");
  assert.equal((await state()).walk.album, 2);
  assert((await image("picture-print")) === first);
  await shot("secondPage");
  await press("p");
  assert.match(await page.locator("#desc").innerText(), /PgUp.*PgDn/);
  await press("PageUp");
  assert.equal((await state()).walk.album, 2);
  await start("resume");
  await press("Tab");

  await press("Escape");
  await start("to-title");
  await start("chapter-btn");
  await page
    .locator("#chapters button")
    .nth(5)
    .evaluate((node) => node.click());
  await start("chapter-go");
  assert.equal((await state()).replay, 5);
  assert((await image()) === stock);
  assert.equal(await page.locator("#picture-print").getAttribute("src"), null);
  await frame(0);
  // Fail only this page's next JPEG export. A failed shutter must leave the finder usable.
  await page.evaluate(() => {
    const proto = HTMLCanvasElement.prototype;
    const original = proto.toDataURL;
    proto.toDataURL = function once(...args) {
      if (args[0] === "image/jpeg" && this.width === 1200 && this.height === 800) {
        proto.toDataURL = original;
        throw new DOMException("station test", "SecurityError");
      }
      return original.apply(this, args);
    };
  });
  await press("Space");
  const failed = (await state()).walk;
  assert(failed.ready && failed.framing && !failed.photo && !failed.print);
  assert.match(await page.locator("#shutterWord").textContent(), /没拍上/);
  await shot("stationRetry");
  const second = await expose("stationB");
  assert(second !== first && (await stored()) === prior);
  await openAlbum(second);
  await press("Tab");
  await press("Escape");
  await start("leave-replay");
  await start("load");
  await step(930);
  assert.equal((await state()).replay, -1);
  assert((await image()) === first && JSON.parse(await stored()).walk.print === first);

  // Limit only this page's primary slot. Cross a real checkpoint with the original print.
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function capped(k, value) {
      if (this === localStorage && k === key && value.length > 8192) throw new DOMException("station test", "QuotaExceededError");
      write.call(this, k, value);
    };
  }, slot);
  await go(0, 70.36);
  const saved = JSON.parse(await stored());
  assert.equal(saved.stage, 3);
  assert(saved.walk.photo && !saved.walk.print);
  assert(await page.locator("#trace").isVisible());
  assert.match(await page.locator("#trace").textContent(), /Tab.*G/);
  assert.equal((await state()).walk.print, first.length);
  await shot("stationWarning");
  await openAlbum(first);
  await shot("stationSave");
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 5000 }), press("g")]);
  assert(Buffer.from(first.split(",")[1], "base64").equals(fs.readFileSync(await download.path())));

  await page.reload();
  await start("load");
  const resumed = await state();
  assert.equal(resumed.stage, 3);
  assert(resumed.walk.photo && !resumed.walk.print && (await image()) === stock);
};
