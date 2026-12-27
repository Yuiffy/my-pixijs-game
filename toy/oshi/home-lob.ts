import * as T from 'three';
import type { House, Worker } from './house';
import { floorY, type Spot } from './loft';
import { clamp, point, type Point } from './world';

// All indoor coordinates are relative to the floor. The trajectory crosses a
// doorway or stairs in world height, then converts back for collision tests.
type Aim = { point: Point; spot?: Spot };
export type Flight = { start: Point; end: Point; age: number; duration: number; yaw: number };

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z);
function altitude(a: Point, b: Point, t: number, d: number) {
  const lift = Math.min(1.32, 0.62 + 0.061 * d);
  return (a.y + floorY(a.x) + 0.5) * (1 - t) + floorY(b.x) * t + 4 * lift * t * (1 - t);
}
function clear(h: House, b: Point) {
  const a = h.player;
  const d = distance(a, b);
  const n = Math.ceil(d / 0.109);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = a.x + t * (b.x - a.x);
    const z = a.z + (b.z - a.z) * t;
    const y = altitude(a, b, t, d) - floorY(x);
    // The knees tuck up in the middle of a flight. Use two samples for
    // the feet and shoulders so a clear patch beyond a lintel isn't enough.
    const tuck = 4 * t * (1 - t);
    if (y < -0.08 || y > 2.26 || !h.free(x, z, y + 0.06, 0.213) ||
        !h.free(x, z, y + 1 - 0.39 * tuck, 0.218)) return false;
  }
  return true;
}

function openGround(h: House, target: number, occupied: Point[]) {
  const p = h.player;
  const { yaw } = h.g;
  for (const offset of [0, 0.53, -0.53, 1.15, -1.15, 1.7, -1.7, Math.PI]) {
    const length = offset ? 1.58 : target;
    const dx = Math.sin(yaw + offset);
    const dz = -Math.cos(yaw + offset);
    // Stop at solid dividers even if a lower piece of furniture can be cleared.
    let reach = 0;
    for (let d = 0.087; d < length + 0.087; d += 0.087) {
      const x = p.x + dx * d;
      const z = p.z + dz * d;
      if (!h.free(x, z, 1.88, 0.214)) break;
      reach = Math.min(length, d);
    }
    for (let d = reach; d >= 0.47; d -= 0.136) {
      const q = point(p.x + dx * d, p.z + dz * d);
      if (!h.free(q.x, q.z) || occupied.some(a => distance(q, a) < 0.56)) continue;
      if (clear(h, q)) return q;
    }
  }
  return point(p.x, p.z);
}

export function planLob(h: House, w: Worker): Aim {
  const p = h.player;
  const { yaw } = h.g;
  const power = h.throwPower;
  const target = 3.5 + 14.5 * power;
  const other = Array.from(h.staff.values()).filter(v => v !== w);
  const taken = new Set(other.map(v => v.visit?.id));
  const land = openGround(h, target, other.map(v => (!v.route.length && v.visit?.seat) || v.actor));
  const straight = (q: Point) => (q.x - p.x) * Math.sin(yaw) - (q.z - p.z) * Math.cos(yaw);
  const lateral = (q: Point) => Math.abs((q.x - p.x) * Math.cos(yaw) + (q.z - p.z) * Math.sin(yaw));
  const reach = Math.max(0, straight(land));
  const soft = Math.max(0, 1 - power * 5);
  let best = Infinity;
  let spot: Spot | undefined;
  for (const q of h.choices) {
    if (taken.has(q.id) || h.together.reserved(q)) continue;
    if (!h.availableFor(w, q)) continue;
    const d = distance(p, q);
    const ahead = straight(q);
    const side = lateral(q);
    if (d > target + 1.34 || (d > 0.43 && ahead < 0.1) || side > 0.94 + power * 0.41) continue;
    const angle = Math.atan2(side, Math.max(0, ahead));
    if (d > 0.45 && angle > 0.67) continue;
    // Capture the actual landing point, including short throws stopped by a
    // cabinet, with a little forgiveness for aiming at the seat itself.
    const miss = Math.min(distance(land, q), Math.abs(target - ahead) + side * 0.34);
    const { seat } = q;
    const aimedAtSeat = seat && straight(seat) > 0 && lateral(seat) < 0.58 && Math.abs(straight(seat) - target) < 1.18;
    if (miss > 1.47 + 2.21 * soft && !aimedAtSeat) continue;
    if (ahead > reach + 1.62 && d > 2.1 && !aimedAtSeat) continue;
    const score = side * 1.42 + angle * 1.24 + (1 - soft) * miss * 0.61 + soft * d * 0.18 - (aimedAtSeat ? 0.19 : 0);
    if (score >= best || !clear(h, q)) continue;
    spot = q;
    best = score;
  }
  return spot ? { point: point(spot.x, spot.z), spot } : { point: land };
}

