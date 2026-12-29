import { Wharf, shore, type WharfSave } from "./wharf";
import { AfterHours, exitZ, hallX, type HoursSave } from "./afterHours";
import { BeforeLin, reports, type Meetings } from "./beforeLin";
import { chargeOrigin, loopGate, loopOffset, riverX, meetingPaths, posterEntrance } from "./datePlan";
import { inShop } from "./underOneUmbrella";
import { Landing } from "./landing";
import { LastFlight } from "./lastFlight";
import { answerAtPane, type PaneHit, type WindowReply } from "./windowReply";
import { HomeLife, type RoomAction } from "./homeLife";
import type { Play } from "./play";
import { familyText, settled } from "./homecoming";
import { lines, type Phrase } from "./lines";
import { banquetTables, gates, block, clamp, clear, dist, inside, visible, type Point } from "./plan";
import { doorGrips, reunionDoors, reunionPhone, reunionSeats, reunionSpawn, room206 } from "./reunionPlan";
import { datePlan, rendezvous, setDateGates, type DateSceneState } from "./datePlan";
import { Walker, angleDelta, facing, ramp } from "./walker";

export type Chapter = "feast" | "second" | "date" | "last" | "together" | "city";
const introductions = ["stop", "meet", "both", "share", "seeYou", "myReply"] as const;
type Introduction = (typeof introductions)[number];
export type DreamSave = {
  chapter: Chapter;
  round: number;
  messages: Phrase[];
  toasts: number[];
  met: boolean;
  photo?:boolean;
  packed?:boolean;
  umbrella?:boolean;
  meetings?: Meetings;
  farewell?: Phrase;
  cupWaiting?: true;
  hours?: HoursSave;
  screening?: WharfSave;
  stayed?:boolean;
  nextGreeting?: Introduction | null;
  pendingAnswer?: boolean;
  retry: number;
};
export type LineState = {
  id:Phrase;
  start:number;
  source?:Point;
  person:number;
};
type Action = { kind:RoomAction | "overtime" | "invitation" | "phone" | "clink" | "portal" | "slat" | "talk";index:number;label:string };

// Each recorded voice belongs to one chair. Other relatives can still
// stand, raise a glass and clink without borrowing somebody else's voice.
const speakAtTable: (Phrase | null)[] = [
  "uncle", "aunt", "toast", "second", null, null,
  "dad", "hurry", "cousin", null, null, null,
];
const firstSpeakers = [0, 2, 6];
const escort = [0, 3, 8, 11];
const doors = reunionDoors.map(d => block(d.x - d.width * 0.5, d.x + d.width * 0.5, d.z - 0.065, d.z + 0.065, 3.25, "reunionDoor"));
const aft: Chapter[] = ["feast", "second", "date", "last", "together", "city"];
// LastMeal and the phone stay live in the final room. A checkpoint
// resumes just before the three doors, so that morning has not happened.
const morningReply = new Set<Phrase>(["moveIn", "arrival", "understand", "yrDadSolo", "yrDadGuest", "loanReady", "loopAsk", "quietMom"]);
const inOldHouse = (id: Phrase) => lines[id]?.message && !morningReply.has(id);
const invite:Phrase[] = ["one", "two", "three"];
// Older shift retries kept later answers after rewinding the phone.
// On the first train the round has advanced, but the next invitation
// has not arrived. Keep the current answer if the history is ambiguous.
function datedReplies(v: DreamSave, round: number) {
  const { hours, messages, meetings } = v;
  if (!hours || !Array.isArray(meetings)) return meetings;
  const awaitingInvite = round > 0 && !hours.inside && !v.screening && !v.farewell && v.retry === 0 &&
    hours.kept?.[round] === null && typeof hours.kept[round - 1] === "boolean" &&
    messages?.includes(invite[round - 1]) && !messages.includes(invite[round]) &&
    !messages.includes(round === 1 ? "secondRumor" : "thirdRumor");
  return meetings.slice(0, awaitingInvite ? round : round + 1);
}
const pointOf = (p:Point) => ({ x: p.x, z: p.z });

const relativeAt = (seat:number) => Object.assign(new Walker(reunionSeats[seat]), {
  seat, rise: 0, toast: 0, attended: 0, staticTime: 0, following: false, greeted: false,
});
const shadeAt = (variant:number) => Object.assign(new Walker(datePlan.ghosts[variant]), {
  variant,
  age: 0,
  awake: false,
  pause: 0,
  bait: 0,
  lured: false,
  listen: 0,
  stoop: 0,
  tracking: false,
  search: 0,
  lastSeen: 0,
  attention: pointOf(datePlan.ghosts[variant]),
  grace: 0,
});
type Shade = ReturnType<typeof shadeAt>;
const firstCharge = 4.68;
const replayBusy = "等这句说完就能重听。";

