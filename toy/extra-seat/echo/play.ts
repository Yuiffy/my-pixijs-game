import { commitSlot, preview, slot } from "./saveSlot";
import { FilmLab, freshRoll, type FilmSave } from "./filmLab";
import { setting } from "./lastMeal";
import { enterYears, type FamilyYears } from "./pressureYears";
import type { Visit, YearSave } from "./pressureBook";
import type { Phrase } from "./lines";
import { atHome, bankDeparture, restoreHomecoming, rewindHome, settled, type Homecoming } from "./homecoming";
import { LastTrain } from "./trainStory";
import { SideRoutes, type SideSave } from "./sideRoutes";
import { WalkHome, type WalkSave } from "./underOneUmbrella";
import { Dream, type DreamSave } from "./dream";
import { hitWindow, type PaneHit } from "./windowReply";
import { reunionSpawn } from "./reunionPlan";
import { Echoes } from "./echoes";
import { Watcher, type Sound } from "./hunt";
import {
  nearBlocks,
  decoys,
  dryer,
  machine,
  bells,
  exits,
  clamp,
  clear,
  dist,
  doors,
  gates,
  ground,
  inside,
  lamps,
  memories,
  movable,
  plates,
  spawn,
  visible,
  zone,
  type Point,
} from "./plan";

type Flight = Point & {
  pane?: PaneHit;
  a: Point;
  y: number;
  end: number;
  t: number;
  duration: number;
  b: Point;
};

