const assert = require("node:assert/strict");

// The showroom is still reachable behind the open office gate. Picking up
// a missing drawing there must not change a conversation at the banquet.
module.exports = ({ read, city, shifts }) => {
  const guests = [
    [2, 2, 2.32, "yrPickFish", "yrDoorFrame", "同事", "爸", "yrPinned"],
    [5, 2, -2.32, "yrHotSoup", "yrBoots", "同事", "妈", "yrSavedBoots"],
    [1, 1, 8.36, "yrRaiseCup", "yrRaiseCup", "表妹"],
    [4, 1, -8.36, "yrOfferHelp", "yrOfferHelp", "表弟"],
  ];
  for (const [chair, pad, x, plain, shown, contact, parent, reminder] of guests) {
    for (const drawing of [false, true]) {
      const start = read(city(6, {
        homecoming: { past: ["sat", "spoke"] },
        side: { visit: { drawing } },
      }));
      Object.assign(start, shifts[1][pad], { yaw: parent ? 0 : Math.PI });
      start.tick(1 / 30);
      Object.assign(start, { x, z: 141.39, yaw: Math.sign(x) * (parent ? 1 : -1) * (Math.PI / 2) });
      assert.equal(start.nearby?.activity, "cup");
      assert.equal(start.nearby.index, chair);
      const action = parent ? drawing ? `给${parent}看蜡笔画` : `接过${parent}递的汤` : `和${contact}碰杯`;
      assert.equal(start.nearby.label, action);
      start.use();
      const stamp = start.saved;
      const response = drawing ? shown : plain;
      assert.equal(stamp.side.visit.tookSoup, parent && !drawing ? true : undefined);
      // R during the hand-off should leave the first breath to the guest.
      start.story.replay(start);
      for (let i = 0; i < 36 && !start.story.line; i++) start.tick(1 / 30);
      assert.equal(start.story.line?.id, response);
      for (const legacy of parent && !drawing ? [false, true] : [false]) {
        const seed = JSON.parse(JSON.stringify(stamp));
        if (legacy) delete seed.side.visit.tookSoup;
        const interrupted = read(seed);
        interrupted.tick(1 / 30);
        assert.equal(interrupted.story.line?.id, response);
        interrupted.story.replay(interrupted);
        interrupted.tick(1 / 30);
        assert.equal(interrupted.story.line?.id, response);
        assert(interrupted.side.visit.reply);
        const p = read();
        p.tick(1 / 30);
        assert.equal(p.story.line?.id, response);
        for (let i = 0; i < 210 && p.side.visit.reply; i++) p.tick(1 / 30);
        assert(!p.side.visit.reply);
        p.story.replay(p);
        assert.equal(p.story.line?.id, "three");
        if (!drawing) {
          p.keys.add("KeyW");
          p.yaw = Math.PI;
          for (let i = 0; i < 310 && p.z > 103.6; i++) p.tick(1 / 30);
          p.yaw = -Math.PI / 2;
          for (let i = 0; i < 40; i++) p.tick(1 / 30);
          p.keys.clear();
          p.yaw = 0;
          assert.equal(p.nearby?.activity, "drawing");
          p.use();
        }
        const back = read();
        assert(back.side.visit.drawing);
        assert.equal(back.side.visit.response, response);
        assert(!back.side.visit.reply);
        Object.assign(back, shifts[1][0]);
        assert.equal(back.nearby?.activity, "badge");
        back.use();
        Object.assign(back, shifts[1][3 - pad]);
        back.tick(1 / 30);
        assert(back.echoes.open[1]);
        const next = read();
        assert(next.echoes.open[1]);
        next.z = 169;
        next.tick(1 / 30);
        const home = read();
        assert.equal(home.years.contact, contact);
        assert.equal(home.years.frame().picture, drawing ? parent : undefined);
        assert.equal(home.years.nextVoice, drawing && parent ? reminder : "yrMom04");
      }
    }
  }
  // A pending reply from an older visit cannot lock the phone outside
  // the banquet. That relative is no longer in the room to speak.
  const later = read(city(7, { side: { visit: { helper: 4, pending: true } } }));
  later.story.replay(later);
  assert.equal(later.story.line?.id, "three");

  // Sprint from Dad's chair as soon as the centre pad opens the door.
  // The hand-off is still in progress when the player crosses the sill.
  for (const mode of ["run", "phone", "toast", "reload", "quick"]) {
    const drawing = mode !== "quick";
    const p = read(city(6, {
      keptPrint: true,
      side: { visit: { drawing, excused: true, overtime: true } },
    }));
    Object.assign(p, shifts[1][2], { yaw: 0 });
    p.tick(1 / 30);
    assert(p.echoes.open[1]);
    Object.assign(p, { x: 2.32, z: 142.9, yaw: Math.PI / 2 });
    assert.equal(p.nearby?.label, drawing ? "给爸看蜡笔画" : "接过爸递的汤");
    p.use();
    if (mode === "phone") p.story.togglePhone(p);
    if (mode === "toast") p.story.say(p, "seatAgain");
    p.yaw = Math.atan2(-p.x, 147.26 - p.z);
    p.keys.add("ShiftLeft");
    p.keys.add("KeyW");
    for (let i = 0; i < 40 && p.z < 146.67; i++) p.tick(1 / 30);
    assert.equal(p.stage, 7);
    if (mode === "reload") {
      const next = read();
      next.tick(1 / 30);
      assert.equal(next.story.line?.id, "dinner");
      continue;
    }
    const expected = { run: "yrDoorFrame", quick: "yrPickFish", toast: "seatAgain" };
    assert.equal(p.story.line?.id, expected[mode]);
    for (let i = 0; i < 10; i++) p.tick(1 / 30);
    p.keys.clear();
    if (mode === "phone") p.story.togglePhone(p);
    for (let i = 0; i < 160 && p.story.line?.id !== "dinner"; i++) p.tick(1 / 30);
    assert.equal(p.story.line?.id, "dinner");
    if (mode !== "run" && mode !== "quick") continue;
    assert(!p.side.visit.reply);

    // Take the last step inside while Mom is finishing her call. Crossing
    // the threshold shouldn't restart the audio source or give it to Dad.
    const call = p.story.line;
    p.z = 166.4;
    for (let i = 0; i < 79; i++) p.tick(1 / 30);
    p.z = 169;
    p.tick(1 / 30);
    assert.equal(p.story.line, call);
    assert.equal(p.years.cue.id, "dinner");
    assert.equal(p.years.frame().speaker, "mom");
    assert.equal(p.years.speaking, p.clock - call.start);
    assert(p.years.frame().mouth > 0);
    const first = drawing ? "yrPinned" : "yrMom04";
    assert.equal(p.years.nextVoice, first);
    const entry = p.saved;
    p.keys.add("KeyW");
    p.keys.add("ShiftLeft");
    const door = p.z;
    for (let i = 0; i < 27; i++) p.tick(1 / 30);
    p.keys.clear();
    assert(p.z > door);
    assert.equal(p.story.line, call);
    assert.equal(p.years.frame().mouth, 0);
    if (mode === "quick") {
      p.pitch = -0.59;
      p.yaw = Math.PI / 4;
      assert.equal(p.years.near?.id, "form");
      p.years.beginPress();
      p.years.release();
      assert(p.years.read);
      assert.equal(p.story.line, call);
      assert.equal(p.years.nextVoice, first);
    }
    for (let i = 0; i < 30 && p.years.cue?.id !== first; i++) p.tick(1 / 30);
    assert(p.years.finished("dinner"));
    assert.equal(p.story.line?.id, first);
    assert.equal(p.years.frame().speaker, drawing ? "dad" : "mom");
    if (mode === "quick") {
      for (let i = 0; i < 190 && p.years.cue?.id !== "yrMe15"; i++) p.tick(1 / 30);
      assert(p.years.finished("yrMom04"));
      assert.equal(p.story.line?.id, "yrMe15");
    }
    const resumed = read(entry);
    assert(!resumed.story.line);
    for (let i = 0; i < 16; i++) resumed.tick(1 / 30);
    assert.equal(resumed.story.line?.id, first);
  }
};
