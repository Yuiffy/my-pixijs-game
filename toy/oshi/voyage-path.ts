// The water bus cruises in a turning basin upstream of the show raft.
// On a call, stay on that circle as far as the common tangent, follow
// the tangent in, then turn into the berth with the port side parallel
// to the piles. No saved transforms or accumulated render time required.
export const crossingSeconds = 18;
export const berthZ = 181;
const approachSeconds = crossingSeconds - 1.87;
const tau = Math.PI * 2;
const orbit = { x: 39, z: 213, r: 15.6 };
const turn = 22;
// Arrest forward motion clear of the fenders, then ease sideways. A
// single circular turn to the quay swings the forward corner onto it.
const sidestep = 2.57;
const dz = orbit.z - berthZ - sidestep - turn;
const distance = Math.hypot(orbit.x, dz);
const angle = Math.atan2(dz, orbit.x) - Math.acos((turn - orbit.r) / distance);
const directionX = Math.sin(angle);
const directionZ = -Math.cos(angle);
const tangent = Math.sqrt(distance ** 2 - (turn - orbit.r) ** 2);
const finalArc = (angle + Math.PI / 2) * turn;
const cruise = 3.07;
const acceleration = 3.05;
const braking = 4.61;
const bounded = (u: number) => Math.max(0, Math.min(1, u));
const phase = (t: number) => {
  const v = bounded(t);
  return v * v * (3 - 2 * v);
};

export function crossing(time: number, arrival?: number) {
  const elapsed = arrival === undefined ? 0 : crossingSeconds - Math.max(0, Math.min(crossingSeconds, arrival));
  const t = Math.min(approachSeconds, elapsed);
  const initial = 0.665 - ((time - elapsed) * cruise) / orbit.r;
  const firstArc = ((((initial - angle) % tau) + tau) % tau) * orbit.r;
  const total = firstArc + tangent + finalArc;
  // Integrate a trapezoidal speed curve over the available countdown.
  // The first and last velocities match cruising and the stationary hull.
  const peak = (total - cruise * acceleration * 0.5) / (approachSeconds - 0.5 * (acceleration + braking));
  const left = approachSeconds - t;
  let speed = peak;
  let covered = peak * t - (peak - cruise) * acceleration * 0.5;
  if (t < acceleration) {
    speed = cruise + ((peak - cruise) * t) / acceleration;
    covered = 0.5 * t * (cruise + speed);
  } else if (left < braking) {
    speed = (peak * left) / braking;
    covered = total - 0.5 * left * speed;
  }
  let x: number;
  let z: number;
  let heading: number;
  let curve: number;
  if (covered < firstArc) {
    heading = angle + (firstArc - covered) / orbit.r;
    x = orbit.x + orbit.r * Math.cos(heading);
    z = orbit.z + orbit.r * Math.sin(heading);
    // Keep the uncalled boat at a constant bank through the angle seam.
    // At a very late call, ease the existing bank out along the tangent.
    curve = (arrival === undefined ? 1 : Math.max(1 - phase(t / 0.42), phase((firstArc - covered) / 6))) / orbit.r;
  } else if (covered < firstArc + tangent) {
    heading = angle;
    const q = covered - firstArc;
    x = orbit.x + orbit.r * Math.cos(angle) + q * directionX;
    z = orbit.z + orbit.r * Math.sin(angle) + q * directionZ;
    curve = (1 - phase(t / 0.42)) / orbit.r;
  } else {
    heading = (total - covered) / turn - Math.PI / 2;
    x = Math.max(0, turn * Math.cos(heading));
    z = berthZ + sidestep + turn * (1 + Math.sin(heading));
    curve = phase((covered - firstArc - tangent) / 5) / turn;
  }
  const docking = 1 - left / 3.12;
  z -= sidestep * phase(docking);
  const slew = docking <= 0 ? 0 : (6 * docking * (1 - docking) * sidestep) / 3.12;
  speed = Math.hypot(speed * Math.sin(heading), speed * Math.cos(heading) + slew);
  const settle = phase((elapsed - approachSeconds + 1.05) / 1.05);
  return {
    x,
    z,
    speed,
    yaw: Math.PI / 2 - heading,
    roll: Math.sin(time * 1.52) * (0.021 - 0.017 * settle) - Math.min(0.064, speed * speed * curve * 0.008),
    pitch: Math.sin(time * 1.32) * (0.008 - 0.006 * settle) + speed * 0.0019,
    y: Math.sin(time * 1.74) * (0.068 - 0.041 * settle),
    doors: phase((elapsed - approachSeconds) / 0.93),
    ramp: phase((elapsed - approachSeconds - 0.37) / 1.42),
  };
}

// A free-walk excursion starts and finishes at the same berth. Clear the
// fenders sideways before turning, then take one lap inside both bridges.
const closeAt = 4;
const leaveAt = closeAt + 1.86;
const slipTime = 2.25;
const startAt = leaveAt + slipTime;
const loopTime = 33;
const endAt = startAt + loopTime;
const mooredAt = endAt + slipTime;
export const tourSeconds = mooredAt + 1.86;
export function excursion(time: number, elapsed: number) {
  const t = Math.min(loopTime, Math.max(0, elapsed - startAt));
  const ease = 4;
  const edge = Math.min(t, loopTime - t);
  const rate = tau / (loopTime - ease);
  const speed = Math.min(edge / ease, 1) * rate;
  const arc = edge < ease ? speed * edge * 0.5 : (edge - ease * 0.5) * rate;
  const theta = t < loopTime / 2 ? arc : tau - arc;
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const rx = 36;
  const rz = 28;
  // A continuous, unwrapped yaw also works as a camera heading. Cruise
  // speed is tangent to the ellipse, not radial.
  const yaw = Math.PI + theta + Math.atan2((rz - rx) * s * c, rx * c * c + rz * s * s);
  const move = bounded(Math.min(elapsed - leaveAt, mooredAt - elapsed) / slipTime);
  const slip = 3.65;
  const settle = phase(move);
  const opening = Math.max(leaveAt - elapsed, elapsed - mooredAt);
  return {
    x: -rx * s,
    z: berthZ + slip * settle + rz * (1 - c),
    speed: Math.hypot(speed * rx * c, speed * rz * s, (6 * move * (1 - move) * slip) / slipTime),
    yaw,
    roll: Math.sin(time * 1.52) * (0.004 + settle * 0.01) - speed * 0.057,
    pitch: Math.sin(time * 1.32) * (0.002 + settle * 0.005) + speed * 0.038,
    y: Math.sin(time * 1.74) * (0.027 + settle * 0.022),
    doors: phase(opening / 0.93),
    ramp: phase((opening - 0.37) / 1.42),
  };
}
