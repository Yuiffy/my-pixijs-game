const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { serial } = require("./browser-check.cjs");

// The small landscape layout used to crop the last chapter and most of
// the action. Exercise the selectors and the delayed contact sheet together.
module.exports = async ({ page, server, media, start, state, poll }) => {
  const { requests, faults } = server;
  const file = media.scans["chapters/onion.jpg"][0].slice(2);
  const open = await state();
  const picture = () => page.locator("#chapter-photo").evaluate(el => el.src);
  const pick = index => page.locator("#chapters button").nth(index).evaluate(button => button.click());
  const decoded = () => page.locator("#chapter-photo").evaluate(el => el.decode());
  assert.equal(open.mode, "menu");
  assert(!requests.some(req => req.name === file));
  faults.set(file, { status: 503 });
  await start("chapter-btn");
  await poll(() => document.getElementById("chapter-photo").src === document.getElementById("first-view").src);
  assert.equal((await state()).desk, 4);
  faults.set(file, { delay: 650 });
  const loaded = page.waitForResponse(r => r.url().endsWith(file) && r.ok());
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await pick(10);
  await decoded();
  const still = await picture();
  await loaded;
  await decoded();
  assert.equal((await state()).desk, 10);
  assert(still.endsWith(media.scans["chapters/banquet.jpg"].slice(2)));
  assert.equal(await picture(), still);
  faults.clear();
  const layouts = [[720, 405], [640, 360], [568, 320], [320, 480], [390, 844], [525, 525], [940, 542], [1366, 768]];
  await serial(layouts, async ([width, height], n) => {
    await page.setViewportSize({ width, height });
    // Checking the longest notes at each size catches one-line wraps
    // that would otherwise be invisible on the default chapter.
    const bounds = await page.evaluate(() => {
      const panel = document.getElementById("chapter-desk");
      const rect = panel.getBoundingClientRect();
      const controls = ["chapter-close", "chapter-go", "chapter-scene", "chapter-note", "chapter-line"];
      const issues = [];
      let min = Infinity;
      for (const [j, button] of [...document.querySelectorAll("#chapters button")].entries()) {
        button.click();
        for (const element of [button, ...controls.map(id => document.getElementById(id))]) {
          const r = element.getBoundingClientRect();
          if (element.id === "chapter-scene") min = Math.min(min, Math.floor(r.height));
          if (r.height < 2 || r.top < rect.top || r.bottom > rect.bottom + 1 ||
            r.left < rect.left || r.right > rect.right + 1 || r.bottom > window.innerHeight ||
            r.right > window.innerWidth || element.scrollWidth > element.clientWidth + 2) {
            issues.push([j, element.id, Math.round(r.bottom), element.scrollWidth, element.clientWidth]);
          }
        }
      }
      return { min, issues, spill: panel.scrollHeight - panel.clientHeight };
    });
    console.log("desk", width, height, bounds.min, bounds.spill, bounds.issues.slice(0, 3));
    assert(!bounds.issues.length && bounds.spill <= 1 && bounds.min > 35, JSON.stringify({ width, height, bounds }));
    await pick([4, 5, 11, 2, 8, 7, 10, 9][n]);
    await decoded();
    if (process.env.CATALOG_SHOTS) {
      fs.mkdirSync(process.env.SHOT_DIR, { recursive: true });
      await page.screenshot({ path: path.join(process.env.SHOT_DIR, `desk${width}.png`) });
    }
  });
  await page.keyboard.press("End");
  assert.equal((await state()).desk, 11);
  await page.keyboard.press("Home");
  assert.equal((await state()).desk, 0);
  await page.keyboard.press("Escape");
  assert.equal((await state()).desk, null);
  await poll(() => window.tiles.open === window.tiles.closed);
  assert.deepEqual(requests.filter(r => r.name === file).map(r => r.status), [503, 200]);
  assert.equal((await state()).mode, "menu");
  assert.equal((await state()).quality, null);
};
