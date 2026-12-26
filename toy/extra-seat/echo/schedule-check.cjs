const assert = require("node:assert/strict");

module.exports = async function walkThrough(
  target,
  x,
  { page, go, look, toward, state, step, shot, press, start },
) {
  const shift = async () => (await state()).story.shift;
  await step(1520);
  assert((await shift()).years);
  await shot(`${target}Ahead`);
  await go(x, 26.19);
  await look(0, -0.03);
  assert.equal((await shift()).stage, "years");
  assert.equal((await shift()).years.door, 0);
  await shot(`${target}Gate0`);
  await go(x, 34.52);
  await look(0, -0.03);
  await shot(`${target}Gate2`);
  const mid = (await shift()).years;
  assert(mid.period >= 139 && mid.period <= 141 && mid.door === 2);
  await go(x, 39.15);
  await look(0, -0.03);
  await shot(`${target}Gate3`);
  assert.equal((await shift()).years.person, "表妹");
  if (process.env.BACKTRACK) {
    await press("Escape");
    assert.equal((await state()).mode, "pause");
    await start("resume");
    await toward(x, 22.65, -0.015);
    await shot(`${target}GoHome`);
    await go(x, 29.52);
    assert((await shift()).years.period < 81);
    assert.equal((await shift()).years.person, "周宁");
    await go(x, 21.58);
    assert.equal((await shift()).stage, "hall");
    assert.equal((await shift()).years.period, 0);
    await go(300, 21.7);
    await look(0, -0.037);
    await shot(`${target}Recovered`);
    await go(x, 21.7);
  }
  await go(x, 43.28);
  await look(0, -0.03);
  await shot(`${target}Gate4`);
  await go(x, 46.26);
  const last = await shift();
  assert.equal(last.years.period, 300, JSON.stringify(last));
  await shot(`${target}Stop`);
  await page.keyboard.down("w");
  await step(590);
  await page.keyboard.up("w");
};
