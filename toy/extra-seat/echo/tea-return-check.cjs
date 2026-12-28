const assert = require("node:assert/strict");

// The cup is saved before the player can answer it. Walk back through
// the shop door or load that checkpoint, without replaying the meal.
module.exports = ({ read, city }) => {
  function visit(p, hz = 60) {
    const taps = [];
    const old = [];
    const spoken = [];
    p.sound = (id, at) => {
      if (id === "teaTable") taps.push({ time: p.clock, x: at.x, hint: p.walk.tea.hint(p) });
      if (["pourTea", "answerTea", "glass", "flick"].includes(id)) old.push(id);
    };
    const tick = () => {
      const before = p.story.line;
      p.tick(1 / hz);
      if (p.story.line && p.story.line !== before) spoken.push(p.story.line.id);
    };
    const wait = seconds => {
      for (let i = 0; i < Math.round(seconds * hz); i++) tick();
    };
    const until = (test, limit = 8) => {
      for (let i = 0; i < hz * limit && !test(); i++) tick();
      assert(test(), "missed a beat at the window");
    };
    const run = (x, z) => {
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      until(() => {
        p.yaw = Math.atan2(x - p.x, z - p.z);
        return Math.hypot(x - p.x, z - p.z) < 0.09;
      });
      p.keys.clear();
    };
    const face = () => {
      p.yaw = Math.atan2(10.36 - p.x, 39.34 - p.z);
      p.pitch = -0.24;
    };
    const inside = () => {
      run(8, 37);
      run(8.74, 38.24);
      face();
      wait(0.15);
      assert(!p.walk.alarm);
    };
    run(0, 31.2);
    run(4.9, 31.5);
    assert(p.canShield);
    p.walk.hide(p);
    run(8, 31.5);
    inside();
    return { p, taps, old, spoken, wait, until, face, run, inside, hz };
  }
  const back = v => {
    const { p, taps, old, spoken, wait, until, hz } = v;
    taps.length = 0;
    old.length = 0;
    spoken.length = 0;
    assert.equal(p.nearby?.label, "坐回窗边");
    p.use();
    const { tea } = p.walk;
    assert(tea.turned >= 1.25 && tea.poured > 4 && !tea.threat);
    assert(!tea.hint(p));
    p.toss();
    until(() => taps.length === 1);
    assert(p.walk.seatedGirl >= 0.76);
    assert.equal(taps[0].hint, "笃");
    p.toss();
    until(() => tea.responding);
    assert.equal(taps.length, 2);
    assert.equal(taps[1].hint, "笃　笃");
    assert(taps.every(t => t.x === p.walk.opposite.x));
    assert(Math.abs(taps[1].time - taps[0].time - 0.31) < 1 / hz);
    wait(3);
    assert.match(tea.hint(p), /回叩两下/);
    assert(!p.walk.story.signal && !tea.touch && !tea.threat);
    assert.deepEqual(old, []);
    assert.deepEqual(spoken, []);
    assert.equal(taps.length, 2);
  };

  // A tiny step, before the first prompt, must not end the exchange.
  const first = visit(read(city(1)));
  const { p, wait, until } = first;
  assert.equal(p.nearby?.kind, "noodles");
  p.use();
  wait(7.8);
  until(() => p.walk.seatedGirl > 0.76);
  p.yaw = Math.PI / 2;
  p.pitch = -0.47;
  p.toss();
  until(() => p.walk.tea.waiting);
  p.yaw = 1.166;
  p.pitch = -0.528;
  p.toss();
  assert(p.saved.walk.tea && !p.saved.walk.signal);
  p.keys.add("KeyS");
  until(() => !p.walk.sitDown, 0.1);
  p.keys.clear();
  p.toss();
  assert.equal(p.shots.length, 0);
  first.run(8, 37);
  first.run(8, 33.18);
  assert.notEqual(p.nearby?.kind, "noodles");
  first.inside();
  back(first);
  p.toss();
  assert.match(p.walk.tea.hint(p), /再叩一下/);
  p.use();
  assert(!p.walk.tea.hint(p));
  wait(0.31);
  p.toss();
  assert(!p.shots.length && !p.walk.story.signal);
  first.face();
  back(first);

  // Reload with a half-finished knock. A single fresh tap is still one.
  p.toss();
  const again = visit(read(), 30);
  back(again);
  const q = again.p;
  q.toss();
  assert(!q.walk.story.signal);
  again.wait(0.31);
  q.toss();
  assert(q.saved.walk.signal);
  again.wait(3);
  assert.deepEqual(again.spoken, ["signalTwo"]);
  q.use();
  again.face();
  assert.notEqual(q.nearby?.kind, "noodles");
  assert.notEqual(visit(read()).p.nearby?.kind, "noodles");

  // Old saves had no signal flag. Returning is optional and never moves
  // a later station save back to the shop.
  const walk = { seen: true, photo: false, supper: true, tea: true, misses: 0 };
  const legacy = visit(read(city(1, { walk })), 120);
  back(legacy);
  legacy.p.use();
  legacy.wait(2);
  assert(!legacy.p.walk.story.signal);
  const train = read(city(3, { walk }));
  assert(!train.together);
  assert.notEqual(train.nearby?.kind, "noodles");
};
