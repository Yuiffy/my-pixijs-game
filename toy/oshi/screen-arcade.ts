import { names, type Role } from './entity';
import { boatAt, riverEnd, shelves, padColors, type ConsolePlay } from './screen-games';
import {
  type Ink,
  white,
  black,
  sin,
  cos,
  PI,
  mark,
  oval,
  word,
  box,
  line,
  curve,
  grad,
  pose,
  shine,
  ramp,
} from './screen-ink';

const gold = padColors[0];
const bay = '#13395b';
const mint = '#9ef4ec';
const rose = '#fb6874';

function current(c: Ink, x: number, y: number, w: number, t: number) {
  box(c, '#0e4f7a83', x - w, y - 19, w * 2, 57, 11);
  box(c, '#ffe488', x - w, y - 24, w * 2, 57, 11);
  box(c, '#ee8c25', x - w + 3, y - 21, w * 2 - 6, 51, 9);
  for (let k = 0; k < 2; k++) {
    const at = y - k * 17 + 3 * sin(t * 8);
    line(c, '#ac5827', 10, x - 15, at + 22, x, at + 8, x + 15, at + 22);
    line(c, k ? white : '#fff483', 7, x - 15, at + 20, x, at + 5, x + 15, at + 20);
  }
  if (sin(t * 5) > 0.35) shine(c, x + w - 2, y - 18, 10, white);
}

function helm(c: Ink, color: string, t: number, speed: number, active: boolean) {
  oval(c, '#04314269', 3, 6, 23, 43);
  for (const side of [-1, 1]) {
    const a = t * 13 + Math.abs(speed) * 0.013;
    const tip = side * (31 + 1.8 * sin(a));
    const at = 5 - cos(a) * 27;
    line(c, white, 3, side * 4, 2, tip, at);
    line(c, active ? gold : '#ffd39f', 8, tip, at, tip + 4 * side, at * 1.28);
    if (sin(a) > 0) line(c, mint, 3.5, tip, at + 10, tip + 8 * side, at + 17);
  }
  for (const [paint, k, offset] of [
    [bay, 1.12, 1],
    [white, 1.04, 0],
    [color, 1, -2],
  ] as const) {
    c.beginPath();
    c.moveTo(0, -44 * k + offset);
    c.quadraticCurveTo(-34 * k, -7, -14 * k, 37 * k + offset);
    c.lineTo(14 * k, 37 * k + offset);
    c.quadraticCurveTo(34 * k, -7, 0, -44 * k + offset);
    c.fillStyle = paint;
    c.fill();
  }
  oval(c, '#152f46', 0, 4, 14, 23);
  box(c, '#9ed6e8', -11, -2, 22, 21, 6);
  oval(c, black, 0, 2, 13);
  oval(c, color, 0, 0, 12);
  oval(c, white, -4, -4, 4, 3);
  line(c, white, 3, -6, -24, 0, -29, 6, -24);
}

