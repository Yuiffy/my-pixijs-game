import * as T from 'three';
import { Batch, place, group } from './paint';
import { plates, ground, distance, bearing, pt, clamp, delta, mix } from './island';
import { has, Hiker, Trip } from './walk';
import { dropPosition } from './things';

const { sin, cos, PI, exp } = Math;

// The four customers are environmental clues. They perk up for a box,
// follow it, then sit down one at a time as their plates are filled.
// Motion is derived from room events. No simulated players or extra slots.
export function teaGuests(scene: T.Scene, material: T.Material) {
  const body = new Batch();
  const feather = 0x303547;
  const ivory = 0xfff9dc;
  const amber = 0xfda33c;
  body.oval(0, 0.51, 0, 0.516, 0.482, 0.496, feather, 13, 9);
  body.oval(0, 0.46, 0.163, 0.483, 0.394, 0.39, ivory, 14, 8);
  body.oval(0, 0.56, 0.52, 0.134, 0.073, 0.098, amber, 7, 5);
  body.oval(0, 0.497, 0.51, 0.09, 0.05, 0.094, 0xed7529, 6, 4);
  body.oval(0, 0.46, -0.412, 0.159, 0.107, 0.322, feather, 7, 4);
  for (const side of [-1, 1]) {
    body.oval(side * 0.176, 0.606, 0.5, 0.045, 0.053, 0.032, 0x142137, 7, 4);
    body.oval(side * 0.279, 0.5, 0.473, 0.07, 0.035, 0.019, 0xffae9a, 7, 4);
    body.oval(side * 0.149, 0.071, 0.123, 0.127, 0.067, 0.146, amber, 7, 4);
    body.oval(side * 0.061, 0.973, 0, 0.055, 0.11, 0.058, feather, 7, 4, 0, -0.52 + side * 0.58);
  }
  const wing = new Batch();
  wing.oval(0, -0.193, 0, 0.103, 0.286, 0.24, 0x252b3e, 9, 5);
  const bird = body.mesh(material);
  const flap = wing.mesh(material);
  const hats = [0x308bae, 0xc34626, 0xffbd39, 0x35997b];
  const seats = plates.map(({ x, z: front }, i) => {
    const z = front + 2.412;
    const y = ground(x, front + 1.48) + 1.28;
    const root = group(scene, x, y, z);
    const frame = group(root);
    frame.scale.setScalar(0.887);
    frame.add(bird.clone());
    const wings = [-1, 1].map((k) => {
      const o = place(flap.clone(), k * 0.423, 0.691, 0.021);
      frame.add(o);
      return o;
    });
    const bib = new Batch();
    bib.box(0, 0.29, 0.534, 0.219, 0.169, 0.052, hats[i], 0, PI / 4);
    bib.oval(0, 0.337, 0.551, 0.036, 0.036, 0.021, amber, 7, 4);
    bib.mesh(material, frame);
    return { root, frame, wings, y, x, z, loc: pt(x, z), angle: PI, high: y };
  });
  return (t: Trip, me: Hiker, party: Hiker[], dt: number) => {
    const clock = t.elapsed;
    const visible = distance(me.body, plates[0]) < 57;
    if (!visible) {
      for (const s of seats) {
        s.root.visible = false;
      }
      return;
    }
    const carrier = party.find(
      (q) => q.here && q.hand?.item === 'tarts' && !q.body.ride && distance(q.body, plates[0]) < 30,
    );
    const box = t.drops.find((q) => q.item === 'tarts' && distance(q, plates[0]) < 24);
    const snack = carrier?.body || (box ? dropPosition(t, box) : null);
    const watching = party.filter((p) => p.here && distance(p.body, plates[0]) < 10);
    const ease = 1 - exp(-Math.min(dt, 0.13) * 4.53);
    seats.forEach((s, i) => {
      const { root, frame, loc, x, y, z, wings } = s;
      // Sharing with players is a separate route. A bite by one player
      // doesn't fill any physical seat; four distinct diners clear them all.
      const full = has(t.plates, i) || has(t.drafted, 1);
      const focus = full ? pt(x, z - 1.7) : snack || watching[0]?.body;
      const phase = clock * 2.13 + i * 3.79;
      const circling = !full && !!snack;
      const a = i * 1.571 + 0.44 + 0.19 * sin(phase * 0.354);
      const goal = snack && circling ? pt(snack.x + 2.168 * sin(a), snack.z + 2.168 * cos(a)) : s;
      const d = distance(loc, goal);
      const step = Math.min(ease, (dt * 8.8) / Math.max(0.01, d));
      const jumping = circling || d > 0.21;
      if (!root.visible) {
        root.visible = true;
        loc.x = x;
        loc.z = z;
        s.high = y;
      }
      loc.x = mix(loc.x, goal.x, step);
      loc.z = mix(loc.z, goal.z, step);
      const altitude = circling ? ground(loc.x, loc.z) + 0.41 : Math.max(y, ground(loc.x, loc.z) + 0.1);
      const rise = altitude + Math.min(1.02, d * 0.443);
      s.high = mix(s.high, rise, ease);
      const hop = jumping ? 0.19 + 0.116 * sin(phase * 2.7) : Math.max(0, sin(phase * 1.28) - 0.73) * 0.758;
      place(root, loc.x, s.high + hop, loc.z);
      const dir = d > 1.2 ? bearing(loc, goal) : focus ? bearing(loc, focus) : PI + 0.47 * sin(phase * 0.6);
      s.angle += delta(s.angle, dir) * Math.min(1, ease * 1.9);
      root.rotation.y = -s.angle;
      const nibble = full && !jumping ? clamp(2.4 * sin(phase * 1.34)) : 0;
      frame.rotation.x = -0.496 * nibble - 0.034 * sin(phase);
      frame.rotation.z = 0.128 * sin(phase) * (full ? 0.42 : 1);
      const wingMotion = jumping ? 1.19 + sin(phase * 9) * 0.69 : 0.27 + 0.105 * sin(phase);
      wings[0].rotation.z = -wingMotion;
      wings[1].rotation.z = wingMotion;
    });
  };
}
