const assert = require("node:assert/strict");
const { serial, prepareCheckpoint } = require("./browser-check.cjs");

// Focused follow-up to throughYears. Each run starts at the saved morning,
// reshuffles the phone and tickets, then walks all the way to the credits.
module.exports = async ({ page, step, state, press, shot, go, toward, start }) => {
  const cases = [];
  const windowShot = process.env.MORNING_MATRIX === "window";
  const reverse = !windowShot && !!process.env.PHONE_FIRST;
  for (const address of [0, 1, 2]) {
    for (const count of [0, 1, 2]) {
      if (windowShot && (address !== 1 || count)) continue;
      for (const phone of [false, true]) if (!reverse || (count && phone)) cases.push({ address, count, phone });
    }
  }
  const seed = await prepareCheckpoint(page);
  const texts = new Set();
  const early = ["moveIn", "arrival", "threeBowls"];
  const replay = async () => {
    await page.reload();
    await start("load");
    await step(980);
  };
  await serial(cases, async ({ address, count, phone }) => {
    const name = `home${address}-${count}-${Number(phone)}`;
    const x = (address - 1) * 12;
    await seed({
      stage: 7,
      time: 1180,
      lost: 0,
      open: [true, true, true],
      echoGates: [true, true],
      years: { address, past: ["sat", "spoke", "sat"] },
    });
    await replay();
    const fresh = await state();
    assert.equal(fresh.arrived, address);
    assert.equal(fresh.supper.saturday.sent, null);
    assert(!fresh.supper.answered && fresh.supper.reconciled);
    const answer = async () => {
      await go(x, 176.48);
      await toward(x + 2.51, 176.83, -0.31);
      await press("e");
      await step(2100);
      assert.equal((await state()).nearby?.kind, "call");
      await press("e");
      assert((await state()).supper.answered);
    };
    if (reverse) {
      await answer();
      await replay();
      assert((await state()).supper.answered);
      assert((await state()).supper.placed);
    }
    await go(x, 173.4);
    if (count) {
      await toward(x + 1.21, 173.94, -0.36);
      await press("e");
      await step(460);
      await page.evaluate((n) => window.dispatchEvent(new WheelEvent("wheel", { deltaY: n })), count === 1 ? -120 : 120);
      await step(370);
      assert.equal((await state()).supper.saturday.selected, count);
      await shot(`picked${address}-${count}-${Number(phone)}`);
      await page.keyboard.down("e");
      await step(797);
      await page.keyboard.up("e");
      assert.equal((await state()).supper.saturday.sent, count);
    }
    if (phone && !reverse) await answer();
    await go(x, 179.14, "Shift");
    await toward(x, 180.47, -0.4);
    await page.keyboard.down("w");
    await step(105);
    await page.keyboard.up("w");
    const { film } = (await state()).supper;
    assert(film.rolling);
    const ids = await page.evaluate(() => {
      const heard = new Set();
      for (let tick = 0; tick < 64; tick++) {
        const game = JSON.parse(window.render_game_to_text());
        if (game.story.phrase) heard.add(game.story.phrase);
        if (!game.supper.film.rolling) return [...heard];
        window.advanceTime(719);
      }
      throw Error("The conversation never finished");
    });
    await shot(name);
    const s = await state();
    assert.equal(s.ending, address);
    assert.equal(s.story.phrase, null);
    assert.equal(s.supper.heard, phone);
    if (reverse) {
      const { messages } = s.story;
      assert(messages.includes("understand"));
      assert(messages.indexOf("understand") < messages.indexOf(count === 1 ? "yrDadSolo" : "yrDadGuest"));
      await start("replay-film");
      await step(520);
      assert.equal((await state()).story.phrase, "choice");
      await press("Escape");
      assert.equal((await state()).story.phrase, null);
    } else if (phone) {
      assert(ids.includes("choice") && ids.includes("understand"), ids.join(","));
      assert(ids.indexOf("choice") < ids.indexOf("understand"));
      if (count) assert(ids.includes(early[address]));
    } else assert(!ids.includes("choice") && !ids.includes("understand"));
    const dad = s.story.messages.filter(id => ["yrDadSolo", "yrDadGuest"].includes(id));
    assert.deepEqual(dad, count ? [count === 1 ? "yrDadSolo" : "yrDadGuest"] : []);
    const words = (await page.locator("#desc").innerText()).split("随身旧物")[0].trim();
    if (count !== 1) assert(!/你说不见|小宁不想见/.test(words), words);
    if (count === 2) assert(/票|还没问|地址/.test(words), words);
    if (!count) assert(!/放映员|留了张票/.test(words));
    assert(!texts.has(words), words);
    texts.add(words);
    if (windowShot) {
      // The parents' two spare hangers and the rinsed chopsticks are
      // separate actions. Inspect both sides of the second hand-off.
      await start("replay-film");
      const frames = [4.8, 6.56, 6.98, 7.72, 8.22, 8.44, 8.74, 8.98, 9.8, 12.5];
      await serial(frames, async (t, j) => {
        const { supper } = await state();
        const part = (t - supper.film.time) / (supper.film.duration - supper.film.time);
        await step(Math.floor(supper.film.remaining * 1000 * part));
        // The visit depends on answering the phone. "heard" counts the
        // reply during this screening and resets when the film restarts.
        const moment = (await state()).supper;
        assert.equal(moment.reconciled && moment.answered, phone);
        await shot(`${phone ? "visiting" : "drying"}${j}`);
      });
      await press("Space");
      const end = await state();
      assert.equal(end.supper.film.time, end.supper.film.duration);
      assert.equal(end.supper.reconciled && end.supper.answered, phone);
      assert.equal(end.ending, address);
      await shot(`skip${Number(phone)}`);
    }
    console.log(name, ids.join(","), words.replaceAll("\n", "/"));
  });
  assert.equal(texts.size, cases.length);
};
