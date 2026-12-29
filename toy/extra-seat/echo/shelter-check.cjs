// Take a real route round both of the closed shop fronts. Throwing a coin,
// dropping into a crouch and staying out of sight must not be a death sentence.
const assert = require("node:assert/strict");

module.exports = function shelter({ Play, dist, clear, visible }) {
  for (const hz of [30, 60, 120]) for (const side of [-1, 1]) {
    const g = new Play();
    const s = g.story;
    s.restore({ chapter: "date", round: 0, retry: 0, messages: ["one"], meetings: ["proof", "offered", "returned"] });
    g.reset();
    const lead = s.shades[0];
    const spot = () => [hz, side, g.x, g.z, s.chaseTime].join("/");
    const step = () => {
      g.tick(1 / hz);
      assert.equal(g.mode, "play", spot());
      assert(clear(g.x, g.z), spot());
    };
    const wait = (t) => { for (let i = 0; i < t * hz; i++) step(); };
    const walk = (offset, z, key) => {
      const x = 220 + side * offset;
      g.keys.clear();
      g.keys.add("KeyW");
      if (key) g.keys.add(key);
      const tolerance = (key === "ShiftLeft" ? 2.4 : 1.4) / hz;
      for (let i = 0; dist(g, { x, z }) > tolerance; i++) {
        assert(i < 8 * hz, `stuck ${spot()}`);
        g.yaw = Math.atan2(x - g.x, z - g.z);
        g.pitch = 0;
        step();
      }
      g.keys.delete("KeyW");
    };
    wait(1.12);
    walk(0, 10.95);
    assert(s.chase);
    g.yaw = 0;
    g.pitch = -0.078;
    g.toss();
    wait(0.25);
    walk(0, 14, "ShiftLeft");
    walk(19.5, 14, "ShiftLeft");
    walk(19.5, 17.5, "ShiftLeft");
    walk(19.5, 23.45);
    const last = { ...lead.attention };
    walk(14.5, 23.45, "KeyC");
    assert(!visible(g, lead, 0.07, 0.63));
    wait(5);
    assert(dist(lead.attention, last) < 0.06, spot());
    assert(dist(lead, last) < 0.31 && lead.stalled === 0, spot());
    assert(lead.search > 0.98 && lead.walk < 0.02);
    // Stay low and step out from behind the wall. Until the first clear
    // frame even a moving player is hidden, then the chase resumes.
    g.yaw = side * (Math.PI / 2);
    g.keys.add("KeyW");
    let hidden = 0;
    for (; hidden < 2 * hz; hidden++) {
      step();
      if (dist(lead.attention, g) < 0.01) break;
      assert(dist(lead.attention, last) < 0.06, spot());
    }
    assert(hidden > hz * 0.7 && hidden < hz * 1.5, spot());
    assert(visible(g, lead, 0.07, 0.63));
    g.keys.clear();
    wait(0.26);
    assert(lead.search < 0.05 && lead.walk > 0.4, spot());
  }
};
