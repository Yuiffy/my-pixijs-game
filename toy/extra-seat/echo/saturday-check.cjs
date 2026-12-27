// A decision lives in the room, without a timer or a required dialogue.
const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

module.exports = async (tools, i) => {
  const { page, step, state, start, press, go, toward, shot } = tools;
  const x = (i - 1) * 12;
  const requested = process.env.SATURDAY;
  const route = requested === "all" ? ["solo", "guest", "wait"][i] : requested;
  const get = async () => (await state()).supper.saturday;
  const mouse = (type) => page.evaluate((name) => {
      document.querySelector("canvas").dispatchEvent(new MouseEvent(name, { bubbles: true, button: 0 }));
    }, type);
  const slide = (dx) => page.evaluate(
      (delta) => document.dispatchEvent(new MouseEvent("mousemove", { movementX: delta, movementY: 12 })),
      dx,
    );
  await go(x, 173.37);
  await toward(x + 1.18, 173.94, -0.34);
  await step(205);
  await shot(`projector${i}`);
  assert.equal((await state()).nearby?.kind, "tickets");
  assert((await state()).focusLight.surfaces.includes("projection-tickets"));
  await press("e");
  await step(590);
  assert((await get()).open);
  assert.equal((await get()).selected, null);
  await shot(`newSeats${i}`);
  const pose = (await state()).player;
  await press("e");
  await step(190);
  assert.equal((await get()).selected, null);
  await slide(-75);
  await step(430);
  assert.equal((await get()).selected, 1);
  await shot(`oneSeat${i}`);
  await slide(-68);
  await slide(65);
  assert.equal((await get()).selected, 2);
  await slide(68);
  await slide(-65);
  assert.equal((await get()).selected, 1);
  await page.keyboard.down("e");
  await step(349);
  assert((await get()).held > 0.45);
  await press("p");
  await page.keyboard.up("e");
  await step(950);
  assert.equal((await state()).mode, "pause");
  assert.equal((await get()).held, 0);
  await start("resume");
  await press("d");
  await step(410);
  await shot(`secondSeat${i}`);
  assert.equal((await get()).selected, 2);
  await press("Tab");
  await step(520);
  assert.equal((await get()).open, false);
  assert.equal((await get()).sent, null);
  const after = (await state()).player;
  for (const key of ["x", "z", "yaw", "pitch"]) assert.equal(after[key], pose[key]);
  assert(!(await page.locator("#saturday").isVisible()));
  if (route === "wait") return;
  await mouse("mousedown");
  await mouse("mouseup");
  await step(440);
  assert((await get()).open);
  const guest = route === "guest";
  if (guest) {
    await slide(71);
    await mouse("mousedown");
  } else {
    await press("a");
    await page.keyboard.down("e");
  }
  await step(492);
  await shot(`sendSaturday${i}`);
  assert.equal((await get()).selected, guest ? 2 : 1);
  assert((await get()).held > 0.6 && !(await get()).sent);
  await step(292);
  if (guest) await mouse("mouseup");
  else await page.keyboard.up("e");
  assert.equal((await get()).sent, guest ? 2 : 1);
  assert(!(await get()).open);
  await step(470);
  assert.notEqual((await state()).nearby?.kind, "tickets");
  const heard = [];
  const see = async () => {
    const { story } = await state();
    if (story.phrase && !heard.includes(story.phrase)) heard.push(story.phrase);
  };
  if (process.env.INTERRUPT_SEATS && (await state()).replay < 0) {
    const mine = guest ? "yrGuest" : "yrSolo";
    const dad = guest ? "yrDadGuest" : "yrDadSolo";
    const restart = async (id) => {
      await page.reload();
      await start("load");
      await step(450);
      const current = await state();
      assert.equal(current.supper.saturday.sent, guest ? 2 : 1);
      assert.equal(current.story.phrase, id);
      assert.equal(current.story.messages.includes(dad), id === dad);
    };
    const awaitNext = async (id, next, checks = 38) => {
      const { phrase } = (await state()).story;
      if (phrase === next) return;
      assert.equal(phrase, id);
      assert(checks > 0, `Did not finish ${id}`);
      await step(230);
      await awaitNext(id, next, checks - 1);
    };
    // Renewing the lease takes longer to say than picking a ticket.
    // Resume the unfinished sentence first, then interrupt both replies.
    const first = ["buy", "renew", "trainHome"][i];
    if ((await state()).story.phrase === first) {
      await restart(first);
      await awaitNext(first, mine);
    }
    assert.equal((await state()).story.phrase, mine);
    await restart(mine);
    await awaitNext(mine, dad);
    await restart(dad);
    await awaitNext(dad, null);
    assert.equal((await state()).story.messages.filter(id => id === dad).length, 1);
    await go(x, 173.37);
    await toward(x + 1.18, 173.94, -0.34);
    assert.notEqual((await state()).nearby?.kind, "tickets");
    return;
  }
  if (!process.env.RUSH_SEATS) {
    await see();
    await serial(Array.from({ length: 11 }), async (_, count) => {
      if (count === 2 || count === 8) await shot(`message${count}-${i}`);
      await step(1040);
      await see();
    });
    const mine = guest ? "yrGuest" : "yrSolo";
    const dad = guest ? "yrDadGuest" : "yrDadSolo";
    assert(heard.includes(mine) && heard.indexOf(dad) > heard.indexOf(mine), heard.join(","));
    assert((await state()).story.messages.includes(dad));
    if (process.env.RELOAD_SEATS && (await state()).replay < 0) {
      await page.reload();
      await start("load");
      await step(1500);
      assert.equal((await get()).sent, guest ? 2 : 1);
      assert((await state()).story.messages.includes(dad));
      assert.equal((await state()).story.phrase, null);
      await go(x, 173.37);
      await toward(x + 1.18, 173.94, -0.34);
      await step(150);
      assert.notEqual((await state()).nearby?.kind, "tickets");
      await shot(`leftInCase${i}`);
    }
  }
};
