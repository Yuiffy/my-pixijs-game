import type { Body, Input, Trip } from './walk';
import { clamp, delta, ground, mix, type Point } from './island';
import { confluence, currentAt, inChannel, riverAt, riverNear, shoreExit, waterFront, whitewater } from './brook';

// Surface flight uses the normal glide pose on the wire. A rider stays in
// control of the cross-stream line and can leap back to shore at any time.
export function skimming(p: Body, surface: number, t?: Trip) {
  if (!p.fly || !p.air || Math.abs(p.y - surface) >= 0.35) return;
  if (t?.trek) return currentAt(t.trek, t.elapsed, p.x, p.z);
  const r = riverNear(p.x, p.z, 10);
  return r && inChannel(r) ? r : undefined;
}
function flowSpeed(s: number, side: number) {
  const push = clamp((2.55 - Math.abs(whitewater(s) - side)) / 1.28);
  return 15.7 + 10.2 * push;
}

// The opt-in follower walks to the original splash point. Chasing a marker
// moving three times faster than a walker would strand them on the bank.
export class FollowStream {
  entry?: Point;
  private next = 0;
  private push: Input = [0, 0, false, false];
  reset() {
    this.entry = undefined;
    this.next = 0;
  }
  steer(t: Trip, p: Body, leader: Body, slot: number): Input | undefined {
    const w = t.trek!;
    const me = p.fly && skimming(p, ground(p.x, p.z), t);
    const lead = leader.fly && skimming(leader, ground(leader.x, leader.z), t);
    if (!lead && !me) {
      this.reset();
      return;
    }
    if (!me) {
      if (!lead || p.air) return;
      this.entry ??= riverAt(lead.s);
      const here = currentAt(w, t.elapsed, p.x, p.z);
      if (here && !p.wind && here.s <= lead.s + 4) return [0, 0, true, false];
      return;
    }
    this.entry = undefined;
    if (!lead) {
      const shore = riverNear(leader.x, leader.z);
      if (
        shore &&
        (shore.s >= shoreExit - 1 ||
          (Math.abs(shore.s - confluence) < 1 && waterFront(w, t.elapsed, false) < confluence))
      ) {
        return [0, 0, false, false];
      }
      if (shore && shore.s - me.s > 5) return [0, 0, false, false];
      const side = (leader.x - p.x) * me.dz - (leader.z - p.z) * me.dx > 0 ? 1 : -1;
      return [me.dz * side, -me.dx * side, true, false];
    }
    if (t.elapsed >= this.next) {
      const gap = lead.s - me.s - 5.4 - 3.5 * Math.floor(slot / 3) - (slot % 3 === 2 ? 1.7 : 0);
      const lane = [3.61, -3.61, 0][slot % 3];
      const natural = flowSpeed(me.s, me.side);
      // Remote run saturates at walking speed in compact packets. Estimate
      // the downstream speed from the visible lane and correct by distance.
      const speed = flowSpeed(lead.s, lead.side) + gap * 2.15;
      const aim = gap > 2.5 ? whitewater(me.s + 6) : lane;
      const side = clamp((aim - me.side) * 0.51 + 0.039 * me.side, -0.72, 0.72);
      const go = clamp((speed - natural) / (speed < natural ? natural - 2.4 : 2.4), -1, 1);
      // Stable batches of ordinary walking input, just like a held stick.
      const k = Math.max(1, Math.hypot(side, go));
      this.push = [(me.dx * go + me.dz * side) / k, (me.dz * go - me.dx * side) / k, false, false];
      this.next = t.elapsed + 0.16;
    }
    return this.push;
  }
}

export function skim(p: Body, t: Trip, input: Input, floor: number, dt: number) {
  const [x, z, jump] = input;
  if (p.wind > 0 || p.y - floor > 0.24 || (p.air ? p.vy > 0 : !jump)) return false;
  const w = t.trek!;
  const r = currentAt(w, t.elapsed, p.x, p.z);
  if (!r) return false;
  const riding = p.air && p.fly;
  const steer = clamp(x * r.dz - z * r.dx, -1, 1);
  const forward = clamp(x * r.dx + z * r.dz, -1, 1);
  if (riding && jump) {
    // A tap steps out. Jump towards the bank to clear the shallows or keep
    // the wings open to glide away. Do not immediately recapture a landing.
    p.wind = 1.56;
    p.fly = false;
    p.vy = 9.25;
    p.vx = r.dx * 6.2 + r.dz * steer * 13;
    p.vz = r.dz * 6.2 - r.dx * steer * 13;
    p.extra = false;
    p.hops++;
    return false;
  }
  if (!riding) {
    p.hops++;
    p.bound = false;
    p.extra = false;
  }
  const flow = flowSpeed(r.s, r.side);
  const target = forward < 0 ? mix(flow, 2.4, -forward) : flow + 2.4 * forward;
  const speed = mix(riding ? Math.hypot(p.vx, p.vz) : 8, target, 1 - Math.exp(-dt * 2.7));
  const side = clamp(r.side + (8.4 * steer - 0.33 * r.side) * dt, 0.96 - r.width, r.width - 0.96);
  const end = r.s < confluence && waterFront(w, t.elapsed, false) < confluence ? confluence : shoreExit;
  const next = Math.min(end, r.s + dt * speed);
  const q = riverAt(next, side);
  const heading = Math.atan2(q.dx, q.dz);
  const angle = delta(p.facing, heading);
  p.bank = mix(p.bank, clamp(0.33 * steer + 1.6 * angle, -0.46, 0.46), 1 - Math.exp(-dt * 5));
  p.facing = riding ? p.facing + angle * (1 - Math.exp(-dt * 12)) : heading;
  p.travel += Math.hypot(q.x - p.x, q.z - p.z, q.h - r.h);
  p.walk += dt * 5;
  p.run = speed / 30;
  p.x = q.x;
  p.z = q.z;
  p.safeX = p.x;
  p.safeZ = p.z;
  p.vy = 0;
  p.fly = next < end;
  p.air = p.fly;
  p.vx = p.fly ? q.dx * speed : 0;
  p.vz = p.fly ? q.dz * speed : 0;
  p.y = ground(p.x, p.z) + (p.fly ? 0.13 : 0);
  if (!p.fly) p.wind = 0.55;
  return true;
}