const lastBoat = `${slot}.river`;
function boat() {
  try { return localStorage.getItem(lastBoat) === "1"; } catch { return false; }
}
// Undefined means the browser withheld access, null means there is no save.
function stored(key = slot) {
  try { return localStorage.getItem(key); } catch { return undefined; }
}
function read(raw: string | null | undefined) {
  try {
    return JSON.parse(raw || "null") as {
      dream?: DreamSave;
      walk?: WalkSave;
      side?:SideSave;
      years?: YearSave;
      lab?: FilmSave;
      keptPrint?: boolean;
      homecoming?: Homecoming;
      dryer?:boolean;
      mended?:boolean;
      echoGates?: boolean[];
      open?: boolean[];
      stage: number;
      items: number[];
      time: number;
      lost: number;
    } | null;
  } catch {
    return null;
  }
}
export type Checkpoint = NonNullable<ReturnType<typeof read>>;
export class Play {
  years: FamilyYears | null = null;
  lab: FilmLab | null = null;
  keptPrint = false;
  homecoming: Homecoming = { past: [] };
  studio: number | null = null;
  coffee: number | null = null;
  get extra() { return this.coffee !== null || this.studio !== null }
  get inFilm() {
    return !this.extra && (this.story.hours.end ? this.mode === "play" :
      this.mode === "end" && (this.years ? this.years.rolling : this.echoes.meal.rolling));
  }
  story = new Dream();
  walk = new WalkHome();
  get pair() { return this.story.city && this.story.met }
  get goingToLab() { return this.stage === 5 && this.pair; }
  get together() { return this.pair && (this.stage < 3 || (this.stage === 3 && !this.walk.departed)) }
  get canShield() { return !this.walk.sitDown && this.pair && this.stage < 2 && this.z < 45 && !this.walk.alarm }
  side = new SideRoutes();
  dryer = false;
  stitch = 0;
  x = reunionSpawn.x;
  z = reunionSpawn.z;
  yaw = reunionSpawn.yaw;
  pitch = -0.08;
  eye = 1.58;
  viewAspect = 16 / 9;
  mode: "menu" | "play" | "pause" | "fail" | "end" = "menu";
  pressure = [false, false];
  lightsOut = 0;
  exposure = 0;
  lineRide = new LastTrain();
  train = 0;
  gaze = [9, 0, -9].map((x) => ({ x, focus: x, until: 0 }));
  clock = 0;
  enteredStreet = 0;
  elapsed = 0;
  stage = 0;
  lost = 0;
  stride = 0;
  walking = 0;
  focus = 0;
  hurt = 0;
  sprint = false;
  rush = 0;
  low = false;
  private listenSince = -1;
  private glintAt = -1;
  get listening() { return this.listenSince >= 0 }
  set listening(value: boolean) {
    if (value) {
      if (!this.listening) this.listenSince = this.clock;
      this.glintAt = -1;
    } else if (this.listening) {
      this.glintAt = this.clock - this.listenSince < 0.18 ? this.clock : -1;
      this.listenSince = -1;
    }
  }
  // A very short tap can start and finish between two rendered frames.
  // Hold the reflection briefly without slowing movement or showing pins.
  get glint() {
    if (this.listening) return 1;
    const since = this.clock - this.glintAt;
    return this.glintAt >= 0 && since >= 0 ? clamp((0.48 - since) / 0.31) : 0;
  }
  // The first instant only catches the edges. Threats stay immediate.
  get guided() {
    return this.listening && !this.story.phone && (this.clock - this.listenSince >= 0.18 || this.story.chase || this.warning > 0.1);
  }
  last = 0;
  laststep = 0;
  warning = 0;
  sound: Sound = () => {};
  items = new Set<number>();
  keys = new Set<string>();
  decoys = decoys.map(() => ({ remaining: 0, beat: 0 }));
  hunter = new Watcher();
  echoes = new Echoes(0);
  shots: Flight[] = [];
  rings: Array<Point & { age: number; size: number; type: string }> = [];
  ammo = [0, 0, 0];
  trace = "";
  traceTime = 0;
  capture: () => string | undefined = () => undefined;
  private disk = stored();
  saved = read(this.disk);
  river = boat();
  legacy = read(stored("chopsticks.echo.full"));
  private replaySave:Checkpoint | null = null;
  replayIndex = -1;
  screeningCut = false;
  visitsOnly = false;
  shortcut: "legacy" | "city" | "walk" | null = null;
  private problem: "" | "moved" | "memory" | "photo" = "";
  get otherSave() { return this.problem === "moved"; }
  get memoryOnly() { return this.otherSave || this.problem === "memory"; }
  get saveNotice() {
    if (this.rehearsing || this.extra) return "";
    if (this.otherSave) return "另一页改过存档。本页进度只保留到回标题。";
    if (this.problem === "memory") return "浏览器没能保存进度。刷新或关闭本页会丢失新进度。";
    if (this.problem === "photo") return "照片只保留到本次退出。Tab 打开相册，按 G 保存。";
    return "";
  }
  // Compare with the last successful write, not the in-memory checkpoint:
  // it may contain a photo for which the browser had no space.
  syncSave() {
    const disk = stored();
    if (disk === undefined) return false;
    if (disk === null && this.disk === undefined) this.disk = null;
    if (disk === this.disk && !(this.otherSave && this.mode === "menu")) return false;
    if (this.mode !== "menu") {
      if (this.rehearsing || this.otherSave) return false;
      this.problem = "moved";
      return true;
    }
    this.disk = disk;
    this.saved = read(disk);
    this.river ||= boat();
    this.problem = "";
    return true;
  }
  private write(data: Checkpoint) {
    try {
      this.disk = commitSlot(data, this.disk);
      return true;
    } catch { return false; }
  }
  get rehearsing() { return this.replayIndex >= 0 || this.shortcut !== null }
  // Being caught isn't a new checkpoint. Keep the last saved time, choices
  // and station photo, even if the in-memory and on-disk copies differ.
  countWake() {
    this.lost++;
    if (this.rehearsing) {
      if (this.replaySave) this.replaySave = { ...this.replaySave, lost: this.lost };
      return;
    }
    if (!this.saved) return;
    this.saved = { ...this.saved, lost: this.lost };
    const disk = stored();
    if (disk === undefined) {
      if (!this.otherSave) this.problem = "memory";
      return;
    }
    if (disk !== this.disk) {
      this.syncSave();
      return;
    }
    if (this.memoryOnly) return;
    const checkpoint = read(disk);
    if (checkpoint && !this.write({ ...checkpoint, lost: this.lost })) this.problem = "memory";
  }
  save(resuming = false) {
    if (!this.visitsOnly && !this.screeningCut && !this.river && this.story.hours.allowed && this.story.kind && this.story.met) {
      this.river = true;
      try { localStorage.setItem(lastBoat, "1"); } catch { /* The current session stays open. */ }
    }
    const checkpoint:Checkpoint = {
      dream: this.story.snapshot(true),
      homecoming: this.homecoming,
      lab: this.lab?.stamp,
      keptPrint: this.keptPrint || undefined,
      years: this.years?.stamp ?? (this.echoes.meal.reconciled && this.echoes.ending < 0
        ? this.echoes.meal.save(this.echoes.arrived) : undefined),
      walk: this.pair ? this.walk.snapshot(this) : undefined,
      side: this.side.save(),
      dryer: this.dryer,
      mended: this.stitch > 0,
      echoGates: [...this.echoes.open],
      open: gates.map((g) => g.open),
      stage: this.stage,
      items: Array.from(this.items),
      time: this.elapsed,
      lost: this.lost,
    };
    if (this.rehearsing) {
      this.replaySave = checkpoint;
      return;
    }
    const previous = this.problem;
    this.syncSave();
    this.saved = checkpoint;
    // Merely reading an older save can add new default fields. Don't
    // drop the player's original JPEG to fit them before anything changes.
    if (resuming && this.disk && !this.problem) return;
    if (!this.otherSave) {
      if (this.write(checkpoint)) this.problem = "";
      else if (checkpoint.walk?.print && this.write({
        ...checkpoint, walk: { ...checkpoint.walk, print: undefined },
      })) this.problem = "photo";
      else this.problem = "memory";
    }
    if (this.problem && previous !== this.problem) this.flash(this.saveNotice, 6);
  }
  begin(load:boolean, city = false, legacy = false, walk = false) {
    // Storage events can arrive after the next click. A new save appearing
    // under an old "入夜" button must be shown before it can be replaced.
    if (this.mode === "menu" && this.syncSave() && !legacy && !city && (!load || !this.saved)) return;
    const data = legacy ? this.legacy : load ? (this.replaySave ?? this.saved) : null;
    if (!load) {
      this.endReplay();
      // Returning through an alternate entrance shouldn't replace a night
      // already in progress (including its personal photo) with a new save.
      if (this.saved) this.shortcut = legacy ? "legacy" : walk ? "walk" : city ? "city" : null;
    }
    this.enter(data, city, walk);
    this.save(load && !!data && !legacy);
  }
  private endReplay() {
    this.replayIndex = -1;
    this.screeningCut = false;
    this.visitsOnly = false;
    this.shortcut = null;
    this.replaySave = null;
  }
  // Replays can cross real checkpoints and be retried normally, but a
  // refresh, quit or completed replay leaves the saved night untouched.
  revisit(index:number, data:Checkpoint) {
    this.endReplay();
    this.replayIndex = index;
    this.visitsOnly = preview && !!data.years;
    this.enter(data, false, false);
    this.save();
  }
  startDates(checkpoint:Checkpoint) {
    this.syncSave();
    if (this.saved) { this.revisit(1, checkpoint); return; }
    this.endReplay();
    this.enter(checkpoint, false, false);
    this.save();
  }
  retryNote(round:number) {
    // The meeting before this desk already happened. Later guests should
    // still introduce themselves, just as their voice messages will.
    const data = this.replaySave ?? this.saved;
    if (!data?.dream?.hours) return;
    const { hours, messages } = data.dream;
    const later = [
      ["deskBoss", "deskPaper", "two", "saleMom", "three", "hallPlea", "forkMom"],
      ["saleMom", "three", "hallPlea", "forkMom"],
      ["hallPlea", "forkMom"],
    ][round];
    const start = messages.findIndex(id => later.includes(id));
    const seed = {
      ...data,
      homecoming: round === 0 ? { past: [] } : data.homecoming,
      dream: {
        ...data.dream,
        round,
        retry: 0,
        messages: start < 0 ? messages : messages.slice(0, start),
        meetings: data.dream.meetings?.slice(0, round + 1),
        hours: { inside: true, kept: hours.kept.map((r, i) => (i < round ? r : null)), reserved: round > 1 ? hours.reserved : undefined },
      },
    };
    this.enter(seed, false, false);
    this.save();
  }
  toTitle() {
    this.endReplay();
    this.enter(null, false, false);
    this.mode = "menu";
    this.syncSave();
  }
  private enter(data:Checkpoint | null, city:boolean, walk:boolean) {
    this.side.restore(data?.side);
    this.story.restore(data?.dream, city || !!(data && !data.dream));
    this.walk = new WalkHome(data?.walk);
    if (walk) {
      this.story.met = true;
      this.story.umbrella = true;
      this.story.homeLife.umbrella = true;
    }
    this.dryer = !!data?.dryer;
    this.stitch = data?.mended ? 1 : 0;
    this.elapsed = data?.time || 0;
    this.lost = data?.lost || 0;
    this.stage = Math.min(data?.stage || 0, spawn.length - 1);
    this.items = new Set(data?.items);
    gates.forEach((g, i) => {
      g.open = i < this.stage || !!data?.open?.[i];
    });
    this.echoes = new Echoes(this.stage, data?.echoGates);
    // A replay at the elevator can keep the real first visit if there was
    // one, never outcomes from further down the line.
    this.homecoming = restoreHomecoming(this, data ?? (city ? this.saved : null));
    this.reset();
    this.keptPrint = !!data?.keptPrint && this.pair && this.stage >= 6;
    if (this.pair && this.stage === 6 && data?.lab) {
      this.keptPrint = false;
      this.lab = new FilmLab(this, data.lab);
    }
    if (!this.keptPrint) this.side.visit.excused = false;
    const visit = data?.years;
    if (visit && atHome(this, visit)) {
      if (this.stage !== 7) bankDeparture(this, visit.past.length === 0 ? 0 : 1);
      enterYears(this, visit);
    }
  }
  homeward(year: 0 | 1, remaining: Phrase[] = []) {
    if (this.homecoming.past.length !== year) return;
    bankDeparture(this, year);
    const tail = this.story.line;
    enterYears(this, { address: 1, past: this.homecoming.past });
    this.years?.board(tail, remaining);
    this.sound("train");
    this.save();
  }
  returnToCity(past: Visit[]) {
    this.homecoming = { ...this.homecoming, past };
    if (this.stage === 7) {
      // Already inside the former epilogue in a pre-interleaving save.
      // Preserve the old house and inventory. Never replay the whole city
      // just because its saved dinner used to appear here.
      if (past.length < 2) this.homecoming.past = [...past, "away"];
    }
    this.reset();
    this.sound("passage");
    this.save();
  }
  retryHoliday(index: number) {
    const a = this.years;
    if (!a || !Number.isInteger(index) || index < 0 || index > a.year) return;
    if (index === a.year) enterYears(this, a.stamp);
    else this.enter(rewindHome(this, index), false, false);
    this.save();
  }
  reset(arriving = false) {
    this.years = null;
    this.lab = null;
    Object.assign(this, spawn[this.stage]);
    this.pitch = this.stage ? 0 : -0.08;
    this.hurt = 0;
    this.mode = "play";
    // Walking onto the terrace or out of the lift keeps the same pose.
    // A wake-up or retry starts with empty hands and a level view.
    if (!arriving || this.story.indoors) {
      this.keys.clear();
      this.eye = 1.58;
      this.walking = 0;
      this.sprint = false;
      this.rush = 0;
      this.low = false;
      this.laststep = 0;
      this.listening = false;
      this.focus = 0;
    }
    this.traceTime = 0;
    this.warning = 0;
    this.shots = [];
    this.decoys = decoys.map(() => ({ remaining: 0, beat: 0 }));
    this.pressure = [false, false];
    this.lightsOut = 0;
    this.train = 0;
    this.lineRide.reset(this);
    this.exposure = 0;
    this.gaze.forEach((g) => {
      g.until = 0;
      g.focus = g.x;
    });
    this.ammo = [0, 0, 0];
    this.last = this.clock - 1;
    this.rings = [];
    this.hunter = new Watcher();
    this.echoes = new Echoes(this.stage, this.echoes.open);
    this.glintAt = -1;
    doors.forEach((d) => {
      d.open = this.stage > (d.z > 80 ? 3 : 0);
    });
    movable.forEach(({ box, door }) => {
      door.progress = Number(door.open);
      box.h = door.open ? 0 : 3;
    });
    lamps.forEach((l) => {
      l.time = 0;
    });
    if (this.stage === 7) this.hunter.wake(7, 2.7);
    if (!this.pair && (this.stage === 1 || this.stage === 2)) this.hunter.wake(this.stage, 2);
    this.side.reset();
    this.story.reset(this, arriving);
    this.enteredStreet = this.clock;
    this.walk.reset(this);
  }
  flash(s: string, t = 2.8) {
    this.trace = s;
    this.traceTime = t;
  }
  get region() {
    if (this.lab || (this.goingToLab && this.z >= 128 && this.z <= 128.5)) return this.stage;
    return this.story.city ? zone(this.z) : -this.story.district;
  }
  get y() {
    if (this.extra) return this.coffee !== null && this.coffee >= 3 ? 1.19 : 1.56;
    if (this.years || this.lab) return this.eye;
    return ground(this.z, this.x) + this.eye;
  }
  get nearby() {
    if (this.years || this.lab || this.story.phone) return null;
    if (!this.story.city) return this.story.near(this);
    if (this.echoes.arrived >= 0) return this.echoes.meal.near(this, this.echoes.arrived);
    const letter = this.story.landing.near(this);
    if (letter) return letter;
    if (this.together) {
      const choice = this.walk.near(this);
      if (choice) return choice;
    }
    if (this.lineRide.near(this)) return { kind: "album", index: 0, label: "合上喜帖样本" } as const;
    const extra = this.side.nearby(this);
    if (extra) return extra;
    const reach = (q: Point, r: number) => dist(this, q) < r &&
      ((q.x - this.x) * Math.sin(this.yaw) +
        (q.z - this.z) * Math.cos(this.yaw) >
        dist(this, q) * 0.35 ||
        dist(this, q) < 0.57);
    if (reach(machine, 1.9) && this.stitch === 0 && visible(this, machine, 0.01, 1.38)) {
      return { kind: "pedal", index: 0, label: "踩下踏板" };
    }
    const memory = memories.findIndex(
      (m, i) => !this.items.has(i) && reach(m, 1.85) && visible(this, m, 0.01, 1.3),
    );
    if (memory >= 0) return { kind: "memory", index: memory, label: memories[memory].name };
    const chime = bells.findIndex((b) => reach(b, 1.91) && visible(this, b));
    if (chime >= 0) return { kind: "bell", index: chime, label: "敲铃" };
    const i = doors.findIndex((d) => reach(d, 1.94));
    if (i >= 0) return { kind: "door", index: i, label: doors[i].open ? "关门" : "开门" };
    return null;
  }
  use() {
    if (this.mode !== "play" || this.walk.alarm || this.story.phone) return;
    if (!this.story.city) {
      const action = this.story.near(this);
      if (action) this.story.use(this, action);
      return;
    }
    const n = this.nearby;
    if (!n) return;
    if (n.kind === "album") { this.lineRide.close(this); return }
    if (n.kind === "apologize" || n.kind === "wave" || n.kind === "keep" || n.kind === "noodles" || n.kind === "borrow") { this.walk.use(this, n.kind); return }
    if (n.kind === "photo") { this.story.landing.use(this); return }
    if (n.kind === "tickets") { this.echoes.meal.saturday.pickUp(this); return }
    if (n.kind === "lay") { this.echoes.meal.set(this, n.index); return }
    if (n.kind === "call") { this.echoes.meal.call(this, n.index); return }
    if (n.kind === "extra") {
      const extra = this.side.nearby(this);
      if (extra) this.side.use(this, extra);
      return;
    }
    if (n.kind === "pedal") {
      this.stitch = 0.001;
      this.sound("sew", machine);
      this.hunter.hear(machine, true, 21);
      this.flash("旧校服的袖口，缝着你的名字。", 3);
      this.save();
      return;
    }
    if (n.kind === "bell") {
      this.noise(bells[n.index], true);
      return;
    }
    if (n.kind === "memory") {
      this.items.add(n.index);
      const kept = n.index === 5 && settled(this.homecoming.past[1]);
      this.flash(kept ? "回单背面订着初四的缴费单。爸写了四个字，「牙不疼了」。" : memories[n.index].clue, 4);
      this.sound("keepsake");
      this.save();
      return;
    }
    const d = doors[n.index];
    const { box } = movable[n.index];
    if (
      d.open &&
      (inside(this.x, this.z, box, 0.29) ||
        (this.together && inside(this.walk.lin.x, this.walk.lin.z, box, 0.29)) ||
        inside(this.hunter.x, this.hunter.z, box, 0.27))
    ) {
      this.flash("门口被挡住了", 1);
      return;
    }
    d.open = !d.open;
    this.sound("latch", d);
    if (!d.open) {
      box.h = 3;
      this.hunter.hear(d, false, 10);
    }
  }
  // Hide only the throw preview over the pane we're watching. A turn
  // towards a new distraction restores it, without changing the throw.
  get watchingPane() {
    const s = this.story;
    if (!this.listening || !s.chase || s.last || s.phone) return false;
    const target = s.pane?.hit ?? this.shots.find(coin => coin.pane)?.pane;
    if (!target) return false;
    const d = dist(this, target);
    if (d > 6.4) return false;
    const along = (target.x - this.x) * Math.sin(this.yaw) + (target.z - this.z) * Math.cos(this.yaw);
    return along > d * 0.79 && Math.abs(this.pitch - Math.atan2(target.y - this.y, d)) < 0.61;
  }
  get showCoinArc() {
    if (!this.listening || this.mode !== "play" || this.echoes.arrived >= 0 || this.story.phone || this.story.frozen) return false;
    if (this.years || this.lab || this.extra || this.walk.framing || this.walk.alarm || this.walk.sitDown) return false;
    if (this.story.city) {
      // Listening to a door should leave the brass pulls and the lift
      // opening visible. This affects the preview only, never the throw.
      if (this.region === 0 && this.story.landing.open <= 0.74) return false;
      if (this.region === 7 && this.echoes.meal.looking >= 0) return false;
      // Keep her hand and the rising shutter clear. The side street's
      // named decoys still have their full throwing cue.
      if (this.pair && this.region === 1 && (this.walk.finale || (gates[1].open && this.z > 40.1)) &&
          !this.coinTarget()) return false;
      if ((this.region === 5 || this.region === 6) && this.echoes.tracks.watching(this)) return false;
      // The card has two readable sides, even after turning it. Allow the
      // player to inspect both without drawing a throw line down the middle.
      return this.region !== 6 || !this.side.visit.lookingAtEasel(this, 4.6);
    }
    return this.story.carrying && !this.watchingPane && !(this.story.chapter === "date" && this.story.before.active && !this.story.chase);
  }
  // The reticle needs only a named target. Trace the full path through the
  // room only when displaying an arc or actually throwing a coin.
  coinTarget() {
    const x = Math.sin(this.yaw);
    const z = Math.cos(this.yaw);
    const a = { x: this.x, z: this.z };
    const far = 13.5;
    let best = 0.937;
    let index = -1;
    if (this.region === 4 || this.region === 7) {
      const options = this.region === 4 ? bells : exits;
      let selected = this.region === 7 ? this.echoes.meal.panelAt(this) : -1;
      if (selected < 0) options.forEach((q, j) => {
        if (this.region === 7 && !this.echoes.meal.closedDoor(this, j)) return;
        const target = { x: q.x, z: q.z - (this.region === 7 ? 0.28 : 0) };
        const r = dist(target, this);
        const score =
          (((target.x - this.x) * x + (target.z - this.z) * z) / (r || 1)) *
          Math.cos(this.pitch);
        if (r < far && score > best && visible(this, target, 0.01, 1.35)) {
          selected = j;
          best = score;
        }
      });
      if (selected >= 0) {
        const q = options[selected];
        return {
          b: { x: q.x, z: q.z - (this.region === 7 ? 0.28 : 0) },
          y: ground(q.z) + 1.49,
          index: lamps.length + plates.length + selected,
        };
      }
    }
    if (!this.pair && this.region === 2 && !gates[2].open) {
      plates.forEach((l, i) => {
        const d = dist(a, l);
        const facing = ((l.x - a.x) * x + (l.z - a.z) * z) / d;
        if (
          d > 1.45 &&
          d < far &&
          facing > 0.964 &&
          this.pitch < 0.19 &&
          visible(a, l, 0.02, 0.7)
        ) index = lamps.length + i;
      });
      if (index >= 0) {
        const pad = plates[index - lamps.length];
        return { b: { ...pad }, y: ground(pad.z) + 0.1, index };
      }
    }
    if (!this.pair) lamps.forEach((l, i) => {
      const r = dist(a, l);
      const dot = ((l.x - a.x) * x + (l.z - a.z) * z) / (r || 1);
      const slope = Math.atan2(ground(l.z) + 1.58 - this.y, r);
      const score = dot * Math.cos(this.pitch - slope);
      if (r < far && score > best && visible(a, l, 0.01, 0.9)) {
        best = score;
        index = i;
      }
    });
    if (index >= 0) return {
        b: { x: lamps[index].x, z: lamps[index].z },
        y: ground(lamps[index].z) + 1.56,
        index,
      };
    if (this.story.city && this.region < 2) {
      let device = -1;
      best = 0.985;
      decoys.forEach((q, i) => {
        const r = dist(this, q);
        const facing = ((q.x - a.x) * x + (q.z - a.z) * z) / (r || 0.01);
        const score =
          facing *
          Math.cos(this.pitch - Math.atan2(ground(q.z) + q.height - this.y, r));
        if (r < far && score > best && visible(this, q, 0.01, 1.25)) {
          device = i;
          best = score;
        }
      });
      if (device !== -1) {
        const q = decoys[device];
        return {
          b: { x: q.x, z: q.z },
          y: ground(q.z) + q.height,
          index: 20 + device,
        };
      }
    }
    return null;
  }
  aim() {
    const target = this.coinTarget();
    if (target) return { ...target, pane: undefined };
    const x = Math.sin(this.yaw);
    const z = Math.cos(this.yaw);
    const slope = Math.tan(this.pitch);
    const a = { x: this.x, z: this.z };
    const far = 13.5;
    const height = this.y;
    let d = 0.1;
    let y = height;
    while (d < far) {
      const u = a.x + x * d;
      const v = a.z + z * d;
      y = height + slope * d - 0.009 * d * d;
      const floor = ground(v, u);
      const localHeight = y - floor;
      if (
        y <= floor + 0.04 ||
        (localHeight > 2.94 && (v < 29 || v > 45)) ||
        nearBlocks(v, u).some(
          (b) => b.h > 0.01 && inside(u, v, b, 0.025) && localHeight < b.h,
        )
      ) break;
      d += 0.07;
    }
    const pane = this.story.chase && !this.story.last && d < far
      ? hitWindow(a, a.x + x * d, y, a.z + z * d) : undefined;
    d = Math.max(0.1, d - 0.1);
    const floor = ground(a.z + z * d, a.x);
    return {
      b: { x: a.x + x * d, z: a.z + z * d },
      y: clamp(y, floor + 0.04, floor + 2.65),
      pane,
      index: -1,
    };
  }
  toss() {
    if (this.story.phone) return;
    if (this.story.wharf.active) { this.story.wharf.use(this); return; }
    if (this.story.hours.inside) { if (!this.story.phone) this.story.hours.use(this); return; }
    if (this.story.chapter === "date" && this.story.before.active && !this.story.chase) {
      if (!this.story.phone) this.story.before.primary(this);
      return;
    }
    if (this.walk.framing) { this.walk.shoot(this); return }
    if (this.walk.alarm) return;
    if (this.walk.sitDown) { this.walk.tea.act(this); return }
    if (
      (!this.story.city && !this.story.carrying) || this.story.frozen ||
      this.echoes.arrived >= 0 ||
      this.mode !== "play" ||
      this.clock < this.last + 0.29
    ) return;
    const i = this.ammo.findIndex((t) => t <= 0);
    if (i < 0) {
      this.flash("硬币还没回来", 0.7);
      return;
    }
    this.last = this.clock;
    this.ammo[i] = 4.2;
    const { b, y, pane } = this.aim();
    this.sound("flick");
    this.shots.push({
      pane,
      a: { x: this.x, z: this.z },
      ...this.pos(),
      y: this.y - 0.25,
      end: y,
      t: 0,
      duration: 0.1 + dist(b, this) / 19,
      b,
    });
  }
  pos() {
    return { x: this.x, z: this.z };
  }
  noise(p: Point, toss: boolean, pane?: PaneHit) {
    const radius = toss ? 2.68 : 1.96;
    this.rings.push({
      x: p.x,
      z: p.z,
      age: 0,
      size: radius,
      type: toss ? "coin" : "run",
    });
    if (!this.story.city) {
      if (toss) {
        this.sound(pane ? "paneCoin" : "coin", p);
        this.story.noise(p, pane);
      }
      return;
    }
    if (this.stage === 0) this.story.landing.noise(this, p);
    if (toss) {
      this.sound("coin", p);
      this.echoes.ring(this, p);
      decoys.forEach((q, i) => {
        if (dist(p, q) < 0.86) {
          if (q === dryer && !this.dryer) {
            this.dryer = true;
            this.sound("gate", { x: 16, z: 41.5 });
            this.sound("kitten", q);
            this.flash("卷闸升起来了。纸箱里动了一下。", 3.6);
            this.save();
          }
          this.decoys[i].remaining = 6.6;
          this.decoys[i].beat = 0;
        }
      });
    }
    if (toss && p.z > 72.78 && p.z < 77.23) {
      for (const g of this.gaze) {
        if (Math.abs(g.x - p.x) < 11) {
          g.focus = p.x;
          g.until = this.clock + 4.45;
        }
      }
    }
    if (this.pair && this.stage < 3) {
      if (toss) this.walk.distract(this, p);
      return;
    }
    const active = lamps.filter(
      (l) => dist(p, l) < radius &&
        visible(p, l, 0.001, 1.4) &&
        !gates[l.group].open,
    );
    if (active.length) {
      for (const l of active) {
        if (l.time <= 0) this.sound("relay", l);
        l.time = l.max;
      }
      if (this.hunter.state === "idle" && this.stage === 0) {
        this.hunter.wake(0, 1.45, this);
        this.sound("alarm", this.hunter);
      }
      gates.forEach((g, i) => {
        const set = lamps.filter((l) => l.group === i);
        if (!g.open && set.length && set.every((l) => l.time > 0)) {
          g.open = true;
          this.sound("gate", g);
          this.rings.push({ ...g, age: 0, size: 4, type: "gate" });
          this.save();
        }
      });
    }
    if (zone(p.z) === this.hunter.zone) this.hunter.hear(p, toss, toss ? 40 : 11);
  }
  tick(dt: number) {
    if (this.mode === "menu") {
      this.clock += dt;
      return;
    }
    if (this.mode === "fail") {
      this.hurt -= dt;
      if (this.hurt <= 0) this.reset();
      return;
    }
    if (this.mode !== "play") return;
    this.clock += dt;
    this.elapsed += dt;
    if (this.lab) {
      this.traceTime -= dt;
      this.lab.tick(this, dt);
      return;
    }
    if (this.years) {
      this.traceTime -= dt;
      this.years.tick(dt);
      return;
    }
    if (this.echoes.meal.saturday.open) {
      this.walking = 0;
      this.rush = 0;
      this.focus = 0;
      this.story.tick(this, dt);
      this.echoes.meal.tick(this, dt);
      return;
    }
    if (this.together && this.walk.alarm) {
      this.walk.tick(this, dt);
      return;
    }
    this.traceTime -= dt;
    if (this.stitch > 0 && this.stitch < 1) {
      this.stitch = clamp(this.stitch + dt / 2.6);
      if (this.stitch === 1) this.story.say(this, "stitch", machine);
    }
    const has = (k: string) => this.keys.has(k);
    const axis = (a: string, b: string) => Number(has(a)) - Number(has(b));
    this.yaw +=
      axis("ArrowLeft", "ArrowRight") * dt * (this.listening ? 1.12 : 2.26);
    this.pitch = clamp(
      this.pitch + axis("KeyI", "KeyK") * dt * 1.28,
      -1.38,
      1.36,
    );
    this.low = has("ControlLeft") || has("KeyC");
    this.sprint =
      !this.low && !this.listening && (has("ShiftLeft") || has("ShiftRight"));
    this.focus += (Number(this.listening) - this.focus) * clamp(dt * 9);
    this.eye += ((this.low ? 1 : 1.58) - this.eye) * clamp(dt * 10);
    const f = clamp(axis("KeyW", "KeyS") + axis("ArrowUp", "ArrowDown"), -1, 1);
    const strafe = this.story.chapter === "date" && (this.story.before.turning || this.story.hours.credit) ? 0 : axis("KeyA", "KeyD");
    const v = this.story.frozen || setting(this.echoes.meal.served) ? 0 :
      ((this.low ? 1.27 : this.sprint ? 4.65 : this.listening ? 1.56 : 2.67) *
        dt) /
      Math.max(1, Math.hypot(strafe, f));
    const dx = v * (f * Math.sin(this.yaw) + strafe * Math.cos(this.yaw));
    let dz = v * (f * Math.cos(this.yaw) - strafe * Math.sin(this.yaw));
    const { schedule } = this.story.hours;
    if (schedule.active) dz = schedule.approach(this, dz);
    const old = this.pos();
    if (clear(this.x + dx, this.z)) this.x += dx;
    if (
      clear(this.x, this.z + dz) &&
      (this.echoes.arrived < 0 || this.z + dz > 165.92)
    ) this.z += dz;
    const move = dist(old, this);
    this.walking += (Number(move > 0.0001) - this.walking) * clamp(dt * 12);
    this.rush +=
      (Number(this.sprint && move > 0.0001) - this.rush) * clamp(dt * 8);
    this.stride += move;
    this.laststep += move;
    if (this.laststep > (this.sprint ? 1.42 : 1.13)) {
      this.laststep = 0;
      if (!this.low) this.sound(this.sprint ? "run" : "step");
      if (this.sprint) this.noise(this.pos(), false);
      else if (!this.low && this.region === this.hunter.zone) this.hunter.hear(this, false, 3.6);
    }
    for (const { box, door } of movable) {
      door.progress = clamp(
        door.progress +
          (door.open ? 1 : -1) * dt * (doors.includes(door) ? 3.5 : 1.32),
      );
      box.h = door.progress > 0.76 && door.open ? 0 : 3;
    }
    lamps.forEach((l) => {
      if (l.time > 0 && !gates[l.group].open) {
        l.time -= dt;
        if (l.time <= 0) this.sound("off", l);
      }
    });
    this.ammo = this.ammo.map((t) => Math.max(0, t - dt));
    this.decoys.forEach((q, i) => {
      if (q.remaining <= 0) return;
      q.remaining -= dt;
      q.beat -= dt;
      if (q.beat <= 0) {
        const device = decoys[i];
        q.beat = 1.18;
        this.rings.push({
          x: device.x,
          z: device.z,
          age: 0,
          size: 3.3,
          type: "decoy",
        });
        if (this.together) this.walk.distract(this, device, 16);
        this.sound(i < 2 || device === dryer ? "washer" : "scooter", device);
        if (zone(device.z) === this.hunter.zone) this.hunter.hear(device, true, 32);
      }
    });
    this.rings = this.rings.filter((r) => {
      r.age += dt;
      return r.age < 0.86;
    });
    this.shots = this.shots.filter((s) => {
      s.t += dt;
      const k = clamp(s.t / s.duration);
      s.x = s.a.x + (s.b.x - s.a.x) * k;
      s.z = s.a.z + (s.b.z - s.a.z) * k;
      if (k >= 1) this.noise(s.b, true, s.pane);
      return k < 1;
    });
    const inCity = this.story.city;
    this.story.tick(this, dt);
    if (!inCity || this.mode !== "play") return;
    if (this.z > 22 && this.stage === 0) {
      this.stage = 1;
      if (this.pair) {
        this.walk.savedByLin = false;
        this.walk.story.misses = 0;
      } else this.hunter.wake(1, 1.5);
      this.save();
      this.sound("safe");
    }
    if (this.z > 51 && this.stage === 1) {
      this.stage = 2;
      if (!this.pair) this.hunter.wake(2, 2);
      this.save();
      this.sound("safe");
    }
    if (this.z > 67.4 && this.stage === 2) {
      this.stage = 3;
      this.hunter = new Watcher();
      this.save();
      this.sound("safe");
    }
    if (
      this.stage >= 3 &&
      this.region > this.stage &&
      this.z > [0, 0, 0, 0, 89.5, 112.5, 128.5, 146.5][this.region]
    ) {
      this.stage = this.region;
      this.enteredStreet = this.clock;
      if (this.stage !== 5 || this.hunter.zone !== 4) this.hunter = new Watcher();
      if (this.stage === 4 && this.homecoming.past.length === 1) {
        this.homeward(1, this.story.platformMessages(this));
        return;
      }
      if (this.stage === 6 && this.pair) {
        // Preserve the office exit and carry no ghost positions over
        // the intervening months. A direct wedding replay skips this.
        this.reset();
        this.lab = new FilmLab(this, freshRoll());
        this.sound("shutter");
        this.save();
        return;
      }
      if (this.stage === 7) this.hunter.wake(7, 2.8);
      this.sound("safe");
      this.save();
    }
    if (this.z > 80) { this.side.tick(this, dt); this.echoes.tick(this, dt) }
    if (this.echoes.ending >= 0 || this.years) return;
    if (this.together) this.walk.tick(this, dt);
    const h = this.hunter;
    if (
      h.tick(dt, this, this.low, this.sprint, this.sound, this.region)
    ) {
      this.countWake();
      this.mode = "fail";
      this.hurt = 1.64;
      this.sound("caught");
      return;
    }
    if (this.region === 2 && !gates[2].open) {
      const before = this.pressure;
      this.pressure = plates.map(
        (l) => dist(l, this) < 1.25 ||
          (this.together ? dist(l, this.walk.lin) < 1.25 : h.zone === 2 && dist(l, h) < 1.25),
      );
      if (this.pressure.some((on, i) => on && !before[i])) this.sound("relay");
      if (this.pressure.every(Boolean)) {
        gates[2].open = true;
        this.sound("gate", gates[2]);
        this.save();
        if (!this.pair) {
          h.locked = 4.25;
          h.wait = 3.1;
          h.state = "search";
          h.path = [];
        }
      }
    }
    this.warning =
      !h.present(this.region)
        ? 0
        : clamp(1 - dist(h, this) / 8);
    if (this.together && this.stage < 2) this.warning = this.walk.focus * 0.84;
    this.lineRide.tick(this, dt);
  }
}
