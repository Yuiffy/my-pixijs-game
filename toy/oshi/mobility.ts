import { shore } from './river-ground';
import type { Game } from './game';
import { live } from './entity';
import { noise } from './intent';
import { angle, clamp, clear, delta, dist, floor, move, point, range, visible, zone } from './world';
import { arts } from './arts';

const pi = Math.PI;
const parking = [
  [1.91, 67.83, 0],
  [-5, 46, 0],
  [31, -6, pi / 2],
  [57, 51, 0],
  [87, 0, -pi / 2],
  [-85, 5, pi / 2],
  [-102, 80, pi],
  [-12, 105, pi],
  [51, 109, pi],
  [95, 80, pi],
  [-3, -78, pi],
  [109, 118, pi],
  [-52, 121, pi],
  [-109, 113, 0],
  [-3.25, -41, pi],
  [65, -23, 0],
  [90, -48, pi],
  [-88, 142, pi],
  [-89, -42, pi],
  [6.6, -26, pi],
  [154, -4.8, pi],
  [193, 45, pi],
  [218, 76, -pi / 2],
];
export const garage = () => ({
  rides: parking.map(([x, z, yaw], i) => ({ ...point(x, z, shore(z, x)), yaw, id: i, power: 100, wheels: 0 })),
  index: -1,
  speed: 0,
  lean: 0,
  boost: false,
  noise: 0,
  trip: 0,
  impact: 0,
});
export type Scooter = ReturnType<typeof garage>['rides'][number];
// The bridge is a road at two different heights over the same XZ cells.
// Resolve the nearest grade before probing, including the lip of the ramp.
export function road(x: number, z: number, y: number) {
  // Probe beyond the full deck and tread margins. Let floor() resolve
  // support at the exact edge, including the very first step.
  if (z >= 107.99 && z <= 152.5 && Math.abs(x + 88) <= 4.5) {
    const deck = Math.min(4.5, (z - 108) * 0.375);
    if (Math.abs(y - deck) < 0.81) return floor(x, z, deck);
  }
  if (z >= 55.99 && z < 92 && Math.abs(x - 232) < 6.3) {
    const deck = Math.min(4.5, (z - 56) * 0.375);
    if (Math.abs(y - deck) < 0.81) return floor(x, z, deck);
  }
  return shore(z, x);
}
export function nearbyRide(g: Game) {
  const p = g.player;
  if (g.dream || Math.abs(p.y - road(p.x, p.z, p.y)) > 0.08 || g.mob.index >= 0) return null;
  return g.mob.rides.find((r) => r.power > 0 && range(r, g.player) < 2.53 && visible(r, g.player)) || null;
}
export function stops(g: Game) {
  return g.mob.rides
    .filter((r) => r.power > 0 && r.id !== g.mob.index)
    .sort((a, b) => range(g.player, a) - range(g.player, b))
    .slice(0, 3)
    .map((r) => ({ ...r, name: `${zone(r)}电驴`, type: '骑行' }));
}
export function leaveBike(g: Game, why = '') {
  const m = g.mob;
  const p = g.player;
  const v = m.rides[m.index];
  if (!v) return;
  const side = [1, -1, 2, 0].find((k) => {
    const a = p.yaw + (k * pi) / 2;
    const x = p.x + Math.sin(a) * 1.24;
    const z = p.z - Math.cos(a) * 1.24;
    const q = point(x, z, road(x, z, p.y));
    return Math.abs(q.y - p.y) < 0.7 && clear(q, 0.89) && Math.abs(floor(x, z, q.y) - q.y) < 0.04 && visible(p, q);
  });
  // A crowd can push the rider onto a step after the vehicle has moved.
  // If all sides are blocked, retain the bike's last supported position.
  if (side !== undefined) {
    const a = p.yaw + (side * pi) / 2;
    v.x = p.x + Math.sin(a) * 1.24;
    v.z = p.z - Math.cos(a) * 1.24;
    v.y = road(v.x, v.z, p.y);
  }
  v.yaw = p.yaw;
  m.index = -1;
  m.speed = 0;
  m.boost = false;
  m.lean = 0;
  p.riding = false;
  if (why) g.say(why, 2);
  else if (g.msg.startsWith('W 加速')) g.msgLife = 0;
}
export function toggleRide(g: Game) {
  const p = g.player;
  const m = g.mob;
  if (g.dream) return;
  if (m.index >= 0) {
    leaveBike(g);
    return;
  }
  if (p.act !== 'idle' || g.extractAt >= 0 || g.post.remaining > 0 || g.boat.boarding || g.dig.ride > 0) {
    g.say('先结束当前动作', 1.3);
    return;
  }
  const v = nearbyRide(g);
  if (!v) {
    g.say('按 M 找附近的小电驴', 1.5);
    return;
  }
  p.x = v.x;
  p.z = v.z;
  p.y = v.y;
  p.vy = 0;
  p.riding = true;
  m.index = v.id;
  m.speed = 0;
  m.trip = 0;
  m.noise = 0;
  m.impact = 0;
  g.lock = -1;
  g.buffer = '';
  p.yaw = g.yaw;
  g.fx(p, 'ignition');
  g.say('W 加速 · A / D 或鼠标转向 · S 刹车，按住倒车 · Shift 冲刺 · H 下车', 4);
}
const bumper = { ...arts[0], damage: 28, posture: 62 };
export function ride(g: Game, dt: number) {
  const m = g.mob;
  const p = g.player;
  const v = m.rides[m.index];
  const gas = g.keys.has('KeyW');
  const brake = g.keys.has('KeyS');
  const boost = gas && !brake && g.keys.has('ShiftLeft') && v.power > 0;
  m.boost = boost;
  const goal = brake ? (m.speed > 0.05 ? 0 : -4.2) : gas ? (boost ? 21 : 13.8) * (g.captive ? 0.86 : 1) : 0;
  const accel = brake ? 31 : gas ? (boost ? 22 : 15) : 13;
  m.speed += clamp(goal - m.speed, -accel * dt, accel * dt);
  const speed = Math.abs(m.speed);
  // Reverse the heading change only once the bike is actually rolling backward.
  const steer = (+g.keys.has('KeyD') - +g.keys.has('KeyA')) * (m.speed < 0 ? -1 : 1);
  g.yaw += steer * dt * (2.72 - speed * 0.047);
  const off = delta(p.yaw, g.yaw);
  p.yaw += clamp(off, -dt * 4.8, dt * 4.8);
  m.lean += (clamp(off * 0.91 + 0.31 * steer, -0.42, 0.42) * Math.min(1, speed / 7) - m.lean) * Math.min(1, dt * 8);
  const x = Math.sin(p.yaw);
  const z = -Math.cos(p.yaw);
  const start = point(p.x, p.z, p.y);
  const test = m.speed < 0 ? -0.89 : 0.89;
  const ahead = point(p.x + x * test, p.z + z * test);
  ahead.y = road(ahead.x, ahead.z, p.y);
  const step = Math.abs(ahead.y - p.y) >= 0.65 || Math.abs(floor(ahead.x, ahead.z, ahead.y) - ahead.y) > 0.04;
  if (Math.abs(p.y - road(p.x, p.z, p.y)) > 0.04 || (speed > 0.28 && step)) {
    leaveBike(g, '前方有台阶 · 自动下车');
    return;
  }
  if (speed > 0.3 && !clear(ahead, 0.38)) {
    m.speed *= 0.36;
    if (speed > 13) {
      g.shake = 0.15;
      g.fx(p, 'brake', '急刹', '#ffd088');
    }
  }
  move(p, x * m.speed * dt, z * m.speed * dt, 0.49);
  const surface = road(p.x, p.z, p.y);
  // Steering across the side of the approach can miss the forward probe.
  // Dismount on the last supported position instead of snapping down a ledge.
  if (Math.abs(surface - start.y) > 0.31 || Math.abs(floor(p.x, p.z, surface) - surface) > 0.04) {
    Object.assign(p, start);
    leaveBike(g, '前方有台阶 · 自动下车');
    return;
  }
  p.y = surface;
  v.y = p.y;
  const travelled = dist(start, p);
  m.trip += travelled;
  if (!g.roaming) g.save.mileage += travelled;
  v.x = p.x;
  v.z = p.z;
  v.yaw = p.yaw;
  v.wheels += (Math.sign(m.speed) * travelled) / 0.246;
  p.stamina = Math.min(100, p.stamina + dt * 23);
  v.power = Math.max(0, v.power - travelled * (boost ? 0.45 : 0.23) - dt * 0.12);
  m.noise -= dt;
  m.impact -= dt;
  if (speed > 4 && m.noise <= 0) {
    noise(g, p, boost ? 40 : 19, 0);
    m.noise = 0.48;
  }
  if (m.impact <= 0 && speed > 12 && boost) {
    const hit = g.actors.find(
      (b) => b.role === 'imp' &&
        !b.boss &&
        live(b) &&
        range(p, b) < 1.74 &&
        Math.abs(delta(p.yaw, angle(p, b))) < 1.28 &&
        visible(p, b),
    );
    if (hit) {
      g.hit(p, hit, true, bumper);
      m.speed *= 0.44;
      m.impact = 1.1;
      g.fx(hit, 'hit', '撞击', '#f99035');
    }
  }
  if (!v.power) leaveBike(g, '电量耗尽 · 换乘另一辆小电驴');
}
export function rideHint(g: Game) {
  const v = g.mob.rides[g.mob.index];
  if (v) return `小电驴\u3000${g.mob.speed < 0 ? '倒车 ' : ''}${Math.round(Math.abs(g.mob.speed) * 3.6)} km/h\u3000电量 ${Math.ceil(
      v.power,
    )}%\u3000H 下车\u3000Shift 冲刺`;
  const near = nearbyRide(g);
  return near ? `H\u3000骑小电驴\u3000${Math.ceil(near.power)}%` : '';
}
