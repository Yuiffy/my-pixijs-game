import type { Material } from 'three';
import { basic, paint } from './materials';
import type { mall } from './mall';
import { shafts } from './tunnel';

type Turn = 'left' | 'right' | 'ahead' | 'down' | 'around' | 'climb' | 'descend';
type Plate = { badge: string; text: string; turn: Turn; color: string };
type Wall = Parameters<typeof mall>;
const pi = Math.PI;
const yellow = '#ffdb78';
const ink = '#102430';
const city = (text: string, turn: Turn = 'ahead'): Plate => ({ badge: 'B1', text, turn, color: yellow });
const gate = (index: number, turn: Turn = 'ahead', text = shafts[index].name): Plate => {
  const { badge, color } = shafts[index];
  return { badge, text, turn, color };
};

// All street and concourse signs in one batch. Draw the arrows instead of
// relying on glyphs whose proportions vary with the installed CJK fonts.
function lettering(c: CanvasRenderingContext2D, { badge, text, turn, color }: Plate) {
  const left = turn === 'left';
  const back = c.createLinearGradient(0, 0, 0, 96);
  back.addColorStop(0, '#244153');
  back.addColorStop(1, '#0c1924');
  c.fillStyle = back;
  c.fillRect(0, 0, 512, 96);
  c.fillStyle = color;
  c.fillRect(7, 6, 498, 3);
  c.fillRect(7, 87, 498, 3);
  c.fillRect(left ? 422 : 9, 10, 81, 76);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = ink;
  c.font = badge.length > 1 && badge !== 'B1' ? '900 38px "Microsoft YaHei",sans-serif' : '900 64px Arial,sans-serif';
  c.fillText(badge, left ? 462 : 50, 52, 72);
  c.fillStyle = badge === 'B1' ? color : '#fff8e9';
  c.font = '900 65px "Microsoft YaHei",sans-serif';
  c.fillText(text, 256, 51, 316);
  if (turn === 'climb' || turn === 'descend') {
    // Both boards are on the right in their intended direction of travel.
    c.translate(463, 48);
    if (turn === 'descend') c.rotate(pi);
    else c.scale(-1, 1);
    c.strokeStyle = color;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-31, 31);
    c.lineTo(-7, 31);
    c.lineTo(-7, 12);
    c.lineTo(12, 12);
    c.lineTo(12, -7);
    c.lineTo(31, -7);
    c.lineTo(31, -25);
    c.moveTo(-30, 9);
    c.lineTo(7, -28);
    c.lineTo(-13, -28);
    c.moveTo(7, -28);
    c.lineTo(7, -8);
    c.stroke();
    return;
  }
  if (turn === 'around') {
    c.fillStyle = color;
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(464 + k * 33, 48);
      c.lineTo(464 + k * 6, 24);
      c.lineTo(464 + k * 6, 72);
      c.fill();
    }
    return;
  }
  c.translate(left ? 48 : 464, 48);
  c.rotate(({ left: -1, right: 1, ahead: 0, down: 2 }[turn] * pi) / 2);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -32);
  c.lineTo(31, 0);
  c.lineTo(22, 9);
  c.lineTo(7, -7);
  c.lineTo(7, 29);
  c.lineTo(-7, 29);
  c.lineTo(-7, -7);
  c.lineTo(-22, 9);
  c.lineTo(-31, 0);
  c.fill();
}

