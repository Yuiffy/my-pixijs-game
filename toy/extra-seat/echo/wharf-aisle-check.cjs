const assert = require("node:assert/strict");

module.exports = ({ read, nightAt }) => {
  function start(z) {
    const save = nightAt(1);
    Object.assign(save.dream, {
      round: 2,
      hours: { inside: false, kept: [true, false, true] },
      screening: { joined: 2, shown: false, stayed: false },
    });
    const g = read(save);
    assert(g.story.wharf.running);
    Object.assign(g, { x: 380, z, yaw: 0, pitch: 0.28 });
    return g;
  }
  function step(g, frames) {
    while (frames-- > 0) g.tick(1 / 30);
  }

  // The projector still works. The thought can finish over the last frame.
  const machine = start(5.68);
  step(machine, 735);
  assert.equal(machine.story.line?.id, "shoreBench");
  assert(machine.story.wharf.stayed);
  machine.use();
  assert(machine.story.wharf.running);
  step(machine, 660);
  assert(!machine.story.line);

  // In the aisle, duck below the light, stand back up, and join the audience.
  const aisle = start(11.36);
  aisle.keys.add("KeyC");
  step(aisle, 576);
  assert.equal(aisle.story.wharf.shadow.seat, 0);
  aisle.keys.clear();
  step(aisle, 75);
  assert.equal(aisle.story.wharf.shadow.seat, 1);
  assert.equal(aisle.story.line?.id, "shoreBench");
  step(aisle, 90);
  aisle.use();
  assert.equal(aisle.story.wharf.mode, "after");

  // Looking away and closing the phone at the gate must not start this line.
  const leaving = start(11.36);
  leaving.yaw = Math.PI;
  step(leaving, 600);
  assert.equal(leaving.story.wharf.shadow.seat, 0);
  Object.assign(leaving, { yaw: 0, z: 5.68 });
  leaving.story.togglePhone(leaving);
  step(leaving, 42);
  leaving.z = 24;
  leaving.story.togglePhone(leaving);
  step(leaving, 93);
  assert(!leaving.story.line);

  // No question about the old wharf after an entire screening on the phone.
  const busy = start(6.16);
  step(busy, 48);
  busy.story.togglePhone(busy);
  assert(busy.story.phone);
  step(busy, 709);
  busy.story.togglePhone(busy);
  step(busy, 7);
  assert(!busy.story.line);
};
