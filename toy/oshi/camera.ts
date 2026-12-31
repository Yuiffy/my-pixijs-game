import { datum, inland } from './relief';
import { riverTrace } from './river-trace';
import type { Game } from './game';
import type { framing } from './counter';
import { hasConcourseCeiling, concourseHeight } from './concourse-plan';
import { flights, shafts, slope, shaftHalfWidth } from './underground-plan';
import { Point, clamp, delta, eye, move, point, range, solids, trace } from './world';
import { gravity } from './jump';
import { lockTurnRate } from './lock-turn';

// The street renderer adds these above the walkable tree beds, bridge and gates.
// Keep them out of the combat/nav mesh. Only the camera needs the extra clearance.
const props = solids.filter((s) => s.type === 'tree').map(({ x, z, y }) => ({
  x: x - 0.1, z, y: y + 0.68, w: 0.46, d: 0.42, h: 3,
}));
props.push({ x: -88, z: 115, y: 5.84, w: 8.6, d: 0.36, h: 2.4 });
for (const x of [-16.35, 16.35]) for (const z of [-2.33, 2.33]) props.push({ x, z, y: 4.48, w: 13.3, d: 0.09, h: 1.02 });
// The print shop has two active frontages. Both the sign and the exhibition
// lights project far enough past the wall to hide the player on an orbit.
for (const { type, x, z, w, d, y } of solids) {
  if (type === 'printHouse') {
    for (const [dx, dz] of [[0, 1], [-1, 0]]) {
      const width = dx ? d : w;
      const step = width / 3;
      const face = (u: number, base: number, length: number, height: number, depth: number) => {
        props.push({
          x: x + dz * u + dx * ((w + depth) / 2),
          z: z - dx * u + dz * ((d + depth) / 2),
          y: y + base,
          w: dx ? depth : length,
          d: dz ? depth : length,
          h: height,
        });
      };
      face(0, 0, width + 0.43, 9.35, 0.31);
      face(0, 3.61 - step * 0.285, step * 1.39, step * 0.57, 0.57);
      for (const u of [-step, step]) face(u, 2.98, step * 0.615, 0.39, 1.01);
    }
  }
  if (type === 'oldRow' && x >= 124 && x < 150 && z > 32 && z < 39) {
    const wall = z - d / 2;
    props.push({ x, z: wall - 0.63, y: y + 3.54, w: w + 0.08, h: 0.83, d: 1.3 });
    const span = w / Math.round(w / 3.85);
    for (const bay of x < 135 ? [0, 2] : [0, 1]) {
      const at = x + w / 2 - (bay + 0.581) * span;
      props.push({ x: at, z: wall - 0.894, y: y + 2.77, w: 0.56, h: 0.81, d: 0.56 });
    }
  }
}
for (const { x, z, dx, dz, apron } of shafts) {
  if (apron) {
    props.push({ x: x + dx * 2.5, z: z + dz * 2.5, y: 3.35, w: dx ? 5.56 : 5.05, d: dz ? 5.56 : 5.05, h: 0.65 });
    props.push({ x: apron.x, z: apron.z, y: -3.32, w: shaftHalfWidth * 2, d: shaftHalfWidth * 2, h: 0.32 });
    for (const k of [-shaftHalfWidth, shaftHalfWidth]) props.push({
      x: x + dx * 4.94 + dz * k, z: z + dz * 4.94 - dx * k, y: 1.04, w: 0.23, d: 0.23, h: 2.7,
    });
  }
  // The top stair is open to the street. From the B1 corridor behind it
  // the camera can enter the stair void without crossing the sloping plane.
  props.push({
    x: x + dx * 0.15,
    z: z + dz * 0.15,
    y: -6,
    h: 5.6,
    w: dx ? 0.16 : shaftHalfWidth * 2,
    d: dz ? 0.16 : shaftHalfWidth * 2,
  });
  props.push({ x, z, y: 2.89, w: dx ? 0.38 : 4.9, d: dz ? 0.38 : 4.9, h: 1.04 });
  for (const k of [-2.18, 2.18]) props.push({
    x: x + dz * k + dx * 0.12, z: z - dx * k + dz * 0.12, y: 1.04, w: 0.35, d: 0.35, h: 2.65,
  });
}

