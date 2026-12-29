const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { serial } = require("./browser-check.cjs");

// A refused 3D context must not turn the very first click into a save,
// or replace the player's photo before the game has actually opened.
function setup({ name, preview }) {
  const key = preview ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
  window.originalSlot = () => localStorage.getItem(key);
  const stored = name === "blocked" || name === "recover";
  if (stored) {
    const print = document.createElement("canvas").toDataURL("image/jpeg");
    localStorage.setItem(key, JSON.stringify({
      stage: 4,
      time: 221,
      lost: 3,
      items: [],
      dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
      walk: { seen: true, supper: true, photo: true, print },
      years: { address: 1, past: ["sat"], train: [] },
    }));
    localStorage.setItem(`${key}.river`, "1");
    localStorage.setItem("chopsticks.echo.lin.photo", "open");
  }
  if (name === "readonly") {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function guard(k, value) {
      if (k === "echo.lens") throw new Error("no preferences");
      return save.call(this, k, value);
    };
  }
  const original = HTMLCanvasElement.prototype.getContext;
  window.glAttempts = 0;
  window.denyDisplay = name === "blocked" || name === "noDisplay";
  if (name === "recover") {
    window.saveSlot = key;
    const originalWidth = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width");
    window.interruptResize = true;
    Object.defineProperty(HTMLCanvasElement.prototype, "width", {
      ...originalWidth,
      set(value) {
        if (window.interruptResize && this === document.querySelector("body > canvas") && value > 300) {
          window.interruptResize = false;
          throw new Error("interrupted initial resize");
        }
        originalWidth.set.call(this, value);
      },
    });
  }
  HTMLCanvasElement.prototype.getContext = function check(type, ...args) {
    if (type.startsWith("webgl")) {
      window.glAttempts++;
      if (window.denyDisplay) {
        if (!stored) throw new Error("WebGL disabled");
        return null;
      }
    }
    return original.call(this, type, ...args);
  };
}

async function titleSizes(page) {
  const sizes = [[736, 396], [760, 430], [979, 500], [980, 500], [375, 680], [1366, 768]];
  const before = page.viewportSize();
  await serial(sizes, async ([width, height]) => {
    await page.setViewportSize({ width, height });
    const dims = await page.evaluate(() => {
      const panel = document.querySelector("#overlay");
      const controls = Array.from(panel.querySelectorAll("button")).filter(b => b.offsetWidth > 0);
      const rects = controls.map(b => b.getBoundingClientRect());
      const issues = [];
      rects.forEach((r, i) => {
        if (r.left < 0 || r.right > panel.clientWidth + 1 || r.top < -1 || r.bottom > panel.scrollHeight + 1) issues.push(controls[i].id);
        if (rects.slice(0, i).some(b => b.bottom > r.top + 1 && b.top < r.bottom - 1 && b.left < r.right - 1 && b.right > r.left + 1)) issues.push(controls[i].id);
      });
      return { issues, count: controls.length, scroll: panel.scrollHeight - panel.clientHeight };
    });
    console.log("title", width, height, dims);
    if (process.env.DISPLAY_SHOTS && process.env.SHOT_DIR) {
      fs.mkdirSync(process.env.SHOT_DIR, { recursive: true });
      await page.screenshot({ path: path.join(process.env.SHOT_DIR, `title${width}.png`) });
    }
    assert.deepEqual(dims.issues, []);
  });
  await page.setViewportSize(before);
}

