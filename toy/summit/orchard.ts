import * as T from 'three';
import { Batch, place, group, tau } from './paint';
import { board, cup, pennants } from './craft';
import { court, clamp, distance, mix, Point } from './island';
import { radius, sugars, busy } from './fruit';
import type { Trip } from './walk';

const { sin, cos, PI } = Math;
const ivory = 0xfff6c7;
const apricot = 0xffac26;
const colors = [0x198873, 0xe55039];
const bark = 0x824125;

// A clearing by the first fork. Signs face inwards so hikers see both flavours as
// soon as they kick off. A second view of the score faces the approach from camp.
export function orchard(parent: T.Scene, m: T.Material, b: Batch) {
  const { x, z, height: h, length: l, width: w, goal: g } = court;
  for (let i = -4; i < 4; i++) {
    b.box(x + (i + 0.5) * l * 0.25, h + 0.011, z, l * 0.25 + 0.012, 0.048, w * 2 + 1.46, i % 2 ? 0x9bd766 : 0x90d264);
  }
  const line = h + 0.052;
  b.box(x, line, z, 0.113, 0.029, w * 2, ivory);
  const mark = (cx: number, cz: number, r: number, side = 0) => {
    const n = side ? 18 : 35;
    const angle = (j: number) => (side ? (side * PI * j) / n : (tau * j) / n);
    const p = (j: number): [number, number, number] => [cx + r * sin(angle(j)), line + 0.011, cz + r * cos(angle(j))];
    for (let i = 0; i < n; i++) {
      b.tube(p(i), p(i + 1), 0.059, 0.059, ivory, 5, false);
    }
  };
  mark(x, z, 3.31);
  const score = board(parent, x, h + 3.82, z + 12.04, 7.56, 2.16, '果茶杯', '三分糖  0     全糖  0', '#25564a');
  const badge = (ctx: CanvasRenderingContext2D, side: number, cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(r, r);
    ctx.fillStyle = side ? '#f96043' : '#14ba8b';
    ctx.lineWidth = 0.087;
    ctx.strokeStyle = '#fff2be';
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, tau);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8d9';
    // One leaf or three drops. A second cue beyond colour.
    const count = side ? 3 : 1;
    for (let j = 0; j < count; j++) {
      ctx.beginPath();
      ctx.ellipse(
        (j - (count - 1) / 2) * 0.49,
        0,
        count === 1 ? 0.31 : 0.159,
        count === 1 ? 0.654 : 0.412,
        0.31,
        0,
        tau,
      );
      ctx.fill();
    }
    ctx.restore();
  };
  score.emblem((ctx, height, below) => {
    const nums = below.match(/\d+/g) || ['0', '0'];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff8e2';
    ctx.font = 'bold 87px system-ui';
    ctx.fillText(nums[0], 175, height * 0.498, 116);
    ctx.fillText(nums[1], 337, height * 0.498, 116);
    ctx.fillRect(244, height * 0.47, 24, 8);
    badge(ctx, 0, 68, height / 2, 39);
    badge(ctx, 1, 444, height / 2, 39);
  });
  for (const s of [-1, 1]) {
    const dx = x + s * l;
    const col = colors[Number(s > 0)];
    b.pole(x + s * 3.32, h - 0.36, z + 12.21, 5.83, 0.118, 0.115, bark);
    b.oval(x + s * 3.32, h + 5.47, z + 12.21, 0.28, 0.29, 0.28, apricot);
    b.pole(x + s * (l + 1.23), h - 0.55, z - w - 1.2, 4.39, 0.125, 0.129, bark);
    b.oval(x + s * (l + 1.23), h + 3.92, z - w - 1.2, 0.269, 0.285, 0.269, apricot);
    b.box(x, line, z + s * w, (l + 0.12) * 2, 0.021, 0.143, ivory);
    b.box(dx, line, z, 0.118, 0.02, w * 2, ivory);
    mark(dx, z, g + 0.17, -s);
    for (let j = -5; j <= 5; j++) {
      b.box(x + j * 2.77, h + 0.15, z + s * (w + 1.08), 2.66, 0.311, 0.479, j % 2 ? ivory : col);
    }
    for (const side of [-1, 1]) {
      const end = z + side * g;
      b.box(dx, h + 0.219, z + side * ((w + g) * 0.5), 0.54, 0.472, w - g, ivory);
      b.pole(dx, h - 0.061, end, 4.71, 0.205, 0.205, col, 11);
      b.tube([dx, h + 4.44, end], [dx + 1.76 * s, h + 1.35, end], 0.09, 0.09, ivory, 7);
      b.oval(dx, h + 4.57, end, 0.32, 0.32, 0.32, apricot, 10);
      for (let j = 0; j < 5; j++) {
        b.pole(dx, h + 0.34 + j * 0.851, end, 0.328, 0.218, 0.218, ivory, 11);
      }
    }
    for (let j = -5; j <= 5; j++) {
      const k = z + (j * g) / 5;
      b.tube([dx + s * 1.863, h + 0.12, k], [dx + s * 1.72, h + 2.16, k], 0.023, 0.023, ivory, 4);
      b.tube([dx + s * 1.72, h + 2.16, k], [dx + s * 0.124, h + 4.34, k], 0.023, 0.023, ivory, 4);
    }
    for (let j = 0; j < 4; j++) {
      const x0 = dx + s * (j < 2 ? 1.73 : j === 2 ? 1.3 : 0.54);
      b.tube([x0, h + j + 0.56, z - g], [x0, h + j + 0.56, z + g], 0.028, 0.028, ivory, 5);
    }
    b.box(dx, h + 4.56, z, 0.474, 0.41, 2 * g + 0.17, col);
    b.box(dx, h + 4.93, z, 1.64, 0.36, 3.88, col);
    cup(b, dx, h + 5.02, z, 3.471, true);
    board(
      parent,
      dx - s * 0.88,
      h + 4.826,
      z,
      4.52,
      1.47,
      sugars[Number(s > 0)],
      '',
      s < 0 ? '#127762' : '#bd3926',
      (-s * PI) / 2,
    ).emblem((ctx, height) => badge(ctx, Number(s > 0), 256, height / 2, height * 0.364));
  }
  pennants(b, [x - l - 1.23, h + 3.73, z - w - 1.2], [x + l + 1.23, h + 3.73, z - w - 1.2], 21, 0.735);
  pennants(b, [x - l, h + 4.46, z + g], [x - 3.32, h + 5.23, z + 12.21], 10, 1.22);
  pennants(b, [x + 3.32, h + 5.23, z + 12.21], [x + l, h + 4.46, z + g], 10, 1.22);
  b.pole(x, h + 0.012, z + 11.61, 0.167, 0.915, 1.07, 0xe4742d, 15);
  b.pole(x, h + 0.166, z + 11.61, 0.037, 0.993, 0.91, 0xffdb59, 15);
  let result = '';
  return (t: Trip) => {
    const tally = t.fruit.tally.join();
    if (tally === result) {
      return;
    }
    result = tally;
    const [left, right] = t.fruit.tally;
    score.draw('果茶杯', `三分糖  ${left}       全糖  ${right}`);
  };
}
export function giantOrange(parent: T.Scene, material: T.Material) {
  const play = group(parent);
  const ball = group(play);
  const shape = new Batch();
  shape.oval(0, 0, 0, radius, radius * 0.99, radius, 0xff9314, 21, 15);
  shape.oval(-0.131, 1.061, 0.029, 0.18, 0.069, 0.17, 0xd4701a);
  shape.tube([-0.114, 1.036, 0], [0.018, 1.331, -0.041], 0.066, 0.045, bark);
  shape.oval(0.251, 1.332, 0, 0.425, 0.11, 0.192, 0x49a641, 9, 5, 0, 0.28);
  shape.oval(-0.252, 1.29, 0, 0.331, 0.079, 0.153, 0x7dc73b, 7, 5, 0, -0.306);
  for (let j = 0; j < 21; j++) {
    const a = j * 2.718;
    const d = -0.872 + 0.085 * j;
    const r = radius * Math.sqrt(1 - d * d);
    shape.oval(
      cos(a) * r * 0.973,
      d * radius,
      sin(a) * r * 0.973,
      0.076,
      0.067,
      0.064,
      j % 2 ? 0xe57015 : 0xffbe34,
      6,
      4,
    );
  }
  for (const s of [-1, 1]) {
    shape.oval(0, 0, 1.048 * s, 0.402, 0.398, 0.079, ivory, 16, 6);
    shape.oval(0, 0, 1.087 * s, 0.348, 0.348, 0.061, apricot, 12, 6);
    for (let j = 0; j < 7; j++) {
      const a = (j * tau) / 7;
      shape.tube([0, 0, 1.146 * s], [0.325 * cos(a), 0.325 * sin(a), 1.118 * s], 0.023, 0.02, ivory, 4);
    }
  }
  const fruit = shape.mesh(material, ball);
  const shadowMesh = new Batch();
  shadowMesh.oval(0, 0, 0, 1.045, 0.021, 0.863, 0x66ab48, 17, 4);
  const shadow = shadowMesh.mesh(material, play);
  const axis = new T.Vector3();
  let seen = false;
  return (t: Trip, me: Point, dt: number) => {
    play.visible = distance(me, court) < 111;
    if (!play.visible) {
      seen = false;
      return;
    }
    const o = t.fruit;
    const d = t.elapsed - o.scored;
    const scoring = busy(o, t.elapsed);
    const size = scoring ? clamp(1 - d * 1.71) : 1;
    const boost = scoring ? d * 2.24 : 0;
    const pressed = Math.max(0, 1 - 9 * (t.elapsed - o.touch)) * 0.21;
    const ease = seen && dt < 0.246 && dt > 0 && d > 3.09 ? 1 - Math.exp(-dt * 20) : 1;
    const ox = ball.position.x;
    const oz = -ball.position.z;
    const posX = mix(ox, o.x, ease);
    const posZ = mix(oz, o.z, ease);
    const posY = mix(ball.position.y, court.height + radius + o.y + boost, ease);
    if (seen && !scoring) {
      axis.set(-(posZ - oz), 0, -(posX - ox));
      const rate = axis.length() / radius;
      if (rate > 0.00002) {
        fruit.rotateOnWorldAxis(axis.normalize(), rate);
      }
    }
    seen = true;
    ball.scale.set(size * (1 + pressed), size * (1 - pressed), size);
    place(ball, posX, posY, posZ);
    place(shadow, posX, court.height + 0.091, posZ);
    shadow.scale.setScalar((1 - clamp(o.y * 0.093)) * size);
    ball.visible = size > 0.015;
    shadow.visible = ball.visible;
  };
}
