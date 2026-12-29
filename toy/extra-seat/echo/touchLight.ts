import type { PerspectiveCamera } from "three";
import type { Play } from "./play";
import type { LightEdge } from "./lightEdge";
import { hallX, stops } from "./afterHours";
import { doorGrips, reunionActions, reunionDoors, reunionPhone } from "./reunionPlan";
import { datePlan, riverX } from "./datePlan";
import { streetLight } from "./streetLight";
import { shutters } from "./lastFlight";
import { screenY, ticket } from "./clinic";
import { shore } from "./wharf";

const half = Math.PI / 2;
const back = Math.PI;

function evenings(light: LightEdge, p: Play) {
  const h = p.story.hours;
  if (h.end || h.credit || h.schedule.walking) return;
  const aim = h.aim(p);
  if (h.done) {
    if (h.round === 2 && p.z > 18.2) {
      for (const door of ["home", "scheduled"] as const) {
        if (door === "scheduled" && h.schedule.active) continue;
        light.face(door, aim === door, stops[door].x, 1.047, 24.232, 0.806, 0.099);
      }
    }
    return;
  }
  // Same colour and range for both destinations. The sheen falls on the
  // paper, socket or slot, not the entire piece of furniture behind it.
  if (!h.started) {
    if (h.round === 0) light.face("printer", aim === "desk", hallX + 0.516, 1.185, 8.352, 0.449, 0.222, back, -0.53, 0.018, 8);
    if (h.round === 1) light.face("model", aim === "desk", hallX, 0.5, 8.17, 1.05, 0.292, back, 0, 0.014, 8);
    return;
  }
  const a = aim === "assign";
  const r = aim === "release";
  if (h.round === 0) {
    light.face("rota", a, stops.assign.x, 0.944, 16.58, 0.674, 0.43, back, -1.218);
    light.face("socket", r, hallX - 4.904, 0.471, stops.release.z, 0.191, 0.191, half, 0, 1);
  } else if (h.round === 1) {
    light.top("deposit", a, stops.assign.x, 1.097, 16.625, 0.315, 0.422, 0, 0.006);
    if (!h.clinic.age && !h.clinic.held) {
      const lean = h.clinic.lift * 0.28;
      light.face("slip", r, hallX + ticket.x, ticket.y + 0.006 + 0.089 * Math.sin(lean), ticket.z, 0.284, 0.184, half, -half + lean, 0.005);
    }
    if (h.clinic.age || h.clinic.held) light.top("cloth", r, hallX + ticket.x - 0.036, ticket.y + 0.046, ticket.z - 0.336, 0.294, 0.29, 0, 0.007);
    if (h.clinic.calling && h.clinic.age >= 1.16) {
      const near = h.clinic.near(p);
      h.clinic.counters.forEach((q, i) => {
        if ((p.z - q.z) * q.front > 0.06) {
          light.face("counter", !aim && i === near, q.x, screenY, q.z + q.front * 0.005, 0.79, 0.358, q.front > 0 ? 0 : back, 0, 0.015, 7);
        }
      });
    }
  } else {
    if (h.stamped) return;
    light.face("bridegroom", a, stops.assign.x + 0.243, 1.145, 16.516, 0.416, 0.191, back, -0.16, 0.005);
    light.top("seat", r, hallX - 5.116, 0.844, 12.957, 0.372, 0.108, half, 0.006);
  }
}

function pier(light: LightEdge, p: Play) {
  const w = p.story.wharf;
  if (w.mode !== "wait" && w.mode !== "after") return;
  for (const x of [0.282, 0.67]) light.face("projector", w.close(p), shore + x, 1.47, 7.826, 0.304, 0.304, back, 0, 1, 8);
}

export function touchLight(light: LightEdge, p: Play, camera: PerspectiveCamera) {
  const s = p.story;
  if (p.mode !== "play" || s.phone || s.falling || (s.wake < 0.52 && s.indoors) ||
    s.transition > 0 || p.walk.framing || p.walk.photo) return;
  if (!light.begin(camera, p)) return;
  if (s.hours.inside) evenings(light, p);
  else if (s.wharf.active) pier(light, p);
  else if (s.city) streetLight(light, p);
  else if (s.indoors) home(light, p);
  else if (s.chapter === "date" || s.last) dates(light, p);
  light.finish();
}

