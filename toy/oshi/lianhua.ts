import { woodcut } from './woodcuts';
import * as T from 'three';
import type { mall } from './mall';
import { gardenKit, type GardenKit } from './garden-kit';
import { pressCases, pressWalls, pressStair } from './lianhua-plan';
import { std, basic, paint, sign } from './materials';
import { random } from './world';

const pi = Math.PI;
const west = 116.195;
const east = 123.805;

// Three shallow ridges, a stepped street parapet and sober, green-painted
// timber frames. The real site has two bays and a tall wooden nameboard.
function envelope(k: GardenKit) {
  const { cube, quad, put, rod, board, brick, wood, dark, pale, stone, ash, gold, rib, tile, teal } = k;
  const plaster = std('#e5dfc9');
  const shutter = std('#357265');
  const trim = std('#f1e7c8');
  const amber = std('#bf9a6a');
  const film = std('#dee3c2');
  for (const [l, t, r, b, h, type, y] of pressWalls) {
    if (type !== 'civicWall' || y > 8) continue;
    cube(plaster, (l + r) / 2, y + h / 2, (b + t) / 2, r - l, h, b - t);
  }
  cube(wood, 120, 8.924, -35.61, 7.501, 0.259, 17.21);
  for (const side of [-1, 1]) {
    const x = side < 0 ? west : east;
    cube(stone, x, 0.297, -35.61, 0.127, 0.607, 17.239);
    cube(ash, x, 0.647, -35.61, 0.19, 0.119, 17.254);
    for (let j = 0; j < 4; j++) {
      const z = -27.22 - j * 5.588;
      cube(trim, x, 4.626, z, 0.19, 8.599, 0.427);
      cube(ash, x, 1.145, z, 0.297, 1.986, 0.492);
      cube(stone, x, 2.139, z, 0.321, 0.123, 0.501);
    }
    for (let j = 0; j < 3; j++) {
      const z = -29.84 - 5.74 * j;
      const g = new T.Shape();
      g.moveTo(-2.872, 0);
      g.lineTo(0, 1.14);
      g.lineTo(2.872, 0);
      g.closePath();
      put(
        new T.ExtrudeGeometry(g, { depth: 0.112, bevelEnabled: false })
          .rotateY((side * pi) / 2)
          .translate(x, 8.892, z),
        plaster,
      );
      for (const e of [-1, 1]) {
        rod(stone, [x, 10.117, z], [x, 8.981, z + e * 2.852], 0.153);
        rod(brick, [x, 10.181, z], [x, 9.037, z + e * 2.852], 0.071);
      }
      if (j !== 1) {
        const yaw = (side * pi) / 2;
        for (const y of [2.66, 6.321]) {
          cube(trim, x + side * 0.058, y, z, 1.892, 1.943, 0.143, yaw);
          cube(teal, x + side * 0.142, y, z, 1.663, 1.751, 0.062, yaw);
          for (let w = -1; w < 2; w++) {
            for (let v = 0; v < 3; v++) cube(film, x + side * 0.176, y + 0.553 * (v - 1), z + 0.532 * w, 0.478, 0.498, 0.022, yaw);
          }
          cube(stone, x + side * 0.128, y - 1.017, z, 2.024, 0.116, 0.381, yaw);
        }
      }
    }
    const drain = x + 0.145 * side;
    rod(rib, [drain, 0.022, -40.77], [drain, 8.98, -40.77], 0.078);
    for (let j = 0; j < 6; j++) cube(brick, drain, 0.6 + j * 1.53, -40.77, 0.19, 0.041, 0.191);
  }
  for (let j = 0; j < 3; j++) {
    const z = -29.84 - 5.74 * j;
    for (const side of [-1, 1]) {
      put(
        new T.BoxGeometry(7.76, 0.123, 3.139)
          .rotateX(side * Math.atan(1.139 / 2.87))
          .translate(120, 9.503, z + 1.434 * side),
        tile,
      );
      for (let t = 0; t < 30; t++) {
        const x = 116.237 + t * 0.259;
        rod(rib, [x, 10.14, z], [x, 8.97, z + side * 2.943], 0.046);
      }
    }
    rod(brick, [west - 0.071, 10.152, z], [east + 0.071, 10.152, z], 0.147);
  }
  for (const u of [-3.54, 0, 3.54]) {
    cube(trim, 120 + u, 4.479, -26.987, 0.527, 8.972, 0.304);
    cube(plaster, 120 + u, 4.512, -26.819, 0.314, 8.454, 0.091);
    for (const dx of [-0.092, 0, 0.092]) cube(pale, 120 + u + dx, 6.702, -26.768, 0.023, 3.017, 0.021);
    cube(ash, 120 + u, 0.49, -26.986, 0.592, 0.987, 0.349);
    for (const y of [0.98, 3.881, 4.073, 4.987, 8.301, 8.502]) {
      cube(trim, 120 + u, y, -26.916, 0.658, 0.144, 0.446);
    }
  }
  for (const [y, h, w, d] of [
    [4.161, 0.144, 7.95, 0.465],
    [4.305, 0.099, 7.843, 0.382],
    [8.592, 0.122, 7.939, 0.418],
    [8.769, 0.211, 8.07, 0.524],
    [8.982, 0.074, 8.122, 0.569],
  ]) {
    cube(y === 8.982 ? brick : trim, 120, y, -26.885, w, h, d);
  }
  for (let i = 0; i < 22; i++) cube(ash, 116.512 + 0.331 * i, 8.431, -26.857, 0.153, 0.166, 0.281);
  for (let j = 0; j < 4; j++) {
    cube(plaster, 120, 9.136 + j * 0.247, -27.116, 7.486 - j * 1.497, 0.263, 0.333);
    cube(ash, 120, 9.275 + j * 0.247, -27.112, 7.607 - j * 1.497, 0.091, 0.456);
  }
  // The upper casements are open. One can actually look back onto the street.
  for (const side of [-1, 1]) {
    const x = 120 + side * 1.8275;
    cube(ash, x, 5.199, -26.988, 2.479, 0.123, 0.471);
    cube(shutter, x, 5.364, -27.116, 2.204, 0.136, 0.592);
    cube(trim, x, 7.466, -26.947, 2.391, 0.16, 0.314);
    cube(pale, x, 7.822, -26.967, 2.268, 0.64, 0.186);
    for (const v of [-1, 1]) {
      cube(teal, x + v * 1.032, 6.413, -27.163, 0.112, 2.15, 0.444);
      cube(shutter, x + v * 1.243, 6.431, -26.723, 0.379, 2.131, 0.121, 0.207 * v);
      for (let j = 0; j < 15; j++) cube(teal, x + v * 1.244, 5.485 + j * 0.132, -26.636, 0.329, 0.056, 0.077, 0.207 * v);
    }
    for (const y of [5.627, 6.005]) cube(teal, x, y, -26.964, 2.019, 0.069, 0.061);
    for (let j = -4; j <= 4; j++) cube(teal, x + j * 0.213, 5.748, -26.97, 0.041, 0.521, 0.044);
    put(new T.TorusGeometry(1.139, 0.092, 6, 20, pi).scale(1, 0.512, 1).translate(x, 7.542, -26.799), trim);
    cube(stone, x, 8.031, -26.746, 0.24, 0.395, 0.138);
    for (let j = -5; j <= 5; j++) cube(shutter, x + 0.189 * j, 7.739, -26.861, 0.067, 0.34, 0.049);
    const u = 120 + side * 1.749;
    for (const y of [3.169, 3.845]) cube(teal, u, y, -26.939, 2.841, 0.134, 0.247);
    cube(dark, u, 3.531, -26.971, 2.791, 0.56, 0.068);
    for (let j = -7; j <= 7; j++) cube(shutter, u + j * 0.174, 3.535, -26.873, 0.056, 0.566, 0.106);
    cube(shutter, u, 3.567, -26.871, 2.741, 0.043, 0.117);
    for (const e of [-1, 1]) {
      const xx = u + e * 1.296;
      cube(teal, xx, 1.578, -27.081, 0.139, 3.243, 0.326);
      for (let j = 0; j < 5; j++) {
        const z = -27.37 - j * 0.214;
        cube(shutter, xx, 1.533, z, 0.102, 3.061, 0.204);
        cube(teal, xx, 1.561, z + 0.094, 0.137, 3.04, 0.028);
      }
      for (const y of [0.244, 2.75]) cube(teal, xx, y, -27.743, 0.153, 0.194, 1.117);
    }
    cube(stone, u, 0.043, -27.221, 2.879, 0.086, 0.73);
    cube(gold, u, 0.083, -26.822, 2.611, 0.027, 0.057);
  }
  // The nameplate sits between, rather than above, the two doors.
  cube(wood, 120, 1.685, -26.626, 0.625, 2.969, 0.177);
  board('柳州联华印刷厂旧址', 120, 1.703, -26.414, 0.492, 2.725, 0, '#ce955b', '#321e15');
  quad(basic('#fff', sign('中山东路  50', '#fff', '#1f5488', 315, 91)), 120, 3.484, -26.691, 0.793, 0.25);
  cube(amber, 120, 9.327, -26.879, 2.734, 0.517, 0.218);
  board('联华', 120, 9.32, -26.714, 1.822, 0.476, 0, '#e5d0a4', '#4d3628');
  for (const x of [120.076, 122.831]) cube(shutter, x, 1.592, -43.976, 0.204, 3.184, 0.515);
  cube(teal, 121.453, 3.131, -43.999, 2.952, 0.133, 0.491);
  for (const y of [5.354, 7.287]) cube(teal, 121.45, y, -44.104, 2.799, 0.165, 0.481);
  for (let j = 0; j < 3; j++) {
    const x = 117.4 + j * 0.934;
    cube(teal, x, 6.331, -44.334, 0.744, 1.618, 0.296);
    for (let a = 0; a < 10; a++) cube(shutter, x, 5.655 + a * 0.151, -44.517, 0.708, 0.057, 0.104);
  }
  cube(ash, 120, 8.92, -44.199, 7.83, 0.212, 0.624);
}

