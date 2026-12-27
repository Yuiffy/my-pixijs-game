// Walk through all three routes from a real old-house checkpoint.
const assert = require("node:assert/strict");
const coffeeTest = require("./coffee-check.cjs");
const checkKeys = require("./controls-check.cjs");
const throughYears = require("./years-check.cjs");
const saturday = require("./saturday-check.cjs");

// All captures operate on one clock, and all replays on one save.
const sequential = (entries, visit) => entries.reduce((chain, value, index) => chain.then(() => visit(value, index)), Promise.resolve());

module.exports = async (tools) => {
  const { page, go, step, state, start, press, shot, look, toward } = tools;
  const endings = process.env.DAWN === "all" ? [0, 1, 2] : [Number(process.env.DAWN)];
  let returned = true;
  const slot = await page.evaluate(() => (document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion"));
  const original = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), slot);
  await sequential(endings, async (i, pass) => {
    const x = [-12, 0, 12][i];
    if (pass && process.env.YEARS === "bad") {
      // These routes now diverge years before the common doorway. Reset
      // only the disposable fixture instead of reusing a different history.
      const history = throughYears.history("bad", i);
      await page.evaluate(
([key, seed]) => localStorage.setItem(key, JSON.stringify(seed)),
        [slot, { ...original, homecoming: { past: history } }]
);
      await page.reload();
      await start("load");
    } else if (returned) await start(pass ? "again" : "load");
    else {
      // A failed visit leaves its own checkpoint, not a bypass to morning.
      // Select from this ending. A first failed run has not unlocked
      // the studio and its shortcuts on the release title screen yet.
      assert(await page.locator("#chapter-btn").isVisible());
      await start("chapter-btn");
      await press("End");
      await press("Enter");
      assert.equal((await state()).replay, 11);
    }
    await shot(`entry${i}`);
    const entry = await state();
    const inbox = entry.story.messages;
    assert.equal(inbox.some((id) => ["moveIn", "arrival", "understand"].includes(id)), false);
    if (process.env.ALL_ITEMS && entry.replay < 0) assert(inbox.includes("msg"));
    async function knock(wait) {
      if (process.env.THRESHOLD) {
        await go(x, 161.12);
        await toward(x, 165, -0.035);
        await step(126);
        assert.equal((await state()).supper.door, i);
        assert((await state()).focusLight.surfaces.includes("exit"));
        await shot(`knocker${i}`);
        await checkKeys(page, "#cmd", ["左键", "Q"], true, true);
        if (process.env.COMPACT_KEYS) await page.evaluate(() => window.sampleView());
      }
      if (!process.env.LISTEN_AT_DOOR) {
        await press("Space");
        await step(wait);
        return;
      }
      function hold(down) {
        if (i !== 1) return down ? page.keyboard.down("q") : page.keyboard.up("q");
        return page.evaluate((pressed) => {
          const target = pressed ? document.querySelector("canvas") : window;
          target.dispatchEvent(
            new MouseEvent(pressed ? "mousedown" : "mouseup", { button: 2, bubbles: true }),
          );
        }, down);
      }
      if (process.env.INTERRUPT_LISTEN && i === 0) {
        await hold(true);
        await step(466);
        assert((await state()).supper.listening > 0.37);
        await hold(false);
        await step(100);
        const idle = (await state()).supper;
        assert.equal(idle.listening, 0);
        assert.equal(idle.replyAtDoor, -1);
      }
      await hold(true);
      await step(481);
      await shot(`listen${i}`);
      await step(743);
      await shot(`shadow${i}`);
      const shown = await page.locator("#marks .mark:visible").allTextContents();
      assert(!/认购|续租|回家/.test(shown.join(" ")));
      assert.equal((await state()).arrived, -1);
      assert.equal((await state()).supper.door, i);
      await step(688);
      await hold(false);
      assert.equal((await state()).supper.replyAtDoor, i);
      assert.equal((await state()).arrived, -1);
      assert(!(await state()).focusLight.surfaces.includes("exit"));
    }
    if (i === 0) {
      await go(-12, 148);
      await go(-12, 155.5);
      await toward(-12, 165);
      await shot("front0");
      await knock(1330);
      await shot("opened0");
    } else if (i === 1) {
      await go(-2.63, 149.6);
      await go(-2.63, 158.67);
      await toward(0, 165);
      await shot("front1");
      await knock(1140);
      await shot("opened1");
      await toward(9.5, 164, -0.07);
      await press("Space");
      await step(1930);
      if (!process.env.THRESHOLD) await go(0, 161, "Shift");
    } else {
      await go(12, 148, "Shift");
      await go(12, 154, "Shift");
      await toward(12, 165);
      await shot("front2");
      await knock(1360);
      await shot("opened2");
      if (!process.env.THRESHOLD) {
        await look(Math.PI, -0.2);
        await press("Space");
        await step(880);
      }
    }
    await go(x, 166.74, "Shift");
    assert.equal((await state()).arrived, i);
    await shot(`hall${i}`);
    const route = process.env.YEARS === "bad" ? ["fight", "school", "low"][i] : process.env.YEARS;
    returned = await throughYears(tools, i, route);
    if (!returned) return;
    await go(x, 172.35);
    await look(0, -0.08);
    await shot(`dawn${i}`);
    const marker = () => page.locator("#marks .mark:not([hidden])").allTextContents();
    const listenFor = async label => {
      assert.deepEqual(await marker(), []);
      await page.keyboard.down("q");
      await step(240);
      assert((await marker()).some(text => text.includes(label)));
      await page.keyboard.up("q");
      await step(40);
      assert.deepEqual(await marker(), []);
    };
    await listenFor("碗筷");
    if (process.env.SATURDAY) {
      await listenFor("放映票");
      await saturday(tools, i);
    }
    await go(x, 176.48);
    await toward(x + 2.51, 176.83, -0.31);
    await shot(`place${i}`);
    assert((await state()).focusLight.surfaces.includes("bowl"));
    if (process.env.SUPPER) {
      assert.equal((await state()).nearby?.label, "添双筷子");
      await press("e");
      await step(445);
      await shot(`lay${i}`);
      await step(161);
      await shot(`grip${i}`);
      await step(262);
      await shot(`placeHand${i}`);
      await step(325);
      await shot(`rest${i}`);
      await step(533);
      assert((await state()).focusLight.surfaces.includes("morning-phone"));
      await listenFor("妈的语音");
      await step(1749);
      assert((await state()).supper.placed);
      assert.equal((await state()).nearby?.label, "给妈回语音");
      await shot(`set${i}`);
      assert.match(await page.locator("#cmd").textContent(), /给妈回语音/);
      await press("e");
      if (!process.env.EARLY_CALL) {
        // The longer rental message can still be playing on a fast approach.
        // Keep the order of the exchange strict without cutting off its first line.
        const expectLine = async (id, limit = 4) => {
          const { phrase } = (await state()).story;
          if (phrase === id) return;
          assert(limit > 0, `Expected ${id}, heard ${phrase}`);
          await step(630);
          await expectLine(id, limit - 1);
        };
        await step(3640);
        await expectLine("choice");
        await shot(`talk${i}`);
        await step(5400);
        await expectLine("understand");
        assert((await state()).supper.heard);
        assert((await state()).story.messages.includes("understand"));
        await shot(`understand${i}`);
        await step(5910);
      }
    }
    await look(0, 0.01);
    await shot(`light${i}`);
    await go(x, 179.14);
    await look(-0.1, -0.113);
    await shot(`bay${i}`);
    await look(0.096, -0.469);
    await page.keyboard.down("w");
    await step(136);
    await page.keyboard.up("w");
    await step(110);
    const { film } = (await state()).supper;
    assert(film.rolling);
    const frames = [1.84, 3.49, 4.7, 5.8, 7.2, 8.31, 9.87, 11.78, 13.8];
    if (i === 2) frames.splice(7, 0, 10.442, 10.58, 10.741, 10.89, 11.14);
    await sequential(frames, async (seconds, j) => {
      const current = (await state()).supper.film;
      const fraction = (seconds - current.time) / (current.duration - current.time);
      await step(Math.floor(fraction * current.remaining * 1000));
      await shot(`morning${i}-${j}`);
    });
    await step(Math.max(520, (await state()).supper.film.remaining * 1000 + 30));
    await shot(`finish${i}`);
    const s = await state();
    assert(!s.supper.film.rolling);
    assert.match(await page.locator("#kicker").innerText(), /第七次电话后/);
    if (process.env.SUPPER) assert(s.supper.heard);
    assert.equal(s.story.phrase, null);
    await start("replay-film");
    assert((await state()).supper.film.rolling);
    await step(380);
    const seats = s.supper.saturday.sent;
    if (seats) {
      assert.equal((await state()).story.phrase, seats === 1 ? "yrSolo" : "yrGuest");
      assert((await page.locator("#film-sub").textContent()).includes("爸"));
    } else if (process.env.SUPPER) {
      assert.equal((await state()).story.phrase, "choice");
      assert((await page.locator("#film-sub").textContent()).includes("结婚的事"));
    } else assert.equal((await state()).story.phrase, null);
    if (i === 1) await start("skip-film");
    else await press(i ? "Space" : "Escape");
    assert(!(await state()).supper.film.rolling);
    assert.equal((await state()).supper.film.time, film.duration);
    assert.equal((await state()).story.phrase, null);
    if (process.env.SUPPER || seats) {
      await start("replay-film");
      if (seats) {
        await step(5910);
        assert.equal((await state()).story.phrase, seats === 1 ? "yrDadSolo" : "yrDadGuest");
        await shot(`dadAgain${i}`);
        await step(seats === 1 ? 4790 : 3690);
      }
    }
    if (process.env.SUPPER) {
      await step(1600);
      assert.equal((await state()).story.phrase, "choice");
      await step(5800);
      assert.equal((await state()).story.phrase, "understand");
      assert((await page.locator("#film-sub").textContent()).includes("好好吃"));
      await shot(`answerAgain${i}`);
      await step((await state()).supper.film.remaining * 1000 + 100);
      const { story } = await state();
      assert.equal(story.phrase, null);
      assert.equal(story.messages.filter(id => id === "understand").length, 1);
      assert(!(await state()).supper.film.rolling);
    }
    if (seats) {
      await step((await state()).supper.film.remaining * 1000 + 100);
      const end = await state();
      assert(!end.supper.film.rolling && !end.story.phrase);
      assert.equal(end.story.messages.filter(id => id === (seats === 1 ? "yrDadSolo" : "yrDadGuest")).length, 1);
      assert.equal(end.supper.heard, !!process.env.SUPPER);
    }
    assert.equal(s.mode, "end");
    assert.equal(s.ending, i);
    if (process.env.EPILOGUES) {
      const available = () => page.evaluate(() => ["coffee-btn", "studio-btn"].every((id) => !document.getElementById(id).hidden),);
      assert(await available());
      await start("studio-btn");
      await step(654);
      assert.equal((await state()).studio.stage, 0);
      await press("Escape");
      await start("leave-studio");
      const end = await state();
      assert.equal(end.mode, "end");
      assert.equal(end.ending, i);
      assert(!end.supper.film.rolling);
      assert(await available());
      await coffeeTest({ page, step, state, start, press, shot, look, toward }, true);
      await start("replay-film");
      await step(2490);
      assert((await state()).supper.film.rolling);
      await press("Escape");
    }
  });
};
