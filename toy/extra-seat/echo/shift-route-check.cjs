const assert = require("node:assert/strict");

module.exports = ({ read, city, extraHUD, shifts, shiftDisplay, dist }) => {
  // Start at opposite ends of the refrigerator and follow only the current
  // observation marker, never the scripted path that the level designer took.
  function meal(hz, dx, detour = false) {
    const p = read(city(5));
    Object.assign(p, { x: -19.73 + dx, z: 115.93, yaw: Math.atan2(-dx, -0.64), listening: true });
    const wait = t => { for (let i = 0; i < t * hz; i++) p.tick(1 / hz); };
    const use = (label) => {
      assert.equal(p.nearby?.label, label);
      p.use();
    };
    const follow = (arrived) => {
      const last = [];
      for (let i = 0; i < 20 * hz && !arrived(); i++) {
        let point;
        extraHUD(p, (target, y, icon, name) => {
          point = target;
          if (last.at(-1) !== name) last.push(name);
        }, { help: "", info: "" });
        if (!point) break;
        p.yaw = Math.atan2(point.x - p.x, point.z - p.z);
        p.keys.add("KeyW");
        p.tick(1 / hz);
      }
      p.keys.clear();
      assert(arrived(), [p.x, p.z, p.side.lunch, last].join("/"));
      return last;
    };
    wait(0.4);
    use("取出便当");
    if (detour) Object.assign(p, { x: -12, z: 121 });
    const out = follow(() => p.nearby?.label === "热饭");
    if (detour) assert(out.some(label => label.includes("茶水间")));
    use("热饭");
    wait(6.2);
    use("端走便当");
    if (detour) Object.assign(p, { x: -15.6, z: 120 });
    const back = follow(() => dist(p, shifts[0][1]) < 1.32);
    assert.equal(back[0], detour ? "茶水间门口" : "靠窗过道");
    wait(0.45);
    assert(p.side.fed && p.side.occupies(0, 1));
    assert(read().side.fed);
  }

  function steps(hz, room, release) {
    const p = read(city(5 + room));
    const dt = 1 / hz;
    let lost = 0;
    p.sound = id => { if (id === "padOff") lost++; };
    const wait = t => { for (let i = 0; i < t * hz; i++) p.tick(dt); };
    const go = q => {
      p.keys.add("KeyW");
      p.yaw = Math.atan2(q.x - p.x, q.z - p.z);
      for (let i = 0; i < 16 * hz && dist(p, q) > 1.4 * dt; i++) p.tick(dt);
      p.keys.clear();
      assert(dist(p, q) < 0.1);
    };
    go({ x: 0, z: room ? 135 : 121 });
    wait(6);
    for (const pad of shiftDisplay[room]) {
      go(shifts[room][pad]);
      p.listening = true;
      wait(1);
      if (!p.echoes.open[room] && !p.story.line) {
        const hints = {};
        extraHUD(p, () => {}, hints);
        assert.match(hints.help || "", /松开/);
      }
      if (release) p.listening = false;
    }
    wait(1);
    assert.equal(p.echoes.open[room], release, [hz, room, release].join("/"));
    if (!release) assert(lost > 0);
  }

  // The pace reminder and the spare marker use different parts of the HUD.
  // Standing still to listen must not hide a relative or the pantry.
  function marker(room) {
    const p = read(city(5 + room));
    const pad = shifts[room][room ? 2 : 1];
    Object.assign(p, { x: pad.x, z: pad.z, yaw: room ? Math.atan2(3.97, -0.61) : -2 });
    for (let i = 0; i < 6 * 60; i++) p.tick(1 / 60);
    p.listening = true;
    for (let i = 0; i < 16; i++) p.tick(1 / 60);
    const labels = [];
    const hints = {};
    extraHUD(p, (target, y, icon, name) => labels.push(name), hints);
    assert.match(hints.help || "", /松开/);
    assert.deepEqual(labels, [room ? "留的汤" : "茶水间"]);
  }

  // Look directly at the duvet or its illuminated seam, including from
  // the far side of the bed. Keep the original approach from star five.
  function nursery() {
    const p = read(city(6));
    p.side.carried = true;
    p.side.lullaby = 5;
    for (const [x, z, tx, tz] of [
      [23.46, 140.77, 23.816, 141.85], [24.98, 140.77, 24.696, 141.85],
      [23.46, 140.22, 24.21, 140.51], [23.12, 142.96, 24.08, 141.85],
      [25.05, 142.96, 24.696, 141.85],
    ]) {
      Object.assign(p, { x, z, yaw: Math.atan2(tx - x, tz - z) });
      assert.equal(p.nearby?.label, "盖好小被子", [x, z].join("/"));
    }
    p.use();
    assert(p.side.rested && !p.side.carried);
    assert(read().side.rested);
  }

  function tape() {
    const p = read(city(4));
    p.side.hook = 1;
    Object.assign(p, { x: 25.66, z: 105.04, yaw: Math.PI });
    p.tick(1 / 60);
    assert.equal(p.nearby?.label, "扣到墙角");
    p.use();
    assert.equal(p.side.hook, 2);
    Object.assign(p, { x: 25.66, z: 95.81 });
    p.tick(1 / 60);
    assert(p.side.tension > 1);
    assert.notEqual(p.nearby?.activity, "measure");
  }

  nursery();
  tape();
  marker(0);
  marker(1);
  for (const hz of [30, 60, 120]) {
    meal(hz, 0, true);
    for (const dx of [0, -0.98, 0.98]) meal(hz, dx);
    for (const room of [0, 1]) {
      steps(hz, room, true);
      steps(hz, room, false);
    }
  }
};
