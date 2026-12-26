import { clear, dist, visible, type Point } from "./plan";
import { Walker, facing, ramp } from "./walker";
import type { Play } from "./play";

// A resident comes in from the rain, posts an envelope and takes the
// stairs home. She has a destination even if neither person looks at her.
const mailSlot = { x: -4.382, z: 24.808, y: 1.501 };
const route = [
  { x: -0.81, z: 26.48 },
  { x: -1.54, z: 25.56 },
  { x: -3.83, z: mailSlot.z + 0.106 },
  { x: -1.03, z: 22.73 },
  { x: -0.82, z: 14.65 },
  { x: -5.84, z: 14.52 },
] as const;

export class Resident {
  person = new Walker({ x: -0.64, z: 29.49, yaw: -3.09 });
  leg = 0;
  pause = 0;
  posted = false;
  slot = { ...mailSlot };
  private stop?: Point;

  // If the player stands exactly on a waypoint, use a free spot on the
  // same stretch of pavement. At the depot, pick an actual adjacent slot
  // so the hand and envelope still line up with the cabinet.
  private destination(g: Play, goal: Point) {
    const mailing = this.leg === 2;
    const current = this.stop ?? goal;
    const occupied = (p: Point) => dist(g, p) < 0.67 || dist(g.walk.lin, p) < 0.63;
    if (this.pause || !occupied(current)) return current;
    for (const step of [1, -1, 2, -2]) {
      const alt = mailing
        ? { x: goal.x, z: goal.z + step * 0.789 }
        : { x: goal.x + step * 0.87, z: goal.z };
      if (occupied(alt) || !clear(alt.x, alt.z, 0.26)) continue;
      if (mailing) this.slot.z = alt.z - 0.106;
      this.stop = alt;
      this.person.decision = 0;
      return alt;
    }
    return current;
  }
  get posting() {
    return this.leg === 2 ? this.pause : 0;
  }
  get hand() {
    const t = this.posting;
    return ramp((t - 0.37) / 0.82) * (1 - ramp((t - 1.69) / 0.68));
  }
  get insert() {
    return this.posted ? 1 : ramp((this.posting - 1.17) / 0.52);
  }
  get looking() {
    return this.leg === 0 ? ramp((26.99 - this.person.z) * 1.9) : this.leg === 1 ? 1 : 0;
  }
  tick(g: Play, dt: number) {
    const a = this.person;
    const next = route[this.leg];
    if (!next) {
      a.idle(dt);
      return;
    }
    const goal = this.destination(g, next);
    const near = dist(a, goal);
    if (this.pause || near < 0.035) {
      this.pause += dt;
      const mailing = this.leg === 2;
      const delay = mailing ? 2.72 : this.leg === 0 ? 0.64 : 0;
      if (mailing && !this.posted && this.pause > 1.69) {
        this.posted = true;
        if (dist(a, g) < 7) g.sound("envelope", a);
      }
      if (this.pause < delay) {
        a.idle(dt, mailing ? { x: mailSlot.x, z: goal.z } : undefined);
        return;
      }
      this.leg++;
      this.stop = undefined;
      this.pause = 0;
      a.decision = 0;
      return;
    }
    // Step around somebody standing between the door and the lockers.
    // A stationary player cannot block the interaction with Lin.
    let waypoint: Point = goal;
    for (const other of [g, g.walk.lin]) {
      const gap = dist(a, other);
      if (gap >= 1.23 || gap > near + 0.04) continue;
      const heading = facing(a, goal);
      const dx = Math.sin(heading);
      const dz = Math.cos(heading);
      const offset = (other.x - a.x) * dz - (other.z - a.z) * dx;
      if (Math.abs(offset) > 0.65 || (other.x - a.x) * dx + (other.z - a.z) * dz < 0) continue;
      const side = offset >= 0 ? -1 : 1;
      for (const sign of [side, -side]) {
        const x = other.x + dz * sign * 0.82;
        const z = other.z - dx * sign * 0.82;
        if (clear(x, z, 0.24) && visible(a, { x, z }, 0.21, 0.01)) {
          waypoint = { x, z };
          a.decision = 0;
          break;
        }
      }
      if (waypoint !== goal) break;
    }
    const speed = this.leg === 0 ? 1.22 : this.leg === 2 ? 1.36 : 1.54;
    if (a.approach(waypoint, dt, speed, 0.034, 0.12) && dist(a, g) < 7.5) g.sound("softStep", a);
  }
}
