import { StationSteps } from "./stationSteps";
import { herTrain, replyDuration, walkToTrain } from "./stationWave";
import { AtTheLockers } from "./atTheLockers";
import { clamp, clear, dist, gates, plates, visible, type Point } from "./plan";
import type { Play } from "./play";
import { Walker, angleDelta, facing, ramp, turn } from "./walker";
import type { Phrase } from "./lines";

import { Tea } from "./tea";

export interface WalkSave {
  atGate?: true;
  heldForLin?: true;
  invited?: boolean;
  looked?: boolean;
  tea?: boolean;
  signal?: boolean;
  reply?: "passSorry" | "passBack" | "signalTwo";
  seen: boolean;
  supper: boolean;
  photo: boolean;
  print?: string;
  misses: number;
}

export function stationPhoto(save?: WalkSave) {
  const photo = save?.print;
  return save?.photo && typeof photo === "string" && photo.length <= 700000 &&
    photo.startsWith("data:image/jpeg;base64,/9j/") ? photo : undefined;
}

export const cameraSpots = [
  // The aunt from the dinner, the outer galleries and both ends of the wash.
  { x: 3.18, z: 5.51, actor: 1, range: 12 },
  { x: -10.74, z: 9.72, actor: 2, range: 8.8 },
  { x: 10.66, z: 10.45, actor: 7, range: 9 },
  { x: -7.45, z: 14.84, actor: 7, range: 11 },
  { x: 7.23, z: 14.69, actor: 3, range: 11 },
  // The rain, an opening between two shops, the wedding party at the station.
  { x: -12.96, z: 31.22, actor: 2, range: 15.7 },
  { x: 13.21, z: 31.48, actor: 1, range: 15.7 },
  { x: -3.12, z: 40.12, actor: 7, range: 7.72 },
  { x: 3.09, z: 39.73, actor: 3, range: 7.72 },
  { x: -10.32, z: 42.61, actor: 1, range: 14.6 },
  { x: 10.25, z: 42.78, actor: 2, range: 14.6 },
];
export const sheets = [
  { x: -8.76, z: 8.28, width: 1.54 },
  { x: 8.89, z: 8.18, width: 1.68 },
  { x: -2.75, z: 10.76, width: 2.26 },
  { x: 2.93, z: 9.25, width: 2.07 },
  { x: -4.38, z: 14.15, width: 1.89 },
  { x: 4.16, z: 13.8, width: 1.28 },
];
const stageOf = (point: Point) => Number(point.z > 22);
const shutter = (i: number) => ({ x: i ? 1.38 : -1.14, z: gates[i].z - 0.64 });
export const snapPoint = { x: 0.75, z: 64.32 };
const pastGate = { x: 1.24, z: 69.27 };
export const supperPoint = { x: 10.36, z: 39.34 };
export const supperReach = 2.85;
export const inShop = (g: Play) => Math.abs(g.x) > 4.16 && Math.abs(g.x) < 11.84 && g.z > 33.4 && g.z < 40.61;
// There is a second shop across the lane, and a window directly behind the table.
export const seesTable = (g: Play) => g.x > 0 && inShop(g) && visible(g, supperPoint, 0.03, 1.35);
// There are entrances on four sides of each shop. The billboard in
// the middle blocks both the view and passage to the station. The next
// arrow must stay on this side of whichever corner still hides the goal.
export const noodleDoor = { x: 8, z: 33.2 };
const streetCorners = [-13.74, -8, -2.54, 2.54, 8, 13.74].flatMap(x => [31.41, 37, 42.58].map(z => ({ x, z })));
const stationFront = { x: 0, z: 44.18 };
const shopCentre = { x: 8, z: 37 };
const threshold = { x: 0, z: 30.67 };
export function streetTurn(p: Play, supper = false): Point {
  if (supper && seesTable(p)) {
    // Seeing across a low table is not the same as walking through it.
    const d = dist(p, supperPoint);
    const f = 1 - (supperReach - 0.08) / Math.max(0.01, d);
    const chair = { x: p.x + (supperPoint.x - p.x) * f, z: p.z + (supperPoint.z - p.z) * f };
    if (f <= 0 || visible(p, chair, 0.249, 0.01)) return supperPoint;
  }
  const goal = supper ? shopCentre : stationFront;
  if (visible(p, goal, 0.249, 0.01)) return supper ? goal : gates[1];
  if (p.z < 29.27) return visible(p, threshold, 0.249, 0.01) ? threshold : { x: 0, z: 27.22 };
  let best = Infinity;
  let next = goal;
  for (const point of streetCorners) {
    const d = dist(p, point);
    if (d < 0.41) continue;
    const across = Math.abs(goal.x - point.x);
    // To reach the noodles from the opposite arcade, cross in front of
    // or behind the poster. Its middle is not a third crossing.
    const detour = supper && point.x < 0 && point.z === 37 ? 11.16 : 0;
    const length = d + across + Math.abs(goal.z - point.z) + detour;
    if (length >= best || !visible(p, point, 0.249, 0.01)) continue;
    next = point;
    best = length;
  }
  return next;
}
function exposed(a: Point, b: Point, low: boolean) {
  if (!visible(a, b, 0, low ? 0.9 : 1.43)) return false;
  if (a.z > 22) return true;
  return !sheets.some((s) => {
    const u = (s.x - a.x) / (b.x - a.x || 1e-8);
    return u > 0 && u < 1 && Math.abs(a.z + u * (b.z - a.z) - s.z) < s.width / 2;
  });
}
type Picture = "" | "group" | "ours" | "caught";
export class WalkHome {
  tea = new Tea();
  private steps = new StationSteps();
  lockers = new AtTheLockers();
  glance = 0;
  shy = 0;
  story: WalkSave = { seen: false, photo: false, supper: false, misses: 0 };
  lin = new Walker({ x: -5.31, z: -1.36, yaw: -2.31 });
  cameras = cameraSpots.map((v) => ({
    ...v,
    pace: 0,
    stride: 0,
    yaw: v.x > 0 ? -1.57 : 1.57,
    raise: 0,
    pan: 0,
    baitYaw: 0,
    watching: false,
    light: 0,
    bait: 0,
  }));
  /** The shutters synchronise. One well-timed duck covers both people
   * even if several phones have a line of sight. */
  focus = 0;
  lead = -1;
  cooldown = 0;
  shield = 0;
  flash = 0;
  sheltered = 0;
  alarm = 0;
  savedByLin = false;
  opening = 0;
  grip = 0;
  finale = false;
  crossing: "player" | "lin" | "" = "";
  press = 0;
  pad = -1;
  goodbye = 0;
  private waitingToWave = 0;
  get waveTime() { return this.goodbye - this.waitingToWave; }
  get leavingPlatform() { return this.waveTime >= 3.57 && !this.farewell; }
  responded = false;
  farewell = 0;
  departed = false;
  private photoReply = false;
  // A real, just-taken shot. Reopening the album, loading a save or
  // looking back down later must never call Lin back from her train.
  private printPose?: Point & { yaw: number; until: number };
  get sharingPrint() { return !!this.printPose; }
  private boarded = false;
  holdCalled = false;
  // Hold the failed print across the reset, so it conceals the change of place.
  get rewind() {
    return this.photo === "caught" && !this.alarm;
  }
  framing = false;
  shutterMiss = 0;
  closeup = 0;
  seated = 0;
  sitDown = false;
  mealStart = { x: 0, z: 0 };
  seatSide = 1;
  get chair() {
    return { x: supperPoint.x + this.seatSide * 0.944, z: supperPoint.z };
  }
  get opposite() {
    return { x: supperPoint.x - this.seatSide * 0.944, z: supperPoint.z };
  }
  get placeAtTable() {
    return { x: this.opposite.x, z: supperPoint.z - 1.06 };
  }
  get tint() {
    return this.seated > 0 || (this.dinner > 0 && this.dinner < 12);
  }
  get seatedGirl() {
    return this.seated * ramp((1.5 - dist(this.lin, this.placeAtTable)) / 1.19);
  }
  pose(g: Play) {
    const x = g.x - 0.462 * Math.cos(g.yaw) + 0.07 * Math.sin(g.yaw);
    const z = g.z + 0.462 * Math.sin(g.yaw) + 0.07 * Math.cos(g.yaw);
    return { x, z };
  }
  roomForTwo(g: Play) {
    // Leave space for her feet, the umbrella and the outstretched phone.
    // Eye-height line of sight alone misses the turnstiles.
    return clear(g.x, g.z, 0.89);
  }
  shootingHint(g: Play) {
    if (!this.roomForTwo(g)) return "离闸机远一点，往空处挪一步";
    if (g.pitch > -1.23) return "再低一点，让两双鞋都入镜";
    if (this.closeup < 0.96 || dist(this.pose(g), this.lin) > 0.098 ||
      Math.cos(this.lin.yaw - g.yaw) < 0.97 || this.lin.walk > 0.22) return "等林雨站好";
    return "";
  }
  ready(g: Play) {
    return this.framing && !this.shootingHint(g);
  }
  // The phone keeps group and private photos separate from replayable voice notes.
  album = 0;
  get pictures() {
    return this.story.photo ? 2 : this.story.seen ? 1 : 0;
  }
  // The checkpoint is just past the turnstiles. Let a runner turn back
  // there without rolling the chapter back or recalling Lin from her train.
  atTurnstiles(g: Play, margin = 0) {
    return !this.story.photo && this.inPhotoArea(g, margin);
  }
  waitForAnswer(g: Play) {
    return this.photoReply && g.story.awaitingGateAnswer && this.inPhotoArea(g, 0);
  }
  private inPhotoArea(g: Play, margin: number) {
    if ((g.stage !== 2 && g.stage !== 3) || !gates[2].open ||
        this.departed || this.responded || this.goodbye > 0) return false;
    const past = g.z - gates[2].z;
    return g.z > plates[0].z - 1.3 - margin && past < 2.6 + margin &&
      Math.abs(g.x) < (past > 0 ? 3.3 : 6.3) + margin;
  }
  snapshot(g: Play): WalkSave {
    const data = { ...this.story };
    if (g.stage === 3 && this.atTurnstiles(g)) {
      data.atGate = true;
      data.invited = g.story.eventFlags.has("invite");
    }
    if (g.stage !== 1 && g.stage !== 2 && !data.atGate) delete data.reply;
    if (g.stage !== 1 || !gates[1].open) delete data.heldForLin;
    return data;
  }
  photo: Picture = "";
  photoTime = 0;
  intro = -1;
  dinner = 0;
  deflected = 0;
  constructor(saved?: WalkSave) {
    if (!saved) return;
    this.story = { ...saved };
    if (!stationPhoto(saved)) delete this.story.print;
  }
  reset(p: Play) {
    const prior = this.story;
    Object.assign(this, new WalkHome(prior));
    // Only a fresh checkpoint taken with Lin still by the gate can bring
    // her back. The old train checkpoint and chapter shortcuts stay solo.
    delete this.story.atGate;
    delete this.story.invited;
    if (p.stage !== 1 || !gates[1].open || prior.heldForLin !== true) delete this.story.heldForLin;
    const { reply, signal, looked } = this.story;
    const teaReply = signal && reply === "signalTwo";
    const lockerReply = looked && (reply === "passSorry" || reply === "passBack");
    const atGate = p.stage === 3 && p.pair && prior.atGate === true && this.atTurnstiles(p);
    if ((p.stage !== 1 && p.stage !== 2 && !atGate) || !(teaReply || lockerReply)) delete this.story.reply;
    if (p.stage > 0 && p.pair) this.story.seen = true;
    if (p.stage === 1) this.lin.place({ x: 0.86, z: 24.92, yaw: -2.86 });
    if (p.stage === 2) this.lin.place({ x: 0.91, z: 53.72, yaw: -2.61 });
    if (atGate) {
      this.lin.place({ ...pastGate, yaw: facing(pastGate, p) });
      // Old saves only marked the location, even if Lin was still
      // waiting for an answer and had never proposed taking the photo.
      if (prior.invited ?? (!this.story.reply && !p.story.awaitingWalkLine)) p.story.once("invite");
    } else if (p.stage >= 3) {
      this.departed = true;
      p.story.finishWalkIntro();
    }
    if (this.story.seen) this.sheltered = 2.1;
  }
  get raised() {
    return ramp(this.shield / 0.34) * ramp((1.54 - this.shield) / 0.21);
  }
  get filming() {
    return this.focus > 0;
  }
  get group() {
    return this.photo === "group";
  }
  private picture(g: Play, kind: Picture, time: number) {
    this.photo = kind;
    if (g.story.phone && kind === "group") this.album = 1;
    this.photoTime = time;
    this.flash = kind === "ours" ? 0.26 : 0.66;
    g.sound(kind === "ours" ? "kept" : "shutter", this.lead >= 0 ? this.cameras[this.lead] : undefined);
  }
  private line(g: Play, id: Phrase) {
    g.story.say(
      g,
      id,
      id === "closer" ? this.cameras[0] : id === "twoShoes" || id === "duckIn" ? undefined : this.lin,
    );
  }
  private facingLin(g: Play) {
    return Math.abs(g.pitch) < 0.73 && dist(g, this.lin) < 16 &&
      Math.cos(facing(g, this.lin) - g.yaw) > 0.88 && visible(g, this.lin);
  }
  // Keep the direction of the voice out of the controls. If the player
  // has already turned, or moved on to the train, there is nothing to show.
  goodbyeSide(g: Play) {
    if (g.stage !== 3 || this.boarded || this.departed || this.responded || this.goodbye <= 0.34 ||
        this.waveTime > 7 || g.story.phone || g.z >= 72.9 || Math.abs(g.pitch) > 0.87 ||
        dist(g, this.lin) >= 13) return 0;
    return this.voiceSide(g, 0.88);
  }
  latchSide(g: Play) {
    if (!this.finale || this.duckNow || g.stage !== 1 || g.story.phone || Math.abs(g.pitch) > 0.95) return 0;
    return this.voiceSide(g, 0.73);
  }
  private voiceSide(g: Play, aligned: number) {
    const angle = facing(g, this.lin) - g.yaw;
    if (Math.cos(angle) > aligned) return 0;
    return Math.sin(angle) > 0 ? -1 : 1;
  }
  // The PA can wait for the reply to a real shutter. Her first wave is
  // short; after that only answer someone who turned back and waved too.
  stationReply(g: Play) {
    if (this.departed || this.boarded || g.z >= 72.9) return false;
    if (this.photoReply || this.story.reply) return true;
    if (!this.goodbye || g.story.eventFlags.has("otherWay")) return false;
    const waving = this.waveTime < 3.7;
    return (waving && dist(g, this.lin) < 5.6) || ((waving || this.responded) && this.facingLin(g));
  }
  near(g: Play) {
    if (g.stage === 1 && this.lockers.canAnswer(g)) {
      return { kind: "apologize", index: 0, label: "道歉，接上刚才的话" } as const;
    }
    if (
      !g.story.umbrella &&
      g.stage < 2 &&
      dist(g, this.lin) < 2.48 &&
      Math.cos(facing(g, this.lin) - g.yaw) > 0.6 &&
      visible(g, this.lin)
    ) return { kind: "borrow", index: 0, label: "接过红伞" } as const;
    if (
      g.stage === 3 && this.goodbye > 0.34 && !this.responded && !g.story.phone &&
      g.z < 72.9 && this.facingLin(g)
    ) return { kind: "wave", index: 0, label: "挥挥手" } as const;
    if (this.sitDown) return { kind: "noodles", index: 0, label: "起身" } as const;
    if (this.framing) return { kind: "keep", index: 0, label: "收起手机" } as const;
    if (
      g.stage === 1 &&
      !this.story.signal &&
      dist(g, supperPoint) < supperReach &&
      Math.cos(facing(g, supperPoint) - g.yaw) > 0.65 &&
      g.pitch < 0.4 &&
      seesTable(g)
    ) return { kind: "noodles", index: 0, label: this.story.supper || this.story.tea ? "坐回窗边" : "坐一会儿，点两碗云吞面" } as const;
    if (this.atTurnstiles(g)) return { kind: "keep", index: 0, label: "一起拍张照" } as const;
    return null;
  }
  use(g: Play, action: "noodles" | "keep" | "borrow" | "wave" | "apologize") {
    if (action === "apologize") {
      this.lockers.answer(g);
      return;
    }
    if (action === "wave") {
      this.responded = true;
      this.farewell = replyDuration;
      g.sound("fabric");
      return;
    }
    if (action === "borrow") {
      g.story.umbrella = true;
      g.story.exchange = 0;
      g.sound("fabric");
      g.save();
      return;
    }
    if (action === "noodles") {
      if (this.sitDown) {
        this.stand(g);
        return;
      }
      this.sitDown = true;
      this.tea = new Tea(this.story.tea);
      this.mealStart = g.pos();
      this.seatSide = g.x > supperPoint.x ? 1 : -1;
      this.story.supper = true;
      g.sound("chair", supperPoint);
      this.dinner = 0.01;
      if (!this.story.tea) {
        if (!g.story.line && g.story.once("order")) this.line(g, "duckIn");
        g.sound("glass", supperPoint);
      }
    } else {
      this.framing = !this.framing;
      this.shutterMiss = 0;
      g.story.phone = false;
      g.sound("phoneTap");
      this.lin.decision = 0;
      if (this.framing && !g.story.line && g.story.once("invite")) this.line(g, "ourPicture");
    }
    g.save();
  }
  private stand(g: Play) {
    this.sitDown = false;
    // A second tap paced like Lin's (310 ms) can arrive just after the
    // normal 290 ms throw cooldown if the player stands on the first.
    g.last = g.clock + (this.tea.touch > 0 && this.tea.touch < 0.1 ? 0.1 : 0);
    g.sound("chair", supperPoint);
    this.lin.decision = 0;
  }
  shoot(g: Play) {
    if (!this.ready(g)) return;
    const print = g.capture();
    if (!print) {
      this.shutterMiss = g.clock + 3;
      return;
    }
    // A second tap on the shutter shouldn't throw a coin at our feet.
    // Failed captures stay immediately retryable.
    g.last = g.clock + 0.1;
    this.story.print = print;
    this.framing = false;
    this.story.photo = true;
    this.photoReply = true;
    this.printPose = { x: g.x, z: g.z, yaw: g.yaw, until: g.clock + 14.5 };
    this.picture(g, "ours", 5.85);
    g.save();
  }
  distract(g: Play, at: Point, radius = 8.4) {
    for (const c of this.cameras) {
      if (stageOf(c) !== g.stage || dist(c, at) > radius || dist(at, g) < 2.6 || !visible(c, at, 0, 1.5)) continue;
      c.baitYaw = facing(c, at);
      c.bait = 2.95;
    }
  }
  get canLower() { return this.cooldown <= 0; }
  get covered() { return this.shield > 0.09; }
  hide(g: Play, lin = false) {
    if (!lin && !this.canLower) return;
    if (!g.story.umbrella) {
      g.story.umbrella = true;
      g.story.exchange = 0;
      g.flash("林雨把伞塞进了你手里。", 2);
      g.save();
    }
    this.shield = 1.54;
    this.cooldown = 2.97;
    g.sound("canopy");
    if (lin) {
      this.savedByLin = true;
      g.flash("林雨拉低了伞沿。", 2.15);
    }
  }
  private focusTime(stage: number) {
    return (stage ? 1.91 : 2.31) + Math.min(this.story.misses, 3) * 0.22;
  }
  // The last flash and the earlier shutters share this threshold. Never
  // promise a press while the canopy is still on its way back up.
  get duckNow() { return this.focus >= 0.49 && this.canLower && !this.covered; }
  private shutter(g: Play) {
    // One introduction to the timing. A quiet meal earns a second assist
    // outdoors. Neither distraction nor taking the side path is obligatory.
    // The meal may have earned her help or she may already have used it
    // outside. Only credit the umbrella that actually stopped this shot.
    const byPlayer = this.covered;
    if (!byPlayer && !this.savedByLin && (g.stage === 0 || this.story.supper)) this.hide(g, true);
    for (const c of this.cameras) if (c.watching) c.light = 0.67;
    if (this.covered) {
      this.sheltered = g.stage ? 2.79 : 3.42;
      this.flash = 0.31;
      this.deflected++;
      g.sound("deflect");
      if (this.finale) {
        this.crossing = byPlayer ? "player" : "lin";
        if (byPlayer) this.story.heldForLin = true;
      }
    } else {
      this.picture(g, "caught", 2.07);
      this.story.misses++;
      g.lost++;
      this.alarm = 2.07;
      g.story.interruptWalk();
      g.story.phone = false;
      g.save();
    }
    this.focus = 0;
    this.lead = -1;
  }
  // Once the audience has found the couple they edge closer. The phone
  // users have to go round walls too. They never block the player, crowd
  // each other into doorways or walk into the two dry shops.
  private advance(g: Play, c: WalkHome["cameras"][number], dt: number) {
    const distance = dist(g, c);
    const advancing = c.watching && c.z > 29 && distance > (this.finale ? 2.85 : 3.45);
    const distanceThisTick = dt * (this.finale ? 1.76 : 0.78);
    const x = c.x + Math.sin(c.yaw) * distanceThisTick;
    const z = c.z + Math.cos(c.yaw) * distanceThisTick;
    const blocked =
      z < 29.42 ||
      z > 44.4 ||
      (Math.abs(x) > 3.85 && Math.abs(x) < 12.15 && z > 33.05 && z < 40.95) ||
      !clear(x, z, 0.31) ||
      this.cameras.some((other) => other !== c && dist(other, { x, z }) < 0.96);
    const walking = advancing && !blocked;
    c.pace += (Number(walking) - c.pace) * clamp(dt * 10);
    if (!walking) return;
    const before = c.stride;
    c.stride += distanceThisTick;
    if (Math.floor(c.stride / 0.91) !== Math.floor(before / 0.91) && distance < 9) g.sound("softStep", c);
    c.x = x;
    c.z = z;
  }
  private aim(g: Play, dt: number) {
    const { stage } = g;
    const danger =
      stage < 2 &&
      g.region === stage &&
      !gates[stage].open &&
      this.story.seen &&
      this.sheltered <= 0 &&
      this.alarm === 0 &&
      (stage === 0 ? g.z > 4.21 : g.z > 29.26 && !inShop(g));
    let nearest = Infinity;
    let best = -1;
    this.cameras.forEach((c, i) => {
      c.bait = Math.max(0, c.bait - dt);
      c.light = Math.max(0, c.light - dt * 2.3);
      const d = dist(g, c);
      const aligned = stageOf(c) === stage;
      const finale = this.finale && cameraSpots[i].z > 42 && visible(c, this.lin, 0, 1.37);
      c.watching = danger && aligned && !c.bait && (finale || (d < c.range && exposed(c, g, g.low)));
      if (c.watching && d < nearest) {
        best = i;
        nearest = d;
      }
      const taking = i === 0 && this.intro >= 0 && !this.story.seen;
      // Bait breaks focus immediately. Let the shoulders follow the
      // clang even on a second throw in the middle of the first turn.
      if (c.bait) c.yaw += clamp(angleDelta(c.baitYaw - c.yaw), -dt * 6.2, dt * 6.2);
      else if (aligned && d < c.range + 4) c.yaw = turn(c.yaw, facing(c, g), dt, 5.5);
      // At the latch the nearest left phone stays on the player. Ease
      // the other three back even if we step out of range mid-focus.
      const spot = cameraSpots[i];
      if (spot.z > 42 || (spot.z > 38 && spot.x > 0)) {
        const framing = this.finale && c.watching && this.focus >= 0.048 * (i % 3);
        c.pan = clamp(c.pan + (framing ? dt / (0.33 * this.focusTime(1)) : -dt / 0.32));
      }
      const height = c.watching || taking ? 1 : c.bait ? 0 : 0.12;
      c.raise += (height - c.raise) * clamp(dt * 6);
      if (aligned && (c.watching || c.pace > 0.01)) this.advance(g, c, dt);
    });
    const before = this.focus;
    if (best < 0) {
      this.focus = Math.max(0, this.focus - dt * 2.25);
      if (!this.focus) this.lead = -1;
    } else {
      if (!before) g.sound("meter", this.cameras[best]);
      this.lead = best;
      const seconds = this.focusTime(stage);
      this.focus += dt / seconds;
      if (before < 0.53 && this.focus >= 0.53) g.sound("focus", this.cameras[best]);
      if (this.focus >= 1) this.shutter(g);
    }
  }
  private open(g: Play, index: number) {
    const gate = gates[index];
    gate.open = true;
    this.finale = false;
    this.opening = 0;
    this.focus = 0;
    this.lead = -1;
    g.sound("gate", gate);
    g.save();
  }
  private byGate(g: Play) {
    // One step back to face the cameras should not pull Lin off the
    // latch. Break off only when actually retreating down the street.
    const i = g.stage;
    const reach = i === 1 && this.finale ? 4.85 : 3.6;
    return i < 2 && !gates[i].open && g.z < gates[i].z && dist(g, gates[i]) < reach &&
      !inShop(g) && visible(g, shutter(i), 0, 1.28);
  }
  private together(g: Play, dt: number) {
    const i = g.stage;
    if (!this.byGate(g)) {
      this.opening = 0;
      this.finale = false;
      return;
    }
    if (dist(this.lin, shutter(i)) > 0.49) return;
    if (i === 0) {
      if (this.focus === 0 && this.story.seen && (this.deflected > 0 || (!this.group && this.sheltered <= 0))) {
        this.open(g, i);
      }
      return;
    }
    if (!this.finale) {
      this.finale = true;
      this.opening = 0;
      this.crossing = "";
      delete this.story.heldForLin;
      // A timely duck at the last shop can overlap Lin reaching the latch.
      // Let those phones pan to her during recovery. Leave the full red
      // reaction window intact, without forgiving a mistimed second press.
      const approach = 0.43 * this.focusTime(i);
      this.sheltered = Math.max(this.sheltered, 1.17, this.cooldown - approach);
      this.press = 1;
      g.sound("crowd");
      this.focus = 0;
      this.lead = -1;
      this.holdCalled = false;
      g.sound("latch", this.lin);
    }
    if (!this.holdCalled && !g.story.line && this.opening < 1.68) {
      this.line(g, "holdDoor");
      this.holdCalled = true;
    }
    this.opening += dt;
    if (this.crossing || (this.opening > 3.42 && this.focus === 0)) this.open(g, i);
  }
  private destination(g: Play): Point | undefined {
    if (this.byGate(g)) return shutter(g.stage);
    if (
      g.stage === 0 &&
      g.z < 4.14 &&
      g.x < -3 &&
      g.story.landing.open > 0.72 &&
      dist(g, { x: -5.43, z: 3.04 }) > 0.72
    ) return { x: -5.43, z: 3.04 };
    if (g.stage === 0 && g.z > 4 && g.z < 6.96 && g.x > -7 && g.x < 1 && !this.story.seen) return { x: -1.43, z: 5.47 };
    if (g.stage === 1 && this.lockers.pause(g)) {
      if (dist(g, this.lin) > 2.12) {
        const beside = { x: g.x + 0.91, z: Math.min(g.z + 1.14, 28.14) };
        if (clear(beside.x, beside.z, 0.38) && visible(g, beside, 0.21)) return beside;
      }
      return undefined;
    }
    if (g.stage === 1 && g.z > 23 && g.z < 28.94 && dist(g, { x: 0.96, z: 28.1 }) > 0.65) return { x: 0.96, z: 28.1 };
    if (g.stage === 1 && this.sitDown) return this.placeAtTable;
    if (this.framing && this.roomForTwo(g)) return this.pose(g);
    if (g.stage === 3 && !this.goodbye) return g.z < gates[2].z ? snapPoint : pastGate;
    if (g.stage === 2 && g.z > 54) {
      if (gates[2].open) return snapPoint;
      if (this.pad >= 0) return plates[this.pad];
      return { x: 0.4, z: 59.91 };
    }
    if (g.stage >= 3) return this.leavingPlatform ? herTrain : { x: -1.72, z: 69.86 };
    return undefined;
  }
  private follow(g: Play, dt: number) {
    const w = this.lin;
    const d = dist(g, w);
    if (this.sharingPrint) {
      w.idle(dt);
      w.decision = 0;
      return;
    }
    // She notices you watching at the lift and pauses. Either of you
    // moving away, or the end of her short joke, releases her immediately.
    const pauseForYou = g.stage === 0 && this.glance > 0.052 && this.glance < 5.31 && d < 2.8;
    // A quick wave can overlap both the invitation and Zhou's answer.
    // Wait for the last word only while he's still looking back.
    const listening = this.responded && !this.boarded && !g.story.phone &&
      (this.photoReply || g.story.line?.id === "twoShoes") && this.facingLin(g);
    if (this.farewell > 0 || pauseForYou || listening) {
      const { yaw } = w;
      w.idle(dt, g);
      // If they wave late she may already have her back to them.
      if (this.farewell > 0) w.yaw = yaw + clamp(angleDelta(w.yaw - yaw), -5 * dt, 5 * dt);
      w.decision = 0;
      return;
    }
    // Release the handle before sidestepping. The bars are still low for
    // a moment longer, so this never holds the player up.
    if (gates[1].open && this.grip > 0) {
      w.idle(dt);
      w.decision = 0;
      return;
    }
    if (this.steps.follow(g, w, dt)) return;
    const point = this.destination(g);
    if (point === herTrain) {
      if (walkToTrain(w, dt)) g.sound("softStep", w);
      return;
    }
    if (point) {
      const precise = this.framing || this.finale;
      if (dist(w, point) < (precise ? 0.067 : 0.22)) {
        if (this.framing) {
          w.idle(dt);
          w.yaw = turn(w.yaw, g.yaw, dt);
          w.decision = 0;
          return;
        }
        if (this.finale) {
          w.idle(dt);
          w.yaw = turn(w.yaw, -0.21, dt, 6.2);
        } else w.idle(dt, g);
        w.decision = 0;
      } else if (
        w.approach(
          point,
          dt,
          g.stage === 2 ? 3.68 : Math.min(5.15, 2.42 + d * 0.54),
          precise ? 0.045 : 0.16,
          precise ? 0.062 : 0.25,
        )
      ) g.sound("softStep", w);
    } else if (d > 1.42 || !visible(g, w, 0.04, 1.12)) {
      if (w.approach(g, dt, Math.min(5.72, Math.max(g.sprint ? 4.8 : 2.37, 1.53 + d * 0.83)), 1.29, 0.19)) g.sound("softStep", w);
    } else {
      w.idle(dt, g);
      w.decision = 0;
      if (d < 1.05) {
        for (const offset of [0, 0.85, -0.85, 1.57, -1.57]) {
          const a = facing(g, w) + offset;
          const x = w.x + dt * 2.45 * Math.sin(a);
          const z = w.z + dt * 2.45 * Math.cos(a);
          if (clear(x, z, 0.22)) {
            w.x = x;
            w.z = z;
            break;
          }
        }
      }
    }
  }
  private events(g: Play, dt: number) {
    const s = g.story;
    if (g.stage === 0) {
      const noticed = !this.story.seen && !s.phone && g.z < 2.5 && g.walking < 0.15 &&
        dist(g, this.lin) < 2.74 && Math.abs(g.pitch) < 0.36 &&
        Math.cos(facing(g, this.lin) - g.yaw) > 0.963 && visible(g, this.lin);
      this.glance = noticed ? this.glance + dt : 0;
      this.shy = Math.max(0, this.shy - dt);
      if (this.glance > 2.17 && !s.line && s.once("liftGlance")) {
        this.shy = 4.14;
        this.line(g, "signalLift");
      }
      if (g.z > 3.91 && this.intro < 0 && !this.story.seen && (!s.line || g.z > 6.65)) {
        this.intro = 0;
        if (!s.line) this.line(g, "closer");
      }
      if (this.intro >= 0) this.intro += dt;
      if (this.intro > 2.47 && !this.story.seen) {
        this.story.seen = true;
        this.picture(g, "group", 6.25);
        this.cameras[0].light = 1;
        this.sheltered = 6.41;
        g.sound("ping");
        g.save();
      }
      if (this.group && !s.line && s.once("already")) this.line(g, "already");
      if (g.z > 4.2 && this.story.seen && this.sheltered < 1 && !s.line && !gates[0].open && s.once("tilt")) this.line(g, "tilt");
      if (
        g.z < 3.25 &&
        s.time > 5.5 &&
        g.walking < 0.05 &&
        !this.story.seen &&
        !s.line &&
        !s.landing.hold &&
        !s.phone &&
        !s.eventFlags.has("liftGlance") &&
        s.once("lead")
      ) this.line(g, "waitLift");
      // A quick walk can bring both of them to the laundry while the
      // group photo is still on the phone. Give it a beat to register,
      // then let the next camera focus without waiting for it to fade.
      if (this.group && this.photoTime <= 3.85 && !this.deflected && dist(g, gates[0]) < 3.6) {
        this.sheltered = 0;
      }
      this.together(g, dt);
    } else if (g.stage === 1) {
      this.lockers.tick(g, dt);
      // The answer to the two taps can outlast the meal. Leave the cups
      // behind and pick up only the promise, away from the cameras.
      if (this.story.reply === "signalTwo" && !this.sitDown && !this.seated && !s.line && !s.phone &&
        !this.filming && !this.finale && !this.photo && s.time > 0.6 && (inShop(g) || g.z < 29.22 || gates[1].open)) {
        this.line(g, "signalTwo");
      }
      if (!s.umbrella && g.z > 28.12) {
        this.use(g, "borrow");
        g.flash("林雨把伞递了过来。", 1.72);
      }
      if (
        !this.finale &&
        g.z > 34.45 &&
        g.z < 40.2 &&
        !this.story.reply &&
        !s.line &&
        visible(g, { x: 0, z: 44.8 }, 0, 1.5) &&
        s.once("street")
      ) this.line(g, "lanterns");
      if (!this.story.supper && !s.line && !s.phone && !this.story.reply && !this.lockers.engaged && !this.filming && !inShop(g) &&
        g.z > 26.44 && g.z < 32.24 && g.x > -1.72 && g.x < 4.2 && Math.cos(g.yaw) > 0.59 && s.once("teaAway")) this.line(g, "teaAway");
      if (this.sitDown && dist(g, this.mealStart) > 0.085) this.stand(g);
      this.seated = clamp(this.seated + dt * (this.sitDown ? 1.28 : -2.91));
      if (this.dinner) {
        this.dinner += dt;
        this.tea.tick(g, dt);
        if (!this.story.tea && !s.line && inShop(g) && this.sitDown) {
          if (s.once("order")) this.line(g, "duckIn");
          else if (s.once("onion")) this.line(g, "noOnion");
        }
      }
      this.together(g, dt);
    } else if (g.stage === 2 || g.stage === 3) {
      // A sprint through the awning can beat Lin's answer. Carry only the
      // exchange the player started, never the street encounter itself.
      if (g.stage === 3 && (this.boarded || g.z >= 72.9)) delete this.story.reply;
      const { reply } = this.story;
      if (reply && !s.line && !s.phone && s.time > 0.36) {
        if (reply === "passSorry") s.say(g, reply);
        else this.line(g, reply);
      }
    }
    if (g.stage === 2) {
      if (!this.story.reply && !gates[2].open && g.z >= 55 && !s.line && s.once("other")) this.line(g, "yourSide");
      if (this.pad < 0 && Math.abs(g.x) > 1.64 && g.z >= 55) this.pad = g.x > 0 ? 0 : 1;
      // If the player changes their mind, Lin takes the remaining pad.
      if (this.pad >= 0 && dist(plates[this.pad], g) < 1.6) this.pad = 1 - this.pad;
    }
    // Ask when both plates light. She can walk over while the phone comes
    // up. Leave an extra stride before putting it away if W is still down.
    if (this.framing && (s.phone || !this.atTurnstiles(g, 1.8))) this.framing = false;
    if (!this.story.reply && !s.line && !s.phone && this.atTurnstiles(g) && s.once("invite")) {
      this.line(g, "ourPicture");
      if (g.stage === 3) g.save();
    }
    // The picture can fade while Lin is speaking. Neither loading a print
    // from an album nor crossing into the carriage starts a new exchange.
    if (g.stage === 3 && g.z >= 72.9) {
      this.boarded = true;
      this.photoReply = false;
    }
    if (this.waitForAnswer(g)) return;
    if (this.photoReply && this.photoTime < 5.2 && !s.line && !s.phone) {
      this.photoReply = false;
      this.line(g, "twoShoes");
    }
    if (g.stage === 3) {
      // If they stepped back for the picture, let them cross again before
      // waving goodbye. The checkpoint stays on the far side throughout.
      if (this.framing || this.sharingPrint || this.atTurnstiles(g) || (!this.goodbye && g.z < gates[2].z)) return;
      if (!this.goodbye) s.finishWalkIntro();
      const leaving = !this.goodbye && !this.story.photo;
      // If he looks up before his answer is out, she waits by the
      // turnstile and waves on her own line. He can wave first or walk
      // away at any point. Never bring her back from the platform.
      if (this.waveTime < 0.24 && !this.responded && !s.phone && !this.boarded &&
          (this.photoReply || s.line?.id === "twoShoes") && g.z < 71.5 && dist(g, this.lin) < 4.2) {
        this.waitingToWave += dt;
      }
      this.goodbye += dt;
      if (leaving) g.save();
      this.farewell = Math.max(0, this.farewell - dt);
      if (!s.line && !s.phone && !this.story.reply && !this.photoReply && this.stationReply(g) && s.once("otherWay")) {
        this.line(g, s.before.played ? "platformGoodbye" : "otherWay");
      }
      // Stay on the platform if the player lingers or walks alongside her.
      if (!this.farewell && this.goodbye > 10 && g.z > 73 && Math.cos(facing(g, this.lin) - g.yaw) < 0) this.departed = true;
    }
  }
  tick(g: Play, dt: number) {
    this.press = Math.max(0, this.press - dt * 0.168);
    const here = this.printPose;
    if (here && (
      g.clock >= here.until || this.boarded || this.responded || g.story.phone ||
      (!this.photoReply && g.story.line?.id !== "twoShoes") ||
      g.pitch > -0.98 || dist(here, g) > 0.12 || Math.cos(g.yaw - here.yaw) < 0.98
    )) this.printPose = undefined;
    // Put the phone down after the shutter. Leave the shoes where they
    // were until the player moves, looks up, or finishes the exchange.
    const overhead = this.framing && this.roomForTwo(g) ? ramp((-g.pitch - 0.51) / 0.64) : this.sharingPrint ? 0.955 : 0;
    this.closeup += (overhead - this.closeup) * clamp(dt * 12);
    this.sheltered = Math.max(0, this.sheltered - dt);
    this.flash = Math.max(0, this.flash - dt * 1.7);
    this.shield = Math.max(0, this.shield - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.photoTime = Math.max(0, this.photoTime - dt);
    if (!this.photoTime) this.photo = "";
    if (this.alarm) {
      this.alarm = Math.max(0, this.alarm - dt);
      if (!this.alarm) {
        g.reset();
        this.photo = "caught";
        this.photoTime = 0.64;
        g.sound("envelope");
        g.flash("等对焦框变红，再按空格压伞。", 3.74);
      }
      return;
    }
    this.aim(g, dt);
    if (this.alarm) return;
    this.events(g, dt);
    this.follow(g, dt);
    // Reach after planting a foot, let go as the crossbar starts to move.
    // Walking back out of range releases the grip just as gently.
    const reaching = this.finale && dist(this.lin, shutter(1)) < 0.11;
    this.grip = clamp(this.grip + dt * (reaching ? 2.38 : -3.7));
  }
}
