import * as T from 'three';
import type { House } from './house';
import type { Actor } from './game';
import type { Spot } from './loft';
import { floorY } from './loft';
import { clamp, dist, point, type Point } from './world';
import { type Utensil } from './cleaning-rack';
import { paint } from './materials';

export type Mess = {
  id: string;
  kind: Utensil;
  at: Point;
  goal: Point;
  yaw: number;
  enabled: boolean;
  remaining: number;
  returnAt: number;
  mark: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
};
const pi = Math.PI;
// Positions are work surfaces, not standing points. Try alternate approach
// sides if a bed, couch or newly placed desk now covers the preferred side.
const areas: [string, Utensil, number, number, number][] = [
  ['rack', 'sweep', 41.79, -1.84, pi * 0.56],
  ['kitchen', 'mop', 46.43, 3.96, pi],
  ['tiled', 'wipe', 47.884, -3.994, pi / 2],
  ['gym', 'sweep', 53.32, -2.21, pi / 2],
  ['dance', 'mop', 56.24, 4.51, pi],
  ['games', 'wipe', 58.116, 2.63, -pi / 2],
  ['pool', 'sweep', 63.9, -1.68, -pi / 2],
  ['study', 'wipe', 39.884, -2.67, pi / 2],
  ['balcony', 'mop', 35.03, -2.21, pi],
  ['sofa', 'sweep', 32.664, 2.26, pi / 2],
  ['landing', 'sweep', 25.17, 1.93, -pi / 2],
  ['stairs', 'mop', 21.7, 3.37, -pi / 2],
  ['east', 'wipe', 5.598, 2.54, -pi / 2],
  ['lounge', 'sweep', 10.17, 1.64, -pi / 2],
  ['entry', 'mop', 0.94, 3.86, pi],
  ['supper', 'sweep', -2.77, 2.98, pi],
  ['workshop', 'wipe', -5.598, 2.41, pi / 2],
  ['mill', 'sweep', -9.49, -1.54, -pi / 2],
  ['forge', 'mop', -7.93, 2.6, pi],
];

