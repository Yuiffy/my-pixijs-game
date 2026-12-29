import type { Play } from "./play";
import { clamp, dist, shifts, visible, type Point } from "./plan";
import {
  cradle,
  blanket,
  quiltApproach,
  cotPath,
  inspection,
  threadLimit,
  icebox,
  oven,
  handoverDoor,
} from "./sidePlan";
import { facing } from "./walker";
import { FamilyVisit, type VisitAction, type VisitSave } from "./insideVisit";

type Activity = "measure" | "meal" | "rabbit";
export type SideSave = {
  measured?: boolean;
  fed?: boolean;
  rested?: boolean;
  visit?: VisitSave;
};
export type Interaction = VisitAction | {
  kind: "extra";
  activity: Activity;
  label: string;
  index: number;
};

export class SideRoutes {
  visit = new FamilyVisit();
  measured = false;
  fed = false;
  rested = false;
  hook = -1;
  slide = 0;
  strain = 0;
  miss = 0;
  lunch: "cold" | "box" | "heating" | "hot" | "serving" | "done" = "cold";
  remaining = 0;
  warm = 0;
  fridge = 0;
  sitting = 0;
  carried = false;
  lullaby = 0;
  tune = 0;
  quiet = 0;
  get tension() {
    return this.strain / threadLimit;
  }
  get measuring() {
    return this.hook >= 0 && !this.measured;
  }
  get lugging() {
    return this.lunch === "box" || this.lunch === "serving";
  }
  get progress() {
    return clamp(this.lullaby / cotPath.length);
  }
  get job() {
    if (this.measuring) return "measure";
    if (this.lunch !== "cold" && !this.fed) return "meal";
    if (this.carried) return "rabbit";
    return "";
  }
  save(): SideSave {
    return { measured: this.measured, fed: this.fed, rested: this.rested, visit: this.visit.save() };
  }
  restore(saved?: SideSave) {
    this.visit.restore(saved?.visit);
    this.measured = !!saved?.measured;
    this.fed = !!saved?.fed;
    this.rested = !!saved?.rested;
    this.reset();
  }
  reset() {
    this.hook = -1;
    this.miss = 0;
    this.strain = 0;
    this.slide = Number(this.measured);
    handoverDoor.h = this.measured ? 0 : 3;
    this.lunch = this.fed ? "done" : "cold";
    this.remaining = 0;
    this.sitting = 0;
    this.warm = 0;
    this.fridge = 0;
    this.carried = false;
    this.lullaby = this.rested ? cotPath.length : 0;
    this.tune = 0;
    this.quiet = 0;
  }
  private canHook(g: Play) {
    return this.measuring && this.strain <= threadLimit && visible(inspection[this.hook], g, 0.025, 1.2);
  }
  nearby(g: Play): Interaction | null {
    const interact = (
      activity: Activity,
      label: string,
      index = 0,
    ): Interaction => ({ kind: "extra", activity, label, index });
    const reach = (q: Point, r = 1.86) => dist(g, q) < r &&
      (dist(g, q) < 0.69 || Math.cos(facing(g, q) - g.yaw) > 0.37) &&
      visible(g, q, 0.02, 1.31);
    if (g.region === 4 && !this.measured) {
      if (this.hook === -1 && reach(inspection[0])) return interact("measure", "拉开卷尺");
      if (this.measuring && reach(inspection[this.hook + 1], 1.22) && this.canHook(g)) return interact(
          "measure",
          `扣到${inspection[this.hook + 1].label}`,
          this.hook + 1,
        );
    }
    if (g.region === 5 && !this.fed) {
      if (this.lunch === "cold" && reach(icebox)) return interact("meal", "取出便当");
      if (this.lunch === "box" && reach(oven)) return interact("meal", "热饭");
      if (this.lunch === "hot" && reach(oven)) return interact("meal", "端走便当");
    }
    if (g.region === 6 && !this.rested) {
      if (!this.carried && reach(cradle)) return interact("rabbit", "抱起布兔");
      if (this.carried && this.progress === 1 && (reach(blanket, 2.28) || reach(quiltApproach, 2.28))) {
        return interact("rabbit", "盖好小被子");
      }
    }
    return this.visit.nearby(g);
  }
  use(g: Play, action: Interaction) {
    if (action.activity === "badge" || action.activity === "drawing" || action.activity === "cup" || action.activity === "portrait") {
      this.visit.use(g, action);
      return;
    }
    if (action.activity === "measure") {
      const q = inspection[action.index];
      if (action.index && (action.index !== this.hook + 1 || !this.canHook(g))) return;
      this.hook = action.index;
      this.strain = dist(g, q);
      this.miss = 0;
      g.sound("tape", q);
      if (this.hook === 0) g.flash("尺上刻了三道记号。", 1.9);
      if (this.hook === inspection.length - 1) {
        this.measured = true;
        g.flash("最后一道，是你七岁那年的身高。", 3.25);
        g.sound("gate", { x: 18, z: 109.1 });
        g.save();
      }
      if (this.hook === 1 && g.hunter.state === "idle") {
        g.hunter.wake(4, 3.2, g);
        g.sound("alarm", g.hunter);
      }
      if (g.hunter.zone === 4) g.hunter.hear(q, false, 24);
    } else if (action.activity === "meal") {
      if (this.lunch === "cold") {
        this.lunch = "box";
        this.fridge = 3.9;
        g.sound("latch", icebox);
      } else if (this.lunch === "box") {
        this.lunch = "heating";
        this.remaining = 6;
        g.sound("microwave", oven);
      } else if (this.lunch === "hot") {
        this.lunch = "serving";
        this.warm = 1;
        g.sound("glass", oven);
        g.story.say(g, "desk");
        g.flash("带回「家里」，趁热吃。", 2.6);
      }
    } else if (this.carried) {
      this.rested = true;
      this.carried = false;
      g.story.say(g, "quilt", blanket);
      g.sound("keepsake", blanket);
      g.save();
    } else {
      this.carried = true;
      this.lullaby = 0;
      this.tune = 0;
      g.story.say(g, "nursery", cradle);
      g.sound("linen", cradle);
    }
  }
  get target(): Point | undefined {
    if (this.measuring) return inspection[this.hook + 1];
    if (this.lunch === "serving") return shifts[0][1];
    if (
      this.lunch === "box" ||
      this.lunch === "hot" ||
      this.lunch === "heating"
    ) return oven;
    if (this.carried) return this.progress < 1 ? cotPath[this.lullaby] : blanket;
    return undefined;
  }
  occupies(room: number, i: number) {
    return (
      this.visit.covers(room, i) ||
      (room === 0 && i === 1 && this.fed) ||
      (room === 1 && i === 2 && this.rested)
    );
  }
  state() {
    return {
      ...this.save(),
      hook: this.hook,
      shadow: this.visit.shadow,
      toast: this.visit.toast,
      answered: this.visit.answer?.seat ?? -1,
      strain: this.strain,
      lunch: this.lunch,
      remaining: this.remaining,
      slide: this.slide,
      carried: this.carried,
      lullaby: this.lullaby,
      progress: this.progress,
      target: this.target,
    };
  }
  private measuringTape(g: Play, dt: number) {
    if (this.measured) {
      this.slide = clamp(this.slide + dt * 0.63);
      if (this.slide > 0.76) handoverDoor.h = 0;
      return;
    }
    if (!this.measuring) return;
    const start = inspection[this.hook];
    this.strain = dist(start, g);
    const snag = !this.canHook(g);
    this.miss = clamp(this.miss + dt * (snag ? 1 : -2));
    if (this.miss >= 0.63 || g.region !== 4 || g.x < 17.67) {
      this.hook = -1;
      this.strain = 0;
      this.miss = 0;
      g.sound("tape", start);
      g.flash("尺带弹回去了，回工具箱再拉一次。", 2.37);
    }
  }
  private meal(g: Play, dt: number) {
    this.fridge = Math.max(0, this.fridge - dt);
    if (this.lunch === "heating") {
      this.remaining = Math.max(0, this.remaining - dt);
      this.warm = clamp(1 - this.remaining / 6);
      if (this.remaining === 0) {
        this.lunch = "hot";
        g.sound("lift", oven);
      }
    }
    if (this.lunch === "serving") {
      const home = shifts[0][1];
      this.sitting = dist(home, g) < 1.39 ? this.sitting + dt : 0;
      if (this.sitting > 0.34) {
        this.lunch = "done";
        this.fed = true;
        g.sound("table", home);
        g.flash("家里的灯没灭。", 2.1);
        g.save();
      }
    }
    if (g.region !== 5 && !this.fed) this.lunch = "cold";
  }
  private rock(g: Play, dt: number) {
    if (!this.carried) return;
    if (g.region !== 6 || g.x < 14.24) {
      this.carried = false;
      this.lullaby = 0;
      g.flash("布兔还在原来的小床上。", 2.13);
      return;
    }
    if (this.progress >= 1) return;
    const current = cotPath[this.lullaby];
    const near = dist(g, current) < 1.34;
    this.quiet = Math.max(0, this.quiet - dt);
    if (near && g.rush < 0.21) {
      this.lullaby++;
      this.tune = 1;
      g.sound(`lullaby${this.lullaby}`, current);
      if (this.progress >= 1) g.flash("它睡着了。", 2.36);
    } else if (near && this.quiet <= 0) {
      this.quiet = 2.3;
      g.flash("慢点，脚下的星星才会亮。", 1.97);
    }
  }
  tick(g: Play, dt: number) {
    this.visit.tick(g, dt);
    this.tune = clamp(this.tune - dt * 0.88);
    this.measuringTape(g, dt);
    this.meal(g, dt);
    this.rock(g, dt);
  }
}
