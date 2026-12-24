import { loopView } from "./loopView";
import type { Camera, WebGLRenderer } from "three";
import { dateCollisions, setDateGates, type DateSceneState, riverX } from "./datePlan";
import { Kit } from "./dateKit";
import { moveMood } from "./dateLight";
import { atmosphere } from "./dateSky";
import { tablesAndGarden } from "./dateFurniture";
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
  yield 0.28;
  kit.bakeStructure();
  yield 0.374;
  kit.lights.bake();
  yield 0.445;
  kit.bake();
  yield 0.49;
  const show = kit.visibility(camera);
  const windowToStart = camera && renderer ? loopView(camera, renderer, kit.root, show) : null;
  yield 0.536;
  let last = -1;
  return (clock, state, viewer) => {
    kit.root.visible = !viewer || Math.abs(viewer.x - riverX) < 40;
    if (!kit.root.visible) {
      last = -1;
      return;
    }
    const dt = last < 0 ? 0 : Math.max(0, clock - last);
    last = clock;
    show(viewer?.z ?? 25, state.open);
    setDateGates(state);
    moveMood(kit.mood, clock, state, dt);
    windowToStart?.(state, () => {
      // The destination signs and the floor arrows seen through the open
      // door must already point toward the next appointment.
      for (const update of kit.actions)update(clock, 0, state.round + 1, false, false, false, false);
    });
    for (const update of kit.actions)update(clock, dt, state.round, state.chase, state.kind, state.open, state.canLeave);
  };
}

export function dates(camera?:Camera) {
  const work = stagedDates(camera);
  let result = work.next();
  while (!result.done)result = work.next();
  return result.value;
}
