const assert = require("node:assert/strict");

// Start at the real station checkpoint and cross the gate with movement
// held. No browser, photo encoder or audio device is needed for the timing.
module.exports = ({ read, city }) => {
  const print = "data:image/jpeg;base64,/9j/dGVzdA==";
  function enter(side) {
    const p = read(city(2));
    const spoken = [];
    const tick = () => {
      const before = p.story.line;
      p.tick(1 / 60);
      if (p.story.line && p.story.line !== before) spoken.push(p.story.line.id);
    };
    const wait = seconds => {
      for (let i = 0; i < Math.round(seconds * 60); i++) tick();
    };
    const run = (x, z) => {
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      for (let i = 0; i < 240 && Math.hypot(p.x - x, p.z - z) > 0.09; i++) {
        p.yaw = Math.atan2(x - p.x, z - p.z);
        tick();
      }
      p.keys.clear();
      assert(Math.hypot(p.x - x, p.z - z) < 0.1);
    };
    assert.notEqual(p.nearby?.kind, "keep");
    run(side * 5, 60);
    for (let i = 0; i < 240 && !p.pressure.every(Boolean); i++) tick();
    assert(p.pressure.every(Boolean));
    assert.equal(p.nearby?.kind, "keep");
    run(0, 65.52);
    assert.equal(p.story.line?.id, "ourPicture");
    return { p, run, wait, spoken, tick };
  }

  for (const side of [-1, 1]) {
    const { p, run, wait } = enter(side);
    // Press E on the approach or miss it and turn back from the far side.
    if (side < 0) p.use();
    run(0, 68.84);
    assert.equal(p.stage, 3);
    assert.equal(p.walk.framing, side < 0);
    assert.equal(p.nearby?.kind, "keep");
    if (side > 0) {
      wait(6);
      run(0, 64.25);
      assert.equal(p.stage, 3);
      assert.equal(p.nearby?.kind, "keep");
      p.use();
    }
    p.pitch = -1.37;
    wait(3);
    assert(p.walk.ready(p), p.walk.shootingHint(p));
    assert(!p.walk.story.photo);
    p.capture = () => print;
    p.toss();
    assert.equal(p.walk.story.print, print);
    assert(!p.walk.framing);
    if (side > 0) {
      wait(1);
      assert.equal(p.walk.goodbye, 0);
      run(0, 70.36);
      assert(p.walk.goodbye > 0);
    }
    const again = read();
    assert.equal(again.stage, 3);
    assert.equal(again.walk.story.print, print);
    assert(!again.saved.walk.atGate);
    assert.notEqual(again.nearby?.kind, "keep");
    for (let i = 0; i < 120; i++) {
      again.tick(1 / 60);
      assert.notEqual(again.story.line?.id, "twoShoes");
    }
  }

  // A quick exposure leaves the invitation playing all the way to the
  // station PA. Answer the shutter once. Don't call after a departing train.
  for (const wave of [false, true]) {
    const { p, run, wait, spoken, tick } = enter(wave ? 1 : -1);
    p.use();
    p.pitch = -1.37;
    for (let i = 0; i < 200 && !p.walk.ready(p); i++) tick();
    p.capture = () => print;
    p.toss();
    assert.equal(p.walk.story.print, print);
    p.pitch = 0;
    run(0, 70.36);
    if (wave) {
      const turn = () => { p.yaw = Math.atan2(p.walk.lin.x - p.x, p.walk.lin.z - p.z); };
      turn();
      assert.equal(p.nearby?.kind, "wave");
      p.use();
      assert(p.walk.farewell > 0);
      for (let i = 0; i < 600; i++) {
        turn();
        tick();
      }
    } else {
      run(14, 70);
      run(14, 75);
      wait(10);
    }
    const replies = spoken.filter(id => ["ourPicture", "twoShoes", "otherWay"].includes(id));
    assert.deepEqual(replies, wave ? ["ourPicture", "twoShoes", "otherWay"] : ["ourPicture", "twoShoes"]);
  }

  // Returning mid-invitation offers a fresh press, never a repeated spoken
  // question or an unsolicited exposure. Rehearsals use a separate slot.
  const crossing = enter(-1);
  crossing.p.use();
  crossing.run(0, 68.84);
  assert.equal(crossing.p.saved.walk.atGate, true);
  const back = read();
  back.revisit(6, city(3));
  assert(!back.together);
  back.toTitle();
  for (let i = 0; i < 2; i++) {
    back.begin(true);
    assert(back.together && !back.walk.framing);
    assert.equal(back.nearby?.kind, "keep");
    for (let j = 0; j < 60; j++) back.tick(1 / 60);
    assert(!back.walk.story.photo);
    assert.notEqual(back.story.line?.id, "ourPicture");
  }
  back.use();
  back.pitch = -1.37;
  for (let i = 0; i < 120; i++) back.tick(1 / 60);
  assert(back.walk.ready(back));
  back.capture = () => print;
  back.toss();
  assert(!back.saved.walk.atGate);
  assert.equal(read().walk.story.print, print);

  // Walking through the invitation still reaches the original wave. Once
  // they have said goodbye, returning to the gate cannot recall Lin.
  const { p, run, wait } = enter(1);
  run(0, 70.36);
  assert(!p.saved.walk.atGate);
  wait(1);
  p.yaw = Math.atan2(p.walk.lin.x - p.x, p.walk.lin.z - p.z);
  assert.equal(p.nearby?.kind, "wave");
  p.use();
  assert(p.walk.farewell > 0);
  run(0, 64.3);
  assert.equal(p.stage, 3);
  assert.notEqual(p.nearby?.kind, "keep");
  assert(!p.walk.story.photo);
  assert(!read().together);
  assert(!read(city(3)).together);
  assert(!read(city(3, { walk: { atGate: true, photo: true, print } })).together);
};
