const assert = require("node:assert/strict");

// Walk into the closed leaves first, then put the reticle on the highlighted
// pull. The old horizontal cone lost both the action prompt and the Q hold.
module.exports = ({ read, city }) => {
  for (const hz of [30, 60]) {
    const approach = (i, offset = 0) => {
      const p = read(city(7));
      const x = (i - 1) * 12;
      const wait = seconds => {
        for (let n = 0; n < Math.round(seconds * hz); n++) p.tick(1 / hz);
      };
      Object.assign(p, { x: x + offset, z: 163.5, yaw: 0, pitch: 0 });
      p.keys.add("KeyW");
      wait(0.55);
      p.keys.clear();
      assert(p.z > 164.53 && p.z < 164.64);
      const look = (yaw, pitch = 0) => {
        p.yaw = yaw;
        p.pitch = pitch;
        p.echoes.meal.listen(p, 1 / hz);
      };
      const target = () => {
        assert.equal(p.echoes.meal.looking, i);
        assert.equal(p.coinTarget()?.b.x, x);
      };
      const none = () => {
        assert.equal(p.echoes.meal.looking, -1);
        assert.equal(p.coinTarget(), null);
      };
      return { p, x, wait, look, target, none };
    };
    for (let i = 0; i < 3; i++) {
      for (const side of [-1, 1]) {
        const { p, wait, look, target, none } = approach(i);
        const dx = side * 0.088;
        const dz = 165 - 0.221 - p.z;
        look(Math.atan2(dx, dz), Math.atan2(1.047 - p.eye, Math.hypot(dx, dz)));
        target();
        p.use();
        assert(!p.echoes.doors.some(Boolean));
        if (side < 0) {
          p.listening = true;
          wait(1.3);
          assert(!p.showCoinArc, "listening should not draw across the handle");
          assert.equal(p.coinTarget()?.index, 7 + i);
          assert(!p.echoes.doors.some(Boolean));
          wait(0.25);
          assert.equal(p.echoes.meal.openedFromInside, i);
          assert(p.ammo.every(v => v <= 0));
        } else {
          p.toss();
          wait(0.42);
          assert.equal(p.echoes.meal.openedFromInside, -1);
          assert(p.ammo.some(v => v > 0));
        }
        assert(p.echoes.doors[i] > 9 && p.echoes.doors.filter(Boolean).length === 1);
        none();
      }
    }

    // The other exit is twelve metres away, almost in line with this stile.
    for (const sign of [-1, 1]) {
      const { p, look, target, wait } = approach(1, -0.2 * sign);
      look(Math.atan2((1.15 + 0.2) * sign, 165 - 0.068 - p.z));
      target();
      p.toss();
      wait(0.94);
      assert(p.echoes.doors[1] > 0 && !p.echoes.doors[0] && !p.echoes.doors[2]);
    }
    const { p, look, target, none } = approach(1, 0.75);
    look(0);
    target();
    look(Math.PI);
    none();
    p.z = 164.27;
    look(0, -1.36);
    none();
    p.z = 165.52;
    look(Math.PI);
    none();
    // The older long-distance assist still works outside the physical panel.
    p.x = 0;
    p.z = 161.1;
    look(0, -0.035);
    target();
    look(0.39);
    assert.equal(p.echoes.meal.looking, 1);
    assert.equal(p.coinTarget(), null);
    look(0.51);
    none();
    p.z = 153.1;
    look(0);
    assert.equal(p.echoes.meal.looking, -1);
    assert.equal(p.coinTarget()?.b.x, 0);
  }
};