function clearance(a: Point, b: Point, margin = 0) {
  const radius = 0.17 + margin;
  let hit = trace(a, b, radius);
  const dx = b.x - a.x || 1e-8;
  const dy = b.y - a.y || 1e-8;
  const dz = b.z - a.z || 1e-8;
  for (const s of props) {
    if (Math.abs(a.x - s.x) > s.w / 2 + 6.2 || Math.abs(a.z - s.z) > s.d / 2 + 6.2) continue;
    const w = s.w / 2 + radius;
    const d = s.d / 2 + radius;
    const x0 = (s.x - w - a.x) / dx;
    const x1 = (s.x + w - a.x) / dx;
    const y0 = (s.y - radius - a.y) / dy;
    const y1 = (s.y + s.h + radius - a.y) / dy;
    const z0 = (s.z - d - a.z) / dz;
    const z1 = (s.z + d - a.z) / dz;
    const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1));
    if (near >= 0 && near < hit && near <= Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1))) hit = near;
  }
  // Both the pavement and the basement ceiling stop at the entrance cutouts.
  const ground = ((dy < 0 ? radius : -0.165 - radius) - a.y) / dy;
  if (inland(a.x, a.z) > 123 || inland(b.x, b.z) > 123) hit = Math.min(hit, riverTrace(a, b, radius));
  else if (ground > 0 && ground < hit && slope(a.x + dx * ground, a.z + dz * ground) === null) hit = ground;
  if (dy > 0 && a.y < concourseHeight) {
    const ceiling = (concourseHeight - radius - a.y) / dy;
    if (ceiling > 0 && ceiling < hit && hasConcourseCeiling(a.x + dx * ceiling, a.z + dz * ceiling)) hit = ceiling;
  }
  // Intersect the inclines separately. Their treads rise 0.15 m above the ramp.
  if (b.y < radius) for (const s of flights) {
    const u = (a.x - s.x) * s.dx + (a.z - s.z) * s.dz;
    const v = dx * s.dx + dz * s.dz;
    const from = a.y - s.y + (u * s.drop) / s.length - radius;
    const to = b.y - s.y + ((u + v) * s.drop) / s.length - radius;
    if (from < 0 || to >= 0) continue;
    const f = from / (from - to);
    const across = (a.x + dx * f - s.x) * s.dz - (a.z + dz * f - s.z) * s.dx;
    if (f < hit && u + v * f >= 0 && u + v * f <= s.length && Math.abs(across) < shaftHalfWidth) hit = f;
  }
  return clamp(hit - 0.015, 0.015, 1);
}

// A smoothed pivot may still be above the edge the player just dropped past.
function armLimit(head: Point, dest: Point, rawY: number, margin = 0) {
  const limit = clearance(head, dest, margin);
  if (head.y - rawY < 0.01) return limit;
  const line = trace(point(head.x, head.z, rawY), dest, 0.048);
  return Math.min(limit, Math.max(0.015, line - 0.015));
}

export class FollowCamera {
  private player?: Game['player'];
  private last = point(0, 0);
  private yaw = 0;
  private offset = 0;
  private arm = 0;
  private lock = 0;
  private bike = 0;
  private aiming = 0;
  private giant = 0;
  private riding = false;
  private shift = point(0, 0);
  private body = true;

