import * as T from 'three';
import { gardenKit, type GardenKit } from './garden-kit';
import type { mall } from './mall';
import { basic, paint, sign, std, texture } from './materials';
import { lettering, type Kit } from './north-finish';
import { random } from './world';

const pi = Math.PI;
// The ground entrance on the square and the upstairs dining room are
// connected via both the east overlook and the existing gallery ramp.
function dongdu(k: GardenKit, tiles: T.Material, front: Kit) {
  const { cube, quad, pole, put, pool, rail, glow, dark, brick, pale, teal } = k;
  const { glass, steel } = front;
  const red = std('#a21715');
    const cherry = basic('#c02425');
    const light = basic('#ffcb3d');
  const planks = std('#b5783d');
    const honey = std('#e9a829');
  const name = basic(
    '#fff',
    paint(1024, 192, (c) => {
      c.fillStyle = '#352120';
      c.fillRect(0, 0, 1024, 192);
      c.fillStyle = '#fff7dd';
      c.font = 'bold 128px Microsoft YaHei,sans-serif';
      c.fillText('麦当劳', 144, 143, 438);
      c.fillStyle = '#ffcb37';
      c.font = 'bold 66px Microsoft YaHei,sans-serif';
      c.fillText('东都餐厅', 633, 121, 323);
      c.beginPath();
      c.arc(79, 98, 39, 0, pi * 2);
      c.fill();
      c.fillStyle = '#352120';
      c.fillRect(67, 72, 24, 52);
    }),
  );
  const board = basic('#fff', sign('东 都 百 货', '#ffe7ad', '#742624', 768, 176));
  const text = lettering('东 都 大 厦', '#fff1cf', '#67201c');
  cube(red, 19.68, 11.122, -10.889, 9.451, 2.01, 0.32);
  quad(text, 19.68, 11.122, -10.719, 9.352, 1.857);
  quad(board, 8.117, 11.031, -23.531, 9.81, 2.441, -pi / 2);
  // The side of the long ground counter facing the undercroft.
  cube(rail, 15.45, 2.091, -12.505, 7.7, 4.14, 1.51);
  quad(tiles, 15.443, 1.689, -13.283, 7.623, 3.281, pi, 0.489, 0.486, 0.506, 0.506);
  for (const x of [11.689, 19.206]) {
    const s = x < 15 ? -1 : 1;
    cube(dark, x, 2.032, -12.478, 0.224, 4.064, 1.592);
    quad(glass, x + s * 0.119, 1.997, -12.51, 1.479, 3.745, (s * pi) / 2, 0.249, 0.49);
    cube(light, x + s * 0.137, 2.001, -11.78, 0.035, 3.831, 0.061);
  }
  // Shaded kiosk. The menu is on the rear plane behind the 3D display.
  function counter(x: number, y: number, z: number, w: number) {
    cube(dark, x, y + 2.044, z, w, 4.06, 0.084);
    quad(tiles, x, y + 1.792, z + 0.049, w - 0.146, 3.419, 0, 0.491, 0.488, 0.005, 0.506);
    cube(dark, x, y + 3.701, z + 0.253, w + 0.023, 0.89, 0.639);
    quad(name, x, y + 3.722, z + 0.589, 5.336, 0.842);
    cube(light, x, y + 3.238, z + 0.46, w, 0.042, 0.195);
    for (const a of [-1, 1]) {
      cube(cherry, x + a * (w / 2 - 0.297), y + 3.722, z + 0.588, 0.542, 0.819, 0.04);
      cube(dark, x + a * (w / 2 - 0.133), y + 1.612, z + 0.206, 0.267, 3.224, 0.444);
      cube(red, x + a * (w / 2 - 0.133), y + 2.516, z + 0.429, 0.271, 1.434, 0.028);
    }
    cube(rail, x, y + 0.523, z + 0.523, 4.179, 1.046, 1.029);
    cube(pale, x, y + 1.04, z + 0.543, 4.271, 0.079, 1.092);
    for (let i = 0; i < 32; i++) cube(planks, x + (i - 15.5) * 0.129, y + 0.504, z + 1.063, 0.108, 0.943, 0.04);
    cube(light, x, y + 0.953, z + 1.103, 4.14, 0.032, 0.045);
    for (const s of [-1, 1]) {
      cube(dark, x + s * 1.509, y + 1.113, z + 0.699, 0.357, 0.069, 0.368);
      cube(brick, x + s * 1.509, y + 1.277, z + 0.671, 0.111, 0.35, 0.111);
      cube(dark, x + s * 1.509, y + 1.441, z + 0.739, 0.541, 0.36, 0.085);
      quad(tiles, x + s * 1.509, y + 1.455, z + 0.79, 0.493, 0.256, 0, 0.483, 0.098, 0.007, 0.84);
    }
    cube(cherry, x + 0.055, y + 1.113, z + 0.627, 1.523, 0.034, 0.664);
    cup(x + 0.522, y + 1.133, z + 0.566);
    cup(x + 0.284, y + 1.133, z + 0.757);
    meal(x - 0.297, y + 1.133, z + 0.599);
    const wing = basic('#fff', sign(y ? '餐区  ·  麦辣鸡翅' : '取餐  ·  可乐', '#ffe3af', '#98241a', 640, 139));
    quad(wing, x, y + 0.558, z + 1.107, 2.292, 0.416);
    pool(x, y + 0.029, z + 1, 6.135, 4.592, '#ffcc71');
  }
  function cup(x: number, y: number, z: number) {
    pole(pale, x, y, z, 0.326, 0.087, 0.115);
    pole(cherry, x, y + 0.093, z, 0.136, 0.1, 0.11);
    pole(glow, x, y + 0.324, z, 0.036, 0.125);
    pole(amber, x, y + 0.34, z, 0.121, 0.015);
  }
  const amber = std('#eb5824');
  function meal(x: number, y: number, z: number) {
    cube(pale, x, y + 0.043, z, 0.38, 0.087, 0.278);
    cube(red, x, y + 0.041, z + 0.14, 0.293, 0.076, 0.009);
    for (let i = 0; i < 3; i++) {
      put(
        new T.IcosahedronGeometry(0.116, 1)
          .scale(0.661, 0.61, 1.109)
          .rotateY(0.297 * i)
          .translate(x + (i - 1) * 0.108, y + 0.116 + 0.016 * (i % 2), z),
        i === 1 ? planks : honey,
      );
    }
  }
  counter(15.45, 0, -11.75, 7.491);
  counter(17.639, 4.5, -21.612, 7.113);
  // Interior seating clusters sit within closed furniture footprints,
  // leaving the through-aisle, old supply box and fuse positions usable.
  function booth(x: number, y: number, z: number, w: number, d: number) {
    const half = d / 2;
    cube(rail, x, y + 0.201, z, w, 0.4, d);
    for (const s of [-1, 1]) {
      const edge = z + (half - 0.309) * s;
      cube(red, x, y + 0.455, edge, w, 0.26, 0.637);
      cube(red, x, y + 0.811, z + (half - 0.068) * s, w, 0.841, 0.14);
      cube(honey, x, y + 1.218, z + (half - 0.068) * s, w, 0.046, 0.161);
      for (let i = 0; i < 6; i++) {
        cube(rail, x + ((i - 2.5) * w) / 6, y + 0.901, z + (half - 0.149) * s, 0.024, 0.611, 0.029);
      }
    }
    for (const s of [-1, 1]) pole(steel, x + s * w * 0.314, y + 0.387, z, 0.382, 0.084);
    cube(planks, x, y + 0.813, z, w - 0.058, 0.12, 0.863);
    cube(pale, x, y + 0.875, z, w - 0.064, 0.031, 0.852);
    cube(red, x, y + 0.922, z, w * 0.684, 0.04, 0.551);
    cup(x + w * 0.199, y + 0.952, z - 0.103);
    meal(x - 0.146, y + 0.955, z + 0.051);
    if (y) {
      pole(dark, x, 7.451, z, 1.481, 0.022);
      pole(honey, x, 7.179, z, 0.306, 0.339, 0.142);
      pole(glow, x, 7.113, z, 0.068, 0.331);
    }
  }
  cube(brick, 15.501, 1.901, -14.06, 6.827, 3.809, 1.415);
  quad(tiles, 15.524, 1.89, -14.802, 6.78, 3.773, pi, 0.489, 0.489, 0.506, 0.505);
  for (const [x, z, w, d] of [
    [12.303, -19.968, 1.976, 2.68],
    [12.358, -13.978, 1.972, 2.839],
    [21.215, -12.966, 2.484, 3.126],
    [22.78, -19.271, 2.704, 2.85],
  ]) {
    booth(x, 4.5, z, w, d);
  }
  for (const x of [13.218, 15.48, 17.73]) {
    cube(rail, x, 0.51, -15.237, 1.854, 1.018, 0.657);
    cube(pale, x, 1.038, -15.237, 1.937, 0.07, 0.671);
    cup(x + 0.36, 1.081, -15.382);
    for (const s of [-1, 1]) {
      pole(brick, x + s * 0.494, 0.012, -16.053, 0.583, 0.07);
      pole(red, x + s * 0.494, 0.571, -16.053, 0.154, 0.313);
      cube(rail, x + s * 0.494, 0.859, -16.292, 0.493, 0.391, 0.061);
    }
  }
  const banner = basic('#fff', sign('东都餐厅  ·  二楼', '#fff3d2', '#84201d', 640, 137));
  quad(banner, 21.963, 5.118, -9.965, 4.961, 0.749);
  for (const [x, z, h, yaw] of [
    [11.088, -16.01, 8.543, -pi / 2],
    [24.853, -13.746, 8.56, pi / 2],
    [17.97, -10.442, 8.55, 0],
  ]) {
    const width = yaw < 0 ? 11.841 : yaw > 0 ? 7.38 : 13.854;
    cube(rail, x, h, z, width, 0.69, 0.161, yaw);
    cube(light, x, h - 0.319, z, width, 0.047, 0.186, yaw);
    for (let n = 0; n < Math.floor(width / 0.363); n++) {
      const u = (n + 0.5) * 0.363 - width / 2;
      cube(planks, x + u * Math.cos(yaw), h + 0.044, z - u * Math.sin(yaw), 0.21, 0.568, 0.168, yaw);
    }
    if (yaw <= 0) quad(name, x + 0.094 * Math.sin(yaw), h, z + 0.094 * Math.cos(yaw), 4.304, 0.571, yaw);
  }
  for (const z of [-11.13, -16.79, -21.365]) {
    cube(dark, 11.075, 6.367, z, 0.186, 3.927, 0.217);
    cube(light, 10.98, 6.637, z, 0.037, 2.974, 0.141);
  }
  for (const x of [11.742, 19.122]) {
    cube(teal, x, 2.256, -11.589, 0.136, 3.495, 0.209);
    cube(light, x, 2.043, -11.455, 0.099, 3.763, 0.07);
  }
}

