import { releaseRoom, terraceProps } from "./firstFrame";
import { trainReply } from "./trainReply";
import { walkView } from "./walkView";
import { arrivalHall } from "./lobby";
import * as T from "three";
import { fuse, joinLights, scene, surfaces } from "./art";
import { build } from "./building";
import { station } from "./station";
import { street } from "./street";
import { actors } from "./actors";
import { dawn } from "./dawn";
import { prepareAlbum } from "./stationPrint";
import { interiors, salesFloor } from "./interior";
import { mechanisms } from "./mechanisms";
import { weddingGuests } from "./guests";
import { maps } from "./maps";
import { wings } from "./wing";
import { stagedReunion } from "./reunion";
import { hoursFilm } from "./hoursFilm";
import { thirdCup } from "./dateThird";
import { stagedDates } from "./dates";
import { family, meetings } from "./encounter";
import type { Play } from "./play";

type Render = (p: Play) => void;
type Work = Generator<number, Render>;
type District = 0 | 1 | 2;
type Visit = { group: T.Group; draw: Render; cold?: boolean; laterStart?: boolean };
type Part = "start" | "late" | "earlier" | "extension";

// Each step finishes a complete room, so construction can yield between rooms.
// Rendered geometry and dynamic collision shapes are installed together once,
// even if the player switches to a checkpoint partway through a transition.
function* assemble(which: District, camera: T.Camera, renderer:T.WebGLRenderer, late: boolean, group: T.Group): Work {
  if (which === 0) prepareAlbum();
  if (which !== 2) { surfaces(); yield 0.02; }
  if (which === 1) {
    const rental = yield* stagedReunion();
    yield 0.58;
    const people = yield* family();
    yield 0.92;
    return (p: Play) => {
      const s = p.story;
      rental(
        p.clock,
        [...s.progress, ...s.people.map((q) => q.rise)],
        s.second,
        p.z,
        s.homeLife,
      );
      people(p);
    };
  }
  if (which === 2) {
    const terrace = yield* stagedDates(camera, renderer);
    yield 0.55;
    const cast = yield* meetings(camera);
    const coffee = thirdCup();
    const lastView = hoursFilm();
    yield 0.9;
    return (p: Play) => {
      terrace(p.clock, p.story, p);
      coffee(p);
      lastView(p);
      cast(p);
    };
  }
  // A direct jump to the darkroom, late shift or old house starts on the
  // far side of the station. Keep the hunter, doors and collected objects
  // in this base set, even if the earlier neighbourhood is not needed.
  const lead = late ? undefined : yield* toTrain(camera, renderer, true, group);
  const night = late ? actors() : undefined;
  const sales = yield* salesFloor(camera);
  yield 0.94;
  const plans = maps();
  yield 0.966;
  return (p: Play) => {
    lead?.(p);
    if (!p.story.city) return;
    night?.(p);
    plans(p.pair);
    sales(p);
  };
}

function* toTrain(camera: T.Camera, renderer: T.WebGLRenderer, withActors: boolean, group: T.Group): Work {
  const building = yield* build(() => { renderer.shadowMap.needsUpdate = true; });
  const lift = arrivalHall(camera);
  yield 0.196;
  const rain = yield* street(camera);
  yield 0.433;
  const update = withActors ? actors() : undefined;
  yield 0.482;
  const walk = walkView();
  yield 0.545;
  const reply = trainReply(group);
  yield 0.578;
  const sub = yield* station(camera);
  yield 0.785;
  return (p: Play) => {
    if (!p.story.city) { lift(p); return; }
    const washers =
      Number(p.decoys[0].remaining > 0) + 2 * Number(p.decoys[1].remaining > 0);
    building(
      p.clock,
      p.z,
      p.lost > 0 || p.clock % 25 > 21,
      p.stitch,
      washers,
      p.x,
      p.pair,
    );
    rain(p.clock, p);
    update?.(p);
    lift(p);
    walk(p);
    reply(p, renderer, camera);
    sub(p);
  };
}

// A walk from the elevator never needs to build a wedding party. Finish
// the rest after the second journey, or immediately for a later checkpoint.
// This is an extension of the same map: the trip back to the platform stays
// open, with the very same geometry and collision data.
function* afterTrain(camera: T.Camera, group: T.Group): Work {
  const interior = yield* interiors(camera);
  yield 0.291;
  const after = mechanisms();
  yield 0.368;
  const morning = dawn();
  yield 0.541;
  const guests = yield* weddingGuests();
  yield 0.734;
  const rooms = yield* wings(camera);
  yield 0.966;
  return (p: Play) => {
    // Replaying the platform must look like a fresh first visit. A previous
    // ending may already have installed the rooms beyond the train.
    const show = p.story.city && p.stage >= 4;
    if (!show && !group.visible) return;
    group.visible = show;
    // Update once on departure to return any hand-held props to the set.
    rooms(p);
    if (!show) return;
    interior(p);
    after(p);
    morning(p);
    guests(p);
  };
}

