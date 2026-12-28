const assert = require("node:assert/strict");

module.exports = ({ read, city, waitHere }) => {
  for (const stage of [5, 6]) {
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
