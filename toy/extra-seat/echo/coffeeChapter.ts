import { attire, coffeeLook } from "./linWardrobe";
import { lines, type Phrase } from "./lines";
import { angleDelta, facing, ramp, turn } from "./walker";
import { clamp, dist } from "./plan";
import {
  cafeDoor,
  cafeOrder,
  cafeRack,
  cafeSpawn,
  coffeeAim,
  coffeeClear,
  coffeeTables,
  coffeeWaypoint,
  linChair,
  myChair,
  pane,
} from "./coffeePlan";
import type { Play } from "./play";

function remember(p: Play) {
  const { x, z, yaw, pitch, sprint, listening, clock, mode, warning } = p;
  return { x, z, yaw, pitch, sprint, listening, clock, mode, warning };
}
function crossed(t: number, when: number, dt: number) {
  return t >= when && t - dt < when;
}
const responses = [0.29, 0.632, 1.01];
const outside = [0.23, 0.515, 0.836];
export class CoffeeChapter {
  private readonly main;
  private readonly line;
  readonly signal;
  readonly seat;
  readonly who;
  readonly chair;
  readonly glass;
  private spoke = new Set<Phrase>();
  time = 0;
  stage = 0;
  age = 0;
  step = 0;
  speed = 0;
  wrong: number[] = [];
  tap = -1;
  previous = -10;
  reply = 0;
  answer = 0;
  scare = 0;
  gaze = 0;
  look = -1;
  lastKnock = -10;
  returnKnocks = 0;
  private dressedToday = false;
  get outfit() {
    // The shutter marks a new date. A later wardrobe selection always wins.
    return this.nextWeek && !this.dressedToday ? (coffeeLook() + 1) % attire.length : coffeeLook();
  }
  changedClothes() {
    this.dressedToday = this.nextWeek;
  }
  get nextWeek() {
    return this.clink > 12.88;
  }
  get curtain() {
    return ramp((this.clink - 11.61) / 1.096) * (1 - ramp((this.clink - 13.118) / 1.207));
  }
  get reunion() {
    return this.clink > 14.61 && this.stage === 4 && this.returnKnocks === 0;
  }
  get asked() {
    return this.clink - this.lastKnock < 1.97;
  }
  warmth = 0;
  door = 0;
  hang = 0;
  taken = 0;
  served = 0;
  share = 0;
  sharedFor = 0;
  private sharing = false;
  get splitting() {
    return this.stage === 3 && this.share < 1 && this.served > 1.16;
  }
  sway = 0;
  private pitch = 0;
  private drift = 0;
  jolt = 0;
  caught = 0;
  waiting = 0;
  clink = 0;
  hush = 0;
  private settled = false;
  private motion = 0;
  private hint = "";
  private hintTime = 0;
  constructor(
    readonly p: Play,
    seat: number,
  ) {
    this.seat = seat;
    this.who = linChair(seat);
    this.chair = myChair(seat);
    this.glass = pane(seat);
    this.main = remember(p);
    this.line = p.story.line;
    this.signal = !!(p.walk.story.signal || (!p.story.city && p.saved?.walk?.signal));
  }
  begin() {
    const { p } = this;
    p.keys.clear();
    p.story.line = null;
    Object.assign(p, cafeSpawn, { warning: 0, sprint: false, listening: false, mode: "play" });
    this.stageAt(0);
    p.sound("ping");
    this.say(this.signal ? "coffeeSign" : "coffeeGlass");
  }
  private stageAt(stage: number) {
    this.stage = stage;
    this.p.coffee = stage;
    this.age = 0;
    this.hintTime = 0;
    this.p.warning = 0;
  }
  back() {
    const { p } = this;
    p.keys.clear();
    p.coffee = null;
    Object.assign(p, this.main);
    p.story.line = this.line;
  }
  private say(id: Phrase) {
    const fromLin = lines[id].speaker === "林雨";
    this.spoke.add(id);
    this.p.story.line = {
      id,
      start: this.p.clock,
      person: -1,
      source: fromLin && this.stage > 0 ? this.who : undefined,
    };
  }
  private once(id: Phrase) {
    if (this.spoke.has(id)) return false;
    if (!this.p.story.line) this.say(id);
    return true;
  }
  notice(text: string, seconds = 1.6) {
    this.hint = text;
    this.hintTime = seconds;
  }
  get task() {
    if (this.stage === 0) return "找一找靠窗的林雨";
    if (this.stage === 1) return this.p.z < 0.35 ? "从玻璃门进去" : "到吧台取两杯热饮";
    if (this.stage === 2) return "把托盘送到林雨身边";
    if (this.stage === 3) return "跟她坐一会儿";
    if (this.nextWeek) return "早到十五分钟";
    return "";
  }
  get waypoint() {
    if (!this.stage && this.time < 13) {
      const best = coffeeTables
        .map((_, i) => i)
        .filter((i) => !this.wrong.includes(i))
        .sort((a, b) => dist(this.p, pane(a)) - dist(this.p, pane(b)))[0];
      return pane(best);
    }
    return coffeeWaypoint(this.p, this.seat, this.stage);
  }
  get aiming() {
    if (this.stage !== 0 || this.p.z >= -0.2) return -1;
    return coffeeTables.findIndex((_, i) => coffeeAim(this.p, pane(i), 2.13, 0.42));
  }
  get target() {
    const i = this.aiming;
    return i >= 0 && !this.wrong.includes(i) ? i : -1;
  }
  get half() {
    return this.tap >= 0 && this.target === this.tap && this.time - this.previous < 1.82 && !this.reply;
  }
  get ready() {
    return this.waiting > 0 && this.stage === 3;
  }
  get atRack() {
    return this.stage === 1 && this.p.z >= 0.36 && !this.hang && dist(this.p, cafeRack) < 1.19;
  }
  get near() {
    const { p, stage } = this;
    if (stage === 0 && this.target >= 0 && !this.reply) return this.half ? "再敲一下" : "轻敲玻璃";
    if (stage === 1 && p.z >= 0.36) {
      if (this.atRack) return "把红伞留在门边";
      if (coffeeAim(p, cafeOrder, 2.04, 0.23)) return "端起托盘";
    }
    if (
      stage === 2 &&
      this.taken > 0.79 &&
      p.z > 0 &&
      dist(p, this.chair) < 1.15 &&
      p.x > this.who.x + 0.45
    ) return "放下托盘，坐在她身边";
    if (this.reunion) return this.asked ? "再敲一下" : "轻敲玻璃";
    if (this.splitting) return "分她一半菠萝包";
    if (this.ready) return "跟林雨碰杯";
    return "";
  }
  get help() {
    if (this.hintTime) return this.hint;
    if (this.stage === 0) {
      if (this.reply) return this.answer === 3
          ? "笃　笃　笃"
          : this.answer === 2
            ? "笃　笃"
            : this.answer === 1
              ? "笃"
              : "";
      if (this.wrong.includes(this.aiming)) return "这扇窗里只剩下空椅子了";
      if (this.half) return "";
      if (this.target >= 0) return "敲两下，听她怎么回应";
      if (this.p.x > 7) return "WASD 走动　·　按住 Q 找路";
      return this.p.guided || (this.age > 9 && this.age < 15) ? "玻璃后面，有人在动手指" : "";
    }
    if (this.stage === 1 && this.p.z < 0.36) return "门口的铜铃响了";
    if (this.stage === 2) return this.caught > 0
        ? "还好，接住了。"
        : Math.abs(this.sway) > 0.38
          ? "放慢脚步，按住空格扶稳"
          : "空格扶稳　·　Q 看座位";
    if (this.stage === 1 && !this.near && !this.p.listening && this.age > 10 && this.age < 14) return "按住 Q 侧耳";
    if (this.stage === 3 && this.hush > 0 && this.hush < 2.15) return this.hush >= outside[2]
        ? "笃　笃　笃"
        : this.hush >= outside[1]
          ? "笃　笃"
          : this.hush >= outside[0]
            ? "笃"
            : "";
    return "";
  }
  use() {
    const { p, stage } = this;
    if (!this.near) return;
    if (stage === 0) {
      if (this.time - this.previous < 0.105) return;
      const second = this.half;
      this.tap = this.target;
      this.previous = this.time;
      p.sound("cafeKnock", pane(this.tap));
      if (second) {
        this.reply = 0.001;
        this.answer = 0;
      }
      return;
    }
    if (stage === 1) {
      if (this.atRack) {
        this.hang = 0.001;
        p.sound("fabric", cafeRack);
        return;
      }
      this.hang = Math.max(this.hang, 1);
      this.taken = 0.001;
      p.sound("porcelain", cafeOrder);
      this.stageAt(2);
      return;
    }
    if (stage === 2) {
      p.keys.clear();
      p.sprint = false;
      p.listening = false;
      this.speed = 0;
      this.served = 0.001;
      this.stageAt(3);
      this.sway = 0;
      p.sound("chair", this.chair);
      return;
    }
    if (this.splitting) {
      this.sharing = true;
      return;
    }
    if (this.reunion) {
      if (this.clink - this.lastKnock < 0.1) return;
      if (this.asked) this.returnKnocks = 0.001;
      this.lastKnock = this.clink;
      p.sound("cafeKnock", this.glass);
      return;
    }
    if (this.ready) {
      p.keys.clear();
      this.clink = 0.001;
      this.stageAt(4);
    }
  }
  mouse(dx: number, dy: number, sensitivity: number) {
    if (this.stage >= 3) {
      if (this.stage === 3 && this.sharedFor > 0.47) {
        this.drift = clamp(this.drift - dx * 0.00255 * sensitivity, -2.31, 1.82);
        this.pitch = clamp(this.pitch - dy * 0.00255 * sensitivity, -0.73, 0.43);
      }
      return true;
    }
    return false;
  }
  private windows(dt: number) {
    const { p, target } = this;
    if (this.look !== target) {
      this.look = target;
      this.gaze = 0;
    }
    this.gaze = target < 0 || this.speed > 0.3 || this.reply ? 0 : this.gaze + dt;
    const beat = this.gaze % 3.74;
    if (
      this.gaze &&
      (crossed(beat, 0.81, dt) ||
        crossed(beat, 1.12, dt) ||
        (target !== this.seat && crossed(beat, 1.43, dt)))
    ) p.sound("teaTable", coffeeTables[target]);
    if (!this.reply) return;
    this.reply += dt;
    const good = this.tap === this.seat;
    if (this.answer < (good ? 2 : 3) && this.reply >= responses[this.answer]) {
      this.answer++;
      p.sound(this.answer === 3 ? "answerTea" : "cafeReply", pane(this.tap));
    }
    if (good && this.reply > 1.16) {
      this.reply = 0;
      this.stageAt(1);
      p.sound("cafeBell", cafeDoor);
      this.say("coffeeFound");
      return;
    }
    if (good) return;
    if (crossed(this.reply, 1.04, dt)) p.sound("cafeStrike", pane(this.tap));
    this.scare = Math.max(0, this.reply - 1.04);
    p.warning = 0.95 * ramp(this.scare * 7) * ramp((1.52 - this.scare) * 1.21);
    if (this.scare > 0.79 && !this.spoke.has("coffeeThird")) this.say("coffeeThird");
    if (this.scare > 1.82) {
      this.wrong.push(this.tap);
      this.scare = 0;
      this.reply = 0;
      this.answer = 0;
      this.tap = -1;
      this.notice("还有人在等你", 1.4);
    }
  }
  private carry(dt: number, speed: number, forward: number, side: number, rotation: number) {
    const { p } = this;
    const brace = p.keys.has("Space");
    const run = p.sprint;
    this.caught = Math.max(0, this.caught - dt);
    const step = Math.sin(this.step * 5.72 + 0.28);
    const wobble = (step * (run ? 1.24 : 0.219) + side * 0.32) * speed + rotation * 0.144 + forward * 0.08;
    this.motion += ((brace ? 0 : wobble) - this.sway) * dt * 51;
    this.motion *= Math.exp(-(brace ? 11.3 : 5.16) * dt);
    this.sway = clamp(this.sway + this.motion * dt, -1, 1);
    this.jolt = clamp(
      this.jolt + dt * (brace ? -2.66 : run ? 1.21 : Math.abs(this.sway) > 0.56 ? 0.7 : -0.65),
    );
    if (!this.caught && (this.jolt >= 1 || Math.abs(this.sway) > 0.82)) {
      this.jolt = 0;
      this.caught = 1.29;
      this.motion = -this.sway * 3.6;
      p.sound("cafeClatter");
      if (!this.spoke.has("coffeeCareful") && !p.story.line) this.say("coffeeCareful");
    }
    if (this.caught > 0 && !this.spoke.has("coffeeCareful") && !p.story.line) this.say("coffeeCareful");
  }
  private lastHeading = cafeSpawn.yaw;
  private move(dt: number) {
    const { p } = this;
    const held = (code: string) => Number(p.keys.has(code));
    p.yaw += (held("ArrowLeft") - held("ArrowRight")) * dt * 2.26;
    p.pitch = clamp(p.pitch + (held("ArrowUp") - held("ArrowDown")) * dt * 1.62, -1.38, 1.36);
    const rotation = clamp(angleDelta(p.yaw - this.lastHeading) * 60, -7, 7);
    this.lastHeading = p.yaw;
    const forward = held("KeyW") - held("KeyS");
    const side = held("KeyA") - held("KeyD");
    const len = Math.hypot(forward, side);
    const tray = this.stage === 2;
    const brace = tray && held("Space");
    p.sprint = !!(len && (held("ShiftLeft") || held("ShiftRight")) && !brace && this.caught <= 0.08);
    const pace = brace ? 1.36 : p.sprint ? 3.4 : 1.9;
    const v = (dt * pace) / Math.max(1, len);
    const dx = v * (Math.sin(p.yaw) * forward + Math.cos(p.yaw) * side);
    const dz = v * (Math.cos(p.yaw) * forward - Math.sin(p.yaw) * side);
    const { x } = p;
    const { z } = p;
    if (coffeeClear(x + dx, z, this.door)) p.x = x + dx;
    if (coffeeClear(p.x, z + dz, this.door)) p.z = z + dz;
    const distance = Math.hypot(p.x - x, p.z - z);
    this.speed += (clamp(distance / (dt * 1.84)) - this.speed) * (1 - Math.exp(-dt * 11));
    if (tray) this.carry(dt, this.speed, forward, side, rotation);
    const before = Math.floor(this.step / 0.774);
    this.step += distance;
    if (Math.floor(this.step / 0.774) > before) p.sound(p.sprint ? "run" : p.z < 0 ? "step" : "softStep");
    if (p.z > 0.45 && z <= 0.45) p.sound("cafeBell", cafeDoor);
    if (this.stage === 1 && !this.hang && p.z > 2.19) {
      this.hang = 0.001;
      p.sound("fabric", cafeRack);
    }
  }
  private sit(dt: number) {
    const { p } = this;
    this.served += dt;
    const room = facing(this.chair, this.who);
    if (this.served < 1.52) {
      const f = 1 - Math.exp(-6.5 * dt);
      p.x += (this.chair.x - p.x) * f;
      p.z += (this.chair.z - p.z) * f;
      if (crossed(this.served, 0.946, dt)) p.sound("porcelain", coffeeTables[this.seat]);
    }
    if (this.stage === 3 && this.sharedFor > 0.47) {
      const held = (code: string) => Number(p.keys.has(code));
      this.drift = clamp(this.drift + (held("ArrowLeft") - held("ArrowRight")) * dt * 2.26, -2.31, 1.82);
      this.pitch = clamp(this.pitch + (held("ArrowUp") - held("ArrowDown")) * dt * 1.62, -0.73, 0.43);
    }
    const release = ramp(this.clink * 1.66);
    const present = ramp((this.sharedFor - 0.23) / 0.91);
    const bow = ramp(this.clink * 1.11) * ramp((2.64 - this.clink) * 1.8);
    p.yaw = turn(
      p.yaw,
      room + (1 - release) * this.drift - 0.39 * bow - 0.36 * (1 - present),
      dt,
      this.stage === 3 && present === 1 ? 18 : 5.9,
    );
    p.pitch +=
      (-0.085 + (1 - release) * this.pitch - 0.192 * bow - 0.42 * (1 - present) - p.pitch) *
      (1 - Math.exp(-dt * 8));
    if (this.stage === 3) {
      if (this.share < 1) {
        if (!this.sharing) return;
        if (!["MouseLeft", "KeyE", "Space"].some((key) => p.keys.has(key))) {
          this.sharing = false;
          return;
        }
        const prior = this.share;
        this.share = clamp(prior + dt / 1.31);
        for (const progress of [0.18, 0.51, 0.74]) if (prior < progress && this.share >= progress) p.sound("cafeCrust");
        if (this.share === 1) p.sound("porcelain", coffeeTables[this.seat]);
        return;
      }
      this.sharedFor += dt;
      if (!this.settled) {
        if (this.sharedFor < 0.96 || this.once("coffeeBun") || p.story.line || this.once("coffeeHalf")) return;
        this.settled = true;
        this.hush = 0.001;
      }
      this.hush += dt;
      for (const t of outside) if (crossed(this.hush, t, dt)) p.sound("cafeReply", this.glass);
      if (this.hush < 1.11 || this.once("coffeeOutside") || this.once("coffeeHush")) return;
      if (this.hush > 9.52) this.waiting += dt;
      return;
    }
    this.clink += dt;
    if (crossed(this.clink, 1.32, dt)) p.sound("cafeCheers", this.who);
    if (crossed(this.clink, 2.38, dt)) p.sound("bird", this.glass);
    if (crossed(this.clink, 11.63, dt) || crossed(this.clink, 13.12, dt)) p.sound("cafeRoll");
    if (crossed(this.clink, 14.56, dt)) p.sound("bird", this.glass);
    if (this.clink < 2.86 || this.once("coffeeNext") || p.story.line || this.once("coffeeDate")) return;
    if (!this.returnKnocks) return;
    this.returnKnocks += dt;
    if (crossed(this.returnKnocks, 0.585, dt) || crossed(this.returnKnocks, 0.889, dt)) p.sound("cafeReply", this.glass);
    if (this.returnKnocks > 2.48) {
      this.stageAt(5);
      p.mode = "end";
    }
  }
  tick(dt: number) {
    const { p } = this;
    if (p.mode !== "play") return;
    this.age += dt;
    this.time += dt;
    p.clock += dt;
    const { line } = p.story;
    if (line && p.clock - line.start > lines[line.id].seconds + 0.193) p.story.line = null;
    if (this.hang) this.hang += dt;
    if (this.taken) this.taken += dt;
    this.hintTime = Math.max(0, this.hintTime - dt);
    this.door = clamp(
      this.door +
        dt *
          (this.stage > 0 && (p.z < 1.15 || (this.stage < 3 && dist(p, cafeDoor) < 1.65)) ? 1.53 : -1.12),
    );
    this.warmth = clamp(
      this.warmth + dt * (this.stage === 0 ? 0 : this.clink > 1.25 ? 0.71 : 0.27),
      0,
      this.clink > 1.25 ? 1 : 0.65,
    );

    if (this.stage < 3) this.move(dt);
    if (!this.stage) this.windows(dt);
    if (this.stage >= 3) this.sit(dt);
  }
  snapshot() {
    return {
      stage: this.stage,
      seat: this.seat,
      age: this.age,
      time: this.time,
      task: this.task,
      near: this.near,
      help: this.help,
      signal: this.signal,
      aim: this.aiming,
      knock: this.half ? 1 : this.reply ? 2 : 0,
      answer: this.answer,
      wrong: this.wrong,
      scare: this.scare,
      gaze: this.gaze,
      door: this.door,
      hang: this.hang,
      taken: this.taken,
      served: this.served,
      share: this.share,
      sharedFor: this.sharedFor,
      sway: this.sway,
      jolt: this.jolt,
      caught: this.caught,
      ready: this.ready,
      third: this.hush,
      nextWeek: this.nextWeek,
      outfit: this.outfit,
      curtain: this.curtain,
      again: this.returnKnocks,
      clink: this.clink,
      source: this.p.story.line?.id,
      destination: this.waypoint,
    };
  }
}
