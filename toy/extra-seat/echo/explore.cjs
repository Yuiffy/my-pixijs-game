const assert = require("node:assert/strict");
const throughYears = require("./years-check.cjs");

module.exports = async (tools) => {
  const { page, go, step, state, start, press, shot, look, toward, door, coin } = tools;
  async function check(id) {
    const s = await state();
    console.log(
      id,
      s.mode,
      s.stage,
      s.player.x,
      s.player.z,
      s.items,
      s.lost,
      s.hunter?.state,
      s.hunter?.x,
      s.hunter?.z,
    );
  }
  async function pickup(i) {
    const s = await state();
      const m = s.inventory[0];
    assert.equal(s.items.length, i);
    await toward(m.x, m.z, -0.36);
    if (process.env.LIGHT_TEST) {
      await shot(`memento${i}`);
      assert((await state()).focusLight.surfaces.includes("memory"), `missing glint ${i}`);
    }
    await check(`collect ${i}`);
    assert.equal((await state()).nearby?.index, i);
    await press("e");
    assert((await state()).items.includes(i));
    if (process.env.LIGHT_TEST) assert(!(await state()).focusLight.surfaces.includes("memory"));
  }
  async function reload() {
    const before = await state();
    await page.reload();
    await start("load");
    const after = await state();
    assert.equal(after.stage, before.stage);
    assert.deepEqual(after.items, before.items);
    assert.equal(after.mode, "play");
  }
  async function click() {
    await page.evaluate(() => document
        .querySelector("canvas")
        .dispatchEvent(new MouseEvent("mousedown", { button: 0 })),);
    await step(50);
  }
  await go(0, 3.7);
  await page.keyboard.down("w");
  await step(799);
  await page.keyboard.up("w");
  assert((await state()).player.z < 4);
  await door();
  await go(0, 5.42);
  await look(Math.PI);
  await door();
  assert(!(await state()).doors[0].open);
  await go(-10, 5.44);
  await go(-10, 10);
  await go(-6, 10);
  await go(-6, 8.59);
  await pickup(0);
  await go(-6, 10);
  await go(0, 10);
  await toward(2, 8.16, -0.246);
  assert.equal((await state()).aim.index, 20);
  await click();
  await step(540);
  assert((await state()).decoys[0].remaining > 5);
  await shot("machine");
  await step(6650);
  await coin(1);
  await step(950);
  assert((await state()).lamps[1].time > 0);
  await step(11400);
  assert(!(await state()).gates[0].open);
  await reload();
  await check("returned");
  await go(0, 2.97);
  await door();
  await go(0, 5.54);
  await door();
  await go(0, 10);
  await coin(1);
  await step(770);
  await coin(0);
  await step(970);
  await go(0, 11.72);
  await door();
  await go(0, 17.25);
  await go(0, 14.19);
  await go(0, 24.33);
  await go(2.41, 25.41);
  await pickup(1);
  await go(0, 27);
  await go(0, 31.46);
  await toward(4.2, 30.18, -0.09);
  assert.equal((await state()).aim.index, 22 + 2);
  await click();
  await step(510);
  await shot("alarm");
  assert((await state()).decoys[4].remaining > 5);
  await reload();
  await check("rain");
  await go(0, 31);
  await go(3.3, 31);
  await coin(3);
  await go(-3.3, 31);
  await coin(2);
  await go(2.6, 33);
  await go(2.65, 39, "Shift");
  await go(2.65, 41);
  await coin(4);
  await step(840);
  await look(-1.56, -0.17);
  await click();
  await step(880);
  await go(8, 42.16, "Shift");
  await go(7.39, 40.37);
  await pickup(2);
  await shot("cafe");
  await reload();
  await go(0, 31, "c");
  await go(2.49, 32);
  await go(2.62, 40, "Shift");
  await go(2.4, 42);
  await look(-1.52);
  await click();
  await step(820);
  await go(0, 43, "Shift");
  await go(0, 53.52);
  await go(-11.39, 53.41, "Shift");
  await go(-12.97, 54.37, "Shift");
  await pickup(3);
  await reload();
  await go(5, 60, "Shift");
  await toward(-5, 60, -0.13);
  await click();
  await step(3970);
  assert((await state()).gates[2].open);
  await go(0, 65, "Shift");
  await go(0, 70, "Shift");
  await go(14, 70);
  await go(14, 75);
  const now = (await state()).train;
  await step((now < 3.7 ? 3.77 - now : 8.5 + 3.77 - now) * 1000);
  await go(10.28, 75, "Shift");
  await step(790);
  assert.equal((await state()).mode, "fail");
  await step(1650);
  await check("train retry");
  assert.equal((await state()).stage, 3);
  assert.equal((await state()).mode, "play");
  const retry = await state();
  assert.equal(retry.lineRide.pocket, 14);
  assert.deepEqual([retry.player.x, retry.player.z], [14, 75]);
  const t = retry.train;
  await step((t < 3.7 ? 3.77 - t : 8.5 + 3.77 - t) * 1000);
  await look(-1.57);
  await click();
  await step(930);
  await shot("lured");
  assert((await state()).gaze[0].focus < 2);
  await go(4.5, 75, "Shift");
  const phase = (await state()).train;
  await step((8.55 - phase) * 1000);
  await go(-6, 75, "Shift");
  await look(1.57, -0.207);
  await click();
  await step(880);
  assert(Math.abs((await state()).gaze[2].focus) < 2);
  await go(-14, 75, "Shift");
  await go(-14, 79.31);
  await go(12.15, 79.31);
  await pickup(4);
  await go(-14, 79.31);
  await go(-14, 87.4);
  await door();
  await go(-14, 92);
  await go(0, 92);
  await toward(0, 94.51);
  await click();
  await step(920);
  await go(12, 92, "Shift");
  await go(12, 100);
  await toward(17.5, 100);
  await click();
  await step(1100);
  assert.equal((await state()).phase, 0);
  await go(0, 100, "Shift");
  await toward(2.44, 104.5);
  await click();
  await step(1100);
  await go(0, 108.6);
  await go(15, 108.6);
  await pickup(5);
  await go(0, 108.6);
  await go(0, 114);
  await go(-13.2, 114);
  await go(-13.2, 115.16);
  await pickup(6);
  await go(-11, 116);
  await go(-11, 121);
  await go(-9, 121);
  await step(2400);
  await go(9, 121, "Shift");
  await look(-1.57);
  await step(960);
  await shot("workmate");
  assert((await state()).gatesAfter[0]);
  await go(0, 121);
  await go(0, 135);
  await go(12.8, 135);
  await go(12.8, 141.03);
  await pickup(7);
  await go(12.8, 135);
  await go(10, 135);
  await step(2550);
  await go(-10, 135, "Shift");
  await step(2280);
  await go(0, 135, "Shift");
  await go(0, 142, "Shift");
  await look(-2.34);
  await shot("double");
  assert((await state()).gatesAfter[1]);
  await go(0, 147.7);
  await go(-2.55, 149.24);
  await go(-2.55, 157.26);
  await go(-5.4, 157.26);
  await pickup(8);
  await check("all collected");
  await reload();
  await go(-12, 148);
  await go(-12, 155.5);
  await toward(-12, 165);
  await click();
  await step(1330);
  await go(-12, 166.74, "Shift");
  await throughYears(tools, 0);
  await go(-12, 177);
  await look(-0.58, -0.22);
  await shot("collection");
  await go(-12, 179.47);
  assert.equal((await state()).items.length, 9);
  assert.equal((await state()).ending, 0);
};