// Door furniture, not people, responds to the same light as the date props.
function home(light: LightEdge, p: Play) {
  const s = p.story;
  const h = s.homeLife;
  if (s.clink > 0 || h.sitting || s.rising > 0.36) return;
  const action = s.near(p);
  const kind = action?.kind;
  if (p.z < 5.5) {
    if (p.pitch < -0.17 || p.listening) light.top("phone", kind === "phone", reunionPhone.x, reunionPhone.y + 0.004, reunionPhone.z, 0.104, 0.208, -half + 0.2, 0.012, 2.8);
    if (p.x < 98.38 && p.z > 0.24) {
      if (!h.washer) light.face("washer", kind === "washer", 96.873, 0.428, reunionActions.washer.z, 0.422, 0.422, half, 0, 1, 2.8);
      if (!h.sink) light.top("sink", kind === "sink", 96.475, 1.019, reunionActions.sink.z, 0.432, 0.432, 0, 1, 2.8);
    }
    if (s.second && !h.umbrella) light.face("umbrella", kind === "umbrella", 98.861, 1.493, 4.58, 0.109, 0.51, half, 0, 0.052, 3.3);
  }
  const side = p.z < 5.5 ? -1 : 1;
  if (!s.progress[0]) light.face("203", kind === "portal", 99.355, 1.043, 5.5 + side * 0.118, 0.198, 0.045);
  if (!s.progress[1] || (action?.kind === "portal" && action.index === 1)) {
    const button = doorGrips[1][0];
    light.face("lift", kind === "portal", button.x, button.y, button.z - 0.008, 0.15, 0.45, back, 0, 0.014, 6.1);
  }
  if (action?.kind === "portal" && action.index !== 1 && s.openDoors[action.index]) {
    const hotel = action.index === 2;
    for (const grip of doorGrips[action.index]) {
      const x = grip.x + Math.sign(p.x - grip.x) * (hotel ? 0.175 : 0.118);
      light.face(hotel ? "banquet" : "203", true, x, grip.y, grip.z, hotel ? 0.051 : 0.198, hotel ? 0.51 : 0.045, half);
    }
  }
  if (!s.progress[2]) {
    for (const dx of [-1, 1]) light.face("banquet", kind === "portal", 100 + dx * 0.128, 1.126, reunionDoors[2].z + (p.z < 66.8 ? -0.175 : 0.175), 0.051, 0.51);
  }
  if (p.z < 55.52) light.top("chair", kind === "chair", 100, 0.824, 55.996, 0.225, 0.225, 0, 1, 3.4);
}

function dates(light: LightEdge, p: Play) {
  const s = p.story;
  const b = s.before;
  if (s.chase && s.last) {
    const current = s.flight.near(p);
    shutters.forEach((q, i) => {
      const gate = s.flight.gates[i];
      if (gate.armed || gate.used || s.woman.z >= q.z - 0.52 || p.z >= q.z - 0.25) return;
      light.face("shutter", current === i, q.x, 3.274, q.z - 0.255, 1.61, 0.324, back, 0, 0.011, 8.3);
    });
    return;
  }
  if (s.last || s.chase || b.result || !["outside", "hello"].includes(b.phase)) return;
  const ready = !!b.near(p);
  if (!s.round) {
    const { x, z } = datePlan.table;
    for (const sign of [-1, 1]) light.top("cups", ready, x + sign * 0.028, 0.935, z + sign * 0.358, 0.129, 0.129, 0, 1, 4.1);
    light.top("receipt", ready, x + 0.262, 0.819, z - 0.217, 0.232, 0.132, 0.13, 0.011, 4.1);
  } else {
    const cafe = s.round === 1;
    const angle = cafe ? 1.932 : 2.628;
    const r = (cafe ? 0.064 : 0.136) + 0.022;
    const x = riverX + (cafe ? 9.716 : -14.131) + r * Math.sin(angle);
    const z = (cafe ? 20.762 : 25.141) + r * Math.cos(angle);
    light.face("reservation", ready, x, cafe ? 1.194 : 0.991, z, 0.29, 0.188, angle, 0, 0.008, 5.5);
  }
}
