import { Schedule, lastKnob, offset, threshold } from "./schedule";
import { block, clamp, dist, type Point } from "./plan";
import { facing, ramp } from "./walker";
import type { Play } from "./play";
import type { Phrase } from "./lines";

// Each appointment empties into a different version of the same floor.
// Nothing about a date's answer or how the player treats her buys a free evening.
export const hallX = 300;
export const exitZ = 26.65;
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
    item: "取款回执",
    ask: "试算月供",
    red: "用爸的存折交定金",
    green: "把存折还给爸",
    spill: "还贷",
  },
  {
    where: "春茗阁",
    time: "除夕　18:17",
    item: "我的席签",
    ask: "取下写着自己名字的席签",
    red: "把席签插进主婚台",
    green: "把席签放回家属桌",
    spill: "入席",
  },
];
export type Outcome = "rest" | "loop" | "loan";
export type HoursSave = { inside: boolean; kept: (boolean | null)[] };
type Mark = keyof typeof stops;
export const endings = {
  rest: {
    name: "自然醒",
    time: "明天　 /　 没定闹钟",
    words: "周宁关了闹钟，回了句「我明天也回来吃饭」。\n一个人的晚上，还剩好几个钟头。",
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
const clearTo = (g: Play, q: Point, range: number) => dist(g, q) < range && (dist(g, q) < 0.92 || Math.cos(g.yaw - facing(g, q)) > 0.33);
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
  private noise = 0;
  private marker: Mark | null = null;
  private trigger = true;
  private countdown = 0;
  private fading = false;
  private decisionAge = 0;
  private phase = 0;
  private swish = 0;
  private grace = 0;
  private told = false;
  private scroll = 0;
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
    return -2.6 + 2.82 * Math.sin(this.clock * 1.42);
  }
  get stamped() {
    return this.smudge > 0.03;
  }
  get carried() {
    return this.round === 2 && this.started && !this.done;
  }
  get charging() {
    return this.marker;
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
  snapshot(): HoursSave | undefined {
    return this.inside || this.kept.some((x) => x != null)
      ? { inside: this.inside, kept: [...this.kept] }
      : undefined;
  }
  restore(data: HoursSave | undefined, inside: boolean, round: number) {
    this.inside = inside && !!data?.inside;
    this.round = round;
    this.kept = [0, 1, 2].map((i) => (typeof data?.kept?.[i] === "boolean" && (!inside || i <= round) ? data.kept[i] : null),);
    this.end = null;
    this.film = 0;
  }
  reset(round: number) {
    this.round = round;
    this.schedule.reset();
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
  private speak(g: Play) {
    if (this.queue.length && !g.story.line && !g.story.phone) g.story.say(g, this.queue.shift()!);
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
  private compare(g: Play, dt: number) {
    const key = Number(g.keys.has("KeyD")) - Number(g.keys.has("KeyA"));
    const last = this.months;
    this.term = clamp(this.term + key * dt * 1.13 + this.scroll);
    this.scroll = 0;
    if (this.months !== last) g.sound("reelTooth");
    if (this.term < 0.13) this.short = true;
    if (this.term > 0.87) this.long = true;
    if (this.short && this.long) {
      this.confirmed = true;
      this.readout = 3.5;
      this.countdown = 0;
      this.trigger = false;
      g.keys.delete("KeyA");
      g.keys.delete("KeyD");
      this.line(g, "saleCount", "loanWarning");
      g.sound("reelStop");
    }
  }
  aim(g: Play): Mark | null {
    if (this.end || g.story.phone) return null;
    if (!this.started && clearTo(g, stops.desk, 2.74)) return "desk";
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
    const q = this.aim(g);
    if (q === "desk") return this.info.ask;
    if (q === "home") return "自己回家";
    if (q === "scheduled") return "按家里排的日子走";
    if (q === "next") return "末班船开走了";
    if (q === "assign") return this.info.red;
    if (q === "release") return this.info.green;
    return "";
  }
  use(g: Play) {
    if (this.aim(g) === "desk") this.start(g);
  }
  private decide(g: Play, kept: boolean) {
    this.kept[this.round] = kept;
    this.decisionAge = 0;
    this.releaseAt = this.age;
    this.held = 0;
    this.heat = 0;
    this.smudge = 0;
    this.marker = null;
    this.queue = [];
    this.trigger = false;
    g.sound(kept ? "still" : "stamp", kept ? stops.release : stops.assign);
    if (this.round === 0) this.line(g, kept ? "deskKeep" : "deskTake");
    if (this.round === 1) this.line(g, kept ? "saleKeep" : "saleTake");
    if (this.round === 2) this.line(g, kept ? "hallKeep" : "hallTake");
    if (kept && this.count === 1) this.line(g, "keepFilm");
    if (this.round === 2 && !this.allowed) this.line(g, "missFilm");
    if (this.round === 2 && this.allowed) this.line(g, "lastFerry");
    this.sync();
    g.save();
  }
  private finish(g: Play, home: boolean) {
    this.countdown = 0;
    this.end = home ? "rest" : this.kept[1] === false ? "loan" : "loop";
    this.film = 0;
    this.phase = 0;
    this.queue = [];
    g.story.line = null;
    g.story.phone = false;
    g.keys.clear();
    g.listening = false;
    g.sound(home ? "latch" : "stamp");
    this.held = 0;
    this.marker = null;
  }
  private hold(g: Play, dt: number) {
    const key = g.keys.has("KeyE") || g.keys.has("Space") || g.keys.has("MouseLeft");
    const q = this.aim(g);
    if (!key) this.trigger = true;
    if (!q || q === "desk" || q === "next" || this.marker !== q) {
      this.held = 0;
      this.marker = q;
    }
    if (!q || q === "desk" || q === "next" || !this.trigger) return;
    const green = q === "release";
    if (green && this.round === 2 && this.stamped) return;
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
        this.queue = [];
        this.trigger = false;
        this.schedule.enter(g, this.kept[1] === false);
      } else if (q === "home") this.finish(g, true);
      else this.decide(g, green);
    }
  }
  private inspect(g: Play, dt: number) {
    // The registrar's light can stamp a blank seat card, never the player.
    // There is no forced consent. Peel off the mark low down in the shadows.
    this.grace = Math.max(0, this.grace - dt);
    const across =
      this.grace <= 0 &&
      dist(g, stops.release) > 2.12 &&
      g.z > 10.08 &&
      g.z < 14.61 &&
      Math.abs(g.x - hallX - this.scan) < 0.82;
    if (across && !g.low) {
      if (!this.stamped) {
        g.sound("stamp");
        if (g.story.once("hall-mark")) this.line(g, "hallMark");
        g.flash("章盖歪了。按住 C 蹲下，把贴纸揭掉。", 2.55);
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
            [10.9, "shoreLight"],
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
      this.countdown += dt;
      if (this.countdown > 2.55) g.mode = "end";
    }
  }
  rerun(g: Play) {
    if (!this.end) return;
    g.mode = "play";
    this.countdown = 0;
    this.finish(g, this.end === "rest");
  }
  step(g: Play, dt: number) {
    this.age += dt;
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
      if (this.round === 2 && g.z > 18.7 && g.story.once("fork")) this.line(g, "forkMom");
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
    if (this.end) return "";
    if (this.credit) return !this.short && !this.long
        ? "把两种年限都拨到底，看看还剩多少钱"
        : this.short
          ? "往右拨到三十年"
          : "往左拨到二十年";
    if (!this.started) return this.age > 3 ? `靠近正中亮着的${["打印机", "沙盘", "签到台"][this.round]}` : "";
    if (this.done) {
      if (this.schedule.active && g.x > hallX + 2.41 && g.z > 20.46) {
        if (g.z < threshold) return "门开了。你还可以回头。";
        if (g.z > lastKnob - 4.8) return "再往前，日子就定了";
        if (g.z > threshold + 4.1 && !g.listening) return "";
        return "往前走，或转身走回连廊";
      }
      if (this.open < 0.75) return this.choice ? "今晚由你自己安排" : "下一次已经安排好了";
      if (g.z < 19.3) return "门开了，穿过去";
      if (this.round < 2) return "沿着连廊走";
      return this.allowed ? "中间去江边。两边的门也能走。" : "左右各有一扇门。船已经开走了。";
    }
    if (this.carried && this.stamped) return "按住 C，揭掉席签上的「本人自愿」";
    if (this.aim(g) === "release" && this.round === 0) return !this.trigger
        ? "先松手，再按下。"
        : this.quiet
          ? "绿灯时按住，红灯时松手。进度保留。"
          : "红灯亮了，松开，等它停一停";
    if (this.aim(g) === "assign") return ["接下来两个周末都得改稿", "按三十年还，周末得接活补月供", "除夕的座位就这么定了"][this.round];
    if (this.aim(g) === "release") return this.round === 1 ? "把首付退回去，周末不用接活了" : "这一晚可以自己安排";
    return [
      "左边签排班，或沿黄线去右边找插头",
      "左边交定金，或把存折带到右边的候客椅",
      "左边是主婚台。也能按 C 蹲着把席签送回右边家属桌",
    ][this.round];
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
      task: this.cue(g),
    };
  }
}