  frame(g: Game, dt: number, shot: ReturnType<typeof framing>) {
    const p = g.player;
    // While boarding, wind the chase camera back from the saved look,
    // independent from the visitor's turns inside the cabin.
    const lookYaw = g.deckVisit?.yaw ?? g.yaw;
    const lookPitch = g.deckVisit?.pitch ?? g.pitch;
    const head = shot?.head || eye(p, p.zipping ? 1.14 : p.riding ? 1.78 : 1.56);
    const headY = head.y;
    const airborne = p.jumping || p.landTime > 0 || p.vy < -4;
    const fresh = p !== this.player || range(this.last, head) > 2.8 || dt > 0.25;
    const blend = fresh ? 1 : 1 - Math.exp(-dt * 17);
    this.lock += (+(g.lock >= 0) - this.lock) * blend;
    // Pan over the right shoulder so the near row of prizes is visible.
    const trackingRing = g.hoops.since >= 0 || g.hoops.flight >= 0;
    this.aiming += (Number(trackingRing) - this.aiming) * (fresh ? 1 : (1 - Math.exp(-dt * 9)));
    if (this.aiming > 0.002 && !shot) {
      const offset = 0.832 * this.aiming;
      const side = point(head.x + Math.cos(lookYaw) * offset, head.z + Math.sin(lookYaw) * offset, head.y);
      const fraction = clearance(head, side);
      head.x += (side.x - head.x) * fraction;
      head.z += (side.z - head.z) * fraction;
    }
    const extension = p.riding ? 0.66 + Math.abs(g.mob.speed) * 0.047 : 0;
    this.bike += (extension - this.bike) * blend;
    if (!fresh && !shot) {
      // Filter stair steps, then allow more vertical travel on long drops so
      // the camera can decelerate through touchdown. Never pass a low ceiling.
      const lag = airborne ? clamp(this.arm * 0.3, 0.22, 1.32) : 0.22;
      // Do not smooth the eye through a low lintel. Leave a little extra
      // room above the swept camera when emerging underneath an obstacle.
      const radius = airborne && p.y < 0 && p.vy < 0 ? 0.27 : 0.06;
      const smoothing = airborne ? Math.exp(-dt * 15) : 1 - blend;
      const dy = clamp((this.last.y - head.y) * smoothing, airborne ? -0.45 : -0.22, lag);
      head.y += dy > 0 ? dy * trace(head, eye(head, dy), radius) : dy;
    }
    if (fresh || shot || !p.riding) {
      this.shift.x = 0;
      this.shift.z = 0;
    } else if (!this.riding) this.shift = point(this.last.x - head.x, this.last.z - head.z);

    // Bound automatic lock acquisition only. A manual turn always reaches the
    // camera in the same frame, including on the frame that releases a lock.
    const maxTurn = lockTurnRate * dt;
    if (fresh || shot || p.zipping) this.offset = 0;
    else if (g.lock >= 0) {
      const turn = delta(this.yaw, lookYaw);
      this.offset = clamp(turn, -maxTurn, maxTurn) - turn;
    } else this.offset += clamp(-this.offset, -maxTurn, maxTurn);
    const yaw = shot?.yaw ?? lookYaw + this.offset - (p.zipping ? 0.19 : 0);
    const towering = g.actors[g.lock]?.wild === 'xingsha';
    this.giant += (Number(towering) - this.giant) * blend;
    const normal = 4.3 + this.lock * 0.9 + this.bike + this.giant * 1.66;
    const d = normal + ((shot?.dist || normal) - normal) * (shot?.amount || 0);
    const up = clamp(lookPitch + (0.438 - lookPitch) * this.aiming + this.lock * 0.11 - this.giant * 0.126, g.dream ? -0.92 : -0.48, 1.1) * (1 - (shot?.amount || 0) * 0.85);
    const reach = d * Math.cos(up);
    const rise = Math.max((p.y < 0 ? p.y : 0) + 0.42 - head.y, Math.sin(up) * d + (p.zipping ? 0.13 : 0.47));
    const end = (a: Point, angle: number) => {
      const x = a.x - Math.sin(angle) * reach;
      const z = a.z + Math.cos(angle) * reach;
      return point(x, z, a.y + rise + datum(a.x, a.z) - datum(x, z));
    };
    const dest = end(head, yaw);
    let limit = armLimit(head, dest, airborne ? headY : head.y) * d;
    // When a boat is alongside, do not back the chase camera through
    // its near windows. Leave the open water unobstructed at other times.
    const alongside = (g.boat.called && g.boat.arrival < 2.1) || (g.previewArrival !== null && g.previewArrival - g.time < 2.1);
    if (alongside && head.z > 169 && dest.z > 177.41 && Math.abs(dest.x) < 10) {
      limit = Math.min(limit, ((177.41 - head.z) * d) / (dest.z - head.z));
    }
    let target = limit;
    let speed = 25;

    // Forecast the boom against thin posts and doorways before it crosses
    // them. The live cast is always a hard limit even after a sudden flick.
    if (!fresh && !shot && dt > 0) {
      const vx = (head.x - this.last.x) / dt;
      const vz = (head.z - this.last.z) / dt;
      const omega = delta(this.yaw, yaw) / dt;
      const moving = Math.abs(vx) + Math.abs(vz) + Math.abs(omega) > 0.2;
      if (Math.abs(omega) < 6 && Math.hypot(vx, vz) < 23 && (airborne || moving)) {
        // Predict both the actual and filtered eye heights on a copy. A flat
        // forecast misses ledges during a descent, even on a stationary jump.
        const probe = airborne ? { ...p } : null;
        // A falling player can pause against a stairwell header for one frame.
        // Probe the requested walk on the collision mesh until the head clears it.
        const descent = probe && p.y < 0 && p.vy < 0 && p.act === 'idle' && p.pace > 0 ? g.input() : null;
        const dx = descent === null ? vx : Math.sin(descent) * p.pace;
        const dz = descent === null ? vz : -Math.cos(descent) * p.pace;
        const step = probe ? Math.max(1 / 144, dt / Math.ceil(dt * 60)) : clamp(dt, 1 / 120, 0.02);
        const approach = probe ? 16 : 21;
        let filteredY = head.y;
        const damp = probe ? Math.exp(-step * 15) : 0;
        for (let t = step; (t - step) * approach < target; t += step) {
          const pivot = point(head.x + vx * t, head.z + vz * t, head.y);
          let expectedY = head.y;
          if (probe) {
            move(probe, dx * step, dz * step);
            if (probe.act === 'plunge' && probe.vy < 0) probe.vy = Math.max(-22, probe.vy - step * 14);
            gravity(probe, step);
            expectedY = headY - p.y + probe.y;
            filteredY = expectedY + clamp((filteredY - expectedY) * damp, -0.45, clamp(this.arm * 0.3, 0.22, 1.32));
            pivot.x = probe.x;
            pivot.z = probe.z;
            pivot.y = filteredY;
          }
          if (trace(head, pivot, probe ? 0.06 : 0.22) < 1) break;
          // A falling camera can graze a tunnel header between two samples.
          // Grow the forecast margin with time, but let only the live cast
          // bring the camera close enough to hide the player.
          const margin = probe && probe.y < 0 && probe.vy < -4 ? Math.min(0.12, t * 1.6) : 0;
          const forecast = armLimit(pivot, end(pivot, yaw + omega * t), expectedY, margin) * d;
          const ahead = margin ? Math.max(0.55, forecast) : forecast;
          target = Math.min(target, ahead + (t - step) * approach);
          speed = Math.max(speed, (this.arm - ahead) / Math.max(dt, t));
        }
      }
    }
    if (fresh || shot) this.arm = limit;
    else if (this.arm > target) this.arm = Math.min(limit, Math.max(target, this.arm - speed * dt));
    else this.arm += Math.min(dt * 12, (target - this.arm) * blend);
    const f = this.arm / d;
    const position = point(head.x + (dest.x - head.x) * f, head.z + (dest.z - head.z) * f, head.y + rise * f);
    position.y += datum(head.x, head.z) - datum(position.x, position.z);
    // Lift over the backpack as a wall pushes the camera up against the player.
    // Keep the view centred on the action instead of filling it with the avatar.
    if (this.arm < 1.8 && !shot) {
      const lift = 0.35 * clamp((1.8 - this.arm) / 1.3, 0, 1) ** 2;
      position.y += clearance(position, eye(position, lift)) * lift;
    }
    // Mounting snaps the rider to a nearby seat. Ease only that displacement,
    // never ordinary walking or steering, and discard it at a wall.
    if (Math.abs(this.shift.x) + Math.abs(this.shift.z) > 0.001) {
      this.shift.x *= 1 - blend;
      this.shift.z *= 1 - blend;
      const shifted = point(position.x + this.shift.x, position.z + this.shift.z, position.y);
      if (clearance(head, shifted) > 0.98 && clearance(position, shifted) > 0.98) {
        position.x = shifted.x;
        position.z = shifted.z;
      } else this.shift = point(0, 0);
    }
    this.body = this.arm > (fresh || this.body ? 0.47 : 0.6);
    this.last = head;
    this.player = p;
    this.riding = p.riding;
    this.yaw = yaw;
    return { position, yaw, up, body: this.body };
  }
}
