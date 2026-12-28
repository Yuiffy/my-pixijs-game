import { clamp, dist } from "./plan";
import type { Play } from "./play";

export const sample = { x: 4.42, z: 76.33 };
export const boardingDoor = { x: 14, z: 72.9 };
// The window lies between the platform and the invitation on the seat.
const aisleStart = 73.11;
const aisleEnd = 76.91;
export const insideCarriage = (p: Play) => p.z > aisleStart && p.z < aisleEnd;
export const crossing = 3.14;
const period = 8.5;
export const sight = 2.52;
const chapters = ["棠下", "订婚", "婚房", "添丁"];

// The three illuminated windows tell one story. Going back to the seat
// after seeing the last window should not rewind it.
export class LastTrain {
  chapter = 0;
  closed = false;
  fold = 0;
  elapsed = 0;
  private rustled = false;
  savedByKnocks = false;
  knocks = 0;
  tapX = 0;
  private watching = 0;
  private pocket = 14;
  private retry?: Play["walk"];
  reset(p: Play) {
    // begin() creates a new WalkHome, whereas a failed attempt keeps the
    // same one. The in-run safety pockets never replace a saved checkpoint.
    const resume = p.stage === 3 && this.retry === p.walk;
    this.knocks = 0;
    if (!resume) this.savedByKnocks = false;
    this.retry = undefined;
    if (resume) {
      p.x = this.pocket;
      p.z = 75;
      p.yaw = -Math.PI / 2;
      p.pitch = -0.091;
      p.train = period - 2.26;
      this.elapsed = 1;
      return;
    }
    this.pocket = 14;
    this.chapter = 0;
    this.closed = false;
    this.fold = 0;
    this.elapsed = 0;
    this.rustled = false;
    this.watching = 0;
  }
  near(p: Play) {
    return !this.closed && insideCarriage(p) && dist(p, sample) < 2.24;
  }
  close(p: Play) {
    if (!this.near(p)) return;
    this.closed = true;
    this.knocks = 0;
    p.exposure = 0;
    p.warning = 0;
    p.sound("envelope", sample);
  }
  info(p: Play) {
    if (!insideCarriage(p)) return "";
    if (this.closed && this.fold < 1) return "";
    if (p.x < -11.64 && (!p.exposure || this.closed)) return "朱村   ·   从亮绿灯的门下车";
    if (this.closed) return "朱村   ·   03 车厢下车";
    if (this.knocks > 0) return this.knocks > 3.19 ? "笃" : "笃　笃　·　视线移开了";
    if (p.exposure > 0.04 && !p.lightsOut) return "有人在看你";
    const seconds = (crossing - p.train).toFixed(1);
    if (this.near(p)) {
      const dx = sample.x - p.x;
      const dz = sample.z - p.z;
      const side = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw);
      const ahead = dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw);
      if (ahead > dist(p, sample) * 0.8 && p.pitch < -0.185) return "";
      const where = Math.abs(side) > 0.53 ? (side > 0 ? "左边" : "右边") : ahead < 0 ? "身后" : "面前";
      return `${where}的座位上，喜帖印着你的名字`;
    }
    if (p.lightsOut) return `趁熄灯跑过座位   ·   ${seconds}″`;
    const distracted = p.gaze.find(
      (g) => g.until > p.clock && g.focus > p.x + sight && g.x < p.x && g.x > p.x - 9.4,
    );
    if (distracted) return `视线移开了   ·   ${(distracted.until - p.clock).toFixed(1)}″`;
    if (p.train > period - 1.37) return "隧道里传来风声";
    return p.x > 11.7 ? "灯灭时跑过去，或按左键掷币引开视线" : "";
  }
  help(p: Play) {
    if (p.z <= aisleStart) return "沿站台走，从亮绿灯的门上车";
    if (p.z >= aisleEnd) return "";
    if (this.knocks > 0) return "两声，是林雨。往前跑。";
    if (this.closed || p.x < -11.9) return "从列车另一头的门下车";
    if (p.x < 7.4 && p.x > 2.5) return "座位上的喜帖，印着你的名字";
    return "趁车厢熄灯时跑，或用硬币引开视线";
  }
  snapshot(p: Play) {
    if (p.region !== 3) return undefined;
    return {
      stop: this.closed ? "朱村" : chapters[this.chapter],
      album: this.closed ? "closed" : this.near(p) ? "near" : "open",
      seat: sample,
      knocks: this.knocks,
      savedByKnocks: this.savedByKnocks,
      pocket: this.pocket,
      fold: this.fold,
      next: Math.max(0, (p.lightsOut ? crossing : period) - p.train),
    };
  }
  tick(p: Play, dt: number) {
    if (p.region !== 3 || p.z >= 78) {
      p.exposure = 0;
      p.lightsOut = 0;
      return;
    }
    if (
      p.z > boardingDoor.z &&
      p.z < 77.1 &&
      !this.closed &&
      p.train < period - 1.37 &&
      p.train + dt >= period - 1.37
    ) {
      p.sound("passage", { x: p.x - 3, z: 73.1 });
    }
    p.train += dt;
    if (p.train > period) {
      p.train -= period;
      p.sound("train");
    }
    p.lightsOut = Number(p.train < crossing);
    for (const g of p.gaze) if (g.until < p.clock) g.focus = g.x;
    if (this.closed) {
      if (this.fold < 1) {
        this.fold = clamp(this.fold + dt / 0.69);
        if (this.fold === 1) p.sound("phoneTap", sample);
      }
      return;
    }
    if (!insideCarriage(p)) {
      p.exposure = 0;
      return;
    }
    // A first-time player can stop in the doorway and still see the
    // destination change. A runner gets the same beat on crossing the aisle.
    if (!this.chapter && p.z > 73.9 && Math.sin(p.yaw) < -0.67) this.watching += dt;
    const first = p.x < 13.64 || this.watching > 1.47;
    const scene = p.x < -2.52 ? 3 : p.x < 6.46 ? 2 : first ? 1 : 0;
    if (scene > this.chapter) {
      this.chapter = scene;
      this.elapsed = 0;
      const at = { x: [0, 9, 0, -9][scene], z: 76.52 };
      p.sound(scene === 1 ? "glass" : scene === 2 ? "keysJingle" : "chair", at);
    }
    this.elapsed += dt;
    if (this.near(p) && !this.rustled) {
      this.rustled = true;
      p.sound("fabric", sample);
    }
    if (this.knocks > 0) {
      const before = this.knocks;
      this.knocks = Math.max(0, this.knocks - dt);
      if (before > 3.19 && this.knocks <= 3.19) {
        const glass = { x: this.tapX, z: 73.3 };
        p.sound("teaTable", glass);
        if (!p.story.line) p.story.say(p, "signalRide", glass);
      }
    }
    // Two taps were agreed over supper. Only the first near miss of this
    // trip earns a reprieve. Failure or a return to a spare seat cannot
    // continually recharge it.
    let danger = !this.knocks && !p.lightsOut && p.gaze.some((g) => Math.abs(g.focus - p.x) < sight);
    if (danger && p.walk.story.signal && !this.savedByKnocks && p.exposure > 0.49) {
      this.knocks = 3.5;
      this.tapX = p.x - 1.44;
      this.savedByKnocks = true;
      p.exposure = 0;
      p.sound("teaTable", { x: this.tapX, z: 73.3 });
      danger = false;
    }
    if (!danger && Math.abs(Math.abs(p.x) - 4.5) < 1.69) this.pocket = p.x > 0 ? 4.5 : -4.5;
    if (danger && p.exposure === 0) p.sound("alarm");
    p.exposure = clamp(p.exposure + dt * (danger ? 1.24 : -1.9));
    p.warning = p.exposure;
    if (p.exposure >= 1) {
      this.retry = p.walk;
      p.countWake();
      p.mode = "fail";
      p.hurt = 1.52;
      p.sound("caught");
    }
  }
}
