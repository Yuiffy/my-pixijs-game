const assert = require("node:assert/strict");

module.exports = ({ read, city }) => {
  function enter(stage) {
    const data = city(stage);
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

  // Accepting an apology is different from walking past in silence.
  for (const choice of ["silence", "answer", "run"]) {
    const { p, w, s, run, face, until, wait, spoken } = enter(1);
    run(0, 24.66);
    until(() => w.lockers.waiting, () => face(w.lockers.resident.person));
    face(w.lin);
    assert.equal(p.nearby?.kind, "apologize");
    if (choice !== "silence") p.use();
    run(0, 29.31);
    assert.equal(s.line?.id, "passLook");
    if (choice === "run") {
      const duck = () => {
        if (w.focus > 0.57 && w.cooldown <= 0) w.hide(p);
      };
      run(0, 31.2, duck);
      run(2.35, 33.3, duck);
      run(2.35, 39.86, duck);
      run(0, 42.62, duck);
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
    p.capture = () => "data:image/jpeg;base64,/9j/dGVzdA==";
    p.toss();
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
