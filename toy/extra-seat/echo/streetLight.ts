import { memoryLight } from "./memoryLight";
import { casePlace } from "./saturday";
import type { LightEdge } from "./lightEdge";
import type { Play } from "./play";
import { insideCarriage, sample } from "./trainStory";
import { mailbox, machine, bells, doors, ground, plates, gates, shifts, exits } from "./plan";
import { supperPoint, seesTable } from "./underOneUmbrella";
import { badgeReaders, drawings, easel } from "./insideVisit";
import { phonePlace, tablePlace } from "./lastMeal";
import { blanket, inspection, icebox, oven } from "./sidePlan";

const half = Math.PI / 2;
const y = -7.2;

function breakfast(light: LightEdge, p: Play) {
  const { arrived, meal } = p.echoes;
  if (!meal.available(p)) return;
  const n = p.nearby;
  if (!meal.saturday.sent) {
    const spot = casePlace(arrived);
    light.top("projection-tickets", n?.kind === "tickets", spot.x - 0.225, y + 1.014, spot.z - 0.03, 0.346, 0.274, 0, 0.012);
  }
  if (meal.answered) return;
  if (meal.served) {
    const q = phonePlace(arrived);
    light.top("morning-phone", n?.kind === "call", q.x, y + 0.915, q.z, 0.252, 0.128, half, 0.015);
  } else {
    const q = tablePlace(arrived);
    light.top("bowl", n?.kind === "lay", q.x + 0.77, y + 1.001, q.z - 0.507, 0.263, 0.263, 0, 1);
  }
}

function noodleShop(light: LightEdge, p: Play, n: Play["nearby"]) {
  const w = p.walk;
  if (w.story.signal || w.alarm || (!w.sitDown && !seesTable(p))) return;
  const { x, z } = supperPoint;
  const side = w.seatSide;
  const { tea } = w;
  const cup = (dx: number, dz: number, live: boolean) => {
    light.top("tea", live, x + side * dx, -2.713, z + side * dz, 0.112, 0.112, 0, 1);
  };
  if (!w.sitDown) {
    const near = n?.kind === "noodles";
    // The meal is over. Only a deliberate listen recalls Lin's cup.
    if (w.story.tea) {
      if (p.glint && near) cup(-0.247, 0.276, true);
      return;
    }
    cup(-0.247, 0.276, near);
    cup(0.415, -0.273, near);
    cup(0.071, -0.423, near);
  } else if (!tea.poured && w.seatedGirl > 0.76) cup(-0.247, 0.276, true);
  else if (tea.waiting) {
    cup(0.071 + 0.068 * tea.threat, -0.423 + 0.089 * tea.threat, tea.aim(p));
  }
}