function timber(k: GardenKit) {
  const { cube, put, rod, pole, wood, dark, light, gold, rail, glow, brick, wall, stone } = k;
  const oak = std('#b66f3f');
  const umber = std('#58301b');
  const randomTile = random(6601722);
  function paving(l: number, t: number, w: number, d: number, h: number, frame: boolean) {
    const art = paint(768, 768, (c, p, q) => {
      c.fillStyle = frame ? '#351f15' : '#928477';
      c.fillRect(0, 0, p, q);
      const dx = frame ? 310 : 65;
      const dy = frame ? 32 : 64;
      const pigments = frame
        ? ['#9c5c37', '#a5643b', '#af6939', '#8b512b', '#9e6133']
        : ['#a4a091', '#b19e7d', '#a99473', '#8a887d', '#aba791', '#9f9585'];
      for (let j = 0; j < q; j += dy) {
        for (let i = -dx; i < p + dx; i += dx) {
          const x = i + (Math.round(j / dy) % 2) * dx * 0.47;
          c.fillStyle = pigments[Math.floor(randomTile() * pigments.length)];
          c.fillRect(x + 1, j + 1, dx - 2, dy - 2);
          for (let a = 0; a < 32; a++) {
            c.fillStyle = a % 2 ? '#542c1324' : '#ffde9d29';
            c.fillRect(
              x + randomTile() * dx,
              j + randomTile() * dy,
              randomTile() * (frame ? 70 : 16),
              randomTile() * (frame ? 2.05 : 5.1),
            );
          }
        }
      }
      if (!frame) {
        c.strokeStyle = '#6a594a';
        c.lineWidth = 11;
        c.strokeRect(19, 19, p - 38, q - 38);
        c.strokeStyle = '#ddbd89';
        c.lineWidth = 3;
        c.strokeRect(30, 30, p - 60, q - 60);
      }
      const shadow = c.createRadialGradient(p * 0.57, q * 0.48, 20, p / 2, q / 2, p * 0.663);
      shadow.addColorStop(0, '#fff6aa17');
      shadow.addColorStop(0.7, '#39190712');
      shadow.addColorStop(1, '#1e100990');
      c.fillStyle = shadow;
      c.fillRect(0, 0, p, q);
    });
    put(
      new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(l + w * 0.5, h, t + d * 0.5),
      new T.MeshStandardMaterial({ map: art, roughness: 0.57 }),
    );
  }
  for (let j = 0; j < 3; j++) paving(116.482, -43.89 + 5.524 * j, 7.03, 5.524, 0.044, false);
  for (const [l, t, r, b, h, type, y] of pressWalls) if (type === 'slab') {
      cube(umber, (l + r) / 2, y + h / 2, (t + b) / 2, r - l, h, b - t);
      paving(l, t, r - l, b - t, 4.505, true);
      for (let j = 0; j < Math.floor((b - t) / 0.512); j++) cube(wood, (l + r) / 2, y - 0.062, t + 0.174 + j * 0.512, r - l, 0.165, 0.129);
    }
  for (let j = 0; j < 29; j++) {
    const z = -43.764 + j * 0.575;
    cube(wood, 120, 8.68, z, 7.119, 0.229, 0.182);
    if (j % 5 === 2) cube(rail, 120, 8.549, z, 7.075, 0.161, 0.184);
  }
  for (const z of [-33.21, -38.33]) {
    const left = z < -35 ? 119.349 : 120.045;
    const right = z < -35 ? 122.288 : 122.765;
    const centre = (left + right) / 2;
    for (const x of [left, right]) {
      cube(oak, x, 1.506, z, 0.147, 3.016, 0.447);
      cube(wood, x, 0.421, z, 0.226, 0.842, 0.554);
      cube(gold, x, 0.864, z, 0.247, 0.036, 0.57);
    }
    for (const e of [-1, 1]) {
      // Rounded plaster reveals around the opening.
      put(
        new T.TorusGeometry((right - left) / 2, 0.092, 6, 24, pi)
          .scale(1, 0.337, 1)
          .translate(centre, 2.873, z + e * 0.186),
        oak,
      );
      cube(rail, 121.27, 3.797, z + 0.221 * e, 4.404, 0.105, 0.072);
      cube(wall, centre, 3.499, z + 0.193 * e, right - left, 0.298, 0.032);
      cube(wood, centre, 3.841, z + 0.193 * e, 0.245, 0.414, 0.206);
    }
  }
  for (const x of [116.578, 123.408]) {
    cube(wood, x, 0.313, -35.607, 0.097, 0.626, 16.501);
    cube(rail, x, 0.632, -35.607, 0.111, 0.057, 16.501);
    cube(oak, x, 4.291, -35.607, 0.152, 0.292, 16.506);
    if (x > 120) cube(wood, x, 4.841, -35.607, 0.089, 0.684, 16.506);
    for (let j = 0; j < 4; j++) {
      cube(rail, x, 4.367, -27.656 - j * 5.284, 0.189, 8.736, 0.276);
    }
  }
  const { x, z, width } = pressStair;
  for (let i = 0; i < 30; i++) {
    const y = (i + 1) * 0.15;
    const step = z - 0.2 - i * 0.4;
    cube(rail, x, y * 0.5, step, width, y, 0.4);
    cube(oak, x, y - 0.029, step + 0.013, width, 0.058, 0.426);
    cube(gold, x, y - 0.025, step + 0.23, width, 0.028, 0.029);
    if (i % 4 === 1) cube(glow, x - 0.873, y + 0.059, step - 0.184, 0.171, 0.043, 0.021);
  }
  const railPost = (x1: number, y: number, z1: number, heavy = false) => {
    const a = heavy ? 0.124 : 0.069;
    cube(wood, x1, y + 0.505, z1, a, 0.989, a);
    for (const u of [0.293, 0.736]) pole(rail, x1, y + u - 0.031, z1, 0.103, a * 0.819, a * 0.56);
    if (heavy) {
      cube(rail, x1, y + 1.014, z1, 0.148, 0.149, 0.151);
      pole(gold, x1, y + 1.097, z1, 0.076, 0.063, 0.024);
    }
  };
  for (const side of [-1, 1]) {
    const xx = x + side * (width / 2 - 0.044);
    for (let j = 0; j <= 30; j++) railPost(xx, (4.5 * j) / 30, z - j * 0.4, j % 6 === 0);
    for (const offset of [0.204, 1.004]) rod(wood, [xx, offset, z], [xx, 4.5 + offset, z - 12], 0.056);
  }
  for (const [x1, z1, x2, z2] of [
    [119.414, -41.853, 119.414, -31.612],
    [119.414, -31.612, 116.598, -31.612],
  ]) {
    const count = Math.round(Math.hypot(x2 - x1, z2 - z1) * 3.7);
    for (let j = 0; j <= count; j++) railPost(x1 + (x2 - x1) * (j / count), 4.505, z1 + (z2 - z1) * (j / count), j % 8 === 0 || j === count);
    for (const h of [4.628, 5.49]) cube(wood, (x1 + x2) / 2, h, (z1 + z2) / 2, Math.abs(x2 - x1) + 0.126, 0.113, Math.abs(z2 - z1) + 0.126);
  }
  for (const y of [5.388, 5.855]) cube(wood, 121.45, y, -44.036, 2.759, 0.078, 0.078);
  for (let j = 0; j < 10; j++) cube(wood, 120.191 + j * 0.282, 5.546, -44.036, 0.05, 0.73, 0.05);
  for (const [cx, cy, cz] of [
    [121.241, 4.051, -30.664],
    [121.024, 4.051, -35.982],
    [121.891, 4.051, -41.075],
    [118.241, 8.392, -35.806],
    [121.01, 8.392, -40.866],
    [121.015, 8.392, -32.62],
    [118.628, 8.392, -29.711],
  ]) {
    pole(brick, cx, cy - 0.37, cz, 0.476, 0.041);
    pole(dark, cx, cy - 0.391, cz, 0.12, 0.237, 0.122);
    pole(light, cx, cy - 0.446, cz, 0.056, 0.22, 0.233);
    put(new T.SphereGeometry(0.196, 12, 7).scale(1, 0.658, 1).translate(cx, cy - 0.464, cz), glow);
    if (cx > 120) {
      cube(brick, cx + 0.524, cy - 0.09, cz, 2.082, 0.054, 0.063);
      for (const dz of [-0.744, 0.746]) {
        const pz = cz + dz;
        cube(dark, 122.578, cy - 0.092, pz, 0.102, 0.096, 0.231);
        rod(dark, [122.578, cy - 0.116, pz], [122.685, cy - 0.336, pz], 0.065, 0.117);
        rod(glow, [122.686, cy - 0.338, pz], [122.695, cy - 0.354, pz], 0.094);
      }
    }
  }
  for (const x1 of [118.546, 121.783]) {
    cube(stone, x1, 4.649, -27.652, 2.939, 0.297, 0.132);
    cube(wood, x1, 4.797, -27.652, 2.975, 0.04, 0.131);
  }
}

