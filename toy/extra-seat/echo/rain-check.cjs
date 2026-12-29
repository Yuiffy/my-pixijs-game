const assert = require("node:assert/strict");

// Only the umbrella that stopped the last exposure earns the wet shoulder
// line. All routes start on the same street; no teleport, forced focus or AI.
module.exports = ({ read, city, gates, streetTurn }) => {
  // The ordinary walking route used to show red and drop the very first
  // keypress at the station if the player covered the last shop on cue.
  // Tap exactly once per alert. Never retry while a frame stays red.
  for (const hz of [30, 60, 120]) for (const lag of [0, 0.35, 0.82, 1.08]) {
    const p = read(city(1, {
      open: [true, false, false],
      walk: { seen: true, misses: 0, photo: false, supper: false },
    }));
    const w = p.walk;
    let sinceRed = -1;
    let protectedDoor = false;
    p.keys.add("KeyW");
    for (let i = 0; i < hz * 24 && !w.alarm && p.stage === 1; i++) {
      const next = gates[1].open ? { x: 0, z: 53.8 } : streetTurn(p);
      p.yaw = Math.atan2(next.x - p.x, next.z - p.z);
      if (!w.focus) sinceRed = -1;
      if (w.duckNow && sinceRed < 0) {
        assert(p.canShield && w.canLower);
        if (w.finale) {
          assert.equal(w.grip, 1, "Lin has taken the handle before the exposure");
          assert.equal(w.cameras[7].pan, 0, "the near left phone stays on the player");
          assert(w.cameras.slice(8).every(c => !c.watching || c.pan > 0.97), "late pan to Lin");
        }
        assert(w.focus < 0.52, "the latch left too little time to respond");
        sinceRed = i;
      }
      if (sinceRed >= 0 && i - sinceRed === Math.ceil(lag * hz)) {
        w.hide(p);
        assert(w.covered);
        if (w.finale) protectedDoor = true;
      }
      p.tick(1 / hz);
    }
    if (lag > 1) assert(w.alarm && !protectedDoor);
    else assert(protectedDoor && gates[1].open && p.stage === 2 && !w.alarm);
  }
  // When the player backs away from the latch in the middle of a shot,
  // the right phone is dead ahead. Its wrist must not snap back in a frame.
  for (const hz of [30, 60, 120]) {
    const p = read(city(1, {
      open: [true, false, false],
      walk: { seen: true, misses: 0, photo: false, supper: false },
    }));
    const w = p.walk;
    let backing = false;
    let released = false;
    const right = w.cameras[8];
    for (let i = 0; i < hz * 18 && !w.alarm; i++) {
      if (!w.finale && !backing) {
        const next = streetTurn(p);
        p.yaw = Math.atan2(next.x - p.x, next.z - p.z);
        p.keys.add("KeyW");
        if (w.duckNow) w.hide(p);
      } else {
        p.keys.delete("KeyW");
        if (w.focus > 0.33 && !backing) {
          backing = true;
          p.yaw = Math.PI / 4;
          for (const key of ["ShiftLeft", "KeyA", "KeyS"]) p.keys.add(key);
        }
      }
      if (backing && w.duckNow) w.hide(p);
      const before = right.pan;
      p.tick(1 / hz);
      assert(Math.abs(right.pan - before) * hz < 3.2);
      if (backing && !w.finale) {
        if (!released) assert(right.pan > 0.6);
        released = true;
        if (!right.pan) break;
      }
    }
    assert(released && !w.alarm && !right.pan);
  }
  function enter(save) {
    const data = save ?? city(1);
    if (!save) data.dream.meetings = ["proof", "offered", "returned"];
    const p = read(data);
    const { walk: w, story: s } = p;
    assert(p.stage === 1 && p.pair && gates[1].open === !!save);
    const spoken = [];
    const until = (done, update = () => {}) => {
      for (let i = 0; i < 900 && !done(); i++) {
        update();
        const old = s.line;
        p.tick(1 / 60);
        if (s.line && old !== s.line) {
          spoken.push(s.line.id);
          if (s.line.id === "safeNow") assert(!s.phone && p.z > 46 && p.z <= 51);
        }
        assert(!w.alarm && p.mode === "play");
      }
      assert(done(), JSON.stringify({ x: p.x, z: p.z, spoken }));
    };
    const wait = seconds => {
      const end = p.clock + seconds;
      until(() => p.clock >= end - 1e-6);
    };
    const face = (x, z, pitch = -0.08) => { p.yaw = Math.atan2(x - p.x, z - p.z); p.pitch = pitch; };
    const run = (x, z) => {
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      until(() => Math.hypot(x - p.x, z - p.z) < 0.083, () => face(x, z));
      p.keys.clear();
    };
    const coin = (x, z, pitch) => { face(x, z, pitch); p.toss(); };
    const street = (meal = false) => {
      run(0, 31.2);
      if (!gates[1].open) coin(4.2, 30.18);
      if (meal) {
        run(4.9, 31.5);
        run(8, 31.5);
        run(8, 37);
        run(8.74, 38.24);
        face(10.36, 39.34);
        p.use();
        assert(w.sitDown);
        wait(9);
        p.use();
        run(8, 38);
        run(8, 42.55);
        coin(2, 42.5, -0.21); // Keep Lin's one assist for the door.
      } else {
        run(2.35, 33.3);
        run(2.35, 39.86);
      }
      run(0, 42.62);
      until(() => gates[1].open || w.finale);
      assert.equal(w.deflected, 0);
    };
    const hear = () => spoken.filter(id => id === "safeNow").length;
    return { p, w, s, street, run, wait, coin, until, hear };
  }

  let manual;
  for (const route of ["hand", "lin", "coin", "retreat"]) {
    const { p, w, street, run, wait, coin, until, hear } = enter();
    street(route === "lin");
    const duck = () => { if (w.focus > 0.57 && w.canLower) w.hide(p); };
    if (route === "retreat") {
      // Step out of latch range on the very frame the flash goes off.
      run(0, 40.14);
      let last = 0;
      until(() => w.focus > 0.95 && w.focus + (w.focus - last) >= 1, () => { last = w.focus; duck(); });
      run(0, 40.06);
      assert(w.deflected === 1 && !w.finale && !gates[1].open);
      run(0, 42.62);
      until(() => w.finale);
    }
    if (route === "coin" || route === "retreat") coin(4.2, 43.82);
    until(() => gates[1].open, route === "hand" ? duck : undefined);
    assert.equal(w.savedByLin, route === "lin");
    assert.equal(w.deflected, route === "coin" ? 0 : 1);
    assert.equal(!!p.saved.walk.heldForLin, route === "hand");
    if (route === "hand") manual = p.saved;
    run(0, 47);
    wait(8);
    assert.equal(hear(), Number(route === "hand"), route);
    assert(!p.saved.walk.heldForLin);
  }

  // Reopen the same save twice. Reading a message delays the aside, but
  // closing the phone on the first frame past the steps must not start it.
  for (const rush of [false, true]) {
    const { p, s, street, run, wait, until, hear } = enter(manual);
    street();
    s.togglePhone(p);
    run(0, 47);
    wait(1);
    assert(s.phone && !hear() && p.saved.walk.heldForLin);
    if (rush) {
      p.yaw = 0;
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      let last = p.z;
      until(() => p.z + (p.z - last) > 51, () => { last = p.z; });
      assert.equal(p.stage, 1);
    }
    s.togglePhone(p);
    if (rush) {
      run(0, 55.42);
      assert.equal(p.stage, 2);
    } else {
      until(() => s.line?.id === "safeNow");
      s.replay(p);
      assert.equal(s.line?.id, "safeNow");
    }
    wait(8);
    assert.equal(hear(), Number(!rush));
    assert(!p.saved.walk.heldForLin);
    if (!rush) {
      const after = enter(p.saved);
      after.street();
      after.run(0, 47);
      after.wait(8);
      assert(!after.hear());
    }
  }
};
