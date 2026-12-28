const assert = require("node:assert/strict");

module.exports = ({ read, city, dreamHUD, visibility, chargeOrigin, datePlan, shutters }) => {
  const tables = [[220, 10.95], [231.5, 18.8], [207.46, 23.5]];
  function enter(round, retry) {
    const messages = ["home", "one", "two", "three"].slice(0, round + 2);
    if (retry) messages.push(["firstRumor", "secondRumor", "thirdRumor"][round]);
    return read(city(0, {
      dream: {
        chapter: "date",
        round,
        retry,
        messages,
        toasts: [],
        meetings: ["proof", "left", "returned"].slice(0, round + retry),
        hours: { inside: false, kept: [0, 1, 2].map(i => (i < round ? true : null)) },
      },
    }));
  }
  function step(p, frames) {
    for (let i = 0; i < frames; i++) p.tick(1 / 60);
  }

  // Walking away still counts as leaving, but the held crank shouldn't
  // turn into sideways movement on the very next frame.
  for (const key of ["KeyA", "KeyD"]) {
    const p = enter(1, 0);
    const { story } = p;
    Object.assign(p, { x: 231.5, z: 18.8, yaw: -0.57, pitch: -0.208 });
    for (let i = 0; i < 720 && !story.before.near(p); i++) p.tick(1 / 60);
    p.use();
    assert(story.before.turning);
    p.yaw = Math.PI;
    p.keys.add(key);
    p.keys.add("KeyW");
    p.keys.add("ShiftLeft");
    step(p, 76);
    assert.equal(story.before.result, "left");
    assert(!p.keys.has(key));
    assert(p.keys.has("KeyW") && p.keys.has("ShiftLeft"));
    assert(Math.abs(p.x - 231.5) < 0.001 && p.z < 13.1);
  }

  function hud(p) {
    const previous = visibility.getElementById;
    const nodes = new Map();
    const marks = [];
    visibility.getElementById = id => {
      if (!nodes.has(id)) nodes.set(id, {
        textContent: "", dataset: {}, classList: { remove() {} }, style: { setProperty() {} },
      });
      return nodes.get(id);
    };
    try {
      dreamHUD(p, (i, q, y, label, text) => marks.push({ q, label, text }));
      return { marks, help: nodes.get("help").textContent };
    } finally {
      visibility.getElementById = previous;
    }
  }
  // She can catch up before any of the offset shutters. The walking
  // prompt should lead through each threshold, in both directions.
  for (const umbrella of [true, false]) {
    const p = read(city(0, {
      dream: { chapter: "together", round: 2, umbrella, met: true, toasts: [], messages: ["home"] },
    }));
    step(p, 420);
    p.listening = true;
    p.listenSince = p.clock - 0.3;
    const route = [...shutters, datePlan.leave];
    const pointsInto = gate => {
      const pin = hud(p).marks.find(m => m.text.startsWith("一起走"));
      assert(pin && pin.label === "门");
      assert.equal(pin.q.x, gate.x);
      assert(pin.q.z > gate.z + 0.55 && pin.q.z < gate.z + 1.1);
    };
    for (const [i, gate] of shutters.entries()) {
      p.x = gate.x - 1.9;
      p.z = gate.z;
      pointsInto(gate);
      p.z += 0.57;
      pointsInto(route[i + 1]);
      p.z -= 0.69;
      pointsInto(gate);
    }
    p.listening = false;
    assert(!hud(p).marks.some(m => m.text.startsWith("一起走")));
  }
  for (const round of [0, 1, 2]) {
    const p = enter(round, 1);
    const s = p.story;
    // Replaying the latest family comment can replace Mom's directions.
    s.replay(p);
    step(p, 510);
    assert.equal(s.visibleThreats.length, 0);
    assert.equal(s.before.showThird, round === 0);
    assert.match(hud(p).help, /Q/);
    step(p, 570);
    if (round) p.z = 48.46;
    assert.equal(hud(p).help, "");
    p.listening = true;
    p.listenSince = p.clock;
    step(p, 18);
    const { marks } = hud(p);
    assert.equal(marks.length, 1);
    assert.equal(marks[0].label, "灯");
    assert.equal(marks[0].q, s.seat);
    const [x, z] = tables[round];
    Object.assign(p, { x, z });
    step(p, 2);
    assert(s.chase);
    assert.equal(s.before.showThird, round === 0);
    const exits = hud(p).marks;
    assert(!exits.some(mark => mark.label === "灯"));
    assert(exits.some(mark => mark.label === "↓"));
    assert(exits.some(mark => mark.label === "!"));
  }

  // A photograph precedes the sound of the real cup. Resuming after
  // that sound must neither hide the cup nor play the impact again.
  for (const [result, farewell, landed, impacts] of [
    ["proof", "benchDone", false, 1],
    ["proof", "benchShiver", true, 0],
    ["proof", "firstRumor", true, 0],
    ["declined", "benchDown", false, 0],
    ["left", "firstOther", false, 0],
  ]) {
    const p = read(city(0, {
      dream: {
        chapter: "date",
        round: 0,
        toasts: [],
        retry: 0,
        messages: ["home", "one"],
        meetings: [result],
        farewell,
      },
    }));
    const { before } = p.story;
    let hits = 0;
    p.sound = name => { if (name === "glass") hits++; };
    assert.equal(before.showThird, landed);
    step(p, 2);
    assert.equal(before.showThird, landed);
    assert(!before.photoCup);
    for (let i = 0; i < 1200 && !p.story.chase; i++) p.tick(1 / 60);
    assert(p.story.chase);
    assert.equal(hits, impacts);
    assert.equal(before.showThird, result === "proof");
  }

  const position = q => [q.x, q.z];
  for (const [round, spot, expected] of [
    [0, "normal", [220, 30]],
    [0, "poster", [239.5, 10.68]],
    [0, "early", [220, 5]],
    [1, "early", [220, 5]],
  ]) {
    const p = read(city(0, {
      dream: {
        chapter: "date",
        round,
        toasts: [],
        retry: 0,
        messages: ["home", "one", "two"].slice(0, round + 2),
        meetings: ["proof", "offered"].slice(0, round + 1),
        farewell: round ? "secondRumor" : "firstRumor",
      },
    }));
    const s = p.story;
    const entry = position(chargeOrigin(s));
    let alarm;
    p.sound = (name, q) => { if (name === "alarm") alarm = position(q); };
    step(p, 2);
    if (spot === "early") [p.x, p.z] = entry;
    if (spot === "normal") p.yaw = 0;
    for (let i = 0; i < 420 && !s.chase; i++) p.tick(1 / 60);
    assert(s.chase);
    assert.deepEqual(alarm, expected);
    assert.deepEqual(position(s.shades[0]), expected);
    // The renderer may not see the runner until several steps later.
    step(p, 176);
    assert.notDeepEqual(position(s.shades[0]), expected);
    assert.deepEqual(position(chargeOrigin(s)), expected);
    if (!round) {
      p.mode = "fail";
      p.hurt = 0.01;
      step(p, 2);
      assert.deepEqual(position(chargeOrigin(s)), entry);
    } else {
      Object.assign(p, { x: 220, z: 49.12 });
      step(p, 2);
      assert(s.hours.inside);
      assert.deepEqual(position(chargeOrigin(s)), entry);
      s.restore({ chapter: "date", round: 2, messages: ["one", "two"], toasts: [] });
      p.reset();
      assert.deepEqual(position(chargeOrigin(s)), [208.5, 35.86]);
    }
  }
};
