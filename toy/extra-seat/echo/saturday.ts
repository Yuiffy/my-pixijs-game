import type { Play } from "./play";
import { clamp, dist, visible } from "./plan";
import { facing } from "./walker";

export type Seats = 1 | 2;
export const casePlace = (i: number) => ({ x: (i - 1) * 12 + 1.38, z: 173.95 });
// The invitation stays open on the film case until the player sends a
// reply. The existing path to breakfast and the window always stays clear.
export class Saturday {
  open = false;
  selected: Seats | null = null;
  sent: Seats | null = null;
  lift = 0;
  second = 1;
  held = 0;
  private pressing = false;
  get sending() { return this.pressing; }
  private offset = 0;
  private hint = 0;
  get nudge() {
    return this.hint > 0;
  }
  near(g: Play, i: number) {
    if (this.open || this.sent || g.story.phone || this.lift > 0) return false;
    const at = casePlace(i);
    const d = dist(g, at);
    return d < 2.19 && Math.cos(facing(g, at) - g.yaw) > (d < 0.92 ? 0.36 : 0.59) && visible(g, at, 0.006, 1.25);
  }
  pickUp(g: Play) {
    if (this.sent || this.open) return;
    this.open = true;
    this.selected = null;
    this.second = 1;
    this.offset = 0;
    this.hint = 0;
    this.release();
    g.keys.clear();
    g.listening = false;
    g.traceTime = 0;
    g.sound("envelope");
  }
  choose(g: Play, count: Seats) {
    if (!this.open || this.pressing) return;
    this.offset = 0;
    if (this.selected === count) return;
    this.selected = count;
    this.hint = 0;
    g.sound("fabric");
  }
  slide(g: Play, delta: number) {
    if (!this.open || this.pressing) return;
    // Dragging farther into the chosen side must not double the distance
    // needed to change your mind on the return stroke.
    this.offset = clamp(this.offset + delta, this.selected === 1 ? 0 : -44, this.selected === 2 ? 0 : 44);
    if (Math.abs(this.offset) >= 44) this.choose(g, this.offset < 0 ? 1 : 2);
  }
  putDown(g: Play) {
    this.open = false;
    this.release();
    g.keys.clear();
    g.sound("fabric");
  }
  press() {
    if (!this.open) return;
    if (this.selected) this.pressing = true;
    else this.hint = 2;
  }
  release() {
    this.pressing = false;
    this.held = 0;
  }
  tick(g: Play, dt: number) {
    this.lift = clamp(this.lift + dt * (this.open ? 2.55 : -2.72));
    this.second = clamp(this.second + dt * (this.selected === 1 ? -3.25 : 3.25));
    this.hint = Math.max(0, this.hint - dt);
    if (this.open && this.pressing && this.selected) {
      this.held = clamp(this.held + dt / 0.71);
      if (this.held >= 1) {
        this.sent = this.selected;
        this.putDown(g);
        g.sound("phoneTap");
        return this.sent;
      }
    }
    return null;
  }
  snapshot() {
    return {
      open: this.open,
      selected: this.selected,
      sent: this.sent,
      held: this.held,
      lift: this.lift,
      second: this.second,
    };
  }
}
