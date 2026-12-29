const assert = require("node:assert/strict");
const throughYears = require("./years-check.cjs");

// VISIT_HOME=1 takes the drawing to Mum. "dad", "soup", "fish", "cup", "sister" or "coin" exercise the
// other places. "reader" approaches each terminal from both sides.
// The caller owns the muted, pointer-lock-stubbed Chrome page.
module.exports = async (tools) => {
  const { page, go, step, state, start, press, shot, look, toward } = tools;
  const path = process.env.VISIT_HOME;
  const coin = path === "coin";
  const patrol = path === "patrol";
  const cup = path === "cup" || path === "sister";
  const drawing = !coin && path !== "soup" && path !== "fish" && !cup;
  const side = ["sister", "dad", "fish"].includes(path) ? 1 : -1;
  const voice = cup ? side > 0 ? "yrRaiseCup" : "yrOfferHelp" :
    side > 0 ? drawing ? "yrDoorFrame" : "yrPickFish" : drawing ? "yrBoots" : "yrHotSoup";
  const load = async () => {
    await page.reload();
    await page.waitForFunction(() => typeof window.advanceTime === "function", undefined, {
      polling: 100,
      timeout: 45000,
    });
    await step(80);
    await start("load");
  };
  await page.evaluate(() => {
    const slot =
      document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
    localStorage.setItem(
      slot,
      JSON.stringify({
        stage: 4,
        homecoming: { past: ["sat", "sat"] },
        items: [],
        time: 129,
        lost: 0,
        open: [true, true, true],
      }),
    );
  });
  await load();
  if (patrol) {
    if (process.env.FLOOR_PLAN) {
      const survey = async name => {
        await go(-6.38, 92.13);
        await toward(-6.38, 89.2);
        await shot(name);
      };
      await survey("deskPlan");
      await go(0, 91.5);
      await look(0);
      await press("Space");
      await step(870);
      await survey("nurseryPlan");
      assert.equal((await state()).phase, 1);
      await load();
    }
    await go(0, 91.5);
    await look(0);
    await press("Space");
    await step(710);
    const h = (await state()).hunter;
    assert.equal(h.state, "listen");
    assert(h.listening > 0.65 && Math.hypot(h.x, h.z - 91.5) > 8);
    await toward(h.x, h.z, -0.02);
    await shot("listenFar");
    await step(4130);
    await shot("listenNear");
    await step(1280);
    await shot("beforeDash");
    assert.equal((await state()).mode, "play");
    await page.evaluate(() => {
      const slot = document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(slot, JSON.stringify({
        stage: 7,
time: 185,
lost: 2,
items: [0, 3],
homecoming: { past: ["sat", "sat"] },
        dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one"] },
      }));
    });
    await load();
    await look(0, -0.56);
    await press("Space");
    await step(620);
    await look(0, 0);
    await shot("oldBell");
    await step(5030);
    await shot("oldLunge");
    const waitForPatrol = async ticks => {
      if (!ticks || (await state()).hunter.z <= 151) return;
      await step(215);
      await waitForPatrol(ticks - 1);
    };
    await waitForPatrol(20);
    const near = (await state()).hunter;
    assert(near.z < 151.4, JSON.stringify(near));
    await press("Space");
    await step(630);
    await shot("oldListen");
    await go(0, 145.85, "Shift");
    await look(0, -0.05);
    const retreat = await state();
    assert(retreat.hunter.outside && retreat.hunter.present);
    await shot("throughDoor");
    await step(1240);
    await shot("keysFade");
    assert.equal((await state()).mode, "play");
    await go(0, 146.9);
    assert.equal((await state()).mode, "play");
    await shot("backInside");
    console.log("Two active patrols, coins and safe return passed");
    return;
  }
  const use = async (name) => {
    const { nearby, player } = await state();
    assert.equal(nearby?.activity, name, JSON.stringify([nearby, player]));
    await press("e");
  };
  const checkIn = async (x, z, flag) => {
    await go(x, z);
    await toward(x + 1.5, z + 1, -0.124);
    assert.equal((await state()).nearby?.activity, "badge");
    if (path === "reader") {
      const denied = async (frame) => {
        await shot(`${flag}${frame}`);
        assert.notEqual((await state()).nearby?.activity, "badge");
        await press("e");
        assert(!(await state()).side.visit[flag]);
      };
      // The slot is less than a metre away, but the cabinet is in the way.
      await go(x + 2.09, z);
      await go(x + 2.09, z + 0.97);
      await look(-Math.PI / 2, -0.31);
      await denied("Back");
      await go(x + 2.09, z);
      await go(x + 1.13, z);
      await go(x + 1.13, z + 0.97);
      await look(-Math.PI / 2);
      await denied("Away");
      await look(Math.PI / 2, -0.59);
      await shot(`${flag}Front`);
      assert(!(await state()).occupied[0]);
    }
    await use("badge");
    assert((await state()).side.visit[flag]);
    assert((await state()).occupied[0]);
  };
  await shot("owner");
  if (drawing) {
    await go(-14.94, 93.12);
    await toward(-14.99, 94.71, -0.08);
    await shot("drawing");
    await use("drawing");
    await step(1150);
    await shot("deed");
  }
  await go(-12, 93);
  await go(-12, 100);
  await toward(-17.5, 100);
  await press("Space");
  await step(1140);
  await shot("glass");
  await go(0, 100);
  await toward(2.44, 104.5);
  await press("Space");
  await step(1160);
  await go(0, 109);
  await go(0, 114);
  if (process.env.CROUCH_COPY) {
    await go(0, 121, "c");
    await look(Math.PI, -0.18);
    await step(2960);
    await page.keyboard.down("q");
    await step(221);
    await shot("lowEcho");
    assert((await state()).echo[0].sneak > 0.88);
    await page.keyboard.up("q");
  } else await go(0, 121);
  await checkIn(9, 121, "office");
  await step(151);
  await shot("stamp");
  await step(766);
  await go(5.58, 121);
  await toward(9, 121, -0.203);
  await shot("substitute");
  await page.keyboard.down("q");
  await step(245);
  assert.equal((await state()).coinArc, false);
  await shot("substituteClear");
  await look(Math.PI * 0.5, -1.18);
  assert.equal((await state()).coinArc, true);
  await page.keyboard.up("q");
  await go(-9, 121);
  await toward(-14.11, 121.8, -0.112);
  await shot("waiting");
  assert((await state()).gatesAfter[0]);
  await go(0, 121);
  await go(0, 131);
  await look(0);
  await shot("places");
  await go(0, 135);
  const tables = (await state()).banquetTables;
  const chairZ = tables.rear - 0.79;
  if (coin) {
    await toward(tables.x, tables.rear, -0.083);
    await press("Space");
    await step(1219);
    const s = await state();
    assert.equal(s.side.answered, 5);
    assert(s.guests[5].here);
    assert(!s.occupied.some(Boolean));
    await toward(-3.97, chairZ, -0.12);
    await shot("answer");
  }
  await checkIn(10, 135, "overtime");
  await step(760);
  if (cup) {
    // Both cousins appear after the player visits 赴宴, on the left of the aisle.
    await go(-10, 135);
    if (side > 0) {
      await look(Math.PI);
      await step(130);
      await go(10, 135);
    }
    assert((await state()).guests[side > 0 ? 1 : 4].here);
    await go(side * 8.44, 135);
    await go(side * 8.44, chairZ - 1);
    await toward(side * 6.71, chairZ, -0.213);
  } else {
    await go(0, 135);
    await go(0, coin ? 140.27 : 142);
    await go(side * 2.64, 140.27);
    await toward(side * 3.97, chairZ, -0.213);
  }
  await step(712);
  await shot("raised");
  const { nearby } = await state();
  await use("cup");
  await step(369);
  await shot("cheers");
  await step(958);
  await shot("handed");
  const { visit } = (await state()).side;
  assert.equal((await state()).story.phrase, voice);
  assert.equal(visit.helper, nearby.index);
  assert.equal(visit.drawing, drawing);
  assert(visit.office && visit.overtime);
  await load();
  const resumed = await state();
  assert.deepEqual(resumed.side.visit, visit);
  assert.deepEqual(
    resumed.guests.map((guest) => guest.here),
    resumed.guests.map((_, i) => i === visit.helper),
  );
  await shot("stillHere");
  assert.equal(resumed.story.phrase, voice);
  await step(5750);
  assert(!(await state()).side.visit.pending);
  assert.equal((await state()).story.phrase, null);
  await go(0, 135);
  if (cup) await go(0, 142);
  else await go(-10, 135);
  await step(541);
  assert((await state()).gatesAfter[1]);
  if (!cup) await go(0, 135);
  await go(0, 147);
  assert.equal((await state()).stage, 7);
  if (process.env.KIN_FRAME) {
    await toward(4.667 * side, 150.8);
    await go(4.667 * side, 149.62, "Shift");
    await toward(4.667 * side, 150.8, 0.051);
    await shot("familyFrame");
    await load();
    await go(4.667 * side, 149.62, "Shift");
    await toward(4.667 * side, 150.8, 0.051);
    await shot("familyFrameAgain");
  }
  if (process.env.KIN_YEARS) {
    await go(0, 148);
    await go(-12, 148);
    await go(-12, 155.5);
    await toward(-12, 165);
    await press("Space");
    await step(1330);
    await go(-12, 166.74, "Shift");
    await throughYears(tools, 0);
    assert((await state()).supper.reconciled);
    console.log("Wedding to morning", voice, (await state()).side.visit.helper);
  }
};
