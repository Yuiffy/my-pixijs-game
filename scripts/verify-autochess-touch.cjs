// Exercise actual touch selection and swapping, including after rotating the same page.
const assert = require("node:assert/strict");
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { inspectPng } = require("./lib/autochess-screenshot.cjs");
const { launchChrome, quietPage } = require("./lib/autochess-browser.cjs");

const viewports = [
  [320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [820, 1180],
  [1024, 768], [1138, 640], [844, 390], [667, 375], [568, 320], [640, 640],
];
const baseUrl = process.env.AUTOCHESS_BASE_URL || "http://127.0.0.1:3100";
const url = baseUrl + "/game/autochess?seed=1";
const out = process.env.AUTOCHESS_ARTIFACT_DIR || ".tmp/autochess/touch";
mkdirSync(out, { recursive: true });

(async () => {
  const { loadTypescriptModule } = await import("./tests/helpers/load-typescript-module.mjs");
  const layout = await loadTypescriptModule("src/components/autoChessGame/phaser/layout.ts");
  const browser = await launchChrome(url);
  const errors = [];
  const screens = [];
  try {
    const page = await quietPage(browser, errors, { hasTouch: true, viewport: { width: 390, height: 844 } });
    await page.goto(url);
    await page.locator(".rift-dom-choice.active").tap();
    await page.waitForFunction(() => window.autoChessAI?.bridge.engine.state.phase === "preparation");
    await page.evaluate(() => {
      const bridge = window.autoChessAI.bridge;
      const s = bridge.engine.state;
      s.playerLevel = 10;
      s.gold = 43;
      s.board.fill(null);
      let uid = 100;
      for (const i of [0, 1, 4, 5, 9, 11, 16, 18, 21, 23]) {
        s.board[i] = { uid: uid++, id: s.shop[i % 5], star: i % 3 + 1 };
      }
      s.bench = s.bench.map((_, i) => ({ uid: uid++, id: s.shop[i % 5], star: i % 3 + 1 }));
      bridge.dispatch({ type: "clearSelection" });
    });

    const measure = async (width, height, phase, suffix = "") => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(370);
      const data = await page.evaluate(() => {
        const c = document.querySelector('[data-game-canvas="rift-line"]');
        const state = JSON.parse(window.render_game_to_text());
        const rect = c.getBoundingClientRect();
        return {
          phase: state.phase, round: state.round, boardCount: state.board.length,
          canvas: [c.width, c.height], overflow: document.documentElement.scrollWidth - innerWidth,
          box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          logical: [Number(c.dataset.logicalWidth), Number(c.dataset.logicalHeight)],
          controls: Array.from(document.querySelectorAll(
            ".rift-dom-battle-tools button,.rift-mobile-session-controls :is(button,a),.rift-dom-mobile-actions button,.rift-dom-header button",
          )).filter(el => el.offsetWidth).map(el => {
            const { x, y, width, height } = el.getBoundingClientRect();
            const hit = document.elementFromPoint(x + width / 2, y + height / 2);
            return { name: el.getAttribute("aria-label") || el.textContent, x, y, width, height, hit: el.contains(hit) };
          }),
        };
      });
      assert.equal(data.phase, phase);
      assert.ok([...data.canvas, ...data.logical, data.box.width, data.box.height].every(v => v > 0));
      const name = phase + "-" + width + "x" + height + suffix;
      const image = inspectPng(await page.screenshot({ path: join(out, name + ".png"), fullPage: true }));
      screens.push({ name, image, ...data });
      const misses = data.controls.filter(el => !el.hit);
      if (misses.length || data.overflow > 1) errors.push({ name, misses, overflow: data.overflow });
      const [w, h] = data.logical;
      const box = data.box;
      const scale = Math.min(box.width / w, box.height / h);
      const center = r => [
        box.x + box.width / 2 + (r.x + r.width / 2 - w / 2) * scale,
        box.y + box.height / 2 + (r.y + r.height / 2 - h / 2) * scale,
      ];
      return { name, w, box, center, data };
    };
    for (const [width, height] of viewports) {
      const { name, w, box, center, data } = await measure(width, height, "preparation");
      assert.equal(data.boardCount, 10);
      const compact = layout.viewportScaleFor(box.width, box.height).compact;
      const board = w === 480 ? layout.mobileBoardSlot : compact ? layout.compactBoardSlot : layout.boardSlot;
      const bench = w === 480 ? layout.mobileBenchSlot : compact ? layout.compactBenchSlot : layout.benchSlot;
      const points = [...Array.from({ length: 24 }, (_, i) => center(board(i))), ...Array.from({ length: 8 }, (_, i) => center(bench(i)))];
      const blocks = await page.evaluate(list => list.map(([x, y], i) => ({
        slot: i, tag: document.elementFromPoint(x, y)?.tagName,
      })).filter(x => x.tag !== "CANVAS"), points);
      if (blocks.length) errors.push({ name, blocks });
      const before = await page.evaluate(() => window.autoChessAI.bridge.engine.state.bench[7].uid);
      await page.touchscreen.tap(...center(bench(7)));
      await page.waitForFunction(() => window.autoChessAI.bridge.engine.state.selected?.zone === "bench");
      await page.touchscreen.tap(...center(board(23)));
      await page.waitForFunction(uid => window.autoChessAI.bridge.engine.state.board[23]?.uid === uid, before);
      const undo = page.getByRole("button", { name: "撤销换位", exact: true });
      await undo.waitFor({ state: "visible" });
      const unobstructed = await undo.evaluate(el => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      if (!unobstructed) errors.push({ name, undo: "covered" });
      if ([320, 390, 568, 844, 1024].includes(width)) await measure(width, height, "preparation", "-undo");
      await undo.tap();
      await page.waitForFunction(uid => window.autoChessAI.bridge.engine.state.bench[7]?.uid === uid, before);
      await undo.waitFor({ state: "hidden" });
      await page.evaluate(() => window.autoChessAI.bridge.dispatch({ type: "clearSelection" }));
    }
    await page.evaluate(() => {
      const bridge = window.autoChessAI.bridge;
      bridge.dispatch({ type: "battle" });
      bridge.setBattlePaused(true);
    });
    for (const [width, height] of viewports) {
      const { name, w, center, data } = await measure(width, height, "battle");
      const [cx, cy] = center(w === 480
        ? { x: 24, y: 72, width: 120, height: 34 }
        : { x: 508, y: 104, width: 104, height: 28 });
      const covers = data.controls.filter(r => r.x < cx && r.x + r.width > cx && r.y < cy && r.y + r.height > cy);
      if (covers.length) errors.push({ name, covers });
      const speed = page.getByRole("button", { name: /切换战斗速度/ });
      const previous = await page.evaluate(() => JSON.parse(window.render_game_to_text()).interface.battleSpeed);
      await speed.tap();
      const after = await page.evaluate(() => JSON.parse(window.render_game_to_text()).interface);
      assert.equal(after.battleSpeed, previous === 3 ? 1 : previous + 1);
      assert.equal(after.battlePaused, true);
    }
    assert.deepEqual(errors, []);
    console.log(viewports.length +  " swaps + undos, " + viewports.length * 32 + " slot centers and " + screens.length + " screenshots passed");
  } finally {
    writeFileSync(join(out, "report.json"), JSON.stringify({ errors, screens }, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