function raceCourt(c: Ink, g: ConsolePlay, tags: string[]) {
  const t = g.time;
  const width = 746 / g.count;
  box(c, grad(c, 0, 450, '#0782af', '#1575b5', '#0b608c'), 0, 0, 800, 450);
  for (let i = 0; i < 2; i++) {
    pose(c, i ? 800 : 0, 0, 1, 0, !!i);
    box(c, '#1d4459', 0, 0, 25, 450);
    box(c, '#d2915d', 0, 0, 17, 450);
    for (let y = ((t * 183) % 94) - 94; y < 460; y += 94) {
      box(c, '#f1b879', 0, y, 16, 84);
      oval(c, '#154153', 7, y, 16);
      oval(c, gold, 7, y, 12);
      oval(c, '#ae5539', 7, y, 7);
    }
    c.restore();
  }
  for (let j = 0; j < g.count; j++) {
    const b = g.boats[j];
    const mid = width * (j + 0.5) + 27;
    const color = padColors[j];
    const water = b.distance;
    const dist = riverEnd - b.distance;
    pose(c, mid, 0);
    c.beginPath();
    c.rect(-width * 0.5, 0, width, 450);
    c.clip();
    if (j) box(c, '#0e4564', -width * 0.5, 0, 5, 450);
    const xScale = width / 182;
    const sx = b.x * xScale;
    for (let k = 0; k < 54; k++) {
      const x = 0.465 * sin(k * 2.4) * width;
      const y = ((water + 28 * t + k * 191) % 494) - 15;
      line(c, k % 5 ? '#8effeb60' : '#bedfef80', k % 5 ? 2 : 4, x, y, x + 4, y + 4, x + 11, y - 3);
    }
    if (j) for (let y = (water % 73) - 73; y < 468; y += 73) {
        box(c, gold, -width * 0.5, y, 9, 34, 3);
        box(c, white, -width * 0.5, y + 8, 10, 11);
      }
    for (const gate of g.gates) {
      const y = boatAt - gate.at + b.distance;
      if (y < 31 || y > 491) continue;
      const x = gate.x * xScale;
      if (gate.danger) {
        oval(c, '#003e6670', x, y + 3, 25, 21);
        oval(c, white, x, y, 23, 19);
        oval(c, rose, x, y - 3, 21, 18);
        for (const side of [-1, 1]) line(c, white, 5, x - 7, y - 4 - side * 7, x + 7, y - 4 + side * 7);
      } else current(c, x, y, 27 * xScale, t);
    }
    const finish = boatAt - dist;
    if (finish > 22) {
      for (let i = 0; i < Math.ceil(width / 16); i++) for (let j2 = 0; j2 < 2; j2++) {
          box(c, (i + j2) % 2 ? white : bay, i * 16 - width * 0.5, finish - 16 + j2 * 16, 16.5, 16.5);
        }
    }
    const offset = b.finish ? Math.min(111, 167 * (g.running - b.finish)) : 0;
    pose(c, sx, boatAt - offset, 1, b.vx * 0.0013);
    if (!b.finish && g.running > 0) {
      for (const side of [-1, 1]) {
        const x = side * (b.boost ? 44 : 36);
        curve(c, b.boost ? '#ffe994c4' : '#d3fff075', b.boost ? 13 : 6, side * 15, 4, side * 17, 20, x, 109);
        for (let i = 0; i < 8; i++) {
          const y = 16 + ((t * 289 + i * 43) % 120);
          oval(c, '#bfffffba', side * (13 + y * 0.24 + sin(i) * 9), y, 4 + sin(i) * 2, 6 + cos(i) * 2);
        }
      }
    }
    helm(c, color, b.finish ? 0 : t, b.vx, !!b.boost);
    if (b.flashes || b.hit) {
      if (b.hit) {
        word(c, '!', 0, -67 - 4 * cos(19 * t), 34, '#ff9993');
      } else for (let k = 0; k < 4; k++) shine(c, 36 * cos(k * PI * 0.5 + t * 6), 41 * sin(k * PI * 0.5 + t * 6), 10, gold);
    }
    c.restore();
    box(c, '#08162ed5', 6 - width * 0.5, 397, width - 12, 53, 9);
    const length = width - 41;
    box(c, '#3e4e60', -length / 2, 430, length, 9, 6);
    if (!b.finish && b.cooldown < 5.39) box(c, b.cooldown ? color : mint, -length / 2, 430, length * (1 - b.cooldown / 5.4), 9, 5);
    const msg = b.finish
      ? `${b.finish.toFixed(1)} 秒`
      : b.hit
        ? '撞到浮标'
        : b.boost
          ? '加速中'
          : b.cooldown
            ? `冷却 ${Math.ceil(b.cooldown)} 秒`
            : '冲刺就绪';
    word(c, msg, 0, 414, 20, b.hit ? '#ffad9e' : b.boost ? gold : white);
    box(c, black, -width * 0.5, 0, width, 66);
    box(c, color, -width * 0.5 + 6, 7, width - 12, 30, 6);
    word(c, tags[j], 0, 23, 21, black, 'center', 800, width - 20);
    word(c, `第${g.rank(j)}名`, 12 - width / 2, 51, 19, color, 'left');
    word(c, `${Math.floor(100 * (b.distance / riverEnd))}%`, width / 2 - 12, 51, 19, white, 'right');
    c.restore();
  }
  for (let side = 0; side < 2; side++) box(c, black, side ? 771 : 0, 0, 29, 66);
}