const sheet = new Map<string, T.Texture>();
function pattern(kind: Utensil | 'shine' | 'water') {
  if (!sheet.has(kind)) sheet.set(
      kind,
      paint(192, 192, (c) => {
        c.translate(96, 96);
        const oval = (x: number, y: number, a: number, b: number, r: number, tint: string) => {
          c.fillStyle = tint;
          c.beginPath();
          c.ellipse(x, y, a, b, r, 0, pi * 2);
          c.fill();
        };
        if (kind === 'sweep') {
          // Toast crumbs, two tiny leaf fragments and the shadows underneath.
          for (let i = 0; i < 17; i++) {
            const x = 18 * Math.sqrt(i) * Math.cos(i * 3.48);
            const y = 14 * Math.sqrt(i) * Math.sin(i * 3.48);
            const r = 5 + (i % 4);
            oval(x + 1, y + 3, r + 1, r / 2, i, '#39190c76');
            oval(x, y, r, r / 2, i, i % 5 ? '#cf802e' : '#82934b');
            oval(x, y - 2, r * 0.8, r / 4, i, i % 5 ? '#ffe193' : '#bed175');
          }
        } else if (kind === 'mop') {
          for (const s of [-1, 1]) {
            c.save();
            c.translate(s * 33, -s * 24);
            c.rotate(-0.42 + s * 0.29);
            for (const x of [-1, 1]) for (let i = 0; i < 6; i++) {
                oval(x * 7, i * 8 - 32, 8 - Math.abs(i - 2) * 0.5, 3.3, -x * 0.38, '#78422699');
              }
            oval(0, 28, 12, 10, 0, '#683b235b');
            c.restore();
          }
        } else if (kind === 'wipe') {
          // A faint paw mark on the plaster.
          for (const side of [-1, 1]) {
            c.save();
            c.translate(35 * side, -28 * side);
            c.rotate(side * 0.24);
            oval(0, 12, 19, 14, 0, '#69321f7b');
            for (let i = -1.5; i <= 1.5; i++) oval(i * 14, -13 + Math.abs(i) * 6, 6, 9, i * 0.34, '#68352287');
            c.restore();
          }
        } else if (kind === 'shine') {
          c.fillStyle = '#fff5ad';
          c.beginPath();
          c.moveTo(0, -92);
          for (let i = 0; i < 4; i++) {
            c.quadraticCurveTo(6, -5, 92, 0);
            c.rotate(pi / 2);
          }
          c.fill();
        } else {
          for (let i = 0; i < 5; i++) oval(0, (i - 2) * 14, 75 - 5 * Math.cos(i), 6, -0.02, '#acf6ff3c');
          for (let i = 0; i < 11; i++) {
            const x = (i - 5) * 11.8;
            const y = 55 * Math.cos(i * 3.74);
            oval(x, y, 5 + (i % 3), 4, 0, '#dbffff91');
            oval(x - 1, y - 1, 2, 1.4, 0, '#ffffffee');
          }
        }
      }),
    );
  return sheet.get(kind)!;
}
const face = new T.PlaneGeometry();
function decal(scene: T.Scene, kind: Parameters<typeof pattern>[0]) {
  const film = new T.MeshBasicMaterial({
    map: pattern(kind),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const mark = new T.Mesh(face, film);
  mark.rotation.x = -pi / 2;
  mark.visible = false;
  mark.name = `tidy-${kind}`;
  scene.add(mark);
  return mark;
}
export function wallDistance(h: House, p: Actor) {
  const dx = Math.sin(p.yaw);
  const dz = -Math.cos(p.yaw);
  const gap = (d: number) => h.free(p.x + dx * d, p.z + dz * d, 1.55, 0.023);
  for (let reach = 0.18; reach <= 0.81; reach += 0.052) {
    if (gap(reach)) continue;
    if (p.x > 20 && Math.abs(dx) > 0.7) {
      for (const x of [20, 31, 40, 48, 58, 66]) {
        if (Math.abs(x - (p.x + dx * reach)) < 0.23) return Math.max(0.25, (Math.abs(x - p.x) - 0.102) / Math.abs(dx));
      }
    }
    return reach;
  }
  return 0;
}

export class Housekeeping {
  private items: Mess[] = [];
  private nextDrop = 0;
  private mist = 0;
  private glitter = 0;
  private effects: {
    mark: ReturnType<typeof decal>;
    start: number;
    span: number;
    size: number;
    x: number;
    y: number;
    z: number;
  }[] = [];
  constructor(private h: House) {
    for (const [id, kind, x, z, yaw] of areas) {
      const mark = decal(h.scene, kind);
      mark.position.set(x, floorY(x) + (kind === 'wipe' ? 1.41 : 0.021), z);
      if (kind === 'wipe') mark.rotation.set(0, -yaw, 0);
      else mark.rotation.z = Math.sin(x) * 2.35;
      this.items.push({
        id,
        kind,
        mark,
        at: point(x, z),
        goal: point(x, z),
        yaw,
        enabled: false,
        remaining: 1,
        returnAt: 0,
      });
    }
    for (let i = 0; i < 24; i++) {
      const mark = decal(h.scene, i < 8 ? 'water' : 'shine');
      this.effects.push({ mark, start: -5, span: 0.5, size: 0, x: 0, y: 0, z: 0 });
    }
  }
  arrange() {
    const { h } = this;
    for (const q of this.items) {
      const { x, z } = q.at;
      const wall = q.kind === 'wipe';
      q.enabled = false;
      if ((x < -5.5 && h.g.save.room < 1) || (!wall && !h.free(x, z, 0, 0.27))) continue;
      for (const turn of wall ? [0] : [0, pi / 2, -pi / 2, pi]) {
        const yaw = q.yaw + turn;
        const gap = wall ? 0.55 : 0.646;
        const step = point(x - gap * Math.sin(yaw), z + gap * Math.cos(yaw));
        if (!h.free(step.x, step.z) || !h.free((step.x + x) / 2, (step.z + z) / 2, 0, 0.155)) continue;
        q.goal = step;
        q.yaw = yaw;
        q.enabled = true;
        break;
      }
    }
  }
  hide() {
    for (const { mark } of this.items) mark.visible = false;
    for (const { mark } of this.effects) mark.visible = false;
  }
  tick(show: boolean) {
    const { time, player } = this.h;
    for (const q of this.items) {
      if (q.remaining <= 0 && time >= q.returnAt && dist(player, q.at) > 4.8) q.remaining = 1;
      const { mark } = q;
      mark.visible = q.enabled && q.remaining > 0 && dist(player, q.at) < 15;
      if (!mark.visible) continue;
      const k = q.remaining;
      if (q.kind === 'sweep') {
        const trail = (1 - k) * 0.19;
        mark.position.x = q.at.x + trail * Math.cos(q.yaw);
        mark.position.z = q.at.z + trail * Math.sin(q.yaw);
      }
      const scale = (q.kind === 'wipe' ? 0.46 : 0.626) * (0.59 + k * 0.41);
      mark.scale.set(scale, scale, 1);
      mark.material.opacity = (show ? 0.92 : 0.531) * Math.sqrt(k);
    }
    for (const [i, fx] of this.effects.entries()) {
      const { mark, start, span, size, x, y, z } = fx;
      const t = clamp((time - start) / span, 0, 1);
      mark.visible = t < 1;
      if (!mark.visible) continue;
      if (i >= 8) {
        const s = size * Math.sin(t * pi);
        mark.position.set(x, y + t * 0.216, z);
        mark.quaternion.copy(this.h.camera.quaternion);
        mark.rotateZ(t * 0.85);
        mark.scale.set(s, s * 1.46, 1);
      }
      mark.material.opacity = i < 8 ? 1 - t : Math.sin(t * pi);
    }
  }
  todo() {
    return this.items.some((q) => q.enabled && q.remaining > 0);
  }
  has(tool: Spot['act']) {
    return this.items.some((q) => q.enabled && q.remaining > 0 && q.kind === tool);
  }
  targets(p: Point, tool: Utensil, skip: Set<Mess>, busy: (Mess | undefined)[], full: boolean) {
    // The working resident goes to the next reachable patch, with a small
    // preference for finishing the current room. Visitors stick to one tool.
    const rank = (a: Mess) => dist(p, a.goal) + (a.kind === tool ? 0 : 0.7);
    return this.items
      .filter((q) => q.enabled && q.remaining > 0 && !busy.includes(q) && !skip.has(q) && (full || q.kind === tool))
      .sort((a, b) => rank(a) - rank(b));
  }
  private spark(x: number, y: number, z: number, scale: number, span: number) {
    const i = 8 + (this.glitter++ % 16);
    Object.assign(this.effects[i], { start: this.h.time, x, y, z, size: scale, span });
  }
  stroke(p: Point, kind: Utensil, dt: number) {
    const { time } = this.h;
    const y = floorY(p.x);
    if (dist(p, this.h.player) < 9 && time >= this.nextDrop) {
      if (kind === 'mop') {
        this.nextDrop = time + 0.138;
        const fx = this.effects[this.mist++ % 8];
        const { mark } = fx;
        fx.start = time;
        fx.span = 0.964;
        mark.position.set(p.x, y + 0.024, p.z);
        mark.scale.set(0.517, 0.26, 1);
        mark.rotation.z = 0.175 * Math.sin(time * 2.5);
      } else {
        this.nextDrop = time + 0.335;
        this.spark(p.x + 0.13 * Math.sin(time * 3), y + (kind === 'wipe' ? 1.395 : 0.04), p.z, 0.073, 0.417);
      }
    }
    let total = 0;
    for (const q of this.items) {
      if (!q.enabled || q.kind !== kind || q.remaining <= 0 || dist(q.at, p) > (kind === 'wipe' ? 0.31 : 0.47)) continue;
      q.remaining = Math.max(0, q.remaining - dt / (kind === 'wipe' ? 1.16 : 0.73));
      if (q.remaining > 0) continue;
      q.returnAt = time + 180 + 71 * Math.abs(Math.sin(q.at.x * 15.3));
      total++;
      for (let i = 0; i < 5; i++) {
        const r = (i - 2) * 0.102;
        const markY = q.mark.position.y + 0.038;
        const d = kind === 'wipe' ? 0.052 * Math.sign(Math.sin(q.yaw)) : 0;
        this.spark(
          q.at.x + (d ? -d : r),
          markY + 0.098 * (i % 3),
          q.at.z + (d ? r : 0.052 * Math.cos(i * 2.3)),
          0.14,
          0.45 + 0.097 * i,
        );
      }
    }
    return total;
  }
  state() {
    return this.items
      .filter((q) => q.enabled)
      .map((q) => ({
        id: q.id,
        kind: q.kind,
        at: q.at,
        approach: q.goal,
        yaw: q.yaw,
        left: Math.ceil(q.remaining * 100),
      }));
  }
}
