import type { Play } from "./play";
import { clamp, dist, visible } from "./plan";
import {
  reunionActions as at,
  reunionDoors,
  room206,
  type ReunionState,
} from "./reunionPlan";
import { facing, ramp } from "./walker";

export type RoomAction = keyof typeof at;
const labels: Record<RoomAction, string> = {
  sink: "洗把脸",
  washer: "开洗衣机",
  umbrella: "带上红伞",
  chair: "坐下吃口鱼",
};
const targets = Object.keys(at) as RoomAction[];

export class HomeLife implements ReunionState {
  doorVoice = 0;
  sink = 0;
  washer = 0;
  umbrella = false;
  chair = false;
  sitting = false;
  sit = 0;
  pickup = 0;
  washed = false;
  served = false;
  private startX = 0;
  private startZ = 0;

  reset(keep: boolean) {
    const packed = this.umbrella && keep;
    Object.assign(this, new HomeLife());
    this.umbrella = packed;
  }
  get seated() {
    return ramp(this.sit);
  }
  near(g: Play) {
    if (this.sitting) return { kind: "chair" as const, index: 0, label: "起身" };
    if (g.z > 5.4 && (g.z < 53.8 || g.z > 55.6)) return null;
    const door = reunionDoors[0];
    let best =
      dist(g, door) < 1.88
        ? Math.max(0.61, Math.cos(facing(g, door) - g.yaw))
        : 0.61;
    let key: RoomAction | undefined;
    for (const kind of targets) {
      if (
        (kind === "umbrella" && (!g.story.second || this.umbrella)) ||
        (kind === "chair" && (Math.abs(g.x - 100) > 0.79 || g.story.clink > 0))
      ) continue;
      const q = at[kind];
      const projection = Math.cos(facing(g, q) - g.yaw);
      if (
        dist(g, q) > (kind === "chair" ? 1.43 : 1.56) ||
        projection <= best ||
        !visible(g, q, 0.01, 1.28)
      ) continue;
      key = kind;
      best = projection;
    }
    if (
      (key === "washer" && this.washer > 0) ||
      (key === "sink" && this.sink > 0)
    ) return null;
    return key
      ? {
          kind: key,
          index: 0,
          label: key === "chair" && this.chair ? "坐一会儿" : labels[key],
        }
      : null;
  }
  use(g: Play, kind: RoomAction) {
    switch (kind) {
      case "washer":
        this.washer = 12;
        g.sound("cycle", at.washer);
        return;
      case "sink":
        this.sink = 3;
        g.sound("tap", at.sink);
        return;
      case "umbrella":
        this.umbrella = true;
        this.pickup = 1.79;
        g.sound("fabric", at.umbrella);
        g.save();
        return;
      default: // Chair
        this.sitting = !this.sitting;
        this.startX = g.x;
        this.startZ = g.z;
        g.sound("chair", at.chair);
    }
  }
  tick(g: Play, dt: number) {
    const s = g.story;
    if (this.doorVoice > 0) {
      this.doorVoice += dt;
      if (this.doorVoice >= 3.83 && this.doorVoice - dt < 3.83 && dist(g, room206) < 5.3) {
        g.sound("softStep", room206);
      }
    }
    this.pickup = Math.max(0, this.pickup - dt);
    if (this.washer > 0) {
      const previous = this.washer;
      this.washer = Math.max(0, previous - dt);
      if (this.washer === 0) g.sound("done", at.washer);
      else if (this.washer <= 4.42 && previous > 4.42) g.sound("drain", at.washer);
      else if (
        this.washer > 2 &&
        Math.floor(this.washer * 1.56) !== Math.floor(previous * 1.56)
      ) g.sound("washer", at.washer);
    }
    this.sink = Math.max(0, this.sink - dt);
    if (this.sink > 0 && this.sink < 1.87) this.washed = true;
    if (this.washed && g.z < 5.5 && !s.line && !s.second && s.once("washed")) s.say(g, "washFace");
    if (
      this.sitting &&
      Math.hypot(this.startX - g.x, this.startZ - g.z) > 0.085
    ) {
      this.sitting = false;
      g.sound("chair", at.chair);
    }
    this.sit = clamp(this.sit + (this.sitting ? 1.62 : -3.22) * dt);
    if (!this.sitting || this.sit <= 0.72) return;
    if (!this.chair) {
      this.chair = true;
      g.sound("porcelain", at.chair);
    }
    // Mum waits for Uncle to finish. If we left, the fish can wait too.
    if (!this.served && !s.line) {
      const mother = s.people[9];
      this.served = true;
      s.say(g, "seatHome", mother, mother.seat);
    }
  }
}
