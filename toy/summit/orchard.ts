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
const enamel = ['#116752', '#bc3925'];
const white = '#fff8dc';
type Pen = CanvasRenderingContext2D;

function oval(g: Pen, x: number, y: number, w: number, h: number, color: string, angle = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, w, h, angle, 0, tau);
  g.fill();
}

// Match the shield over the goal to the team's counter. A red-green
// distinction alone would not be enough on a small screen.
function shield(g: Pen, team: number, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  g.fillStyle = team ? '#e4472c' : '#079879';
  g.strokeStyle = white;
  g.lineWidth = 0.11;
  g.beginPath();
  g.moveTo(-0.94, -0.86);
  g.lineTo(0.94, -0.86);
  g.quadraticCurveTo(1.07, 0.59, 0, 1);
  g.quadraticCurveTo(-1.07, 0.59, -0.94, -0.86);
  g.fill();
  g.stroke();
  for (let i = -team; i <= team; i++) oval(g, i * 0.49, -0.055, team ? 0.16 : 0.29, team ? 0.39 : 0.55, white, 0.26);
  g.restore();
}

function lettering(g: Pen, msg: string, at: number, max: number) {
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = white;
  g.font = '900 78px system-ui';
  const metrics = g.measureText(msg);
  g.fillText(msg, at, (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2 || 26, max);
}

// The woodwork belongs to the defending team. The orange passing into
// that goal awards the other team a point. Flip to the scorer on impact.
function goalMark(g: Pen, h: number, defender: number, hit: boolean) {
  g.translate(0, h / 2);
  if (hit) {
    g.fillStyle = enamel[1 - defender];
    g.fillRect(11, 11 - h / 2, 490, h - 22);
  } else {
    shield(g, defender, 71, 0, 47);
    g.fillStyle = '#ffdb69';
    g.fillRect(177, -7, 68, 14);
    g.beginPath();
    g.moveTo(240, -24);
    g.lineTo(269, 0);
    g.lineTo(240, 24);
    g.fill();
    oval(g, 172, 4, 29, 29, '#ff9814');
    oval(g, 167, -28, 17, 8, '#a6ed70', 0.43);
    oval(g, 162, -4, 8, 5, '#ffdf79', -0.55);
  }
  shield(g, 1 - defender, hit ? 177 : 328, 0, hit ? 53 : 44);
  lettering(g, '+1', hit ? 309 : 439, hit ? 132 : 97);
}

// The reward is cooperative: fill both sides once, even if the scores
// differ. Reverse the order on the back so the shield points to its net.
function tallyMark(g: Pen, h: number, tally: number[], reverse: number) {
  g.translate(256, h / 2);
  for (const s of [-1, 1]) {
    const team = Number(s * reverse > 0);
    // The path behind the field is uphill. Put the numbers on the outside
    // of the shields there, clear of the player's silhouette when descending.
    const uphill = reverse < 0;
    shield(g, team, s * (uphill ? 155 : 196), 0, uphill ? 27 : 35);
    lettering(g, String(tally[team]), s * (uphill ? 213 : 129), uphill ? 48 : 69);
    const dot = s * (uphill ? 91 : 68);
    oval(g, dot, 0, 21, 21, white);
    oval(g, dot, 0, 16, 16, tally[team] ? '#ffcf40' : '#21453f');
    if (tally[team]) {
      g.lineWidth = 6;
      g.strokeStyle = '#224239';
      g.beginPath();
      g.moveTo(dot - 11, -1);
      g.lineTo(dot - 3, 8);
      g.lineTo(dot + 11, -8);
      g.stroke();
    }
  }
  const ready = tally.every(Boolean);
  oval(g, 0, 0, 39, 27, ready ? '#ffd758' : white);
  oval(g, 0, 0, 33, 21, ready ? '#ff8ca7' : '#bc9899');
  for (const s of [-1, 1]) oval(g, s * 12, 1, 7, 12, '#562f43', 0.17 * s);
}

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
  let tally = [0, 0];
  let gate = -1;
  const scores = [1, -1].map((face) => {
    const sign = board(
      parent,
      x,
      h + 4.76,
      z + 12.21 - face * 0.17,
      7.56,
      2.16,
      '果茶杯',
      '',
      '#21453f',
      face > 0 ? 0 : PI,
    );
    sign.emblem((ctx, height) => tallyMark(ctx, height, tally, face));
    return sign;
  });
  const goals: ReturnType<typeof board>[][] = [];
  const goalFace = (s: number, face: number) => {
    const side = Number(s > 0);
    const sign = board(
      parent,
      x + s * (l - face * 0.89),
      h + 4.98,
      z,
      5.92,
      1.69,
      sugars[side],
      '',
      enamel[side],
      (-s * face * PI) / 2,
    );
    sign.emblem((ctx, height) => goalMark(ctx, height, side, gate === side));
    return sign;
  };
  for (const s of [-1, 1]) {
    const dx = x + s * l;
    const defender = Number(s > 0);
    const col = colors[defender];
    b.pole(x + s * 3.32, h - 0.36, z + 12.21, 6.48, 0.118, 0.115, bark);
    b.oval(x + s * 3.32, h + 6.12, z + 12.21, 0.28, 0.29, 0.28, apricot);
    b.pole(x + s * (l + 1.23), h - 0.55, z - w - 1.2, 4.39, 0.125, 0.129, bark);
    b.oval(x + s * (l + 1.23), h + 3.92, z - w - 1.2, 0.269, 0.285, 0.269, apricot);
    b.box(x, line, z + s * w, (l + 0.12) * 2, 0.021, 0.143, ivory);
    b.box(dx, line, z, 0.118, 0.02, w * 2, ivory);
    mark(dx, z, g + 0.17, -s);
    for (let j = -5; j <= 5; j++) {
      b.box(x + j * 2.77, h + 0.15, z + s * (w + 1.08), 2.66, 0.311, 0.479, j % 2 ? colors[Number(j > 0)] : ivory);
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
    goals.push([goalFace(s, 1), goalFace(s, -1)]);
    // Leave the view through the near sideline clear of bunting.
    pennants(b, [dx, h + 4.46, z - g], [dx + s * 1.23, h + 3.73, z - w - 1.2], 6, 0.7);
    pennants(b, [dx, h + 4.46, z + g], [x + s * 3.32, h + 6.12, z + 12.21], 10, 1.22);
  }
  b.pole(x, h + 0.012, z + 11.61, 0.167, 0.915, 1.07, 0xe4742d, 15);
  b.pole(x, h + 0.166, z + 11.61, 0.037, 0.993, 0.91, 0xffdb59, 15);
  let result = -1;
  return (t: Trip) => {
    const [left, right] = t.fruit.tally;
    const next = busy(t.fruit, t.elapsed) ? t.fruit.gate : -1;
    if (gate !== next || result < 0) {
      gate = next;
      goals.forEach((faces, i) => {
        const msg = gate === i ? `${sugars[1 - i]} +1` : `${sugars[i]} 守门`;
        for (const face of faces) face.draw(msg, gate === i ? '' : `进球 · ${sugars[1 - i]} +1`);
      });
    }
    if (result !== left + right || tally[0] !== left) {
      result = left + right;
      tally = [left, right];
      const title = left && right ? '鲜橙茶开喝！' : '两队各进一球';
      scores[0].draw(title, `三分糖  ${left}       全糖  ${right}`);
      scores[1].draw(title, `全糖  ${right}       三分糖  ${left}`);
    }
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
