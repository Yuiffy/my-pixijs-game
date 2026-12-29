const assert = require("node:assert/strict");

module.exports = ({ read, city, streetTurn, supperPoint, seesTable, clear, dist, gates }) => {
  // Follow the next actual marker from the stairs, a shop or either lane.
  for (const supper of [true, false]) {
    for (const x of [-13.76, -8, -2.46, 0, 2.46, 7.06, 8, 8.84, 13.76]) {
      for (const z of [24.57, 28.17, 30.34, 32.46, 33.6, 34.93, 37, 39.85, 42.1]) {
        if ((!clear(x, z)) || (z < 29 && Math.abs(x) > 4.6)) continue;
        const position = { x, z };
        for (let n = 0; n < 300; n++) {
          const q = streetTurn(position, supper);
          if (supper ? seesTable(position) && dist(position, supperPoint) < 2.79 : dist(position, gates[1]) < 3.56) break;
          const f = Math.min(1, 0.16 / dist(position, q));
          position.x += (q.x - position.x) * f;
          position.z += (q.z - position.z) * f;
          assert(n < 299 && clear(position.x, position.z), JSON.stringify({ supper, x, z, position, q }));
        }
      }
    }
  }
  function enter(stage, checkpoint) {
    const data = checkpoint ?? city(stage);
    data.dream.meetings = ["proof", "offered", "returned"];
    const p = read(data);
    const { walk: w, story: s } = p;
    const spoken = [];
    const tick = () => {
      const prior = s.line;
      p.tick(1 / 60);
      if (s.line && prior !== s.line) spoken.push(s.line.id);
    };
    const until = (done, update = () => {}) => {
      for (let i = 0; i < 900 && !done(); i++) {
        update();
        tick();
      }
      assert(done(), JSON.stringify({ stage, x: p.x, z: p.z, spoken }));
    };
    const face = q => { p.yaw = Math.atan2(q.x - p.x, q.z - p.z); p.pitch = -0.104; };
    const run = (x, z, update = () => {}) => {
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      until(() => Math.hypot(p.x - x, p.z - z) < 0.083, () => { face({ x, z }); update(); });
      p.keys.clear();
    };
    const wait = seconds => {
      for (let i = 0; i < 60 * seconds; i++) tick();
    };
    return { p, w, s, run, face, until, wait, spoken };
  }

  function finishReply(id) {
    const p = read();
    for (let i = 0; i < 60; i++) p.tick(1 / 60);
    assert.equal(p.story.line?.id, id);
    p.story.replay(p);
    assert.equal(p.story.line?.id, id);
    for (let i = 0; i < 480 && p.story.line; i++) p.tick(1 / 60);
    assert(!p.story.line && !p.saved.walk.reply);
    const back = read();
    for (let i = 0; i < 90; i++) back.tick(1 / 60);
    assert(!back.story.line);
    back.story.replay(back);
    assert.equal(back.story.line?.id, "three");
  }

  // The table can already be cleared by the time the order finishes.
  {
    const { p, w, s, run, face, until, wait } = enter(1);
    run(0, 31.2);
    run(4.9, 31.5);
    w.hide(p);
    run(8, 31.5);
    run(8, 37);
    run(8.74, 38.24);
    face({ x: 10.36, z: 39.34 });
    p.use();
    until(() => w.seatedGirl > 0.76);
    p.toss();
    until(() => w.tea.waiting);
    p.yaw = 1.166;
    p.pitch = -0.528;
    p.toss();
    until(() => w.tea.responding);
    p.toss();
    wait(0.3);
    p.toss();
    assert(p.saved.walk.signal);
    wait(2);
    assert.notEqual(s.line?.id, "signalTwo");
    p.use();
    assert(!w.sitDown);
    until(() => s.line?.id === "signalTwo");
    assert.equal(p.saved.walk.reply, "signalTwo");
    finishReply("signalTwo");
  }

  for (const retreat of [false, true]) {
    const { p, s, w, run, until, spoken } = enter(1);
    const duck = () => { if (w.focus > 0.54 && w.canLower) w.hide(p); };
    run(0, 27.58);
    assert.equal(s.line?.id, "teaAway");
    run(0, 31.2, duck);
    run(2.35, 33.3, duck);
    run(2.35, 39.86, duck);
    run(0, 42.62, duck);
    until(() => w.finale, duck);
    const { opening } = w;
    run(0, 40.87, duck);
    assert(w.finale && w.opening > opening);
    if (retreat) {
      run(2.4, 39.64, duck);
      assert(!w.finale && !w.opening);
      run(0, 42.62, duck);
    }
    until(() => gates[1].open, duck);
    assert(!w.alarm);
    if (!retreat) assert(spoken.filter(id => id === "holdDoor").length <= 1);
  }

  // Accepting an apology is different from walking past in silence.
  for (const choice of ["silence", "answer", "run", 0, 0.5, 1, 2, 3, 4, 5, 6, 8]) {
    const { p, w, s, run, face, until, wait, spoken } = enter(1);
    run(0, 24.66);
    until(() => w.lockers.waiting, () => face(w.lockers.resident.person));
    face(w.lin);
    assert.equal(p.nearby?.kind, "apologize");
    if (choice !== "silence") p.use();
    run(0, 29.31);
    assert.equal(s.line?.id, "passLook");
    if (choice === "run" || typeof choice === "number") {
      const duck = () => {
        if (w.focus > 0.57 && w.cooldown <= 0) w.hide(p);
      };
      run(0, 31.2, duck);
      run(2.35, 33.3, duck);
      run(2.35, 39.86, duck);
      run(0, 42.62, duck);
      if (typeof choice === "number") {
        // Do not wait under the awning. Cross the chapter boundary while
        // apologising, then reload once after each side of the exchange.
        until(() => gates[1].open, duck);
        wait(choice);
        run(0, 51.71, duck);
        assert.equal(p.stage, 2);
        if (choice > 0) {
          wait(12);
          const apology = spoken.indexOf("passSorry");
          assert(apology >= 0 && spoken[apology + 1] === "passBack", JSON.stringify({ choice, spoken }));
          assert.equal(spoken.filter(id => id === "passBack").length, 1);
          assert(!p.saved.walk.reply);
          continue;
        }
        assert.equal(s.line?.id, "passSorry");
        assert.equal(p.saved.walk.reply, "passSorry");
        const first = p.saved;
        run(0, 55.41);
        until(() => s.line?.id === "passBack");
        assert.equal(p.saved.walk.reply, "passBack");
        const second = p.saved;
        wait(10);
        assert.deepEqual(spoken.filter(id => id.startsWith("pass")), ["passLook", "passSorry", "passBack"]);
        assert(spoken.indexOf("yourSide") > spoken.indexOf("passBack"));
        assert(!p.saved.walk.reply);
        for (const save of [first, second, p.saved]) {
          const after = read(save);
          const replay = [];
          for (let i = 0; i < 750; i++) {
            const old = after.story.line;
            after.tick(1 / 60);
            const { line } = after.story;
            if (line && line !== old && line.id.startsWith("pass")) replay.push(line.id);
          }
          assert.deepEqual(replay, save === first ? ["passSorry", "passBack"] : save === second ? ["passBack"] : []);
          assert(!after.saved.walk.reply);
        }
        // From a restored street checkpoint a sprint can cross the next
        // turnstile before the first line has even finished.
        const fast = enter(2, first);
        fast.run(5, 60);
        fast.until(() => fast.p.pressure.every(Boolean));
        fast.run(0, 65.52);
        fast.run(0, 67.61);
        assert(fast.p.saved.walk.atGate && fast.p.saved.walk.reply);
        const checkpoint = fast.p.saved;
        fast.wait(15);
        assert(!fast.w.story.reply);
        assert.deepEqual(fast.spoken.slice(0, 3), ["passSorry", "passBack", "ourPicture"]);
        const atGate = enter(3, checkpoint);
        atGate.wait(15);
        assert.deepEqual(atGate.spoken.slice(0, 3), ["passSorry", "passBack", "ourPicture"]);
        assert(!atGate.p.saved.walk.reply);
        const leave = enter(3, checkpoint);
        leave.run(0, 70);
        leave.run(14, 70);
        leave.run(14, 75);
        assert.equal(leave.spoken[0], "passSorry");
        assert(!leave.w.story.reply && !leave.p.saved.walk.reply && !leave.p.saved.walk.atGate);
        continue;
      }
      until(() => s.line?.id === "passBack", duck);
      assert(!w.alarm);
      assert.deepEqual(spoken.slice(-3), ["holdDoor", "passSorry", "passBack"]);
    } else if (choice === "answer") {
      until(() => s.line?.id === "passSorry");
      s.replay(p);
      assert.equal(s.line.id, "passSorry");
      until(() => s.line?.id === "passBack");
      assert.equal(p.saved.walk.reply, "passBack");
      finishReply("passBack");
    } else {
      wait(10);
      assert(!p.saved.walk.reply);
      assert.deepEqual(spoken.filter(id => id.startsWith("pass")), ["passLook"]);
    }
  }

  // Turn once to wave, then stop moving the mouse. If Zhou turns away
  // instead, Lin should keep walking to her train.
  for (const stay of [true, false]) {
    const { p, w, s, run, face, until, wait, spoken } = enter(2);
    run(5, 60);
    until(() => p.pressure.every(Boolean));
    run(0, 65.52);
    p.use();
    p.pitch = -1.37;
    until(() => w.ready(p));
    p.capture = () => null;
    p.toss();
    assert(w.framing && !w.story.photo);
    wait(0.05);
    p.capture = () => "data:image/jpeg;base64,/9j/dGVzdA==";
    p.toss();
    assert(!w.framing && w.story.photo);
    wait(0.15);
    p.toss();
    assert(!p.shots.length && p.ammo.every(t => t <= 0));
    wait(0.3);
    if (!stay) {
      p.toss();
      assert.equal(p.shots.length, 1);
    }
    run(0, 70.36);
    until(() => p.nearby?.kind === "wave", () => face(w.lin));
    p.use();
    assert(w.responded);
    if (!stay) p.yaw = 0;
    until(() => s.line?.id === "twoShoes");
    s.replay(p);
    assert.equal(s.line.id, "twoShoes");
    wait(12);
    assert.equal(spoken.filter(id => id === "platformGoodbye").length, Number(stay));
    assert(w.lin.x < -10);
  }
};
