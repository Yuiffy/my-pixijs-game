const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");
const checkKeys = require("./controls-check.cjs");

const titles = { fight: "又说到那一句", school: "家长签收", low: "请假条" };
const routes = {
  home: ["sat", "sat", "sat"],
  spoke: ["sat", "sat", "spoke"],
  late: ["left", "left", "sat"],
  missed: ["sat", "work", "sat"],
  fight: ["left", "left", "left"],
  low: ["work", "work", "left"],
  school: ["left", "left", "pouch"],
};

// Walk in from the chosen doorway, never jump directly to a later year.
// DAWN=all YEARS=bad covers each cut. YEARS_RETRY tries the same door again.
module.exports = async function throughYears(tools, door, path = "home") {
  const { page, go, step, state, start, press, shot, look, toward } = tools;
  const route = { late: "fight", missed: "fight", spoke: "home" }[path] || path;
  const resumeLast = process.env.YEARS_RETRY === "visit" && path === "school";
  const entry = await state();
  const reload = process.env.YEARS_RELOAD && entry.replay < 0 && !entry.shortcut;
  const overlaps = [];
  const x = (door - 1) * 12;
  const visit = async () => (await state()).years;
  const report = ({ mode, years, player }) => JSON.stringify({ mode, years, player });
  const wait = async (label, ready, ms = 45000, interval = 410) => {
    const s = await state();
    if (ready(s)) return s;
    assert(ms > 0, `${label} ${report(s)}`);
    const dt = Math.min(ms, interval);
    await step(dt);
    return wait(label, ready, ms - dt, interval);
  };
  async function hold(key, duration) {
    await page.keyboard.down(key);
    try {
      await step(duration);
    } finally {
      await page.keyboard.up(key);
    }
    await step(50);
  }
  async function aim(id) {
    const { years, player } = await wait(id, (s) => s.years && !s.years.busy);
    const q = years.targets.find((v) => v.id === id);
    assert(q, `missing ${id} ${JSON.stringify(years)}`);
    const range = Math.hypot(q.x - player.x, q.z - player.z);
    await toward(q.x, q.z, Math.atan2(q.y - player.y, range));
    await step(85);
    const next = await state();
    assert.equal(next.years.near, id, report(next));
    if (id === "form" && q.hold) assert(next.years.aligned, report(next));
    if (next.focusLight.mode !== "仅侧耳") assert(next.focusLight.surfaces.includes(id), `Missing rim on ${id}`);
    return q;
  }
  async function use(id, frame) {
    const q = await aim(id);
    if (frame === "oldPhone" || frame === "keepProof") {
      await checkKeys(page, "#year-hint", ["左键", "E"], false, !!q.hold, overlaps);
    }
    if (frame) await shot(frame);
    if (process.env.YEARS_EDGE && frame === "keepProof") {
      await page.evaluate(() => document.querySelector("canvas").dispatchEvent(
          new MouseEvent("mousedown", { button: 0, bubbles: true }),
        ));
      await step(1000 * q.hold + 120);
      await page.evaluate(() => window.dispatchEvent(new MouseEvent("mouseup", { button: 0 })));
      await step(60);
      assert((await visit()).copy);
    } else if (q.hold) await hold("e", 1000 * q.hold + 120);
    else await press(process.env.YEARS_EDGE && id === "book" ? "Space" : "e");
  }
  async function inRoom(year) {
    const s = await wait(`year ${year}`, (v) => v.mode === "play" && v.years?.year === year && !v.years.busy);
    assert.equal(s.years.age, 28 + year * 2);
    assert.equal(s.years.door, door);
    assert.equal(s.years.ending, null);
    assert(!s.years.resolved);
    assert(!s.supper.reconciled);
    assert(!s.story.messages.some((id) => ["moveIn", "arrival", "understand"].includes(id)));
    return s;
  }
  async function outside(year) {
    await go(0, -2.49);
    await use("door", `walkOut${year}`);
    await look(Math.PI);
    await hold("w", 730);
  }
  async function tryDoor() {
    await page.keyboard.down("q");
    await step(340);
    await shot("yearsListen");
    assert.match(await page.locator("#year-guide").textContent(), /手机/);
    await page.keyboard.up("q");
    await step(240);
    assert.equal(await page.locator("#year-guide").textContent(), "");
    await press("p");
    assert.equal((await state()).mode, "pause");
    const paused = await visit();
    await step(3400);
    assert.equal((await visit()).time, paused.time);
    await start("resume");
    await aim("door");
    await hold("e", 310);
    await look(Math.PI);
    await hold("w", 980);
    const closed = await inRoom(0);
    assert(closed.player.z > -3.12, report(closed));
    assert.equal(closed.years.opening, 0);
    assert(!closed.supper.answered);
  }
  async function settle(year, leave) {
    await go(0, -0.74);
    if (year === 0) {
      await use("phone", "oldPhone");
      await go(-2.19, -1.08);
      await aim("dial");
      if (process.env.YEARS_EDGE) {
        await wait("three rings", (s) => s.years.ring === 3 && s.years.ringReady, 15000, 145);
        await shot("threeRings");
        await press("e");
        assert(!(await visit()).resolved);
      }
      await wait("two rings", (s) => s.years.ring === 2 && s.years.ringReady, 12000, 135);
      await shot("twoRings");
      await press("e");
    } else if (year === 1) {
      await use("book", "oldBook");
      await go(2.19, -1.08);
      await use("pay", "paySlip");
      const { years } = await wait("ledger", (s) => s.years.ledger);
      const { index, target } = years.ledger;
      assert.equal(index, (await state()).items.includes(6) ? 2 : 0);
      assert.equal(target, 4);
      await checkKeys(page, "#year-hint", ["A", "D", "左键", "E"], true, false, overlaps);
      await shot("ledger");
      if (process.env.YEARS_EDGE) {
        await press("e");
        assert.equal((await visit()).ledger.index, index);
        assert.match((await state()).trace, /实发/);
        await page.evaluate(() => window.dispatchEvent(new WheelEvent("wheel", { deltaY: 88 })));
        assert.equal((await visit()).ledger.index, index + 1);
        await press("Escape");
        assert.equal((await visit()).ledger, null);
        assert.equal((await state()).mode, "play");
        await use("pay");
        assert.equal((await visit()).ledger.index, index);
      }
      await serial(Array.from({ length: Math.abs(index - target) }), () => press(index > target ? "a" : "d"));
      assert.equal((await visit()).ledger.index, target);
      const row = await page.evaluate(async (i) => {
        const lines = document.getElementById("pay-lines");
        await Promise.all(lines.getAnimations().map((animation) => animation.finished));
        const center = (node) => {
          const { top, height } = node.getBoundingClientRect();
          return top + height * 0.5;
        };
        return {
          offset: center(lines.children[i]) - center(document.getElementById("pay-select")),
          label: lines.children[i].textContent,
          total: document.getElementById("pay-result").textContent,
        };
      }, target);
      assert(Math.abs(row.offset) < 1, JSON.stringify(row));
      assert.match(row.label, /实发/);
      assert.match(row.total, /^-\d+ 元$/);
      await shot("balanced");
      await press("e");
      const appointment = await state();
      assert.equal(appointment.years.visit, !!appointment.story.hours?.reserved);
      if (!appointment.years.visit) {
        await go(-2.19, -1.08);
        await use("dial", "makeAppointment");
      }
      await go(0, -0.74);
      await use("book", "giveBookBack");
    } else {
      await use("form", "theContract");
      await use("phone");
      if (process.env.YEARS_EDGE) {
        await go(-2.19, -1.08);
        await use("pouch", "changeMind");
        assert((await visit()).packed);
        await use("pouch", "retrievePhone");
        assert.equal((await visit()).carrying, "phone");
        await go(0, -0.74);
        await aim("form");
        await page.keyboard.down("e");
        await step(410);
        assert((await visit()).held > 0);
        await look(Math.PI);
        await step(940);
        await page.keyboard.up("e");
        const interrupted = await visit();
        assert(!interrupted.copy && !interrupted.resolved && interrupted.held === 0);
      }
      assert.equal((await visit()).proof, 0);
      await use("form", "keepTerm");
      const first = await visit();
      assert.equal(first.proof, 1);
      assert(!first.copy && !first.resolved && !first.targets.some((target) => target.id === "dial"));
      if (process.env.YEARS_EDGE) {
        // A second exposure of the same line cannot stand in for the signature.
        await hold("e", 990);
        const duplicate = await visit();
        assert(duplicate.proof === 1 && !duplicate.copy);
      }
      await use("form", "keepProof");
      assert((await visit()).copy);
      assert.equal((await visit()).proof, 2);
      await go(-2.19, -1.08);
      await use("dial", "reachOut");
    }
    await wait(`resolved ${year}`, (s) => s.years.resolved && !s.years.busy);
    if (leave) return outside(year);
    if (year !== 1) await go(0, -0.74);
    await use("bowl", `stayed${year}`);
  }
  async function playYears(attempt, from = 0) {
    const plan = resumeLast && attempt === "school" ? ["sat", "sat", "pouch"] : routes[attempt];
    await serial([0, 1, 2].slice(from), async (year) => {
      const action = plan[year];
      const before = await inRoom(year);
      assert.deepEqual(before.years.history, plan.slice(0, year));
      if (reload && year > 0) {
        // Only finished visits survive. Don't silently keep a half-finished deal.
        await go(0, -0.74);
        await use(year === 1 ? "book" : "phone");
        assert((await visit()).carrying);
        await page.reload();
        await start("load");
        const after = await inRoom(year);
        assert.equal(after.years.carrying, "");
        assert.deepEqual(after.years.history, before.years.history);
        assert.deepEqual(after.items, before.items);
      }
      await shot(`${attempt}Age${before.years.age}`);
      if (process.env.YEARS_EDGE && year === 0) await tryDoor();
      if (action === "sat" || action === "spoke") await settle(year, action === "spoke");
      else if (action === "work") {
        await go(2.19, -1.08);
        await use("work", `takeShift${year}`);
      } else {
        if (action === "pouch") {
          await go(0, -0.74);
          await use("phone");
          await go(-2.19, -1.08);
          await use("pouch", "turnIn");
        }
        await outside(year);
      }
      if (year < 2) {
        if (action === "sat") {
          const response = year === 0 ? /^妈.*明年/ : /^爸.*看牙/;
          await wait("parents reply", (s) => response.test(s.years?.line));
          await shot(year === 0 ? "nextYear" : "dentalVisit");
        }
        await step(3700);
      } else if (action === "sat" || action === "spoke") {
        // Leaving or taking the bowl immediately after the call must still
        // let Mom send the car away before Dad answers.
        const warm = attempt === "home" || attempt === "spoke";
        const sendAway = warm ? /^妈.*让他们先走/ : /^妈.*车先回去/;
        await wait("witness picks up", (s) => /^电话里.*(上来|路上)/.test(s.years?.line));
        await shot("witness");
        await wait("mom sends the car away", (s) => sendAway.test(s.years?.line));
        assert.match(await page.locator("#year-line").innerText(), sendAway);
        await shot("sendAway");
        if (!warm) return;
        await wait("my answer", (s) => s.years?.line.startsWith("周宁"));
        await step(1300);
        await shot("lastBowl");
        await wait("dad's answer", (s) => s.years?.line.startsWith("爸"));
        await step(1250);
        await shot("atLast");
        await wait("call log", (s) => s.years?.callLog === 0);
        await step(700);
        assert(await page.locator("#year-fade").isVisible());
        assert.match(await page.locator("#year-wait").innerText(), /第七次/);
        await shot("seventhCall");
        await wait("dad mentions the invitation", (s) => s.years?.callLog === 2 && /二姨说/.test(s.years.line));
        assert(!(await page.locator("#year-line").isVisible()));
        assert.match(await page.locator("#year-wait").innerText(), /二姨说/);
        await wait("dad asks first", (s) => /你想去吗/.test(s.years?.line));
        assert.match(await page.locator("#year-wait").innerText(), /你想去吗/);
        await step(780);
        await shot("askFirst");
      }
    });
    assert.equal(overlaps.length, 0, JSON.stringify(overlaps));
  }
  assert(["home", "fight", "low", "school"].includes(route), route);
  await look(0);
  await hold("w", 937);
  await playYears(path);
  if (route !== "home") {
    const end = await wait(route, (s) => s.mode === "end");
    assert.equal(end.years.ending, route, report(end));
    assert(!end.supper.reconciled && !end.supper.answered && !end.supper.placed);
    assert(!end.story.messages.includes("understand"));
    await step(1350);
    await shot(`${route}First`);
    assert(await page.locator("#film-sub").isVisible());
    assert(!(await page.locator("#overlay").isVisible()));
    await step(4260);
    await shot(`${route}Middle`);
    await step(5200);
    await shot(`${route}Last`);
    await wait("credits", (s) => !s.years?.rolling);
    await step(480);
    await shot(`${route}End`);
    const title = await page.locator("h1").innerText();
    assert.equal(title.trim(), titles[route]);
    assert(!(await page.locator("#film").isVisible()));
    assert(!(await page.locator("#coffee-btn").isVisible()));
    assert(!(await page.locator("#studio-btn").isVisible()));
    assert(await page.locator("#retry-years").isVisible());
    const firstMissed = end.years.history.findIndex((id) => id === "left" || id === "work");
    const retry = firstMissed < 0 ? 2 : firstMissed;
    const visitButton = page.locator("#retry-visit");
    assert.equal(await visitButton.isVisible(), retry > 0);
    if (retry > 0) assert((await visitButton.innerText()).includes(String(28 + retry * 2)));
    assert(await page.locator("#replay-film").isVisible());
    await start("replay-film");
    await step(400);
    assert.equal((await visit()).ending, route);
    assert((await visit()).film < 1);
    await press("Escape");
    assert.equal(await page.locator("h1").innerText(), title);
    assert(await page.locator("#retry-years").isVisible());
    if (!process.env.YEARS_RETRY) return false;
    const from = process.env.YEARS_RETRY === "visit" ? retry : 0;
    await start(from ? "retry-visit" : "retry-years");
    await playYears("home", from);
  }
  const morning = await wait("morning", (s) => !s.years && s.mode === "play");
  assert.equal(morning.arrived, door);
  assert.equal(morning.ending, -1);
  assert(morning.supper.reconciled);
  assert.deepEqual(morning.supper.visits, path === "spoke" ? routes.spoke : routes.home);
  assert(Math.abs(morning.player.x - x) < 0.25);
  assert(Math.abs(morning.player.z - 170.32) < 0.25, report(morning));
  assert(!morning.supper.answered && !morning.supper.placed);
  if (reload) {
    await page.reload();
    await start("load");
    const after = await state();
    assert.equal(after.arrived, door);
    assert(!after.years && after.supper.reconciled);
    assert.deepEqual(after.supper.visits, morning.supper.visits);
  }
  return true;
};

