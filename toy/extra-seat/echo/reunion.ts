import * as T from "three";
import { fuse, scene, withBatchTag } from "./art";
import { loungeAndPantry } from "./reunionLounge";
import { festival } from "./reunionFestival";
import { hookUmbrella } from "./reunionUmbrella";
import { bathActions } from "./reunionBath";
import { feast } from "./reunionFeast";
import { chairs } from "./reunionFurniture";
import { corridor } from "./reunionCorridor";
import { fixtures, powderFurniture } from "./reunionFixtures";
import { furnishFlat } from "./reunionFlat";
import {
  streetBackdrop,
  apartmentWindows,
  liftView,
  dinnerView,
  rainPortal,
} from "./reunionWindows";
import { flatPlan, corridorPlan, powderPlan, diningPlan } from "./reunionShell";
import { thresholds } from "./reunionDoors";
import type { ReunionFrame } from "./reunionCraft";
import type { ReunionState } from "./reunionPlan";

export type { ReunionState } from "./reunionPlan";

export {
  reunionActions,
  reunionSpawn,
  reunionPillow,
  reunionPhone,
  reunionDoors,
  reunionSeats,
  reunionEmpty,
  reunionTable,
  walks,
} from "./reunionPlan";
// Keep each side of the solid lift core and the two thresholds in its own
// batch. A closed door occludes the whole room, including animated props.
// A small apron on either side brings the next room in before the door moves.
function part(name: string) {
  const frames: ReunionFrame[] = [];
  const group = new T.Group();
  group.name = name;
  // The chapter loader reparents all newly added scene children at each
  // yield. Retain a room's objects immediately, even for a partial room.
  function populate(build: () => ReunionFrame[] | void) {
    const first = scene.children.length;
    const ticks = build();
    if (ticks) {
      frames.push(...ticks);
    }
    for (const child of scene.children.slice(first)) {
      group.add(child);
    }
  }
  function finish() {
    // Wait for all light pools in this room before baking the static surfaces.
    populate(() => fuse(false));
    scene.add(group);
    return (
      show: boolean,
      time: number,
      steps: readonly number[],
      second: boolean,
      eyeZ: number | undefined,
      state?: ReunionState,
    ) => {
      group.visible = show;
      if (show) {
        for (const update of frames) {
          update(time, steps, second, eyeZ, state);
        }
      }
    };
  }
  return { populate, finish };
}
export function* stagedReunion(): Generator<number, ReunionFrame> {
  streetBackdrop();
  yield 0.035;
  const doors = thresholds();
  fuse(false);
  yield 0.074;
  const flat = part("203");
  flat.populate(() => {
    flatPlan();
    withBatchTag("reunion-kitchen", fixtures);
    return [apartmentWindows()];
  });
  yield 0.132;
  flat.populate(() => [furnishFlat(), bathActions(), hookUmbrella()]);
  yield 0.198;
  const home = flat.finish();
  yield 0.218;
  const landing = part("榕景楼");
  landing.populate(() => {
    corridorPlan();
    return [liftView(), corridor()];
  });
  yield 0.293;
  const hall = landing.finish();
  yield 0.308;
  const dining = part("春茗阁");
  dining.populate(() => {
    powderPlan();
    diningPlan();
    withBatchTag("reunion-powder", powderFurniture);
  });
  yield 0.337;
  for (let i = 0; i < festival.length; i++) {
    dining.populate(festival[i]);
    yield 0.356 + 0.024 * i;
  }
  dining.populate(() => {
    loungeAndPantry();
    return [dinnerView(), chairs()];
  });
  yield 0.463;
  dining.populate(() => [withBatchTag("reunion-table", feast)]);
  yield 0.502;
  const dinner = dining.finish();
  yield 0.53;
  const portal = rainPortal();
  return (clock, progress, again, z, state) => {
    const second = !!again;
    doors(clock, progress, second);
    portal(clock, second);
    home(
      z === undefined || z < 7 || (progress[0] > 0 && z < 27.4),
      clock,
      progress,
      second,
      z,
      state,
    );
    hall(
      z === undefined ||
        ((z > 3.1 || progress[0] > 0) && (z < 48 || progress[1] > 0)),
      clock,
      progress,
      second,
      z,
      state,
    );
    dinner(
      z === undefined ||
        z > 46.5 ||
        (!second && (z > 43.9 || (progress[1] > 0 && z > 21))),
      clock,
      progress,
      second,
      z,
      state,
    );
  };
}

export function reunion(): ReunionFrame {
  const stages = stagedReunion();
  let step = stages.next();
  while (!step.done) {
    step = stages.next();
  }
  return step.value;
}