async function verifyDisplay({ name, page, start, state, step, silent, poll }) {
  if (name === "mirror") {
    await page.goto(`${page.url()}?wardrobe=1#mirror`);
    await poll(() => window.render_game_to_text && window.snapshot().wardrobe.open);
    await page.keyboard.press("Escape");
    assert(!(await state()).wardrobe.open);
    assert.equal(await page.evaluate(() => document.activeElement.id), "start-btn");
    return;
  }
  if (name === "recover") {
    const old = await page.evaluate(() => window.originalSlot());
    await start("load");
    assert.equal(await page.evaluate(() => window.interruptResize), false);
    assert.equal((await state()).mode, "menu");
    assert.equal(await page.evaluate(() => window.originalSlot()), old);
    await start("open-mirror");
    assert((await state()).wardrobe.open);
    const saved = await page.evaluate(() => {
      const key = window.saveSlot;
      const current = window.originalSlot();
      const next = JSON.stringify({ ...JSON.parse(current), time: 242, lost: 4 });
      localStorage.setItem(key, next);
      window.dispatchEvent(new StorageEvent("storage", { key, oldValue: current, newValue: next }));
      return next;
    });
    assert(!(await page.locator("#overlay").isVisible()));
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => document.activeElement.id), "open-mirror");
    const lose = confirm => page.evaluate(replace => {
      const canvas = document.querySelector("body > canvas");
      if (canvas.width === 300 || canvas.height === 150) throw new Error("resize not retried");
      const gl = canvas.getContext("webgl2");
      window.loss = gl.getExtension("WEBGL_lose_context");
      if (!window.loss) throw new Error("WEBGL_lose_context unavailable");
      window.loss.loseContext();
      // There is a small window before the canvas fires webglcontextlost.
      if (replace) document.getElementById("replace-save").click();
      return gl.isContextLost();
    }, confirm);
    const restore = async () => {
      await page.evaluate(() => window.loss.restoreContext());
      await poll(() => document.getElementById("display-lost").hidden);
    };
    await start("start-btn");
    assert(await page.locator("#keep-print").isVisible());
    assert(await lose(true));
    await poll(() => !document.getElementById("display-lost").hidden);
    assert.equal((await state()).mode, "menu");
    assert.equal(await page.evaluate(() => window.originalSlot()), saved);
    assert(silent());
    await restore();
    await start("load");
    await step(1240);
    assert.equal((await state()).stage, 4);
    assert.equal((await state()).mode, "play");
    assert(await lose(false));
    await poll(() => !document.getElementById("display-lost").hidden);
    const held = await state();
    assert.equal(held.mode, "pause");
    assert(!held.performance.scheduled);
    assert(await page.evaluate(() => !document.pointerLockElement));
    await step(1400);
    assert.equal((await state()).time, held.time);
    await restore();
    assert.equal((await state()).mode, "pause");
    await start("resume");
    await step(760);
    const back = await state();
    assert.equal(back.mode, "play");
    assert(back.draws > 0 && back.time > held.time);
    assert((await page.evaluate(() => window.originalSlot())).includes("data:image/jpeg"));
    console.log("recovered on title and on train", held.time, back.time, back.draws);
    return;
  }
  const slot = () => page.evaluate(() => window.originalSlot());
  const before = await slot();
  const attempts = () => page.evaluate(() => window.glAttempts);
  const expectSave = name === "blocked";
  assert.equal(await attempts(), 0);
  assert.equal(!!before, expectSave);
  if (name === "readonly" && process.env.DISPLAY_SHOTS && process.env.SHOT_DIR) {
    await page.setViewportSize({ width: 1366, height: 768 });
    fs.mkdirSync(process.env.SHOT_DIR, { recursive: true });
    await page.screenshot({ path: path.join(process.env.SHOT_DIR, "fresh.png") });
    await page.setViewportSize({ width: 720, height: 405 });
  }
  if (expectSave) {
    assert(before.includes("data:image/jpeg"));
    await titleSizes(page);
  }
  await page.locator("#quality").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#quality").innerText(), "画面 轻量");
  assert.equal(await page.evaluate(() => document.activeElement.id), "quality");
  assert.equal(await attempts(), 0);
  assert.equal((await state()).quality, null);
  assert(!(await state()).performance.scheduled);
  assert.equal(await page.evaluate(() => localStorage.getItem("echo.lens")), name === "readonly" ? null : "light");
  if (name !== "readonly") {
    const ids = expectSave ? ["load", "start-btn", "dates-btn", "walk-btn", "chapter-btn", "studio-btn", "coffee-btn", "open-mirror"] : ["start-btn", "dates-btn"];
    await serial(ids, async id => {
      const n = await attempts();
      assert(await page.locator(`#${id}`).isVisible(), id);
      await start(id);
      if (expectSave && id === "start-btn") {
        assert.equal(await attempts(), n);
        assert(await page.locator("#keep-print").isVisible());
        await start("replace-save");
      }
      if (id === "chapter-btn") {
        assert.equal(await attempts(), n);
        await start("chapter-go");
      }
      assert((await attempts()) > n, id);
      assert.equal((await state()).mode, "menu", id);
      assert.equal(await slot(), before, id);
      assert.equal(await page.evaluate(() => !!document.pointerLockElement), false);
      assert((await page.locator("#save-note").innerText()).includes("WebGL 2"));
      assert(silent());
    });
    await page.evaluate(() => { window.denyDisplay = false; });
  }
  await start(expectSave ? "load" : "start-btn");
  assert.equal((await state()).mode, "play");
  assert.equal((await state()).quality, "light");
  if (expectSave) {
    assert.equal((await state()).stage, 4);
    assert((await slot()).includes("data:image/jpeg"));
  }
  assert(!(await page.locator("#save-note").isVisible()));
  if (name === "noDisplay") {
    await step(120);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    assert.equal((await state()).mode, "pause");
    await start("quality");
    assert.equal((await state()).quality, "fine");
    await start("to-title");
    const idle = await state();
    await start("quality");
    const title = await state();
    assert.equal(title.quality, "balanced");
    assert.deepEqual(title.performance, idle.performance);
    await start("load");
    assert.equal((await state()).quality, "balanced");
  }
}

module.exports = { setup, verifyDisplay };
