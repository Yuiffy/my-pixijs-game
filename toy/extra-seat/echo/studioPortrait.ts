import { currentLook, attire } from "./linWardrobe";
import { clamp } from "./plan";

export type PortraitPose = {
  yaw: number;
  pitch: number;
  tilt: number;
  smile: number;
  blink: number;
  swatch: number;
};
const moods = [
  { smile: -0.34, tilt: 0.012, blink: 0, name: "正经一点" },
  { smile: 0.83, tilt: -0.043, blink: 0, name: "笑一笑" },
  { smile: 1, tilt: 0.169, blink: 1, name: "笑弯了眼" },
];
const hues = ["雾蓝", "米白", "浅杏"];

// This time the sitter decides the moment of exposure. Keep time for
// breathing separate from the camera sequence while the shutter waits.
export class SelfPortrait {
  chosen = 1;
  swatch = 0;
  yaw = 0;
  pitch = 0;
  idle = 0;
  released = false;
  // Clothes picked in the booth only affect this print.
  private localLook?: number;
  private wardrobe = currentLook();
  private mood = moods[1];
  private smile = 0.83;
  private tilt = -0.043;
  private blink = 0;
  private turn = 0;
  private nod = 0;
  get look() {
    if (this.wardrobe !== currentLook()) {
      this.wardrobe = currentLook();
      this.localLook = undefined;
    }
    return this.localLook ?? this.wardrobe;
  }
  get outfit() {
    return attire[this.look].title;
  }
  get title() {
    return this.mood.name;
  }
  get hue() {
    return hues[this.swatch];
  }
  key(code: string) {
    const digit = /^(?:Digit|Numpad)([1-4])$/.exec(code);
    if (digit) {
      this.wardrobe = currentLook();
      this.localLook = Number(digit[1]) - 1;
      return true;
    }
    if (code === "KeyR") {
      this.yaw = 0;
      this.pitch = 0;
      return true;
    }
    if (code === "KeyW" || code === "KeyS") {
      this.swatch = (this.swatch + (code === "KeyW" ? 1 : 2)) % hues.length;
      return true;
    }
    if (code !== "KeyA" && code !== "KeyD") return false;
    this.chosen = (this.chosen + (code === "KeyD" ? 1 : 2)) % moods.length;
    this.mood = moods[this.chosen];
    return true;
  }
  rotate(dx: number, dy: number) {
    this.yaw = clamp(this.yaw - dx * 0.0017, -0.427, 0.427);
    this.pitch = clamp(this.pitch + dy * 0.00129, -0.13, 0.126);
  }
  tick(dt: number, keys: Set<string>) {
    this.idle += dt;
    const axis = (positive: string, negative: string) => Number(keys.has(positive)) - Number(keys.has(negative));
    this.rotate(290 * dt * axis("ArrowRight", "ArrowLeft"), 148 * dt * axis("ArrowDown", "ArrowUp"));
    const speed = 1 - Math.exp(-dt * 11.38);
    this.turn += (this.yaw - this.turn) * speed;
    this.nod += (this.pitch - this.nod) * speed;
    this.smile += (this.mood.smile - this.smile) * speed;
    this.tilt += (this.mood.tilt - this.tilt) * speed;
    this.blink += (this.mood.blink - this.blink) * speed;
  }
  pose(final: boolean): PortraitPose {
    return {
      yaw: final ? this.yaw : this.turn,
      pitch: final ? this.pitch : this.nod,
      tilt: final ? this.mood.tilt : this.tilt,
      smile: final ? this.mood.smile : this.smile,
      blink: final ? this.mood.blink : this.blink,
      swatch: this.swatch,
    };
  }
}
