const assert = require("node:assert/strict");

module.exports = (api) => {
  const { firstWave, replyWave, replyDuration, cast, attire, Vector3 } = api;
  // The first wave belongs to Lin. Her response belongs to the player,
  // even when the dialogue has delayed the start of the first wave.
  for (const hz of [30, 60, 120]) {
    for (const when of [0, 0.35, 1.2, 2.98, 3.13, 3.35, 3.67, 5, 10]) {
      let lift = firstWave(when);
      for (let i = 0; i < replyDuration * hz; i++) {
        const t = i / hz;
        const wave = replyWave(when + t, replyDuration - t);
        const next = Math.max(firstWave(when + t), wave.lift);
        assert(Math.abs(next - lift) <= 4.51 / hz);
        if (t < 1.95) assert(next >= lift - 1e-6);
        if (t < 0.32 || t >= 1.21) assert.equal(wave.nod, 0);
        if (t < 0.82 || t >= 1.93) assert(!wave.sway);
        lift = next;
      }
      assert.equal(replyWave(when + replyDuration, 0), undefined);
    }
  }
  // Compare the same skeletal pose at the same absolute time. Her first
  // wave has already reached full height in both takes.
  const figure = cast("date");
  for (let look = 0; look < attire.length; look++) {
    const pose = (elapsed, reply) => {
      const time = 1.1 + elapsed;
      figure.update({
        look,
        time,
        distance: 2,
        speak: 1,
        reach: firstWave(time),
        waveReply: reply ? replyWave(time, replyDuration - elapsed) : undefined,
      });
      const location = joint => joint.getWorldPosition(new Vector3());
      return { hand: location(figure.palm), bag: location(figure.leftHand), pitch: figure.head.rotation.x };
    };
    const nod = pose(0.69, true).pitch - pose(0.69, false).pitch;
    assert(nod > 0.13 && nod < 0.18);
    const swing = [1.12, 1.55].map(t => {
      const a = pose(t, false);
      const b = pose(t, true);
      assert(a.bag.distanceTo(b.bag) < 0.0001);
      return b.hand.x - a.hand.x;
    });
    assert(swing[0] > 0.023 && swing[1] < -0.023, String(swing));
    for (const t of [0, 2.05, 2.7]) {
      const a = pose(t, true);
      const b = pose(t, false);
      assert(a.hand.distanceTo(b.hand) < 0.0001);
      assert.equal(a.pitch, b.pitch);
    }
  }
  console.log("Station wave reply passed at three rates and across", attire.length, "outfits");

  const { Walker, angleDelta, facing, herTrain, walkToTrain } = api;
  let routes = 0;
  for (const hz of [25, 30, 60, 120]) for (const yaw of [2.062, -1.57, 0, 1.57, 3.14, -0.84]) {
    for (const start of [{ x: -1.537, z: 69.823 }, { x: -9.41, z: 70.39 }]) {
      const lin = new Walker({ ...start, yaw });
      let backslide = 0;
      let steps = 0;
      let speed = 0;
      for (let i = 0; i < hz * 8.5; i++) {
        const before = { x: lin.x, z: lin.z, yaw: lin.yaw };
        if (walkToTrain(lin, 1 / hz)) steps++;
        const delta = Math.hypot(lin.x - before.x, lin.z - before.z);
        speed = Math.max(speed, delta * hz);
        if (Math.cos(facing(before, lin) - lin.yaw) < 0) backslide += delta;
        assert(Math.abs(angleDelta(lin.yaw - before.yaw)) * hz < 4.64);
      }
      assert(speed > 1.75 && speed < 1.89 && backslide < 0.012);
      assert(Math.hypot(lin.x - herTrain.x, lin.z - herTrain.z) < 0.22);
      assert(lin.walk < 0.001 && steps >= 5 && steps < 20);
      routes++;
    }
  }
  console.log("Station turn, gait, footsteps and arrival passed", routes);
};