export function guideSigns(
  cube: Wall[0],
  quad: Wall[1],
  pool: Wall[2],
  black: Material,
  steel: Material,
  white: Material,
  lights: Material[],
) {
  const tiles: Plate[] = [];
  const plots: ((m: Material, h: number) => void)[] = [];
  function panel(data: Plate, x: number, y: number, z: number, w: number, h: number, rot: number) {
    let n = tiles.findIndex(
      (t) => t.badge === data.badge && t.turn === data.turn && t.text === data.text && t.color === data.color,
    );
    if (n < 0) n = tiles.push(data) - 1;
    const u = (n % 4) * 512;
    const v = Math.floor(n / 4) * 96;
    plots.push((m, height) => quad(m, x, y, z, w, h, rot, 508 / 2048, 92 / height, (u + 2) / 2048, 1 - (v + 94) / height),);
  }

  // Name the street reached by climbing, and the district reached by
  // descending. No invented exit numbers on the mapped stairs.
  const next: Record<string, [string, Turn?]> = {
    A: ['五一路'],
    B: ['龙城地下街', 'left'],
    C: ['龙城地下街', 'right'],
    D: ['旧防空洞'],
    E: ['旧防空洞', 'right'],
    F: ['五一路'],
    G: ['南区', 'right'],
    H: ['南区', 'left'],
    I: ['公园路口', 'right'],
    J: ['公园路口', 'left'],
    K: ['公园路口', 'left'],
    L: ['公园路口', 'right'],
    M: ['龙城路', 'left'],
    N: ['龙城路', 'right'],
    O: ['五一路', 'left'],
    P: ['五一路', 'right'],
    Q: ['西区'],
    R: ['西区'],
    S: ['东区', 'right'],
    T: ['好特电玩', 'left'],
  };
  for (const [i, s] of Array.from(shafts.entries())) {
    const { x, z, dx, dz, bottom: b, apron: a } = s;
    const yaw = Math.atan2(dx, dz);
    const exit = Math.atan2(b.dx, b.dz);
    const light = lights[i];
    const street = gate(i);
    const [label, dir] = next[s.letter];
    panel(gate(i, 'down', s.title), x - dx * 0.193, 3.41, z - dz * 0.193, 4.7, 0.933, yaw + pi);
    panel(street, x + dx * 0.193, 3.41, z + dz * 0.193, 4.01, 0.866, yaw);
    panel(street, b.x + b.dx * 0.312, -2.02, b.z + b.dz * 0.312, 4.37, 0.913, exit);
    panel(city(label, dir), b.x - b.dx * 0.087, -2.02, b.z - b.dz * 0.087, 4.37, 0.913, exit + pi);
    panel(gate(i, 'around', '两侧绕行'), b.x + b.dx * 0.248, 0.514, b.z + b.dz * 0.248, 4.47, 0.833, exit);
    cube(light, b.x + b.dx * 0.11, 1.035, b.z + b.dz * 0.11, 4.64, 0.054, 0.29, exit);
    cube(light, x, 2.905, z, 4.81, 0.045, 0.386, yaw);
    cube(white, x, 2.879, z, 3.37, 0.026, 0.15, yaw);
    cube(light, b.x + b.dx * 0.11, -2.565, b.z + b.dz * 0.11, 4.55, 0.058, 0.36, exit);
    pool(x - dx, 0.022, z - dz, 6, 6, s.color);
    if (a) {
      const turnRight = dx * b.dz - dz * b.dx > 0;
      const down = gate(i, turnRight ? 'right' : 'left', s.title);
      const up = gate(i, turnRight ? 'left' : 'right');
      panel(down, a.x + dx * 2.012, -1.15, a.z + dz * 2.012, 3.77, 0.705, yaw + pi);
      panel(up, a.x - b.dx * 2.012, -1.15, a.z - b.dz * 2.012, 3.77, 0.705, exit);
      panel(gate(i, 'around', s.title), x + dx * 5.245, 3.61, z + dz * 5.245, 3.33, 0.49, yaw);
      for (const k of [-1, 1]) {
        const side = yaw + (k * pi) / 2;
        const u = x + dx * 2.65 + dz * k * 2.506;
        const v = z + dz * 2.65 - dx * k * 2.506;
        panel(city(s.title, k > 0 ? 'right' : 'left'), u, 3.643, v, 3.39, 0.462, side);
      }
    }
    for (const r of s.runs) {
      const n = r.length * 0.5;
      const rot = Math.atan2(r.dx, r.dz);
      const cu = r.x + r.dx * n;
      const cv = r.z + r.dz * n;
      for (const k of [-1, 1]) {
        const side = rot + (k * pi) / 2;
        const u = r.dz * k;
        const v = -r.dx * k;
        panel(
          gate(i, k > 0 ? 'right' : 'left', r === s.runs[0] ? s.name : s.title),
          cu + u * 2.392,
          0.437,
          cv + v * 2.392,
          4.04,
          0.658,
          side,
        );
        const text = k > 0 ? gate(i, 'climb') : city(s.title, 'descend');
        panel(text, cu + u * 2.019, r.y - r.drop * 0.5 + 1.99, cv + v * 2.019, 3.07, 0.61, side + pi);
      }
    }
  }

  // The first pair faces approaching traffic (north or east), the second
  // pair the return route. Each branch is signed before the actual turn.
  type Pair = [Plate, Plate?];
  function boards(x: number, z: number, along: 'north' | 'east', front: Pair, back: Pair) {
    const a = along === 'north' ? 0 : -pi / 2;
    const w = front[1] || back[1] ? 7.14 : 4.75;
    cube(black, x, -2.021, z, w, 1.07, 0.19, a);
    cube(white, x, -2.563, z, w - 0.23, 0.019, 0.143, a);
    for (const k of [-1, 1]) {
      const s = k * w * 0.34;
      cube(steel, x + Math.cos(a) * s, -0.8, z - Math.sin(a) * s, 0.073, 1.49, 0.073);
      const labels = k === 1 ? front : back;
      const r = a + (k === 1 ? 0 : pi);
      const width = w / labels.length;
      labels.forEach((label, i) => {
        const step = (i - (labels.length - 1) * 0.5) * width;
        if (label) panel(
            label,
            x + Math.sin(r) * 0.105 + Math.cos(r) * step,
            -2.021,
            z + Math.cos(r) * 0.105 - Math.sin(r) * step,
            width - 0.11,
            0.93,
            r,
          );
      });
    }
  }

  // Main axis, from the Zhongshan crossing to Wuyi. The green board
  // indicates the pedestrian crossing; mining and freight stay off to the side.
  boards(-86, -17.4, 'north', [city('龙城路 · 南区')], [gate(2, 'left'), gate(1, 'right')]);
  boards(-86, -35, 'north', [city('公园路口'), city('百货冷库', 'right')], [city('人防地下街')]);
  boards(-97, -40, 'east', [city('南区')], [gate(6, 'left')]);
  boards(-75, -40, 'east', [gate(7, 'right'), city('百货冷库')], [city('中山中路', 'left'), city('公园路口', 'right')]);
  boards(-86, -82, 'north', [city('五一路'), city('公园路口', 'right')], [city('中山中路')]);
  boards(-94.7, -86, 'east', [city('龙城路')], [gate(8, 'left'), gate(10, 'right')]);
  boards(-77, -86, 'east', [gate(11, 'left'), gate(9, 'right')], [city('龙城路')]);
  boards(-83, -96, 'north', [gate(12, 'left'), gate(13, 'right')], [city('公园路口')]);
  boards(-83, -114, 'north', [gate(14, 'left'), gate(15, 'right')], [city('中山中路')]);
  boards(-83, -123, 'north', [city('西区', 'left'), city('东区', 'right')], [city('龙城路 · 南区')]);
  boards(-93, -130, 'east', [city('东区'), city('南区', 'right')], [city('映山街口')]);
  boards(-74, -130, 'east', [gate(5), city('解放南路')], [city('南区', 'left'), city('西区')]);
  boards(-114, -130, 'east', [city('龙城路')], [gate(16, 'left'), gate(17, 'right')]);
  boards(-47, -130, 'east', [gate(5), city('机房', 'right')], [city('龙城路')]);
  boards(-32, -130, 'east', [gate(5, 'left'), gate(0)], [city('龙城路')]);
  boards(-20, -130, 'east', [gate(0, 'right'), gate(18)], [gate(5, 'right'), city('龙城路')]);
  boards(-13, -124.6, 'north', [gate(5, 'left'), gate(18, 'right')], [gate(0)]);

  // Place this beyond the bookshop so it cannot slice through its sign.
  boards(12, -130, 'east', [gate(18)], [gate(5), city('龙城路')]);
  boards(-86.5, 12, 'north', [city('中山中路')], [city('旧防空洞')]);
  boards(-76, 38, 'east', [city('旧防空洞')], [city('人防地下街', 'right')]);
  boards(-48, 42, 'north', [city('人防地下街', 'left')], [city('旧防空洞')]);
  boards(-47, 60.5, 'north', [city('货运连廊')], [gate(3), gate(4, 'right')]);
  panel(gate(4, 'left'), -92.79, -3.03, 68.45, 5.86, 1.08, pi / 2);
  boards(-52.7, 68, 'east', [city('货运连廊', 'left'), gate(3, 'right')], [gate(4)]);
  boards(-47, 76.1, 'north', [gate(4, 'left'), city('货运连廊')], [gate(3)]);

  // Continue the blue line from the bridge stairs in D's own colour. It
  // skirts the south stack and cuts back inside the pillars before the steps.
  const rose = lights[3];
  cube(rose, -57.1, -5.971, 70.72, 16, 0.016, 0.085);
  cube(rose, -49.1, -5.971, 79.38, 0.085, 0.016, 17.4);
  cube(rose, -48.05, -5.971, 88.08, 2.18, 0.016, 0.085);
  cube(rose, -47, -5.971, 89.8, 0.085, 0.016, 3.44);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      cube(rose, -63.2 + i * 3.8, -5.966, 70.72 + k * 0.12, 0.38, 0.016, 0.086, k * 0.8);
      cube(rose, -49.1 + 0.12 * k, -5.966, 73.58 + i * 3.8, 0.38, 0.016, 0.086, k * 0.8);
    }
    cube(rose, -47 + 0.12 * k, -5.966, 90.94, 0.38, 0.016, 0.086, k * 0.8);
  }

  const height = Math.ceil(tiles.length / 4) * 96;
  const sheet = basic(
    '#fff',
    paint(2048, height, (c) => {
      tiles.forEach((data, i) => {
        c.save();
        c.translate((i % 4) * 512, Math.floor(i / 4) * 96);
        lettering(c, data);
        c.restore();
      });
    }),
  );
  for (const plot of plots) plot(sheet, height);
}