function sugar(c: Ink, t: number, color: string, bad = false) {
  if (bad) {
    oval(c, '#624375', 0, 0, 16);
    oval(c, '#282844', 0, -1, 14);
    for (const s of [-1, 1]) {
      line(c, '#ff8d7b', 3, s * 3, -1, s * 9, -5);
      mark(c, '#222035', s * 12, -7, s * 8, -10, s * 13, -19);
    }
    curve(c, white, 2, -4, 6, 0, 2, 4, 6);
  } else {
    for (const s of [-1, 1]) mark(c, color, s * 7, 0, s * 21, -10, s * 17, 0, s * 21, 10);
    oval(c, white, 0, 0, 13);
    oval(c, color, 0, 0, 10);
    for (const k of [0, 1, 2]) {
      pose(c, 0, 0, 1, t * 0.4 + (k * 2 * PI) / 3);
      curve(c, white, 3, 0, 0, -6, 3, 0, 11);
      c.restore();
    }
    if (sin(t * 5) > 0.4) shine(c, -10, -10, 7, white);
  }
}
function cake(c: Ink, x: number, y: number, half: number, shade: string) {
  box(c, '#83394e', x - half, y + 6, half * 2, 39, 15);
  box(c, shade, x - half, y + 6, half * 2, 30, 15);
  box(c, '#fffea3', x - half, y + 21, half * 2, 5);
  box(c, '#fff7e8', x - half - 2, y, half * 2 + 4, 14, 7);
  for (let n = -half + 9; n < half; n += 21) oval(c, white, x + n, y + 9, 10, 9 + sin(n) * 5);
}
function sky(c: Ink, time: number) {
  box(c, grad(c, 0, 450, '#5a4a9a', '#ffa18c', '#ffc779'), 0, 0, 800, 450);
  for (let i = 0; i < 14; i++) {
    const h = 120 + 60 * sin(i * 2.36);
    const x = 63 * i - 9;
    const y = 450 - h;
    box(c, i % 2 ? '#98447577' : '#8e474c77', x, y, 57, h, 14);
    oval(c, i % 2 ? '#ffc5709a' : '#ff99ad9a', x + 28, y + 6, 31, 32);
    oval(c, '#fff3c54f', x + 24, y - 1, 11, 10);
    for (let j = 0; j < 2; j++) shine(c, x + j * 44, 83 + 60 * j + 37 * sin(i + time * 0.75), 6 + 2 * sin(time * 2 + j), '#fff3bdaf');
  }
}
function kitchenCourt(c: Ink, g: ConsolePlay, tags: string[]) {
  const { time } = g;
  sky(c, time);
  for (const [i, s] of shelves.entries()) cake(c, s.x, s.y, s.half, ['#c47343', '#ee6f78', '#64c3ae', '#dc755e'][i]);
  for (const candy of g.candy) {
    if (candy.cool > 0) {
      if (candy.cool < 0.55) {
        const scale = 1 - candy.cool / 0.55;
        shine(c, candy.x, candy.y, 4 + 11 * scale, candy.bad ? '#442d5a' : '#fffabc');
      }
      continue;
    }
    pose(
      c,
      candy.x,
      candy.y + sin(4 * time + candy.x) * 3,
      0.3 + 0.7 * ramp(candy.age, 0, 0.19),
      sin(time * 3 + candy.x) * 0.21,
    );
    sugar(c, time + candy.x, ['#ed395a', '#5bba37', '#28bdd6', '#f59825'][candy.flavor], candy.bad);
    c.restore();
  }
  for (let j = g.count - 1; j >= 0; j--) {
    const p = g.puffs[j];
    const step = Math.min(1, Math.abs(p.vx) / 155);
    pose(c, p.x, p.y, 1, p.stun ? sin(time * 33) * 0.2 : 0, p.facing < 0);
    puff(c, j, step, time, p.stun, p.sparkle);
    c.restore();
    const at = Math.max(70, p.y - 66);
    oval(c, black, p.x, at, 14);
    oval(c, padColors[j], p.x, at, 12);
    word(c, String(j + 1), p.x, at + 1, 17, black);
  }
  box(c, black, 0, 0, 800, 57);
  const size = 534 / g.count;
  tags.slice(0, g.count).forEach((name, j) => {
    box(c, padColors[j], 11 + size * j, 9, size - 7, 39, 10);
    oval(c, black, 29 + size * j, 29, 13);
    word(c, String(j + 1), 29 + size * j, 30, 18, padColors[j]);
    word(c, name, 20 + size * (j + 0.5), 30, 20, black, 'center', 800, size - 45);
  });
  word(c, `${g.points} / ${g.goal}`, 616, 30, 29, gold);
  word(c, `${Math.ceil(Math.max(0, g.remaining))} s`, 744, 30, 29, g.remaining < 8 ? '#ff8097' : mint);
}
function puff(c: Ink, j: number, step: number, time: number, stun = 0, sparkle = 0) {
  const color = padColors[j];
  for (const s of [-1, 1]) {
    oval(c, black, 10 * s + 4, -3 + s * sin(time * 22) * step * 2, 9, 6);
    oval(c, color, 20 * s, -17 - step * 4 * sin(time * 25 + j), 7, 6);
  }
  const y = -24 - step * 2 * sin(time * 22);
  oval(c, black, 0, y, 25, 22);
  oval(c, color, 0, y - 1, 23, 20);
  oval(c, white, 4, y + 4, 17, 13);
  for (const s of [-1, 1]) {
    if (stun) line(c, black, 3, 5 + s * 8, y + 2, 5 + s * 5, y + 4, 5 + s * 8, y + 6);
    else oval(c, black, 4 + s * 7, y + 2, 2.8, 4);
  }
  curve(c, '#c5355d', 2, 1, y + 8, 5, y + 12, 8, y + 8);
  if (sparkle) for (const s of [-1, 1]) shine(c, s * 25, y - 16, 10, white);
}

