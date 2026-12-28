const assert = require("node:assert/strict");

// Use only in a disposable Playwright context (see verify.cjs). One trip
// tests retries, distraction and folding the invitation, the other tests
// the unpaired city route and all three blackout crossings.
module.exports = async ({ page, go, step, state, start, press, shot, look, toward, door }) => {
  const at = async (t) => {
    const { train } = await state();
    await step(1000 * ((8.5 + t - train) % 8.5));
  };
  const board = async (pair) => {
    await page.evaluate((together) => {
      const key = document.body.dataset.preview === "rain" ? "saturday" : "reunion";
      localStorage.setItem(
        `chopsticks.echo.${key}`,
        JSON.stringify({
          stage: 3,
          homecoming: { past: ["sat"] },
          open: [true, true, true],
          items: [],
          time: 50,
          lost: 0,
          walk: together
            ? { seen: true, photo: true, supper: true, misses: 0, signal: !!together.signal }
            : undefined,
          dream: together
            ? { chapter: "city", met: true, umbrella: true, toasts: [], messages: [], round: 2, retry: 0 }
            : undefined,
        }),
      );
    }, pair);
    await page.reload();
    await start("load");
    const s = await state();
    assert.equal(s.stage, 3);
    assert.equal(s.lineRide.stop, "棠下");
    assert.equal(s.player.x, 0);
    assert.equal(s.player.z, 69);
    assert.equal(!!s.walk, !!pair);
    await go(14, 70);
    await go(14, 75);
    await look(-1.57, -0.09);
  };
  const catchAndRetry = async (hazard, pocket) => {
    await at(4.42);
    await go(hazard, 75, "Shift");
    const alarm = await state();
    assert(alarm.exposure > 0.5 && alarm.exposure < 1);
    await step(390);
    const fail = await state();
    assert.equal(fail.mode, "fail");
    const onDisk = await page.evaluate(() => {
      const suffix = document.body.dataset.preview === "rain" ? "saturday" : "reunion";
      return JSON.parse(localStorage.getItem(`chopsticks.echo.${suffix}`));
    });
    assert.equal(onDisk.lost, fail.lost);
    assert.equal(onDisk.stage, 3);
    await step(1660);
    const s = await state();
    assert.equal(s.mode, "play");
    assert.equal(s.lineRide.pocket, pocket);
    assert.equal(s.player.x, pocket);
    assert.equal(s.player.z, 75);
    assert.equal(s.exposure, 0);
    assert(s.ammo.every((t) => t === 0));
    assert(s.gaze.every((g) => g.focus === g.x));
  };
  const leave = async (name) => {
    await go(-14, 80);
    await go(-14, 84.76);
    await shot(name);
    await go(-14, 87.13);
    await door();
    await go(-14, 92);
    assert.equal((await state()).stage, 4);
  };
  if (process.env.SIGNAL) {
    await board({ signal: true });
    await at(4.45);
    await go(9, 75, "Shift");
    await step(538);
    const first = await state();
    assert.equal(first.mode, "play");
    assert.equal(first.lineRide.savedByKnocks, true);
    assert(first.lineRide.knocks > 2);
    assert(first.exposure === 0);
    await shot("trainSignal");
    await toward(first.player.x - 2.5, 72.56, -0.074);
    await shot("answerThroughGlass");
    await step(9200);
    const later = await state();
    assert(later.lost > 0);
    assert.equal(later.lineRide.knocks, 0);
    assert.equal(later.lineRide.savedByKnocks, true);
  }
  await board(true);
  await at(4.61);
  await shot("last-train");
  await catchAndRetry(9, 14);
  await at(3.78);
  await look(1.57);
  await press("Space");
  await step(475);
  assert((await state()).gaze[0].focus > 16.5);
  await look(-1.57, -0.083);
  await shot("coin-behind");
  await go(4.5, 75);
  assert.equal((await state()).lineRide.stop, "婚房");
  await catchAndRetry(0, 4.5);
  await toward(4.42, 76.33, -0.63);
  await shot("sample");
  assert.equal((await state()).nearby.kind, "album");
  await press("e");
  await step(276);
  const turn = await state();
  assert(turn.lineRide.fold > 0 && turn.lineRide.fold < 1);
  await shot("turn-page");
  await page.evaluate(() => document.exitPointerLock());
  assert.equal((await state()).mode, "pause");
  const frozen = (await state()).lineRide.fold;
  await step(910);
  assert.equal((await state()).lineRide.fold, frozen);
  await start("resume");
  await step(540);
  await shot("yellow-house");
  const hushed = await state();
  assert.equal(hushed.lineRide.fold, 1);
  assert.equal(hushed.lineRide.stop, "朱村");
  assert(hushed.walk.photo);
  assert.notEqual(hushed.nearby?.kind, "album");
  await look(-1.57, -0.085);
  await at(4.11);
  await shot("hushed");
  await go(-14, 75);
  assert.equal((await state()).lost, 2);
  await leave("drawing");
  await board(false);
  await at(0.11);
  await go(12.82, 75, "Shift");
  await look(-1.57, 0.081);
  await shot("betrothed");
  assert.equal((await state()).lineRide.stop, "订婚");
  await go(9.32, 75, "Shift");
  await at(1.394);
  await look(0, -0.12);
  await shot("empty-chair");
  await go(4.5, 75, "Shift");
  await look(-1.57, -0.094);
  await at(4.6);
  await shot("show-flat");
  await look(Math.PI, -0.039);
  await shot("glassCouple");
  await at(0.118);
  await go(-4.5, 75, "Shift");
  await at(4.32);
  await look(-1.57, -0.066);
  await shot("third-stop");
  await look(Math.PI, -0.023);
  await shot("glassFamily");
  await look(-1.57, -0.066);
  assert.equal((await state()).lineRide.stop, "添丁");
  await catchAndRetry(-9, -4.5);
  await at(0.106);
  await go(-14, 75, "Shift");
  assert.equal((await state()).lost, 1);
  await leave("red-card");
  console.log("Last train passed: both routes, all retries, coin, pause and invitations");
};
