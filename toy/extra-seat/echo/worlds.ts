import { trainReply } from "./trainReply";
import { walkView } from "./walkView";
import { arrivalHall } from "./lobby";
import * as T from "three";
import { fuse, scene } from "./art";
import { build } from "./building";
import { station } from "./station";
import { street } from "./street";
import { actors } from "./actors";
import { dawn } from "./dawn";
import { interiors } from "./interior";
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
type Visit = { group: T.Group; draw: Render };

// Each step finishes a complete room, so construction can yield between rooms.
// Rendered geometry and dynamic collision shapes are installed together once,
// even if the player switches to a checkpoint partway through a transition.
function* assemble(which: District, camera: T.Camera, renderer:T.WebGLRenderer): Work {
  if (which === 1) {
    const rental = yield* stagedReunion();
    yield 0.58;
    const people = family();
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
    const cast = meetings();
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
  const building = build();
  const lift = arrivalHall(camera);
  yield 0.18;
  const rain = street(camera);
  yield 0.384;
  const update = actors();
  yield 0.44;
  const walk = walkView();
  const reply = trainReply();
  const sub = station(camera);
  yield 0.56;
  const interior = interiors(camera);
  yield 0.713;
  const after = mechanisms();
  const morning = dawn();
  yield 0.81;
  const guests = weddingGuests();
  const plans = maps();
  yield 0.87;
  const rooms = wings(camera);
  yield 0.966;
  return (p: Play) => {
    rooms(p);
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
    update(p);
    lift(p);
    walk(p);
    reply(p, renderer, camera);
    plans(p.pair);
    sub(p);
    interior(p);
    after(p);
    morning(p);
    guests(p);
  };
}

const names = ["南边二巷", "出租屋 · 203", "汀岸里"];
export function chapters(camera: T.Camera, renderer:T.WebGLRenderer) {
  const rooms = new Map<District, Visit>();
  let active: Visit | undefined;
  let pending: { id: District; work: Work; group: T.Group } | undefined;
  function step(which: District) {
    if (rooms.has(which)) return 1;
    if (!pending) {
      pending = {
        id: which,
        work: assemble(which, camera, renderer),
        group: new T.Group(),
      };
      pending.group.name = names[which];
      performance.mark(`enter ${which}`);
    }
    const { work, group, id } = pending;
    const first = scene.children.length;
    const { done, value } = work.next();
    if (done) fuse(true);
    for (const obj of scene.children.slice(first)) group.add(obj);
    if (done) {
      rooms.set(id, { group, draw: value });
      pending = undefined;
      performance.mark(`built ${id}`);
      return id === which ? 1 : 0;
    }
    return id === which ? value : 0;
  }
  return {
    step,
    ready: (which: District) => rooms.has(which),
    loaded: () => Array.from(rooms.keys()),
    // Same steps for a fixed-time run. The clock is suspended during loading.
    finish(which: District) {
      while (!rooms.has(which)) step(which);
    },
    draw(p: Play) {
      const room = rooms.get(p.story.district);
      if (!room) return;
      if (active !== room) {
        if (active) {
          active.group.removeFromParent();
          // Hide hand-held props on the player camera as we leave the city.
          if (active === rooms.get(0)) active.draw(p);
        }
        scene.add(room.group);
        active = room;
      }
      room.draw(p);
    },
  };
}
