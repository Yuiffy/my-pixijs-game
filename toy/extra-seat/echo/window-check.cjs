// Use the live collision map and Play inputs. No teleports, direct AI calls or graphics.
const assert = require("node:assert/strict");

module.exports = function checkWindows({ Play, clear, dist }) {
  const low = "KeyC";
  const run = "ShiftLeft";
  for (const hz of [30, 60, 120]) {
    const start = (round = 0) => {
      const p = new Play();
      const s = p.story;
      const taps = [];
      s.restore({ chapter: "date", round, retry: 0, messages: ["one"], meetings: ["proof", "offered", "returned"] });
      p.reset();
      const lead = s.shades[0];
      let cloth = 0;
      p.sound = (id, at) => {
        if (id === "paneTap") taps.push({ time: p.clock, x: at.x, z: at.z });
        if (id === "fabric") cloth++;
      };
      function step() {
        p.tick(1 / hz);
        assert(clear(p.x, p.z), `player clipped at ${p.x},${p.z}`);
        for (const q of s.visibleThreats) assert(clear(q.x, q.z, 0.205), "through the window");
      }
      function wait(seconds, ...keys) {
        p.keys.clear();
        for (const key of keys) p.keys.add(key);
        for (let i = 0; i < Math.round(seconds * hz); i++) step();
      }
      function walk(x, z, key) {
        p.keys.clear();
        p.keys.add("KeyW");
        if (key) p.keys.add(key);
        for (let i = 0; dist(p, { x, z }) > (key === run ? 2.4 : 1.4) / hz; i++) {
          assert(i < 8 * hz && p.mode === "play", `${hz} Hz blocked on way to ${x},${z}`);
          p.yaw = Math.atan2(x - p.x, z - p.z);
          step();
        }
      }
      function toss(degrees, pitch = 0) {
        p.yaw = (degrees * Math.PI) / 180;
        p.pitch = pitch;
        const target = p.aim();
        p.toss();
        assert.equal(p.shots.length, 1, "no coin in flight");
        return target;
      }
      wait(1.12);
      if (!round) {
        walk(220, 10.95);
        toss(0, -0.078);
        wait(0.25);
        for (const [x, z] of [[220, 14], [239.5, 14], [239.5, 17.5]]) walk(x, z, run);
        walk(239.5, 23.45);
        walk(234.5, 23.45, low);
        wait(5, low);
        assert(lead.search > 0.98 && !lead.tracking);
        cloth = 0;
      } else {
        walk(220, 7.6);
        walk(220, 14);
        walk(round === 1 ? 231.5 : 208.5, 14, run);
        if (round === 1) {
          walk(231.5, 18.8);
          toss(0, -0.078);
          walk(231.5, 23.5, run);
          walk(239.5, 23.5, run);
          wait(0.15, low);
        } else {
          walk(208.5, 23.5);
          walk(207.46, 23.5);
        }
      }
      assert(s.chase && !taps.length);
      return { p, s, lead, taps, step, wait, walk, toss, cloth: () => cloth };
    };

    // The coin can fly over the rail. The pursuer can only reach its near side.
    for (const angle of [60, 120]) {
      const { p, lead, taps, wait, toss, cloth } = start();
      const { b, pane } = toss(angle, 0.122);
      assert(b.x > 242 && !pane);
      wait(10, low);
      assert(lead.x < 242 && !lead.tracking && lead.search > 0.98);
      const { stalled } = lead;
      wait(3, low);
      assert.equal(lead.stalled, stalled, "replanning at the rail");
      assert(p.mode === "play" && cloth() === 1 && !taps.length);
      p.yaw = Math.PI / 2;
      wait(0.35, "KeyW", run);
      assert(dist(lead.attention, p) < 0.05 && lead.search < 0.08, "ignored running feet");
    }

    {
      // Lure her to the outside of the cafe, slip out through the side door, then sprint.
      const { p, s, taps, wait, toss, walk } = start();
      // Same shopfront. The upright, sill, crosspiece and floor should not ring.
      for (const [angle, pitch] of [[147, 0], [150, -0.1], [150, 0.4], [90, -0.36]]) {
        p.yaw = (angle * Math.PI) / 180;
        p.pitch = pitch;
        assert(!p.aim().pane, `false glass hit at ${angle},${pitch}`);
      }
      const hit = toss(150).pane;
      assert(hit && hit.x === 236.5 && hit.side === 1 && !s.pane);
      p.listening = true;
      assert(p.watchingPane && !p.showCoinArc);
      wait(1.2, low);
      assert(p.watchingPane && !p.showCoinArc);
      p.yaw -= 1.4;
      assert(!p.watchingPane && p.showCoinArc);
      p.yaw += 1.4;
      assert(p.watchingPane && !p.showCoinArc);
      p.listening = false;
      assert(!taps.length && s.pane && s.pane.who.x > hit.x);
      walk(239.5, 23.45, low);
      for (const [x, z] of [[239.5, 33.5], [239.5, 43.5], [220, 43.5], [220, 48.75]]) walk(x, z, run);
      for (let i = 0; i < hz && !s.hours.inside; i++) p.tick(1 / hz);
      assert(s.hours.inside && p.mode === "play" && !s.pane);
      assert.equal(taps.length, 3);
      taps.forEach((tap, i) => {
        assert(tap.x === hit.x && dist(tap, hit) < 0.95, "sound came from another pane");
        assert(Math.abs(tap.time - taps[0].time - [0, 0.46, 1.35][i]) <= 1.5 / hz);
      });
    }

    for (const mode of ["rise", "coin", "reset"]) {
      const { p, s, lead, taps, step, wait, toss } = start();
      toss(150);
      for (let n = 0; n < 5 * hz && !taps.length; n++) step();
      assert.equal(taps.length, 1);
      assert(lead.x > 236.5 && !lead.tracking);
      p.mode = "pause";
      wait(2, low);
      p.mode = "play";
      assert.equal(taps.length, 1);
      if (mode === "reset") {
        p.reset();
        wait(2);
        assert(!s.chase && !p.shots.length && !s.pane);
      } else if (mode === "coin") {
        const floor = toss(90, -0.36).b;
        // Sound changes the target on impact. Use a short throw, landing before tap two.
        assert(!p.shots[0].pane && p.shots[0].duration < 0.4 && s.pane?.count === 1);
        wait(1.6, low);
        assert(lead.bait > 1 && dist(lead.attention, floor) < 0.05);
      } else {
        wait(1.6);
        assert(lead.bait <= 0 && !p.low);
      }
      assert.equal(taps.length, 1, mode);
    }

    // Second appointment, opposite side of the same window.
    const second = start(1);
    const back = second.toss(-43).pane;
    assert(back && back.x === 236.5 && back.side === -1);
    second.wait(5.3, low);
    assert(second.p.mode === "play" && second.taps.length === 3 && second.lead.x < back.x);

    // Only one of three answers. Getting caught cuts off the remaining beats.
    const third = start(2);
    assert.equal(third.s.visibleThreats.length, 3);
    assert.equal(third.toss(-60, -0.08).pane?.x, 203.5);
    third.wait(4.5, low);
    assert.equal(third.taps.length, 1);
    assert.equal(third.p.mode, "fail");
    third.wait(4);
    assert(third.p.mode === "play" && !third.s.chase && third.s.retry === 1);
    assert(!third.s.pane && third.taps.length === 1);
  }
  console.log("Window reply, rail search, release, rethrow and retries passed at 30/60/120 Hz");
};
