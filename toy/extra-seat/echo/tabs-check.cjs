// TABS=1 runs the standalone game in two documents with a shared origin.
// Resolve both requests from the local package, never from the public site.
const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");
const { fileURLToPath } = require("node:url");

module.exports = async ({ page, start, state, step, press, shot, go, look }) => {
  const local = page.url().startsWith("file:");
  const ctx = page.context();
  const url = local ? "http://127.0.0.1:47919/night/" : page.url();
  if (local) {
    const game = fileURLToPath(page.url());
    await ctx.route("http://127.0.0.1:47919/**", route => route.fulfill(
      route.request().url() === url ? { path: game, contentType: "text/html; charset=utf-8" } : { status: 204 },
    ));
  }
  const peer = await ctx.newPage();
  const errors = [];
  peer.on("pageerror", e => errors.push(String(e)));
  peer.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await peer.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    Element.prototype.requestPointerLock = () => Promise.reject(new Error("Quiet test"));
    document.exitPointerLock = () => {};
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
  await page.goto(url);
  await peer.goto(url);
  const slot = await page.evaluate(() => (document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion"));
  const save = async (stage, tone) => peer.evaluate(([key, level, fill]) => {
      const canvas = document.createElement("canvas");
      const paint = canvas.getContext("2d");
      paint.fillStyle = fill || "#000";
      paint.fillRect(0, 0, canvas.width, canvas.height);
      const photo = fill === "missing" ? undefined : canvas.toDataURL("image/jpeg");
      const data = {
        stage: level,
time: 203,
lost: 1,
items: [2],
        dream: { met: true, chapter: "city", umbrella: true, messages: fill ? ["one", "two", "three", "msg", "laterText"] : [], toasts: [], round: 2 },
        homecoming: { past: level >= 6 ? ["sat", "sat"] : ["sat"] },
        walk: { photo: true, print: photo, seen: true, supper: true },
      };
      localStorage.setItem(key, JSON.stringify(data));
      return photo;
    }, [slot, stage, tone]);
  const read = () => peer.evaluate(key => JSON.parse(localStorage.getItem(key)), slot);
  const until = async (selector, word) => page.waitForFunction(([id, text]) => document.getElementById(id)?.textContent.includes(text), [selector, word], { polling: 50, timeout: 12000 });
  assert(!(await page.locator("#load").count()));
  await peer.evaluate(key => {
    localStorage.setItem(`${key}.river`, "1");
    localStorage.setItem("chopsticks.echo.lin.photo", "open");
  }, slot);
  const original = await page.locator("#shoe").evaluate(img => new URL(img.dataset.photo || img.src, window.location.href).href);
  await save(2);
  await until("kicker", "棠下站");
  await start("start-btn");
  assert(await page.locator("#new-night").isVisible());
  assert(await page.locator("#keep-print").getAttribute("href"));
  const print = await save(7);
  await until("kicker", "三扇门");
  assert(!(await page.locator("#new-night").isVisible()));
  assert.equal(await page.locator("#keep-print").getAttribute("href"), null);
  assert.equal(await page.locator("#keep-print img").getAttribute("src"), null);
  await shot("changedTitle");
  await start("load");
  assert.equal((await state()).stage, 7);
  assert.equal((await state()).walk.print, print.length);
  await press("Escape");
  await save(2);
  await until("save-note", "另一页");
  assert.equal((await state()).mode, "pause");
  assert.equal(await page.locator("#start-btn").count(), 0);
  await shot("changedPause");
  await start("resume");
  await step(650);
  assert.equal((await state()).stage, 7);
  assert.equal((await read()).stage, 2);
  await press("Escape");
  await start("to-title");
  await until("kicker", "棠下站");
  assert(!(await page.locator("#save-note").isVisible()));
  // Both extras restore the title directly, without the usual toTitle().
  async function replaceDuringExtra(entry, exit, stage, name) {
    assert(await page.locator(`#${entry}`).isVisible());
    await start(entry);
    await press("Escape");
    await save(stage);
    await start(exit);
    assert.equal((await state()).mode, "menu");
    assert((await page.locator("#kicker").textContent()).includes(name));
    assert(!(await page.locator("#save-note").isVisible()));
    assert(await page.locator("#start-btn").isVisible());
    assert.equal((await read()).stage, stage);
  }
  await replaceDuringExtra("coffee-btn", "leave-coffee", 7, "三扇门");
  await replaceDuringExtra("studio-btn", "leave-studio", 2, "棠下站");
  const seen = new Set();
  await serial(["#346", "#abc", "missing"], async tone => {
    const negative = await save(6, tone);
    await until("kicker", "婚");
    await start("load");
    await step(270);
    await press("Tab");
    const reply = page.locator("#messages .station-reply");
    assert.equal(await reply.count(), 1);
    const src = await reply.evaluate(img => img.src);
    assert.equal(src === await page.locator("#shoe").evaluate(img => img.src), true);
    if (negative) assert.equal(src === negative, true);
    else assert.equal(src === original, true);
    assert(!seen.has(src));
    seen.add(src);
    await shot(`reply${seen.size}`);
    await press("Tab");
    await press("Escape");
    await start("to-title");
    await save(2);
    await until("kicker", "棠下站");
  });
  const prior = await read();
  await peer.close();
  assert.deepEqual(errors, []);

  // Refuse both writes, even the fallback without the print. A title
  // round trip must still load the current night from this page's memory.
  await page.evaluate(key => {
    const set = Storage.prototype.setItem;
    window.blockedWrites = 0;
    Storage.prototype.setItem = function capped(k, value) {
      if (this === localStorage && k === key) {
        window.blockedWrites++;
        throw new DOMException("test", "QuotaExceededError");
      }
      set.call(this, k, value);
    };
    window.restoreStorage = () => { Storage.prototype.setItem = set; };
  }, slot);
  await start("load");
  assert.equal((await state()).saveNotice, "");
  assert.equal(await page.evaluate(() => window.blockedWrites), 0);
  // A clean Continue doesn't write. Open the station gate to earn a save.
  await step(930);
  await go(-5, 60);
  await look(Math.PI / 2);
  await step(2425);
  assert((await state()).gates[2].open);
  assert((await page.evaluate(() => window.blockedWrites)) >= 2);
  const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), slot);
  assert.deepEqual(await stored(), prior);
  await press("Escape");
  await until("save-note", "进度");
  await shot("blockedSave");
  await start("to-title");
  await until("save-note", "进度");
  await page.evaluate(() => window.restoreStorage());
  await start("load");
  const back = await state();
  assert.equal(back.stage, 2);
  assert(back.gates[2].open);
  const recovered = await stored();
  assert(recovered.open[2]);
  assert.equal(recovered.walk.print, prior.walk.print);
  assert.equal(back.saveNotice, "");
  assert.equal(back.walk.print, print.length);
  await press("Escape");
  assert(!(await page.locator("#save-note").isVisible()));
};
