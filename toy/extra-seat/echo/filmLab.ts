import { clamp, dist, type Point } from "./plan";
import type { Play } from "./play";

// Everything except the negative is tiny. The only copy of the player's
// JPEG stays in WalkSave, even when a checkpoint is made mid-development.
type Sheet = "bath" | "held" | "hung";
export type FilmSave = {
  sheet: Sheet;
  passes: number;
  edge: number;
};
export const tray = { x: 0.16, z: 3.62 };
export const clip = { x: 2.31, z: 3.67 };
export const labDoor = { x: -2.38, z: 4.26 };
export const freshRoll = (): FilmSave => ({ sheet: "bath", passes: 0, edge: 0 });
const insideDoor = (x: number) => Math.abs(x - labDoor.x) < 0.66;
const directions = { tray, clip, door: labDoor };
type Place = keyof typeof directions;
const faces = (g: Play, at: Point, reach: number) => {
  const d = dist(g, at);
  const dot = (at.x - g.x) * Math.sin(g.yaw) + (at.z - g.z) * Math.cos(g.yaw);
  return d < reach && (dot > 0.57 * d || d < 0.4);
};

export class FilmLab {
  age = 0;
  sheet: Sheet = "bath";
  visiblePrint = true;
  passes = 0;
  edge = 0;
  lean = 0;
  surge = 0;
  spent = 0;
  seated = false;
  zoom = 0;
  pickedUp = 0;
  onLine = 0;
  alarm = 0;
  light = 0;
  door = 0;
  leaving = 0;
  private mouse = 0;
  private dwell = 0;
  private knock = 0;
  private chime = false;
  private away = 0;
  get needsClipHint() { return this.sheet === "held" && this.away > 2.6 && this.away < 7; }
  private heard = false;
  constructor(g: Play, save: FilmSave) {
    g.x = tray.x;
    g.z = 0;
    g.yaw = 0;
    g.pitch = -0.12;
    if (!Number.isInteger(save.passes) || save.passes < 1 || save.passes > 4) return;
    this.passes = save.passes;
    this.edge = save.edge === -1 ? -1 : 1;
    this.spent = 2;
    if (!this.ready) return;
    if (save.sheet === "held" || save.sheet === "hung") this.sheet = save.sheet;
    if (this.sheet === "held") this.pickedUp = 1;
    if (this.sheet === "hung") {
      this.light = 1;
      // Resume with the print at rest, past the window light and the
      // one-off reflection. Only clipping a fresh print starts that beat.
      this.onLine = 10;
      this.chime = true;
    }
  }
  get ready() { return this.passes === 4; }
  get wet() { return this.sheet === "bath"; }
  get active() { return this.seated || this.zoom > 0 || this.leaving > 0; }
  get developed() { return this.ready && this.spent >= 0.76; }
  get canLift() { return this.visiblePrint && this.seated && this.developed && this.zoom >= 0.95; }
  get stamp(): FilmSave {
    return { sheet: this.sheet, passes: this.passes, edge: this.edge };
  }
  // Keep the shortcut open. Once the player is carrying a wet print,
  // discarding it takes a deliberate action, even when backing through.
  near(g: Play): Place | null {
    if (this.active) return null;
    if (this.sheet === "held" && g.z >= 3.38 && insideDoor(g.x)) return "door";
    if (faces(g, labDoor, 1.98)) return "door";
    if (this.wet && faces(g, tray, 1.95) && g.pitch < 0.38) return "tray";
    if (this.sheet === "held" && faces(g, clip, 2.04) && g.pitch > -1.14) return "clip";
    return null;
  }
  listen(g: Play) {
    const name = this.wet ? "tray" : this.sheet === "held" ? "clip" : "door";
    const target = directions[name];
    const bearing = Math.atan2(target.x - g.x, target.z - g.z) - g.yaw;
    const place = Math.cos(bearing) < -0.7 ? "身后" :
      Math.abs(Math.sin(bearing)) < 0.28 ? "前面" : Math.sin(bearing) > 0 ? "左边" : "右边";
    const source = { tray: "水声", clip: "木夹轻轻磕着窗", door: "楼梯上的脚步声" }[name];
    return `${place}\u3000·\u3000${source}`;
  }
  wind(x: number) {
    if (!this.visiblePrint || !this.seated || this.zoom <= 0.86 || this.ready) return;
    // A deliberate return sweep starts from neutral. The tray itself
    // keeps moving, but the mouse needn't retrace every previous pixel.
    if (Math.abs(x) >= 3 && this.mouse * x < 0) this.mouse = 0;
    this.mouse = clamp(this.mouse + x / 56, -1.2, 1.2);
  }
  private stand(g: Play) {
    // The last sweep belongs to the tray. A key held through the zoom
    // must not become an immediate sidestep or turn on the way back out.
    for (const key of ["KeyA", "KeyD", "ArrowLeft", "ArrowRight"]) g.keys.delete(key);
    this.seated = false;
    this.dwell = 0;
    this.mouse = 0;
    this.away = 0;
  }
  back(g: Play) {
    if (!this.seated) return;
    this.stand(g);
    g.sound("porcelain", tray);
  }
  use(g: Play) {
    if (this.seated) {
      if (!this.canLift) return;
      this.stand(g);
      this.sheet = "held";
      this.pickedUp = 0;
      g.sound("linen", tray);
      g.save();
      return;
    }
    const nearby = this.near(g);
    if (nearby === "tray") {
      this.seated = true;
      this.dwell = 0;
      this.mouse = 0;
      this.away = 0;
      g.sound("tap", tray);
    } else if (nearby === "clip" && this.visiblePrint) {
      this.sheet = "hung";
      this.onLine = 0;
      this.away = 0;
      g.sound("reelTooth", clip);
      g.save();
    } else if (nearby === "door") this.leave(g);
  }
  private leave(g: Play) {
    if (this.leaving) return;
    this.leaving = 0.001;
    g.sound("latch", labDoor);
    g.keys.clear();
    g.listening = false;
  }
  private rock(g: Play, dt: number) {
    if (!this.visiblePrint) return;
    const key = Number(g.keys.has("KeyD") || g.keys.has("ArrowRight")) -
      Number(g.keys.has("KeyA") || g.keys.has("ArrowLeft"));
    const target = this.seated && this.zoom >= 0.86 && !this.ready ? key || this.mouse : 0;
    this.lean += (clamp(target, -1, 1) - this.lean) * clamp(dt * 6.6);
    this.surge += (this.lean - this.surge) * clamp(dt * 4.85);
    this.mouse *= Math.exp(-dt * 1.17);
    // There is no timer. A full reversal counts once. Key repeat, a
    // stationary tray or a return to centre can never complete a print.
    if (!target || this.spent < 0.61 || Math.abs(this.surge) < 0.38 || this.surge * this.edge >= 0.01) {
      this.dwell = 0;
      return;
    }
    this.dwell += dt;
    if (this.dwell < 0.066) return;
    this.edge = Math.sign(this.surge);
    this.dwell = 0;
    this.spent = 0;
    this.passes++;
    g.sound("studioRipple", tray);
    if (this.passes === 2) {
      this.alarm = 3.9;
      this.knock = 0;
    }
    if (this.ready) g.sound("reelStop", tray);
    g.save();
  }
  private move(g: Play, dt: number) {
    const key = (a: string, b: string) => Number(g.keys.has(a)) - Number(g.keys.has(b));
    g.yaw += key("ArrowLeft", "ArrowRight") * dt * (g.listening ? 1.12 : 2.26);
    g.pitch = clamp(g.pitch + key("KeyI", "KeyK") * dt * 1.28, -1.38, 1.36);
    g.low = g.keys.has("KeyC") || g.keys.has("ControlLeft");
    g.sprint = !g.low && !g.listening && (g.keys.has("ShiftLeft") || g.keys.has("ShiftRight"));
    g.eye += ((g.low ? 1.02 : 1.58) - g.eye) * clamp(dt * 10);
    const f = clamp(key("KeyW", "KeyS") + key("ArrowUp", "ArrowDown"), -1, 1);
    const r = key("KeyA", "KeyD");
    const pace = g.low ? 1.27 : g.sprint ? 4.65 : g.listening ? 1.56 : 2.67;
    const d = (dt * pace) / Math.max(1, Math.hypot(r, f));
    const { x, z } = g;
    const nx = clamp(x + d * (f * Math.sin(g.yaw) + r * Math.cos(g.yaw)), -3.09, 2.98);
    const nz = z + d * (f * Math.cos(g.yaw) - r * Math.sin(g.yaw));
    if (z <= 2.94 || insideDoor(nx)) g.x = nx;
    const sill = this.sheet === "held" ? 3.49 : 4.15;
    g.z = clamp(nz, -0.82, insideDoor(g.x) ? sill : 2.94);
    const walked = Math.hypot(g.x - x, g.z - z);
    g.walking += (Number(walked > 0.001) - g.walking) * clamp(dt * 12);
    g.stride += walked;
    g.laststep += walked;
    if (g.laststep > 1.04) {
      g.laststep = 0;
      if (!g.low) g.sound("softStep");
    }
    if (g.z > 4.02) this.leave(g);
  }
  tick(g: Play, dt: number) {
    this.age += dt;
    this.spent += dt;
    this.away += dt;
    if (g.listening) this.heard = true;
    g.focus += (Number(g.listening) - g.focus) * clamp(10 * dt);
    if (this.leaving) {
      if (this.sheet === "held" && this.leaving < 0.336 && this.leaving + dt >= 0.336) g.sound("linen", labDoor);
      this.leaving += dt;
      if (this.leaving > 0.9) {
        g.keptPrint = this.sheet === "hung";
        g.reset();
        if (g.keptPrint) g.side.visit.paperEcho = 2.35;
        g.sound("glass");
        g.save();
        return;
      }
    }
    if (this.seated && (g.keys.has("KeyS") || g.keys.has("ArrowDown"))) this.back(g);
    this.zoom = clamp(this.zoom + dt * (this.seated ? 1.64 : -1.91));
    if (this.active) g.walking = 0;
    else this.move(g, dt);
    this.rock(g, dt);
    if (this.alarm > 0) {
      this.alarm = Math.max(0, this.alarm - dt);
      if (this.knock < 3 && 3.9 - this.alarm >= 0.19 + this.knock * 0.31) {
        g.sound("cafeKnock", labDoor);
        this.knock++;
      }
    }
    if (this.sheet === "held") this.pickedUp = clamp(this.pickedUp + dt * 1.56);
    if (this.sheet === "hung") {
      this.onLine += dt;
      this.light = clamp((this.onLine - 0.22) / 2.6);
      if (!this.chime && this.onLine > 1.42) {
        this.chime = true;
        g.sound(g.walk.story.signal ? "answerTea" : "dockHorn", clip);
      }
    }
    this.door = clamp(this.door + dt * (this.leaving ? 2.49 : -1.51));
  }
  get lost() { return this.away > 10 && this.away < 15 && !this.heard; }
  snapshot(g: Play) {
    return {
      ...this.stamp,
      near: this.near(g),
      age: this.age,
      close: this.seated,
      zoom: this.zoom,
      lean: this.lean,
      warm: this.light,
      developed: this.developed,
      canLift: this.canLift,
      visiblePrint: this.visiblePrint,
      leaving: this.leaving,
      paper: !g.walk.story.photo ? "river" : g.walk.story.print ? "own" : "station",
    };
  }
}