// Compose bespoke cover art with the live game sprites. No CPU race or pad
// polling when someone opens the guide. Keep the subject in the central
// band so it also fits the narrow-screen cropped cards.
export function arcadeCover(c: Ink, sweets: boolean) {
  if (sweets) {
    sky(c, 0.3);
    cake(c, 411, 335, 369, '#fd7765');
    for (const [x, y, s, i] of [
      [181, 307, 2.57, 1],
      [615, 301, 2.93, 2],
      [399, 308, 3.91, 0],
    ]) {
      pose(c, x, y, s, (x - 400) * 0.0012, x > 408);
      puff(c, i, 0.7, 0.45, 0, 1);
      c.restore();
    }
    for (const [x, y, paint] of [
      [72, 294, 0],
      [268, 122, 2],
      [522, 88, 1],
      [730, 233, 0],
      [541, 303, 3],
      [344, 393, 3],
    ]) {
      pose(c, x, y, 1.94, x);
      sugar(c, x, padColors[paint]);
      c.restore();
    }
    return;
  }
  box(c, grad(c, 0, 450, '#24c4c8', '#1588c0', '#2d508e'), 0, 0, 800, 450);
  for (let i = 0; i < 83; i++) {
    const x = (i * 167) % 850;
    const y = (i * 193) % 455;
    line(c, '#cefffb5a', i % 5 ? 4 : 8, x, y, x + 6, y + 6, x + 17, y - 2);
  }
  pose(c, 673, 159, 1.65, 0.49);
  current(c, 0, 0, 31, 0.24);
  c.restore();
  for (const [x, y, r, k] of [
    [167, 260, 2.15, 2],
    [559, 301, 2.63, 1],
    [371, 206, 3.24, 0],
  ]) {
    pose(c, x, y, r, 0.34 + 0.12 * k);
    for (const side of [-1, 1]) {
      curve(c, '#c6ffebaa', 13, side * 16, 13, side * 20, 41, side * 42, 119);
      for (let i = 0; i < 7; i++) oval(c, '#edfffcba', side * (20 + 3 * i), 21 + 11 * i, 3, 8, 0.45);
    }
    helm(c, padColors[k], 0.15, 12, true);
    c.restore();
  }
}
export function arcadeTV(c: Ink, g: ConsolePlay, roles: readonly string[]) {
  const tags = padColors.map((_, i) => (g.auto(i) ? names[roles[i] as Role] || '陪练' : `${i + 1}P${g.pads.ports[i] >= 0 && !g.over ? ' 手柄' : ''}`),);
  if (g.game) kitchenCourt(c, g, tags);
  else raceCourt(c, g, tags);
  if (g.over || g.running < 0) {
    box(c, '#0d17324a', 0, 0, 800, 450);
    box(c, '#0c182dec', 131, 133, 538, 161, 24);
    if (g.over) {
      word(c, g.result, 400, 184, 41, gold);
      const score = tags
        .slice(0, g.count)
        .map((tag, i) => (g.game ? `${tag} ${g.puffs[i].score}颗` : `${tag} 第${g.rank(i)}名`));
      word(c, score.join('   '), 400, 236, 22, white, 'center', 800, 499);
      word(c, roles.includes('cookie') ? '空格再来' : '下一局即将开始', 400, 268, 18, mint);
    } else {
      word(c, g.game ? '蹦蹦糖屋' : '柳江竞渡', 337, 183, 43);
      word(c, `${Math.ceil(-g.running)}`, 568, 192, 73, gold);
      word(c, g.game ? '一起接糖果，小心小黑炭！' : '冲进金色水流，绕开红色浮标！', 400, 253, 27, mint);
    }
  }
}
