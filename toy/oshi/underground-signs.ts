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
  const { letter, color } = shafts[index];
  return { badge: letter, text, turn, color };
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
  c.font = '900 72px Arial,sans-serif';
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
    let n = tiles.findIndex((t) => t.badge === data.badge && t.turn === data.turn && t.text === data.text);
    if (n < 0) n = tiles.push(data) - 1;
    const u = (n % 4) * 512;
    const v = Math.floor(n / 4) * 96;
    plots.push((m, height) => quad(m, x, y, z, w, h, rot, 508 / 2048, 92 / height, (u + 2) / 2048, 1 - (v + 94) / height),);
  }

  // The canopy at E already carries the gold street name. Keep the nearest
  // board within the camera's header and the lower signs within the landing.
  const street = ['百货北巷', '市场街', shafts[2].name, '滨江步道', '柳江大桥', '人民广场'];
  const next = ['冷库后巷', '市场仓库', '东侧机房', '旧防空洞', '旧防空洞', '龙城地下街'];
  for (const [i, s] of Array.from(shafts.entries())) {
    const { x, z, dx, dz } = s;
    const yaw = Math.atan2(dx, dz);
    const light = lights[i];
    const down = gate(i, 'down', i === 4 ? s.name : '地下金街');
    panel(down, x - dx * 0.193, 3.41, z - dz * 0.193, 4.7, 0.933, yaw + pi);
    // On the stair side the uprights project beyond the sign face.
    panel(gate(i, 'ahead', street[i]), x + dx * 0.193, 3.41, z + dz * 0.193, 4.01, 0.866, yaw);
    panel(gate(i), x + dx * 16.31, -0.695, z + dz * 16.31, 4.37, 0.913, yaw);
    panel(city(next[i], i === 4 ? 'right' : 'ahead'), x + dx * 15.91, -0.695, z + dz * 15.91, 4.37, 0.913, yaw + pi);
    panel(gate(i, 'around', '两侧绕行'), x + dx * 16.248, 0.514, z + dz * 16.248, 4.47, 0.833, yaw);
    cube(light, x + dx * 16.11, 1.035, z + dz * 16.11, 4.64, 0.054, 0.29, yaw);
    cube(light, x, 2.905, z, 4.81, 0.045, 0.386, yaw);
    cube(white, x, 2.879, z, 3.37, 0.026, 0.15, yaw);
    cube(light, x + dx * 16.11, -1.547, z + dz * 16.11, 4.55, 0.058, 0.36, yaw);
    pool(x - dx, 0.022, z - dz, 6, 6, s.color);

    for (const k of [-1, 1]) {
      const ux = dz * k;
      const uz = -dx * k;
      const side = yaw + (k * pi) / 2;
      const toward: Turn = k > 0 ? 'right' : 'left';
      const stairs = k > 0 ? gate(i, 'climb', street[i]) : city('地下金街', 'descend');
      const u = x + dx * 6.6 + ux * 2.021;
      const v = z + dz * 6.6 + uz * 2.021;
      cube(black, u, -0.21, v, 3.66, 0.76, 0.033, side);
      panel(stairs, u - ux * 0.029, -0.21, v - uz * 0.029, 3.6, 0.69, side + pi);

      for (const n of [4.2, 11.8]) {
        const px = x + dx * n + ux * 2.34;
        const pz = z + dz * n + uz * 2.34;
        panel(gate(i, toward, n < 6 ? s.name : '地下金街'), px, 0.436, pz, 4.44, 0.66, side);
      }
      cube(black, x + dx * 8 + ux * 2.313, 0.443, z + dz * 8 + uz * 2.313, 15.96, 0.738, 0.03, side);
      cube(light, x + dx * 8 + ux * 2.333, 0.806, z + dz * 8 + uz * 2.333, 15.98, 0.055, 0.04, side);
      for (const n of [0.07, 1.4, 7, 9, 14.6, 15.92]) {
        cube(steel, x + dx * n + ux * 2.342, 0.448, z + dz * n + uz * 2.342, 0.08, 0.73, 0.05, side);
      }
    }
  }

  // The first pair faces approaching traffic (north or east), the second
  // pair the return route. Each branch is signed before the actual turn.
  type Pair = [Plate, Plate?];
  function boards(x: number, z: number, along: 'north' | 'east', front: Pair, back: Pair) {
    const a = along === 'north' ? 0 : -pi / 2;
    const w = front[1] || back[1] ? 8.4 : 5.4;
    cube(black, x, -1.56, z, w, 1.07, 0.19, a);
    cube(white, x, -2.099, z, w - 0.23, 0.019, 0.143, a);
    for (const k of [-1, 1]) {
      const s = k * w * 0.34;
      cube(steel, x + Math.cos(a) * s, -0.58, z - Math.sin(a) * s, 0.073, 0.91, 0.073);
      const labels = k === 1 ? front : back;
      const r = a + (k === 1 ? 0 : pi);
      const width = labels.length === 1 ? 5.31 : w / labels.length;
      labels.forEach((label, i) => {
        const step = (i - (labels.length - 1) * 0.5) * width;
        if (label) panel(
            label,
            x + Math.sin(r) * 0.105 + Math.cos(r) * step,
            -1.56,
            z + Math.cos(r) * 0.105 - Math.sin(r) * step,
            width - 0.11,
            0.93,
            r,
          );
      });
    }
  }

  // The bridge stairs terminate at a wall. The opposite face (liujiang.ts)
  // already points east; from the tunnel, turn left to reach the E stairs.
  panel(gate(4, 'left'), -92.79, -3.03, 68.45, 5.86, 1.08, pi / 2);
  boards(-52.7, 68, 'east', [city('仓储区', 'left'), gate(3, 'right')], [gate(4)]);
  // Moving the two approaches away from the drill leaves the floating
  // objective clear at the foot of D and still announces both turns in time.
  boards(-47, 76.1, 'north', [gate(4, 'left'), city('仓储区')], [gate(3)]);
  boards(-47, 60.5, 'north', [city('地下金街')], [gate(3), gate(4, 'right')]);
  boards(
    -43,
    34,
    'north',
    [city('地下金街'), city('地下小吃街', 'right')],
    [city('地下小吃街', 'left'), city('旧防空洞')],
  );
  boards(-33, 34, 'east', [city('地下小吃街')], [city('旧防空洞', 'left'), city('地下金街', 'right')]);
  boards(-40, 0, 'north', [gate(1, 'left'), gate(2, 'right')], [gate(2, 'left'), gate(1, 'right')]);
  boards(-45.5, 0, 'east', [gate(0, 'left'), city('仓储区', 'right')], [gate(1)]);
  boards(-34.5, 0, 'east', [gate(2)], [city('仓储区', 'left'), gate(0, 'right')]);
  boards(-2, 0, 'east', [gate(2), city('地下小吃街', 'right')], [city('地下小吃街', 'left'), city('地下金街')]);
  boards(-2, 6, 'north', [gate(1, 'left'), gate(2, 'right')], [city('地下小吃街')]);
  boards(-7.75, 34, 'east', [city('地下金街', 'left')], [city('仓储区')]);
  boards(-2, 34, 'north', [city('仓储区', 'left'), city('地下金街')], [city('仓储区', 'right')]);
  boards(-40, -32, 'north', [gate(0, 'left')], [city('地下金街')]);
  boards(-47, -43, 'north', [gate(0), gate(5, 'right')], [city('地下金街', 'left')]);
  boards(-47, -60, 'north', [gate(0), gate(5, 'right')], [gate(5, 'left'), city('地下金街')]);
  boards(-33, -62, 'east', [gate(5, 'left')], [gate(0, 'right'), city('地下金街', 'left')]);
  boards(-26, -71, 'north', [gate(5)], [gate(0, 'right')]);
  boards(-26, -109, 'north', [gate(5)], [gate(0)]);
  const pink = lights[5];
  cube(pink, -36.5, -5.968, -62, 21.14, 0.015, 0.14);
  cube(pink, -26, -5.968, -100.5, 0.14, 0.015, 77);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      cube(pink, -26 + k * 0.31, -5.968, -64.5 - i * 5, 0.68, 0.015, 0.13, -k * 0.75);
      if (i < 4) cube(pink, -45 + i * 5, -5.968, -62 + k * 0.31, 0.68, 0.015, 0.13, k * 0.75);
    }
  }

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
