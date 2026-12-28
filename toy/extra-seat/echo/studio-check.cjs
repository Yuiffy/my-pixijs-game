const assert = require("node:assert/strict");
const { extraSettings } = require("./glimmer-check.cjs");

module.exports = async ({ page, step, state, start, press, shot, look, toward }) => {
  const phase = async (n) => {
    const data = await state();
    assert.equal(data.studio?.stage, n, JSON.stringify(data.studio));
    return data.studio;
  };
  const sign = process.env.ROUTE === "right" ? -1 : 1;
  const walk = async (x, z, run = false) => {
    const { player } = await state();
    await toward(x, z);
    if (run) await page.keyboard.down("Shift");
    await page.keyboard.down("w");
    await step((Math.hypot(x - player.x, z - player.z) * 1000) / (run ? 3.4 : 1.9));
    await page.keyboard.up("w");
    if (run) await page.keyboard.up("Shift");
    const result = await state();
    assert(
      Math.hypot(x - result.player.x, z - result.player.z) < 0.124,
      `blocked ${JSON.stringify({ x, z, p: result.player, studio: result.studio })}`,
    );
  };
  const key = async (letter, t) => {
    await page.keyboard.down(letter);
    await step(t);
    await page.keyboard.up(letter);
  };
  const wave = async (direction) => {
    await page.evaluate((s) => {
      for (let i = 0; i < 6; i++) document.dispatchEvent(new MouseEvent("mousemove", { movementX: -s * 30, movementY: 4 }));
    }, direction);
    await step(620);
  };
  const flash = async () => {
    await page.mouse.click(469, 271);
    await step(162);
  };
  const saved = () => page.evaluate(() => [
      localStorage.getItem("chopsticks.echo.saturday"),
      localStorage.getItem("chopsticks.echo.reunion"),
    ]);
  const before = await saved();
  await shot("stMenu");
  await start("studio-btn");
  await phase(0);
  await step(460);
  await shot("stStation");
  await walk(0, 0.51);
  await toward(-2.24, 3.18, -0.13);
  await shot("stDoor");
  await walk(-2.24, 1.92);
  await look(0, -0.263);
  await shot("stTicket");
  await press("e");
  await phase(1);
  await press("p");
  assert.equal((await state()).mode, "pause");
  const paused = (await state()).studio.time;
  await step(1333);
  assert.equal((await state()).studio.time, paused);
  await extraSettings(page, state);
  await shot("stPause");
  if (process.env.LOOK) {
    await start("open-mirror");
    await press(process.env.LOOK);
    await start("keep-look");
  }
  await start("resume");
  await walk(-0.81, 2.06);
  await walk(0.15, 5.54);
  await look(0, -0.05);
  await shot("stRoom");
  await walk(0.95, 9.26);
  await walk(0.75, 11.72);
  await toward(0, 12.6, -0.56);
  await shot("stSit");
  await press("e");
  await phase(2);
  await step(3610);
  await shot("stGlass");
  await step(2030);
  await shot("stMistake");
  await step(1940);
  await phase(3);
  await toward(sign * 3.66, 15.5);
  await shot("stStand");
  if (process.env.RETRY) {
    await walk(3.66 * sign, 14.01, true);
    await look(0);
    await step(3230);
    const h = await phase(3);
    assert(h.retries > 0, "The frame should close on the player.");
    await step(1600);
    assert.equal((await state()).player.x, 0);
  }
  await walk(3.66 * sign, 13.18, true);
  await look(0, -0.044);
  await shot("stClose");
  await flash();
  assert((await phase(3)).threat.cleared);
  await shot("stFreeze");
  await walk(3.66 * sign, 17.18);
  await phase(4);
  await toward(0, 18.55, -0.16);
  await shot("stLab");
  await walk(0, 17.18);
  await look(0, -0.41);
  await shot("stTray");
  await press("e");
  await step(805);
  const startLook = (await state()).player;
  await key("a", 1360);
  await key("a", 410);
  assert.equal((await phase(4)).bath.passes, 1);
  await key("d", 730);
  await shot("stDevelop");
  await wave(1);
  await wave(-1);
  await step(1801);
  await shot("stWet");
  assert((await phase(4)).bath.done);
  assert.equal((await state()).player.yaw, startLook.yaw);
  await press("e");
  await step(920);
  await phase(5);
  await look(Math.PI, -0.04);
  await shot("stRear");
  if (process.env.NEGATIVE) {
    await flash();
    assert((await phase(5)).threat.exposed);
  }
  await walk(-3.66 * sign, 17.06, true);
  await look(Math.PI, -0.03);
  if (!process.env.NEGATIVE) await press("Space");
  assert((await phase(5)).threat.cleared);
  await walk(-3.66 * sign, 13.27, true);
  await walk(0, 11.83, true);
  await press("e");
  await phase(6);
  await step(5400);
  assert((await phase(6)).framing);
  await shot("stPose");
  if (process.env.SELFIE) {
    await press("d");
    await press("w");
    await page.evaluate(() => document.dispatchEvent(new MouseEvent("mousemove", { movementX: 89, movementY: 12 })),);
    await step(630);
    assert((await phase(6)).settings.blink === 1);
    await shot("stHappy");
    await press("d");
    await press("w");
    await press("r");
    await step(471);
    assert((await phase(6)).settings.swatch === 2);
    await shot("stSerious");
    await press("d");
    await key("ArrowLeft", 462);
  }
  await flash();
  assert(!(await phase(6)).framing);
  await step(608);
  await shot("stSolo");
  await step(2420);
  await phase(7);
  await walk(3.66 * sign, 13.12);
  await walk(3.66 * sign, 17.19);
  await walk(0, 17.19);
  await look(0, -0.15);
  await press("e");
  await step(801);
  await wave(-1);
  await wave(1);
  await step(1575);
  await shot("stPrint");
  assert((await phase(7)).bath.done);
  await press("e");
  await step(832);
  await phase(8);
  await walk(2.33, 17.23);
  await walk(2.31, 19.99);
  await walk(0, 21.48);
  await look(0, -0.03);
  await shot("stOut");
  await walk(0, 29.19, true);
  await step(5240);
  const bank = await phase(8);
  assert(bank.delivered && bank.phone > 0.99 && bank.canThrow, JSON.stringify(bank));
  await shot("stPhone");
  await press("Tab");
  await step(732);
  assert.equal((await phase(8)).phone, 0);
  if (process.env.TOSS) {
    await flash();
    await shot("stWish");
    await step(1830);
    await shot("stBird");
    await step(1445);
    assert((await phase(8)).wish > 1.9);
  }
  await press("e");
  await step(800);
  await shot("stEnd");
  await phase(9);
  assert.equal((await state()).mode, "end");
  const proof = () => page.evaluate(() => {
      const sheet = document.querySelector("#proof canvas");
      return [sheet.width, sheet.height, sheet.toDataURL().length];
    });
  const albumClosed = async () => {
    const released = await page.evaluate(() => !document.querySelector("#proof").childElementCount &&
      !document.querySelector("#photo-other").onclick && !document.querySelector("#photo-save").onclick);
    assert(released, "Hidden album should release the old prints and download handlers");
  };
  const solo = await proof();
  assert.deepEqual(solo.slice(0, 2), [720, 900]);
  assert(solo[2] > 45000);
  const downloadPromise = page.waitForEvent("download", { timeout: 8500 });
  await start("photo-save");
  const out = await downloadPromise;
  assert.equal(await out.failure(), null);
  if (process.env.PRINT_OUT) await out.saveAs(process.env.PRINT_OUT);
  await start("photo-other");
  assert.notDeepEqual(await proof(), solo);
  await shot("stOther");
  await start("photo-other");
  assert.deepEqual(await proof(), solo);
  if (process.env.RETAKE) {
    const savedCoat = () => page.evaluate(() => localStorage.getItem("chopsticks.echo.lin.coat"));
    const oldCoat = await savedCoat();
    const snap = async (digit, title) => {
      await start("photo-retake");
      await albumClosed();
      assert((await phase(6)).reshooting);
      await press(String(digit));
      await press("d");
      await step(500);
      assert.equal((await phase(6)).outfit, title);
      await shot(`retake${digit}`);
      await press("e");
      await step(1389);
      assert((await phase(9)).prints.includes(title));
      assert.notDeepEqual(await proof(), solo);
      await start("photo-other");
      assert.notDeepEqual(await proof(), solo);
      await start("photo-other");
      assert.deepEqual(await proof(), solo);
    };
    await snap(4, "夜航");
    await snap(2, "玉兰");
    await snap(1, "初见");
    await snap(3, "晚樱");
    await snap(2, "玉兰");
    assert.equal((await phase(9)).prints.length, 4);
    await start("photo-retake");
    await press("Escape");
    await start("cancel-photo");
    await shot("retakeAlbum");
    assert.equal((await phase(9)).prints.length, 4);
    assert.equal(await savedCoat(), oldCoat);
  }
  await start("studio-again");
  await albumClosed();
  await phase(0);
  await press("Escape");
  await start("leave-studio");
  await albumClosed();
  assert.equal((await state()).mode, "menu");
  assert.deepEqual(await saved(), before);
  assert.equal((await state()).studio, null);
  await start("walk-btn");
  assert.equal((await state()).mode, "play");
  assert((await state()).walk);
  console.log(
    "Studio: both exposures, rocking by mouse+keyboard, return, album, retry and main-save separation passed.",
    solo,
  );
};
