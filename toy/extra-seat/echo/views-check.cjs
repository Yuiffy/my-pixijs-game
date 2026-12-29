const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

// The save at the second New Year starts on a train and has no terrace
// loaded in memory. Require pixels in the window even with a failed atlas.
async function checkTrain({ page, server, media, state, start, step, poll }) {
  const { faults, requests } = server;
  const name = media.scans["first-light.webp"].slice(2);
  const rain = media.scans["rain-glass.webp"].slice(2);
  const uploads = () => page.evaluate(() => window.uploads);
  const snap = async file => {
    if (!process.env.WINDOW_SHOTS) return;
    fs.mkdirSync(process.env.SHOT_DIR, { recursive: true });
    await page.screenshot({ path: path.join(process.env.SHOT_DIR, `${file}.png`) });
  };
  faults.set(name, { status: 503 });
  faults.set(rain, { status: 503 });
  const down = page.waitForResponse(r => r.url().endsWith(name) && r.status() === 503);
  const clouds = page.waitForResponse(r => r.url().endsWith(rain) && r.status() === 503);
  await start("load");
  await step(0);
  await poll(() => !window.snapshot().warmingVoice);
  await step(160);
  await down;
  await step(1930);
  await step(32);
  const first = await uploads();
  const train = await state();
  console.log("carriage fallback", first);
  assert(train.years.travel && train.years.year === 1);
  assert(first.pictures.includes(180));
  assert(!first.pictures.includes(1254));
  await snap("localTrain");

  await page.keyboard.press("Escape");
  assert.equal((await state()).mode, "pause");
  faults.delete(name);
  const returns = page.waitForResponse(r => r.url().endsWith(name) && r.ok());
  await start("resume");
  await returns;
  await page.waitForTimeout(450);
  await step(120);
  const restored = await uploads();
  console.log("carriage restored", restored);
  assert(restored.pictures.includes(1254));
  assert.deepEqual(restored.overflows, []);
  await snap("clearTrain");
  await step(3000);
  await clouds;
  await step(525);
  assert(!(await state()).years.travel);
  await snap("rainPreview");
  await page.keyboard.press("Escape");
  faults.clear();
  const fixed = page.waitForResponse(r => r.url().endsWith(rain) && r.ok());
  await start("resume");
  await fixed;
  await page.waitForTimeout(420);
  await step(115);
  const home = await uploads();
  console.log("window restored", home);
  assert(home.pictures.includes(132) && home.pictures.includes(1672));
  assert.deepEqual(home.overflows, []);
  assert.deepEqual(requests.filter(r => r.name === name).map(r => r.status), [503, 200]);
  await snap("clearWindow");
}

async function checkSide({ name, page, server, media, start, step, state, poll }) {
  const ice = name === "ice";
  const entry = ice ? "coffee-btn" : "studio-btn";
  const first = ice ? "coffeeGlass" : "studioStart";
  const file = media.speech[first][0].slice(2);
  server.faults.set(file, { delay: 1040 });
  assert(await page.locator(`#${entry}`).isVisible());
  const card = await page.evaluate(id => {
    document.getElementById(id).click();
    return ["destination", "level"].map(which => document.getElementById(which).textContent);
  }, entry);
  assert.deepEqual(card, ice ? ["这次我请", "初七"] : ["给自己留一张", "番外"]);
  await step(0);
  await poll(() => !window.snapshot().warmingVoice);
  await step(38);
  await step(45);
  const s = await state();
  const played = await page.evaluate(() => window.events.filter(e => !e.loop));
  console.log("side story", name, s.story.phrase, played);
  assert.equal(s.story.phrase, first);
  assert(played.some(e => e.length === media.speech[first][2] && e.offset < 0.1));
  assert.equal(server.requests.filter(f => f.name === file).length, 1);
  await page.keyboard.press("Escape");
  assert.equal((await state()).mode, "pause");
  await start(ice ? "leave-coffee" : "leave-studio");
  assert.equal((await state()).mode, "menu");
}

module.exports = { checkTrain, checkSide };
