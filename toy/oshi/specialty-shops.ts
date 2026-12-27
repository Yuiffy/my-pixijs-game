import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, sign, std, texture } from './materials';
import { shafts, shaftHalfWidth } from './underground-plan';
import { stores } from './world';
import { edible } from './meal-model';

const pi = Math.PI;
const inks = ['#8a2016', '#141038', '#223f34', '#712a48', '#174842'];
const lights = ['#ffeaa6', '#7afcff', '#ffe5b2', '#ffe6e7', '#f5e4ab'];
const logos = ['粉', '游', '篱', '菲', '看'];
const titles = ['聚　宝　大　厦　旁', '广 惠 大 厦    /    B1', '泰 华 大 厦    /    2F', '金　鱼　巷', '龙 城 地 下 街    /    F 区  110'];
const labels = ['加辣加蛋', '战技充能', '一壶清茶', '午后甜点', '街巷图册'];
const banners = ['现 煮 鲜 粉', 'RHYTHM  •  GAME', '雅 座 茶 饮', 'MAID   CAFÉ', '以 书 会 友'];
const type = '"Microsoft YaHei", "PingFang SC", sans-serif';

// A single sign atlas keeps the five sets of lettering in one draw. The
// generated shop interiors carry no text; all names remain editable here.
function nameplates() {
  return basic('#fff', paint(1536, 1280, (c) => {
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    stores.forEach((s, i) => {
      c.save();
      c.translate(0, 256 * i);
      const bg = c.createLinearGradient(0, 0, 0, 255);
      bg.addColorStop(0, inks[i]);
      bg.addColorStop(1, '#100f1c');
      c.fillStyle = bg;
      c.fillRect(0, 0, 1536, 256);
      c.strokeStyle = s.color;
      c.lineWidth = 4;
      for (const [x, y, w, h] of [[8, 7, 1008, 242], [1030, 8, 500, 112], [1030, 135, 500, 112]]) {
        c.strokeRect(x, y, w, h);
      }
      c.fillStyle = lights[i];
      c.font = `700 30px ${type}`;
      c.fillText(titles[i], 589, 203, 758);
      c.shadowColor = s.color;
      c.shadowBlur = 12;
      c.font = `900 ${i === 3 ? 99 : 115}px ${i === 1 ? type : `"STKaiti","KaiTi",${type}`}`;
      c.fillText(s.name.split('').join(i === 3 ? '' : ' '), 594, 99, 778);
      c.shadowBlur = 0;
      c.beginPath();
      c.arc(115, 126, 77, 0, 2 * pi);
      c.fillStyle = s.color;
      c.fill();
      c.strokeStyle = lights[i];
      c.stroke();
      c.fillStyle = inks[i];
      c.font = `900 97px "KaiTi",${type}`;
      c.fillText(logos[i], 115, 131);
      c.fillStyle = lights[i];
      c.font = `800 59px ${type}`;
      c.fillText(banners[i], 1280, 65, 431);
      c.font = `800 62px ${type}`;
      c.fillText(`＋  ${labels[i]}`, 1280, 194, 432);
      c.restore();
    });
  }));
}

