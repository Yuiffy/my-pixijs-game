import type { House, Worker } from './house';
import { stairZ } from './loft';
import { clamp, point, range, type Point } from './world';

type Step = { path: Point[]; check: number; pass?: Point; speed: number };

// Helpers walk on the right at narrow openings. Insert merge points only
// when the swept path still fits through the player's actual arrangement.
export class FootTraffic {
  private walkers = new WeakMap<Worker, Step>();
  constructor(private h: House) {}
  private clear(a: Point, b: Point) {
    const n = Math.ceil(range(a, b) / 0.079);
    for (let j = 1; j <= n; j++) if (!this.h.free(a.x + ((b.x - a.x) * j) / n, a.z + ((b.z - a.z) * j) / n)) return false;
    return true;
  }
  private lane(w: Worker, x: number, z: number, span: number) {
    const path = w.route;
    const a = w.actor;
    const end = path[path.length - 1];
    const sign = end.x > x ? 1 : -1;
    if ((end.x - x) * sign < span || (a.x - x) * sign > -span) return;
    const one = point(x - span * sign, z + sign * 0.389);
    const two = point(x + span * sign, z + sign * 0.389);
    let i = 0;
    while (i < path.length && (path[i].x - one.x) * sign < 0) i++;
    let j = i;
    while (j < path.length && (path[j].x - two.x) * sign < 0) j++;
    if (j >= path.length) return;
    // A long shortcut can run as far as the next room. Reconnect the
    // two approaches if a corner or a new chair blocks a straight merge.
    if (!this.h.free(one.x, one.z) || !this.clear(one, two)) return;
    const from = path[i - 1] || a;
    const to = path[j];
    const before = this.clear(from, one) ? [one] : this.h.route(from, one);
    const after = this.clear(two, to) ? [to] : this.h.route(two, to);
    if (
      !before.length ||
      !after.length ||
      range(before[before.length - 1], one) > 0.01 ||
      range(after[after.length - 1], to) > 0.01
    ) return;
    path.splice(i, j - i + 1, ...before, two, ...after);
  }
  progress(w: Worker) {
    const { actor: a, route: path } = w;
    let state = this.walkers.get(w);
    if (!state || state.path !== path) {
      this.lane(w, 17.25, stairZ, 2.83);
      this.lane(w, 5.5, 0, 0.462);
      this.lane(w, -5.5, 0, 0.462);
      state = { path, check: 0, speed: 1 };
      this.walkers.set(w, state);
    }
    if (state.check > this.h.time) return state.speed;
    state.check = this.h.time + 0.069;
    state.speed = 1;
    const target = path[0];
    const distance = range(a, target);
    if (distance < 0.09) return 1;
    const ux = (target.x - a.x) / distance;
    const uz = (target.z - a.z) / distance;
    let side = 0;
    let gap = 1.39;
    const check = (b: Point, goal?: Point, pace = 0) => {
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      if (dx * dx + dz * dz > 2.46) return;
      const along = dx * ux + dz * uz;
      const lateral = dz * ux - dx * uz;
      if (along < 0.003 || along > gap || Math.abs(lateral) > 0.599) return;
      if (goal) {
        const length = Math.max(0.001, range(b, goal));
        const dot = (ux * (goal.x - b.x) + uz * (goal.z - b.z)) / length;
        if (dot > 0.62 && pace > 0.27) {
          // Match the queue's speed. Two actors sharing a destination
          // corridor shouldn't accelerate through one another on a turn.
          const rate = clamp((along - 0.438) * 1.96 + pace * 0.103, 0.12, 1);
          state.speed = Math.min(state.speed, rate);
          return;
        }
        if (Math.abs(dot) < 0.7 && lateral < 0 && along < 0.93) {
          state.speed = Math.min(state.speed, clamp((along - 0.39) * 1.68, 0.15, 1));
          return;
        }
      }
      if (target === state.pass || distance < along + 0.32) return;
      side = lateral;
      gap = along;
    };
    check(this.h.player);
    for (const other of this.h.staff.values()) {
      if (other === w || other.toss) continue;
      const at = (!other.route.length && other.visit?.seat) || other.actor;
      check(at, other.route[0], other.actor.pace);
    }
    if (gap < 1.39) {
      // Commit to a passing side until the detour is complete. This avoids
      // frame-to-frame oscillation when two people meet head on.
      const sign = side > 0.052 ? -1 : 1;
      for (const s of [sign, -sign]) {
        const offset = side + s * 0.655;
        const q = point(a.x + ux * gap - uz * offset, a.z + uz * gap + ux * offset);
        if (!this.clear(a, q) || !this.clear(q, target)) continue;
        if (
          range(this.h.player, q) < 0.49 ||
          Array.from(this.h.staff.values()).some((v) => v !== w && range(v.actor, q) < 0.42)
        ) continue;
        path.unshift(q);
        state.pass = q;
        state.check = this.h.time + 0.193;
        break;
      }
    }
    return state.speed;
  }
}
