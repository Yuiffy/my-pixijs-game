import { clamp } from "./plan";
import { bankDeparture, validVisit, settled as dealtWith } from "./homecoming";
import { lines, type Phrase } from "./lines";
import type { LineState } from "./dream";
import { pictureAtHome, witness } from "./weddingKin";
import type { Play } from "./play";
import type { PressureFrame } from "./pressureFrame";
import {
  age, atDoor, endLength, endLines, familyDoor, filmSounds, mouth, names, openVisit, say,
  type Break, type Cue, type Visit, type Year, type YearSave,
} from "./pressureBook";
import { actions, closest, moveInRoom, onLine, props, type ObjectId } from "./pressurePlan";

const bellLength = 3.82;
const listenFor = 1.03;
const invitation = say("dad", "yrSeventhA");
const question = say("dad", "yrSeventhB");
const pickUp = 5;
const askAt = pickUp + invitation.length + 0.26;

// A checkpoint belongs to the start of a visit. Walking out, pausing,
// loading and replaying a film can never credit the same action twice.
export function enterYears(p: Play, data: YearSave) {
  if (!validVisit(data)) return;
  p.echoes.arrived = data.address;
  p.echoes.ending = -1;
  p.echoes.doors.fill(0);
  p.mode = "play";
  p.keys.clear();
  p.listening = false;
  p.story.phone = false;
  // A runner can catch the tail of Mom's call at the door. Keep the
  // original audio object on this crossing only, never on a visit retry.
  const entering = p.stage === 7 && p.z > familyDoor && !p.years && data.past.length < 3;
  if (!entering || p.story.line?.id !== "dinner") p.story.line = null;
  p.hunter.state = "idle";
  p.focus = 0;
  p.rings = [];
  p.shots = [];
  p.laststep = 0;
  p.walking = 0;
  p.traceTime = 0;
  p.rush = 0;
  p.warning = 0;
  p.sprint = false;
  p.low = false;
  p.eye = 1.57;
  p.yaw = 0;
  if (data.past.length === 3) {
    p.years = null;
    p.echoes.meal.restore(p, data);
    p.x = (data.address - 1) * 12;
    p.z = 170.32;
    p.pitch = -0.065;
  } else {
    p.x = 0;
    p.z = -2.12;
    p.pitch = -0.167;
    p.years = new FamilyYears(p, data.address, data.past);
    if (p.stage !== 7 && Array.isArray(data.train) && data.train.length <= 3 && data.train.every(id => Object.hasOwn(lines, id))) {
      p.years.board(null, data.train.slice(0, 3));
    }
  }
}

export class FamilyYears {
  readonly year: Year;
  readonly past: Visit[];
  readonly address: number;
  readonly contact: ReturnType<typeof witness>;
  get backed() { return this.contact !== "同事"; }
  readonly savedPay: boolean;
  readonly reserved: boolean;
  // A torn application, a paid deposit or a visit from before the showroom existed.
  readonly sale: "torn" | "paid" | "unknown";
  time = 0;
  heat = 0;
  door = 0;
  holding: ObjectId | null = null;
  held = 0;
  mobile = false;
  packed = false;
  bank = false;
  read = false;
  accounted = false;
  visit = false;
  sent = false;
  proof = 0;
  zoom = 0;
  flash = 0;
  private agreedAt = -1;
  private sendAway: Cue | null = null;
  private lastWords = 0;
  resolved = false;
  private openedAt = -1;
  private returnedAt = -1;
  payAt = -1;
  slide = 0;
  get received() { return this.returnedAt < 0 ? -1 : this.time - this.returnedAt; }
  get openBook() { return this.openedAt < 0 ? 0 : clamp((this.time - this.openedAt) / 0.46); }
  closing: Visit | null = null;
  skipping = 0;
  elapsed = 0;
  ending: Break | null = null;
  film = 0;
  speaking = 0;
  cue: Cue | null = null;
  private queue: Cue[] = [];
  private readonly firstAtTable?: Cue;
  get nextVoice() { return this.carry[0] ?? this.queue[0]?.id; }
  private heard = new Set<Cue["id"]>();
  finished(id: Cue["id"]) { return this.heard.has(id); }
  private ringAt = -1;
  private answeredCall = -1;
  private visual = 0;
  private delay = 0.4;
  private cueAt = 0;
  private filmIndex = 0;
  private soundIndex = 0;
  private nextBell = 11.8;
  private nextRingback = 0;
  get dialling() {
    return this.year === 2 && this.resolved && this.cue?.id !== "yrMe19" && !this.finished("yrMe19");
  }
  get dialLight() {
    if (this.year !== 2 || !this.resolved) return 0;
    if (!this.dialling) return 0.55;
    return this.nextRingback - this.time > 3.34 ? 0.85 : 0.14;
  }
  private times = 0;
  private missed = 0;
  private since = 0;
  private coached = false;
  private tense = 0;
  private showedCar = false;
  private readonly p: Play;