export function specialtyShops(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const scene = basic('#fff', texture('storefront48.png'));
  const signs = nameplates();
  const wood = std('#783925');
  const walnut = std('#42272a');
  const gold = std('#dbaf72');
  const rose = std('#a53150');
  const milk = std('#fff1d3');
  const cream = basic('#fff3c5');
  const amber = basic('#ffb653');
  const ink = std('#101725');
  const sage = std('#36574e');
  const tea = std('#a0c6a5');
  const hot = basic('#ff619c');
  const teal = basic('#56edff');
  const violet = basic('#9162fa');
  const black = std('#20223c');
  const paintFood = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61, emissive: '#281607' });
  const edges = [wood, ink, sage, rose, sage];

  stores.forEach((s, i) => {
    const { width: w, y, yaw } = s;
    const { x, z } = s.wall;
    const light = basic(s.color);
    const frame = edges[i];
    const dx = Math.round(Math.sin(yaw));
    const dz = Math.round(Math.cos(yaw));
    const at = (u: number, v: number, o: number): [number, number, number] => [x + dz * u + dx * o, y + v, z - dx * u + dz * o];
    const box = (m: T.Material, u: number, v: number, o: number, a: number, b: number, d: number) => cube(m, ...at(u, v, o), a, b, d, yaw);
    const geo = (m: T.Material, g: T.BufferGeometry, u: number, v: number, o: number) => put(g.rotateY(yaw).translate(...at(u, v, o)), m);
    const round = (m: T.Material, u: number, v: number, o: number, r: number, h: number, rb = r) => geo(m, new T.CylinderGeometry(r, rb, h, 14), u, v, o);
    const orb = (m: T.Material, u: number, v: number, o: number, a: number, b = a, d = a) => geo(m, new T.SphereGeometry(1, 12, 8).scale(a, b, d), u, v, o);
    const ring = (m: T.Material, u: number, v: number, o: number, r: number, t: number) => geo(m, new T.TorusGeometry(r, t, 6, 32), u, v, o);
    const item = (id: number, u: number, v: number, o: number, size: number) => geo(paintFood, edible(id).geometry.clone().scale(size, size, size), u, v, o);
    const hi = i === 4 ? 3.22 : 3.114;
    const top = i === 4 ? 4.675 : i === 1 ? 4.748 : 4.26;
    const over = i === 4 ? 2 : 0.775;
    const mid = (hi + top) / 2;
    const size = Math.min(w - 0.23, i === 1 ? 6.88 : i === 4 ? 4.72 : 5.49);
    const plaque = (u: number, v: number, o: number, a: number, b: number, row: number) => quad(signs, ...at(u, v, o), a, b, yaw, 0.329, 0.096, 0.669, 1 - 0.2 * i - 0.099 - row * 0.1);
    // The arcade back wall has a protruding concrete dado. All five
    // recesses sit just in front of their actual shell, with a deep lintel.
    const plane = i === 1 ? 0.242 : i === 4 ? 0.476 : 0.122;
    box(frame, 0, hi / 2, plane - 0.052, w, hi, 0.092);
    quad(scene, ...at(0, hi / 2, plane), w - 0.096, hi, yaw, 0.494, 0.325, (i % 2) * 0.5 + 0.003, (2 - Math.floor(i / 2)) / 3 + 0.004);
    box(frame, 0, mid, over / 2, w, top - hi, over);
    box(i === 1 ? violet : gold, 0, top - 0.068, over, w + 0.03, 0.071, 0.082);
    box(i === 1 ? light : cream, 0, hi + 0.03, over - 0.026, w - 0.15, 0.054, 0.102);
    quad(signs, ...at(0, mid, over + 0.015), size, Math.min(1.357, top - hi - 0.116), yaw, 0.664, 0.197, 0.001, 0.8015 - i * 0.2);
    for (const k of [-1, 1]) {
      const u = (w / 2 - 0.129) * k;
      box(frame, u, hi / 2, 0.374, 0.245, hi, 0.705);
      box(light, u, hi / 2, 0.733, 0.056, hi - 0.13, 0.037);
      if (i !== 4) {
        for (let j = 0; j < 7; j++) box(i === 1 ? violet : gold, k * (size / 2 + ((j + 0.57) * (w - size)) / 14), mid, over + 0.026, 0.024, top - hi - 0.23, 0.052);
      }
    }
    const [px, py, pz] = at(0, 0.035, 1.886);
    pool(px, py, pz, dx ? 5.8 : w + 2.36, dx ? w + 2.36 : 5.8, s.color);
    box(frame, 0, 0.483, 0.918, 2.445, 0.922, 0.696);
    for (let j = -8; j <= 8; j++) box(i === 1 ? black : walnut, j * 0.143, 0.472, 1.273, 0.027, 0.88, 0.025);
    box(i === 1 ? black : i === 3 ? milk : gold, 0, 0.961, 0.923, 2.565, 0.134, 0.813);
    box(light, 0, 0.881, 1.327, 2.468, 0.038, 0.054);
    box(light, 0, 0.116, 1.296, 2.425, 0.026, 0.035);
    plaque(0, 0.511, 1.314, 1.681, 0.427, 1);

    if (i === 0) {
      // Red enamel stockpots, bamboo chopstick tubs, lamps and the pass.
      for (const k of [-1, 1]) {
        const u = 2.72 * k;
        round(ink, u, 2.894, 0.628, 0.021, 0.487);
        orb(basic('#fa4528'), u, 2.378, 0.682, 0.34, 0.399);
        for (let j = -2; j <= 2; j++) round(rose, u, 2.377 + j * 0.135, 0.682, Math.sqrt(1 - (j * j * 0.103)) * 0.341, 0.011);
        for (const v of [1.995, 2.776]) round(gold, u, v, 0.682, 0.159, 0.065);
        round(amber, u, 1.847, 0.682, 0.031, 0.245);
      }
      for (let j = 0; j < 3; j++) item(3, (j - 1) * 0.495, 1.03, 0.953, 1.325);
      round(wood, -0.966, 1.19, 0.971, 0.123, 0.32, 0.091);
      for (let j = 0; j < 11; j++) geo(gold, new T.CylinderGeometry(0.009, 0.01, 0.4, 6).rotateZ((j - 5) * 0.032), -0.98 + 0.067 * Math.sin(j * 1.69), 1.353, 0.974 + 0.06 * Math.cos(j * 1.69));
      round(rose, 0.934, 1.163, 0.918, 0.181, 0.275);
      round(gold, 0.934, 1.298, 0.918, 0.182, 0.028);
      orb(walnut, 0.934, 1.345, 0.918, 0.046);
      plaque(0, 2.746, 0.373, 2.36, 0.548, 0);
    } else if (i === 1) {
      for (const k of [-1, 1]) {
        const u = k * 3.104;
        box(black, u, 1.271, 0.578, 1.834, 2.502, 0.716);
        box(ink, u, 1.941, 0.957, 1.683, 1.728, 0.206);
        ring(teal, u, 1.901, 1.107, 0.719, 0.066);
        ring(violet, u, 1.901, 1.123, 0.604, 0.022);
        for (let j = 0; j < 8; j++) {
          const angle = (pi * j) / 4;
          orb(j % 2 ? hot : teal, u + 0.703 * Math.cos(angle), 1.901 + 0.703 * Math.sin(angle), 1.166, 0.092);
        }
        // Rhythm pads and a compact backlit control console.
        box(ink, u, 0.53, 0.922, 1.635, 0.988, 0.757);
        for (let j = -2; j <= 2; j++) round(j % 2 ? hot : teal, u + j * 0.265, 1.033, 1.151, 0.087, 0.061);
        for (let j = 0; j < 3; j++) for (let v = 0; v < 3; v++) {
          box(j === v ? hot : j + v === 2 ? teal : violet, u + (j - 1) * 0.5, 0.05, 1.629 + v * 0.5, 0.48, 0.082, 0.48);
        }
        for (const n of [-1, 1]) box(teal, u + n * 0.72, 0.512, 1.321, 0.047, 0.781, 0.035);
        ring(k < 0 ? hot : teal, u, 1.901, 1.081, 0.301, 0.041);
      }
      for (let j = -4; j <= 4; j++) round(j % 2 ? hot : teal, j * 0.244, 1.056, 0.913, 0.084, 0.082);
      plaque(0, 2.734, 0.361, 2.934, 0.58, 0);
    } else if (i === 2) {
      for (const k of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          const u = k * (w / 2 - 0.33 - j * 0.119);
          box(wood, u, 1.59, 0.282, 0.046, 3.177, 0.155);
        }
        for (let j = 0; j < 3; j++) {
          const u = k * (3.428 - j * 0.6);
          const v = 2.564 + j * 0.128;
          round(gold, u, 2.939, 0.563, 0.014, 0.53);
          round(cream, u, v, 0.563, 0.195, 0.552, 0.195);
          for (const d of [-1, 1]) round(wood, u, v + d * 0.269, 0.563, 0.183, 0.038);
        }
        for (const j of [-1, 1]) {
          const u = k * (0.624 + j * 0.168);
          round(tea, u, 1.101, 0.947, 0.098, 0.143, 0.061);
          round(walnut, u, 1.173, 0.947, 0.082, 0.009);
        }
      }
      orb(tea, 0, 1.173, 0.92, 0.208, 0.148);
      orb(gold, 0, 1.318, 0.92, 0.12, 0.039);
      orb(walnut, 0, 1.355, 0.92, 0.038);
      ring(tea, 0.198, 1.21, 0.92, 0.102, 0.023);
      geo(tea, new T.CylinderGeometry(0.036, 0.058, 0.222, 12).rotateZ(1.027), -0.213, 1.205, 0.92);
    } else if (i === 3) {
      for (const k of [-1, 1]) {
        const u = k * 2.564;
        orb(hot, u, 2.775, 0.377, 0.134);
        for (const h of [-1, 1]) {
          orb(rose, u + h * 0.236, 2.797, 0.333, 0.241, 0.189, 0.093);
          geo(rose, new T.BoxGeometry(0.178, 0.636, 0.04).rotateZ(0.344 * h), u + h * 0.148, 2.471, 0.315);
        }
        for (let j = 0; j < 3; j++) {
          const v = 1.068 + j * 0.162;
          round(milk, k * 0.852, v, 0.895, 0.273 - j * 0.055, 0.024);
          round(gold, k * 0.852, v + 0.077, 0.895, 0.015, 0.164);
          for (const a of [-1, 1]) item(1, k * 0.852 + a * 0.11, v + 0.049, 0.895, 0.904);
        }
      }
      item(4, -0.226, 1.19, 1.022, 1.52);
      item(4, 0.139, 1.19, 0.932, 1.52);
      plaque(0, 2.675, 0.159, 2.24, 0.537, 0);
    } else {
      for (const k of [-1, 1]) {
        box(walnut, 2.092 * k, 0.826, 1.205, 0.416, 1.642, 0.724);
        for (let n = 0; n < 4; n++) {
          const v = n * 0.391 + 0.102;
          for (let j = -2; j <= 2; j++) box([milk, rose, tea, wood, gold][(j + n + 2) % 5], 2.092 * k + j * 0.074, v + 0.151, 1.577, 0.067, 0.293 + Math.cos(j + n) * 0.05, 0.064);
          box(gold, 2.092 * k, v, 1.579, 0.46, 0.036, 0.131);
        }
        round(walnut, k * 1.167, 2.911, 1.464, 0.017, 0.622);
        round(amber, k * 1.167, 2.628, 1.464, 0.271, 0.241, 0.363);
        round(cream, k * 1.167, 2.501, 1.464, 0.344, 0.031);
      }
      for (let j = 0; j < 8; j++) {
        box([milk, rose, tea, wood][j % 4], -0.699 + Math.cos(j) * 0.032, 1.063 + j * 0.071, 0.96, 0.507, 0.063, 0.362);
      }
      round(gold, 0.619, 1.322, 0.929, 0.02, 0.59);
      round(walnut, 0.619, 1.067, 0.929, 0.157, 0.071);
      orb(basic('#4cde8b'), 0.619, 1.592, 0.929, 0.284, 0.138, 0.111);
      box(cream, 0.619, 1.551, 0.929, 0.486, 0.049, 0.186);
      plaque(0, 2.752, 0.511, 2.23, 0.547, 0);
    }
  });
  approach(cube, quad, pool, put);
}

