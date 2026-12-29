// Exercise the real Three scene builders and their scene teardown without
// allocating a WebGL device. Only canvas rasterisation is stubbed.
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const { runInNewContext } = require("node:vm");

const load = createRequire(path.resolve("tmp/seat/package.json"));
const src = load("esbuild").buildSync({
  stdin: {
    resolveDir: __dirname,
    contents: `
      export { Group, PerspectiveCamera, Vector3, Vector4 } from "three";
      export { cast } from "./cast";
      export { attire } from "./linWardrobe";
      export { firstWave, replyWave, replyDuration, herTrain, walkToTrain } from "./stationWave";
      export { Walker, angleDelta, facing } from "./walker";
      export { loopBuffer, loopView } from "./loopView";
      export { scene, fuse } from "./art";
      export { dawn } from "./dawn";
      export { Play } from "./play";
      export { LaneBatch } from "./laneBatch";
      export { platformPrint } from "./laneStationPrint";
      export { gateControls } from "./laneGates";
      export { claim } from "./laneMetro";
      export { timeClock } from "./insideBadge";
      export { trainKeepsake, trainPages, flatProof } from "./trainKeepsake";
      export { teaView } from "./teaView";
      export { releaseRoom } from "./firstFrame";`,
  },
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
const pen = new Proxy({}, {
  get: (target, key) => target[key] ?? (() => pen),
});
const image = { addEventListener() {}, removeEventListener() {} };
const document = {
  body: { dataset: {} },
  getElementById: () => ({ ...image, complete: true, naturalWidth: 480, naturalHeight: 640 }),
  createElementNS: () => image,
  createElement: () => ({ getContext: () => pen }),
};
const box = { exports: {} };
runInNewContext(src, { module: box, exports: box.exports, console, document, performance, AbortController, Path2D: class {} });
const api = box.exports;
const { scene } = api;
require("./door-view-check.cjs")(api);
require("./wave-check.cjs")(api);

const b = new api.LaneBatch(-7.2, "check");
const cards = api.platformPrint();
const update = [
  api.gateControls(b, cards),
  api.claim(b, cards, -4, 72, 3),
  api.timeClock(0),
  api.timeClock(1),
];
const shop = new api.Group();
scene.add(shop);
update.push(api.teaView(shop));
const book = api.trainPages();
update.push(api.trainKeepsake(book), api.flatProof(book));
const last = new Map();
const textures = new Map();
function observe() {
  scene.traverse(obj => {
    const map = obj.material?.map;
    if (!map?.image) return;
    const old = last.get(obj);
    if (old && old !== map) {
      textures.set(old, 0);
      textures.set(map, 0);
    }
    last.set(obj, map);
  });
}
observe();
for (const i of [0, 1, 2]) {
  const p = {
    clock: i,
    pressure: [i > 0, i > 1],
    walk: { closeup: 0, story: { supper: i > 0 } },
    items: new Set(i > 0 ? [3] : []),
    side: { visit: { covers: () => i > 0, stamp: 0 } },
    lineRide: { closed: i > 1, fold: 0 },
    pair: i > 0,
  };
  update.forEach(f => f(p));
  observe();
}
for (const t of textures.keys()) t.addEventListener("dispose", () => textures.set(t, textures.get(t) + 1));
// Compare both pages of each sign, including the page no longer referenced
// by a mesh. Registrations must survive a second visit to the same room.
assert(textures.size >= 14);
for (const pass of [1, 2]) {
  api.releaseRoom(scene);
  const leaked = [...textures].filter(([, n]) => n !== pass).map(([t, n]) => [t.image.width, t.image.height, n]);
  assert.deepEqual(leaked, []);
}
console.log("Dynamic texture retirement passed twice", textures.size);

// Rooms are reused. Through an open door you should see the same props
// before and after a visit, even when you return with a different save.
const morning = api.dawn();
api.fuse(true);
const entrance = () => {
  const p = new api.Play();
  p.z = 164.9;
  morning(p);
  const shown = new Set();
  scene.traverseVisible(o => { if (o.isMesh) shown.add(o); });
  return shown;
};
const first = entrance();
assert(first.size > 0);
for (const address of [0, 1, 2]) {
  const p = new api.Play();
  p.z = 179;
  p.echoes.arrived = address;
  for (const time of [8.5, 14]) {
    p.echoes.meal.filmTime = time;
    morning(p);
    let added = 0;
    scene.traverseVisible(o => { if (o.isMesh && !first.has(o)) added++; });
    assert(added > 0, "The close-up should have props");
    const again = entrance();
    const leaked = [...again].filter(o => !first.has(o)).length;
    assert.equal(leaked, 0, `Previous room ${address} visible through the door at ${time}s: ${leaked} props`);
    assert.equal(again.size, first.size);
  }
}
console.log("Morning doorway reset passed on all three rooms");
