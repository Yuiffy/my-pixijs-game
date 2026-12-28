const assert = require("node:assert/strict");

// The reticle stays on the panel while walking up to the door. The handle
// falls out of the frame before a normal hold has time to complete.
module.exports = ({ read, city }) => {
  for (const hz of [30, 60]) {
    const start = (x, sprint) => {
      const p = read(city(7, { years: { address: 1, past: ["sat", "sat"] } }));
      const a = p.years;
      const wait = seconds => {
        for (let i = 0; i < Math.round(hz * seconds); i++) p.tick(1 / hz);
      };
      wait(1);
      p.x = x;
      p.yaw = Math.PI;
      assert.equal(a.near?.id, "door");
      if (sprint) p.keys.add("ShiftLeft");
      p.keys.add("KeyW");
      p.keys.add("KeyE");
      a.beginPress();
      return { p, a, wait };
    };
    for (const x of [-0.35, 0, 0.35]) {
      for (const sprint of [false, true]) {
        const { p, a, wait } = start(x, sprint);
        wait(0.55);
        assert(p.z < -2.91 && a.held > 0.6 && !a.door);
        wait(0.4);
        assert(a.door && !a.closing);
        wait(0.75);
        assert.equal(a.closing, "left");
      }
    }
    const { p, a, wait } = start(0, true);
    wait(0.43);
    p.yaw = 0;
    wait(0.06);
    assert(!a.holding && !a.held);
    p.yaw = Math.PI;
    wait(1);
    assert(!a.door);
    p.keys.delete("KeyE");
    a.release();
    p.keys.add("KeyE");
    a.beginPress();
    wait(1.23);
    assert(a.door && !a.closing);
    p.keys.delete("KeyW");
    p.keys.add("KeyS");
    wait(0.44);
    assert(p.z > -1.8 && !a.closing && !a.ending);
    const wall = start(-0.35, false);
    wall.p.x = -0.85;
    wall.p.z = -3.04;
    assert.notEqual(wall.a.near?.id, "door");
    wall.wait(1.2);
    assert(!wall.a.door);
  }
};
