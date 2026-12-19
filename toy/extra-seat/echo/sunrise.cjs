// Walk through all three routes from a real old-house checkpoint.
const assert = require("node:assert/strict");
module.exports = async ({
  page,
  go,
  step,
  state,
  start,
  press,
  shot,
  look,
  toward,
}) => {
  const endings =
    process.env.DAWN === "all" ? [0, 1, 2] : [Number(process.env.DAWN)];
  for (const [pass, i] of endings.entries()) {
    const x = [-12, 0, 12][i];
    await start(pass ? "again" : "load");
    if (i === 0) {
      await go(-12, 148);
      await go(-12, 155.5);
      await toward(-12, 165);
      await press("Space");
      await step(1330);
    } else if (i === 1) {
      await go(-2.63, 149.6);
      await go(-2.63, 158.67);
      await toward(0, 165);
      await press("Space");
      await step(1140);
      await toward(9.5, 164, -0.07);
      await press("Space");
      await step(1930);
      await go(0, 161, "Shift");
    } else {
      await go(12, 148, "Shift");
      await go(12, 154, "Shift");
      await toward(12, 165);
      await press("Space");
      await step(1360);
      await look(Math.PI, -0.2);
      await press("Space");
      await step(880);
    }
    await go(x, 166.74, "Shift");
    assert.equal((await state()).arrived, i);
    await go(x, 172.35);
    await look(0, -0.08);
    await shot("dawn" + i);
    await go(x, 176.48);
    await toward(x + 2.51, 176.83, -0.31);
    await shot("place" + i);
    if (process.env.SUPPER) {
      assert.equal((await state()).nearby?.label, "添双筷子");
      await press("e");
      await step(445);
      await shot("lay" + i);
      await step(3070);
      assert((await state()).supper.placed);
      assert.equal((await state()).nearby?.label, "给妈回语音");
      await shot("set" + i);
      await press("e");
      await step(3820);
      assert.equal((await state()).story.phrase, "choice");
      await shot("talk" + i);
      for(let j=0;j<12&&(await state()).story.phrase==="choice";j++)await step(720);
      assert.equal((await state()).story.phrase, "understand");
      assert((await state()).supper.heard);
      await shot("understand" + i);
      await step(5910);
    }
    await look(0, 0.01);
    await shot("light" + i);
    await go(x, 179.14);
    await look(-0.1, -0.113);
    await shot("bay" + i);
    await look(0.096, -0.469);
    await page.keyboard.down("w");
    await step(136);
    await page.keyboard.up("w");
    await step(110);
    await shot("finish" + i);
    const s = await state();
    assert.equal(s.mode, "end");
    assert.equal(s.ending, i);
  }
};