export class Dream implements DateSceneState {
  chapter: Chapter = "feast";
  time = 0;
  round = 0;
  chase = false;
  chaseTime = 0;
  posterEntrance = false;
  backEntrance = false;
  flash = 0;
  shade = 0;
  falling = 0;
  transition = 0;
  arrival = 0;
  next:Chapter = "feast";
  retry = 0;
  landing = new Landing();
  flight = new LastFlight();
  homeLife = new HomeLife();
  before = new BeforeLin();
  hours = new AfterHours();
  wharf = new Wharf();
  met = false;
  umbrella = false;
  exchange = 0;
  pendingAnswer = false;
  private nextGreeting: Introduction | null = null;
  showWeather = 0;
  wake = 0;
  clink = 0;
  hand = 0;
  openDoors = [false, false, false];
  progress = [0, 0, 0];
  people = reunionSeats.map((_, i) => relativeAt(i));
  pane?: WindowReply;
  shades = datePlan.ghosts.map((_, i) => shadeAt(i));
  woman = new Walker(datePlan.finalSeat);
  cover = 0;
  introduction = 0;
  dialogs = 0;
  lastToast = -1;
  approached = false;
  eventFlags = new Set<string>();
  toasts = new Set<number>();
  private toastReply: "waiting" | "spoken" | null = null;
  messages:Phrase[] = [];
  line:LineState | null = null;
  private passage: Phrase[] = [];
  phone = false;
  phoneScroll = 0;
  beat = 0;
  extraCalls = 0;
  messagesRead = 0;
  lastTextSeen = "";
  private lastPicture = 0;
  get city() { return this.chapter === "city" }
  get indoors() { return this.chapter === "feast" || this.chapter === "second" }
  get second() { return this.chapter === "second" }
  get kind() { return this.chapter === "together" }
  get handover() { return this.umbrella ? ramp(this.exchange / 0.71) : 0 }
  get canLeave() { return this.kind && this.introduction >= 6.38 }
  get seat() { return rendezvous[this.round] }
  get last() { return this.chapter === "last" || this.kind }
  echoDoor = false;
  echoEntrance?: { x: number; z: number; yaw: number };
  private listenBack = 0;
  get open() { return !this.last && (this.chase || this.echoDoor) }
  get rising() { return this.indoors ? 1 - ramp(this.wake / 2.25) : 0 }
  get frozen() { return this.falling > 0 || this.transition > 0 || !!this.hours.end }
  get carrying() { return !this.wharf.active && !this.hours.inside && !this.indoors && !this.kind && !this.city && !this.last }
  get district():0 | 1 | 2 { return this.city ? 0 : this.indoors ? 1 : 2 }
  get openingVoice() {
    const ongoing = this.line?.id ?? this.passage[0] ?? this.before.pending;
    if (ongoing) return ongoing;
    if (this.pendingAnswer && !this.awaitingHello) return "take";
    if (this.nextGreeting === "share" && this.wharf.stayed) return "shoreSoup";
    if (this.before.played) {
      if (this.nextGreeting === "seeYou") return "gateBoundary";
      if (this.nextGreeting === "myReply") return "gateReply";
    }
    return this.nextGreeting;
  }
  get awaitingWalkLine() { return !!this.nextGreeting || this.pendingAnswer }
  get awaitingGateAnswer() { return this.nextGreeting === "myReply" }
  finishWalkIntro() {
    this.nextGreeting = null;
    this.pendingAnswer = false;
  }
  get visibleThreats() { return this.shades.filter(s => s.awake) }
  private get awaitingHello() { return this.nextGreeting === "stop" || this.nextGreeting === "meet" }
  // A shutter can interrupt their first conversation. A retry (or a
  // checkpoint taken mid-sentence) resumes that line, not the following one.
  private get interrupted(): Introduction | "take" | undefined {
    const id = this.line?.id;
    if (id === "stop" && this.kind && !this.umbrella) return "stop";
    if (id === "gateBoundary") return "seeYou";
    if (id === "gateReply") return "myReply";
    if (id === "shoreSoup" || id === "share") return this.kind ? "share" : undefined;
    if (id === "meet" || id === "both" || id === "take" || id === "seeYou" || id === "myReply") return id;
  }
  interruptWalk() {
    const id = this.interrupted;
    if (id === "take") this.pendingAnswer = true;
    else if (id) this.nextGreeting = id;
    this.line = null;
  }
  snapshot(beforeDoors = false):DreamSave {
    const resume = beforeDoors && this.interrupted;
    return {
      chapter: this.chapter,
      round: this.round,
      met: this.met,
      photo: this.landing.taken,
      packed: this.homeLife.umbrella,
      hours: this.hours.snapshot(this.line?.id, this.passage, this.wharf.active),
      screening: this.wharf.save(),
      stayed: this.wharf.stayed || undefined,
      meetings: this.before.played ? this.before.record.slice() : undefined,
      farewell: this.before.pending,
      cupWaiting: this.before.cupWaiting || undefined,
      umbrella: this.umbrella,
      nextGreeting: resume && resume !== "take" ? resume : this.nextGreeting,
      pendingAnswer: this.pendingAnswer || resume === "take",
      messages: beforeDoors ? this.messages.filter(inOldHouse) : this.messages.slice(),
      toasts: Array.from(this.toasts),
      retry: this.retry,
    };
  }
  restore(v:DreamSave | undefined, city = false) {
    this.chapter = city ? "city" : v && aft.includes(v.chapter) ? v.chapter : "feast";
    this.round = clamp(Math.floor(v?.round || 0), 0, 2);
    this.met = !!v?.met;
    const replies = this.chapter === "date" && v ? datedReplies(v, this.round) : v?.meetings;
    const reply = this.chapter === "date" && !v?.hours?.inside && !v?.screening ? v?.farewell : undefined;
    this.before.restore(replies, reply, v?.cupWaiting === true);
    this.hours.restore(v?.hours, this.chapter === "date", this.round);
    this.wharf.restore(v?.screening, this.chapter === "date" && this.round === 2 && this.hours.allowed && !this.hours.inside);
    if (!this.wharf.active) this.wharf.stayed = !!v?.stayed;
    this.umbrella = !!v?.umbrella;
    this.landing.taken = !!v?.photo;
    this.homeLife.umbrella = !!(v?.packed || this.umbrella || (!this.indoors && !this.city));
    // Older roof checkpoints predate this conversation. Direct chapter
    // starts and old saves in town have already gone through the lift.
    const next = v?.nextGreeting === "stop" && (!this.kind || this.umbrella) ? undefined : v?.nextGreeting;
    this.nextGreeting = this.kind && next === undefined ? "meet" :
      this.met && next && introductions.includes(next) ? next : null;
    this.pendingAnswer = !!(this.met && this.umbrella && v?.pendingAnswer);
    this.messages = v?.messages?.filter(inOldHouse) ?? [];
    this.messagesRead = 0;
    this.lastTextSeen = "";
    this.lastPicture = 0;
    this.toasts = new Set(v?.toasts || []);
    this.retry = clamp(v?.retry || 0, 0, 64);
  }
  once(key:string) {
    if (this.eventFlags.has(key)) return false;
    this.eventFlags.add(key); return true;
  }
  say(game:Play, id:Phrase, source?:Point, person = -1) {
    this.line = { id, start: game.clock, source: source ? pointOf(source) : undefined, person };
    this.receive(game, id);
  }
  private receive(game: Play, id: Phrase) {
    if (lines[id].message && !this.messages.includes(id)) {
      this.messages.push(id);
      this.phonePage(game, 0);
      game.sound("ping");
      game.save();
    }
  }
  get selected() { return this.messages[this.messages.length - 1 - this.phoneScroll] }
  get canEcho() { return !this.wharf.active && !this.hours.inside && !this.frozen && (this.second || this.chapter === "date") && (invite.includes(this.selected) || reports.includes(this.selected)) }
  private wakeEcho(game:Play, i:number) {
    const echo = this.shades[i];
    // The ends of both galleries have a way back to the table. Never put
    // a caller directly on top of the player, even if they change direction.
    const options = [datePlan.ghosts[i], ...datePlan.ghosts.slice(3), ...datePlan.ghosts.slice(0, 3)];
    const anchors = options.filter(q => dist(game, q) > 9.25 && this.shades.every(v => !v.awake || dist(q, v) > 3.26));
    const pos = anchors[0] || options.reduce((a, b) => (dist(game, a) > dist(game, b) ? a : b));
    echo.place(pos);
    echo.awake = true;
    echo.grace = 2.34 + (i - 3) * 0.27;
    echo.attention = pointOf(game);
    echo.lastSeen = 5.2;
    game.sound("answerSteps", echo);
  }
  private get returningToTable() {
    return this.carrying && this.round > 0 && !this.chase && !!this.before.result && !this.before.pending;
  }
  replay(game:Play) {
    if (this.phone && game.walk.album) return;
    if (this.before.phase === "farewell" && this.before.pending && !this.line) {
      // In the gap before a queued goodbye, replay would replace the
      // guest's reply and delay the full chase past the second crossing.
      if (this.phone) game.flash("先收起手机，听完这句话。", 1.6);
      return;
    }
    // An old invitation should never cut off a person sitting across from
    // us. During a pause in the conversation, replay still has its cost.
    const atTable = this.before.pending || (this.chapter === "date" && this.before.active);
    const leavingWork = this.chapter === "date" && this.line && this.hours.replying(this.line.id);
    // Give the guest time to put down the cup. Opening the phone is
    // still a deliberate replay until they start speaking.
    const { visit } = game.side;
    const weddingReply = visit.reply && (this.line?.id === visit.response || (game.region === 6 && !this.phone));
    const walkingReply = game.together && this.line && (this.line.id === game.walk.story.reply ||
      this.line.id === "twoShoes" || this.line.id === "safeNow" || this.line.id === "platformGoodbye" || this.line.id === "otherWay");
    if (game.echoes.meal.talking || this.interrupted || leavingWork || weddingReply || walkingReply || ((atTable || this.indoors) && this.line && !this.lineIsMessage)) {
      if (this.phone) game.flash(replayBusy, 1.6);
      return;
    }
    // A long replay started before the chase can delay "Your umbrella"
    // past the lift opening. Let the greeting follow on the same breath.
    if (!this.messages.length || (this.kind && (this.introduction < 6.38 || this.awaitingHello))) return;
    if (this.frozen || (this.last && this.chase)) return;
    if (this.line?.id === this.selected && game.clock - this.line.start < 0.62) return;
    // On a retry, the call the player picked replaces the location reminder.
    if (this.returningToTable) this.eventFlags.add("manualReminder");
    this.say(game, this.selected);
    if (!this.canEcho) return;
    // Playing an introduction out loud draws the group to the source. Once
    // they converge the player can use the other arcade, or crouch away.
    if (this.chase) this.noise(game);
    if (this.extraCalls < this.shades.length - invite.length) {
       const i = invite.length + this.extraCalls;
       this.extraCalls++;
       if (this.chase) this.wakeEcho(game, i);
       else game.sound("answerSteps");
       game.flash(this.chase ? "又一串脚步。它们正往刚才的声音那儿去。" : "电话里，脚步声多了一重。", 2.23);
    } else if (this.chase)game.flash("它们正往刚才的声音那儿去。", 1.61);
  }
  togglePhone(g:Play) {
    this.phone = !this.phone;
    if (this.phone && this.chapter === "feast" && !this.messages.length) {
      this.messages.push("landlord");
      g.sound("phoneTap");
      g.save();
    }
    if (this.phone) {
      // An input used to hold an object must not spill through the phone
      // and complete a choice when the player puts it away.
      for (const key of ["KeyE", "Space", "MouseLeft"]) g.keys.delete(key);
      if (this.hours.inside) this.hours.release();
      const newVoice = this.messages.length > this.messagesRead && this.messages.includes("msg");
      this.lastPicture = g.pair ? g.walk.pictures : 0;
      this.phonePage(g, newVoice || this.lineIsMessage ? 0 : -this.lastPicture);
      this.messagesRead = this.messages.length;
    } else {
      g.walk.album = 0;
      if (g.trace === replayBusy) g.traceTime = 0;
    }
  }
  private get lineIsMessage() { return this.line && lines[this.line.id].message }
  // Negative offsets are photos. Zero is also a valid page for a family
  // text in older saves that have a photo but no voice notes to replay.
  private phonePage(g: Play, offset: number) {
    if (this.phone && g.walk.album) this.lastPicture = g.walk.album;
    g.walk.album = Math.max(0, -offset);
    this.phoneScroll = Math.max(0, offset);
    if (this.phone && !g.walk.album) this.lastTextSeen = familyText(g)?.[2] ?? "";
  }
  switchInbox(g: Play) {
    if (!this.phone || !g.pair || !g.walk.pictures || !familyText(g)) return;
    const back = Math.min(this.lastPicture || g.walk.pictures, g.walk.pictures);
    this.phonePage(g, g.walk.album ? 0 : -back);
  }
  scroll(delta: number, g: Play) {
    const entries = g.pair ? g.walk.pictures : 0;
    const last = this.messages.length ? this.messages.length - 1 : !entries || familyText(g) ? 0 : -1;
    this.phonePage(g, clamp(this.phoneScroll - g.walk.album + delta, -entries, last));
  }
  reset(game:Play, arriving = false, carryVoice = arriving && !this.indoors) {
    this.time = 0;
    this.wake = 0;
    this.flight.reset();
    this.homeLife.reset(this.chapter !== "feast");
    this.before.reset(this.round);
    this.hours.reset(this.round);
    if (this.wharf.active) this.wharf.reset();
    this.falling = 0;
    this.transition = 0;
    this.arrival = arriving ? 0.6 : 0;
    this.clink = 0; this.hand = 0;
    this.pane = undefined;
    this.chase = false; this.chaseTime = 0;
    this.echoDoor = false;
    this.echoEntrance = undefined;
    this.listenBack = 0;
    this.posterEntrance = false;
    this.backEntrance = false;
    this.shade = 0; this.flash = 0;
    this.extraCalls = 0;
    this.eventFlags.clear();
    this.openDoors.fill(false); this.progress.fill(0);
    doors.forEach(b => { b.h = 3.25 });
    this.phone = false; this.phoneScroll = 0;
    this.cover = 0; this.beat = 0; this.introduction = this.kind && !this.awaitingHello ? 6.58 : 0;
    this.exchange = this.umbrella ? 1 : 0; this.showWeather = 0;
    this.lastToast = -1; this.dialogs = 0;
    this.toastReply = null;
    const leavingFlorist = this.round === 2 && this.before.result === "left" && this.before.pending === "flowerHi";
    this.passage = this.hours.resumeReply(this.wharf.active, !!this.retry || (!!this.before.result && !leavingFlorist));
    // Stay on the original playback clock across a continuous doorway.
    // A restart, a fall and a fresh checkpoint still clear the old room.
    if (!carryVoice) this.line = null;
    else if (this.line) this.line.source = undefined;
    this.approached = false;
    this.people = reunionSeats.map((_, i) => relativeAt(i));
    this.shades = datePlan.ghosts.map((_, i) => shadeAt(i));
    this.woman = new Walker(datePlan.finalSeat);
    if (this.kind) this.woman.place({ x: 220.14, z: 73.45, yaw: 0 });
    setDateGates(this);
    this.landing.reset(game, this.city && this.met && game.stage === 0);
    if (this.city) return;
    const spawn = this.wharf.active ? { x: shore, z: this.wharf.joined ? 5.68 : 1, yaw: 0 } : this.hours.inside ? { x: hallX, z: this.hours.done ? 19.82 : 1, yaw: 0 } : this.indoors ? reunionSpawn : this.kind ? { x: 220, z: 75.42, yaw: Math.PI } : this.last ? { x: 220, z: 51.19, yaw: 0 } : datePlan.spawn;
    Object.assign(game, spawn);
    game.pitch = this.indoors ? -0.082 : -0.034;
    if (this.carrying && this.before.pending) {
      // Resume the reply at the safe end of this table's approach, never
      // at a raw saved coordinate. Chase retries still start at the lift.
      const path = meetingPaths[this.round];
      Object.assign(game, path[path.length - 1]);
      const glasses = !this.round && this.before.result === "proof";
      game.yaw = facing(game, glasses ? datePlan.table : this.seat);
      game.pitch = glasses ? -0.363 : -0.208;
      this.eventFlags.add("cup");
      this.eventFlags.add("notify");
    }
    if (this.indoors)game.sound(this.second ? "jolt" : "linen");
    if (this.chapter === "date" && this.retry)game.sound("breath");
    game.traceTime = 0;
  }
  private canShut(g: Play, index: number) {
    if (this.progress[index] < 1 || inside(g.x, g.z, doors[index], 0.31)) return false;
    return doorGrips[index].some(grip => {
      if (index === 1 && g.z >= grip.z) return false;
      const d = dist(g, grip);
      return d <= 1.82 && Math.cos(facing(g, grip) - g.yaw) > 0.955 &&
        Math.abs(g.pitch - Math.atan2(grip.y - g.eye, d)) < 0.46;
    });
  }
  near(g:Play):Action | null {
    if (this.frozen || this.phone) return null;
    if (this.hours.inside || this.wharf.active) {
      const label = this.wharf.active ? this.wharf.near(g) : this.hours.hint(g);
      return label ? { kind: "overtime", label, index: this.round } : null;
    }
    const canReach = (q:Point, d:number) => dist(g, q) < d && (dist(g, q) < 0.55 || Math.cos(facing(g, q) - g.yaw) > 0.46);
    if (this.indoors) {
      const room = this.homeLife.near(g);
      if (room) return room;
      const i = reunionDoors.findIndex((q, index) => (this.openDoors[index]
        ? this.canShut(g, index)
        : this.progress[index] === 0 && canReach(q, 1.88)));
      if (i !== -1) return { kind: "portal", label: this.openDoors[i] ? "关门" : "开门", index: i };
      if (g.pitch < -0.32 && canReach(reunionPhone, 1.5)) return { kind: "phone", label: "手机", index: 0 };
      if (g.z > 51) {
        let k = -1; let nearest = 2.1;
        this.people.forEach((q, j) => { if (canReach(q, nearest)) { nearest = dist(g, q); k = j } });
        if (k !== -1) return { kind: "clink", label: "碰杯", index: k };
      }
    }
    if (this.chapter === "date" && !this.chase) {
      const label = this.before.near(g);
      if (label) return { kind: "invitation", index: this.round, label };
    }
    if (this.last && this.chase) {
      const i = this.flight.near(g);
      if (i >= 0) return { kind: "slat", label: "通过后落闸", index: i };
    }
    if (this.kind && !this.umbrella && canReach(this.woman, 2.68) && this.introduction >= 6.19) return { kind: "talk", label: "接过伞", index: 0 };
    return null;
  }
  use(game:Play, action:Action) {
    const i = action.index;
    if (action.kind === "overtime") { if (this.wharf.active) this.wharf.use(game); else this.hours.use(game); return; }
    if (action.kind === "invitation") { this.before.use(game); return; }
    if (action.kind === "slat") { this.flight.arm(game, i); return }
    if (action.kind === "phone") { this.togglePhone(game); return }
    if (action.kind === "talk") {
      this.umbrella = true;
      this.pendingAnswer = true;
      this.exchange = 0;
      game.sound("linen");
      game.save();
      return;
    }
    if (action.kind === "clink") {
      if (this.clink > 0) return;
      const person = this.people[i];
      this.clink = 1.32; this.lastToast = i;
      person.attended = 2.6; person.toast = 1;
      game.sound("clink", person);
      // The guest list survives a reload. The first reply belongs to
      // this visit, even when we raise our glass to the same person.
      if (!this.toastReply) this.toastReply = "waiting";
      if (!this.toasts.has(i)) {
        this.toasts.add(i);
        game.save();
      }
      return;
    }
    if (action.kind !== "portal") { this.homeLife.use(game, action.kind); return }
    if (this.openDoors[i] && !this.canShut(game, i)) return;
    this.openDoors[i] = !this.openDoors[i];
    if (!this.openDoors[i])doors[i].h = 3;
    game.sound("latch", reunionDoors[i]);
    this.hand = 0.55;
    if (i === 0 && this.second && this.openDoors[0] && !this.homeLife.umbrella) this.homeLife.use(game, "umbrella");
    if (i === 1 && this.openDoors[i])game.sound(this.second ? "thunder" : "feast", reunionDoors[i]);
  }
  noise(p:Point, hit?: PaneHit) {
    if (!this.chase || this.last) return;
    this.pane?.stop();
    this.pane = undefined;
    const heard: Shade[] = [];
    for (const s of this.shades) {
      if (!s.awake || dist(s, p) > 26 || dist(s, p) < 1.15) continue;
      s.attention = pointOf(p);
      s.bait = 3.45;
      s.stalled = 0;
      s.lured = true;
      s.pause = 0.17;
      s.decision = 0;
      if (hit) heard.push(s);
    }
    if (hit) this.pane = answerAtPane(hit, heard);
  }
  startFalling(g:Play) {
    this.falling = 0.001;
    this.phone = false;
    g.sound("fall");
    // Keep only the dining-room voice through the stumble. The next
    // awakening clears it, and no more guests start speaking out here.
    if (this.line && this.line.person < 0 && this.line.id !== "seatHome") this.line = null;
  }
  pass(g:Play, chapter:Chapter) {
    this.next = chapter;
    this.transition = 0.001;
    g.sound("passage");
  }
  private transfer(g:Play) {
    const was = this.chapter;
    const calls = this.extraCalls;
    const missedBench = was === "second" && !this.eventFlags.has("rememberBench");
    this.chapter = this.next;
    this.round = this.next === "date" && was === "date" ? this.round + 1 : this.next === "second" ? 0 : this.round;
    this.retry = 0;
    const { yaw } = g;
    const { pitch } = g;
    g.reset(true);
    if (was === "second" && this.chapter === "date") {
      this.extraCalls = calls;
      if (missedBench) this.passage.push("wholeYear");
    }
    if (this.city) {
      // They are already walking together indoors. Do not invite him into
      // the rain here, but let a sentence spoken on the roof finish intact.
      if (this.nextGreeting === "share") this.nextGreeting = "seeYou";
      g.sound("safe");
    }
    if (!this.indoors) {
      // Crossing a threshold preserves the player's look, even mid-turn.
      g.yaw = yaw;
      g.pitch = pitch;
    }
    g.save();
  }
  private table(g:Play, dt:number) {
    let close = -1; let best = 5;
    this.people.forEach((person, i) => {
      const seat = reunionSeats[i];
      const distance = dist(person, g);
      person.attended -= dt;
      const lift = person.attended > 0 || (distance < 3.55 && Math.cos(facing(person, g) - person.yaw) > -0.55);
      person.toast += (Number(lift) - person.toast) * clamp(dt * 3.1);
      if (distance < best && !person.greeted && (this.dialogs < firstSpeakers.length || speakAtTable[i])) {
        close = i; best = distance;
      }
      
      if (distance < 3.7 && escort.includes(i) && g.z > 51.5 && g.z < 65 && !person.following)person.staticTime += dt;
      if (person.staticTime > 1.23 && distance > 2.21 && !person.following) {
        person.following = true;
        person.attended = 2.1;
      }
      if (!person.following) return;
      if (person.rise < 1) {
        person.rise = Math.min(1, person.rise + dt * 0.87);
        const radius = 0.87 * ramp(person.rise);
        person.x = seat.x - radius * Math.sin(seat.yaw);
        person.z = seat.z - radius * Math.cos(seat.yaw);
        person.yaw = turnToPerson(seat.yaw, person, g, person.rise);
        if (person.rise === 1 && !clear(person.x, person.z, 0.21)) {
          person.x = seat.x - 1.32 * Math.sin(seat.yaw);
          person.z = seat.z - 1.32 * Math.cos(seat.yaw);
        }
      } else {
        const speed = 1.05 + 0.095 * (i % 4);
        const goal = { x: clamp(g.x, 92, 108), z: clamp(g.z, 52.5, 65.1) };
        if (person.approach(goal, dt, speed, 1.38 + (i % 3) * 0.22, 0.47 + i * 0.006)) {
          g.sound("softStep", person);
        }
        // Step sideways when the guest approaches us as we stand to toast.
        // The player has right of way, even in a crowd of relatives.
        if (distance < 1.29) {
          const away = facing(g, person);
          for (const a of [away, away + 0.98, away - 0.98]) {
            const amount = Math.min(dt * 2.45, 1.29 - distance);
            const x = person.x + Math.sin(a) * amount; const z = person.z + Math.cos(a) * amount;
            if (clear(x, z, 0.22)) {
              person.x = x; person.z = z;
              person.decision = 0;
              break;
            }
          }
        }
        this.people.slice(0, i).forEach((a) => {
          if (a.rise < 1 || dist(person, a) >= 0.79) return;
          const diff = facing(a, person);
          const x = person.x + Math.sin(diff) * dt * 0.9; const z = person.z + Math.cos(diff) * dt * 0.9;
          if (clear(x, z, 0.23)) { person.x = x; person.z = z }
        });
      }
    });
    // An unanswered toast can wait while we step back into the washroom.
    if (g.z <= 51.55 || g.z >= 65.38 || this.line) return;
    if (this.toastReply === "waiting" && this.dialogs > 0) {
      this.toastReply = "spoken";
      const uncle = this.people[0];
      uncle.attended = 3.9;
      this.say(g, "seat", uncle, 0);
      return;
    }
    if (close >= 0) {
      // Keep the family voices attached to the same faces on either route.
      const preferred = firstSpeakers[this.dialogs];
      if (preferred !== undefined) close = preferred;
      const id = speakAtTable[close];
      if (!id) return;
      const local = this.people[close];
      local.greeted = true;
      local.attended = 3.9;
      this.dialogs++;
      this.say(g, id, local, close);
      g.sound("glass", local);
    }
  }
  private home(g:Play, dt:number) {
    this.homeLife.tick(g, dt);
    this.wake += dt * (g.walking > 0.35 ? 3.5 : 1);
    doors.forEach((b, i) => {
      this.progress[i] = clamp(this.progress[i] + dt * (this.openDoors[i] ? 2.1 : -2.7));
      b.h = (this.openDoors[i] && this.progress[i] > 0.68) ? 0 : 3;
    });
    if (!this.second) {
      if ((this.time > 3.25 || g.z > 4) && !this.line && this.once("dinner")) this.say(g, "dinner", reunionDoors[0]);
      if (g.z > 28 && this.once("toast"))g.sound("feast", reunionDoors[1]);
      if (g.z > 49.5) this.table(g, dt);
      if (g.z > 71.6) this.startFalling(g);
    } else {
      if (this.time > 1.04 && this.once("mom")) this.say(g, "home");
      if ((this.time > 6.11 || g.z > 14) && !this.line && this.once("first")) this.say(g, "one");
      // Wait until the player rounds the sealed lift. A quiet approach
      // along either side should still catch the two shadows at 206.
      const pastCorner = g.z > 24.2 && (Math.abs(g.x - 100) < 1.4 || g.z > 26.15);
      if (pastCorner && g.z < 37 && !this.line && this.once("knock")) {
        this.homeLife.doorVoice = 0.001;
        this.say(g, "firstOmen", room206);
      }
      const behind = this.homeLife.doorVoice;
      if (!this.line && (behind > 5.33 || (!behind && g.z >= 37)) && this.once("rememberBench")) this.say(g, "wholeYear");
      if (g.z > 46.1) this.pass(g, "date");
    }
    if (g.z > 8 && this.once("chain"))g.sound("chain", { x: 101.5, z: 15 });
    if (g.z > 24 && this.once("behind"))g.sound("latch", { x: 99, z: 17 });
  }

