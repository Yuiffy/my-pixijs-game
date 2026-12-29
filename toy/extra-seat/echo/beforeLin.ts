import type { Play } from "./play";
import { clamp, dist, visible } from "./plan";
import { datePlan } from "./datePlan";
import { facing, ramp } from "./walker";
import { lines, type Phrase } from "./lines";

// A meeting can end without either person doing anything wrong. Keep the
// social outcome and the escape checkpoint independent of deaths.
const outcomes = [
  ["proof", "declined", "left"],
  ["offered", "kept", "left"],
  ["returned", "left"],
] as const;
type Result = (typeof outcomes)[number][number];
export type Meetings = (Result | null)[];
type Phase =
  | "outside"
  | "hello"
  | "lens"
  | "reel"
  | "found"
  | "offer"
  | "receive"
  | "farewell"
  | "report"
  | "run";
export const meetingAge = [28, 29, 30, 30] as const;
export const memories = [
  { name: "何晴", when: "四月 · 谷雨前", where: "汀岸里  /  露台", title: "拍给谁看" },
  { name: "方遥", when: "八月 · 台风天", where: "未晚咖啡  /  吧台", title: "绿豆沙" },
  { name: "陈敏", when: "腊月廿六", where: "木棉花房  /  花墙", title: "又是下周六" },
  { name: "", when: "除夕", where: "汀岸里  /  电梯厅", title: "只到地铁站" },
];
export const reports: Phrase[] = ["firstRumor", "firstOther", "secondRumor", "thirdRumor"];
export const filmMark = 0.694;

// The phone call deliberately contradicts what just happened at the table.
// Keep the real answer and the family's version together across a save.
// A handoff (or walking away) may overlap the introduction. On reload
// keep just the line that was playing, never an unrelated phone recording.
function goodbye(round: number, choice: Result, lead?: Phrase) {
  const reply: Phrase[] = [];
  if (choice === "proof") reply.push("benchDone", "benchShiver");
  else if (choice === "declined") reply.push("benchDown", "benchFine");
  else if (choice === "offered") reply.push("reelAsk", "reelNo");
  else if (choice === "returned") reply.push("flowerNo", "flowerFine");
  else if (round === 1) reply.push("reelQuiet");
  else if (round === 2) reply.push("flowerLeft");
  const left = choice === "left";
  const stillTalking =
    (round === 0 && (lead === "benchDeal" || (left ? lead === "benchPhone" : lead === "benchFace"))) ||
    (round === 1 && (lead === "reelLaugh" || (left && (lead === "reelHello" || lead === "reelHere")))) ||
    (round === 2 && (lead === "flowerPrivate" || (left && (lead === "flowerHi" || lead === "flowerAsk"))));
  if (lead && stillTalking) reply.unshift(lead);
  const report: Phrase = round === 0 ? choice === "proof" ? "firstRumor" : "firstOther"
    : round === 1 ? "secondRumor" : "thirdRumor";
  return { reply, report };
}

