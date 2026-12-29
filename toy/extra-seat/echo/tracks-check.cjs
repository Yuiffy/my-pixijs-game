const assert = require("node:assert/strict");

module.exports = ({ read, city, waitHere }) => {
  for (const stage of [5, 6]) {
    // A checked-in stand-in remains visible past the recording loop,
    // even after the door has opened and the list of prints is clear.
    const actor = read(city(stage));
    const post = stage === 5 ? 9 : 10;
    actor.z = stage === 5 ? 121 : 135;
    actor.x = post;
    actor.side.visit[stage === 5 ? "office" : "overtime"] = true;
    waitHere(actor, 73);
    actor.x -= 3.42;
    actor.yaw = Math.PI / 2;
    actor.pitch = -0.2;
    actor.listening = true;
    for (const frames of [100, 209, 368]) {
      waitHere(actor, frames);
      assert(actor.side.visit.shadow > 0.9);
      assert(!actor.showCoinArc, "Keep the double's face clear");
      actor.pitch = -1.26;
      assert(actor.showCoinArc);
      actor.pitch = -0.2;
      actor.yaw = -Math.PI / 2;
      assert(actor.showCoinArc);
      actor.yaw = Math.PI / 2;
    }
    actor.echoes.open[stage - 5] = true;
    waitHere(actor, 4);
    assert(!actor.showCoinArc);
    actor.save();
    const again = read();
    Object.assign(again, { x: actor.x, z: actor.z, pitch: -0.2, yaw: actor.yaw, listening: true });
    waitHere(again, 25);
    assert(!again.showCoinArc);
    for (const action of ["walk", "run", "crouch", "phone"]) {
      const g = read(city(stage));
      g.x = -2;
      g.z = stage === 5 ? 121 : 135;
      g.yaw = Math.PI / 2;
      const heard = [];
      g.sound = (kind, at) => {
        if (kind !== "softStep" && kind !== "dragStep") return;
        const age = g.clock - at.time;
        assert.equal(kind, age < 12 ? "softStep" : "dragStep");
        assert(age >= 6 && (age < 6.05 || (stage === 6 && age >= 12 && age < 12.05)));
        assert(g.echoes.copies.some(q => Math.hypot(q.x - at.x, q.z - at.z) < 0.19));
        heard.push(age);
      };
      waitHere(g, 240);
      assert.equal(g.echoes.tracks.prints.length, 0);
      if (action === "crouch") g.keys.add("KeyC");
      if (action === "run") g.keys.add("ShiftLeft");
      g.keys.add("KeyW");
      waitHere(g, action === "run" ? 60 : action === "crouch" ? 218 : 104);
      g.keys.clear();
      const steps = g.echoes.tracks.prints;
      assert(steps.length > 4);
      steps.forEach((v, i) => {
        assert(g.echoes.record.some(q => q.time === v.time && q.x === v.x && q.z === v.z));
        if (i) assert.equal(v.side, -steps[i - 1].side);
        assert.equal(v.low, action === "crouch");
      });

      const paused = g.clock;
      const marks = steps.length;
      g.mode = "pause";
      waitHere(g, 180);
      assert.equal(g.clock, paused);
      assert.equal(steps.length, marks);
      g.mode = "play";
      g.listening = true;
      g.story.phone = action === "phone";
      g.yaw = -Math.PI / 2;
      g.pitch = -0.45;
      waitHere(g, Math.ceil((steps[0].time + 6.1 - g.clock) * 60));
      if (!g.story.phone) {
        const sneak = g.echoes.copies[0]?.sneak;
        assert(action === "crouch" ? sneak > 0.93 : sneak < 0.07, "A low step is a crouch, never a seated figure");
        assert(!g.showCoinArc, "listen to a walker without throwing dots across their back");
        g.pitch = -1.34;
        assert(g.showCoinArc, "still able to aim at the ground");
        g.pitch = -0.45;
      }
      g.save();
      assert(!JSON.stringify(g.saved).includes("prints"));
      const resumed = read();
      assert.equal(resumed.echoes.tracks.prints.length, 0);
      waitHere(g, 900);
      assert.equal(g.echoes.tracks.prints.length, 0);
      if (action === "walk" || action === "run") {
        assert(heard.some(t => t < 7));
        assert.equal(heard.some(t => t >= 12), stage === 6);
      } else assert.equal(heard.length, 0);
    }
  }
};