function oldStreet(light: LightEdge, p: Play, n: Play["nearby"]) {
  const target = n?.kind === "extra" && "activity" in n ? n.activity : "";
  if (p.region === 4) {
    bells.forEach((b, i) => {
      light.top("bell", n?.kind === "bell" && n.index === i, b.x, y + 1.543, b.z, 0.461, 0.461, 0, 1, 4.4);
    });
    if (!p.side.visit.drawing) drawings.forEach((q, i) => {
        light.face(
          "drawing",
          n?.kind === "extra" && "activity" in n && n.activity === "drawing" && n.index === i,
          q.x,
          y + 1.63,
          q.z - 0.023,
          1.12,
          0.748,
          Math.PI,
          0,
          0.008,
          4.6,
          -0.033,
        );
      });
    if (p.x > 17 && !p.side.measured) {
      if (!p.side.measuring) light.face("measure", target === "measure", 20.409, y + 0.975, 97.128, 0.213, 0.174, 0, 0, 0.081);
      else {
        const q = inspection[p.side.hook + 1];
        if (q) light.top("hook", target === "measure", q.x, y + 1.033, q.z, 0.104, 0.104, 0, 1);
      }
    }
  }
  const room = p.region - 5;
  if (room < 0 || room > 1) return;
  const q = p.side;
  if (room === 1 && q.visit.mayTurn(p)) {
    light.face("portrait", target === "portrait", easel.x + 0.032, y + 1.355, easel.z - 0.049, 1.012, 0.841, easel.yaw, 0, 0.009, 6.5);
  }
  if (!p.echoes.open[room] && !q.visit.covers(room, 0)) {
    const reader = badgeReaders[room];
    light.face("badge", target === "badge", reader.x - 0.19, y + 1.429, reader.z, 0.492, 0.369, -half, 0, 0.022);
  }
  if (!p.echoes.open[room] && p.glint) shifts[room].forEach((pad, i) => {
      if (!p.echoes.occupied[i]) light.top("footsteps", false, pad.x, y + 0.056, pad.z, 1.4, 1.4, 0, 1);
    });
  if (room === 0 && p.x < -15 && !q.fed) {
    if (q.lunch === "cold") light.face("fridge", target === "meal", icebox.x - 0.527, y + 1.735, 115.239, 0.066, 0.398, 0, 0, 0.012, 5.5);
    if (q.lunch === "box" || q.lunch === "hot") light.face("oven", target === "meal", -25.647, y + 1.511, oven.z + 0.126, 0.721, 0.457, half, 0, 0.012);
  }
  if (room === 1 && !q.rested && p.x > 15) {
    if (!q.carried) light.face("cot", target === "rabbit", 19, y + 0.618, 133.718, 0.629, 0.202, Math.PI, 0, 0.008, 4.9, 0.04);
    else if (q.progress === 1) light.top("bedding", target === "rabbit", blanket.x + 0.616, y + 0.806, blanket.z, 0.092, 1.228, 0, 0.039);
  }
}

export function streetLight(light: LightEdge, p: Play) {
  const s = p.story;
  if (s.landing.photo > 0 || p.walk.alarm) return;
  if (p.echoes.arrived >= 0) {
    breakfast(light, p);
    return;
  }
  const n = p.nearby;
  if (!p.walk.sitDown) memoryLight(light, p, n);
  if (p.stage < 2 && p.z <= 5.1 && !s.landing.taken) {
    light.face("letter", s.landing.near(p) !== null, -8.581, 1.337, mailbox.z, 0.272, 0.13, half, 0, 0.006, 5.3, -0.119);
  }
  if (p.together && p.stage === 1) noodleShop(light, p, n);
  if (p.region === 0 && !p.stitch) {
    const active = n?.kind === "pedal";
    light.top("pedal", active, machine.x, 0.171, machine.z, 0.571, 0.344);
    light.top("patch", active, machine.x + 0.267, 0.902, machine.z - 0.141, 0.224, 0.115);
  }
  if (p.region === 0 || p.region === 4) {
    doors.forEach((d, i) => {
      if (i === 0 && p.pair) return;
      const forward = p.z < d.z ? -1 : 1;
      light.face(
        "door",
        n?.kind === "door" && n.index === i,
        d.x - d.progress * d.width + forward * (d.width * 0.28 - 0.08),
        ground(d.z) + 1.059,
        d.z + forward * 0.136,
        0.214,
        0.037,
        0,
        0,
        0.01,
        4.7,
      );
    });
  }
  if (p.region === 2 && !gates[2].open) {
    plates.forEach((q, i) => {
      if (!p.pressure[i]) light.top("pair", false, q.x, y + 0.063, q.z, 1.59, 1.59, 0, 1, 6.8);
    });
  }
  if (p.region === 3 && insideCarriage(p) && !p.lineRide.closed) {
    light.face("album", p.lineRide.near(p), sample.x, y + 0.711, 76.304, 0.632, 0.423, Math.PI, -0.777, 0.009, 4.6);
  }
  if (p.region >= 4 && p.region <= 6) oldStreet(light, p, n);
  if (p.region === 7 && p.z < 165) {
    exits.forEach((e, i) => {
      if (p.echoes.doors[i]) return;
      for (const sign of [-1, 1]) {
        light.face("exit", p.echoes.meal.looking === i, e.x + sign * 0.088, y + 1.047, e.z - 0.221, 0.049, 0.315, 0, 0, 0.024, 8.6);
      }
    });
  }
}
