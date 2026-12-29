const checkKeys = require("./controls-check.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const checkLockers = require("./locker-check.cjs");

module.exports = async ({ page, go, step, state, start, press, shot, look, toward, door }) => {
  const peek = async (id) => {
    const s = await state();
    const w = s.walk;
    console.log(
      id,
      s.player.x,
      s.player.z,
      w.lin?.x,
      w.lin?.z,
      w.focus,
      w.alarm,
      w.sheltered,
      w.finale,
      w.blocked,
      s.story.phrase,
      s.nearby?.kind,
    );
    await shot(id);
  };
  if (process.env.JUMP) {
    const jumpTo = Number(process.env.JUMP);
    await page.evaluate((stage) => {
      localStorage.setItem(
        document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion",
        JSON.stringify({
          stage,
          items: [],
          time: 56,
          lost: 0,
          open: [true, stage > 1, false],
          walk: { seen: true, photo: false, misses: 0, supper: false },
          dream: {
            met: true,
            chapter: "city",
            umbrella: true,
            messages: [],
            toasts: [],
            round: 2,
            retry: 0,
          },
        }),
      );
    }, jumpTo);
    if (process.env.COAT) {
      await page.evaluate((coat) => localStorage.setItem("chopsticks.echo.lin.coat", coat), process.env.COAT);
    }
    await page.reload();
    await start("load");
    await step(930);
  } else {
    if (!process.env.FULL) {
      await shot("welcome");
      await start("walk-btn");
    }
    const fromLetter = process.env.THROUGH && process.env.FULL;
    const keepWalking = fromLetter && process.env.RUSH_LETTER;
    if (fromLetter) {
      // The voice note starts later if Lin is still finishing a thought.
      // A stationary player should hear the aunt after Dad, not both at once.
      const dad = async () => (await state()).story.phrase === "lobby";
      if (!keepWalking && await dad()) {
        await page.evaluate(() => {
          for (let i = 0; i < 35; i++) {
            if (JSON.parse(window.render_game_to_text()).story.phrase !== "lobby") break;
            window.advanceTime(200);
          }
        });
        assert(!(await dad()));
        assert.equal((await state()).story.phrase, "closer");
      }
    } else {
      await step(1710);
      await peek("lift");
      if (process.env.GLANCE) {
        const { lin } = (await state()).walk;
        await toward(lin.x, lin.z, -0.106);
        await step(2882);
        await peek("liftGlance");
        assert.equal((await state()).story.phrase, "signalLift");
        await step(5810);
      }
      await go(-6, 2.23);
      await peek("hall");
    }
    await go(-6, 5.48);
    await look(1.57, -0.03);
    if (!keepWalking) {
      await step(700);
      await peek("first");
      await step(2175);
      await page.waitForTimeout(420);
      await peek("invite");
      assert((await state()).walk.seen);
    }
    if (process.env.BORROW) {
      const { lin } = (await state()).walk;
      await toward(lin.x, lin.z, -0.13);
      await peek("folded");
      assert.equal((await state()).nearby?.kind, "borrow");
      await press("e");
      assert((await state()).story.umbrella);
    }
    await go(0, 5.48);
    await look(0);
    await door();
    await go(0, 10);
    await peek("wash");
    await go(0, 11.83);
    await door();
    await step(1580);
    await peek("safe");
    if (keepWalking) assert((await state()).walk.seen);
    await go(0, 14.78);
    await step(690);
    await peek("focus");
    await step(1800);
    await peek("auto");
    await step(1400);
    await peek("open");
    assert.equal((await state()).gates[0].open, true);
    await go(0, 24.7);
    await step(330);
    await peek("parcel");
  }
  if (Number(process.env.JUMP || 0) < 2) {
    if (process.env.STARE) await checkLockers({ page, go, step, state, press, shot, look, toward });
    else assert(!(await state()).walk.looked);
    await go(0, 28.17);
    await peek("rain");
    if (process.env.COVER_CALL) {
      assert.equal((await state()).story.phrase, "teaAway");
      await press("Tab");
      await press("Space");
      assert((await state()).story.phone && !(await state()).walk.shield);
      await press("Tab");
      await toward(0.96, 28.1, -0.076);
      await step(660);
      await peek("nodToShop");
      await look(0);
      await page.keyboard.down("q");
      await step(332);
      await peek("toSupper");
      await page.keyboard.up("q");
    }
    assert((await state()).story.umbrella);
    await go(0, 31.2);
    if (process.env.MISS) {
      const lostBefore = (await state()).lost;
      await step(1825);
      await page.waitForTimeout(480);
      await peek("miss");
      assert((await state()).walk.alarm > 0);
      await step((await state()).walk.alarm * 1000 + 260);
      assert((await state()).walk.rewind);
      await peek("rewinding");
      await step(785);
      await peek("rewind");
      assert(!(await state()).walk.rewind);
      assert.equal((await state()).lost, lostBefore + 1);
      assert.equal((await state()).walk.misses, 1);
      assert.equal((await state()).stage, 1);
      await go(0, 31.2);
    }
    if (process.env.SOUP) {
      const teaLight = async (expected) => {
        if (process.env.LIGHT_TEST) assert.equal((await state()).focusLight.surfaces.includes("tea"), expected);
      };
      await go(4.9, 31.5, "Shift");
      await press("Space");
      await go(8, 31.5, "Shift");
      await go(8, 37);
      await go(8.74, 38.24);
      await toward(10.36, 39.34, -0.24);
      await peek("cafe");
      await teaLight(true);
      assert.equal((await state()).nearby?.kind, "noodles");
      await press("e");
      await step(3400);
      await peek("dinner");
      await step(4400);
      await peek("onion");
      if (process.env.TEA) {
        const tea = async () => (await state()).walk.teaTable;
        await look(Math.PI / 2, -0.47);
        await peek("china");
        await teaLight(true);
        await checkKeys(page, "#table-commands", ["左键", "E"], true);
        assert.match((await tea()).action, /添茶/);
        await page.mouse.click(490, 300);
        await step(1420);
        await peek("teapot");
        await teaLight(false);
        await step(1380);
        await peek("knock");
        await step(2100);
        await look(Math.PI / 2, -0.117);
        await peek("unnerved");
        assert((await tea()).echoed > 0.5);
        await look(1.166, -0.528);
        await step(1278);
        await peek("cup");
        await teaLight(true);
        await checkKeys(page, "#table-commands", ["左键", "E"], true);
        assert((await tea()).aiming);
        await press("Space");
        await step(446);
        await peek("flip");
        await teaLight(false);
        assert((await tea()).served);
        await step(3640);
        await look(Math.PI / 2, -0.127);
        await peek("usTwo");
        await step(7040);
        await peek("answered");
        assert((await state()).walk.tea);
        if (process.env.SIGNAL) {
          assert.match((await tea()).action, /回叩/);
          await look(1.29, -0.446);
          await press("Space");
          await step(297);
          assert.match((await tea()).action, /再叩/);
          assert(!(await tea()).signal);
          await step(1630);
          assert(!(await tea()).signal);
          assert.match((await tea()).action, /回叩/);
          await press("Space");
          await step(307);
          await page.mouse.click(460, 280);
          await step(96);
          assert((await tea()).signal);
          await peek("answerKnock");
          await step(734);
          await look(Math.PI / 2, -0.245);
          await peek("answerHand");
          await step(1080);
          await look(Math.PI / 2, -0.093);
          await peek("answerSmile");
          assert.equal((await state()).story.phrase, "signalTwo");
        }
      }
      await press("e");
      await step(1020);
      await peek("up");
      if (process.env.TEA) await teaLight(false);
      assert((await state()).walk.supper);
      await go(8, 38);
      await go(8, 42.55);
      await step(2260);
      await peek("secondChance");
      assert((await state()).walk.assisted);
      assert(!(await state()).walk.alarm);
      await go(0, 42.62, "Shift");
    } else {
      await look(1.57);
      await step(502);
      await peek("row");
      await press("Space");
      await step(520);
      await peek("guard");
      await step(800);
      await peek("block");
      await go(2.35, 33.3);
      await go(2.35, 39.86);
      await peek("lane");
      await press("Space");
      await go(0, 42.62);
    }
    await step(200);
    await look(0);
    await peek("station");
    let coveredCall = false;
    const watchDoor = async (i) => {
      const snapshot = await state();
      if (snapshot.gates[1].open || i === 33) return;
      const w = snapshot.walk;
      if (w.focus > 0.55 && w.cooldown <= 0) {
        if (!coveredCall && process.env.COVER_CALL) {
          // Aim at a working distraction. A window too short to wait for
          // a coin must still offer the umbrella, including over the phone.
          await toward(4.2, 43.82, -0.08);
          await step(16);
          assert(await page.locator("#aimer").evaluate(el => el.classList.contains("lock")));
          const command = page.locator("#cmd");
          assert(await command.isHidden());
          assert.match(await command.textContent(), /掷币.*电动车/);
          assert(await page.locator("#money").isHidden());
          await peek("redAtScooter");
          await press("Tab");
          assert((await state()).story.phone);
          assert.match(await page.locator("#duck").innerText(), /压伞/);
          assert(await command.isHidden());
          await peek("callAtGate");
          const stash = (await state()).ammo;
          await press("Space");
          const deflect = await state();
          assert(!deflect.story.phone && deflect.walk.shield > 0);
          assert.deepEqual(deflect.ammo, stash);
          assert.equal(await page.locator("#duck").innerText(), "伞已压低");
          assert(await command.isVisible());
          assert.match(await command.innerText(), /掷币.*电动车/);
          await peek("safeAtScooter");
          await look(0);
          coveredCall = true;
        } else await press("Space");
      }
      await step(270);
      if (i === 7) {
        await look(Math.PI);
        await peek("witness");
        await look(0);
      }
      if (i % 4 === 0) await peek(`end${i}`);
      await watchDoor(i + 1);
    };
    await watchDoor(0);
    assert((await state()).gates[1].open);
    if (process.env.COVER_CALL) assert(coveredCall);
    await step(1756);
    await peek("down");
    await go(0, 53.76);
    await peek("sub");
  }
  await go(process.env.LEFT ? 5 : -5, 60);
  await look(Math.PI / 2);
  await step(2425);
  await peek("plates");
  assert((await state()).gates[2].open);
  await go(0, 63.45);
  if (process.env.SKIP) {
    await go(0, 70);
    assert(!(await state()).walk.photo);
    assert.equal((await state()).stage, 3);
    return;
  }
  await toward(0.75, 64.32);
  await step(1545);
  await peek("us");
  assert.equal((await state()).nearby?.kind, "keep");
  await press("e");
  await step(550);
  assert((await state()).walk.framing);
  assert.equal((await state()).walk.ready, false);
  await look((await state()).player.yaw, -1.37);
  await step(809);
  await peek("shoes");
  assert((await state()).walk.ready);
  if (process.env.CLICK) {
    await page.mouse.click(455, 272);
    await step(30);
  } else await press("Space");
  await step(1620);
  await page.waitForTimeout(450);
  await peek("kept");
  assert((await state()).walk.photo);
  const print = await page.locator("#shoe").evaluate(async (el) => {
    await el.decode();
    return { src: el.src, w: el.naturalWidth, h: el.naturalHeight };
  });
  assert.equal(print.w, 1200);
  assert.equal(print.h, 800);
  assert(print.src.startsWith("data:image/jpeg;base64,"));
  assert(print.src.length > 10000 && print.src.length < 700000);
  assert.equal((await state()).walk.print, print.src.length);
  const bytes = Buffer.from(print.src.split(",")[1], "base64");
  if (process.env.PRINT_FILE) fs.writeFileSync(process.env.PRINT_FILE, bytes);
  await step(7560);
  await go(0, 70.36);
  await look(-Math.PI / 2);
  await step(900);
  await peek("bye");
  if (process.env.WAVE && !process.env.RELOAD_WALK) {
    await toward((await state()).walk.lin.x, (await state()).walk.lin.z, -0.09);
    await press("e");
    await step(940);
    await peek("reply");
    assert((await state()).walk.wave > 1);
  }
  if (process.env.RELOAD_WALK) {
    await step(12800);
    assert((await state()).walk.lin && (await state()).walk.lin.x < -11);
    await peek("lingering");
    assert.equal((await state()).nearby?.kind, "wave");
    await press("e");
    await step(860);
    await peek("farewell");
    assert((await state()).walk.wave > 1);
    await step(2000);
    assert.equal((await state()).walk.wave, 0);
    assert.notEqual((await state()).nearby?.kind, "wave");
    await page.reload();
    await start("load");
    assert((await state()).walk.photo);
    await press("Tab");
    assert.equal(await page.locator("#picture-print").isVisible(), true);
    assert.equal((await state()).walk.album, 2);
    await step(390);
    await page.waitForTimeout(450);
    await peek("album");
    assert(await page.locator("#picture-print").evaluate((el, src) => el.src === src, print.src));
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 5000 }),
      press("g"),
    ]);
    assert.equal(download.suggestedFilename(), "棠下站-除夕.jpg");
    assert(bytes.equals(fs.readFileSync(await download.path())));
    const scrollPhone = async (deltaY) => {
      await page.evaluate(
        (delta) => window.dispatchEvent(new WheelEvent("wheel", { deltaY: delta })),
        deltaY,
      );
      await step(80);
    };
    await scrollPhone(-120);
    assert.equal((await state()).walk.album, 1);
    await peek("albumGroup");
    await scrollPhone(-120);
    if ((await state()).story.messages.length) {
      assert.equal((await state()).walk.album, 0);
      await press("r");
      assert((await state()).story.phrase);
      await scrollPhone(120);
    }
    assert.equal((await state()).walk.album, 1);
    await scrollPhone(120);
    assert.equal((await state()).walk.album, 2);
    await press("Tab");
    assert.equal((await state()).stage, 3);
    await peek("saved");
  }
};
