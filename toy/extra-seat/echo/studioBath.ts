import * as T from "three";
import { clamp } from "./plan";
import { studioSink } from "./studioPlan";
import type { Play } from "./play";

export function smooth(u: number) {
  const t = clamp(u);
  return t * t * (3 - 2 * t);
}

// Stop at either end of a stroke. Holding one direction can never
// accidentally complete the whole rinse, even at a very low frame rate.
export class PaperBath {
  engaged = false;
  push = 0;
  passes = 0;
  target = 0;
  tilt = 0;
  lean = 0;
  fraction = 0;
  dry = 0;
  age = 0;
  needed = 4;
  next = 1;
  private stroke = 0;
  get done() {
    return this.passes >= this.needed && this.dry >= 0.98;
  }
  get busy() {
    return this.engaged || this.lean > 0;
  }
  get hint() {
    if (!this.engaged) return "";
    if (this.done) return this.needed === 4 ? "E   把合照翻过去，再拍一张" : "E   收好照片，发给妈妈";
    if (this.passes === this.needed) return "等水面平静下来";
    if (this.push < 0.5) return "浸入显影液";
    return this.next === 1 ? "←   按住 A 向左倾" : "按住 D 向右倾   →";
  }
  start(retake: boolean) {
    this.reset();
    this.needed = retake ? 2 : 4;
    this.next = retake ? -1 : 1;
    this.engaged = true;
  }
  reset() {
    this.engaged = false;
    this.stroke = 0;
    this.push = 0;
    this.passes = 0;
    this.target = 0;
    this.tilt = 0;
    this.lean = 0;
    this.fraction = 0;
    this.dry = 0;
    this.age = 0;
  }
  take() {
    this.engaged = false;
  }
  // Catch a tap even when keydown and keyup fall between animation frames.
  // Set the direction only. The tray still has to rock through the liquid.
  key(code: string) {
    if (!this.engaged || this.passes >= this.needed) return;
    if (code === "KeyA" || code === "ArrowLeft") this.stroke = 1;
    if (code === "KeyD" || code === "ArrowRight") this.stroke = -1;
  }
  mouse(dx: number) {
    if (!dx || !this.engaged || this.passes >= this.needed || this.push <= 0.35) return;
    this.stroke = 0;
    this.target = clamp(this.target - dx * 0.014, -1, 1);
  }
  tick(p: Play, dt: number) {
    this.lean = clamp(this.lean + dt * (this.engaged ? 1.51 : -1.69));
    if (!this.engaged) return;
    this.age += dt;
    this.push = clamp(this.push + dt * 1.65);
    const full = this.passes >= this.needed;
    const left = p.keys.has("KeyA") || p.keys.has("ArrowLeft");
    const right = p.keys.has("KeyD") || p.keys.has("ArrowRight");
    if (full) {
      this.target = 0;
      this.stroke = 0;
    } else {
      if (left !== right) this.stroke = left ? 1 : -1;
      if (this.stroke) {
        this.target = clamp(this.target + this.stroke * dt * 9.3, -1, 1);
        if (this.target === this.stroke) this.stroke = 0;
      }
    }
    this.tilt += (this.target - this.tilt) * (1 - Math.exp(-dt * 8.23));
    if (this.push === 1 && !full && this.tilt * this.next > 0.63) {
      p.sound("studioRipple", studioSink);
      this.passes++;
      this.next *= -1;
    }
    this.fraction += (this.passes / this.needed - this.fraction) * (1 - Math.exp(-dt * 3.57));
    if (full && this.fraction > 0.94) {
      const before = this.done;
      this.dry = clamp(this.dry + dt * 1.41);
      if (!before && this.done) p.sound("done", studioSink);
    }
  }
  aim(camera: T.PerspectiveCamera) {
    if (!this.busy) return;
    const t = smooth(this.lean);
    const v = new T.Vector3(0, 1.935, studioSink.z - 0.188);
    const q = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(v, new T.Vector3(0, 0.994, studioSink.z), new T.Vector3(0, 1, 0)),
    );
    camera.position.lerp(v, t);
    camera.quaternion.slerp(q, t);
    camera.fov += (56 + Math.max(0, 0.868 - camera.aspect) * 55 - camera.fov) * t;
  }
  snapshot() {
    return {
      active: this.engaged,
      passes: this.passes,
      total: this.needed,
      tilt: this.tilt,
      next: this.next,
      progress: this.fraction,
      done: this.done,
    };
  }
}
