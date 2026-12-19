const assert = require("node:assert/strict");
module.exports = async ({ page, go, step, state, shot, toward, door }) => {
  async function sprintToLamp() {
    await go(0, 2.92);
    await door();
    await go(0, 5.44);
    await go(-10.75, 5.44);
    await go(-10.75, 10.38, "Shift");
    const s = await state();
    assert(s.lamps[0].time > 0);
    assert(s.hunter);
    assert(s.ammo.every((t) => !t));
  }
  await sprintToLamp();
  for (let i = 0; i < 75; i++) {
    const s = await state();
    if (Math.hypot(s.hunter.x - s.player.x, s.hunter.z - s.player.z) < 3) break;
    await step(159);
  }
  const h = (await state()).hunter;
  await toward(h.x, h.z);
  await shot("watcher");
  for (let i = 0; i < 25 && (await state()).mode !== "fail"; i++)
    await step(80);
  assert.equal((await state()).mode, "fail");
  await shot("caught");
  await step(1790);
  const retry = await state();
  assert.equal(retry.mode, "play");
  assert.equal(retry.lost, 1);
  assert.equal(retry.location, "203");
  assert(!retry.gates[0].open && retry.lamps.every((l) => !l.time));
  await sprintToLamp();
  await go(10.84, 10, "Shift");
  await shot("runrelay");
  const relay = await state();
  assert(relay.gates[0].open);
  assert(relay.ammo.every((t) => !t));
  await go(10.84, 14.59, "Shift");
  await go(0, 14.59, "Shift");
  await go(0, 16.77, "Shift");
  await go(0, 26);
  await go(0, 31);
  await go(2.32, 31);
  await toward(9, 31);
  await page.keyboard.down("q");
  await step(355);
  const markers = await page.locator(".mark:visible").allTextContents();
  console.log({ markers });
  assert(["壹", "贰", "叁"].every((n) => markers.some((s) => s.includes(n))));
  assert(markers.some((s) => s.includes("电动车")));
  await shot("senses");
  await page.keyboard.up("q");
};