function gongmao(k: GardenKit, tiles: T.Material, front: Kit) {
  const { cube, quad, pole, put, pool, rod, rail, glow, light, amber, dark, brick, pale, teal } = k;
  const { glass, sand, ivory, steel } = front;
  const night = std('#283540');
    const bronze = std('#815634');
    const leaf = std('#305a3f');
  const x = -25.59;
    const z = -16.252;
  // Eleven long window bays, capped at both ends, and the circular dining
  // crown. Height is compressed like the rest of the central skyline.
  const rng = random(2070);
  const windows = basic(
    '#fff',
    paint(1024, 2048, (c) => {
      c.fillStyle = '#252a34';
      c.fillRect(0, 0, 1024, 2048);
      for (let i = 0; i < 11; i++) {
        const left = 93 * i;
        for (let j = 0; j < 24; j++) {
          const y = j * 85.34;
          const lit = rng() > 0.763;
          const gradient = c.createLinearGradient(left, y, left + 56, y + 76);
          gradient.addColorStop(0, lit ? '#e9b871' : '#213544');
          gradient.addColorStop(0.344, lit ? '#755441' : '#102130');
          gradient.addColorStop(0.812, lit ? '#fdcb89' : '#274258');
          gradient.addColorStop(1, lit ? '#926953' : '#344756');
          c.fillStyle = gradient;
          c.fillRect(left + 5, y, 82, 64);
          c.fillStyle = '#101f2aaa';
          c.fillRect(left + 22, y, 4, 68);
          c.fillRect(left + 63, y, 4, 68);
          c.fillRect(left + 2, y + 9, 84, 4);
          if (lit) {
            c.fillStyle = '#ffecc1';
            c.fillRect(left + 29, y + 17, 29, 4);
            c.fillStyle = '#41222088';
            c.fillRect(left + 4, y + 45, 83, 21);
          }
          c.fillStyle = '#172734';
          c.fillRect(left, y + 64, 91, 8);
        }
      }
    }),
  );
  // Build vertically in strips so the weight of the fog does not wash
  // out the whole facade above a visible and much closer podium.
  cube(sand, x, 35.746, z, 16.41, 53.565, 7.269);
  for (const side of [-1, 1]) {
    const v = z + side * 3.681;
    const yaw = side < 0 ? pi : 0;
    quad(windows, x, 35.474, v, 15.25, 50.88, yaw);
    for (let i = 0; i <= 11; i++) {
      const h = x + 15.25 * (i / 11 - 0.5);
      cube(ivory, h, 35.457, v + side * 0.077, 0.206, 51.106, 0.285);
      if (i === 0 || i === 11) continue;
      for (const sideStep of [-1, 1]) rod(ivory, [h, 60.568, v + side * 0.113], [h + sideStep * 0.31, 60.952, v + side * 0.113], 0.142);
    }
    cube(ivory, x, 61.624, v + 0.036 * side, 16.428, 1.187, 0.205);
    cube(glow, x, 62.204, v + 0.089 * side, 16.592, 0.047, 0.139);
    const a = x + side * 8.244;
    quad(windows, a, 35.497, z + 0.476, 1.34, 50.856, (side * pi) / 2, 0.089, 1, 0.034, 0);
    cube(ivory, a, 34.676, z + 2.777, 0.318, 51.063, 0.373);
    for (const t of [-1, 1]) {
      cube(bronze, a, 35.476, z + 0.457 + t * 0.834, 0.11, 51.101, 0.103);
      cube(light, a + 0.111 * side, 35.477, z + 0.457 + t * 0.887, 0.061, 51.098, 0.04);
    }
  }
  cube(pale, x, 62.447, z, 16.657, 0.174, 7.423);
  const roof = (mat: T.Material, h: number, r: number, d: number, top = r) => {
    put(new T.CylinderGeometry(top, r, d, 48).translate(x, h + d / 2, z), mat);
  };
  roof(brick, 62.53, 4.902, 0.388);
  roof(light, 62.907, 4.95, 0.094);
  roof(bronze, 63.001, 4.941, 0.478, 5.436);
  roof(glow, 63.472, 5.437, 0.097);
  roof(night, 63.561, 5.367, 1.806);
  for (let i = 0; i < 42; i++) {
    const u = Math.sin((i * pi) / 21);
      const v = Math.cos((i * pi) / 21);
    const angle = (pi * i) / 21;
    cube(i % 3 === 2 ? light : glow, x + u * 5.341, 64.471, z + v * 5.341, 0.706, 1.229, 0.089, angle);
    cube(dark, x + u * 5.381, 64.045, z + v * 5.381, 0.705, 0.073, 0.061, angle);
  }
  roof(bronze, 65.321, 5.417, 0.242);
  roof(sand, 65.549, 5.714, 0.831, 5.357);
  roof(light, 66.377, 5.357, 0.094);
  roof(rail, 66.461, 5.329, 0.427, 2.821);
  roof(ivory, 66.883, 2.255, 1.776);
  roof(brick, 68.583, 2.387, 0.441);
  pole(dark, x, 68.923, z, 2.598, 0.098, 0.047);
  pole(amber, x, 71.488, z, 0.165, 0.112);
  // Ground-floor shop windows and hotel lobby with a viewing gallery.
  const label = basic(
    '#fff',
    paint(1024, 144, (c) => {
      c.fillStyle = '#173140';
      c.fillRect(0, 0, 1024, 144);
      c.fillStyle = '#ffe19e';
      c.font = 'bold 107px STKaiti,KaiTi,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('工 贸 大 厦', 512, 84, 921);
      c.strokeStyle = '#bc904e';
      c.lineWidth = 2;
      c.strokeRect(4, 4, 1016, 136);
    }),
  );
  const hotel = lettering('柳 州 宾 馆', '#ffdc86', '#623024', 'KaiTi');
  const upper = basic('#fff', sign('楼顶花园  ↗', '#fff3da', '#274637', 640, 144));
  const toVault = basic('#fff', sign('星环百货  ↑', '#fff5b4', '#173140', 640, 144));
  for (let i = 0; i < 6; i++) {
    const u = -51 + 38 * ((i + 0.5) / 6);
    const image = i === 4 ? 3 : i === 0 || i === 3 ? 2 : i === 1 ? 0 : i === 2 ? 1 : 2;
    const frontage = image >= 2 ? tiles : front.boutique;
    const ox = image === 3 || image === 1 ? 0.504 : 0.005;
    quad(frontage, u, 1.821, -8.956, 6.269, 3.613, 0, 0.489, 0.481, ox, image > 1 ? 0.008 : 0.511);
    for (const d of [-1, 1]) {
      cube(night, u + 3.078 * d, 1.884, -8.843, 0.174, 3.772, 0.317);
      cube(bronze, u + 3.078 * d, 1.966, -8.657, 0.132, 3.518, 0.083);
      cube(light, u + 3.071 * d, 2.172, -8.593, 0.037, 2.916, 0.057);
    }
    cube(night, u, 3.97, -8.854, 6.333, 0.684, 0.373);
    cube(glow, u, 3.611, -8.72, 6.154, 0.04, 0.341);
    cube(bronze, u, 4.294, -8.793, 6.333, 0.09, 0.338);
    if (i === 4) {
      cube(rail, u, 3.937, -8.658, 6.028, 0.779, 0.143);
      quad(hotel, u, 3.943, -8.567, 6.236, 0.668);
      for (const side of [-1, 1]) {
        cube(bronze, u + side * 1.685, 1.6, -8.866, 0.077, 3.14, 0.112);
        cube(glow, u + side * 0.193, 1.369, -8.82, 0.036, 0.931, 0.052);
        cube(dark, u + side * 0.054, 1.693, -8.891, 0.043, 3.295, 0.094);
      }
    } else if (i === 3 || i === 0) quad(label, u, 3.968, -8.646, 5.842, 0.619);
    pool(u, 0.035, -8.139, 6.7, 5.168, '#ffae4d');
  }
  // Level 2 stays open on the front. The parapet is cut back over
  // the stairs so the last treads have enough headroom to run up.
  cube(night, -23.889, 8.381, -8.782, 21.646, 1.259, 0.256);
  for (const y of [7.894, 8.971]) cube(light, -23.91, y, -8.64, 21.686, 0.058, 0.044);
  quad(hotel, -26.633, 8.351, -8.61, 10.233, 1.117);
  for (const edge of [-8.883, -19.524]) for (const u of [-22, -30]) {
      cube(bronze, u, 6.575, edge - 0.32, 0.282, 4.148, 0.289);
      cube(light, u, 6.157, edge - 0.164, 0.067, 3.109, 0.061);
    }
  for (const u of [-49, -44, -39, -34, -29, -24, -19, -14]) {
    cube(glow, u, 8.598, -16.063, 0.203, 0.054, 5.092);
  }
  cube(rail, -51.211, 8.555, -16.573, 0.231, 1.172, 7.947);
  quad(label, -51.342, 8.555, -16.573, 7.758, 1.111, -pi / 2);
  for (const h of [7.944, 9.151]) cube(light, -51.313, h, -16.57, 0.077, 0.068, 7.971);
  for (const u of [-26.286]) {
    quad(glass, u, 6.6, -19.491, 5.727, 3.323, pi, 0.8, 1);
    quad(glass, u, 6.6, -19.317, 5.727, 3.323, 0, 0.8, 1);
    cube(steel, u, 6.563, -19.399, 5.91, 3.618, 0.103);
  }
  cube(bronze, -48.242, 7.831, -11.729, 3.087, 0.771, 0.227);
  quad(upper, -48.242, 7.851, -11.861, 2.946, 0.643, pi);
  for (const u of [-49.643, -46.848]) rod(bronze, [u, 7.974, -11.709], [u, 8.762, -12.886], 0.046);
  // Planters at the edge of the bridge and the green roof.
  for (const [u, t, w, d] of [
    [-47.713, -16.629, 1.583, 4.302],
    [-43.027, -14.168, 1.334, 1.788],
  ]) {
    cube(night, u, 9.352, t, w, 0.704, d);
    cube(bronze, u, 9.683, t, w + 0.04, 0.083, d + 0.038);
    cube(light, u, 9.294, t, w + 0.04, 0.043, d + 0.032);
    for (let i = 0; i < Math.ceil(d * 9); i++) {
      const a = u + (rng() - 0.5) * (w - 0.494);
        const b = t + (rng() - 0.5) * (d - 0.247);
      const h = 9.807 + 0.091 * Math.sin(i);
      put(new T.IcosahedronGeometry(0.341, 0).scale(1.3, 1, 1).translate(a, h, b), i % 5 ? leaf : teal);
      for (let j = 0; j < 3; j++) put(
          new T.IcosahedronGeometry(0.07, 0).translate(
            a + rng() * 0.274,
            h + 0.233 + rng() * 0.112,
            b + rng() * 0.201,
          ),
          i % 5 ? glow : amber,
        );
    }
  }
  for (const edge of [-41.814, -38.173]) {
    cube(bronze, edge, 10.647, -20.774, 0.143, 3.293, 0.148);
    cube(light, edge, 10.668, -20.676, 0.044, 3.278, 0.061);
    cube(light, edge, 9.992, -23.296, 0.136, 0.107, 5.507);
  }
  cube(dark, -39.998, 12.23, -20.774, 3.869, 0.747, 0.167);
  quad(toVault, -40, 12.23, -20.671, 3.79, 0.656);
  for (const y of [9.181, 12.507]) cube(glow, -40, y, -20.672, 3.799, 0.043, 0.048);
  // Light strips outline two distinct routes above the central underpass.
  for (const u of [-49, -26, -15]) {
    cube(glow, u, 8.71, -20.579, 4.01, 0.074, 0.119);
  }
}

export function shopping(front: Kit, ...args: Parameters<typeof mall>) {
  const k = gardenKit(...args);
  const tiles = basic('#fff3e6', texture('shopping50.png'));
  dongdu(k, tiles, front);
  gongmao(k, tiles, front);
}
