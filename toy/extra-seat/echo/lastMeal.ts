import type { Play } from "./play";
import type { Phrase } from "./lines";
import { dist, visible, type Point } from "./plan";
import { facing } from "./walker";

export const morningX = [-12, 0, 12];
export const tablePlace = (i: number) => ({ x: morningX[i] + 1.16, z: 176.81 });
export const phonePlace = (i: number) => ({ x: morningX[i] + 1.62, z: 177.33 });
const reply: Phrase[] = ["moveIn", "arrival", "threeBowls"];

export class LastMeal {
  served = 0;
  answered = 0;
  saidThanks = false;
  saidChoice = false;
  spokeToMom = false;
  near(g: Play, i: number) {
    if (i < 0 || this.answered) return null;
    const near = (at: Point) => dist(g, at) < 2.13 &&
      (dist(g, at) < 0.78 || Math.cos(facing(g, at) - g.yaw) > 0.46) &&
      visible(g, at, 0.005, 1.28);
    if (!this.served && near(tablePlace(i))) return { kind: "lay", index: i, label: "添双筷子" } as const;
    if (this.served >= 1.42 && near(phonePlace(i))) return { kind: "call", index: i, label: "给妈回语音" } as const;
    return null;
  }
  set(g: Play, i: number) {
    if (this.served > 0) return;
    this.served = 0.001;
    g.sound("linen", tablePlace(i));
  }
  call(g: Play, i: number) {
    if (!this.served || this.answered > 0) return;
    this.answered = 0.001;
    g.sound("phoneTap", phonePlace(i));
  }
  tick(g: Play, dt: number) {
    if (!this.served) return;
    const i = g.echoes.arrived;
    if (i < 0) return;
    const t = this.served;
    this.served += dt;
    if (this.answered) this.answered += dt;
    for (const k of [0.34, 0.655, 0.965]) {
      if (t < k && this.served >= k) g.sound("porcelain", tablePlace(i));
    }
    if (g.story.line) return;
    if (!this.saidThanks && this.served > 1.1) {
      g.story.say(g, reply[i], i === 2 ? { x: 15.79, z: 174.83 } : undefined);
      this.saidThanks = true;
      return;
    }
    if (this.answered && !this.saidChoice) {
      g.story.say(g, "choice");
      this.saidChoice = true;
      return;
    }
    if (this.saidChoice && !this.spokeToMom) {
      g.story.say(g, "understand");
      this.spokeToMom = true;
    }
  }
  snapshot() {
    return {
      placed: this.served > 0,
      answered: this.answered > 0,
      heard: this.spokeToMom,
    };
  }
}
