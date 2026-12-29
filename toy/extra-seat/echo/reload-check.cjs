// Re-run the same entry module with disposable storage, without a live tab.
const assert = require("node:assert/strict");
const { runInNewContext } = require("node:vm");

module.exports = (source) => {
  const main = "chopsticks.echo.reunion";
  const preview = "chopsticks.echo.saturday";
  const api = map => ({
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
  });
  const page = ({
    slot = main, path = "/game/play.html", protocol = "file:", type = "reload",
    local = new Map(), session = new Map(), now = 0, blocked = false,
  }) => {
    let hide = null;
    const location = { protocol, pathname: path };
    const window = {
      location,
      addEventListener(name, callback) {
        assert.equal(name, "pagehide");
        hide = callback;
      },
    };
    const box = { exports: {} };
    runInNewContext(source, {
      window,
      location,
      module: box,
      exports: box.exports,
      console,
      document: { body: { dataset: slot === preview ? { preview: "rain" } : {} } },
      performance: { getEntriesByType: name => (name === "navigation" ? [{ type }] : []) },
      Date: { now: () => now },
      localStorage: api(local),
      sessionStorage: blocked ? new Proxy({}, { get() { throw new Error("Blocked"); } }) : api(session),
    });
    return {
      local,
      session,
      hide,
      Play: box.exports.Play,
      encode: box.exports.encodeSlot,
      commit: box.exports.commitSlot,
    };
  };
  for (const slot of [main, preview]) {
    const other = slot === main ? preview : main;
    // Cross an actual street threshold, then give a new document an empty,
    // stale, up-to-date, newer or unrelated localStorage area on Ctrl+R.
    const entrance = JSON.stringify({ stage: 4, items: [], lost: 0, time: 129, open: [true, true, true] });
    const tour = page({ slot, now: 200, local: new Map([[slot, entrance]]) });
    const p = new tour.Play();
    p.begin(true);
    assert.equal(p.stage, 4);
    p.countWake();
    const earlier = tour.local.get(slot);
    p.z = 112.51;
    p.tick(1 / 60);
    assert.equal(p.stage, 5);
    const latest = tour.local.get(slot);
    assert(JSON.parse(latest).fileWrite > JSON.parse(earlier).fileWrite);
    tour.hide({ persisted: false });
    const fresh = { stage: 0, time: 0, items: [], lost: 0 };
    const newerNight = tour.encode(fresh, latest);
    const imported = JSON.stringify({ ...fresh, stage: 2 });
    const cases = [
      [null, latest], [entrance, latest], [earlier, latest], [latest, latest],
      [newerNight, newerNight], [imported, imported],
    ];
    for (const [seen, expected] of cases) {
      const local = new Map([[other, "Other night"]]);
      if (seen) local.set(slot, seen);
      const next = page({ slot, now: 240, local, session: new Map(tour.session) });
      assert.equal(local.get(slot), expected);
      const resumed = new next.Play();
      resumed.begin(true);
      assert.equal(resumed.stage, JSON.parse(expected).stage);
      assert.equal(resumed.lost, JSON.parse(expected).lost);
      assert.equal(local.get(other), "Other night");
      assert.equal(next.session.size, 0);
    }
    p.begin(false);
    tour.hide({ persisted: false });
    const again = page({ slot, now: 250, local: new Map([[slot, latest]]), session: new Map(tour.session) });
    const restarted = new again.Play();
    restarted.begin(true);
    assert.equal(restarted.stage, 0);
    assert.equal(restarted.lost, 0);
    const save = JSON.stringify({ stage: 6, items: [2, 3], keptPrint: true, side: { visit: { excused: true } } });
    const keeper = new Map([[slot, save], [`${slot}.river`, "1"], ["echo.mouse", "0.01"], ["echo.fps", "30"]]);
    const original = new Map([...keeper, [other, "Other playthrough"], ["unknown", "Foreign"]]);
    // A local renderer can return the previous *nonempty* value. Order
    // actual writes, not stories: a deliberate rewind puts us earlier.
    const first = page({ slot, now: 10, local: new Map() });
    const base = { stage: 6, time: 522, items: [], lost: 0, echoGates: [true, false] };
    const before = first.encode(base, null);
    const after = first.encode({ ...base, echoGates: [true, true] }, before);
    const restart = first.encode({ stage: 0, time: 0, items: [], lost: 0 }, after);
    assert.equal(before, first.encode(base, before));
    assert.equal(JSON.parse(after).fileWrite, 11);
    assert.equal(JSON.parse(restart).fileWrite, 12);
    const transfer = (old, replacement) => {
      first.local.set(slot, replacement);
      first.hide({ persisted: false });
      const next = page({ slot, local: new Map([[slot, old]]), session: new Map(first.session), now: 60 });
      assert.equal(next.session.size, 0);
      return next.local.get(slot);
    };
    assert.equal(transfer(before, after), after);
    assert.equal(transfer(after, before), after);
    assert.equal(transfer(after, restart), restart);
    assert.equal(transfer(restart, after), restart);
    assert.equal(transfer(save, after), save);
    assert.equal(transfer(after, save), after);
    const old = JSON.stringify(base);
    const firstWrite = page({ slot, now: 10, local: new Map([[slot, old]]) });
    assert.equal(firstWrite.commit(base, old), old);
    const marked = firstWrite.commit({ ...base, time: 541 }, old);
    const opened = firstWrite.commit({ ...base, time: 555, echoGates: [true, true] }, marked);
    firstWrite.hide({ persisted: false });
    const session = new Map(firstWrite.session);
    const upgrade = page({ slot, local: new Map([[slot, old]]), session: new Map(session), now: 20 });
    assert.equal(upgrade.local.get(slot), opened);
    upgrade.hide({ persisted: false });
    const repeated = page({ slot, local: new Map([[slot, old]]), session: upgrade.session, now: 30 });
    assert.equal(repeated.local.get(slot), opened);
    const foreign = page({ slot, local: new Map([[slot, save]]), session: new Map(session), now: 20 });
    assert.equal(foreign.local.get(slot), save);
    firstWrite.local.set(slot, restart);
    firstWrite.hide({ persisted: false });
    assert.equal(JSON.parse(firstWrite.session.get(`${slot}.reload`)).before, undefined);
    assert.equal(page({ slot, protocol: "https:" }).encode(base, null), JSON.stringify(base));

    const open = page({ slot, local: original });
    open.hide({ persisted: true });
    assert.equal(open.session.size, 0);
    open.hide({ persisted: false });
    assert.equal(open.session.size, 1);
    const handoff = () => new Map(open.session);
    const data = [...open.session.values()][0];
    assert(!data.includes("Foreign") && !data.includes("Other playthrough"));
    const restored = page({ slot, session: handoff(), now: 900 });
    assert.deepEqual(restored.local, keeper);
    assert.equal(restored.session.size, 0);
    const newer = page({ slot, session: handoff(), local: new Map([[slot, "New game"], ["echo.mouse", "1.5"]]) });
    assert.equal(newer.local.get(slot), "New game");
    assert.equal(newer.local.get("echo.mouse"), "1.5");
    for (const change of [
      { path: "/another/play.html" }, { type: "navigate" }, { type: "back_forward" },
      { slot: other }, { now: 60000 }, { now: -1000 }, { blocked: true },
      { session: new Map([[`${slot}.reload`, "bad json"]]) },
    ]) {
      const next = page({ slot, session: handoff(), ...change });
      assert.equal(next.local.size, 0);
    }
    const web = page({ slot, protocol: "https:", session: handoff() });
    assert.equal(web.hide, null);
    assert.equal(web.local.size, 0);
    assert.equal(web.session.size, 1);
    const denied = page({ slot, local: original, blocked: true });
    denied.hide({ persisted: false });
    assert.equal(original.get(slot), save);
    // An intentionally emptied local slot must never be revived on another reload.
    const blank = page({ slot, session: handoff(), now: 400 });
    blank.local.clear();
    blank.hide({ persisted: false });
    assert.equal(blank.session.size, 0);
  }
};
