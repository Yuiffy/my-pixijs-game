// Double-click edition. Exercise the generated files in a fresh offline
// browser, without a server or any relaxation of file: access restrictions.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { silentBrowser, serial } = require("./browser-check.cjs");
const { instrument, watchUploads } = require("./media-probe.cjs");
const { banks } = require("./bytes-check.cjs");

const file = process.env.ECHO_FILE || "output/extra-seat/echo-folder/play.html";
const url = pathToFileURL(file);
const assets = path.join(path.dirname(file), "esa-assets");
const body = fs.readFileSync(file, "utf8");
const media = banks(fs.readFileSync(path.join(assets, "catalog.js"), "utf8").replace(/;\s+const /g, ";const "));
const trial = body.includes('data-preview="rain"');
const leaf = ref => `${path.basename(ref[0])}.js`;

async function check(browser, name) {
  const context = await browser.newContext({ viewport: { width: 720, height: 405 }, offline: true });
  const page = await context.newPage();
  const files = [];
  const errors = [];
  page.on("pageerror", e => { console.error(e); errors.push(e.message); });
  page.on("console", event => { if (event.type() === "error") errors.push(event.text()); });
  page.on("request", req => {
    const address = new URL(req.url());
    if (address.protocol === "file:") files.push(path.posix.basename(address.pathname));
    else if (!["blob:", "data:"].includes(address.protocol)) errors.push(req.url());
  });
  page.on("requestfailed", req => errors.push(req.url().slice(0, 180)));
  await page.addInitScript(instrument, { freeze: true });
  await page.addInitScript(watchUploads);
  await page.addInitScript(({ preview, scene }) => {
    const slot = preview ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
    localStorage.setItem(`${slot}.river`, "1");
    localStorage.setItem("chopsticks.echo.lin.photo", "open");
    window.fileFetches = 0;
    const fetch = window.fetch.bind(window);
    window.fetch = (...args) => {
      if (new URL(args[0], window.location.href).protocol === "file:") window.fileFetches++;
      return fetch(...args);
    };
    if (scene === "train") localStorage.setItem(slot, JSON.stringify({
      stage: 4,
      lost: 1,
      time: 221,
      items: [],
      dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
      years: { address: 1, past: ["sat"], train: [] },
    }));
  }, { preview: trial, scene: name });
  const state = () => page.evaluate(() => window.snapshot());
  const poll = condition => page.waitForFunction(condition, undefined, { polling: 60, timeout: 24000 });
  const hit = id => page.evaluate(key => document.getElementById(key).click(), id);
  const step = ms => page.evaluate(delta => window.advanceTime(delta), ms);
  const metrics = () => page.evaluate(() => ({
    events: window.events,
    tiles: window.tiles,
    gpu: window.uploads,
    net: window.snapshot().mix?.network,
    calls: window.fileFetches,
    loading: document.querySelectorAll('script[src*=".bin.js"],script[src*=".mp3.js"]').length,
  }));
  try {
    await page.goto(url.href);
    await poll(() => typeof window.render_game_to_text === "function");
    const title = await state();
    assert.equal(title.mode, "menu");
    assert.equal(title.quality, null);
    assert(!title.performance.scheduled);
    assert.equal(files.filter(key => /\.(mp3|bin)\.js$/.test(key)).length, 0);
    if (name === "room") {
      const photos = await page.evaluate(async () => {
        const refs = ["first-view", "shoe", "wedding"].map(key => {
          const item = document.getElementById(key);
          return item.dataset.photo || item.src;
        });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        return Promise.all(refs.map(async src => {
          if (!src.startsWith("data:image/jpeg")) throw new Error("expected a local JPEG");
          const img = new Image();
          img.src = src;
          await img.decode();
          ctx.drawImage(img, 0, 0, 1, 1);
          if (!ctx.getImageData(0, 0, 1, 1).data[3]) throw new Error("empty photo");
          return img.naturalWidth;
        }));
      });
      console.log("title", files, "photos", photos);
      await hit("start-btn");
      await step(20);
      await poll(() => window.snapshot().mix?.pending === 0 && !window.snapshot().warmingVoice);
      await step(2300);
      await page.keyboard.press("Tab");
      await page.keyboard.press("r");
      assert.equal((await state()).story.phrase, "landlord");
      await poll(() => window.tiles.closed >= 9);
      // Playback is driven by fixed steps, including the radio update
      // that actually submits a manually selected recording.
      await step(42);
      await step(35);
      const { tiles, gpu, events } = await metrics();
      assert.equal(tiles.open, 9);
      assert.equal(tiles.closed, tiles.open);
      assert(gpu.full > 0);
      assert(events.some(e => e.length === media.speech.landlord[2] && !e.loop && e.offset < 0.11));
      assert(events.some(e => e.length === media.score.roomScore[2] && e.loop));
      const needed = new Set([media.speech.landlord, media.score.roomScore, media.score.wetBed,
        ...Object.values(media.scans).filter(ref => ref.length === 5)].map(leaf));
      for (const key of needed) assert.equal(files.filter(src => src === key).length, 1, key);
    } else if (name === "catalog") {
      await hit("chapter-btn");
      const pick = index => page.locator("#chapters button").nth(index).evaluate(node => node.click());
      const picture = page.locator("#chapter-photo");
      await poll(() => document.getElementById("chapter-photo").src.startsWith("blob:"));
      await picture.evaluate(img => img.decode());
      await serial([9, 10], async i => {
        await pick(i);
        await picture.evaluate(img => img.decode());
        assert((await picture.evaluate(img => img.src.startsWith("data:image/jpeg"))));
      });
      await pick(1);
      await picture.evaluate(img => img.decode());
      await hit("chapter-go");
      await step(55);
      await poll(() => !window.snapshot().warmingVoice);
      await step(288);
      await step(47);
      await step(34);
      assert((await metrics()).events.some(e => e.length === media.speech.wholeYear[2] && !e.loop && e.offset < 0.11));
      assert.equal(files.filter(src => src === leaf(media.scans["chapters/onion.jpg"])).length, 1);
    } else {
      await hit("load");
      await step(65);
      await poll(() => !window.snapshot().warmingVoice && window.snapshot().mix?.pending === 0);
      await step(3100);
      assert.equal((await state()).stage, 4);
      assert((await state()).draws > 0);
    }
    await poll(() => window.snapshot().mix?.pending === 0 && window.tiles.open === window.tiles.closed);
    const result = await metrics();
    console.log(name, files.length, JSON.stringify(result));
    assert.equal(result.calls, 0);
    assert.equal(result.loading, 0);
    assert.equal(result.net.misses, 0);
    assert.deepEqual(result.gpu.overflows, []);
    assert.deepEqual(errors, []);
  } catch (reason) {
    console.error(name, errors, files, await metrics().catch(() => null));
    throw reason;
  } finally {
    await context.close();
  }
}
(async () => {
  const browser = await silentBrowser();
  try {
    await serial((process.env.FOLDER_CASES || "room,catalog,train").split(","), name => check(browser, name));
  } finally {
    await browser.close();
  }
})().catch(reason => {
  console.error(reason);
  process.exitCode = 1;
});
