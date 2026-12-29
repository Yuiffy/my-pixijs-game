import { Clinic } from "./clinic";
import { awakeAt, callCount, firstLight } from "./wakeTime";
import { Schedule, lastKnob, offset } from "./schedule";
import { block, clamp, dist, type Point } from "./plan";
import { facing, ramp } from "./walker";
import type { Play } from "./play";
import type { Phrase } from "./lines";

// Each appointment empties into a different version of the same floor.
// Nothing about a date's answer or how the player treats her buys a free evening.
export const hallX = 300;
export const exitZ = 26.65;
// The shape projected on the carpet is the exact footprint of the lamp.
// The two tables are outside it, including at the ends of the swing.
export const sweep = { z: 12.335, rx: 0.8, rz: 2.01 };
const at = (x: number, z: number) => ({ x: hallX + x, z });
export const stops = {
  desk: at(0, 8.33),
  assign: at(2.12, 16.48),
  release: at(-4.95, 13.12),
  next: at(0, 24.74),
  scheduled: at(4.25, 24.35),
  home: at(-4.25, 24.35),
};
export const errands = [
  {
    where: "设计部",
    time: "周五　21:47",
    item: "补休单",
    ask: "送印最后一版",
    red: "签收周末排班",
    green: "拔下电源",
    spill: "加班",
  },
  {
    where: "样板间",
    time: "周六　16:10",
    item: "认购单存根",
    ask: "试算月供",
    red: "交定金",
    green: "撕掉认购单",
    spill: "还贷",
  },
  {
    where: "春茗阁",
    time: "除夕　18:17",
    item: "我的席签",
    ask: "拿起席签",
    red: "插入席签",
    green: "放下席签",
    spill: "入席",
  },
];
export type Outcome = "rest" | "loop" | "loan";
export type HoursSave = { inside: boolean; kept: (boolean | null)[]; reserved?: true; reply?: Phrase[] };
const context: Phrase[] = ["freeFilm", "saleDad", "hallPaper"];
const accept: Phrase[] = ["deskTake", "saleTake", "hallTake"];
const decline: Phrase[] = ["deskKeep", "saleKeep", "hallKeep"];
const replies = new Set<Phrase>([...context, ...accept, ...decline, "keepFilm", "lastFerry", "missFilm", "shoreLine"]);
type Mark = keyof typeof stops;
export const endings = {
  rest: {
    name: "自然醒",
    time: "明天　 /　 没定闹钟",
    words: "你没定闹钟。第二天六点，妈连打了四通电话。\n「你答应回来吃饭的。人家姑娘已经出门了。」",
  },
  loop: {
    name: "这个男孩，你见一下",
    time: "又一年　 /　 18 : 17",
    words: "表妹没再回语音。家族群里多了一张照片。\n两杯咖啡，没拍到人。",
  },
  loan: {
    name: "第三百六十期",
    time: "三十年后　 /　 06 : 42",
    words: "房贷还清了。客厅很大，连按键音也有回声。\n存折上夹着一张爸爸没去复诊的挂号单。",
    reserved: "房贷还清了。客厅很大，连按键音也有回声。\n爸留着那张号单，在上面写了「小宁陪我来的」。",
  },
};
export const cubes = [
  // front and rear banks of workstations, models and banquet tables
  { x: 3.97, z: 5.9, w: 3.54, d: 2.33 },
  { x: 3.94, z: 10.14, w: 3.43, d: 2.37 },
  { x: 5.15, z: 16.24, w: 2.17, d: 2.34 },
];
const gate = block(hallX - 1.72, hallX + 1.72, 18.88, 19.12, 3.4, "hoursGate");
const far = block(hallX - 1.72, hallX + 1.72, 24.62, 24.82, 3.4, "hoursDoor");
function clearTo(g: Play, q: Point, range: number) {
  const d = dist(g, q);
  if (d >= range || g.pitch > 0.53) return false;
  // A close prop can fill the screen. Still let the player turn away
  // to look elsewhere without committing to a choice behind them.
  return Math.cos(g.yaw - facing(g, q)) > (d < 0.92 ? 0.08 : 0.5);
}
function pressing(g: Play) {
  return g.keys.has("KeyE") || g.keys.has("Space") || g.keys.has("MouseLeft");
}
export function hoursBounds() {
  const wall = (x: number, z: number, w: number, d: number, h = 3.65) => block(hallX + x - w / 2, hallX + x + w / 2, z - d / 2, z + d / 2, h, "hours");
  wall(0, -0.64, 14, 0.2);
  for (const side of [-1, 1]) {
    wall(side * 6.92, 12.23, 0.22, 27.62);
    wall(side * 4.34, 1.46, 5.28, 0.18);
    wall(side * 1.82, 0.4, 0.18, 2.14);
    wall(side * 4.33, 19, 5.36, 0.36);
    if (side < 0) wall(-4.31, 24.84, 5.4, 0.58);
    else {
      wall(2.45, 24.84, 1.51, 0.58);
      wall(6.17, 24.84, 1.79, 0.58);
    }
    wall(offset + side * 1.23, 36.63, 0.29, 24.69);
    wall(side * 1.73, 26, 0.22, 2.8);
    for (const q of cubes) wall(side * q.x, q.z, q.w, q.d, 1.24);
  }
  wall(offset, lastKnob + 0.04, 2.5, 0.18);
  wall(0, 8.88, 2.46, 1.45, 1.33);
  wall(2.12, 16.78, 2.14, 1.1, 1.47);
  wall(-5.39, 13.12, 1.25, 1.82, 1.21);
}
export const costs = [6350, 4980];
export const salary = 7380;
export const food = 2840;
export class AfterHours {
  inside = false;
  kept: (boolean | null)[] = [null, null, null];
  round = 0;
  schedule = new Schedule(hallX);
  clinic = new Clinic(hallX);
  age = 0;
  clock = 0;
  started = false;
  term = 0.5;
  readout = 0;
  short = false;
  long = false;
  confirmed = false;
  held = 0;
  smudge = 0;
  heat = 0;
  spill = 0;
  releaseAt = -1;
  end: Outcome | null = null;
  film = 0;
  private queue: Phrase[] = [];
  private savedReply: Phrase[] = [];
  private noise = 0;
  private marker: Mark | null = null;
  private trigger = true;
  private foundGuide = false;
  private countdown = 0;
  private fading = false;
  private decisionAge = 0;
  private phase = 0;
  private swish = 0;
  private grace = 0;
  private told = false;
  private scroll = 0;
  private quoteTime = 0;
  get count() {
    return this.kept.filter((x) => x === true).length;
  }
  get choice() {
    return this.kept[this.round];
  }
  get done() {
    return this.choice !== null;
  }
  get allowed() {
    return this.count >= 2;
  }
  get pressure() {
    return this.kept.filter((x) => x === false).length;
  }
  get info() {
    return errands[this.round];
  }
  get credit() {
    return this.round === 1 && this.started && !this.confirmed && !this.done;
  }
  get bedside() {
    return this.end === "rest" ? this.countdown - firstLight : -firstLight;
  }
  get months() {
    return this.term < 0.5 ? 240 : 360;
  }
  get payment() {
    return costs[Number(this.months === 360)];
  }
  get open() {
    return this.done ? ramp((this.decisionAge - 0.3) / 1.21) : 0;
  }
  get unlocked() {
    return this.round < 2 || this.allowed;
  }
  get quiet() {
    return this.clock % 2.9 < 1.84;
  }
  get scan() {
    return -0.34 + 1.47 * Math.sin(this.clock * 1.42);
  }
  get stamped() {
    return this.smudge > 0.03;
  }
  get carried() {
    return this.round === 2 && this.started && !this.done;
  }
  get needsRelease() {
    return !this.trigger;
  }
  get charging() {
    return this.marker;
  }
  // The paper and the subtitle share the same visibility window.
  get paperVisible() {
    if (!this.inside || this.end || !this.started) return false;
    if (!this.done || this.schedule.walking) return true;
    const diff = this.age - this.releaseAt;
    return this.releaseAt >= 0 && (this.choice ? diff < 4.45 : this.round === 1 && diff < 0.57);
  }
  get stage() {
    return !this.started
      ? "entry"
      : this.credit
        ? "balance"
        : this.end
          ? "end"
          : this.schedule.walking
            ? "years"
            : this.done
              ? "hall"
              : "task";
  }
  private script(i: number, lateFilm: boolean, pier: boolean): Phrase[] {
    const answer = this.kept[i] ? decline[i] : accept[i];
    // If he signed before mentioning the film, let him answer his boss
    // first. Dad's offer and the registrar's trick explain the answer itself.
    if (lateFilm) return [answer, "freeFilm"];
    const ids = [context[i], answer];
    if (this.kept[i] && this.count === 1) ids.push("keepFilm");
    if (i === 2) ids.push(this.allowed ? "lastFerry" : "missFilm");
    if (pier) ids.push("shoreLine");
    return ids;
  }
  // Only the unheard tail of this choice can cross its doorway. The first
  // trip home already carries its own train queue. Old saves have no tail.
  private validReply(ids: Phrase[], pier: boolean) {
    if (!ids.length || ids.length > 4) return false;
    const i = this.inside || pier ? this.round : this.round === 2 && !this.done ? 1 : -1;
    if (i < 0 || this.kept[i] == null) return false;
    const matches = (script: Phrase[]) => ids.every((id, n) => id === script[script.length - ids.length + n]);
    return matches(this.script(i, false, pier)) || (i === 0 && matches(this.script(i, true, false)));
  }
  replying(id: Phrase) {
    // After the seat card, the loan lines are echoes. One can still be
    // playing at the pier, even though crossing reset the corridor.
    if (this.round === 2 && this.done && (id === "saleDad" || id === "saleTake")) return false;
    return !this.end && replies.has(id);
  }
  snapshot(line?: Phrase, passage: Phrase[] = [], pier = false): HoursSave | undefined {
    if (!this.inside && this.kept.every(x => x == null)) return undefined;
    const saved: HoursSave = { inside: this.inside, kept: [...this.kept], reserved: this.clinic.held || undefined };
    const ids = this.inside ? this.departure() : passage.filter(id => replies.has(id));
    if (line && this.replying(line)) ids.unshift(line);
    if (this.validReply(ids, pier)) saved.reply = ids;
    return saved;
  }
  resumeReply(pier: boolean, met: boolean) {
    const ids = this.savedReply;
    this.savedReply = [];
    if ((!this.inside && !pier && met) || !this.validReply(ids, pier)) return [];
    if (!this.inside) return ids;
    this.queue = ids;
    return [];
  }
  restore(data: HoursSave | undefined, inside: boolean, round: number) {
    this.inside = inside && !!data?.inside;
    this.clinic.held = data?.reserved === true;
    this.clinic.reset();
    this.round = round;
    this.kept = [0, 1, 2].map((i) => (typeof data?.kept?.[i] === "boolean" && (!inside || i <= round) ? data.kept[i] : null),);
    this.savedReply = inside && Array.isArray(data?.reply) && data.reply.length <= 4 ? data.reply.slice() : [];
    this.end = null;
    this.film = 0;
  }
  reset(round: number) {
    this.round = round;
    this.schedule.reset();
    this.clinic.reset();
    this.age = 0;
    this.clock = 0;
    this.heat = 0;
    this.spill = 0;
    this.held = 0;
    this.smudge = 0;
    this.film = 0;
    this.phase = 0;
    this.grace = 0;
    this.swish = 0;
    this.noise = 0;
    this.countdown = 0;
    this.scroll = 0;
    this.quoteTime = 0;
    this.releaseAt = -1;
    this.short = false;
    this.long = false;
    this.fading = false;
    this.told = false;
    this.started = this.done;
    this.confirmed = this.done;
    this.term = 0.5;
    this.readout = 0;
    this.decisionAge = this.done ? 4 : 0;
    this.queue = [];
    this.end = null;
    this.marker = null;
    this.trigger = true;
    this.foundGuide = false;
    this.sync();
  }
  private sync() {
    gate.h = this.open > 0.78 ? 0 : 3.45;
    far.h = this.unlocked ? 0 : 3.45;
  }
  private line(g: Play, ...ids: Phrase[]) {
    this.queue.push(...ids);
    this.speak(g);
  }
  private atSchedule(g: Play) {
    return this.schedule.active && g.x > hallX + 2.41 && g.z > 20.46;
  }
  private speak(g: Play) {
    const next = this.queue[0];
    if (!next || g.story.line || g.story.phone) return;
    // He can still turn around at the red door. Keep the film directions
    // in the checkpoint, but wait for him to come back to the landing.
    if (next === "lastFerry" || next === "missFilm" || next === "keepFilm") {
      const door = pressing(g) ? this.aim(g) : null;
      if (this.atSchedule(g) || door === "scheduled" || door === "home") return;
    }
    this.queue.shift();
    g.story.say(g, next);
  }
  // Leaving the room retires its instructions, but not Zhou's response.
  // A quick exit can come before he has even finished talking to his boss.
  departure() {
    return this.queue.filter(id => replies.has(id));
  }
  private start(g: Play) {
    this.started = true;
    this.clock = 0;
    this.trigger = false;
    this.confirmed = this.round !== 1;
    if (this.round === 0) {
      g.sound("spool", stops.desk);
      this.line(g, "deskPaper", "freeFilm");
    } else if (this.round === 1) {
      g.sound("relay", stops.desk);
      this.line(g, "saleDad");
    } else {
      g.sound("linen", stops.desk);
      this.line(g, "hallPaper");
    }
  }
  wind(d: number) {
    if (this.credit) this.scroll += clamp(d, -0.46, 0.46);
  }
  // The two terms are printed together. Reading is not a contract. Folding
  // the quote only reveals the unsigned form, never a choice or a checkpoint.
  private fold(g: Play, duration: number) {
    this.confirmed = true;
    this.readout = duration;
    this.countdown = 0;
    this.trigger = false;
    this.scroll = 0;
    g.keys.delete("KeyA");
    g.keys.delete("KeyD");
    this.line(g, "loanWarning");
    g.sound("reelStop");
  }
  private compare(g: Play, dt: number) {
    const key = Number(g.keys.has("KeyD")) - Number(g.keys.has("KeyA"));
    const last = this.months;
    this.term = clamp(this.term + key * dt * 1.13 + this.scroll);
    this.scroll = 0;
    if (this.months !== last) {
      this.quoteTime = 0;
      g.sound("reelTooth");
    }
    // A small wheel tick can already flip the paper. Count the quote left
    // in view, while deliberate sweeps to either stop still register at once.
    if (this.term !== 0.5 || this.short || this.long) this.quoteTime += dt;
    if (this.term < 0.13 || (this.months === 240 && this.quoteTime >= 0.32)) this.short = true;
    if (this.term > 0.87 || (this.months === 360 && this.quoteTime >= 0.32)) this.long = true;
    const walking = g.keys.has("KeyW") || g.keys.has("KeyS") || g.keys.has("ArrowUp") || g.keys.has("ArrowDown");
    if (walking && this.clock > 0.58) this.fold(g, 0.71);
    else if (this.short && this.long) this.fold(g, 1.76);
  }
  aim(g: Play): Mark | null {
    if (this.end || g.story.phone) return null;
    if (this.round < 2 && !this.started && clearTo(g, stops.desk, 2.74)) return "desk";
    if (this.done) {
      if (this.round !== 2 || g.z < 19.34) return null;
      if (clearTo(g, stops.home, 2.54)) return "home";
      if (!this.schedule.active && clearTo(g, stops.scheduled, 2.54)) return "scheduled";
      if (!this.allowed && clearTo(g, stops.next, 2.83)) return "next";
    } else if (this.confirmed) {
      if (clearTo(g, stops.release, 2.31)) return "release";
      if (clearTo(g, stops.assign, 2.33)) return "assign";
    }
    return null;
  }
  hint(g: Play) {
    if (this.credit) return "放下试算表";
    const q = this.aim(g);
    if (q === "desk") return this.info.ask;
    if (q === "home") return "推开家门";
    if (q === "scheduled") return "推开门";
    if (q === "next") return "末班船开走了";
    if (q === "assign") return this.info.red;
    if (q === "release") return this.info.green;
    if (this.clinic.near(g) >= 0) return "替爸应一声";
    return "";
  }
  use(g: Play) {
    if (this.credit) {
      this.fold(g, 0.78);
      return;
    }
    const q = this.aim(g);
    if (q === "desk") this.start(g);
    else if (!q) {
      const i = this.clinic.near(g);
      if (i >= 0) {
        this.trigger = false;
        this.clinic.answer(g, i);
      }
    }
  }
  private decide(g: Play, kept: boolean) {
    const waiting = this.queue.includes(context[this.round]);
    this.kept[this.round] = kept;
    this.clinic.reset();
    this.decisionAge = 0;
    this.releaseAt = this.age;
    this.held = 0;
    this.heat = 0;
    this.smudge = 0;
    this.marker = null;
    this.queue = [];
    this.trigger = false;
    g.sound(kept ? this.round === 1 ? "envelope" : "still" : "stamp", kept ? stops.release : stops.assign);
    const reply = this.script(this.round, waiting && this.round === 0, false);
    this.line(g, ...reply.slice(waiting ? 0 : 1));
    this.sync();
    g.save();
  }
  private finish(g: Play, home: boolean) {
    this.countdown = 0;
    this.end = home ? "rest" : this.kept[1] === false ? "loan" : "loop";
    this.film = 0;
    this.phase = 0;
    this.swish = 0;
    // Finish the seat-card answer before the kitchen call. Directions
    // to the ferry no longer apply once the player has gone home.
    this.queue = this.queue.filter(id => id === "hallKeep" || id === "hallTake");
    // At a sprint Dad can still be in the middle of the first sentence.
    // Never carry that echo across to the other door or a film replay.
    const last = this.schedule.takeEcho();
    if (!home && last) this.queue.push(last);
    g.story.phone = false;
    g.keys.clear();
    g.listening = false;
    g.sound(home ? "latch" : "stamp");
    this.held = 0;
    this.marker = null;
  }
  release() {
    // An actual release can fall between two simulation steps. Only the
    // loose power plug intentionally stays part-way out between pulls.
    if (this.round !== 0 || this.marker !== "release") this.held = 0;
    this.trigger = true;
  }
  private hold(g: Play, dt: number) {
    const key = pressing(g);
    const q = this.aim(g);
    if (!key) this.trigger = true;
    else if (!q || (this.marker && this.marker !== q)) this.trigger = false;
    if (!q || q === "desk" || q === "next" || this.marker !== q) {
      this.held = 0;
      this.marker = q;
    }
    if (!q || q === "desk" || q === "next" || !this.trigger) return;
    const green = q === "release";
    if (this.carried && this.stamped) {
      this.held = 0;
      this.trigger = !key;
      return;
    }
    const cut = green && this.round === 0;
    if (!key) {
      if (!cut) this.held = 0;
      this.heat = Math.max(0, this.heat - dt * 2);
      return;
    }
    if (cut && !this.quiet) {
      this.heat += dt;
      if (this.heat > 0.29) {
        g.sound("relay", stops.release);
        this.held = Math.max(0, this.held - 0.27);
        this.heat = 0;
        this.trigger = false;
      }
      return;
    }
    const duration = cut ? 2.16 : q === "home" ? 0.79 : green ? 1.08 : 1.2;
    this.held = clamp(this.held + dt / duration);
    if (this.held >= 1) {
      if (q === "scheduled") {
        this.held = 0;
        this.queue = this.departure();
        this.trigger = false;
        this.schedule.enter(g, this.kept[1] === false);
      } else if (q === "home") this.finish(g, true);
      else this.decide(g, green);
    }
  }
  private lit(g: Play) {
    const dx = (g.x - hallX - this.scan) / sweep.rx;
    const dz = (g.z - sweep.z) / sweep.rz;
    return dx * dx + dz * dz < 1;
  }
  private inspect(g: Play, dt: number) {
    // The registrar's light can stamp a blank seat card, never the player.
    // There is no forced consent. Peel off the mark low down in the shadows.
    this.grace = Math.max(0, this.grace - dt);
    const across = this.grace <= 0 && this.lit(g);
    if (across && !g.low) {
      if (!this.stamped) {
        g.sound("stamp");
        if (g.story.once("hall-mark")) this.line(g, "hallMark");
      }
      this.smudge = 1;
    } else if (this.stamped && g.low) {
      this.smudge = Math.max(0, this.smudge - dt * 0.68);
      if (!this.stamped) {
        this.smudge = 0;
        this.grace = 1.18;
        g.sound("linen");
      }
    }
  }
  private playEnd(g: Play, dt: number) {
    // Sound is sequenced against actual voice lengths, including the small
    // phone latency. A missed frame must not skip the last word.
    this.film += dt;
    if (this.end === "loan" && this.film < 6.61 && this.film > this.swish) {
      this.swish = this.film + Math.max(0.104, 0.52 - 0.1 * this.film);
      g.sound("reelTooth");
    }
    if (g.story.line || this.queue.length) return;
    const bits: [number, Phrase][] =
      this.end === "rest"
        ? [
            [2.3, "quietMom"],
            [4.88, "quietReply"],
          ]
        : this.end === "loop"
          ? [
              [2.56, "loopAsk"],
              [6.93, "loopReply"],
              [13.74, "loopChild"],
            ]
          : [
              [6.6, "loanReady"],
              [11.38, "loanGone"],
              [15.73, "loanReply"],
            ];
    if (this.phase < bits.length) {
      const [time, id] = bits[this.phase];
      if (this.film > time) {
        this.phase++;
        this.line(g, id);
      }
    } else {
      const before = this.bedside;
      this.countdown += dt;
      if (this.end === "rest") {
        // Start the clock after he finishes saying he wants to sleep in.
        // Even if a call from the hallway delayed that line, never cut it off.
        if (callCount(this.bedside) > callCount(before)) g.sound("wakeBuzz");
        if (this.bedside >= awakeAt) g.mode = "end";
      } else if (this.countdown > 2.55) g.mode = "end";
    }
  }
  skip(g: Play) {
    if (!this.end) return;
    this.film = Math.max(this.film, 23);
    if (this.end === "rest") this.countdown = firstLight + awakeAt;
    this.phase = 3;
    this.queue = [];
    g.story.line = null;
    g.mode = "end";
  }
  rerun(g: Play) {
    if (!this.end) return;
    g.mode = "play";
    this.countdown = 0;
    this.finish(g, this.end === "rest");
  }
  step(g: Play, dt: number) {
    this.age += dt;
    if (g.guided) this.foundGuide = true;
    this.readout = Math.max(0, this.readout - dt);
    this.speak(g);
    if (this.end) {
      this.playEnd(g, dt);
      return false;
    }
    if (this.age > 0.57 && !this.done && !this.told) {
      this.told = true;
      this.line(g, (["deskBoss", "saleMom", "hallAunt"] as const)[this.round]);
    }
    // At the third desk someone has already signed for him. Crossing
    // either aisle delivers the card, never the decision to insert it.
    if (this.round === 2 && !this.started && g.z >= 5.31 && !g.story.phone) this.start(g);
    if (this.started && !this.done) {
      this.clock += dt;
      this.noise -= dt;
      const first = this.round === 0;
      if (first && this.noise <= 0) {
        g.sound(this.quiet ? "spool" : "relay", stops.desk);
        this.noise = this.quiet ? 0.86 : 0.48;
      }
      if (first && this.aim(g) === "release" && this.clock > 17 && g.story.once("pullLight")) this.line(g, "pullLight");
      if (this.credit) {
        if (!g.story.phone) this.compare(g, dt);
      }
      if (this.round === 1 && this.confirmed && !this.readout && (!this.held || this.clinic.age)) this.clinic.step(g, dt);
      if (this.carried) this.inspect(g, dt);
      this.spill = clamp(this.spill + dt * (0.048 + 0.011 * this.pressure));
      if (!this.fading && this.clock > 10.1 && this.round !== 1) {
        this.fading = true;
        this.line(g, first ? "deskAfter" : "hallPlea");
      }
    }
    if (this.done) {
      this.decisionAge += dt;
      if (this.choice) this.spill = clamp(this.spill - dt * 0.76);
      else this.spill = clamp(this.spill + dt * 0.39);
      if (this.round === 2 && g.z > 18.7 && g.story.once("fork") && !g.story.messages.includes("forkMom")) this.line(g, "forkMom");
    }
    if (this.schedule.active && this.schedule.step(g, dt, hallX)) {
      this.finish(g, false);
      return false;
    }
    this.hold(g, dt);
    this.sync();
    return this.open > 0.78 && this.unlocked && Math.abs(g.x - hallX) < 2 && g.z >= exitZ;
  }
  cue(g: Play) {
    if (this.end || g.story.phone) return "";
    if (this.credit) return g.listening || this.clock > 4.6 ? "A / D 切换年限，往前走就能放下" : "";
    if (this.atSchedule(g)) {
      // Give fair warning at the last reversible step, without naming the ending.
      if (this.schedule.waiting) return "先松开方向键。再往前，日子就定了";
      if (this.schedule.warned) return "再往前，日子就定了";
      return g.listening ? "脚步能退回去" : "";
    }
    if (this.carried && this.stamped) return "";
    if (this.round === 1 && this.started && this.confirmed && !this.readout && !this.done &&
        !this.held && this.clinic.hear(g) && !g.story.line) return g.listening ? "椅子上有张号纸" : this.clinic.lift > 0.06 ? "纸角动了一下" : "";
    const aim = this.aim(g);
    if (aim && aim !== "desk" && aim !== "next" && this.needsRelease) return "先松手，再按住";
    if (aim === "release" && this.round === 0) {
      if (!this.quiet) return this.held || this.heat ? "松手，等灯变绿" : "等电流停下";
      return g.guided || this.clock > 21 ? "绿灯按住，红灯松手" : "";
    }
    if (aim || g.story.line || g.listening || this.foundGuide || this.readout || this.clinic.near(g) >= 0) return "";
    // Remind only players who have not used listening. No automatic
    // directions, including in the hall after making a decision.
    const age = this.done ? this.decisionAge : this.started ? this.clock : this.age;
    return (age > 12 && age < 16) || (age > 36 && age < 40) ? "按住 Q 侧耳" : "";
  }
  state(g: Play) {
    return {
      stage: this.stage,
      where: this.info.where,
      age: this.age,
      clock: this.clock,
      charge: this.held,
      quiet: this.quiet,
      free: this.count,
      open: this.open,
      offer: this.aim(g),
      term: this.term,
      months: this.months,
      profit: salary - food - this.payment,
      stain: this.smudge,
      beam: this.carried ? { x: hallX + this.scan, ...sweep, under: this.lit(g), protected: g.low || this.grace > 0 } : null,
      clinic: this.clinic.state(g),
      pressure: this.pressure,
      years: this.schedule.active
        ? {
            time: this.schedule.age,
            live: this.schedule.walking,
            door: this.schedule.index,
            period: this.schedule.months,
            person: this.schedule.person[0],
          }
        : null,
      allowed: this.allowed,
      ending: this.end,
      film: this.film,
      wake: this.end === "rest" ? { at: this.bedside, calls: callCount(this.bedside) } : null,
      task: this.cue(g),
    };
  }
}