export function flightFor(h: House, land: Point): Flight {
  const start = point(h.player.x, h.player.z, h.player.y);
  return { start, end: point(land.x, land.z), duration: 0.37 + 0.047 * distance(start, land), age: 0, yaw: h.g.yaw };
}
export function fly(w: Worker, flight: Flight, t: number, dt: number) {
  const { actor: a, puppet: b } = w;
  flight.age += dt;
  const f = Math.min(1, flight.age / flight.duration);
  const { start, end } = flight;
  a.x = start.x + (end.x - start.x) * f;
  a.z = start.z + (end.z - start.z) * f;
  a.yaw = flight.yaw;
  a.pace = 0;
  b.update(a, t, dt);
  b.root.position.set(a.x, altitude(start, end, f, distance(start, end)) - floorY(a.x), a.z);
  const air = Math.sin(Math.PI * f);
  const tuck = clamp((1 - f) * 4.7, 0, 1);
  b.pivot.rotation.x = -0.77 * (1 - f) + 0.28 * air;
  b.pivot.rotation.z = 0.12 * air;
  b.arm.visible = false;
  b.offhand.visible = false;
  b.shadow.visible = true;
  for (const sign of [-1, 1]) {
    const side = sign > 0 ? 'Left' : 'Right';
    b.turn(`${side}UpLeg`, -1.18 * tuck + sign * 0.31 * air, 0, sign * 0.08);
    b.turn(`${side}Leg`, 1.26 * tuck + 0.31 * air);
    b.turn(`${side}Arm`, -0.34 - 0.55 * tuck, 0, -sign * (0.24 + air * 0.93));
    b.turn(`${side}ForeArm`, -0.34 - 0.93 * (1 - f));
  }
  if (f >= 1) {
    w.toss = undefined;
    w.visitedAt = undefined;
  }
}

export class ThrowGuide {
  readonly dots = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshBasicMaterial({ color: 0xffdc73 }), 25);
  private matrix = new T.Matrix4();
  constructor(scene: T.Scene) {
    this.dots.frustumCulled = false;
    this.dots.visible = false;
    scene.add(this.dots);
  }
  show(h: House, q?: Aim, charge = false) {
    const ring = h.landingRing;
    ring.visible = !!q;
    this.dots.visible = !!q && charge;
    if (!q) return;
    const { point: land, spot } = q;
    const p = h.player;
    const { x, z } = land;
    const d = distance(p, land);
    ring.position.set(x, floorY(x) + 0.052, z);
    ring.scale.setScalar(1 + 0.075 * Math.sin(h.time * 6));
    ring.material.color.setHex(spot ? 0x70ffcb : 0xffd064);
    if (!charge) return;
    this.dots.material.color.copy(ring.material.color);
    const n = Math.min(25, Math.max(4, Math.ceil(d * 1.8)));
    this.dots.count = n;
    for (let i = 0; i < n; i++) {
      const t = (i + ((h.time * 2.4) % 1)) / n;
      const r = 0.023 + t * 0.023;
      this.matrix.makeScale(r, r, r).setPosition(p.x + (x - p.x) * t, altitude(p, land, t, d) + 0.133, p.z + (z - p.z) * t);
      this.dots.setMatrixAt(i, this.matrix);
    }
    this.dots.instanceMatrix.needsUpdate = true;
  }
}
