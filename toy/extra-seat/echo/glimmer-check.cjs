const assert = require("node:assert/strict");
const { serial } = require("./browser-check.cjs");

const markers = page => page.locator("#marks .mark:visible").allTextContents();
async function lightTest(tools) {
  const { page, step, press, state, shot, look, start } = tools;
  const view = async () => (await state()).focusLight;
  const switchMode = async (label) => {
    await press("p");
    assert.equal((await state()).mode, "pause");
    assert.deepEqual((await view()).surfaces, []);
    await page.locator("#edge-mode").click();
    assert.match(await page.locator("#edge-mode").innerText(), new RegExp(label));
    assert.equal(await page.evaluate(() => localStorage.getItem("chopsticks.echo.rim")), label);
    await start("resume");
    assert.equal((await view()).mode, label);
  };
  assert.equal((await view()).mode, "自然");
  assert((await view()).surfaces.includes("printer"));
  await look(Math.PI);
  await step(80);
  assert.deepEqual((await view()).surfaces, []);
  await look(0, -0.163);
  await step(120);
  await switchMode("明亮");
  await shot("brighter");
  assert((await view()).surfaces.includes("printer"));
  await switchMode("仅侧耳");
  assert.deepEqual((await view()).surfaces, []);
  await shot("byEar");
  // Down and up in a single frame: the glint should still be visible,
  // with no locator or listening slowdown after the tap.
  await page.keyboard.press("q");
  await step(82);
  assert(!(await state()).player.listen);
  assert.equal((await view()).boost, 1);
  assert((await view()).surfaces.includes("printer"));
  assert.deepEqual(await markers(page), []);
  await shot("quickTap");
  await step(248);
  const glow = (await view()).boost;
  assert(glow > 0 && glow < 1);
  await step(218);
  assert.deepEqual((await view()).surfaces, []);
  await page.keyboard.down("q");
  await step(65);
  assert((await view()).surfaces.includes("printer"));
  assert.deepEqual(await markers(page), []);
  await step(248);
  assert((await view()).surfaces.includes("printer"));
  assert.match((await markers(page)).join(" "), /打印机/);
  await shot("byEarListening");
  await page.keyboard.up("q");
  await step(96);
  assert.deepEqual(await markers(page), []);
  assert.deepEqual((await view()).surfaces, []);
  await switchMode("自然");
  await press("Tab");
  assert.deepEqual((await view()).surfaces, []);
  await press("Tab");
  assert((await view()).surfaces.includes("printer"));
}

async function findBoth(tools) {
  const { page, step, shot, state, look } = tools;
  await look(-0.11, -0.11);
  await step(19017);
  const q = (await state()).story.shift;
  assert.equal(q.offer, null);
  assert.deepEqual(await markers(page), []);
  assert.equal(q.task, "");
  await shot("noDirections");
  await page.keyboard.down("q");
  await step(316);
  const labels = (await markers(page)).join(" ");
  assert.match(labels, /签收台/);
  assert.match(labels, /电流声/);
  assert.doesNotMatch(labels, /加班|拔下|或|左边|右边|排班/);
  await shot("listening");
  await page.keyboard.up("q");
  await step(57);
  assert.deepEqual(await markers(page), []);
}

async function clinicTest(tools) {
  const { page, state, go, toward, step, shot, press } = tools;
  const current = async () => (await state()).story.shift.clinic;
  const start = (await state()).story.hours.kept;
  await go(298.25, 12.87);
  await go(296.57, 12.87);
  await toward(294.807, 13.028, -0.36);
  await step(1255);
  assert(!(await current()).calling);
  const listen = process.env.CLINIC === "hear";
  if (listen) {
    await toward(294.807, 13.028, 0.02);
    await page.keyboard.down("q");
  } else await toward(294.807, 13.028, -0.55);
  await step(223);
  assert(!(await current()).calling);
  assert((await current()).lift > 0.1);
  await shot("theTicket");
  await step(1453);
  if (listen) await page.keyboard.up("q");
  assert((await current()).calling);
  await shot("theStub");
  if (process.env.CLINIC === "leave") return;
  await toward(296.88, 11.236, 0.024);
  await step(813);
  await shot("sixteen");
  assert.equal((await current()).target, 0);
  assert((await state()).focusLight.surfaces.includes("counter"));
  await press("e");
  assert.equal((await current()).missed, 0);
  await shot("differentNumber");
  await go(300, 13.116);
  await toward(303.12, 11.236, 0.02);
  await step(630);
  await shot("nextCounter");
  await page.keyboard.down("q");
  await step(390);
  assert.match((await markers(page)).join(" "), /叫号声/);
  await page.keyboard.up("q");
  await go(303.12, 12.71);
  await toward(303.12, 11.236, 0.033);
  await step(211);
  await shot("seventeen");
  assert.equal((await current()).target, 1);
  await press("e");
  await step(487);
  assert((await current()).held);
  assert(!(await current()).calling);
  const r = await state();
  assert.deepEqual(r.story.hours.kept, start);
  assert.equal(r.story.hours.reserved, true);
  assert(!r.focusLight.surfaces.includes("counter"));
  await shot("reserved");
  await go(296.57, 12.87);
}

async function progressBar(page, value) {
  const sizes = await page.locator("#hour-hold").evaluate(track => {
    const bar = track.firstElementChild.getBoundingClientRect();
    return { track: track.clientWidth, width: bar.width, height: bar.height };
  });
  assert(sizes.height >= 3 && sizes.width >= 3);
  assert(Math.abs(sizes.width / sizes.track - value) < 0.012);
}

async function avoidStamp(tools) {
  const { page, state, step, go, look, shot } = tools;
  const shift = async () => (await state()).story.shift;
  const q = await shift();
  const turn = 2 * Math.PI;
  const angle = 1.5 * Math.PI - q.clock * 1.42;
  const delay = ((angle % turn) + turn) % turn;
  await step((delay / 1.42) * 1000);
  const hit = await shift();
  assert(hit.beam.under && hit.stain > 0.99);
  assert.equal((await page.locator("#trace").textContent()).trim(), "");
  assert.equal((await page.locator("#hour-help").textContent()).trim(), "");
  assert.equal(await page.locator("#hour-main kbd").innerText(), "C");
  await progressBar(page, hit.stain);
  await page.keyboard.down("c");
  await step(696);
  const mid = await shift();
  assert(mid.beam.protected && mid.stain > 0.3 && mid.stain < 0.65);
  await progressBar(page, mid.stain);
  await shot("peeling");
  await step(1050);
  assert.equal((await shift()).stain, 0);
  await step(4840);
  assert((await shift()).beam.protected);
  assert.equal((await shift()).stain, 0);
  await shot("crouched");
  await page.keyboard.up("c");
  await go(298.25, 12.93, "c");
  await go(296.6, 12.87, "c");
  await step(4670);
  assert(!(await shift()).beam.under);
  assert.equal((await shift()).stain, 0);
  await look(-1.46, -0.38);
  await shot("outOfReach");
}
async function extraSettings(page, state) {
  if (!process.env.LIGHT_TEST) return;
  await serial(["明亮", "仅侧耳", "自然"], async (mode) => {
    await page.locator("#edge-mode").click();
    const current = await state();
    assert.equal(current.mode, "pause");
    assert.equal(current.focusLight.mode, mode);
    assert.deepEqual(current.focusLight.surfaces, []);
  });
}

module.exports = { lightTest, findBoth, clinicTest, progressBar, avoidStamp, extraSettings };
