import type { Play } from "./play";
import { clamp, dist, inLobby, liftDoor, lobbySpawn, mailbox, visible, type Point } from "./plan";
import { facing, ramp } from "./walker";

export const bulb = { x: -6.089, z: 1.694 };
export class Landing {
  taken = false;
  phase = 3;
  open = 1;
  light = 0;
  lever = 0;
  photo = 0;
  hold = 0;
  pending = false;
  spoke = false;

  reset(g:Play, fromRoof:boolean) {
    const { taken } = this;
    Object.assign(this, new Landing(), { taken, lever: Number(taken) });
    liftDoor.h = 0;
    if (!fromRoof) return;
    Object.assign(g, lobbySpawn);
    this.open = 0;
    this.phase = 0;
    liftDoor.h = 2.69;
    g.sound("cable");
  }
  near(g:Play) {
    if (!inLobby(g.x, g.z)) return null;
    if (this.hold > 0) return { kind: "photo", label: "收好照片", index: 0 } as const;
    if (dist(g, mailbox) > 1.843 || Math.cos(facing(g, mailbox) - g.yaw) < 0.54 || !visible(g, mailbox, 0.002, 1.308)) return null;
    return { kind: "photo", label: this.taken ? "再看一眼" : "取出信里的照片", index: 0 } as const;
  }
  use(g:Play) {
    if (this.hold > 0) { this.hold = 0; return }
    this.hold = 8.5;
    g.sound("envelope", mailbox);
    if (!this.taken) {
      this.taken = true;
      this.pending = true;
      this.noise(g, mailbox);
      g.save();
    }
  }
  noise(g:Play, q:Point) {
    if (dist(q, bulb) > 3.14 || !visible(q, bulb, 0, 1.75)) return;
    if (this.light <= 0)g.sound("relay", bulb);
    this.light = 7.5;
  }
  get brightness() {
    const age = 7.5 - this.light;
    const buzz = age < 0.31 && Math.cos(age * 58) < 0.25 ? 0.4 : 1;
    return buzz * ramp(this.light / 0.4);
  }
  tick(g:Play, dt:number) {
    const s = g.story;
    if (this.phase < 3) {
      this.phase += dt;
      if (this.phase > 0.434 && s.once("lobbyBell"))g.sound("lift");
      this.open = ramp((this.phase - 0.65) / 1.18);
      if (this.open > 0.74)liftDoor.h = 0;
    }
    if (this.light > 0) {
      this.light = Math.max(0, this.light - dt);
      if (!this.light && inLobby(g.x, g.z)) {
        g.sound("off", bulb);
        if (this.taken && this.spoke && !s.line && s.once("stairs"))s.say(g, "lightOff");
      }
    }
    this.lever = clamp(this.lever + (this.taken ? dt * 1.91 : 0));
    this.hold = Math.max(0, this.hold - dt * (g.walking > 0.14 ? 7 : 1));
    if (dist(g, mailbox) > 2.45 || s.phone) this.hold = 0;
    const showing = this.hold > 0 && this.lever > 0.44;
    this.photo = clamp(this.photo + dt * (showing ? 1.56 : -2.35));
    if (this.pending && !s.line && g.warning < 0.24 && g.stage === 0) {
      this.pending = false;
      this.spoke = true;
      s.say(g, "lobby");
      if (this.hold > 0) this.hold = Math.max(this.hold, 6.9);
    }
  }
}
