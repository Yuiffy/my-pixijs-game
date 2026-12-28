const assert = require("node:assert/strict");

// Hold the controls through the two continuous thresholds. Right mouse
// drives the same listening state as Q without putting Q in the key set.
module.exports = ({ read, city }) => {
  function approach(chapter) {
    const lift = chapter === "together";
    const p = read(city(0, {
      dream: {
        chapter,
        round: lift ? 2 : 0,
        met: lift,
        umbrella: lift,
        messages: ["home", "one"],
        toasts: [],
      },
    }));
    const s = p.story;
    const until = test => {
      for (let i = 0; i < 720 && !test(); i++) p.tick(1 / 60);
      assert(test(), JSON.stringify([chapter, p.pos(), s.chapter]));
    };
    p.yaw = 0;
    p.pitch = -0.17;
    if (lift) until(() => s.canLeave);
    else {
      p.z = 44.72;
      assert.equal(p.nearby?.kind, "portal");
      p.use();
      until(() => s.progress[1] > 0.86);
    }
    return { p, s, until };
  }
  for (const chapter of ["second", "together"]) {
    for (const input of ["KeyQ", "right", "released"]) {
      const { p, s, until } = approach(chapter);
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      if (input !== "right") p.keys.add("KeyQ");
      else p.keys.add("KeyC");
      p.listening = true;
      until(() => s.transition > 0);
      assert(p.guided && p.focus > 0.98);
      if (input === "released") {
        p.keys.delete("KeyQ");
        p.listening = false;
      }
      until(() => s.chapter !== chapter);
      assert.equal(p.guided, input !== "released");
      assert.equal(p.focus > 0.98, p.guided);
      assert.equal(p.low, input === "right");
      if (p.low) assert(p.eye < 1.01);
      const before = p.z;
      p.tick(1 / 60);
      const speed = input === "released" ? 4.65 : p.low ? 1.27 : 1.56;
      assert(Math.abs((p.z - before) * 60 - speed) < 0.001);

      if (chapter === "together" && input !== "released") {
        assert(!p.showCoinArc, "keep the closed lift clear while listening");
        until(() => s.landing.open > 0.74);
        assert(p.showCoinArc, "the preview returns when the doorway clears");
      }

      p.mode = "fail";
      p.hurt = 0.01;
      p.tick(1 / 60);
      assert(!p.keys.size && !p.listening && !p.focus && !p.sprint && !p.low);
      assert.equal(p.eye, 1.58);
    }
  }

  // Crossing the door just before a footfall must not lose a whole step.
  const { p, s, until } = approach("second");
  const steps = [];
  p.sound = id => { if (id === "run") steps.push(p.stride); };
  p.keys.add("KeyW");
  p.keys.add("ShiftLeft");
  until(() => s.chapter === "date");
  assert(p.sprint);
  until(() => steps.length > 0);
  assert(steps[0] >= 1.42 && steps[0] < 1.5);
};