// The trial-only shortcut must work from a clean profile, and from a
// browser with an existing night. Test the real controls, including Space
// held over the threshold and released part-way through skipping.
module.exports.preview = async ({ page, step, state, start, go, toward, look, press, shot }) => {
  const saved = () => page.evaluate(() => Object.fromEntries(
    Object.entries(localStorage).filter(([key]) => key.startsWith("chopsticks.echo.")),
  ));
  const before = await saved();
  assert(await page.locator("#years-btn").isVisible());
  await start("years-btn");
  await step(1130);
  assert.equal((await state()).replay, 10);
  assert.equal((await state()).items.length, 0);
  await serial([0, 1, 2], async (year) => {
    const s = await state();
    assert.equal(s.years.year, year);
    assert.deepEqual(s.years.history, Array(year).fill("left"));
    await go(0, -2.49);
    const target = s.years.targets.find((v) => v.id === "door");
    await toward(target.x, target.z, -0.45);
    await page.keyboard.down("Space");
    await step(1310);
    await look(Math.PI);
    await page.keyboard.down("w");
    await step(740);
    await page.keyboard.up("w");
    await step(1400);
    await page.keyboard.up("Space");
    assert.equal((await state()).years.closing, "left");
    await step(60);
    await page.keyboard.down("Space");
    await step(302);
    await shot(`landing${year}`);
    await page.keyboard.up("Space");
    await step(274);
    assert.equal((await state()).years.year, year);
    await page.keyboard.down("Space");
    await step(1050);
    await page.keyboard.up("Space");
    await step(920);
  });
  assert.equal((await state()).years.ending, "fight");
  assert((await state()).years.rolling);
  await press("Space");
  assert(!(await state()).years.rolling);
  await start("retry-years");
  await step(1230);
  assert.deepEqual((await state()).years.history, []);
  await press("p");
  await start("to-title");
  assert.deepEqual(await saved(), before);
};
