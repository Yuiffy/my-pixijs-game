const assert = require("node:assert/strict");

module.exports = async function screening({ page, state, go, look, toward, press, step, shot, start }) {
  const pier = async () => (await state()).story.pier;
  const p = await state();
  assert(Math.abs(p.player.x - 380) < 0.07 && p.player.z > 0.6);
  assert.equal(p.story.pier.mode, "wait");
  await look(0.0, 0.081);
  await step(1110);
  await shot("pierArrival");
  await go(380, 5.92);
  await toward(380, 8.2, -0.19);
  await step(187);
  await shot("projector");
  await press("e");
  await toward(380 + 0.094 * 9.6, 17.3, Math.atan2(4.12 - 0.133 * 5.4 - 1.58, Math.hypot(0.094 * 9.6, 17.3 - 5.92)));
  await step(62);
  assert(!(await pier()).aligned);
  assert(!(await page.locator("#hour-main").innerText()).includes("压下接片杆"));
  await press("e");
  assert.equal((await pier()).joined, 0);
  await step(190);
  assert((await pier()).aligned);
  await toward(380, 8.2, -0.19);
  await step(365);
  assert.equal((await pier()).mode, "repair");
  await press("e");
  assert.equal((await pier()).joined, 0);
  async function splice(i, u, v) {
    const { player: a } = await state();
    const x = 380 - (u - 0.5) * 9.6;
    const z = 17.3;
    const h = 4.12 + (v - 0.5) * 5.4;
    const pitch = Math.atan2(h - 1.58, Math.hypot(z - a.z, x - a.x));
    // The browser stub does not physically lock the cursor. A click at
    // absolute coordinates after aiming would add an extra mousemove.
    if (i) await page.mouse.move(450, 260);
    await look(0, 0.209);
    await step(150);
    await shot(i ? "brokenB" : "brokenA");
    await toward(x, z, pitch);
    await step(155);
    const s = await pier();
    assert(s.aligned, JSON.stringify({ s, a, x, z, pitch }));
    await shot(i ? "joinedB" : "joinedA");
    if (i) {
      const { player: before } = await state();
      await page.mouse.down();
      await page.mouse.up();
      const { player: after } = await state();
      assert.equal(after.yaw, before.yaw);
      assert.equal(after.pitch, before.pitch);
    } else await press("e");
    await step(485);
    assert.equal((await pier()).joined, i + 1);
  }
  await splice(0, 0.406, 0.367);
  await press("Escape");
  assert.equal((await state()).mode, "pause");
  await shot("pausePier");
  await start("resume");
  if (process.env.LOAD_PIER) {
    await page.reload();
    await start("load");
    await step(870);
    assert.equal((await pier()).joined, 1);
  }
  await splice(1, 0.61, 0.636);
  assert.equal((await pier()).mode, "running");
  await look(0, 0.215);
  const at = async (t, name) => {
    await step(Math.max(0, (t - (await pier()).time) * 1e3));
    await shot(name);
  };
  await at(3.83, "ferry");
  assert(!(await pier()).seen);
  await at(8.15, "oldDock");
  await at(10.8, "sugarCart");
  assert((await pier()).open > 0.81);
  if (!process.env.HURRY) {
    await at(13.19, "blueBowl");
    await at(15.53, "cupPass");
    await at(16.28, "cupInHand");
    await at(17.76, "pierBench");
    await at(23.52, "pierDusk");
    await step(880);
    assert((await pier()).stayed);
    assert.equal((await pier()).mode, "after");
    await shot("encore");
    await press("e");
    await step(370);
    assert.equal((await pier()).mode, "running");
  }
  await go(378.68, 7.05);
  await go(378.68, 9.35);
  await go(373.644, 9.35);
  await toward(380, 12.3, -0.1);
  await shot("audience");
  await go(373.644, 19.28);
  await toward(380, 24.4, 0.02);
  await shot("foyer");
  await go(380, 21.7);
  await go(380, 25.81);
  await look(0, -0.04);
  await shot("throughScreen");
  await page.keyboard.down("w");
  await step(584);
  await page.keyboard.up("w");
  const n = await state();
  assert.equal(n.story.pier, null);
  assert.equal(n.story.chapter, "last");
  assert.equal(!!n.story.stayed, !process.env.HURRY);
};
