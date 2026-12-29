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
    assert(p.walk.sharingPrint);
    if (side > 0) {
      wait(1);
      assert.equal(p.walk.goodbye, 0);
      run(0, 70.36);
      assert(p.walk.goodbye > 0);
    }
    const again = read();
    assert.equal(again.stage, 3);
    assert.equal(again.walk.story.print, print);
    assert(!again.walk.sharingPrint);
    assert(!again.saved.walk.atGate);
    assert.notEqual(again.nearby?.kind, "keep");
    for (let i = 0; i < 120; i++) {
      again.tick(1 / 60);
      assert.notEqual(again.story.line?.id, "twoShoes");
    }
  }

  // Wait with both pairs of shoes, or break the moment deliberately.
  // Looking down again shouldn't put her back into the photo pose.
  for (const release of ["look", "turn", "step", "phone", "line"]) {
    const { p, run, wait, tick } = enter(-1);
    run(0, 68.84);
    p.use();
    p.pitch = -1.37;
    wait(2.3);
    assert(p.walk.ready(p));
    p.capture = () => print;
    p.toss();
    wait(2.1);
    assert.equal(p.story.line?.id, "twoShoes");
    const w = p.walk;
    assert(w.sharingPrint && w.closeup > 0.91 && w.goodbye === 0);
    assert(Math.hypot(w.lin.x - p.x, w.lin.z - p.z) < 0.64);
    const { yaw } = p;
    if (release === "look") p.pitch = -0.84;
    if (release === "turn") p.yaw += 0.55;
    if (release === "step") run(0, 70.1);
    if (release === "phone") p.story.togglePhone(p);
    if (release === "line") wait(4.5);
    tick();
    assert(!w.sharingPrint, release);
    p.yaw = yaw;
    p.pitch = -1.37;
    if (p.story.phone) p.story.togglePhone(p);
    wait(1.2);
    assert(!w.sharingPrint && w.goodbye > 0 && w.closeup < 0.01);
  }

  // Look up from an actual gate photo with no camera correction. A
  // speaker behind either shoulder only needs a cue until we turn back.
  for (const side of [-1, 1]) {
    const { p, run, wait, tick } = enter(side);
    run(0, 68.84);
    p.use();
    p.pitch = -1.37;
    wait(2.3);
    p.capture = () => print;
    p.toss();
    const w = p.walk;
    assert.equal(w.goodbyeSide(p), 0);
    p.pitch = 0;
    wait(1.6);
    const turn = () => Math.atan2(w.lin.x - p.x, w.lin.z - p.z);
    p.yaw = turn() + side * 2.28;
    assert.equal(w.goodbyeSide(p), side);
    p.story.togglePhone(p);
    assert.equal(w.goodbyeSide(p), 0);
    p.story.togglePhone(p);
    p.yaw = turn();
    assert.equal(w.goodbyeSide(p), 0);
    assert.equal(p.nearby?.kind, "wave");
    assert.equal(w.farewell, 0);
    if (side > 0) p.use();
    else {
      // Time the limit from the gesture, not the instant the shutter
      // closes. A very early glance can precede the player's own reply.
      for (let i = 0; i < 60 * 20 && w.waveTime <= 7; i++) tick();
      assert(w.waveTime > 7 && w.waveTime < 7.06);
      assert(!w.responded && !w.farewell);
      // Past her initial wave, looking back alone still does nothing.
      p.yaw = turn();
      assert.equal(p.nearby?.kind, "wave");
      p.use();
    }
    assert(w.responded && w.farewell > 0);
    const { yaw } = p;
    wait(0.68);
    assert.equal(p.yaw, yaw);
    assert.notEqual(p.nearby?.kind, "wave");
    const left = w.farewell;
    p.use();
    assert.equal(w.farewell, left);
    wait(2);
    assert.equal(w.farewell, 0);
    assert.notEqual(p.nearby?.kind, "wave");
    p.yaw = turn() + side * 2.28;
    assert.equal(w.goodbyeSide(p), 0);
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
      assert(!p.walk.responded && !p.walk.farewell);
    }
    const replies = spoken.filter(id => ["ourPicture", "twoShoes", "otherWay"].includes(id));
    assert.deepEqual(replies, wave ? ["ourPicture", "twoShoes", "otherWay"] : ["ourPicture", "twoShoes"]);
  }

  // Returning mid-invitation offers a fresh press, never a repeated spoken
  // question or an unsolicited exposure. Rehearsals use a separate slot.
  // A late question can still be in progress at the instant the station
  // save changes from the two plates to the far side of the turnstile.
  for (const hz of [30, 60]) for (const current of [true, false]) {
    const ask = current ? "gateBoundary" : "seeYou";
    const answer = current ? "gateReply" : "myReply";
    for (const stop of ["continuous", "question", "answer", "phone", "leave"]) {
      const seed = city(2);
      if (current) seed.dream.meetings = ["proof", "offered", "returned"];
      seed.dream.nextGreeting = "seeYou";
      let game = read(seed);
      const heard = [];
      const flow = (seconds, done = () => false) => {
        for (let k = 0; k < hz * seconds && !done(); k++) {
          const before = game.story.line;
          game.tick(1 / hz);
          if (game.story.line && before !== game.story.line) heard.push(game.story.line.id);
        }
      };
      const dash = (x, z) => {
        game.keys.add("KeyW");
        game.keys.add("ShiftLeft");
        const near = () => Math.hypot(x - game.x, z - game.z) < 0.09;
        flow(5, () => {
          game.yaw = Math.atan2(x - game.x, z - game.z);
          return near();
        });
        game.keys.clear();
        assert(near());
      };
      dash(0, 55.2);
      flow(2);
      dash(-5, 60);
      flow(4, () => game.pressure.every(Boolean));
      assert(game.pressure.every(Boolean));
      dash(0, 65.52);
      dash(0, 68.84);
      assert(game.together && game.stage === 3);
      assert.equal(game.story.line?.id, ask);
      assert.equal(game.saved.dream.nextGreeting, "seeYou");
      if (stop === "leave") {
        dash(0, 70.38);
        flow(12);
        assert(!heard.includes("ourPicture"));
        assert(!heard.includes(answer));
        const stale = city(3);
        stale.dream.nextGreeting = "myReply";
        const gone = read(stale);
        assert(!gone.together);
        assert.equal(gone.story.snapshot().nextGreeting, null);
        assert(!gone.story.openingVoice);
        continue;
      }
      if (stop === "phone") {
        game.story.togglePhone(game);
        flow(5);
        assert.equal(game.story.line, null);
        game.story.togglePhone(game);
      }
      if (stop === "answer") {
        flow(7, () => game.story.line?.id === answer);
        assert.equal(game.story.line?.id, answer);
        assert.equal(game.saved.dream.nextGreeting, "myReply");
      }
      if (stop === "question" || stop === "answer") {
        game = read();
        assert(game.together);
        assert.equal(game.story.openingVoice, stop === "answer" ? answer : ask);
        heard.length = 0;
      }
      flow(18);
      const expected = [answer, "ourPicture"];
      if (stop !== "answer") expected.unshift(ask);
      assert.deepEqual(heard.filter(id => id !== "yourSide"), expected, [hz, current, stop].join("/"));
      assert.equal(game.story.snapshot().nextGreeting, null);
      assert.equal(game.nearby?.kind, "keep");
      game.save();
      game = read();
      heard.length = 0;
      flow(12);
      assert.deepEqual(heard, []);
    }
  }

  // A fast shutter while Lin is still speaking must not make Zhou skip
  // his answer and tell her to send the photo instead.
  for (const hz of [30, 60, 120]) for (const current of [true, false]) for (const early of [false, true]) {
    const ask = current ? "gateBoundary" : "seeYou";
    const answer = current ? "gateReply" : "myReply";
    const seed = city(3, { walk: { seen: true, photo: false, supper: false, misses: 0, atGate: true, invited: false } });
    if (current) seed.dream.meetings = ["proof", "offered", "returned"];
    seed.dream.nextGreeting = "seeYou";
    const p = read(seed);
    const heard = [];
    const tick = seconds => {
      for (let j = 0; j < hz * seconds; j++) {
        const before = p.story.line;
        p.tick(1 / hz);
        if (p.story.line && p.story.line !== before) heard.push(p.story.line.id);
      }
    };
    tick(0.21);
    assert.equal(p.story.line?.id, ask);
    assert.equal(p.nearby?.kind, "keep");
    p.use();
    p.pitch = -1.37;
    tick(1.5);
    assert(p.walk.ready(p));
    p.capture = () => print;
    p.toss();
    assert.equal(p.walk.story.print, print);
    assert(!p.saved.walk.atGate);
    tick(0.8);
    if (early) p.pitch = 0; // Look up while she is still talking, without turning.
    tick(16.2);
    assert.deepEqual(heard.slice(0, 3), [ask, answer, "twoShoes"]);
    assert.equal(heard[3], current ? "platformGoodbye" : "otherWay");
    if (early) {
      assert(p.walk.waveTime < p.walk.goodbye);
      assert(p.walk.goodbyeSide(p) > 0);
    }
    assert(!heard.includes("ourPicture"));
    assert(!read().together);
  }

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
