import * as T from 'three';
import { leafAt, leafSlope, ports, boarding, crossing, returnTime } from './leafride';
import { OPEN } from './atlas';
import { group, place, Batch, tau, blend, tint, type V } from './paint';
import { distance, ground, smooth, type Point } from './island';
import type { Trip } from './walk';

const { cos, sin, PI } = Math;
// Gently cupped leaf with pointed tip, ribs, torn edge and a stalk. Its
// surface is the same shallow cone used to height-match rider feet.
export function windLeaf(root: T.Group, m: T.Material, bright: T.Material, day: number, small: boolean) {
  if (!ports[day].length) return undefined;
  const vessel = group(root);
  const b = new Batch(small);
  const shell = [0x68c650, 0, 0x2cc38b, 0, 0, 0x46c7bd, 0, 0x2cc38b][day];
  const mint = blend(shell, 0xfff6a3, 0.57);
  const ivory = 0xfff8cd;
  const n = 36;
  const foot: V = [0, 0, 0];
  // This landing is a through trail. Keep the idle leaf shallow enough
  // for passing birds to walk across it without disappearing into it.
  const fold = day === OPEN ? 0.24 : 1;
  const slope = leafSlope(day);
  const point = (j: number, edge: number): V => {
    const a = (tau * j) / n;
    const radius = edge * (7.139 + 0.191 * cos(a * 7) + 0.219 * (j % 2));
    const bend = smooth(0.75, 1, edge) * Math.max(0, cos(a) * cos(a));
    return [
      radius * sin(a),
      radius * slope + (bend * 1.151 + (j % 2) * 0.12 * edge) * fold,
      radius * cos(a) * (1.14 + 0.29 * cos(a) ** 6),
    ];
  };
  for (let j = 0; j < n; j++) {
    const a = point(j, 0.77);
    const c = point(j + 1, 0.77);
    const d = point(j, 1);
    const e = point(j + 1, 1);
    const hue = tint(shell, 0.89 + 0.137 * sin(j * 1.951));
    b.tri(foot, a, c, hue);
    b.quad(a, d, e, c, blend(hue, mint, 0.373));
    b.tri([0, -1.121, 0], d, e, tint(hue, 0.692));
    b.tube(d, e, 0.126, 0.126, mint, 6, false);
    if (j % 3 === 0) {
      b.tube(foot, a, 0.082, 0.049, mint, 6, false);
      b.tube(a, d, 0.049, 0.019, mint, 6, false);
    }
  }
  b.tube([0, 1.711 * fold, -9.738], [0, 2.386, -12.552], 0.247, 0.128, 0x348544, 8);
  b.tube([0, 2.386, -12.552], [0, 2.316, -13.811], 0.128, 0.086, 0x78ac31, 7);
  for (const j of [-1, 1]) {
    // Two seed-heads move up like sails. They stay outside the eye line
    // of the camera on the rear seats.
    b.tube([j * 5.478, 0.286, 3.616], [j * 6.124, 3.873, 3.997], 0.142, 0.079, 0xe7ca6c, 7);
    b.oval(j * 6.124, 3.873, 3.997, 0.48, 0.502, 0.49, 0xff9026, 9, 6);
    for (let k = 0; k < 13; k++) {
      const a = (tau * k) / 13;
      const dest: V = [j * 6.124 + 1.449 * cos(a), 3.873 + 1.39 * sin(a), 4.03 + 0.237 * sin(k * 8.27)];
      b.tube([j * 6.124, 3.873, 3.997], dest, 0.042, 0.028, ivory, 5, false);
      b.oval(...dest, 0.339, 0.47, 0.286, ivory, 7, 5, 0, a - PI * 0.5);
    }
    b.oval(j * 4.821, -0.411, -3.672, 1.66, 0.831, 1.53, tint(shell, 0.746), 10, 5, 0.09);
  }
  b.mesh(m, vessel);
  const breathing = group(vessel);
  const wisps = new Batch(small);
  for (let i = 0; i < 42; i++) {
    const a = (tau * i) / 42;
    const radius = 6.922 + 0.287 * sin(14 * a);
    wisps.oval(radius * cos(a), 0.898 + 0.361 * cos(i * 2), radius * sin(a), 0.062, 0.228, 0.077, ivory, 5, 3);
  }
  wisps.mesh(bright, breathing);
  const cues = Array.from({ length: 7 }, (_, j) => {
    const seed = new Batch();
    seed.oval(0, 0, 0, 0.267, 0.352, 0.242, 0xffd340, 9, 6);
    seed.oval(-0.061, 0.196, -0.113, 0.103, 0.116, 0.104, ivory, 6, 4);
    const a = (j - 3) * 0.198;
    return place(seed.mesh(bright, vessel), 7.882 * sin(a), 2.178, 7.7 * cos(a));
  });
  const pad = new Batch(small);
  const point0 = ports[day][0];
  for (let k = 0; k < 13; k++) {
    const a = (tau * k) / 13;
    const mid: V = [cos(a) * 5, 0.133 * fold, sin(a) * 5];
    const end: V = [cos(a) * 7.92, 0.172 * fold, sin(a) * 7.92];
    for (const side of [-1, 1]) {
      const q: V = [5.62 * cos(a + 0.22 * side), 0.183 * fold, 5.62 * sin(a + 0.22 * side)];
      pad.tri([0, 0, 0], mid, q, shell);
      pad.tri(mid, q, end, mint);
    }
  }
  const base = place(pad.mesh(m, root), point0.x, ground(point0.x, point0.z), point0.z);
  return (trip: Trip, player: Point) => {
    const age = trip.elapsed - trip.trek!.sailAt;
    const waiting = age >= returnTime;
    const q = leafAt(day, age);
    vessel.visible = distance(q, player) < 184;
    base.visible = distance(point0, player) < 151;
    if (!vessel.visible) return;
    place(vessel, q.x, q.y, q.z);
    vessel.rotation.y = -q.facing;
    const gone = age - boarding - crossing;
    vessel.scale.setScalar(waiting ? 1 : smooth(1.778, 0.16, gone));
    breathing.position.y = 0.366 * sin(trip.elapsed * 3.43);
    breathing.rotation.y = trip.elapsed * 1.34;
    for (const [k, o] of cues.entries()) {
      o.visible = waiting || age < (boarding * (k + 1)) / 7;
      o.position.y = 2.138 + 0.17 * sin(k * 0.87 + trip.elapsed * 3);
    }
  };
}
