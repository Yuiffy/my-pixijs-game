import type { Play } from "./play";
import { block, clamp, dist, type Point } from "./plan";
import { facing, ramp } from "./walker";
import { exitZ } from "./afterHours";
import type { Phrase } from "./lines";

export const shore = 380;
export const projection = { x: shore, z: 17.3, y: 4.12, w: 9.6, h: 5.4 };
export const lamp = { x: shore + 0.43, z: 8.61 };
export const bench = { x: shore, z: 8.2 };
export const pierExit = { x: shore, z: exitZ };
export const spliceTargets = [
  { x: 0.406, y: 0.367 },
  { x: 0.61, y: 0.636 },
];
export const lengthOfFilm = 24;

const gate = block(shore - 1.71, shore + 1.71, 24.416, 24.62, 3.24, "wharfGate");
export function wharfBounds() {
  const wall = (x: number, z: number, w: number, d: number, h: number) => block(shore + x - w / 2, shore + x + w / 2, z - d / 2, z + d / 2, h, "wharf");
  wall(0, -0.63, 3.91, 0.25, 3.83);
  for (const s of [-1, 1]) {
    wall(s * 1.806, 1.164, 0.16, 3.71, 2.93);
    wall(s * 5.315, 3, 7.21, 0.168, 1.07);
    wall(s * 8.93, 13.7, 0.19, 21.63, 1.07);
    wall(s * 5.34, 24.57, 7.44, 0.2, 2.75);
    wall(s * 1.754, 25.68, 0.22, 2.74, 3.08);
    for (const z of [10.4, 12.25, 14.1]) wall(s * 3.36, z, 3.61, 0.94, 1.43);
    for (const z of [4.77, 20.62]) wall(s * 7.22, z, 2.21, 0.82, 1.18);
    wall(5.04 * s, 17.34, 0.39, 1.8, 7.5);
  }
  wall(0, 8.2, 1.92, 1.18, 1.725);
  wall(0, 17.346, 10.02, 0.523, 7.17);
}
// Position in the cone of the projector. None of this belongs in a save.
export type WharfShadow = { x: number; top: number; zoom: number; seat: number; light: number };
export type WharfSave = { joined: number; shown: boolean; stayed: boolean };
export class Wharf {
  active = false;
  joined = 0;
  shown = false;
  stayed = false;
  age = 0;
  mode: "wait" | "repair" | "running" | "after" = "wait";
  reel = 0;
  light = 0;
  speed = 0;
  open = 0;
  beat = 0;
  tries = 0;
  glint = 0;
  readonly shadow: WharfShadow = { x: 0, top: 1, zoom: 0, seat: 0, light: 0 };
  private still = 0;
  private benchSpoken = false;
  private soundAt = 0;
  private say: Phrase[] = [];
  aim = { x: 0.5, y: 0.37 };
  error = 0.6;
  get progress() {
    return clamp(this.reel / lengthOfFilm);
  }
  get fixing() {
    return this.mode === "repair";
  }
  get ready() {
    return this.fixing && this.beat > 0.27 && this.error < 0.038 + Math.min(0.046, this.tries * 0.008);
  }
  get target() {
    return spliceTargets[Math.min(this.joined, 1)];
  }
  get running() {
    return this.mode === "running";
  }
  save(): WharfSave | undefined {
    return this.active ? { joined: this.joined, shown: this.shown, stayed: this.stayed } : undefined;
  }
  restore(data: WharfSave | undefined, valid: boolean) {
    this.active = valid && !!data;
    this.joined = clamp(Math.floor(data?.joined || 0), 0, 2);
    this.shown = this.joined === 2 && !!data?.shown;
    this.stayed = this.shown && !!data?.stayed;
    this.reset();
  }
  reset() {
    this.mode = this.shown ? "after" : this.joined === 2 ? "running" : this.joined ? "repair" : "wait";
    this.age = 0;
    this.reel = 0;
    this.resetAudience();
    this.speed = 0;
    this.beat = 0;
    this.tries = 0;
    this.glint = 0;
    this.open = this.shown ? 1 : 0;
    this.light = this.shown ? 0.51 : 0;
    this.soundAt = 0;
    this.say = [];
    this.error = 0.6;
    gate.h = this.shown ? 0 : 3.34;
  }
  get guiding() {
    return this.mode === "wait" || this.fixing;
  }
  close(g: Point) {
    return dist(g, bench) < 3.32 && g.z < 9.32;
  }
  private align(g: Play) {
    const d = projection.z - g.z;
    const cos = Math.cos(g.yaw);
    if (d < 0.6 || cos < 0.31) {
      this.aim = { x: -0.5, y: 0.5 };
      this.error = 1;
      return;
    }
    const x = 0.5 - (g.x - shore + Math.tan(g.yaw) * d) / projection.w;
    const y = 0.5 + (g.eye + (d * Math.tan(g.pitch)) / cos - projection.y) / projection.h;
    this.aim = { x: clamp(x, -0.4, 1.4), y: clamp(y, -0.4, 1.4) };
    this.error = Math.hypot((x - this.target.x) * 1.46, y - this.target.y);
  }
  near(g: Play) {
    if (g.story.phone || !this.close(g)) return "";
    if (this.mode === "wait") return "把旧片装上去";
    if (this.fixing) return this.ready ? "压下接片杆" : "抬头对齐银幕上的断口";
    if (this.mode === "after") return "再放一遍";
    return "";
  }
  use(g: Play) {
    if (!this.active || !this.close(g) || g.story.phone) return;
    if (this.mode === "wait") {
      this.mode = "repair";
      this.beat = 0;
      this.say.push("shoreOpen");
      this.align(g);
      g.sound("latch", bench);
    } else if (this.fixing && this.beat > 0.27) {
      this.align(g);
      if (!this.ready) {
        g.sound("reelTooth", bench);
        this.tries++;
        return;
      }
      this.joined++;
      this.tries = 0;
      this.beat = 0;
      g.sound("reelStop", bench);
      this.glint = 1;
      if (this.joined === 2) this.run(g);
      else this.align(g);
      g.save();
    } else if (this.mode === "after") this.run(g);
  }
  private run(g: Play) {
    this.mode = "running";
    this.reel = 0;
    this.resetAudience();
    this.beat = 0;
    this.say = [];
    g.sound("relay", lamp);
  }
  private audio(g: Play, dt: number) {
    this.soundAt -= dt;
    if (this.speed > 0.15 && this.soundAt < 0) {
      this.soundAt = 0.45 / this.speed;
      g.sound("throwFilm", lamp);
    }
    if (!this.say.length || g.story.line || g.story.phone) return;
    const id = this.say.shift()!;
    const listener =
      id === "shoreWatch"
        ? { x: shore + 2.56, z: 10.42 }
        : id === "shoreAnswer"
          ? { x: shore - 2.46, z: 12.26 }
          : undefined;
    g.story.say(g, id, listener);
  }
  private resetAudience() {
    this.still = 0;
    this.benchSpoken = false;
    this.shadow.seat = 0;
    this.shadow.light = 0;
    this.shadow.zoom = 0;
  }
  private audience(g: Play, dt: number) {
    const view = this.shadow;
    const inRows = g.z >= 9.32 && g.z < 14.75 && Math.abs(g.x - shore) < 5.28;
    const elevation = Math.atan2(projection.y - g.eye, dist(g, projection));
    const watching = !g.story.phone && g.walking < 0.22 && Math.abs(g.pitch - elevation) < 0.87 &&
      Math.cos(facing(g, projection) - g.yaw) > 0.46;
    this.still = watching && (this.close(g) || inRows) ? this.still + dt : 0;

    // Project the top of the player's head from the actual lens. Ducking
    // under the beam or passing the outside of the seats clears the screen.
    const zoom = (projection.z - lamp.z) / Math.max(1.85, g.z - lamp.z);
    view.x = 0.5 - (lamp.x - shore + (g.x - lamp.x) * zoom) / projection.w;
    view.top = 0.5 + (projection.y - 1.26 - (g.eye + 0.12 - 1.26) * zoom) / projection.h;
    view.zoom = g.z > 9.04 && g.z < 15.8 ? zoom : 0;
    view.light = clamp(view.light + (inRows ? 3.5 : -2.5) * dt);

    // The empty stool is in the last shot. Once the shadow takes a seat,
    // let it finish the gesture even if the player has started moving again.
    if (view.seat > 0 || (this.reel > 18.87 && inRows && this.still >= 0.55 &&
        view.top < 0.985 && view.x > -0.06 && view.x < 1.06)) view.seat = clamp(view.seat + dt / 1.69);

    // Never carry this thought out to the exit in a queue behind the phone.
    if (!this.stayed && !this.benchSpoken && this.reel >= 20.82 && this.reel < lengthOfFilm &&
        this.still >= 0.38 && !g.story.line && !this.say.length) {
      this.say.push("shoreBench");
      this.benchSpoken = true;
    }
  }
  private watch(g: Play, dt: number) {
    const last = this.reel;
    this.reel += dt;
    const at = (t: number) => last < t && this.reel >= t;
    if (at(0.56)) g.sound("dockHorn", projection);
    if (at(2.39) && !this.stayed) this.say.push("shoreWatch", "shoreAnswer");
    // A phone opened during the harbour shot may hide the whole scene.
    // Finish an exchange already in progress, but don't start it over supper.
    if (at(8.67) && this.say[0] === "shoreWatch") this.say.length = 0;
    if (at(12.5) && this.say[0] === "shoreAnswer") this.say.shift();
    if (at(10.66)) g.sound("teaFall", projection);
    if (at(13.6) || at(17.79)) g.sound("porcelain", projection);
    if (at(19.63)) g.sound("dockAir");
    this.audience(g, dt);
    if (at(8.22) && !this.shown) {
      this.shown = true;
      g.sound("gate", pierExit);
      g.save();
    }
    if (this.reel >= lengthOfFilm) {
      this.mode = "after";
      this.stayed = true;
      this.beat = 0;
      g.sound("reelStop", bench);
      g.save();
    }
  }
  step(g: Play, dt: number) {
    this.age += dt;
    this.beat += dt;
    this.glint = Math.max(0, this.glint - 3.46 * dt);
    if (this.fixing) this.align(g);
    if (this.running) this.watch(g, dt);
    const spin = this.running ? 1 : this.fixing ? 0.21 : 0;
    this.speed += (spin - this.speed) * clamp(dt * 3.27);
    const bright = this.mode === "wait" ? 0.03 : this.mode === "after" ? 0.54 : 1;
    this.light += (bright - this.light) * clamp(dt * 4.5);
    if (this.shown) this.open = clamp(this.open + dt * 0.69);
    gate.h = this.open > 0.81 ? 0 : 3.34;
    this.audio(g, dt);
    return this.shown && g.z >= exitZ;
  }
  get opened() {
    return ramp(this.open);
  }
  summary(g: Play) {
    return {
      mode: this.mode,
      joined: this.joined,
      seen: this.shown,
      stayed: this.stayed,
      time: this.reel,
      light: this.light,
      open: this.open,
      where: this.near(g),
      aim: this.aim,
      aligned: this.ready,
    };
  }
}
