import type { House } from './house';
import type { Actor } from './entity';
import { angle, clamp, delta, dist, point, type Point } from './world';

// Both paths are parameterised together, once per invitation. The game can
// interpolate them at any frame rate without the rear walker catching up.
const hz = 30;
type Foot = Point & { node: number };
type Path = { bends: Point[]; frames: Foot[]; start: number; left: number };
type Pair = [Path, Path];
const delay = [9, 12, 6, 15, 18, 3, 21, -6, -9, -12, 24, -15, 27, -18, 30, -21, 34, -25, -31];

function hit(h: House, a: Point, b: Point) {
  const count = Math.ceil(dist(a, b) / 0.029);
  for (let i = 1; i <= count; i++) {
    const x = a.x + (b.x - a.x) * (i / count);
    const z = a.z + (b.z - a.z) * (i / count);
    // Include the half-sample margin at turns, keeping the exact
    // footprint at a seat that intentionally meets a wall.
    const radius = i > 1 && i < count - 1 ? 0.325 : 0.31;
    if (!h.free(x, z, 0, radius)) return point(x, z);
  }
}
function corners(h: House, p: Point, route: Point[]) {
  const steps = [point(p.x, p.z)];
  for (const b of route) {
    const a = steps[steps.length - 1];
    if (dist(a, b) < 0.001) continue;
    const edge = hit(h, a, b);
    if (edge) {
      // A shortcut may just touch a corner missed by the coarse route
      // simplifier. Move that bend into the aisle, keeping the destination.
      const yaw = angle(a, b);
      for (const d of [0.063, -0.063, 0.159, -0.159, 0.271, -0.271]) {
        const q = point(edge.x + Math.cos(yaw) * d, edge.z + Math.sin(yaw) * d);
        if (!hit(h, a, q) && !hit(h, q, b)) {
          steps.push(q);
          break;
        }
      }
    }
    steps.push(b);
  }
  return steps;
}
function trace(bends: Point[]): Path {
  const frames: Foot[] = [{ ...bends[0], node: 0 }];
  for (let i = 1; i < bends.length; i++) {
    const a = bends[i - 1];
    const b = bends[i];
    const len = dist(a, b);
    if (!len) continue;
    const turn =
      i === bends.length - 1 ? 1 : Math.min(0.875, Math.abs(delta(angle(a, b), angle(b, bends[i + 1]))) * 0.52);
    let at = 0;
    while (at < len) {
      const ease = 3.19 - turn * Math.max(0, 2.04 - (len - at) * 2.5);
      const pace = Math.min(ease, 1.26 + frames.length * 0.34);
      at = Math.min(len, at + pace / hz);
      frames.push({ x: a.x + ((b.x - a.x) * at) / len, z: a.z + ((b.z - a.z) * at) / len, y: 0, node: i });
    }
  }
  return { bends, frames, start: 0, left: bends.length - 1 };
}
function footAt(p: Path, i: number) {
  return p.frames[clamp(i, 0, p.frames.length - 1)];
}
function timing(paths: Pair) {
  const [a, b] = paths;
  let score = -Infinity;
  let min = 0;
  let near = 0;
  let offset = 0;
  for (const shift of delay) {
    let cost = 0;
    let separation = 10;
    let t = 0;
    const end = Math.max(a.frames.length, b.frames.length + shift);
    for (let k = Math.min(0, shift); k < end; k++) {
      const p = footAt(a, k);
      const q = footAt(b, k - shift);
      const sq = (p.x - q.x) ** 2 + (p.z - q.z) ** 2;
      if (sq < separation) {
        separation = sq;
        t = k;
      }
      if (sq < 0.445) cost += 0.445 - sq;
    }
    const candidate = Math.min(0.74, Math.sqrt(separation)) - cost * 0.021 - Math.abs(shift - 9) * 0.0017;
    if (candidate > score) {
      score = candidate;
      min = Math.sqrt(separation);
      near = t;
      offset = shift;
    }
    if (min >= 0.714) break;
  }
  return { paths, score, min, near, offset };
}
// Swapping sides at a table and passing an already seated partner can
// require a short arc even when one of the two sets out early.
export function approach(h: House, actor: Actor, hero: Point[], partner: Point[]) {
  let best = timing([trace(corners(h, h.player, hero)), trace(corners(h, actor, partner))]);
  for (let pass = 0; pass < 3 && best.min < 0.612; pass++) {
    const old = best;
    for (const i of [1, 0]) {
      const path = old.paths[i];
      const other = old.paths[1 - i];
      const frame = old.near - (i ? old.offset : 0);
      if (frame < 0 || frame >= path.frames.length) continue;
      const center = footAt(other, old.near - (i ? 0 : old.offset));
      const j = Math.max(1, footAt(path, frame).node);
      const a = path.bends[j - 1];
      const b = path.bends[j];
      if (!b) continue;
      const dir = angle(a, b);
      for (const r of [0.81, -0.81, 1.02, -1.02, 0.58, -0.58]) {
        const q = point(center.x + r * Math.cos(dir), center.z + r * Math.sin(dir));
        if (!h.free(q.x, q.z) || hit(h, q, b)) continue;
        // On a long aisle it can be necessary to finish passing the
        // sofa before merging towards the other side of the balcony.
        let from = a;
        if (hit(h, a, q)) {
          if (dist(a, b) < 1.3) continue;
          const merge = [0.32, 0.58, 0.79, 0.9]
            .map((t) => point(a.x + t * (b.x - a.x), a.z + t * (b.z - a.z)))
            .find((p) => !hit(h, p, q));
          if (!merge) continue;
          from = merge;
        }
        const bends = path.bends.slice();
        bends.splice(j, 0, q);
        // A detour may already clear the next corner. Don't step back
        // into the other person's place to visit a redundant waypoint.
        if (j + 2 < bends.length && !hit(h, q, bends[j + 2])) bends.splice(j + 1, 1);
        if (from !== a) bends.splice(j, 0, from);
        else if (j > 1 && !hit(h, bends[j - 2], q)) bends.splice(j - 1, 1);
        const next = trace(bends);
        const choice = timing(i ? [other, next] : [next, other]);
        if (choice.score > best.score + 0.001) best = choice;
        if (best.min >= 0.67) break;
      }
      if (best.min >= 0.67) break;
    }
    if (old === best) break;
  }
  const [player, guest] = best.paths;
  player.start = Math.max(0, -best.offset);
  guest.start = Math.max(0, best.offset);
  return best.paths;
}
export function walkToPlace(a: Actor, p: Path, t: number, dt: number) {
  const f = Math.max(0, t * hz - p.start);
  const i = Math.floor(f);
  const x = footAt(p, i);
  const y = footAt(p, i + 1);
  const aim = footAt(p, i + 4);
  const px = x.x + (y.x - x.x) * (f - i);
  const pz = x.z + (y.z - x.z) * (f - i);
  const d = Math.hypot(a.x - px, a.z - pz);
  a.act = 'idle';
  a.pace = dt > 0 ? d / dt : 0;
  if (dist(a, aim) > 0.002) a.yaw += clamp(delta(a.yaw, angle(a, aim)), -dt * 6.31, dt * 6.31);
  a.x = px;
  a.z = pz;
  a.walk += d * 3.088;
  p.left = i + 1 >= p.frames.length ? 0 : p.bends.length - Math.max(1, y.node);
}
