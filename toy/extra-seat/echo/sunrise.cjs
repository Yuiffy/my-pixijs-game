// Walk through all three routes from a real old-house checkpoint.
const assert = require("node:assert/strict");
const coffeeTest = require("./coffee-check.cjs");

// All captures operate on one clock, and all replays on one save.
const sequential = (entries, visit) => entries.reduce((chain, value, index) => chain.then(() => visit(value, index)), Promise.resolve());

module.exports = async ({ page, go, step, state, start, press, shot, look, toward }) => {
  const endings = process.env.DAWN === "all" ? [0, 1, 2] : [Number(process.env.DAWN)];
  await sequential(endings, async (i, pass) => {
    const x = [-12, 0, 12][i];
    await start(pass ? "again" : "load");
    await shot(`entry${i}`);
    const inbox = (await state()).story.messages;
    assert.equal(inbox.some((id) => ["moveIn", "arrival", "understand"].includes(id)), false);
    if (process.env.ALL_ITEMS) assert(inbox.includes("msg"));
    async function knock(wait) {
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
      assert.equal((await state()).supper.door, i);
      await step(688);
      await hold(false);
      assert.equal((await state()).supper.replyAtDoor, i);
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
      await go(0, 161, "Shift");
    } else {
      await go(12, 148, "Shift");
      await go(12, 154, "Shift");
      await toward(12, 165);
      await shot("front2");
      await knock(1360);
      await shot("opened2");
      await look(Math.PI, -0.2);
      await press("Space");
      await step(880);
    }
    await go(x, 166.74, "Shift");
    assert.equal((await state()).arrived, i);
    await shot(`hall${i}`);
    await go(x, 172.35);
    await look(0, -0.08);
    await shot(`dawn${i}`);
    const marker = () => page.locator("#marks .mark:not([hidden])").allTextContents();
    assert((await marker()).some(text => text.includes("碗筷")));
    await go(x, 176.48);
    await toward(x + 2.51, 176.83, -0.31);
    await shot(`place${i}`);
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
      assert((await marker()).some(text => text.includes("妈的语音")));
      assert.equal(await page.locator("#cmd").textContent(), "桌上的手机亮了");
      await step(1749);
      assert((await state()).supper.placed);
      assert.equal((await state()).nearby?.label, "给妈回语音");
      await shot(`set${i}`);
      await press("e");
      if (!process.env.EARLY_CALL) {
        await step(3820);
        assert.equal((await state()).story.phrase, "choice");
        await shot(`talk${i}`);
        await step(6300);
        assert.equal((await state()).story.phrase, "understand");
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
      await step(Math.floor((seconds - (await state()).supper.film.time) * 1000));
      await shot(`morning${i}-${j}`);
    });
    await step(520);
    await shot(`finish${i}`);
    const s = await state();
    assert(!s.supper.film.rolling);
    if (process.env.SUPPER) assert(s.supper.heard);
    assert.equal(s.story.phrase, null);
    await start("replay-film");
    assert((await state()).supper.film.rolling);
    await step(380);
    if (process.env.SUPPER) {
      assert.equal((await state()).story.phrase, "choice");
      assert((await page.locator("#film-sub").textContent()).includes("结婚的事"));
    } else assert.equal((await state()).story.phrase, null);
    if (i === 1) await start("skip-film");
    else await press(i ? "Space" : "Escape");
    assert(!(await state()).supper.film.rolling);
    assert.equal((await state()).supper.film.time, film.duration);
    assert.equal((await state()).story.phrase, null);
    if (process.env.SUPPER) {
      await start("replay-film");
      await step(1600);
      assert.equal((await state()).story.phrase, "choice");
      await step(5800);
      assert.equal((await state()).story.phrase, "understand");
      assert((await page.locator("#film-sub").textContent()).includes("好好吃"));
      await shot(`answerAgain${i}`);
      await step(6930);
      const { story } = await state();
      assert.equal(story.phrase, null);
      assert.equal(story.messages.filter(id => id === "understand").length, 1);
      assert(!(await state()).supper.film.rolling);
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
