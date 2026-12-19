const assert = require("node:assert/strict");
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { launchChrome, quietPage } = require("./lib/autochess-browser.cjs");
const { inspectPng } = require("./lib/autochess-screenshot.cjs");

const url = (process.env.AUTOCHESS_BASE_URL || "http://127.0.0.1:3100") + "/game/autochess?seed=38853";
const dir = process.env.AUTOCHESS_ARTIFACT_DIR || ".tmp/autochess/loading";
mkdirSync(dir, { recursive: true });

(async () => {
  const { loadTypescriptModule } = await import("./tests/helpers/load-typescript-module.mjs");
  const { mobileBoardSlot } = await loadTypescriptModule("src/components/autoChessGame/phaser/layout.ts");
  const browser = await launchChrome(url);
  const images = new Set();
  const errors = [];
  const shots = {};
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    const page = await quietPage(browser, errors, { viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.route("**/images/autochess/portraits/**", async route => {
      images.add(new URL(route.request().url()).pathname);
      await gate;
      await route.continue();
    });
    const button = name => page.getByRole("button", { name, exact: true });
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const shot = async name => {
      await page.waitForTimeout(200);
      const info = await page.evaluate(() => {
        const canvas = document.querySelector("canvas");
        return {
          canvas: [canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight],
          dom: document.querySelector(".rift-game-shell").className,
          scene: canvas.dataset.scenePhase,
          overflow: document.documentElement.scrollWidth - innerWidth,
          phase: JSON.parse(window.render_game_to_text()).phase,
        };
      });
      const image = inspectPng(await page.screenshot({ path: join(dir, name + ".png"), fullPage: true }));
      shots[name] = { info, image, state: await state() };
      assert.ok(info.canvas.every(v => v > 0) && info.overflow <= 1);
      assert.ok(info.dom.includes(info.phase));
      assert.equal(info.scene, info.phase);
    };
    const selectStyle = async label => {
      await button("游戏设置").tap();
      const radio = page.getByRole("radio", { name: label, exact: true });
      await radio.tap();
      assert.equal(await radio.getAttribute("aria-checked"), "true");
      await button("关闭设置").tap();
    };
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator(".rift-dom-choice.active").tap();
    await page.locator('canvas[data-scene-phase="preparation"]').waitFor({ timeout: 7500 });
    // All portrait responses are still held. The board must already be playable.
    assert.ok(images.size > 0 && images.size <= 16, "should only request the visible roster");
    const initial = await page.evaluate(() => window.autoChessAI.bridge.engine.state.board.findIndex(Boolean));
    const target = initial === 0 ? 1 : 0;
    const rect = await page.locator("canvas").boundingBox();
    const [w, h] = await page.locator("canvas").evaluate(c => [Number(c.dataset.logicalWidth), Number(c.dataset.logicalHeight)]);
    const scale = Math.min(rect.width / w, rect.height / h);
    const tap = async index => {
      const r = mobileBoardSlot(index);
      await page.touchscreen.tap(
        rect.x + rect.width / 2 + (r.x + r.width / 2 - w / 2) * scale,
        rect.y + rect.height / 2 + (r.y + r.height / 2 - h / 2) * scale,
      );
    };
    await tap(initial);
    await page.waitForFunction(() => window.autoChessAI.bridge.engine.state.selected?.zone === "board");
    await tap(target);
    await page.waitForFunction(slot => window.autoChessAI.bridge.engine.state.board[slot], target);
    await shot("waiting-on-portraits");
    const saved = await page.evaluate(() => localStorage.getItem("rift-line-active-run"));
    const loaded = page.waitForResponse(r => r.url().includes("/portraits/minimal/") && r.ok());
    release();
    await loaded;
    await page.waitForLoadState("networkidle");
    await shot("ready");
    await selectStyle("棋子");
    await page.waitForLoadState("networkidle");
    await shot("classic");
    await selectStyle("细节");
    await page.waitForLoadState("networkidle");
    await shot("detail");
    assert.equal(await page.evaluate(() => localStorage.getItem("rift-line-active-run")), saved);
    await page.keyboard.press("Space");
    await button("暂停战斗").tap();
    await shot("battle");

    // A browser that denies its storage getters entirely must still be playable.
    await page.addInitScript(() => {
      for (const key of ["localStorage", "sessionStorage"]) {
        Object.defineProperty(window, key, { configurable: true, get() { throw new DOMException("Storage blocked", "SecurityError"); } });
      }
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".rift-dom-choice.active").waitFor();
    assert.equal((await state()).interface.saveIssue, "unavailable");
    assert.equal(await page.locator(".rift-save-help").count(), 0);
    await shot("no-storage");
    await page.locator(".rift-dom-choice.active").tap();
    await page.locator('canvas[data-scene-phase="preparation"]').waitFor();
    await selectStyle("棋子");
    await page.keyboard.press("Space");
    await button("快速结算当前战斗").tap();
    await page.locator(".rift-replay-trigger").tap();
    await button("暂停回放").tap();
    assert.ok((await state()).replay);
    await button("返回结算").tap();
    await shot("no-storage-result");
    assert.deepEqual(errors, []);
    console.log("PASS", Object.keys(shots).length, "screens, slow portraits + denied storage");
  } finally {
    release();
    writeFileSync(join(dir, "report.json"), JSON.stringify({ images: [...images], errors, shots }, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