  // A close-up of the cups may leave the entire far aisle above the
  // player's view. Give the first audible steps an origin, never a pan.
  // One direction, briefly, for players still looking down at the cups or
  // already walking away. Do not pan the camera or duplicate listening pins.
  footstepCue(g: Play) {
    if (!this.chase || this.round || this.retry || this.chaseTime < 0.75 || this.chaseTime > 2.8 ||
        g.listening || this.phone || g.mode !== "play") return "";
    const q = this.shades[0];
    if (!q.awake || dist(g, q) < 5) return "";
    const dx = q.x - g.x;
    const dz = q.z - g.z;
    const depth = dx * Math.sin(g.yaw) + dz * Math.cos(g.yaw);
    const side = dx * Math.cos(g.yaw) - dz * Math.sin(g.yaw);
    const half = (70 - g.focus * 9 + g.rush * 3) * (Math.PI / 360);
    if (depth <= 0 || Math.abs(side) > depth * Math.tan(half) * g.viewAspect) return "!";
    const up = Math.atan2(1.4 - g.eye, depth) - g.pitch;
    if (up > half - 0.03) return "↑";
    return up < -half ? "↓" : "";
  }
  private facingPoster(g: Play) {
    if (this.round || this.retry || this.before.result === "left" || dist(g, datePlan.table) > 3.5) return false;
    // Aiming at the two cups leaves the bridge almost 90 degrees off screen.
    // Keep the bridge whenever it is in view. Never steer the player's gaze.
    const half = Math.atan(g.viewAspect * Math.tan((70 - g.focus * 9 + g.rush * 3) * (Math.PI / 360)));
    const angle = (point: Point) => Math.abs(angleDelta(facing(g, point) - g.yaw));
    const aisle = posterEntrance.clear;
    return angle(datePlan.ghosts[0]) > half + 0.04 && angle(aisle) < half - 0.08 &&
      dist(g, aisle) > 16 && visible(g, aisle, 0.03, 1.35);
  }
  /** The girl at the table doesn't lunge. A second figure crosses the terrace. */
  private soundAlarm(g:Play) {
    this.approached = true;
    this.chase = true;
    this.chaseTime = 0;
    this.flash = 1;
    this.phone = false;
    g.sound(this.last ? "shatter" : "crack", this.last ? this.woman : this.seat);
    if (!this.last) {
      this.posterEntrance = this.facingPoster(g);
      // Listen back through the water curtain on the third evening.
      // Someone who has crossed the threshold sees the same long charge
      // from the other side, without resetting any of the date's result.
      const repeated = this.eventFlags.has("backThrough");
      if ((repeated && g.z < 18.5) || (this.echoDoor && this.round === 2)) {
        this.echoEntrance = { x: riverX, z: 25.65, yaw: g.z < 25.65 ? Math.PI : 0 };
      }
      if (repeated && this.round === 2 && !this.echoEntrance && Math.abs(g.x - riverX) < 3.16 && g.z < 37.6) {
        // A very fast runner may be back under the fountain by the
        // end of the call. Leave the centre line free to slip past her.
        this.echoEntrance = { x: riverX + (g.x > riverX ? -2.28 : 2.28), z: 44.48, yaw: Math.PI };
      }
      this.shades[0].place(chargeOrigin(this));
      if (this.round === 2) {
        this.shades[1].place({ x: 200.5, z: 23.5, yaw: Math.PI / 2 });
      }
      // If the table is approached from the far side, use a different
      // entrance rather than placing an apparition within arm's reach.
      for (let i = 0; i <= this.round; i++) {
        const q = this.shades[i];
        if (dist(g, q) < 6.3) {
          // The blackout starts at the alarm, even if the first rendered
          // frame comes several steps into the charge.
          if (i === 0) this.backEntrance = true;
          q.place(datePlan.ghosts[3]);
        }
      }
    }
    g.sound("alarm", this.last ? this.woman : this.shades[0]);
    if (this.last) this.flight.drop(g);
    if (!this.last) {
      for (let i = 0; i <= this.round; i++) {
        const s = this.shades[i];
        s.awake = true;
        s.attention = pointOf(g);
        s.grace = (i === 0 ? 1.6 : 1.82 + i * 0.67) + Math.min(2.15, this.retry * 0.45);
        if (i === 0 && this.echoEntrance?.z === 44.48) s.grace += 1.09;
        s.lastSeen = 3;
      }
      if (this.posterEntrance) {
        // The shattering cup draws her down the row of tables, leaving the
        // cross-aisle open. A coin or a replay can redirect her immediately.
        this.shades[0].attention = posterEntrance.tableSide;
        this.shades[0].bait = firstCharge;
      }
      for (let k = 0; k < this.extraCalls; k++) this.wakeEcho(g, invite.length + k);
    }
    setDateGates(this);
  }
  private stalk(g:Play, s:Shade, dt:number) {
    const distance = dist(g, s);
    const canSee = distance < 29 && visible(g, s, 0.07, g.low ? 0.63 : 1.26);
    const loud = !g.low && g.walking > 0.43 && distance < (g.sprint ? 26 : 9);
    s.age += dt;
    s.tracking = canSee;
    s.grace -= dt;
    s.bait -= dt;
    s.pause -= dt;
    s.lastSeen -= dt;
    // The opening run toward the table also uses bait, but it isn't a
    // distraction. Only a new sound pulls her hands away from the player.
    // A sound can land beyond a rail. Keep the origin until a later
    // sighting or footstep replaces it, even as listening fades out.
    const hear = s.lured ? ramp(s.bait / 0.39) : 0;
    const bend = hear * ramp((1.52 - dist(s, s.attention)) / 0.93);
    s.listen += clamp(13 * dt) * (hear - s.listen);
    s.stoop += clamp(9 * dt) * (bend - s.stoop);
    if (s.grace > 0) {
      if (this.posterEntrance && s.variant === 0 && s.z < posterEntrance.clear.z - 0.02) {
        if (s.age > 0.23) s.approach(posterEntrance.clear, dt, 2.42, 0.02);
        return;
      }
      s.decision = 0;
      s.idle(dt, canSee && !hear ? g : s.attention);
      return;
    }
    const opening = s.variant === 0 && this.chaseTime < firstCharge && distance > 6;
    if (s.bait <= 0) {
      // A straight run down the arcade has momentum. The lead runner
      // commits to the table until she can see somebody leave the shop.
      // Otherwise pathfinding can send her to cut off the balcony exit
      // before the player even sees her pass through the café doors.
      // Momentum keeps the pursuit fast. Only a new sight or sound can
      // move its destination once someone slips behind a solid wall.
      if (canSee || (!opening && loud)) {
        s.attention = pointOf(g);
        s.lured = false;
        s.lastSeen = 1.16;
      }
    }
    // At the end of its run, the silhouette bends over the sound. Breaking
    // line of sight and crouching is also a way to lose a pursuer.
    // A path can end a cell short of a glass pane. Give the walker a
    // full replan before accepting that edge as the last reachable step.
    const atBarrier = s.lured && !s.path.length && s.stalled > 0.39;
    if (atBarrier) s.decision = 0;
    if (s.pause > 0 || atBarrier || (s.bait > 0 && dist(s, s.attention) < 0.58)) {
      s.idle(dt, s.attention);
    } else {
      const running = s.bait > 0 || s.lastSeen > 0;
      const speed = opening ? 5.6 : (running ? 3.56 + this.round * 0.19 - 0.16 * s.variant : 2.34);
      const assist = Math.max(0.67, 1 - this.retry * 0.067);
      if (s.approach(s.attention, dt, assist * speed, 0.29, canSee ? 0.23 : 0.39)) {
        g.sound("pursuit", s);
      }
    }
    const lost = !canSee && !loud && s.bait <= 0 && (atBarrier || dist(s, s.attention) < 0.32);
    const before = s.search;
    s.search += clamp((lost ? 3.7 : 14) * dt) * (Number(lost) - s.search);
    if (before < 0.6 && s.search >= 0.6 && distance < 12) g.sound("fabric", s);
    if (distance < 0.88 && visible(g, s, 0.06, 0.06)) {
      this.retry++;
      g.sound("caught");
      g.lost++;
      g.mode = "fail";
      g.hurt = 1.72;
      g.save();
    }
  }
  private earlyDoor(g: Play, dt: number) {
    // If the guest and the family haven't finished contradicting each
    // other, the far shutter opens onto the very same appointment.
    // This is a walk-through, never a second date or a second choice.
    if (!this.echoDoor) {
      // Only the physical crossing from a venue aisle can trigger it.
      // A late load already standing in the south plaza is not a crossing.
      if (this.chase || g.z < 38.78 || g.z > 39.36 || !this.before.result ||
        (this.before.phase !== "farewell" && this.before.phase !== "report") ||
        this.eventFlags.has("backThrough")) return;
      this.echoDoor = true;
      this.listenBack = 0;
      setDateGates(this);
      g.sound("latch", datePlan.exit);
    }
    // Look back at the footsteps after the call and the door changes
    // behind you. Never move the camera, or swap a doorway in view.
    if (this.chase) {
      const facingBack = Math.cos(g.yaw) < -0.71 && Math.abs(g.pitch) < 1.04;
      this.listenBack = facingBack ? this.listenBack + dt : 0;
      if ((this.chaseTime > 0.76 && this.listenBack >= 0.29) || g.z < 35.64) {
        this.echoDoor = false;
        g.sound("latch", datePlan.exit);
        return;
      }
    }
    if (g.z < loopGate) return;
    this.echoDoor = false;
    this.eventFlags.add("backThrough");
    this.phone = false;
    g.z -= loopOffset;
    g.shots = [];
    g.rings = [];
    g.traceTime = 0;
    // Don't send old path requests to the other end of the arcade.
    // Keep an intentional lure, the conversation, coins and full stride.
    for (const q of this.shades) {
      if (!q.awake || q.lured) continue;
      q.attention = pointOf(g);
      q.lastSeen = 3;
      q.decision = 0;
      q.grace = Math.max(q.grace, 1.6);
    }
    setDateGates(this);
    g.sound("passage");
  }
  private terrace(g:Play, dt:number) {
    this.earlyDoor(g, dt);
    if ((g.replayIndex === 1 || !this.messages.includes("home")) && !this.round && !this.before.result && !this.retry && !this.line && this.time > 0.31 && this.once("rememberBench")) this.say(g, "wholeYear");
    // The terrace shortcut plays Zhou's memory first. Let the invitation
    // follow his last word, before the conversation queued at the table.
    const manual = this.eventFlags.has("manualReminder");
    if (!manual && !this.line && this.time > (this.round ? 0.55 : 1.6) && this.once("notify") && !this.before.pending) {
      if (this.round || !this.messages.includes("one")) this.say(g, invite[this.round]);
    }
    if (!this.chase) {
      const distance = dist(g, this.seat);
      const reached = (distance < [2.75, 2.46, 2.32][this.round] && visible(g, this.seat, 0.02, 1.278)) || (this.round === 0 && g.z > 13);
      // A sprint can reach the florist before the last word. Remember the
      // crossing even if the player keeps moving. Replays never hold a chase.
      const guiding = this.returningToTable && !manual && this.line?.id === invite[this.round];
      if (guiding && reached) this.approached = true;
      if (this.before.step(g, dt, !guiding && (reached || this.approached))) this.soundAlarm(g);
      else if (distance < 8 && this.once("cup"))g.sound(this.round === 2 ? "fabric" : "glass", this.seat);
      // A runner can arrive before the conversation at the model flat
      // has ended. Let Mom's directions land in the phone. Chen is here.
      if (this.round === 2 && this.before.phase === "hello" && this.line &&
          (this.passage.length || this.hours.replying(this.line.id)) && this.once("notify")) this.receive(g, "three");
      return;
    }
    this.chaseTime += dt;
    if (this.chaseTime > 0.79 && this.once("scream")) {
      g.sound("howl", this.shades[0]);
      if (!this.round && !this.line) this.say(g, "hiss", this.shades[0]);
    }
    if (this.pane && !this.pane.tick(g, dt)) this.pane = undefined;
    let nearest = 30;
    for (const s of this.shades) {
      if (!s.awake) continue;
      nearest = Math.min(nearest, dist(g, s));
      this.stalk(g, s, dt);
      if (g.mode === "fail") return;
    }
    g.warning = clamp(1 - nearest / 10.6);
    if (g.z >= loopGate) this.nextFloor(g, true);
  }
  private nextFloor(g:Play, entering:boolean) {
    // In both directions the new floor is already visible through the
    // doorway. Keep the stride, local position, pitch and yaw continuous.
    const finalLap = !entering && this.round === 2;
    const last = finalLap && this.wharf.active;
    const projection = finalLap && !last;
    const leavingOffice = !entering && !last;
    const departure = leavingOffice ? this.hours.departure() : [];
    const { x, z, yaw, pitch } = g;
    const dx = entering ? hallX - riverX : projection ? shore - hallX : last ? riverX - shore : riverX - hallX;
    const dz = entering ? -loopOffset : (last ? 50.35 : 0.5) - exitZ;
    const tint = this.shade;
    if (!entering && !finalLap) this.round++;
    this.wharf.active = projection;
    if (last) this.chapter = "last";
    this.retry = 0;
    this.hours.inside = entering;
    this.reset(g, false, leavingOffice || last);
    this.passage = departure;
    Object.assign(g, { x: x + dx, z: z + dz, yaw, pitch });
    this.shade = tint;
    g.warning = 0;
    g.traceTime = 0;
    g.shots = [];
    g.rings = [];
    g.ammo.fill(0);
    g.sound(last ? "still" : "passage");
    if (projection) this.passage.push("shoreLine");
    if (last && !this.wharf.stayed && !this.line) this.say(g, "lastFree");
    if (leavingOffice && !finalLap && this.round === 1 && !g.homecoming.past.length) {
      g.homeward(0, this.passage.splice(0));
      return;
    }
    g.save();
  }
  private meet(g:Play) {
    this.chapter = "together";
    this.flight.reset();
    this.met = true;
    this.chase = false;
    this.pane = undefined;
    this.introduction = 0;
    // A shout or the last voice note can still be playing. Save the
    // umbrella line with her introduction, even before it can start.
    this.nextGreeting = "stop";
    this.flash = 0;
    this.woman.decision = 0;
    setDateGates(this);
    g.warning = 0;
    g.sound("still");
    if (this.line) g.save();
    else this.introduce(g);
  }
  private introduce(g: Play) {
    if (this.line) return;
    const lin = this.kind ? this.woman : g.walk.lin;
    // A chapter replay begins on this roof without inventing choices for
    // the earlier dates. Keep the old exchange only for legacy saves.
    const currentStory = this.before.played || g.replayIndex === 2;
    if (this.nextGreeting === "stop") {
      this.say(g, "stop", lin);
      this.nextGreeting = "meet";
    } else if (this.nextGreeting === "meet") {
      if (this.kind && this.introduction <= 2.44) return;
      this.say(g, "meet", lin);
      this.nextGreeting = "both";
    } else if (this.pendingAnswer) {
      this.pendingAnswer = false;
      this.say(g, "take");
    } else if (this.nextGreeting === "both") {
      if (this.kind && this.introduction <= 7.56) return;
      this.say(g, "both", lin);
      this.nextGreeting = this.kind ? "share" : "seeYou";
    } else if (this.nextGreeting === "share") {
      if (this.introduction <= 12.9) return;
      this.say(g, this.wharf.stayed ? "shoreSoup" : "share", lin);
      this.nextGreeting = "seeYou";
    } else if (this.nextGreeting === "seeYou") {
      if (this.kind && (!this.umbrella || this.introduction <= 18.3)) return;
      this.say(g, currentStory ? "gateBoundary" : "seeYou", lin);
      this.nextGreeting = "myReply";
    } else if (this.nextGreeting === "myReply") {
      this.say(g, currentStory ? "gateReply" : "myReply");
      this.nextGreeting = null;
    } else return;
    g.save();
  }
  private lastWalk(g:Play, dt:number) {
    const distance = dist(g, this.woman);
    if (!this.kind) {
      if (!this.chase) {
        if (dist(g, datePlan.finalSeat) < 2.75 || g.z > 57.3) this.soundAlarm(g);
        return;
      }
      this.chaseTime += dt;
      g.warning = 0.36 + 0.6 * clamp(1 - distance / 9);
      if (this.flight.tick(g, dt)) this.meet(g);
      return;
    }
    this.introduction += dt;
    this.cover = ramp((this.introduction - 0.55) / 2);
    // In a normal run the voices continue below. The preview instead
    // makes a time cut. Give her time to say her name inside the car,
    // finishing a question and its reply before dissolving into May.
    const inPreviewLift = g.screeningCut && g.z > 78.54 && this.canLeave;
    const greeting = this.awaitingHello || this.nextGreeting === "both" || this.pendingAnswer;
    if (!inPreviewLift || greeting || this.nextGreeting === "myReply") this.introduce(g);
    if (distance > 1.64) {
      if (this.woman.approach(g, dt, Math.min(4.15, 1.35 + 0.49 * distance), 1.53, 0.22))g.sound("softStep", this.woman);
    } else {
      this.woman.idle(dt, g);
      // Leave room for the umbrella if the player turned back and met her
      // head-on. Only her feet move, never the player's perspective.
      if (distance < 1.42) {
        const step = Math.min(1.42 - distance, dt * 1.67);
        for (const dir of [0, 0.9, -0.9, 1.56, -1.56]) {
          const a = facing(g, this.woman) + dir;
          const x = this.woman.x + step * Math.sin(a);
          const z = this.woman.z + step * Math.cos(a);
          if (clear(x, z, 0.214)) {
            this.woman.x = x;
            this.woman.z = z;
            this.woman.walk = clamp(this.woman.walk + dt * 3.08);
            this.woman.stride += step;
            this.woman.decision = 0;
            break;
          }
        }
      }
    }
    if (this.canLeave && this.once("lift")) {
      setDateGates(this);
      g.sound("lift", datePlan.leave);
    }
    if (inPreviewLift && (greeting || this.line || this.phone)) return;
    if (g.z > 78.54 && this.canLeave) this.pass(g, "city");
  }
  // These messages are about the night at the station. A sprint to the
  // transfer must not deliver "today" in the model flat a year later.
  platformMessages(g: Play): Phrase[] {
    if (this.before.played && !g.walk.story.photo) return ["nextMorning"];
    if (!this.met) return [];
    const replies: Phrase[] = ["msg"];
    if (this.before.played && g.walk.story.photo && g.walk.story.supper) replies.push("laterText");
    else if (!this.before.played && g.walk.story.tea) replies.push("teaSend");
    else if (!this.before.played && g.walk.story.supper) replies.push("kindness");
    return replies.filter(id => !this.messages.includes(id));
  }
  private after(g:Play) {
    const situation = g.echoes;
    if (situation.arrived >= 0) return;
    if (this.line || g.warning > 0.36 || g.mode !== "play") return;
    // The photograph can come up before Lin finishes her question.
    // Answer in place, without delaying the shutter or reopening the album.
    if (g.together && !this.phone && g.walk.waitForAnswer(g)) {
      this.introduce(g);
      return;
    }
    if (this.awaitingWalkLine && g.together && !this.phone && !this.landing.hold &&
      !g.walk.photo && !g.walk.filming && !g.walk.finale && !g.walk.sitDown) {
      // Leave room for the aunt's shutter and the first umbrella cue. The
      // lift, the far side of the gate and the covered arcade are quieter.
      // The first pause by the mailbox fits a name. Leave the two-part
      // question for the stairs, unless the player actually lingers here.
      const lobby = !g.walk.story.seen && g.walk.intro < 0 && this.landing.open === 1 &&
        g.z < 3.2 && g.walking < 0.12 && (this.nextGreeting !== "seeYou" || this.time > 8);
      // A sprint through the arcade can leave the answer until the platform.
      // Wait for the plate or picture cue if it is due on this very frame.
      // The checkpoint changes while they are still standing together.
      // Finish their question on either side, before asking for a picture.
      const station = !g.walk.stationReply(g) && (!g.walk.framing || this.nextGreeting === "myReply") &&
        ((g.stage === 3 && g.walk.atTurnstiles(g)) ||
          (g.stage === 2 && (gates[2].open
            ? this.eventFlags.has("invite") || g.walk.story.photo || (this.nextGreeting === "myReply" && this.eventFlags.has("other"))
            : this.eventFlags.has("other"))));
      if (station || (g.stage === 0 && (lobby || gates[0].open)) ||
        (g.stage === 1 && !inShop(g) && (g.z < 34.45 || gates[1].open))) {
        this.introduce(g);
        if (this.line) return;
      }
    }
    const passing = this.before.played && !g.walk.story.photo;
    const message = (id:Phrase) => {
      if (passing && lines[id].speaker === "林雨") return;
      if (!this.messages.includes(id)) this.say(g, id);
    };
    if (g.stage === 0) {
      if (g.pair) {
        if (g.items.has(0) && !g.walk.filming && gates[0].open) message("tickets");
        return;
      }
      if (!this.line && g.items.has(0) && !g.hunter.motion)message("tickets");
      if (g.z > 6.8 && g.z < 13 && !this.line && g.hunter.state === "idle" && this.once("bulb")) {
        this.say(g, "bulb", { x: -7, z: 6.64 });
      }
      return;
    }
    if (g.stage === 1) {
      if (g.dryer && g.x > 13 && g.z < 42 && this.once("cat")) this.say(g, "cat", { x: 23.35, z: 34.12 });
      // Coasting down the steps can beat the change of checkpoint by one
      // frame. Let an apology or the tea signal finish, never start this
      // aside at the plates or replay it from an already-open door.
      if (g.pair && g.walk.story.heldForLin && !g.walk.story.reply && !this.phone && g.z > 46 && g.z <= 51) {
        delete g.walk.story.heldForLin;
        this.say(g, "safeNow", g.walk.lin);
        g.save();
      }
      return;
    }
    if (g.stage === 2 && g.z > 61 && !g.pair && this.once("announcement")) this.say(g, "station", { x: 3, z: 68 });
    else if (g.stage === 3 && g.z < 73.12 && g.x > 6 && this.met && !g.walk.stationReply(g) && this.once("announcement")) {
      this.say(g, "station", { x: 8, z: 72 });
    } else if (g.stage === 3 && g.z > 78.1) {
      if (passing && this.once("quietPlatform")) this.say(g, "platformQuiet");
      if (!this.line && !passing) {
        const next = this.platformMessages(g)[0];
        if (next) message(next);
      }
      if (!this.line && this.met)message("quiet");
      if (!this.line && g.items.has(0))message("stationDad");
    } else if (g.stage === 4) {
      if (!passing && this.met && g.x < 0 && this.time > 2.6 && !this.messages.includes("twin") && !g.walk.story.supper)message("twin");
      else if (g.side.measured && g.x > 15 && this.once("height")) this.say(g, "height");
      else if (g.items.has(5) && !settled(g.homecoming.past[1]) && !this.messages.includes("savings")) message("savings");
      else if (g.z > 95 && g.x > 6.5 && this.once("floor")) this.say(g, "floor", { x: 14.1, z: 102.7 });
    } else if (g.stage === 5 && g.z > 115) {
      if (!this.messages.includes("overtime"))message("overtime");
      else if (!g.side.visit.office && !situation.open[0] && g.x > 8.1 && this.once("clockIn")) this.say(g, "clockIn");
    } else if (g.stage === 6 && g.z < 144) {
      if (g.side.visit.helper < 0 && situation.guests.some(q => q.here) && this.once("wedding")) this.say(g, "seatAgain", { x: banquetTables.x, z: banquetTables.rear });
    } else if (g.stage >= 7 && g.z > 147 && this.once("callToTable")) this.say(g, "dinner");
  }
  tick(g:Play, dt:number) {
    this.time += dt;
    if (this.umbrella) this.exchange += dt;
    this.showWeather += (Number(g.canShield && !inShop(g) && ((g.z > 29 && g.z < 45) || (this.umbrella && g.z > 4 && g.z < 16 && g.walk.story.seen))) - this.showWeather) * clamp(dt * 4.1);
    this.clink = Math.max(0, this.clink - dt);
    this.hand = Math.max(0, this.hand - dt);
    this.flash = Math.max(0, this.flash - dt * 2.87);
    this.arrival = Math.max(0, this.arrival - dt);
    this.shade += (Number(this.chase) - this.shade) * clamp(dt * (this.chase ? 3.5 : 1.61));
    if (this.line && g.clock - this.line.start > lines[this.line.id].seconds + 0.26) {
      const greeting = this.interrupted;
      const question = greeting === "seeYou";
      const leavingWork = this.chapter === "date" && (!this.hours.inside || this.hours.done) && this.hours.replying(this.line.id);
      const walkingReply = g.together && this.line.id === g.walk.story.reply;
      if (walkingReply) {
        if (this.line.id === "passSorry") g.walk.story.reply = "passBack";
        else delete g.walk.story.reply;
      }
      this.line = null;
      if (greeting || leavingWork || walkingReply) g.save();
      // Give her the reply before beginning an unrelated phone message.
      if (question && this.nextGreeting === "myReply" && (this.kind || (g.together && g.stage === 0))) this.introduce(g);
    }
    if (!this.line && this.passage.length) this.say(g, this.passage.shift()!);
    if (this.city) { this.landing.tick(g, dt); this.after(g); return }
    if (this.falling > 0) {
      this.falling += dt;
      if (this.falling >= 1.92) {
        this.next = "second";
        this.transfer(g);
        this.arrival = 0;
      }
      return;
    }
    if (this.transition > 0) {
      this.transition += dt;
      if (this.transition > 0.39) this.transfer(g);
      return;
    }
    if (this.wharf.active) { if (this.wharf.step(g, dt)) this.nextFloor(g, false); } else if (this.hours.inside) {
      if (this.hours.step(g, dt)) this.nextFloor(g, false);
    } else if (this.indoors) this.home(g, dt);
    else if (this.last) this.lastWalk(g, dt);
    else this.terrace(g, dt);
  }
}
const turnToPerson = (yaw:number, a:Point, b:Point, f:number) => yaw + angleDelta(facing(a, b) - yaw) * ramp(f);