export class BeforeLin {
  record: Meetings = [];
  phase: Phase = "outside";
  age = 0;
  spool = 0;
  focus = 0;
  push = 0;
  flash = 0;
  private justShot = false;
  cupAge = -1;
  lens = 0;
  viewer = 0;
  slip = 0;
  result: Result | null = null;
  private roll = 0;
  private entered = false;
  private offered = false;
  private count = 0;
  private heardBowl = false;
  private queue: Phrase[] = [];
  private report: Phrase = "firstRumor";
  pending?: Phrase;
  private ticketArmed = false;
  private quiet = 0;
  private overlap = 0;
  // The arm can extend straight away. Withdrawal still belongs to
  // the reply, regardless of how early Zhou held out the ticket.
  get answerAge() { return this.age - this.overlap; }
  get played() {
    return this.record.some(Boolean);
  }
  private get complete() {
    return this.phase === "farewell" || this.phase === "report" || this.phase === "run";
  }
  get looking() {
    return this.phase === "lens" || this.phase === "reel";
  }
  get active() {
    return this.phase !== "outside" && this.phase !== "run";
  }
  get turning() {
    return this.phase === "reel";
  }
  get carriesReel() {
    return !this.result && (this.phase === "outside" || this.phase === "hello" || this.turning);
  }
  get offeringReel() {
    if (!this.carriesReel || this.phase === "outside") return 0;
    const lift = this.entered ? 1 : ramp((this.age - 0.19) / 0.68);
    return lift * (1 - ramp((this.viewer - 0.34) / 0.47));
  }
  get rolling() {
    return this.turning && Math.abs(this.roll) > 0.03;
  }
  get gathering() {
    return this.phase === "hello" || this.phase === "offer" || this.phase === "receive" || this.looking;
  }
  get cupWaiting() {
    return this.pending === "benchShiver" && this.result === "proof" && this.cupAge < 0;
  }
  private resumeBeforeCup = false;
  restore(earlier?: Meetings, pending?: Phrase, waiting = false) {
    this.pending = pending;
    this.resumeBeforeCup = pending === "benchShiver" && waiting;
    this.record = outcomes.map((allowed, i) => {
      const value = earlier?.[i];
      return value && allowed.some((a) => a === value) ? value : null;
    });
  }
  reset(round: number) {
    this.set("outside");
    this.queue = [];
    this.result = this.record[round] ?? null;
    if (!this.result || typeof this.pending !== "string") this.pending = undefined;
    else {
      const { reply, report } = goodbye(round, this.result, this.pending);
      if (this.pending !== report && !reply.includes(this.pending)) this.pending = undefined;
    }
    this.justShot = false;
    const landed = !this.pending || this.pending === "firstRumor" ||
      (this.pending === "benchShiver" && !this.resumeBeforeCup);
    this.cupAge = this.result === "proof" && landed ? 3 : -1;
    this.resumeBeforeCup = false;
    this.entered = false;
    this.overlap = 0;
    this.offered = false;
    this.ticketArmed = false;
    this.spool = 0.038;
    this.focus = 0;
    this.roll = 0;
    this.count = 0;
    this.heardBowl = false;
    this.flash = 0;
    this.lens = 0;
    this.viewer = 0;
    this.push = 0;
    this.quiet = 0;
    this.slip = 0;
  }
  private set(next: Phase) {
    this.phase = next;
    this.age = 0;
  }
  private reading(g: Play) {
    // At the table a phone gives the player time to read. Once they're
    // down the aisle the parting words follow them, even with Tab open.
    return g.story.phone && (this.phase !== "farewell" || dist(g, g.story.seat) < 7.8);
  }
  private next(g: Play) {
    const s = g.story;
    if (s.line || !this.queue.length) return;
    if (this.reading(g)) {
      // A finished line is no longer the resume point. Keep the next
      // line queued until the phone closes, including the cup's impact.
      if (this.phase === "farewell" && this.pending !== this.queue[0]) {
        [this.pending] = this.queue;
        g.save();
      }
      return;
    }
    // It existed in the viewfinder only. Let her finish the ordinary
    // exchange before the same cup lands on the real table, in silence.
    if (this.queue[0] === "benchShiver") {
      if (this.cupAge < 0) {
        this.cupAge = 0;
        this.pending = "benchShiver";
        g.sound("glass", datePlan.table);
        g.save();
      }
      if (this.cupAge < 0.49) return;
    }
    const id = this.queue.shift()!;
    s.say(g, id, lines[id].speaker === memories[s.round].name ? s.seat : undefined);
    if (this.phase === "farewell" && this.pending !== id) {
      this.pending = id;
      g.save();
    }
  }
  private add(g: Play, ...words: Phrase[]) {
    this.queue.push(...words);
    this.next(g);
  }
  private end(g: Play, choice: Result, resume?: Phrase) {
    const { round } = g.story;
    const current = g.story.line?.id;
    // Chen may have already offered the tickets while his conversation
    // with Dad is ending. Keep her greeting ahead of the parting words.
    const greeting = round === 2 && choice === "left" && this.queue[0] === "flowerHi";
    const { reply, report } = goodbye(round, choice, resume ?? (greeting ? "flowerHi" : current));
    this.overlap = 0;
    this.set("farewell");
    this.result = choice;
    this.record[round] = choice;
    this.report = report;
    this.offered = choice === "offered";
    this.pending = resume ?? reply[0] ?? report;
    const offset = reply.indexOf(this.pending);
    this.queue = this.pending === report ? [] : reply.slice(offset + Number(!!current && current === this.pending));
    // If she is already answering, the player has already offered the ticket.
    if (resume === "reelNo") this.age = lines.reelAsk.seconds + 0.9;
    if (resume && choice === "returned") {
      this.push = 1;
      if (resume === "flowerFine") this.age = lines.flowerNo.seconds;
    }
    this.next(g);
    g.save();
  }
  private leave(g: Play) {
    if (this.turning) this.putAwayReel(g, "hello");
    if (this.phase === "lens") this.end(g, "declined");
    else if (this.phase === "offer") this.end(g, "kept");
    else this.end(g, "left");
  }
  private ready(g: Play) {
    if (this.quiet > 0.06) return true;
    const { line } = g.story;
    if (this.queue.length) return false;
    // The ticket is already in reach during Zhou's last thought. The
    // first quiet frames after it must not cancel a push in progress.
    if (!line) return this.phase === "receive";
    const time = g.clock - line.start;
    return (this.phase === "found" && line.id === "reelLaugh" && time > 1.13) ||
      (this.phase === "receive" && line.id === "flowerPrivate" && time > 1.54);
  }
  private close(g: Play) {
    const q = g.story.seat;
    const d = dist(g, q);
    return d < 3.48 && (d < 1.32 || Math.cos(g.yaw - facing(g, q)) > 0.22) && visible(g, q, 0.03, 1.22);
  }
  private across(g: Play) {
    return this.close(g) && Math.cos(g.yaw - facing(g, g.story.seat)) > 0.52 && g.pitch < 0.57;
  }
  near(g: Play) {
    if (!this.gathering || g.story.phone) return "";
    if (this.phase === "lens") return "放下手机，不拍了";
    if (this.phase === "reel") return "收起看片器";
    if (this.phase === "receive") return this.ready(g) && this.across(g) ? "把票推回去" : "";
    if (this.phase === "offer") return this.across(g) ? "递给她一张" : "";
    if (this.phase !== "hello" || !this.close(g) || !this.entered) return "";
    return ["举起手机", "接过手摇看片器", "看看她递来的票"][g.story.round];
  }
  // Angles are relative to the player's own free look. The finder must
  // contain both rims but must leave the other person's face out of shot.
  frame(g: Play) {
    const t = datePlan.table;
    const f = g.yaw;
    const tan = Math.tan((Math.PI * (70 - 13 * this.lens - 9 * g.focus + 3 * g.rush)) / 360);
    const { pitch } = g;
    const point = (x: number, y: number, z: number) => {
      const dz = (x - g.x) * Math.sin(f) + (z - g.z) * Math.cos(f);
      const dx = -(x - g.x) * Math.cos(f) + (z - g.z) * Math.sin(f);
      const dy = y - g.eye;
      const deep = dz * Math.cos(pitch) + dy * Math.sin(pitch);
      const h = dy * Math.cos(pitch) - dz * Math.sin(pitch);
      const ratio = 1 / Math.max(0.001, deep * 2 * tan);
      return { x: dx * ratio, y: -h * ratio, depth: deep };
    };
    const cups = [-1, 1].map((i) => point(t.x + 0.028 * i, 0.924, t.z + 0.358 * i));
    const face = point(g.story.seat.x, 1.215, g.story.seat.z);
    const width = Math.min(0.417, 0.435 * g.viewAspect) - 0.016;
    const height = 0.171;
    const seen = face.depth > 0.1 && Math.abs(face.x) < width + 0.04 && Math.abs(face.y) < height + 0.036;
    const rims = cups.map(({ depth, x, y }) => depth > 0.1 && Math.abs(x) < width && Math.abs(y) < height);
    // Leave a sliver of tabletop in front of the cups. With the phone held
    // close the detail in the exposure would otherwise fall below the finder.
    const edge = point(t.x - 0.319, 0.91, t.z - 0.012);
    const tooFar = dist(g, t) > 2.5;
    const ok = this.lens > 0.55 && !seen && rims.every(Boolean) && edge.y < height && !tooFar && g.eye > 1.35;
    const guide = () => {
      if (this.lens <= 0.55) return "";
      if (ok) return "两杯都在，没露脸";
      if (g.eye <= 1.35) return "站起来拍";
      if (tooFar) return "再靠近圆桌一点";
      // Use the rim that actually crosses the border, not the table centre.
      // At an oblique angle the centre can still be in frame with one cup out.
      const left = Math.min(cups[0].x, cups[1].x);
      const right = Math.max(cups[0].x, cups[1].x);
      if (Math.cos(facing(g, t) - f) < 0.55) return Math.sin(facing(g, t) - f) > 0 ? "镜头往左" : "镜头往右";
      if (pitch > 0.15) return "镜头往下";
      if (right - left >= 2 * width - 0.06 && (left <= -width || right >= width)) {
        if (left + right < -0.08) return "镜头往左";
        if (left + right > 0.08) return "镜头往右";
        if (Math.min(cups[0].y, cups[1].y) > 0.04) return "镜头往下";
        return "退半步，让两杯都入镜";
      }
      if (left <= -width) return "镜头往左";
      if (right >= width) return "镜头往右";
      const top = Math.min(cups[0].y, cups[1].y);
      const bottom = Math.max(cups[0].y, cups[1].y, edge.y);
      // If the privacy margin and a rim are already competing for the
      // same border, tilting back and forth can't give a usable picture.
      if (top < -height + 0.06 && (seen || bottom >= height - 0.06)) return "绕到圆桌侧面拍";
      if (top <= -height) return "镜头抬高一点";
      return seen ? "镜头低些，别拍到脸" : "镜头往下";
    };
    return { ok, seen, guide: guide(), cups, rims };
  }
  // Tab puts the device away. Only an explicit answer or walking away
  // should decide how the encounter ended.
  putAway(g: Play) {
    if (this.phase === "lens") {
      this.set("hello");
      g.sound("phoneTap");
    } else if (this.phase === "reel") {
      this.putAwayReel(g, "hello");
      g.sound("linen");
    }
  }
  use(g: Play) {
    if (!this.near(g)) return;
    const s = g.story;
    if (this.phase === "lens") {
      g.sound("phoneTap");
      this.leave(g);
    } else if (this.phase === "reel") {
      this.putAway(g);
    } else if (this.phase === "offer") {
      this.end(g, "offered");
      g.sound("linen");
    } else if (this.phase === "hello") {
      if (s.round === 0) this.set("lens");
      if (s.round === 1) this.set("reel");
      if (s.round === 2) {
        this.set("receive");
        this.add(g, "flowerAsk", "flowerPrivate");
        this.ticketArmed = false;
        this.quiet = 0;
      }
      g.sound(s.round === 0 ? "phoneTap" : "linen");
    }
  }
  primary(g: Play) {
    if (this.phase === "lens") {
      const frame = this.frame(g);
      if (frame.ok) {
        this.flash = 0.31;
        this.justShot = true;
        g.sound("shutter");
        this.end(g, "proof");
      } else if (frame.seen && !g.story.line && g.story.once("lensWarning")) this.add(g, "benchFace");
    } else if (this.phase === "offer") this.use(g);
    else if (this.turning) this.wind(0.048);
  }
  wind(amount: number) {
    if (!this.turning) return;
    this.spool = clamp(this.spool + clamp(amount, -0.057, 0.057));
  }
  get rightTicket() {
    if (this.result === "offered") {
      const out = ramp(this.age / 1.35);
      const back = ramp((this.answerAge - lines.reelAsk.seconds - 0.9) / 1.64);
      return out * (1 - back);
    }
    return this.push;
  }
  get keepsake() {
    return (
      this.phase === "offer" ||
      this.phase === "receive" ||
      (this.phase === "farewell" &&
        (this.result === "offered" || this.result === "returned" || this.result === "kept"))
    );
  }
  get photoCup() {
    return this.justShot && this.flash < 0.239 && this.lens > 0.44;
  }
  get showThird() {
    // On a retry the cup has already landed, even before we reach the table.
    return this.result === "proof" && (this.cupAge >= 0 || (this.complete && this.photoCup));
  }
  private putAwayReel(g: Play, phase: "hello" | "found") {
    // The crank must not become a strafe on close. Leave walking and
    // sprint inputs alone so stepping away is still a deliberate option.
    g.keys.delete("KeyA");
    g.keys.delete("KeyD");
    this.roll = 0;
    this.set(phase);
  }
  private turn(g: Play, dt: number) {
    const axis = Number(g.keys.has("KeyD")) - Number(g.keys.has("KeyA"));
    this.roll += (axis * 0.38 - this.roll) * clamp(13 * dt);
    const distance = Math.abs(this.spool - filmMark);
    this.wind(this.roll * dt * (distance < 0.114 ? 0.53 : 1));
    if (Math.abs(Math.floor(this.spool * 36) - this.count) >= 1) {
      this.count = Math.floor(this.spool * 36);
      g.sound("reelTooth");
    }
    this.focus = clamp(this.focus + dt * (distance < 0.083 ? 2.7 : -4.6));
    if (this.focus >= 1) {
      this.spool = filmMark;
      this.putAwayReel(g, "found");
      this.add(g, "reelHere", "reelLaugh");
      g.sound("reelStop");
    }
  }
  // Follow the lines that actually played. Scrolling quickly can find
  // the quay before Fang finishes her greeting. A phone can also hold
  // the next line in the queue as long as the player likes.
  private sharingFilm(g: Play) {
    if (this.phase !== "found") return false;
    const { line } = g.story;
    return this.queue.length > 0 || line?.id === "reelHere" ||
      (line?.id === "reelLaugh" && g.clock - line.start < 0.54);
  }
  detail(g: Play) {
    return this.phase === "found" && !g.story.phone ? ramp(g.focus) * ramp(this.viewer) * ramp(this.age / 0.34) : 0;
  }
  ticketGrip(g: Play) {
    if (!g.keys.has("KeyE") && !g.keys.has("Space") && !g.keys.has("MouseLeft")) return "open";
    return this.ticketArmed ? "holding" : "release";
  }
  private returnTicket(g: Play, dt: number) {
    if (this.ticketGrip(g) === "open") {
      this.ticketArmed = true;
      return;
    }
    if (g.story.phone || !this.ready(g) || !this.across(g)) this.ticketArmed = false;
    if (!this.ticketArmed) return;
    const old = this.push;
    this.push = clamp(this.push + dt * (this.push > 0.29 && this.push < 0.56 ? 0.406 : 1.11));
    if (old === 0 && this.push > 0) g.sound("linen");
    if (this.push >= 1) {
      g.sound("linen", g.story.seat);
      this.end(g, "returned");
    }
  }
  private open(g: Play) {
    this.set("hello");
    this.add(
      g,
      ...(g.story.round === 0
        ? (["benchPhone", "benchDeal"] as const)
        : g.story.round === 1
          ? (["reelHello"] as const)
          : (["flowerHi"] as const)),
    );
  }
  // Return true only when it's time for the *distant* figure to come
  // running. Keeping this separate from the guest is part of the reveal.
  step(g: Play, dt: number, touched: boolean) {
    const s = g.story;
    const who = s.seat;
    const d = dist(g, who);
    const seen = d < 3.86 && visible(g, who, 0.03, 1.22);
    this.age += dt;
    if (this.phase === "farewell" && (
      s.line?.id === "reelLaugh" || s.line?.id === "flowerPrivate" ||
      (!s.line && this.queue.length > 0 && this.reading(g))
    )) this.overlap += dt;
    if (this.cupAge >= 0) this.cupAge += dt;
    this.flash = Math.max(0, this.flash - dt);
    const framing =
      this.phase === "lens" || (this.justShot && this.phase === "farewell" && this.age < 1.5);
    this.lens = clamp(this.lens + dt * (framing ? 3.4 : -3.4));
    const sharing = this.sharingFilm(g);
    this.viewer = clamp(this.viewer + dt * (this.turning || sharing ? 2.6 : -2.4));
    if (sharing && !this.heardBowl && this.detail(g) > 0.86) {
      this.heardBowl = true;
      g.sound("porcelain", who);
    }
    // Let the hands carry the unspoken alternative. A glance away lowers
    // the tickets. Only actually walking away changes the encounter.
    const passing = this.phase === "offer" || this.phase === "receive";
    const height = !this.keepsake ? 0 : this.across(g) ? 1 : passing ? 0.47 : 0;
    this.slip += clamp(height - this.slip, -2.04 * dt, 2.33 * dt);
    if (this.phase === "outside") {
      if (this.result) {
        if (this.pending) {
          if (seen || touched) this.end(g, this.result, this.pending);
        } else if (touched) {
          this.set("run");
          return true;
        }
      } else if (seen || touched) this.open(g);
      return false;
    }
    this.next(g);
    const speaking = !!s.line || !!this.queue.length;
    this.quiet = speaking ? 0 : this.quiet + dt;
    if (
      this.phase === "hello" &&
      (!speaking ||
        // Taking a look is possible as soon as she holds them out. The
        // return gesture still waits for her question and Zhou's thought.
        (s.round === 2 && this.queue[0] === "flowerHi" && this.age > 0.51) ||
        (!this.queue.length &&
          s.line &&
          ["benchDeal", "reelHello", "flowerHi"].includes(s.line.id) &&
          g.clock - s.line.start > 1.13))
    ) this.entered = true;
    if (!this.complete && d > 4.78 && this.age > 0.22) {
      this.leave(g);
    } else if (this.turning) this.turn(g, dt);
    else if (this.phase === "found" && this.ready(g)) {
      this.set("offer");
      g.sound("linen");
    } else if (this.phase === "receive") this.returnTicket(g, dt);
    // Walking away never cuts the reply or turns a rejection into a yes.
    if (this.phase === "farewell" && !s.line && !this.queue.length && this.age > 0.65) {
      this.pending = this.report;
      this.set("report");
      this.slip = 0;
      this.viewer = 0;
      this.lens = 0;
      s.phone = false;
      s.say(g, this.report);
    }
    // Phone audio starts 170 ms late. Leave a beat after the caption
    // clears (+260 ms), timed from the original call even on replay.
    if (this.phase === "report" && this.age > lines[this.report].seconds + 0.5) {
      this.set("run");
      this.pending = undefined;
      g.save();
      this.flash = 0;
      return true;
    }
    return false;
  }
  summary(g: Play) {
    return {
      phase: this.phase,
      age: this.age,
      guest: memories[g.story.round].name,
      result: this.result,
      offered: this.offered,
      ready: this.ready(g),
      input: this.near(g),
      spool: this.spool,
      viewer: this.viewer,
      detail: this.detail(g),
      rightTicket: this.rightTicket,
      heldOut: g.story.round === 1 && !g.story.chase && g.story.carrying ? this.offeringReel : 0,
      focus: this.focus,
      push: this.push,
      tickets: this.slip,
      lens: this.phase === "lens" ? this.frame(g) : null,
      thirdCup: this.showThird,
      inPhoto: this.photoCup,
      cupAge: this.cupAge,
    };
  }
}