const names = ["南边二巷", "出租屋 · 203", "汀岸里"];
export function chapters(camera: T.Camera, renderer:T.WebGLRenderer, prepare: () => () => number) {
  const rooms = new Map<District, Visit>();
  let active: Visit | undefined;
  let later: Render | undefined;
  let pending: { id: District; work: Work; group: T.Group; part: Part } | undefined;
  let warming: { id: District; step: () => number } | undefined;
  function rest(p: Play) {
    if (!active) return;
    const leaving = active;
    active = undefined;
    leaving.group.removeFromParent();
    if (leaving === rooms.get(0) && !p.story.city) {
      leaving.draw(p);
      later?.(p);
    }
    // At the title the lens will already rest the whole camera.
    if (leaving === rooms.get(2) && p.mode !== "menu") releaseRoom(leaving.group, ...terraceProps(camera));
    else releaseRoom(leaving.group);
    leaving.cold = true;
    warming = undefined;
    renderer.renderLists.dispose();
  }
  const needsCity = (p: Play) => p.story.city && p.stage >= 4 && !later;
  // A late start can still be played backwards through the showroom.
  // The two partitions at 105 and 95 mask the station until then.
  const needsStreet = (p: Play) => p.story.city && !!rooms.get(0)?.laterStart &&
    (p.stage < 5 || (!p.lab && !p.years && p.z < 105.4));
  function step(p: Play, immediate = false) {
    const which = p.story.district;
    const room = rooms.get(which);
    if (room && !needsCity(p) && !needsStreet(p)) {
      if (room.cold) {
        room.cold = false;
        if (!immediate) warming = { id: which, step: prepare() };
      }
      if (warming?.id !== which) return 1;
      const progress = warming.step();
      if (progress >= 1) warming = undefined;
      return 0.9 + progress * 0.1;
    }
    if (!pending) {
      const part: Part = room
        ? needsCity(p) ? "extension" : "earlier"
        : which === 0 && p.stage >= 5 ? "late" : "start";
      const group = new T.Group();
      pending = {
        id: which,
        work: part === "extension" ? afterTrain(camera, group) :
          part === "earlier" ? toTrain(camera, renderer, false, group) : assemble(which, camera, renderer, part === "late", group),
        part,
        group,
      };
      pending.group.name = part === "late" ? "云岸里" : part === "extension" ? "老屋" : names[which];
      performance.mark(`enter ${pending.group.name}`);
    }
    const { work, group, id, part } = pending;
    const first = scene.children.length;
    const { done, value } = work.next();
    if (done) fuse(true);
    for (const obj of scene.children.slice(first)) group.add(obj);
    if (done) {
      if (id === 0) joinLights(group);
      if (part === "extension" || part === "earlier") {
        const city = rooms.get(0)!;
        city.group.add(group);
        if (part === "extension") later = value;
        else {
          const base = city.draw;
          city.draw = (game) => { value(game); base(game); };
          city.laterStart = false;
        }
        city.cold = true;
      } else rooms.set(id, { group, draw: value, cold: true, laterStart: part === "late" });
      pending = undefined;
      performance.mark(`built ${group.name}`);
      // A train or darkroom insert can assemble the set but must not
      // prepare the city camera at the coordinates of the temporary room.
      if (id !== which || p.years || p.lab) return 0;
      if (needsCity(p) || needsStreet(p)) return 0.54;
      rooms.get(id)!.cold = false;
      if (!immediate) {
        warming = { id, step: prepare() };
        return 0.9;
      }
      return 1;
    }
    if (id !== which) return 0;
    if (part === "extension") return 0.54 + value * 0.36;
    return value * (needsCity(p) ? 0.54 : 0.9);
  }
  return {
    step,
    rest,
    returnTrip(p: Play) {
      if (needsCity(p) || needsStreet(p) || !rooms.has(p.story.district)) step(p, true);
    },
    ready: (p: Play) => {
      const which = p.story.district;
      const room = rooms.get(which);
      return !!room && !room.cold && !needsCity(p) && !needsStreet(p) && warming?.id !== which;
    },
    loaded: () => Array.from(rooms.keys()),
    // Same steps for a fixed-time run. The clock is suspended during loading.
    finish(p: Play) {
      const which = p.story.district;
      if (warming?.id === which) warming = undefined;
      while (!rooms.has(which) || rooms.get(which)?.cold || needsCity(p) || needsStreet(p)) step(p, true);
    },
    draw(p: Play) {
      const room = rooms.get(p.story.district);
      if (!room) return;
      if (active !== room) {
        rest(p);
        scene.add(room.group);
        active = room;
      }
      room.draw(p);
      if (p.story.city) later?.(p);
    },
  };
}
