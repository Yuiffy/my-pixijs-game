import { pi } from "./art";
import { base } from "./insideCraft";
import { employee } from "./insideEcho";
import { clamp, dist } from "./plan";
import type { Play } from "./play";

// Only four chairs are pulled back from the desks. The centre path, the tape
// crossing the floor and both doors to the kitchenette stay unobstructed.
export function borrowedChair(z: number, side: number, row: number) {
  return row === -1 && (z < 121 ? side === 1 : side === -1);
}

function seat(x: number, row: number, side: number) {
  const guest = employee(0x8ef3eb);
  const { actor } = guest;
  const { root } = actor;
  const z = row + 1.135 * side;
  const origin = { x, z };
  const angle = side === 1 ? pi : 0;
  const delay = (9 - x) * 0.188 + (side > 0 ? 0.11 : 0.524);
  let previous = -100;
  let turn = 0;
  let opacity = 0;
  let attention = 0;
  return (p: Play) => {
    const { visit } = p.side;
    const active = p.region === 5 && !p.echoes.open[0];
    const age = p.clock - visit.signedAt - delay;
    const crossed = p.echoes.copies.some((q) => Math.abs(q.x - x) < 1.53 && Math.abs(q.z - 121) < 2.1);
    const arrive = active && ((visit.office && age > 0) || crossed);
    const dt = clamp(p.clock - previous, 0, 0.24);
    previous = p.clock;
    opacity = clamp(opacity + (arrive ? dt * 3.63 : -dt * 2.21));
    const d = dist(p, origin);
    root.visible = opacity > 0.012 && d > 0.58;
    if (!root.visible) {
      guest.light(p.clock, d, 0);
      return;
    }
    const follow = age > 0.49 && d < 8.39;
    attention += (Number(follow) - attention) * (1 - Math.exp(-dt * 5.6));
    // Reach for the keys, then look back over one shoulder as the real
    // employee heads home. No two copies turn on the same frame.
    const target = Math.atan2(p.x - x, p.z - z) - angle;
    let desired = Math.atan2(Math.sin(target), Math.cos(target));
    if (Math.abs(desired) > 2.68) desired = (turn || desired) < 0 ? -2.68 : 2.68;
    turn += (attention * desired - turn) * (1 - Math.exp(-dt * 4.29));
    root.position.set(x, base + 0.017, z);
    root.rotation.y = angle + 0.454 * turn;
    actor.update({
      time: p.clock + delay,
      seated: 1,
      targetYaw: 0.546 * turn,
      targetPitch: 0.634 - 0.761 * attention + 0.065 * Math.sin(p.clock * 6.4 + delay),
      alarm: 0.84 * attention,
      distance: Math.max(d, 5.6),
    });
    guest.light(p.clock, d, opacity * 0.89, follow);
  };
}

export function secondShift() {
  const figures = [-1, 1].flatMap((s) => {
    const x = 5.71 * s - 1.93 - 0.076;
    return [seat(x, 116.28, 1), seat(x, 125.13, -1)];
  });
  return (p: Play) => figures.forEach((draw) => draw(p));
}
