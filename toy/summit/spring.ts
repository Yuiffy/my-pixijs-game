import type * as T from 'three';
import { type spouts, riverAt, whitewater } from './brook';
import { ground, clamp, bearing, smooth } from './island';
import { Batch, group, place, tau, type V } from './paint';
import type { Builder } from './garden';

type Spring = (typeof spouts)[number];
const { PI, sin, cos } = Math;
const shell = 0xffb492;
const cream = 0xffefd0;

// Alternating ridges taper from a scalloped lip to the hinge of the shell.
function fan(b: Batch) {
  const sections = 18;
  const point = (i: number, d: number): V => {
    const a = 2.52 * (i / sections - 0.5);
    const r = d * (3.29 + 0.62 * cos(a) + (i % 2 ? 0.16 : 0));
    return [sin(a) * r * 0.885, (0.46 * cos(a) + (i % 2 ? 0.19 : 0)) * d + sin(PI * d) * 0.45, r * cos(a)];
  };
  for (let i = 0; i < sections; i++) {
    const edge = point(i, 1);
    const next = point(i + 1, 1);
    const mid = point(i, 0.58);
    const other = point(i + 1, 0.58);
    b.tri([0, 0, 0], mid, other, i % 2 ? 0xef6655 : 0xd85150, undefined, shell);
    b.quad(mid, edge, next, other, i % 2 ? 0xffb39c : 0xff8d7a);
    b.tube(edge, next, 0.106, 0.106, cream, 5, false);
    if (i % 2) {
      const v = point(i, 0.834);
      b.oval(...v, 0.126, 0.147, 0.17, 0xfff2c4, 5, 3);
    }
  }
}
function pearl(b: Batch) {
  b.oval(0, -0.238, -0.36, 3.26, 0.808, 2.43, 0x795b66, 10, 4, 0.08);
  b.oval(0, 0.237, 0, 2.81, 0.551, 1.92, shell, 12, 4);
  b.oval(0, 0.53, 0, 2.667, 0.257, 1.786, cream, 12, 4);
  b.oval(0, 0.68, 0, 2.23, 0.123, 1.46, 0xef796c, 12, 4);
  for (let i = 0; i < 9; i++) {
    const a = (i * PI) / 8;
    b.oval(cos(a) * 2.39, 0.76, sin(a) * 1.56, 0.312, 0.196, 0.312, 0xffdbac, 6, 4);
  }
}
function pupil(b: Batch) {
  b.oval(0, 0.823, 0, 0.823, 0.71, 0.819, 0xffc137, 10, 6);
  b.oval(0, 0.752, 0.266, 0.732, 0.594, 0.667, cream, 10, 5);
  b.oval(0, 1.28, 0.22, 0.699, 0.659, 0.736, 0xffd646, 10, 6);
  b.oval(0, 1.327, 0.962, 0.32, 0.121, 0.267, 0xf47021, 7, 4);
  b.oval(0, 0.98, -0.696, 0.316, 0.18, 0.456, 0xffaa31, 7, 4);
  for (const k of [-1, 1]) {
    b.oval(k * 0.377, 1.45, 0.814, 0.086, 0.117, 0.063, 0x402e35, 5, 4);
    b.oval(k * 0.469, 1.302, 0.749, 0.114, 0.072, 0.066, 0xff8141, 5, 4);
    b.oval(k * 0.307, 0.095, 0.216, 0.206, 0.131, 0.286, 0xf67832, 5, 4);
  }
}
export function shellSpring(p: Spring, cover: T.Material, bloom: T.Material, small: boolean): Builder {
  return (at) => {
    const lip = riverAt(p.s + 4.4, -4.7);
    const base = ground(p.x, p.z);
    const facing = group(at);
    facing.rotation.y = -bearing(p, lip);
    const scale = group(facing);
    scale.scale.setScalar(p.size);
    const draw = (where: T.Group, paint: (b: Batch) => void, m = cover) => {
      const batch = new Batch(small);
      paint(batch);
      return batch.mesh(m, where);
    };
    draw(scale, pearl);
    const valve = place(draw(scale, fan), 0, 0.55, -1.52);
    const jewel = place(
      draw(scale, (b) => {
        b.oval(0, 0, 0, 0.988, 0.988, 0.988, 0xfff6eb, 14, 9);
        b.oval(-0.34, 0.38, 0.813, 0.202, 0.225, 0.114, 0xffffff, 8, 4);
      }),
      0,
      1.43,
      0,
    );
    const arc = group(facing);
    const distance = Math.hypot(lip.x - p.x, lip.z - p.z);
    const jet = (u: number): V => [
      0,
      (1 - u) * 1.34 * p.size + (lip.h - base) * u + 10.61 * p.size * u * (1 - u),
      0.71 * p.size + u * (distance - 0.71 * p.size),
    ];
    draw(
      arc,
      (b) => {
        for (let i = 0; i < 13; i++) {
          const v = i / 13;
          b.tube(jet(v), jet(v + 1 / 13), 0.257 + v * 0.107, 0.289 + v * 0.107, 0x51cae8, 7, false);
        }
        for (let i = 0; i < 11; i++) {
          const a = (i * tau) / 11;
          b.oval(
            cos(a) * 1.13,
            lip.h - base + 0.196,
            distance + sin(a),
            0.644,
            (i % 3) * 0.186 + 0.169,
            0.67,
            0xc2f8f3,
            6,
            3,
          );
        }
      },
      bloom,
    );
    const spray = draw(
      arc,
      (b) => {
        for (let i = 0; i < 19; i++) {
          const a = i * 2.39;
          const r = 0.42 + (i % 4) * 0.32;
          b.oval(r * cos(a), 0.29 + (i % 6) * 0.281, r * sin(a), 0.085, 0.165, 0.085, 0xc2f8ff, 5, 3);
        }
      },
      bloom,
    );
    place(spray, 0, lip.h - base, distance);
    const chick = group(at);
    draw(chick, pupil);
    const wings = [-1, 1].map((k) => place(
        draw(chick, (b) => {
          b.oval(k * 0.437, 0, 0, 0.748, 0.131, 0.36, 0xffac28, 8, 4);
          b.oval(k * 1, 0, -0.09, 0.36, 0.091, 0.334, cream, 6, 4);
        }),
        k * 0.632,
        1.03,
        0,
      ),);
    const trail = draw(
      at,
      (b) => {
        for (const k of [-1, 1]) for (let i = 1; i < 15; i++) {
            const r = 0.12 + (i % 3) * 0.036;
            b.oval(
              k * (0.459 + i * 0.104),
              0.18 + sin(i * 0.67) * 0.084,
              -i * 0.257,
              r,
              r * 0.92,
              r * 1.46,
              0xdbfffe,
              5,
              3,
            );
          }
      },
      bloom,
    );
    return (session, w, cam, t, dt, less) => {
      const now = session.t.elapsed;
      const age = p.source < 0 ? now + 12 : w.tasks[p.source].win < 0 ? -1 : now - w.tasks[p.source].win;
      const open = smooth(0, 0.83, age);
      valve.rotation.x = 0.05 + 1.539 * open;
      jewel.scale.setScalar(open);
      jewel.position.y = 1.49 + (less ? 0 : 0.093 * sin(t * 2.61));
      arc.visible = open > 0.15;
      arc.scale.set(open, open, open);
      spray.rotation.y = less ? 0 : t * 1.97;
      spray.scale.y = less ? 0.85 : 0.861 + sin(t * 4.71) * 0.241;

      // A chick waits on the bank, springs into the foam and rides away.
      // Its silhouette teaches the same jump that the player can repeat.
      const phase = age < 0 || less ? 0 : age % 10.8;
      const launch = clamp((phase - 1.3) / 1.17);
      const glide = Math.max(0, phase - 2.47);
      const s = p.s + 11.8 + 4 * launch + 16.42 * glide;
      const q = riverAt(s, -10.9 * (1 - launch) + whitewater(s) * launch);
      const y = (1 - launch) * ground(q.x, q.z) + launch * q.h + 10.47 * launch * (1 - launch);
      const angle = Math.atan2(q.dx, q.dz) + ((1 - launch) * PI) / 2;
      chick.visible = phase < 6.82;
      const plunge = smooth(6.27, 6.82, phase);
      place(chick, q.x - p.x, y - base + 0.05 + 0.116 * Math.abs(sin(t * 3)) - plunge * 2.5, q.z - p.z);
      chick.rotation.y = -angle;
      chick.rotation.x = 0.147 * sin(phase * 4.59) - 0.147 * launch - 0.99 * plunge;
      chick.scale.setScalar(0.86 * (age < 0 || less ? 1 : smooth(0, 0.39, phase)));
      for (let i = 0; i < 2; i++) wings[i].rotation.z = (i ? 1 : -1) * (-1.24 + 1.34 * smooth(0.02, 0.5, launch) + 0.129 * sin(t * 9));
      trail.visible = glide > 0 && phase < 6.79;
      place(trail, q.x - p.x, q.h - base + 0.061, q.z - p.z);
      trail.rotation.y = -angle;
      trail.scale.setScalar((1 - plunge) * smooth(0, 0.19, glide));
    };
  };
}
