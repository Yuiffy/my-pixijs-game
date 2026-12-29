import type { Play } from "./play";
import { block, clamp, clear, dist, visible, type Point } from "./plan";
import { facing, ramp, turn, type Walker } from "./walker";

export const shutters = [
  { x: 224.65, z: 59.15 },
  { x: 215.35, z: 64.45 },
  { x: 224.65, z: 70.28 },
].map((q) => ({
  ...q,
  box: block(
    q.x - 2.77,
    q.x + 2.77,
    q.z - 0.085,
    q.z + 0.085,
    0,
    "lobbyShutter",
  ),
}));
const fresh = () => shutters.map(() => ({
    armed: false,
    used: false,
    closed: 0,
    bang: 0,
    elapsed: 0,
  }));

// The last figure is heading for an object on the floor. It has to land
// somewhere her hands can reach, even when we approach around the table.
export class LastFlight {
  from = { x: 220, y: 1.25, z: 55, yaw: 0, pitch: 0 };
  dropped: Point = { x: 220, z: 55 };
  along = 0;
  crouch = 0;
  hasIt = false;
  release = 0;
  rattle = false;
  called = false;
  gates = fresh();
  reset() {
    shutters.forEach((q) => {
      q.box.h = 0;
    });
    Object.assign(this, new LastFlight());
  }
  drop(g: Play) {
    const { yaw, pitch } = g;
    const origin = {
      x: g.x - 0.286 * Math.cos(yaw) + 0.48 * Math.sin(yaw),
      y: g.y - 0.226 + 0.342 * Math.sin(pitch),
      z: g.z + 0.286 * Math.sin(yaw) + 0.48 * Math.cos(yaw),
      yaw,
      pitch,
    };
    this.from = origin;
    this.dropped = { x: g.x, z: g.z };
    // Try the direction of travel, then roll sideways if the table is in the way.
    for (const delta of [0.22, -0.52, 0.69, -1.11, 1.11, -1.82, 1.82, Math.PI]) {
      const a = yaw + delta;
      const grip = {
        x: origin.x + 1.893 * Math.sin(a),
        z: origin.z + 1.893 * Math.cos(a),
      };
      if (!clear(grip.x, grip.z, 0.33) || !visible(g, grip, 0.08, 0.13)) continue;
      this.dropped = grip;
      break;
    }
    // The ferrule should point along the floor, clear of chair legs.
    this.along = yaw;
    for (let i = 0; i < 18; i++) {
      const angle = yaw + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 9;
      const tip = {
        x: this.dropped.x + 0.95 * Math.sin(angle),
        z: this.dropped.z + 0.95 * Math.cos(angle),
      };
      if (!visible(this.dropped, tip, 0.106, 0.1)) continue;
      this.along = angle;
      break;
    }
  }
  near(g: Play) {
    return shutters.findIndex(
      (q, i) => !this.gates[i].armed &&
        !this.gates[i].used &&
        Math.abs(q.x - g.x) < 2.78 &&
        g.z > q.z - 2.28 &&
        g.z < q.z + 1.71 &&
        g.story.woman.z < q.z - 0.52,
    );
  }
  arm(g: Play, i: number) {
    if (this.near(g) !== i) return;
    this.gates[i].armed = true;
    g.sound("relay", shutters[i]);
  }
  get landingTime() {
    return Math.sqrt((2 * (this.from.y - 0.091)) / 9.8);
  }
  get reach() {
    return ramp(this.crouch / 0.465) * ramp((1.057 - this.crouch) / 0.51);
  }
  get grip() {
    return this.hasIt ? ramp((this.crouch - 0.39) / 0.24) : 0;
  }
  private obstacles(g: Play, runner: Walker, dt: number) {
    let blockAt: Point | undefined;
    this.gates.forEach((door, i) => {
      const q = shutters[i];
      if (door.armed && g.z > q.z + 0.56 && runner.z < q.z - 0.48) {
        door.armed = false;
        door.used = true;
        runner.decision = 0;
        g.sound("curtain", q);
      }
      if (!door.used) return;
      door.elapsed += dt;
      if (door.bang > 0) door.bang += dt;
      if (
        door.bang === 0 &&
        runner.z > q.z - 1.04 &&
        Math.abs(runner.x - q.x) < 2.74
      ) {
        door.bang = 0.001;
        g.sound("ram", q);
      }
      // Break away promptly if the player turns back. No door may trap an
      // actor in its track or lock them in separate rooms after the reveal.
      const was = q.box.h > 0;
      if (g.z < q.z + 0.4 && door.elapsed < 5.4) door.elapsed = 5.4;
      const down = door.bang < 0.87 && door.elapsed < 5.4;
      door.closed = clamp(door.closed + (down ? dt * 2.48 : -dt * 2.64));
      if (down || door.closed > 0.34) {
        q.box.h = 3.1;
        if (!blockAt && runner.z < q.z) {
          blockAt = {
            x: clamp(runner.x, q.x - 2.09, q.x + 2.09),
            z: q.z - 0.56,
          };
        }
      } else {
        q.box.h = 0;
        if (was) runner.decision = 0;
      }
    });
    return blockAt;
  }
  tick(g: Play, dt: number) {
    const s = g.story;
    const t = s.chaseTime;
    const w = s.woman;
    const target = this.obstacles(g, w, dt);
    if (!this.rattle && t >= this.landingTime) {
      this.rattle = true;
      g.sound("dropped", this.dropped);
    }
    if (t < 1.36) {
      w.idle(dt, g);
      return false;
    }
    if (!s.line && s.once("chase")) s.say(g, "chase", w);
    if (
      this.crouch === 0 &&
      (dist(w, this.dropped) > 0.516 || !visible(w, this.dropped, 0.06, 0.18))
    ) {
      if (w.approach(this.dropped, dt, 3.15, 0.39, 0.16, 0.14)) g.sound("pursuit", w);
      return false;
    }
    if (this.crouch < 1.057) {
      this.crouch += dt;
      w.idle(dt);
      w.yaw = turn(w.yaw, facing(w, this.dropped) + 0.67, dt, 15);
      if (!this.hasIt && this.crouch > 0.39) {
        this.hasIt = true;
        w.decision = 0;
        g.sound("fabric", w);
      }
      return false;
    }
    this.release += dt;
    const speed = 2.59 + 4.68 * ramp((this.release - 1.45) / 8.72);
    if (w.approach(target || g, dt, speed, target ? 0.18 : 1.09, 0.14, 0.31)) g.sound("pursuit", w);
    if (!this.called && this.release > 2.54 && dist(w, g) > 5.8 && !s.line) {
      s.say(g, "running", w);
      this.called = true;
    }
    return !target && dist(g, w) < 1.51 && visible(g, w, 0.06, 0.31);
  }
}
