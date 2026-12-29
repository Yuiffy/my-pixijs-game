const assert = require("node:assert/strict");
const { serial, prepareCheckpoint } = require("./browser-check.cjs");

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
  door,
}) => {
  const route = process.env.EXTRA;
  const seed = await prepareCheckpoint(page);
  const check = async (stage) => {
    if (stage !== undefined) {
      await seed({
        stage,
        items: [],
        time: 129,
        lost: 0,
        open: [stage > 0, stage > 1, stage > 2],
      });
    }
    await page.reload();
    await page.waitForFunction(
      () => typeof window.advanceTime === "function",
      undefined,
      { polling: 200, timeout: 20000 },
    );
    await step(50);
    await start("load");
    if (stage !== undefined) {
      const current = await state();
      assert.equal(current.stage, stage, JSON.stringify({ stage, loaded: current.stage, mode: current.mode, player: current.player }));
    }
    await shot(`spawn${(await state()).stage}`);
  };
  const use = async (name) => {
    const s = await state();
    assert.equal(
      s.nearby?.label,
      name,
      JSON.stringify([s.nearby, s.side, s.player]),
    );
    await press("e");
  };
  const sprint = (x, z) => go(x, z, "Shift");
  const guide = async (name, label) => {
    await page.keyboard.down("q");
    await step(220);
    await shot(name);
    if (label) assert.equal(await page.locator(".mark:visible", { hasText: label }).count(), 1);
    await page.keyboard.up("q");
  };
  if (route === "all" || route === "sew") {
    await check(0);
    await go(0, 2.89);
    await door();
    await go(0, 5.55);
    await go(-13.5, 5.55);
    await go(-15.86, 5.9);
    await toward(-15.86, 9.82, -0.172);
    await shot("sewing");
    await go(-15.86, 8.81);
    await toward(-15.86, 9.82, -0.426);
    await use("踩下踏板");
    await step(998);
    await shot("needle");
    await step(1940);
    assert.equal((await state()).stitch, 1);
    await shot("stitched");
  }
  if (route === "all" || route === "cat") {
    await check(1);
    await sprint(0, 31);
    await sprint(14, 31);
    await sprint(14, 34.12);
    await sprint(20.73, 34.12);
    await toward(23.35, 34.12, -0.2);
    await shot("dryer");
    const s = await state();
    assert.equal(s.aim.index, 26, JSON.stringify(s.aim));
    await press("Space");
    await step(1330);
    assert((await state()).dryer);
    await shot("kitten");
    await sprint(22.15, 34.11);
    await sprint(22.15, 41.5);
    await toward(14, 41.5, -0.089);
    await shot("catExit");
    await sprint(14, 41.5);
  }
  if (["all", "tape", "snag"].includes(route)) {
    await check(4);
    // Ring the bell from the inspection side. At x=0 even sub-centimetre
    // movement rounding can switch which end of the hall the guard uses.
    await go(1, 92);
    await toward(0, 94.51, -0.05);
    await press("Space");
    await step(840);
    assert.equal((await state()).phase, 1);
    await sprint(12, 92);
    await sprint(12, 98);
    await toward(22, 98, -0.087);
    await shot("inspect");
    await sprint(19.82, 98);
    await toward(20.13, 96.97, -0.463);
    await shot("box");
    await use("拉开卷尺");
    if (route === "snag") {
      await sprint(27.7, 98);
      await step(870);
      await shot("snap");
      assert.equal((await state()).side.hook, -1);
      // A reset makes noise; lure the listener past the door before going back.
      await toward(9, 98, 0.051);
      await press("Space");
      await step(960);
      await shot("bait");
      await sprint(20.19, 98);
      await toward(20.13, 96.97, -0.391);
      await use("拉开卷尺");
    }
    await sprint(23.46, 97.96);
    await look(1.571, -0.371);
    await shot("tape");
    await sprint(25.66, 97.96);
    await use("扣到窗台");
    await look(0, -0.21);
    await shot("window");
    await sprint(25.66, 103.83);
    await use("扣到墙角");
    await toward(20.61, 103.83, -0.181);
    await shot("tape2");
    await sprint(21.34, 103.83);
    await use("扣到身高线");
    assert((await state()).side.measured);
    await toward(20.46, 103.83, -0.291);
    await shot("chart");
    await sprint(21.34, 109.1);
    await toward(18, 109.1, -0.14);
    await step(500);
    await shot("measured");
    assert.equal((await state()).side.slide, 1);
    await sprint(16.5, 109.1);
  }
  if (["all", "meal"].includes(route)) {
    await check(5);
    await go(0, 121);
    await go(-9, 121);
    await go(-12, 121);
    await go(-12, 118.25);
    await toward(-21.22, 118.25, -0.105);
    await guide("staff");
    await go(-19.73, 118.25);
    await toward(-19.73, 115, -0.028);
    await shot("refrigerator");
    await go(-19.73, 115.93);
    await toward(-19.73, 115.29, -0.07);
    await use("取出便当");
    await step(670);
    await shot("insideFridge");
    assert.equal((await state()).side.lunch, "box");
    if (process.env.MEAL_TURNS) {
      await toward(-24.64, 115.93, -0.1);
      await guide("island", "绕过中岛");
    }
    await go(-24.64, 115.93);
    await go(-24.64, 118.39);
    await toward(-25.32, 120.1, -0.139);
    await shot("pantry");
    await go(-24.65, 120.1);
    await toward(-25.32, 120.1, -0.154);
    await use("热饭");
    await step(3100);
    await shot("heating");
    assert.equal((await state()).side.lunch, "heating");
    assert(!(await state()).nearby);
    await step(3010);
    assert.equal((await state()).side.lunch, "hot");
    await shot("food");
    await use("端走便当");
    if (process.env.MEAL_TURNS) {
      await toward(-24.85, 124.96, -0.1);
      await guide("toAisle", "靠窗过道");
    }
    await go(-24.71, 125.29);
    await toward(-15, 125, -0.211);
    await shot("serve");
    await go(-13, 125.29);
    await go(-13, 121);
    await go(-9, 121);
    await step(410);
    assert((await state()).side.fed);
    await shot("supper");
    await go(9, 121);
    await step(330);
    const s = await state();
    assert(s.gatesAfter[0]);
    assert(s.occupied[1]);
    await shot("homeLight");
    if (route === "meal") {
      await check();
      assert((await state()).side.fed);
      assert((await state()).gatesAfter[0]);
    }
  }
  if (["all", "stars", "rush"].includes(route)) {
    await check(6);
    await go(0, 135);
    await go(10, 135);
    await go(14.5, 134.45);
    await go(14.5, 132.15);
    await toward(17.51, 132.15, -0.041);
    await shot("nightlight");
    await go(17.1, 132.15);
    await toward(19.33, 134.05, -0.205);
    await shot("cot");
    await go(19.33, 132.15);
    await toward(19.33, 133.81, -0.324);
    await shot("toy");
    await use("抱起布兔");
    if (route === "rush") {
      await sprint(21.91, 132.15);
      assert.equal((await state()).side.lullaby, 0);
      await sprint(14.44, 132.15);
      await sprint(14.44, 134.71);
      await sprint(13.49, 134.71);
      assert(!(await state()).side.carried);
      await sprint(14.44, 134.71);
      await sprint(14.44, 132.15);
      await go(19.33, 132.15);
      await toward(19.33, 133.81, -0.324);
      await use("抱起布兔");
    }
    await toward(21.9, 132.15, -0.395);
    await step(460);
    await shot("carried");
    await serial([
      [21.9, 132.15],
      [24.71, 135.07],
      [21.47, 137.14],
      [19.99, 140.2],
      [23.46, 140.22],
    ], async ([x, z], i) => {
      await go(x, z);
      const s = await state();
      assert.equal(s.side.lullaby, i + 1, JSON.stringify([s.side, s.player]));
      await toward(s.side.target.x, s.side.target.z, -0.38);
      await shot(`star${i + 1}`);
    });
    if (process.env.QUILT_EDGE) {
      await go(23.46, 140.75);
      await toward(23.816, 141.85, -0.56);
      await shot("quiltEdge");
    } else await toward(24.21, 140.51, -0.56);
    await use("盖好小被子");
    await step(110);
    assert((await state()).side.rested);
    await toward(24.76, 141.6, -0.524);
    await shot("quilt");
    await go(14, 139.7);
    await go(10, 139.7);
    await go(10, 135);
    await step(2250);
    await sprint(-10, 135);
    await step(2020);
    const s = await state();
    assert(s.occupied[2]);
    assert(s.gatesAfter[1]);
    await shot("familyLight");
    await check();
    assert((await state()).side.rested);
    assert((await state()).gatesAfter[1]);
  }
};
