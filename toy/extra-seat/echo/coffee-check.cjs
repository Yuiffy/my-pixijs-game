const assert = require("node:assert/strict");
const { extraSettings } = require("./glimmer-check.cjs");

module.exports = async function checkCafe(
  { page, step, state, press, shot, start, look, toward },
  fromEnd = false,
) {
  const { COFFEE_TOAST, COFFEE_WRONG, COFFEE_ALL } = process.env;
  const saved = () => page.evaluate(() => ["chopsticks.echo.reunion", "chopsticks.echo.saturday"].map((key) => localStorage.getItem(key)),);
  const phase = async (n) => {
    const snap = (await state()).coffee;
    assert.equal(snap?.stage, n, JSON.stringify(snap));
    return snap;
  };
  async function walk(x, z, brace = false) {
    const { player } = await state();
    await toward(x, z, -0.129);
    if (brace) await page.keyboard.down("Space");
    await page.keyboard.down("w");
    await step((1000 * Math.hypot(x - player.x, z - player.z)) / (brace ? 1.36 : 1.9));
    await page.keyboard.up("w");
    if (brace) await page.keyboard.up("Space");
    const s = await state();
    assert(
      Math.hypot(s.player.x - x, s.player.z - z) < 0.11,
      `blocked ${JSON.stringify({ x, z, at: s.player, coffee: s.coffee })}`,
    );
  }
  const tap = async () => {
    await page.mouse.click(446, 267);
    await step(156);
  };
  async function toPane(i) {
    const x = (i - 1) * 4.6;
    await walk(x, -1.03);
    await look(0, -0.102);
    await step(516);
    assert.equal((await phase(0)).aim, i);
  }
  const home = await state();
  const before = await saved();
  if (!fromEnd) await shot("cfMenu");
  const seen = new Set();
  async function enter(first) {
    await start(first ? "coffee-btn" : "again-coffee");
    const { seat } = await phase(0);
    const x = (seat - 1) * 4.6;
    assert(!seen.has(seat));
    seen.add(seat);
    await step(1817);
    await shot("cfStreet");
    if (first) {
      await press("Escape");
      const clock = (await phase(0)).time;
      await step(1540);
      assert.equal((await phase(0)).time, clock);
      await extraSettings(page, state);
      await start("resume");
      await walk(5.36, -3.54);
      await toward(1, 1.6, -0.019);
      await shot("cfWindows");
    }
    async function wrong(i) {
      await toPane(i);
      await tap();
      await shot("cfTap");
      assert.equal((await phase(0)).knock, 1);
      await tap();
      await step(1188);
      await shot("cfScare");
      assert.equal((await phase(0)).answer, 3);
      await step(1651);
      assert((await phase(0)).wrong.includes(i));
      await shot("cfEmpty");
    }
    if (COFFEE_WRONG && first) {
      await wrong((seat + 2) % 3);
      await wrong((seat + 1) % 3);
    }
    await toPane(seat);
    await step(758);
    await shot("cfPerson");
    await press("e");
    await step(218);
    await press("e");
    await step(691);
    assert.equal((await phase(0)).answer, 2);
    await shot("cfTwo");
    await step(1580);
    await phase(1);
    await shot("cfFound");
    await walk(-2.3, -1.36);
    await look(0, -0.012);
    await shot("cfDoor");
    await walk(-2.3, 0.642);
    await toward(-3.22, 0.43, -0.55);
    if (first) await press("e");
    await step(715);
    await shot("cfRed");
    await walk(-2.3, 3.694);
    await toward(0, 5.86, -0.136);
    await shot("cfRoom");
    await walk(0, 4.82);
    await look(0, -0.32);
    await step(2217);
    await shot("cfOrder");
    assert((await phase(1)).hang > 0);
    await press("e");
    await step(912);
    await shot("cfHands");
    await phase(2);
    if (first && COFFEE_TOAST) {
      await look(Math.PI, -0.12);
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await step(923);
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      await shot("cfCaught");
      const game = await phase(2);
      assert(game.caught > 0 && game.source === "coffeeCareful");
      await step(3409);
    }
    await walk(0, 3.569, true);
    await walk(x + 1.165, 3.569, true);
    await toward(x, 2.43, -0.214);
    await shot("cfBack");
    await walk(x + 1.165, 1.623, true);
    await toward(x, 2.43, -0.294);
    await shot("cfHere");
    await press("e");
    await step(1334);
    await phase(3);
    await shot("cfSet");
    await page.keyboard.down("e");
    await step(713);
    await page.keyboard.up("e");
    await shot("cfBreak");
    const { share } = await phase(3);
    assert(share > 0.47 && share < 0.67);
    await step(403);
    assert.equal((await phase(3)).share, share);
    await page.mouse.down();
    await step(758);
    await page.mouse.up();
    assert.equal((await phase(3)).share, 1);
    await shot("cfShare");
    await step(1737);
    await shot("cfBun");
    await step(2925);
    await shot("cfHalf");
    await step(4612);
    await shot("cfNoise");
    await step(10652);
    const after = await phase(3);
    assert(after.ready, JSON.stringify(after));
    await shot("cfReady");
    await tap();
    await step(1145);
    await shot("cfClink");
    await step(2776);
    await shot("cfNext");
    await step(3698);
    await shot("cfSplit");
    await step(2895);
    await shot("cfOutside");
    await step(1957);
    await shot("cfClose");
    await step(2611);
    const week = await phase(4);
    assert(week.nextWeek && week.near === "轻敲玻璃");
    await shot("cfWeek");
    if (process.env.COFFEE_WARDROBE && first) {
      await press("Escape");
      await start("open-mirror");
      assert.equal((await state()).wardrobe.preview, week.outfit);
      await start("drop-look");
      assert.equal((await phase(4)).outfit, week.outfit);
      await start("open-mirror");
      await press("4");
      await start("keep-look");
      assert.equal((await phase(4)).outfit, 3);
      await start("resume");
      await step(289);
      await shot("cfCoat");
    }
    await press("e");
    await step(249);
    await tap();
    await step(873);
    await shot("cfWave");
    await step(1789);
    await shot("cfEnd");
    await phase(5);
    assert.equal((await state()).mode, "end");
  }
  await enter(true);
  if (COFFEE_ALL && !fromEnd) {
    await enter(false);
    await enter(false);
  }
  await start("leave-coffee");
  assert.equal((await state()).coffee, null);
  assert.equal((await state()).mode, home.mode);
  assert.equal((await state()).ending, home.ending);
  assert.deepEqual(await saved(), before);
  console.log("Coffee complete", Array.from(seen));
};
