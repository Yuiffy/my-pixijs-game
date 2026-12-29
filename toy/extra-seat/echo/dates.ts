import { wharfView } from "./wharfView";
import { shore } from "./wharf";
import { workFloor, hoursBounds } from "./hoursFloor";
import { exitZ, hallX } from "./afterHours";
import { loopGate } from "./datePlan";
import { loopBuffer, loopView } from "./loopView";
import type { Camera, WebGLRenderer } from "three";
import { dateCollisions, setDateGates, type DateSceneState, riverX } from "./datePlan";
import { Kit } from "./dateKit";
import { moveMood } from "./dateLight";
import { atmosphere } from "./dateSky";
import { tablesAndGarden } from "./dateFurniture";
import { afterRain } from "./dateAfterRain";
import { riverFireworks } from "./dateFireworks";
import { newYearEve } from "./dateEve";
import { visitors } from "./dateVisitors";
import { shops } from "./dateShop";
import { passages } from "./dateDoors";
import { architecture } from "./dateShell";
import type { Point } from "./plan";

type Update = (clock:number, state:DateSceneState, viewer?:Point)=>void;

// A chapter takes ownership of kit.root after the first step. Every later
// step adds children directly to that root, including all dynamic fixtures.
export function* stagedDates(camera?:Camera, renderer?:WebGLRenderer):Generator<number, Update> {
  dateCollisions();
  const kit = new Kit();
  kit.root.visible = false;
  const pane = atmosphere(kit);
  yield 0.082;
  architecture(kit, pane);
  yield 0.126;
  passages(kit, pane);
  yield 0.167;
  tablesAndGarden(kit);
  yield 0.226;
  shops(kit);
  yield 0.24;
  visitors(kit, camera);
  yield 0.264;
  newYearEve(kit);
  afterRain(kit);
  riverFireworks(kit, camera);
  yield 0.28;
  kit.bakeStructure();
  yield 0.374;
  kit.lights.bake();
  yield 0.445;
  kit.bake();
  yield 0.49;
  const show = kit.visibility(camera);
  hoursBounds();
  const floors:ReturnType<typeof workFloor>[] = [];
  for (let n = 0; n < 3; n++) {
    floors.push(workFloor(n));
    yield 0.497 + 0.014 * n;
  }
  const banquetView = camera && floors[2].detailView();
  const buffer = camera && renderer ? loopBuffer() : undefined;
  function door(x: number, z: number, width?: number) {
    return camera && renderer ? loopView(camera, renderer, { x, z }, width, buffer) : null;
  }
  const inward = door(riverX, loopGate);
  const outward = door(hallX, exitZ, 3.41);
  const dock = yield* wharfView();
  const afterMovie = door(shore, exitZ, 3.41);
  yield 0.536;
  let last = -1;
  return (clock, state, viewer) => {
    kit.root.visible = !viewer || Math.abs(viewer.x - riverX) < 40;
    // Hide every sampler before drawing the destination into their shared texture.
    inward?.();
    outward?.();
    afterMovie?.();
    const h = state.hours;
    const w = state.wharf;
    const onTerrace = !h?.inside && !w?.active;
    const inFilm = h?.end && h.film >= 1.41;
    dock.root.visible = !!w?.active;
    floors.forEach((k, i) => { k.root.visible = !!h?.inside && !inFilm && i === state.round; });
    const previewOpen = w?.active ? w.open > 0.67 : h?.inside ? h.open > 0.67 && h.unlocked : state.open;
    if (inFilm || !previewOpen) buffer?.dispose();
    if (inFilm) return;
    const floor = floors[state.round];
    const previewStreet = (next:number, round:number) => () => {
      show(next, false);
      moveMood(kit.mood, clock, state, 0.15);
      for (const update of kit.actions)update(clock, 0, round, false, false, false, false);
    };
    if (w?.active && h) {
      dock.draw(h, w, clock);
      if (w.open > 0.67 && viewer && viewer.z > 19) afterMovie?.(kit.root, riverX, 50.35, previewStreet(50.35, 2));
    } else if (h?.inside) {
      floor.draw(h, clock);
      if (state.round === 2) banquetView?.(camera);
      if (h.open > 0.67 && h.unlocked && viewer && viewer.z > 15.46) {
        if (state.round === 2 && w)outward?.(dock.root, shore, 0.5, () => dock.draw(h, w, clock));
        else outward?.(kit.root, riverX, 0.5, previewStreet(0.5, Math.min(2, state.round + 1)));
      }
    }
    if (!kit.root.visible) {
      last = -1;
      return;
    }
    const dt = last < 0 ? 0 : Math.max(0, clock - last);
    last = clock;
    // A single borrowed view of the north entrance. Draw the same
    // kit into the existing door target, then restore cell visibility
    // for the player's real position. No recursive portal or extra target.
    if (onTerrace && state.open && state.echoDoor) {
      inward?.(kit.root, riverX, 0.5, () => show(0.5, false));
    }
    show(viewer?.z ?? 25, state.open);
    setDateGates(state);
    moveMood(kit.mood, clock, state, dt);
    if (onTerrace && state.open && !state.echoDoor && h) inward?.(floor.root, hallX, 0.5, () => {
      // The doorway uses a separate oblique projection, not the last
      // camera from inside the hall. Restore the full set on a replay.
      if (state.round === 2) banquetView?.();
      floor.draw(h, clock);
    });
    for (const update of kit.actions)update(clock, dt, state.round, state.chase, state.kind, state.open, state.canLeave, state.echoDoor);
  };
}

export function dates(camera?:Camera) {
  const work = stagedDates(camera);
  let result = work.next();
  while (!result.done)result = work.next();
  return result.value;
}
