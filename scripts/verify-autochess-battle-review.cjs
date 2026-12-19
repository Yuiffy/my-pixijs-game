const assert = require("node:assert/strict");
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { inspectPng } = require("./lib/autochess-screenshot.cjs");
const { launchChrome, quietPage } = require("./lib/autochess-browser.cjs");

const base = process.env.AUTOCHESS_BASE_URL || "http://127.0.0.1:3100";
const dir = process.env.AUTOCHESS_ARTIFACT_DIR || ".tmp/autochess/battle-review";
const url = base + "/game/autochess?seed=90603";
mkdirSync(dir, { recursive: true });

(async () => {
  const browser = await launchChrome(url);
  const errors = [];
  const shots = {};
  try {
    const page = await quietPage(browser, errors, { viewport: { width: 1440, height: 900 }, hasTouch: true });
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const saved = () => page.evaluate(() => localStorage.getItem("rift-line-active-run"));
    const live = () => page.evaluate(() => window.autoChessAI.bridge.engine.getSimulationSnapshot());
    const trigger = page.locator(".rift-replay-trigger");
    const region = page.getByRole("region", { name: "战斗回放" });
    const progress = region.getByRole("slider", { name: "回放进度" });
    const button = name => page.getByRole("button", { name, exact: true });
    const shot = async name => {
      await page.waitForTimeout(260);
      const data = await page.evaluate(() => {
        const canvas = document.querySelector("canvas");
        const buttons = Array.from(document.querySelectorAll(".rift-replay-trigger, [aria-label='战斗回放'] :is(button,input)"));
        return {
          phase: JSON.parse(window.render_game_to_text()).phase,
          canvas: [canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight],
          logical: [canvas.dataset.logicalWidth, canvas.dataset.logicalHeight],
          overflow: document.documentElement.scrollWidth - innerWidth,
          misses: buttons.filter(el => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return !el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
          }).map(el => el.outerHTML.slice(0, 120)),
        };
      });
      const path = join(dir, name + ".png");
      shots[name] = { ...data, state: await state(), image: inspectPng(await page.screenshot({ path, fullPage: true })) };
      assert.equal(data.phase, "result");
      assert.ok(data.overflow <= 1 && data.canvas.every(v => v > 0));
      assert.deepEqual(data.misses, []);
      console.log(name, shots[name].state.replay?.time ?? "result");
    };
    await page.goto(url);
    await page.locator(".rift-dom-choice").first().click();
    await page.keyboard.press("1");
    await page.keyboard.press("2");
    await page.keyboard.press("Space");
    await button("暂停战斗").click();
    const locked = await saved();
    await page.keyboard.press("b");
    assert.equal((await state()).interface.battleSpeed, 2);
    await button("切换战斗速度，当前 2 倍").click();
    assert.equal((await state()).interface.battleSpeed, 3);
    assert.equal((await state()).interface.battlePaused, true);
    assert.equal(await saved(), locked);
    await button("快速结算当前战斗").click();
    await trigger.waitFor();
    const original = await live();
    const checkpoint = await saved();
    await shot("desktop-result");
    await page.keyboard.press("r");
    await region.waitFor();
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).replay?.time > 0.25);
    await page.keyboard.press("p");
    const paused = (await state()).replay;
    assert.equal(paused.playing, false);
    await page.keyboard.press("b");
    await page.keyboard.press("b");
    assert.equal((await state()).replay.speed, 0.5);
    await page.waitForTimeout(240);
    assert.equal((await state()).replay.time, paused.time);
    await shot("desktop-replay");
    const fighter = (await state()).replay.battle.playerUnits[0];
    const canvas = await page.locator("canvas").boundingBox();
    const scale = Math.min(canvas.width / 1120, canvas.height / 720);
    // Slow motion keeps the fighter inside its hit box during the tap.
    await page.keyboard.press("p");
    await page.touchscreen.tap(
      canvas.x + canvas.width / 2 + (fighter.x - 560) * scale,
      canvas.y + canvas.height / 2 + (fighter.y - 360) * scale,
    );
    const inspector = page.locator(".rift-battle-inspector");
    await inspector.waitFor({ timeout: 3000 });
    assert.equal(await inspector.getAttribute("data-fighter-id"), fighter.fid);
    assert.equal((await state()).replay.playing, false);
    await shot("inspect-replay");
    await page.keyboard.press("Escape");
    await inspector.waitFor({ state: "hidden" });
    assert.equal((await state()).replay.playing, false);
    await button("下一个击破时刻").click();
    const event = (await state()).replay;
    assert.ok(event.time > paused.time);
    await shot("defeat");
    await button("上一个击破时刻").click();
    assert.ok((await state()).replay.time < event.time);
    await progress.press("End");
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).replay?.ended);
    await shot("replay-end");
    await button("重新播放").click();
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).replay?.time > 0.1);
    await page.keyboard.press("Escape");
    await trigger.waitFor();
    assert.deepEqual(await live(), original);
    assert.equal(await saved(), checkpoint);
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [568, 320], [1024, 768]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      await shot(width + "-result");
      await trigger.tap();
      await button("暂停回放").tap();
      const box = await progress.boundingBox();
      await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height / 2);
      await page.waitForTimeout(220);
      const current = (await state()).replay;
      assert.ok(Math.abs(current.time / current.duration - 0.5) < 0.08);
      await shot(width + "-review");
      await button("返回结算").tap();
      assert.equal(await saved(), checkpoint);
      assert.deepEqual(await live(), original);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await button("继续远征").tap();
    assert.equal((await state()).interface.battleSpeed, 3);
    await trigger.tap();
    await button("暂停回放").tap();
    await page.keyboard.press("ArrowRight");
    assert.ok((await state()).replay.time >= 1);
    await page.keyboard.press("Escape");
    assert.equal(await saved(), checkpoint);
    assert.deepEqual((await live()).state.result, original.state.result);
    await button("继续 · 进入整备").tap();
    assert.equal((await state()).round, 2);
    assert.equal(await trigger.count(), 0);
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    writeFileSync(join(dir, "report.json"), JSON.stringify({ errors, shots }, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