  constructor(p: Play, address: number, past: Visit[]) {
    this.p = p;
    this.address = address;
    this.past = past.slice();
    this.year = past.length as Year;
    this.reserved = p.story.hours.clinic.held;
    const kept = p.story.hours.kept[1];
    this.sale = kept == null ? "unknown" : kept ? "torn" : "paid";
    this.contact = witness(p.side.visit.helper);
    this.savedPay = p.items.has(6) || p.items.has(3);
    this.queue = openVisit(p, this.year, past);
    if (p.story.line?.id === "dinner") {
      // The first remark would normally be playing before E is available.
      // An early interaction still works and gets its reply just after it.
      [this.firstAtTable] = this.queue;
      this.cue = say("mom", "dinner");
      this.cueAt = p.story.line.start;
      this.speaking = p.clock - this.cueAt;
    }
    this.heat = this.year * 0.23;
  }
  // The trip uses the same clock as the conversation left at the exit.
  // Don't let either the first ring or the first remark at home get ahead.
  travel = 0;
  travelDuration = 0;
  private carry: Phrase[] = [];
  board(last: LineState | null, remaining: Phrase[]) {
    this.travel = 0.001;
    const brief = last ? Math.max(0, lines[last.id].seconds + 0.25 - (this.p.clock - last.start)) : 0;
    this.travelDuration = Math.max(3.64, brief + remaining.reduce((n, id) => n + lines[id].seconds + 0.27, 0) + 0.61);
    this.p.story.line = last ? { ...last, source: undefined, person: -1 } : null;
    this.carry = remaining.slice();
  }
  get stamp(): YearSave {
    const { line } = this.p.story;
    return {
      address: this.address,
      past: [...this.past],
      train: this.travel ? [...(line ? [line.id] : []), ...this.carry] : undefined,
    };
  }
  get rolling() { return !!this.ending && this.film < endLength; }
  get busy() { return !!this.closing || this.time < 0.87 || !!this.ending; }
  get near() { return closest(this.p, actions(this)); }
  get fromOutside() { return this.time < 1.14 && !this.ending; }
  private get callIndex() { return Math.floor((this.time - this.ringAt) / bellLength); }
  get awaitingCall() { return this.ringAt >= 0 && this.callIndex === this.answeredCall; }
  get ring(): number {
    if (this.ringAt < 0 || this.resolved || this.busy || this.awaitingCall) return 0;
    return this.callIndex % 2 === 0 && this.missed < 2 ? 3 : 2;
  }
  get burst() { return (this.time - this.ringAt) % bellLength; }
  get count() {
    if (!this.ring) return 0;
    return Math.min(this.ring, Math.floor(this.burst / 0.414) + 1);
  }
  get pulse() { return this.visual; }
  get inFocus() { return this.framing && onLine(this.p, this.proof); }
  get phoneInReach() {
    const { p } = this;
    return Math.hypot(p.x - props.phone[0], p.z - props.phone[2]) <= 1.68 && p.z <= 0.84;
  }
  get framing() { return this.year === 2 && this.read && this.mobile && !this.sent && this.near?.id === "form"; }
  get cleared() {
    return this.year === 2 && this.agreedAt >= 0 ? clamp((this.time - this.agreedAt - 1.94) / 1.36) : 0;
  }
  get ringReady() {
    return this.ring > 0 && this.burst > listenFor && this.burst < bellLength - 0.03;
  }
  get task(): ObjectId | "" {
    if (this.busy) return "";
    if (this.resolved) return "bowl";
    if (this.packed) return "pouch";
    if (!this.year) return this.mobile ? "dial" : "phone";
    if (this.year === 1) return "book";
    if (!this.read) return "form";
    if (!this.mobile) return "phone";
    return this.sent ? "dial" : "form";
  }
  get scene(): PressureFrame["scene"] {
    if (this.ending === "low") return this.film < 8 ? "flat" : "clinic";
    return this.ending ?? "home";
  }
  get who() {
    const v = this.cue?.by;
    return v === "mom" || v === "dad" || v === "me" ? v : "";
  }
  frame(): PressureFrame {
    const mood = this.ending === "fight" ? "fight" : this.packed || this.closing === "left"
      ? "hurt" : this.resolved ? this.seventh && this.cleared === 1 ? "soft" : "listen"
        : this.p.listening || this.bank || this.sent ? "listen" : "push";
    return {
      year: this.year,
      time: this.time,
      clock: this.p.clock,
      x: this.p.x,
      z: this.p.z,
      speaker: this.who,
      speaking: this.speaking,
      mouth: mouth(this.cue, this.speaking),
      mood,
      heat: this.heat,
      scene: this.scene,
      film: this.film,
      door: this.ending ? 0 : this.door,
      cleared: this.cleared,
      savings: this.year === 1 && this.bank ? { slide: this.slide, received: this.received } : undefined,
      picture: this.year === 2 ? pictureAtHome(this.p.side.visit) : undefined,
    };
  }
  private line(cue: Cue | null) {
    const { p } = this;
    if (cue?.id === "yrAunt01") {
      // A family exchange can outlast this call. Only a reply that
      // actually starts needs time to finish before the next ring.
      if (!this.awaitingCall) return;
      this.ringAt += Math.max(0, this.burst + cue.length + 0.15 - bellLength);
    }
    if (cue && cue === this.sendAway) {
      this.agreedAt = this.time;
      this.sendAway = null;
    }
    this.cue = cue;
    this.speaking = 0;
    this.cueAt = p.clock;
    const source = this.callLog >= 0 ? undefined :
      cue?.by === "mom" ? { x: -0.57, z: 1.48 } : cue?.by === "dad" ? { x: 0.57, z: 1.48 } : undefined;
    p.story.line = cue ? { id: cue.id, start: p.clock, source, person: -1 } : null;
  }
  private respond(first: Cue, ...later: Cue[]) {
    // Fast hands shouldn't cut off a voice, or skip the discovery that
    // makes the next call necessary. Drop directions that no longer apply.
    // The wedding toast is the reason this number is still by
    // the landline. Preserve that memory on a quick dial, but not the
    // old instruction to call a colleague or the knock before dialling.
    const discoveries = this.queue.filter(cue => cue === this.firstAtTable ||
      (first.id === "yrMe19" && cue.id === "yrMe16") ||
      ["yrDad13", "yrMe07", "yrMe08", "yrMe11", "yrMe13", "yrMe14", "yrMe15", "yrMe09", "yrCaller03", "yrPinned", "yrSavedBoots"].includes(cue.id));
    const reply = this.queue.find(cue => cue.id === "yrDad07" || cue.id === "yrDad08");
    this.queue = [...discoveries, first, ...later];
    if (reply && !this.resolved) {
      // Let Dad answer the question about his signature. A line already
      // playing is out of the queue, and a call for help takes precedence.
      const signature = this.queue.findIndex(cue => cue.id === "yrMe15");
      this.queue.splice(this.read ? signature + 1 : this.queue.length, 0, reply);
    }
    if (this.cue) {
      this.delay = 0.14;
      return;
    }
    this.line(this.queue.shift()!);
    this.delay = 0.35;
  }
  private talk(dt: number) {
    if (this.cue) {
      this.speaking = this.p.clock - this.cueAt;
      if (this.speaking >= this.cue.length) {
        this.heard.add(this.cue.id);
        this.line(null);
      }
    } else if (this.queue.length) {
      this.delay -= dt;
      if (this.delay <= 0) {
        this.delay = 0.34;
        this.line(this.queue.shift()!);
      }
    }
  }
  private touch() {
    this.since = 0;
    this.coached = false;
    this.p.traceTime = 0;
  }
  private resolvedNow() {
    this.resolved = true;
    this.visual = 0;
    this.p.sound("porcelain", { x: 0, z: 0.18 });
  }
  private answer() {
    if (!this.ringReady) {
      if (this.burst < listenFor) this.p.flash("先让它响完。", listenFor - this.burst);
      return;
    }
    // Picking up the landline stops only the message on the mobile.
    if (this.cue?.id === "yrCaller02") this.line(null);
    if (this.ring !== 2) {
      // Only a new call can count as a second mistake or a different caller.
      this.answeredCall = this.callIndex;
      this.visual = 0;
      this.missed++;
      this.p.sound("cafeStrike");
      this.respond(say("aunt", "yrAunt01"));
      return;
    }
    this.p.sound("phoneTap");
    this.resolvedNow();
    this.respond(
      say("caller", "yrCaller01"),
      say("me", "yrMe06"),
      atDoor(0, true, false),
    );
  }
  private returnMoney(call: boolean) {
    this.returnedAt = this.time;
    this.visit = this.reserved || call;
    this.resolvedNow();
    if (call) {
      this.respond(say("caller", "yrCaller03"), say("dad", "yrDad14"), say("me", "saleKeep"), atDoor(1, true, false));
    } else {
      this.respond(say("me", this.reserved ? "yrMe09" : "saleKeep"), atDoor(1, true, false));
    }
  }
  beginPress() {
    if (this.busy || this.holding) return;
    const n = this.near;
    if (!n) return;
    if (n.hold) this.holding = n.id;
    else this.interact(n.id);
  }
  release() {
    this.held = 0;
    this.holding = null;
  }
  private interact(id: ObjectId) {
    const { p } = this;
    this.touch();
    if (id === "door") {
      p.sound("latch");
      this.door = 0.001;
      if (this.packed) this.respond(say("coach", "yrCoach04"), say("me", "yrMe10"));
      else if (!this.resolved) this.respond(say("mom", "yrMom10"));
    } else if (id === "bowl") this.close("sat");
    else if (id === "work") this.close("work");
    else if (id === "phone" || (id === "form" && this.read && !this.mobile)) {
      this.mobile = true;
      p.sound("phoneTap");
      if (this.year === 0) {
        this.ringAt = this.time;
        this.respond(
          say("me", "yrMe11"),
          say("caller", "yrCaller02"),
        );
      } else if (!this.read) {
        this.respond(say("coach", "yrCoach05"));
      } else this.respond(say("me", "yrMe12"));
    } else if (id === "book") {
      p.sound("envelope");
      if (this.bank) this.returnMoney(false);
      else {
        this.bank = true;
        this.openedAt = this.time;
        this.visit = this.reserved;
        const repeat = this.sale === "paid" || p.items.has(5);
        this.respond(say("me", repeat ? "yrMe13" : "yrMe14"));
      }
    } else if (id === "pay") {
      this.accounted = true;
      this.payAt = this.time;
      p.sound("fabric");
      // The salary argument belongs to the player who chose to explain.
      // At the table it sounded like a request to go and fetch the payslip.
      this.respond(say("dad", "yrDad13"), say("me", this.savedPay ? "yrMe07" : "yrMe08"));
    } else if (id === "form") {
      if (!this.read) {
        this.read = true;
        p.sound("envelope");
        this.respond(say("me", "yrMe15"), say("mom", "yrMom11"));
      } else if (!this.proof) {
        this.proof = 1;
        this.flash = 0.14;
        p.sound("kept");
        // Keep the shutter down while the player pans to the signature.
        // The two strips don't overlap. A stationary hold can never finish.
        this.holding = "form";
      } else {
        this.proof = 2;
        this.flash = 0.14;
        this.sent = true;
        p.sound("kept");
        this.respond(
          say("me", this.backed ? "yrMe16" : "yrMe17"),
          say("coach", "yrCoach06"),
        );
      }
    } else if (id === "pouch") {
      this.packed = !this.packed;
      this.mobile = !this.packed;
      p.sound("fabric");
      if (this.packed) {
        this.respond(say("coach", this.door ? "yrCoach07" : "yrCoach08"), say("mom", "yrMom12"));
      } else this.respond(say("me", "yrMe18"));
    } else if (id === "dial") {
      if (!this.year) this.answer();
      else if (this.year === 1) {
        p.sound("phoneTap");
        this.returnMoney(true);
      } else {
        this.resolvedNow();
        p.sound("phoneTap");
        this.nextRingback = this.time + 0.43;
        this.sendAway = say("mom", this.past.every(dealtWith) ? "yrMom13" : "yrMom14");
        this.respond(
          say("me", "yrMe19"),
          say("friend", this.contact === "表弟" ? "yrBrother" : this.backed ? "yrFriend01" : "yrFriend02"),
          this.sendAway,
        );
      }
    }
  }
  get clinicSlip() {
    return this.reserved ? "初四  ·  017" : this.visit ? "初四  09:00" : "初四 · 现场号";
  }
  get bridge() {
    if (this.closing === "work") return ["初一 03:14　发了第九版。", "那晚你在改稿。妈进了二姨拉的家长群。", "这个月，你第三回睡在了办公室。"][this.year];
    if (this.year === 2) {
      if (this.packed) return "刚跨出门，两个人一左一右架住了你。";
      if ([...this.past, this.closing].filter(a => a === "work").length >= 2) return "新的一年，闹钟还是每天六点响。";
      if (!this.resolved || !this.past.every(dealtWith)) return "第二年除夕。还是这张桌子。";
      if (this.interludeTime < 3.1) return "六次都吵到挂断。\n第七次，是爸先打来的。";
      if (this.interludeTime < pickUp) return "我连拒绝的话\n都背熟了。";
      const words = this.interludeTime < askAt ? invitation.text.replace("姑娘", "姑娘\n") : question.text.replace("。", "。\n");
      return `「${words}」`;
    }
    if (this.resolved) {
      if (!this.year) return "初一早上，她发来一句「谢谢」。\n这回，是她自己打的。";
      const clinic = this.reserved ? "叫到 017，爸才肯跟我进去。" :
        this.visit ? "九点的号。爸八点就去排队了。" : "早上五点半，我陪爸去挂了个现场号。";
      return `${clinic}\n回来，他把售楼广告折起来，垫平了饭桌。`;
    }
    return this.year ? "我把存折留在了桌上。\n下楼时，手机收到了看房的地址。" : "走到楼下，手机还在响。\n妈替我约的那个人，已经在路上了。";
  }
  private close(action: Visit) {
    this.closing = action;
    this.elapsed = 0;
    this.release();
    this.p.keys.clear();
    this.p.listening = false;
    this.p.sound(action === "work" ? "office" : action === "sat" ? "chair" : "latch");
    // Keep the whole exchange even for a player who immediately sits down
    // or crosses the threshold. A witness has to answer before the car leaves.
    if (!dealtWith(action)) {
      const send = this.year === 2 && this.packed;
      this.queue = [send ? say("me", "yrMe20", 2.29) : atDoor(this.year, false, action === "work")];
    } else if (this.year === 2) {
      if (this.past.every(dealtWith)) {
        this.queue.push(
          say("me", action === "sat" ? "yrMe21" : "yrMe22", 3.43),
          say("dad", "yrDad15", 4.52)
        );
      } else {
        const last = this.past.includes("work") ? "yrDad16" :
          this.past[1] === "left" ? "yrDad17" :
            this.past[0] === "left" ? "yrDad18" : "yrDad11";
        this.queue.push(say("dad", last));
      }
    }
    this.lastWords = (this.cue ? this.cue.length - this.speaking : 0) +
      this.queue.reduce((t, cue) => t + cue.length + 0.38, 0);
  }
  get seventh() {
    return this.year === 2 && this.resolved && this.past.every(dealtWith);
  }
  get interludeTime() {
    return this.closing ? this.elapsed - Math.max(1.84, this.lastWords) : -1;
  }
  get trainBack() {
    return this.p.stage !== 7 && this.year < 2 && !!this.closing && this.interludeTime >= 0;
  }
  get callLog() {
    const t = this.interludeTime;
    return !this.seventh || t < 0 ? -1 : t < 3.1 ? 0 : t < pickUp ? 1 : 2;
  }
  get interlude() {
    if (this.seventh) return askAt + question.length + 0.94;
    return this.year === 1 || this.resolved ? 3.85 : 2.9;
  }
  get span() {
    return Math.max(1.84, this.lastWords) + this.interlude;
  }
  private nextYear() {
    const { p } = this;
    if (!this.closing) return;
    const past = [...this.past, this.closing];
    if (past.length < 3) {
      p.returnToCity(past);
    } else if (past.every(dealtWith)) {
      enterYears(p, { address: this.address, past });
      p.sound("bird");
      p.save();
    } else {
      // The school is a deliberate handover followed by a physical exit.
      // Neither inactivity, turning down a date, nor a missed ring can send
      // someone there. Taking the phone back cancels it until the threshold.
      this.ending = this.packed ? "school" : past.filter(v => v === "work").length >= 2 ? "low" : "fight";
      this.closing = null;
      p.mode = "end";
      this.replay();
    }
  }
  private phone(dt: number) {
    this.visual = Math.max(0, this.visual - dt * 4.73);
    if (!this.ring) return;
    const pick = this.callIndex * 4 + this.count;
    if (pick === this.times) return;
    this.times = pick;
    this.visual = 1;
    this.p.sound("cafeKnock", { x: props.dial[0], z: props.dial[2] });
  }
  private room(dt: number) {
    const { p } = this;
    this.since += dt;
    if (this.year === 2 && this.time > 6.7 && !this.showedCar) {
      this.showedCar = true;
      p.sound("answerSteps", { x: 0, z: -3.52 });
    }
    if (this.time > this.nextBell && !this.resolved) {
      this.nextBell = this.time + 13.9 - this.year * 2.17;
      this.tense = 1;
      p.sound(this.year === 2 ? "chain" : "ping", this.year === 2 ? { x: 0, z: -3.4 } : { x: 2.83, z: -1.12 });
    }
    if (this.since > 16 && !this.coached && !this.cue && !this.queue.length && !this.holding && !this.framing) {
      this.coached = true;
      if (this.resolved) this.respond(say("me", "yrMe23"));
      else if (this.task === "dial") this.respond(say("me", this.year ? "yrMe24" : "yrMe25"));
      else if (this.year === 1 && this.bank) {
        // Let the pause stay at the table. A parent can quietly insist
        // once, but never turn the phone or the payslip into an errand.
        const objection = this.reserved ? "yrDad05" : "yrDad06";
        if (!this.finished(objection)) this.respond(say("dad", objection));
      } else if (this.packed) this.respond(say("me", "yrMe27"));
      else this.respond(say("me", "yrMe28"));
    }
  }
  tick(dt: number) {
    const { p } = this;
    if (this.travel) {
      const { story } = p;
      this.travel += dt;
      const finished = story.line && p.clock - story.line.start > lines[story.line.id].seconds + 0.24;
      if (finished) story.line = null;
      if (!story.line && this.carry.length) story.say(p, this.carry.shift()!);
      if (!story.line && this.travel > this.travelDuration) {
        this.travel = 0;
        p.keys.clear();
        p.listening = false;
        p.sound("chair");
        // Rewinding this dinner should keep the texts heard on board.
        if (this.year < 2) bankDeparture(p, this.year === 0 ? 0 : 1);
        p.save();
      } else if (finished) p.save();
      return;
    }
    this.time += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.talk(dt);
    // Follow a sustained push. Releasing halfway lets the book ease back.
    // Never move the pick point away from the hand during the gesture.
    if (this.openedAt >= 0) {
      const target = this.resolved ? 1 : this.holding === "book" ? 0.78 * this.held : 0;
      const rate = this.resolved && this.visit && !this.reserved ? 2.2 : 4.6;
      this.slide += clamp(target - this.slide, -dt * 1.7, dt * rate);
      this.slide = clamp(this.slide);
    }
    // The call can outlast the walk back to the table. Ring from the
    // desk, then leave a beat of silence before the other end picks up.
    if (this.dialling && this.time >= this.nextRingback &&
        (this.nextVoice !== "yrMe19" || (this.cue && this.cue.length - this.speaking > 0.82))) {
      this.nextRingback = this.time + 4.2;
      p.sound("ringback", { x: props.dial[0], z: props.dial[2] });
    }
    if (this.closing) {
      if (!p.keys.has("Space")) this.skipping = 0;
      else if (this.skipping > 0) this.skipping += dt / 0.79;
      const previous = this.callLog;
      const before = this.interludeTime;
      this.elapsed += dt;
      if (before < 0 && this.trainBack) p.sound("train");
      if (previous !== this.callLog) {
        p.sound(["fabric", "phone", "phoneTap"][this.callLog]);
        if (this.callLog === 2) this.line(invitation);
      }
      if (this.seventh && before < askAt && this.interludeTime >= askAt) this.line(question);
      if (this.elapsed >= this.span || this.skipping >= 1) this.nextYear();
      return;
    }
    this.room(dt);
    this.phone(dt);
    this.tense = Math.max(0, this.tense - dt * 0.41);
    const noise = 0.18 + this.year * 0.25 + this.tense * 0.29 + (this.packed ? 0.22 : 0);
    this.heat += ((this.resolved ? 0.14 : noise) - this.heat) * clamp(dt * 2);
    p.warning = clamp(this.heat * 0.68);
    if (this.door) this.door = clamp(this.door + dt * 1.94);
    moveInRoom(p, dt, this.door, this.time < 0.56);
    const inspect = this.framing && (this.holding === "form" || !!this.proof || p.listening);
    this.zoom += (Number(inspect) - this.zoom) * clamp(dt * 8.7);
    if (p.z < -3.56) {
      this.close(this.resolved ? "spoke" : "left");
      return;
    }
    if (!this.holding) return;
    const n = this.near;
    if (!n?.hold || n.id !== this.holding || !(p.keys.has("KeyE") || p.keys.has("MouseLeft") || p.keys.has("Space"))) {
      this.release();
      return;
    }
    if (this.holding === "form" && !this.inFocus) {
      this.held = Math.max(0, this.held - dt * 1.15);
      return;
    }
    this.held = clamp(this.held + dt / n.hold);
    if (this.held >= 1) {
      this.release();
      this.interact(n.id);
    }
  }
  skip() {
    this.film = endLength;
    this.line(null);
  }
  replay() {
    this.film = 0;
    this.filmIndex = 0;
    this.soundIndex = 0;
    this.queue = [];
    this.line(null);
    this.p.warning = 0;
    this.p.keys.clear();
    this.p.listening = false;
    this.p.sound("linen");
  }
  advanceFilm(dt: number) {
    if (!this.ending || !this.rolling) return;
    // Keep cues and Foley on the authored camera timeline. Stretch only
    // the current shot when the actor needs longer than the storyboard.
    const cues = endLines(this.ending);
    const current = cues[this.filmIndex - 1];
    const until = cues[this.filmIndex]?.[0] ?? endLength;
    const speed = current ? Math.min(1, (until - current[0]) / (current[1].length + 0.1)) : 1;
    const step = Math.min(dt, (endLength - this.film) / speed);
    this.film = Math.min(endLength, this.film + step * speed);
    this.p.clock += step;
    this.talk(step);
    const sound = filmSounds[this.ending];
    while (this.filmIndex < cues.length && cues[this.filmIndex][0] <= this.film) {
      this.line(cues[this.filmIndex++][1]);
    }
    while (this.soundIndex < sound.length && sound[this.soundIndex][0] <= this.film) {
      this.p.sound(sound[this.soundIndex++][1]);
    }
    if (!this.rolling) this.line(null);
  }
  get speaker() {
    if (!this.cue) return "";
    if (this.cue.id === "yrCaller02") return "手机语音";
    return this.ending === "school" && this.cue.by === "coach" ? "教官" : names[this.cue.by];
  }
  get caption() {
    return this.cue ? `${this.speaker}\u3000${this.cue.text}` : "";
  }
  snapshot() {
    const targets = actions(this);
    const focus = closest(this.p, targets);
    return {
      year: this.year,
      time: this.time,
      age: age[this.year],
      history: this.past,
      travel: this.travel,
      travelDuration: this.travelDuration,
      door: this.address,
      busy: this.busy,
      near: focus?.id ?? null,
      targets,
      resolved: this.resolved,
      task: this.task,
      ring: this.ring,
      ringReady: this.ringReady,
      count: this.count,
      passbook: this.year === 1 ? {
        open: this.bank,
        slide: this.slide,
        returned: this.resolved,
        explained: this.accounted,
        retained: this.reserved,
        sale: this.sale,
        slip: this.resolved ? this.clinicSlip : null,
      } : null,
      held: this.held,
      carrying: this.mobile ? "phone" : "",
      packed: this.packed,
      visit: this.visit,
      contact: this.backed,
      copy: this.sent,
      read: this.read,
      proof: this.proof,
      aligned: this.inFocus,
      opening: this.door,
      ending: this.ending,
      film: this.film,
      rolling: this.rolling,
      scene: this.scene,
      line: this.caption,
      closing: this.closing,
      callLog: this.callLog,
      interlude: this.interludeTime,
      trainBack: this.trainBack,
      bridge: this.closing ? this.bridge : null,
    };
  }
}
