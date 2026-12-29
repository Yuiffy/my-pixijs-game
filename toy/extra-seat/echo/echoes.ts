import { Footfalls } from "./footfalls";
import { LastMeal } from "./lastMeal";
import { enterYears } from "./pressureYears";
import { familyDoor } from "./pressureBook";
import {
  banquetTables,
  bells,
  clamp,
  dist,
  exits,
  inside,
  panels,
  visible,
  shifts,
  type Point,
} from "./plan";
import type { Play } from "./play";

export type Pose = Point & {
  yaw: number;
  step: number;
  time: number;
  low: boolean;
  sneak: number;
  walk: number;
  pitch: number;
  rush: number;
};
export const delay = 6;
export const seats = [1, -1].flatMap((side) => [0, 1, 2].map((i) => {
    const a = i === 0 ? 0 : (side * (i === 1 ? 2 : 4) * Math.PI) / 3;
    const r = (i === 0 ? 1.32 : 1.29) + 0.29;
    return {
      x: side * banquetTables.x + Math.sin(a) * r,
      z: (i === 0 ? banquetTables.front : banquetTables.rear) + Math.cos(a) * r,
      angle: a + Math.PI,
      pad: i,
    };
  }),);

export class Echoes {
  meal = new LastMeal();
  phase = 0;
  previous = 0;
  open = [false, false];
  doors = [0, 0, 0];
  ending = -1;
  flash = 0;
  ringing = -1;
  nextSample = 0;
  tracks = new Footfalls();
  record: Pose[] = [];
  copies: Pose[] = [];
  occupied = [false, false, false];
  atPad = [0, 0, 0];
  private replayRoom = -1;
  private replayBars = shifts[1].map(() => ({ here: [false, false], since: 0, until: 0 }));
  start = 0;
  invited = [false, false, false];
  guests = seats.map(() => ({ here: false, turn: 0, toast: 0, warmth: 0 }));
  distraction: (Point & { until: number }) | null = null;
  arrived = -1;
  constructor(stage: number, gates?: boolean[]) {
    // Later checkpoints stand on the far side of the 148 door. Its bell
    // is on the showroom side, so restore the same route that led out.
    if (stage >= 5) {
      this.phase = 2;
      this.previous = 1;
    }
    this.open = [stage > 5 || !!gates?.[0], stage > 6 || !!gates?.[1]];
    for (const panel of panels) {
      const passage =
        panel.phase === this.phase ||
        (panel.phase >= 3 && panel.phase < 5 && this.open[panel.phase - 3]);
      panel.slide = Number(!!passage);
      panel.box.h = passage ? 0 : 3;
    }
  }
  ring(game: Play, p: Point) {
    if (game.region === 6) this.distraction = { x: p.x, z: p.z, until: game.clock + 2.65 };
    const i = bells.findIndex((b) => dist(b, p) < 1.45 && visible(p, b, 0.008, 1.35));
    if (i >= 0 && game.region === 4) {
      if (i === 3) {
        if (this.phase === 2) this.phase = this.previous;
        else {
          this.previous = this.phase;
          this.phase = 2;
        }
      } else this.phase = this.phase === 0 ? 1 : 0;
      this.ringing = i;
      this.flash = 1.35;
      game.sound("walls", p);
      if (this.phase === 1) game.sound("answerSteps", { x: i === 2 ? 17.1 : -17.1, z: 102 });
      if (this.phase === 2) game.sound("keysJingle", { x: 0, z: 105.43 });
      if (game.hunter.state === "idle" && game.stage === 4) game.hunter.wake(4, 2.75, game);
    }
    if (game.region === 7) {
      exits.forEach((door, j) => {
        if (dist(door, p) < 2.04) {
          this.doors[j] = 10;
          game.sound("gate", p);
        }
      });
    }
  }
  sample(game: Play, now: number) {
    if (!this.start) this.start = now;
    const sampled = now >= this.nextSample;
    if (sampled) {
      this.nextSample = now + 0.025;
      this.record.push({
        x: game.x,
        z: game.z,
        yaw: game.yaw,
        time: now,
        step: game.stride,
        low: game.low,
        sneak: clamp((1.58 - game.eye) / 0.58),
        walk: game.walking,
        rush: game.rush,
        pitch: game.pitch,
      });
    }
    while (
      this.record.length > 2 &&
      this.record[1].time < now - 2 * delay - 0.04
    ) this.record.shift();
    const copies: Pose[] = [];
    for (let i = 1; i <= game.region - 4; i++) {
      const t = now - i * delay;
      const k = this.record.findIndex((v) => v.time >= t);
      if (k <= 0) continue;
      const a = this.record[k - 1];
      const b = this.record[k];
      const f = clamp((t - a.time) / (b.time - a.time));
      copies.push({
        x: a.x + (b.x - a.x) * f,
        z: a.z + (b.z - a.z) * f,
        yaw: a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * f,
        step: a.step + (b.step - a.step) * f,
        low: a.low,
        sneak: a.sneak + (b.sneak - a.sneak) * f,
        walk: a.walk + (b.walk - a.walk) * f,
        rush: a.rush + (b.rush - a.rush) * f,
        pitch: a.pitch + (b.pitch - a.pitch) * f,
        time: t,
      });
    }
    this.copies = copies;
    const room = game.region - 5;
    if (this.open[room]) this.tracks.clear();
    else if (sampled) this.tracks.land(game, room, delay);
  }
  arrivals(pad: Point, now: number, amount: number) {
    const times = [];
    for (let i = 1; i <= amount; i++) {
      const start = now - i * delay;
      const mark = this.record.find(
        (r) => r.time >= start && dist(pad, r) < 1.41,
      );
      if (mark && mark.time - start > 0.06) times.push(mark.time - start);
    }
    return times;
  }
  // Read-only feedback. The actual pose, never this time estimate, releases
  // a place. Keep a bright end visible through the last interpolation frame.
  replayFraction(i: number, now: number) {
    const bar = this.replayBars[i];
    if (!bar.until) return 0;
    return 0.06 + 0.94 * clamp((bar.until - now) / Math.max(0.001, bar.until - bar.since));
  }
  private updateBars(game: Play, room: number) {
    const active = shifts[room] && !this.open[room] ? room : -1;
    if (active !== this.replayRoom) {
      for (const bar of this.replayBars) {
        bar.here.fill(false);
        bar.until = 0;
      }
      this.replayRoom = active;
    }
    if (active < 0) return;
    let audible = !game.story.phone && !game.story.line && !game.side.target && (this.occupied.some(Boolean) || game.listening);
    for (let i = 0; i < this.occupied.length; i++) {
      const pad = shifts[room][i];
      const bar = this.replayBars[i];
      if (!this.occupied[i] || this.atPad[i] > 0 || game.side.occupies(room, i)) {
        if (audible && bar.until && !this.occupied[i]) {
          game.sound("padOff", pad);
          audible = false;
        }
        if (bar.until) {
          bar.here.fill(false);
          bar.until = 0;
        }
        continue;
      }
      // Only an unassisted replay is here. Look ahead once per arriving
      // double. If both stand here, keep the later departure, not their sum.
      for (let k = 0; k < bar.here.length; k++) {
        const q = this.copies[k];
        const wasHere = bar.here[k];
        bar.here[k] = !!q && dist(q, pad) < 1.41;
        if (wasHere || !bar.here[k]) continue;
        const leave = this.record.find(r => r.time > q.time && dist(r, pad) >= 1.41);
        // The player may have just left between two recording samples.
        const until = game.clock + ((leave?.time ?? game.clock) - q.time);
        if (until > bar.until) {
          bar.since = game.clock;
          bar.until = until;
        }
      }
    }
  }
  dinner(game: Play, dt: number) {
    const focus =
      this.distraction && this.distraction.until > game.clock
        ? this.distraction
        : game;
    this.occupied.forEach((on, i) => {
      if (on) this.invited[i] = true;
    });
    let seated = false;
    seats.forEach((q, i) => {
      const guest = this.guests[i];
      const facing =
        (q.x - game.x) * Math.sin(game.yaw) +
        (q.z - game.z) * Math.cos(game.yaw);
      if (!guest.here && this.invited[q.pad] && facing < -0.36) {
        guest.here = true;
        if (!seated) game.sound("table", q);
        seated = true;
      }
      if (!guest.here) return;
      const { visit } = game.side;
      const serving = visit.helper === i;
      const close = clamp((4.64 - dist(q, game)) / 1.53);
      const offer = visit.offered(game, i) && focus === game;
      const salute = serving ? clamp(visit.toast * 1.68) : offer ? close : 0;
      guest.toast += (salute - guest.toast) * clamp(dt * 4.61);
      guest.warmth += (Number(visit.helper >= 0) - guest.warmth) * clamp(dt * 2.72);
      const target = Math.atan2(focus.x - q.x, focus.z - q.z) - q.angle;
      const delta = target - guest.turn;
      guest.turn +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) *
        clamp(dt * (focus === game ? 3.31 : 8));
    });
  }
  tick(game: Play, dt: number) {
    this.flash -= dt;
    const room = game.region - 5;
    if (room === 0 || room === 1) {
      this.sample(game, game.clock);
      const former = this.occupied;
      this.occupied = shifts[room].map((pad, i) => {
        const standing = dist(pad, game) < 1.41;
        this.atPad[i] = standing ? this.atPad[i] + dt : 0;
        return (
          standing ||
          game.side.occupies(room, i) ||
          this.copies.some((q) => dist(q, pad) < 1.41)
        );
      });
      if (room === 1) this.dinner(game, dt);
      if (!this.open[room]) {
        if (this.occupied.some((lit, i) => lit && !former[i])) game.sound("relay");
        if (this.occupied.every(Boolean)) {
          this.open[room] = true;
          this.tracks.clear();
          game.sound("gate", panels[room + 5]);
          game.save();
        }
      }
    } else {
      this.copies = [];
      this.tracks.clear();
      this.record = [];
      this.start = 0;
    }
    this.updateBars(game, room);
    for (const panel of panels) {
      const { phase, box } = panel;
      const on =
        phase < 3
          ? this.phase === phase
          : phase < 5
            ? this.open[phase - 3]
            : this.doors[phase - 5] > 0;
      // A changing wall cannot crush either actor or trap one inside the collider.
      if (
        !on &&
        panel.slide > 0.68 &&
        (inside(game.x, game.z, box, 0.36) ||
          inside(game.hunter.x, game.hunter.z, box, 0.34))
      ) continue;
      panel.slide = clamp(panel.slide + dt * (on ? 1.28 : -1.04));
      box.h = panel.slide > 0.68 ? 0 : 3;
    }
    this.doors = this.doors.map((t) => Math.max(0, t - dt));
    if (game.z > 165.92 && this.arrived === -1) {
      this.arrived = game.x < -6 ? 0 : game.x > 6 ? 2 : 1;
      game.sound("safe");
      game.hunter.state = "idle";
      this.doors = [0, 0, 0];
    }
    if (this.arrived >= 0 && !this.meal.reconciled && game.z > familyDoor) {
      enterYears(game, { address: this.arrived, past: game.homecoming.past });
      game.sound("feast");
      game.save();
      return;
    }
    if (this.arrived >= 0) this.meal.tick(game, dt);
    else if (game.region === 7) this.meal.listen(game, dt);
    if (game.z > 179.35 && this.meal.reconciled) {
      this.ending = this.arrived;
      this.meal.beginFilm(game);
      game.mode = "end";
      game.sound("keepsake");
      game.save();
    }
  }
}