function exhibits(k: GardenKit) {
  const { cube, quad, put, rod, pole, board, wood, rail, gold, dark, brick, wall, rim, glow, teal } = k;
  const paper = std('#fce6ad');
  const brass = std('#d1a24d');
  const paperboard = std('#c68a4e');
  const cast = std('#254338');
  const ink = std('#403333');
  const r = random(1462026);
  const gallery = basic('#fff4db', paint(896, 1512, (c) => {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(0, i * 504);
      woodcut(c, i, 896);
      c.restore();
    }
  }));
  for (const [i, u, h, v, width, yaw] of [
    // The two solid street-side bays double as display cases. Share
    // prints with the gallery and leave the timber windows unobstructed.
    [0, east + 0.057, 2.12, -35.58, 3.163, pi / 2],
    [2, west - 0.057, 2.12, -35.58, 3.163, -pi / 2],
    [0, 118.18, 6.463, -43.814, 2.82, 0],
    [1, 116.593, 6.285, -39.77, 3.39, pi / 2],
    [2, 116.593, 4.69, -35.04, 3.5, pi / 2],
    [1, 123.41, 2.219, -35.917, 2.873, -pi / 2],
    [2, 118.245, 2.126, -43.818, 2.289, 0],
  ]) {
    const height = width * 0.5625;
    cube(wood, u, h, v, width + 0.18, height + 0.18, 0.101, yaw);
    const outX = (d: number) => u + d * Math.sin(yaw);
    const outZ = (d: number) => v + d * Math.cos(yaw);
    cube(gold, outX(0.056), h, outZ(0.056), width + 0.045, height + 0.045, 0.017, yaw);
    quad(gallery, outX(0.071), h, outZ(0.071), width, height, yaw, 0.995, 0.33, 0.002, (2 - i) / 3 + 0.001);
    cube(wood, outX(0.176), h + height / 2 + 0.214, outZ(0.176), width * 0.521, 0.076, 0.352, yaw);
    cube(glow, outX(0.255), h + height / 2 + 0.169, outZ(0.255), width * 0.475, 0.054, 0.13, yaw);
  }
  const texts = [
    ['临街两开间', '从青瓦、木梁到街面的门窗', '旧址坐北朝南，临街面阔约七点六米，进深约十七米。'],
    ['纸张与油墨', '印刷工序中的材料', '纸张的厚薄、纹理和墨量，会在印迹边缘留下细微变化。'],
    ['字架与排版', '一字一格，一行一版', '先从字架拣字，再用空铅分行。纸张压上版面后，印出的字才转正。'],
    ['装订成册', '折页、配页、订书', '校完最后一页，油墨晾干。叠齐纸张，折页装订。'],
  ];
  const placards = basic(
    '#ffe9c1',
    paint(1280, 1024, (c) => {
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate((i % 2) * 640, Math.floor(i / 2) * 512);
        const bg = c.createLinearGradient(0, 0, 0, 512);
        bg.addColorStop(0, '#e3c28f');
        bg.addColorStop(0.346, '#f9eac0');
        bg.addColorStop(1, '#b99569');
        c.fillStyle = bg;
        c.fillRect(0, 0, 640, 512);
        c.fillStyle = '#653814';
        c.font = 'bold 48px KaiTi,STKaiti,serif';
        c.fillText(texts[i][0], 37, 68);
        c.fillStyle = '#403024';
        c.font = '22px SimSun,serif';
        c.fillText(texts[i][1], 287, 62, 305);
        c.fillStyle = '#8c452a';
        c.fillRect(36, 89, 566, 3);
        c.fillStyle = '#493a29';
        c.fillRect(39, 112, 562, 263);
        c.fillStyle = '#e0c498';
        c.fillRect(48, 120, 544, 246);
        c.strokeStyle = '#765338';
        c.lineWidth = 5;
        if (i === 0) {
          for (const u of [115, 324]) {
            c.strokeRect(u, 169, 199, 193);
            c.strokeRect(u + 29, 261, 141, 99);
            c.strokeRect(u + 29, 182, 141, 51);
            for (let j = 0; j < 11; j++) c.fillRect(u + 36 + j * 12, 189, 5, 39);
          }
          c.strokeRect(98, 154, 444, 17);
          c.strokeRect(182, 134, 277, 20);
        } else if (i === 2) {
          c.fillStyle = '#503927';
          c.font = 'bold 43px SimSun,serif';
          const chars = '柳江如镜山水相随灯火照桥满城花事春雨初晴南风入巷桥下旧舟城门石岸';
          Array.from(chars).forEach((char, j) => {
            const x = 78 + (j % 8) * 60;
            const y = 132 + Math.floor(j / 8) * 58;
            c.strokeRect(x, y, 58, 56);
            c.fillText(char, x + 7, y + 43);
          });
        } else {
          for (let j = 0; j < 4; j++) {
            const a = 64 + 130 * j;
            c.strokeRect(a, 136, 115, 215);
            for (let l = 0; l < 8; l++) {
              const u = a + 12 + 13 * l;
              c.fillStyle = '#433c2d';
              for (let d = 0; d < 13; d++) if (r() > 0.12) c.fillRect(u, 157 + d * 13, 7 + r() * 3, r() * 10 + 1);
            }
          }
          c.fillStyle = '#8a3219';
          c.fillRect(515, 299, 38, 37);
        }
        c.fillStyle = '#372519';
        c.font = '24px SimSun,serif';
        c.fillText(texts[i][2].slice(0, 22), 43, 420, 545);
        c.fillText(texts[i][2].slice(22), 43, 462, 545);
        c.restore();
      }
    }),
  );
  for (const [i, [x, z, y, d]] of pressCases.entries()) {
    const plank = y + 1.011;
    cube(wood, x, y + 0.499, z, 0.678, 0.971, d - 0.154);
    cube(rail, x, plank, z, 0.775, 0.102, d);
    cube(dark, x, y + 0.109, z, 0.732, 0.141, d - 0.09);
    cube(wall, x, plank + 0.066, z, 0.683, 0.038, d - 0.079);
    for (const f of [-1, 1]) {
      cube(gold, x - 0.375, plank + 0.255, z + f * (d * 0.5 - 0.051), 0.022, 0.391, 0.031);
      cube(gold, x, plank + 0.426, z + f * (d * 0.5 - 0.051), 0.777, 0.021, 0.029);
      cube(rail, x - 0.359, y + 0.52, z + f * d * 0.313, 0.018, 0.746, d * 0.272);
    }
    cube(rim, x - 0.356, plank + 0.43, z, 0.03, 0.022, d);
    cube(wood, x + 0.271, y + 2.229, z, 0.144, 1.769, d * 0.821);
    quad(
      placards,
      x + 0.188,
      y + 2.244,
      z,
      d * 0.761,
      1.617,
      -pi / 2,
      0.493,
      0.49,
      (i % 2) * 0.5 + 0.003,
      i < 2 ? 0.505 : 0.005,
    );
    cube(glow, x + 0.199, y + 3.076, z, 0.067, 0.029, d * 0.75);
    for (let n = 0; n < 5; n++) {
      const pageZ = z + (n - 2) * d * 0.178;
      const a = (r() - 0.5) * 0.19;
      cube(ink, x, plank + 0.097, pageZ, 0.466, 0.06, 0.322, a);
      cube(paper, x, plank + 0.13, pageZ, 0.448, 0.052, 0.308, a);
      for (let j = 0; j < 4; j++) cube(ink, x, plank + 0.161, pageZ + (j - 1.5) * 0.052, 0.299, 0.003, 0.01, a);
      cube(teal, x + 0.216, plank + 0.17, pageZ, 0.026, 0.04, 0.312, a);
    }
  }
  for (const [x, y, z, yaw, w] of [
    [119.267, 1.245, -30.626, pi / 2, 2.723],
    [119.423, 1.237, -40.86, pi / 2, 3.548],
    [116.883, 5.12, -29.452, pi / 2, 2.861],
    [123.132, 0.552, -35.969, -pi / 2, 3.667],
  ]) {
    const n = Math.round(w / 0.423);
    cube(wood, x, y, z, 0.464, y < 1 ? 1.029 : y > 4 ? 1.226 : 1.253 * 2, w);
    const dir = Math.sign(yaw);
    for (let j = 0; j < n; j++) {
      const zz = z + w * ((j + 0.5) / n - 0.5);
      for (let m = 0; m < (y > 1 && y < 3 ? 9 : 4); m++) {
        const yy = (y === 5.12 ? 4.68 : 0.166) + m * 0.247;
        cube((j + m) % 2 ? rail : paperboard, x + dir * 0.254, yy, zz, 0.054, 0.218, w / n - 0.025);
        cube(brass, x + dir * 0.307, yy, zz, 0.066, 0.061, 0.111);
      }
    }
  }
  board('字架', 119.649, 2.437, -30.447, 0.834, 0.288, pi / 2, '#593221', '#ffe6b0');
  board('印刷', 119.804, 2.438, -40.847, 0.842, 0.289, pi / 2, '#593221', '#ffe6b0');
  for (const dx of [-0.64, 0.64]) pole(brass, 117.839 + dx, 3.54, -31.418, 0.768, 0.018);
  board('二楼陈列 ↑', 117.839, 3.418, -31.418, 1.649, 0.399, 0, '#593221', '#ffe6b0');
  // Antique platen press. Flywheel, belt drive, ink fountain and bed.
  const x = 119.776;
  const z = -35.842;
  cube(wood, x, 0.223, z, 1.388, 0.441, 2.637);
  cube(brick, x, 0.471, z, 1.31, 0.125, 2.543);
  cube(cast, x, 0.898, z, 0.866, 0.864, 1.681);
  for (const side of [-1, 1]) {
    const u = x + side * 0.369;
    rod(cast, [u, 0.578, z + 0.795], [u, 1.807, z + 0.426], 0.083);
    rod(cast, [u, 0.578, z - 0.842], [u, 1.807, z + 0.426], 0.091);
    cube(ink, u, 1.383, z, 0.197, 0.161, 2.22);
  }
  cube(dark, x, 1.506, z - 0.347, 0.852, 0.081, 1.218);
  cube(paper, x, 1.555, z - 0.342, 0.714, 0.021, 1.038);
  for (let j = 0; j < 3; j++) {
    const yy = 1.754 + j * 0.127;
    const zz = z + 0.258 + j * 0.137;
    rod(j === 1 ? dark : brick, [x - 0.446, yy, zz], [x + 0.452, yy, zz], 0.098);
    rod(gold, [x + 0.448, yy, zz], [x + 0.486, yy, zz], 0.058);
  }
  const axisX = x + 0.569;
  const axisZ = z + 0.514;
  const axisY = 1.367;
  put(new T.TorusGeometry(0.636, 0.046, 7, 32).rotateY(pi / 2).translate(axisX, axisY, axisZ), cast);
  put(new T.TorusGeometry(0.628, 0.018, 6, 32).rotateY(pi / 2).translate(axisX + 0.039, axisY, axisZ), gold);
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * pi) / 7;
    rod(cast, [axisX, axisY, axisZ], [axisX, axisY + 0.627 * Math.sin(a), axisZ + 0.627 * Math.cos(a)], 0.029, 0.02);
  }
  rod(gold, [x - 0.447, axisY, axisZ], [axisX + 0.061, axisY, axisZ], 0.106);
  rod(wood, [axisX, axisY - 0.23, axisZ + 0.371], [axisX + 0.123, axisY - 0.23, axisZ + 0.371], 0.038);
  board('手工套印', x, 0.241, z + 1.355, 1.023, 0.249, 0, '#593221', '#ffe6b0');
  // Short reading table and folded sheets by the front windows.
  cube(rail, 118.302, 5.505, -28.07, 1.747, 0.091, 0.699);
  for (const u of [-1, 1]) for (const v of [-1, 1]) pole(wood, 118.302 + u * 0.686, 4.5, -28.07 + v * 0.221, 1, 0.058);
  for (let j = 0; j < 5; j++) cube(j % 3 ? paper : paperboard, 118.226 + j * 0.041, 5.569 + j * 0.048, -28.083, 0.591, 0.046, 0.412, 0.137 * j);
}

export function lianhua(...helpers: Parameters<typeof mall>) {
  const k = gardenKit(...helpers);
  envelope(k);
  timber(k);
  exhibits(k);
  k.pool(120, 0.032, -25.875, 9.2, 6.3, '#fba64a');
}
