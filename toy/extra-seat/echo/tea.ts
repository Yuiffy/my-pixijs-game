import type { Play } from "./play";
import { clamp } from "./plan";
import { ramp } from "./walker";

// A knock from the other place setting answers Lin's thanks. All sounds
// have a visible counterpart. Leaving early is always allowed.
export class Tea {
  poured = 0;
  echoed = 0;
  turned = 0;
  private thanks = 0;
  sent = false;
  pressed = false;
  private first = -8;
  touch = 0;
  together = 0;
  constructor(private readonly returning = false) {
    if (!returning) return;
    // The cup stayed upside down. Lin can repeat her two taps without
    // pouring again, moving the empty chair or replaying the conversation.
    this.poured = 5;
    this.turned = 1.25;
    this.thanks = 1.86;
    this.pressed = true;
    this.sent = true;
  }
  get replyHand() {
    return ramp((this.together - 0.147) * 3.1) * (1 - ramp((this.together - 1.64) * 2.05));
  }
  get delighted() {
    return ramp((this.together - 0.142) * 3.06) * (1 - ramp((this.together - 2.46) * 0.82));
  }
  get responding() {
    return this.turned > 1.44 && this.thanks > 3.38 && !this.together;
  }
  get beat() {
    return Math.max(
      0,
      1 - Math.abs(this.together - 0.833) * 6.8,
      1 - Math.abs(this.together - 1.143) * 6.8,
    );
  }
  get threat() {
    return ramp((this.echoed - 0.23) * 1.9) * (1 - ramp(this.turned * 1.21));
  }
  get reply() {
    const raised = ramp((this.thanks - 1.86) * 3.25) * (1 - ramp((this.thanks - 3.93) * 2.16));
    return Math.max(this.replyHand, raised);
  }
  get tap() {
    const t = this.thanks;
    return Math.max(this.beat, 1 - Math.abs(t - 2.77) * 6.8, 1 - Math.abs(t - 3.08) * 6.8);
  }
  get waiting() {
    return this.echoed > 1.12 && !this.turned;
  }
  aim(g: Play) {
    // Aim from the actual chair, not from the standing/walking collider.
    const s = g.walk.seatSide;
    const target = Math.atan2(-0.944 * s + 0.148 * s, -0.35 * s);
    return Math.cos(target - g.yaw) > 0.914 && g.pitch < -0.142 && g.pitch > -1.088;
  }
  hint(g: Play) {
    if (g.story.phone || !g.walk.sitDown) return "";
    const w = g.walk;
    if (this.responding) return this.poured - this.first < 1.65 ? "左键　再叩一下" : "左键　回叩两下";
    if (this.returning && this.thanks >= 2.77 && this.thanks <= 3.38) return this.thanks < 3.08 ? "笃" : "笃　笃";
    if (this.together > 0.676 && this.together < 1.55) return this.together < 1.143 ? "笃" : "笃　笃";
    if (w.story.tea) return "";
    if (this.waiting) return this.aim(g) ? "左键　把第三只杯子倒扣" : "看向空位上那只动了的茶杯";
    if (this.echoed > 0) return "笃　笃　笃";
    if (this.reply > 0.58) return "笃　笃";
    if (w.seatedGirl > 0.76 && !this.poured) return "左键　给林雨添茶";
    return "";
  }
  act(g: Play) {
    if (g.story.phone || !g.walk.sitDown || g.walk.seatedGirl < 0.76) return;
    if (this.responding) {
      const interval = this.poured - this.first;
      if (interval < 0.092) return;
      this.first = this.poured;
      this.touch = 0.001;
      g.sound("teaTable", g.walk.chair);
      if (interval <= 1.65) {
        this.together = 0.001;
        g.walk.story.signal = true;
        g.walk.story.reply = "signalTwo";
        g.save();
      }
      return;
    }
    if (g.walk.story.tea) return;
    if (!this.poured) {
      this.poured = 0.001;
      this.thanks = this.poured;
      g.sound("porcelain", g.walk.chair);
    } else if (this.waiting && this.aim(g)) {
      this.turned = 0.001;
      g.walk.story.tea = true;
      g.sound("fabric", g.walk.chair);
      g.save();
    }
  }
  tick(g: Play, dt: number) {
    const w = g.walk;
    if (!w.sitDown || g.story.phone || !this.poured) return;
    if (this.returning && w.seatedGirl < 0.76) return;
    const before = this.thanks;
    this.poured += dt;
    this.thanks += dt;
    const crossed = (t: number) => before < t && this.thanks >= t;
    if (crossed(0.91)) g.sound("pourTea", w.chair);
    if (crossed(2.77) || crossed(3.08)) g.sound("teaTable", w.opposite);
    if (!this.turned && this.poured > 3.82 && !this.echoed && g.story.eventFlags.has("onion")) {
      this.echoed = 0.001;
      g.sound("chair", { x: 10.36, z: 39.34 - w.seatSide });
    }
    if (this.echoed) {
      const t = this.echoed;
      this.echoed += dt;
      for (const hit of [0.37, 0.68, 1.01]) {
        if (t < hit && this.echoed >= hit) g.sound("answerTea", { x: 10.36, z: 39.34 - w.seatSide * 0.67 });
      }
      if (this.echoed > 1.14 && !g.story.line && g.story.once("teaTwice")) g.story.say(g, "teaTwice", w.opposite);
    }
    if (this.touch > 0) this.touch += dt;
    if (this.together > 0) {
      const age = this.together;
      this.together += dt;
      if ((age < 0.833 && this.together >= 0.833) || (age < 1.143 && this.together >= 1.143)) g.sound("teaTable", w.opposite);
    }
    if (this.turned) {
      const t = this.turned;
      this.turned += dt;
      if (t < 0.83 && this.turned >= 0.83) g.sound("glass", w.chair);
      if (this.turned > 0.58 && !g.story.line && !this.pressed) {
        this.pressed = true;
        g.story.say(g, "teaTwo");
      } else if (this.pressed && w.story.reply === "signalTwo" && this.together > 1.23 && !g.story.line) {
        this.sent = true;
        g.story.say(g, "signalTwo", w.opposite);
      } else if (this.pressed && !this.sent && !this.together && !g.story.line) {
        this.sent = true;
        g.story.say(g, "teaLaugh", w.opposite);
      }
    }
  }
  snapshot(g: Play) {
    return {
      served: !!g.walk.story.tea,
      touch: this.touch,
      together: this.together,
      signal: !!g.walk.story.signal,
      poured: this.poured,
      echoed: this.echoed,
      turned: this.turned,
      threat: clamp(this.threat),
      aiming: this.waiting && this.aim(g),
      action: this.hint(g),
    };
  }
}
