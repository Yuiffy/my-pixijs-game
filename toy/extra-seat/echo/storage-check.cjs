// Two Play instances, one origin. Simulate delayed storage events by
// changing the primary slot just before a click or during a running night.
const assert = require("node:assert/strict");
const { runInNewContext } = require("node:vm");

module.exports = (script, city) => {
  for (const preview of [false, true]) {
    const slot = preview ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
    const sibling = preview ? "chopsticks.echo.reunion" : "chopsticks.echo.saturday";
    const storage = new Map([[sibling, "untouched"]]);
    const box = { exports: {} };
    let block = "";
    const api = {
      getItem(key) {
        if (block === "hidden") throw new Error("Read permission lost");
        return storage.get(key) ?? null;
      },
      setItem(key, value) {
        if (key === slot && (block === "all" || (block === "large" && value.includes("data:image/")))) {
          throw new Error("No space");
        }
        storage.set(key, value);
      },
    };
    runInNewContext(script, {
      module: box,
      exports: box.exports,
      localStorage: api,
      document: { hidden: false, body: { dataset: preview ? { preview: "rain" } : {} } },
    });
    const { Play, nightAt } = box.exports;
    const print = "data:image/jpeg;base64,/9j/dGVzdA==";
    const write = data => storage.set(slot, JSON.stringify(data));
    const read = () => JSON.parse(storage.get(slot));
    const newer = city(7, {
      homecoming: { past: ["sat", "sat"] },
      keptPrint: true,
      walk: { seen: true, photo: true, print },
    });
    storage.set("chopsticks.echo.full", JSON.stringify(city(1)));
    for (const key of ["continue", "dates", "legacy", "city", "walk", "new"]) {
      if (key === "continue") write(city(1));
      else storage.delete(slot);
      const old = new Play();
      write(newer);
      const other = new Play();
      other.begin(true);
      const latest = storage.get(slot);
      if (key === "continue") old.begin(true);
      if (key === "dates") old.startDates(nightAt(1));
      if (key === "legacy") old.begin(false, false, true);
      if (key === "walk" || key === "city") old.begin(false, true, false, key === "walk");
      if (key === "new") old.begin(false);
      if (key === "new") assert.equal(old.mode, "menu");
      else if (key === "continue") assert.equal(old.stage, 7);
      else assert(old.rehearsing);
      assert.equal(read().stage, 7);
      assert.equal(read().walk.print, print);
      assert.deepEqual(read().homecoming.past, ["sat", "sat"]);
      assert.equal(storage.get(slot), latest);
    }

    // A scare returns to the last safe place. Count it without moving
    // the bookmark, dropping a local print or touching a different night.
    write(newer);
    const caught = new Play();
    caught.begin(true);
    const before = JSON.stringify(caught.saved);
    caught.elapsed += 20;
    caught.items.add(6);
    caught.countWake();
    assert.deepEqual(read(), { ...newer, lost: 4 });
    assert.deepEqual(JSON.parse(JSON.stringify(caught.saved)), { ...JSON.parse(before), lost: 4 });
    caught.toTitle();
    caught.begin(true);
    assert.equal(caught.lost, 4);
    assert.equal(caught.elapsed, newer.time);
    caught.revisit(2, city(4));
    caught.countWake();
    caught.begin(true);
    assert.equal(caught.lost, 4);
    caught.countWake();
    assert.equal(caught.lost, 5);
    caught.toTitle();
    assert.deepEqual(read(), { ...newer, lost: 4 });
    caught.begin(true);
    assert.equal(caught.lost, 4);

    for (const interrupted of ["deleted", "replaced", "large", "hidden"]) {
      write(newer);
      const oldNight = new Play();
      oldNight.begin(true);
      if (interrupted === "deleted") storage.delete(slot);
      else if (interrupted === "replaced") write(city(1));
      else block = interrupted;
      const active = storage.get(slot);
      oldNight.countWake();
      assert.equal(oldNight.saved.lost, 4);
      assert.equal(oldNight.saved.walk.print, print);
      assert.equal(storage.get(slot), active);
      assert(oldNight.memoryOnly);
      assert.equal(oldNight.otherSave, !block);
      block = "";
    }

    write(city(2));
    const a = new Play();
    a.begin(true);
    write(newer);
    a.lost++;
    a.save();
    assert(a.otherSave);
    assert.match(a.saveNotice, /另一页/);
    assert.equal(a.saved.stage, 2);
    assert.equal(read().stage, 7);
    a.begin(true);
    assert.equal(a.stage, 2);
    a.toTitle();
    assert(!a.otherSave);
    assert.equal(a.saved.stage, 7);
    a.begin(true);
    assert.equal(a.walk.story.print, print);
    storage.delete(slot);
    a.save();
    assert(!storage.has(slot));
    a.toTitle();
    assert(!a.saved);

    write(city(1));
    const full = new Play();
    const old = storage.get(slot);
    block = "all";
    full.begin(true);
    full.lost += 3;
    full.save();
    assert.match(full.saveNotice, /进度/);
    assert.equal(storage.get(slot), old);
    full.toTitle();
    full.begin(true);
    assert.equal(full.lost, 6);
    block = "";
    full.save();
    assert.equal(read().lost, 6);
    assert.equal(full.saveNotice, "");

    write(newer);
    const photo = new Play();
    block = "large";
    const prior = storage.get(slot);
    photo.begin(true);
    assert.equal(storage.get(slot), prior);
    assert.equal(read().walk.print, print);
    assert.equal(photo.saveNotice, "");
    photo.lost++;
    photo.save();
    assert.equal(read().walk.print, undefined);
    assert.match(photo.saveNotice, /Tab.*G/);
    const noPrint = read();
    photo.countWake();
    assert.deepEqual(read(), { ...noPrint, lost: noPrint.lost + 1 });
    assert.equal(photo.saved.walk.print, print);
    assert.match(photo.saveNotice, /Tab.*G/);
    photo.toTitle();
    photo.begin(true);
    assert.equal(photo.walk.story.print, print);
    block = "all";
    photo.lost++;
    photo.save();
    assert.match(photo.saveNotice, /进度/);
    assert.equal(read().lost, newer.lost + 2);
    block = "";
    photo.save();
    assert.equal(photo.saveNotice, "");
    assert.equal(read().walk.print, print);
    assert.equal(read().lost, newer.lost + 3);
    assert.equal(storage.get(sibling), "untouched");
  }
};