function approach(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const dark = std('#162030');
  const wood = std('#633f31');
  const leaf = std('#3e6051');
  const lamp = basic('#ffdf92');
  const brass = std('#a48056');
  const blue = basic('#67deff');
  const hot = basic('#da76ff');
  const panel = (t: string, x: number, y: number, z: number, w: number, a: number, bg: string, c = '#fff0c1', h = 0.96) => {
    cube(dark, x, y, z, w + 0.148, h + 0.116, 0.183, a);
    quad(basic('#fff', sign(t, c, bg)), x + Math.sin(a) * 0.101, y, z + Math.cos(a) * 0.101, w, h, a);
  };
  // Gongyuan is north. The noodle counter faces the alley, not Longcheng.
  panel('聚 宝 大 厦', -57.96, 5.61, -84.41, 8.33, pi, '#264453', '#ffca72', 1.52);
  panel('带宝螺蛳粉  ←  巷内', -52.628, 3.62, -84.37, 3.617, pi, '#8b2716', '#fff0bc', 0.83);
  // A projecting double-sided flag makes the little side lane legible from both ends.
  for (const k of [-1, 1]) {
    panel('带 宝 螺 蛳 粉', -49.56, 4.95, -72.5 + k * 0.097, 2.705, k === 1 ? 0 : pi, '#991e16', '#fff2a9', 0.714);
    cube(wood, -49.69, 4.51 + (k + 1) * 0.44, -72.5, 2.852, 0.122, 0.14);
  }
  // The lower floor belongs to the arcade, reached by the stairs
  // immediately south of the eastern gate of the department store.
  panel('广惠大厦   /   好特电玩   B1', -10.67, 5.683, -31.67, 9.877, pi / 2, '#221752', '#77eaff', 1.29);
  panel('好特电玩    ←    B1', -10.721, 2.673, -47.391, 6.747, pi / 2, '#221752', '#ffafff');
  panel('广惠大厦    /    解放南路  ↑', -7.044, -3.095, -28.304, 5.226, pi, '#182d4a', '#a4e1ff');
  panel('←   好 特 电 玩', -6.713, -3.093, -52.697, 4.813, 0, '#221752', '#ffabdf');
  panel('←  百货冷库   /   龙城地下街', -25.379, -2.91, -52.645, 6.04, 0, '#132c3b', '#a5ebf9');
  const stair = shafts.find((s) => s.letter === 'T')!;
  // The flight is open to the sky. Terminate the B1 luminaires against
  // the OUTSIDE of the stair's west wall, including the neon inserts.
  for (let j = 0; j < 6; j++) {
    const z = -50.644 + j * 3.952;
    const right = z >= stair.bottom.z ? stair.x - shaftHalfWidth - 0.039 : -8.336;
    const center = (right - 26.3) / 2;
    cube(dark, center, -1.115, z, right + 26.3, 0.183, 0.497);
    cube(j % 2 ? blue : hot, center, -1.219, z, right + 26.22, 0.047, 0.137);
    for (const x of [-24.897, -10.401]) {
      cube(dark, x, -0.62, z, 0.046, 1.116, 0.046);
      cube(j % 2 ? blue : hot, x, -5.967, z + 0.73, 0.052, 0.023, 3.539);
    }
  }
  // Give the landing a lit lintel you can recognise from street level.
  const cap = stair.bottom;
  for (let k = -11; k <= 11; k++) {
    const h = 0.21 + 0.56 * Math.cos(k * 0.667) ** 2;
    cube(dark, cap.x + k * 0.161, -0.644, cap.z + 0.084, 0.123, 1.29, 0.069);
    cube(k % 3 ? blue : hot, cap.x + k * 0.161, -1.196 + h / 2, cap.z + 0.122, 0.071, h, 0.021);
  }
  const wall = basic('#d0d5ff', texture('storefront48.png'));
  for (let j = 0; j < 3; j++) {
    quad(wall, -11.934 - j * 5.868, -4.275, -28.216, 5.79, 3.422, pi, 0.49, 0.32, 0.505, 0.675);
    cube(hot, -11.934 - j * 5.868, -2.534, -28.251, 5.829, 0.065, 0.099);
  }
  for (let j = 0; j < 4; j++) pool(-15.998 + (j % 2) * 4, -5.968, -39.88 - Math.floor(j / 2) * 6, 11, 8, j % 2 ? '#477dff' : '#d869ff');
  // The teahouse sign is visible from Jiefang. Two wings of the
  // balcony descend on either side of the building.
  panel('泰华大厦   /   东篱田居  2F', 9.62, 6.274, 50.498, 9.731, -pi / 2, '#1c4338', '#ffe3ad', 1.49);
  panel('东篱田居    2F  ↑', 9.635, 2.856, 58.187, 4.387, -pi / 2, '#1c4338', '#ffecbd', 0.93);
  panel('泰 华 大 厦    /    2F   东篱田居', 16.46, 4.451, 39.689, 9.456, pi, '#193e34', '#ffe0a8', 1.017);
  for (const x of [8.18, 24.74]) {
    for (const k of [-1, 1]) {
      const cx = x + k * 1.544;
      cube(wood, cx, 1.041, 56.929, 0.198, 2.096, 0.222);
      cube(lamp, cx, 2.109, 56.929, 0.266, 0.359, 0.263);
      cube(brass, cx, 2.318, 56.929, 0.331, 0.057, 0.336);
      for (let j = 0; j < 20; j++) {
        const d = j / 20;
        cube(wood, cx + 0.25 * k, 4.991, 39.978 + 4.97 * d, 0.048, 0.992, 0.039);
      }
    }
    pool(x, 0.034, 57.745, 6, 7, '#ffb861');
  }
  for (const u of [-1, 1]) {
    const x = 16.5 + u * 5.777;
    cube(wood, x, 4.731, 44.434, 1.068, 0.476, 0.743);
    for (let k = 0; k < 6; k++) {
      const length = 0.976 + 0.278 * Math.sin(k * 2.83);
      put(new T.CylinderGeometry(0.027, 0.034, length, 6).translate(x - 0.437 + k * 0.176, 4.954 + length / 2, 44.399), leaf);
      for (let j = 0; j < 4; j++) put(new T.SphereGeometry(1, 6, 4).scale(0.057, 0.237, 0.072).rotateZ(Math.sin(j * 2.86 + k * 0.9)).translate(x - 0.437 + k * 0.176, 4.984 + length - j * 0.177, 44.277 + j * 0.095), leaf);
    }
  }
}
