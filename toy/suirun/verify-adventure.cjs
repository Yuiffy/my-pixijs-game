// Inputs act on the packaged build. Only the starting mailbox and the player's
// saved inventory are seeded. No collision, drop or clock state is overridden.
const assert = require("node:assert/strict");
const routes = require("./routes.json");
const direct = require("./routes-jump.json");
module.exports = async function verifyAdventure({
  page,
  read,
  seed,
  run,
  shot,
}) {
  const step = (ms) => page.evaluate((n) => window.advanceTime(n), ms);
  const begin = async (level, checkpoint, items = {}) => {
    await seed({
      edition: 3,
      level,
      open: level,
      checkpoint,
      mute: true,
      ...items,
    });
    await page.keyboard.press("Enter");
  };
  const crackState = (s) =>
    s.tiles
      .filter((b) => b.kind === "crack")
      .slice(0, 2)
      .map((b) => b.age);
  await begin(1, 1);
  await page.keyboard.press("c");
  await run("r-".repeat(4) + "rj" + "rh".repeat(5) + "r-");
  let s = await read();
  assert(s.coinGuide && s.p.power === 0 && s.magnet === 0 && s.coins === 6);
  assert(s.p.ground && s.p.y === 364);
  await shot("small-jump");
  await run("rj" + "rh".repeat(5) + "r-");
  s = await read();
  assert(s.p.ground && s.p.y === 320 && s.coins === 10 && s.fruit === 2);
  await run("r-r-");
  s = await read();
  assert(crackState(s)[0] > 1.05 && crackState(s)[1] < 1.05);
  await shot("returning");
  await run("s-".repeat(7));
  assert.equal(crackState(await read())[0], -1);
  await step(1100);
  s = await read();
  assert.deepEqual(crackState(s), [-1, -1]);
  assert.equal(s.falls, 0);
  await shot("restored");
  await page.touchscreen.tap(187, 36);
  assert(!(await read()).coinGuide);
  await page.keyboard.press("Escape");
  await shot("pause");
  // Losing a life before the first box restores the growth item but not its coins.
  await begin(0, 0);
  await run("r-".repeat(27));
  assert((await read()).death > 0);
  await run("s-".repeat(10));
  s = await read();
  assert(s.falls > 0 && s.coins > 0 && s.p.power === 0);
  const earned = s.coins;
  await run("r-".repeat(8));
  s = await read();
  assert.equal(s.p.power, 1);
  assert.equal(earned, s.coins);
  await begin(0, 0);
  await run(routes[0].slice(0, 20));
  s = await read();
  assert(s.gifts.length === 1 && s.gifts[0].type === 11);
  await shot("flower");
  await run(routes[0].slice(20, 32));
  assert.equal((await read()).p.power, 2);
  await begin(0, 0, { power: 2 });
  await run("r-".repeat(21));
  s = await read();
  assert(s.spare && s.p.power === 1 && s.p.hp === 3);
  await page.keyboard.press("e");
  assert.equal((await read()).p.power, 2);
  assert.equal((await read()).spare, 0);
  await begin(0, 0, { power: 2 });
  await page.keyboard.press("x");
  await step(375);
  assert((await read()).shots.some((z) => z.bounces > 0 && z.vy < 0));
  await page.keyboard.down("j");
  await step(1100);
  await page.keyboard.up("j");
  s = await read();
  assert(!s.enemies[0].hp && s.shots.length > 0 && s.shots.length <= 3);
  await begin(0, 1);
  await run("r-".repeat(11) + "s-");
  await page.keyboard.press("s");
  await step(1200);
  s = await read();
  assert(s.underground && s.p.y === 356 && !s.travel);
  await page.keyboard.press("ArrowUp");
  await step(1200);
  s = await read();
  assert(!s.underground && s.p.x === s.tubes[0] && s.p.y === 356);
  for (const grade of [1, 2]) {
    await begin(0, 5);
    await run(
      grade === 1 ? "r-".repeat(58) : "r-".repeat(29) + "rj" + "rh".repeat(28),
    );
    s = await read();
    assert(s.mode === "win" && s.flagGrade === grade);
    assert.equal(s.score - s.coins * 10, grade === 1 ? 200 : 800);
  }
  console.log(
    "PASS small jumps, disappearing ledges, returns, inventory, shooting, tubes, copper and silver flags",
  );
  await seed({
    edition: 2,
    open: 14,
    level: 12,
    checkpoint: 2,
    fruit: 3,
    best: [7, 6],
    mute: true,
    fastest: [10.5],
  });
  s = await read();
  assert(
    s.save.edition === 3 &&
      s.save.open === 14 &&
      s.save.level === 12 &&
      s.save.checkpoint === 4,
  );
  assert(s.save.fastest[0] === 0 && s.save.sprintTimes[0] === 10.5);
  assert.equal(s.save.best[1], 6);
  // Every course must also work from a fresh start with no shooting or cave.
  for (const [level, commands] of direct.entries()) {
    await begin(level, 0);
    await run(commands);
    s = await read();
    assert.equal(s.mode, "win", s.stage);
    assert(
      s.fruit === 7 &&
        s.p.hp === 3 &&
        s.flagGrade === 3 &&
        s.falls === 0 &&
        !s.hasLetter,
      s.stage,
    );
  }
  console.log(
    "PASS all 32 main routes with just movement and jumps, no firing or tunnels",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const api = await page.context().newCDPSession(page);
  const atButton = async (key, id) => {
    const r = await page.locator('[data-key="' + key + '"]').boundingBox();
    assert(r?.width && r?.height, key + " not visible");
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };
  const touch = (type, ...touchPoints) =>
    api.send("Input.dispatchTouchEvent", { type, touchPoints });
  const tapWorld = async (x, y) => {
    const r = await page.locator("canvas").boundingBox();
    const state = await read();
    await page.touchscreen.tap(
      r.x + (x * r.width) / state.W,
      r.y + (y * r.height) / state.H,
    );
  };
  await seed({
    edition: 3,
    level: 0,
    open: 0,
    mute: true,
    power: 2,
    checkpoint: 1,
  });
  await page.touchscreen.tap(195, 600);
  const right = await atButton("right", 0),
    jump = await atButton("jump", 1),
    fire = await atButton("fire", 2);
  await touch("touchStart", right);
  await step(500);
  await touch("touchStart", right, jump);
  await step(125);
  await touch("touchStart", right, jump, fire);
  await step(300);
  s = await read();
  assert(s.p.vx > 0 && s.p.y < 310 && s.shots.length > 0);
  await shot("phone-action");
  await step(262);
  await touch("touchEnd");
  await step(300);
  s = await read();
  assert(s.p.ground && Math.abs(s.p.x - s.tubes[0]) < 65);
  await tapWorld(s.tubes[0] - s.cam, s.H - 540 + 205);
  await step(1150);
  s = await read();
  assert(s.underground && !s.travel);
  await touch("touchStart", right);
  await step(6300);
  await touch("touchEnd");
  s = await read();
  assert(s.spare && Math.abs(s.p.x - s.tubes[1]) < 65);
  await shot("phone-exit");
  await tapWorld(s.tubes[1] - s.cam, s.H - 540 + 370);
  await step(1150);
  s = await read();
  assert(!s.underground && s.p.x === s.tubes[1]);
  await begin(0, 0, { power: 2 });
  await run("r-".repeat(21));
  s = await read();
  assert(s.spare && s.p.power === 1);
  await tapWorld(465, 38);
  assert.equal((await read()).p.power, 2);
  assert.equal((await read()).spare, 0);
  await api.detach();
  console.log(
    "PASS touch run/jump/fire, pipe prompt, underground exit, reserve flower",
  );
};
