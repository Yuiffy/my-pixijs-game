import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { flare, pool, sheet, type Palette } from "./pressureSetKit";
import { clip, labDoor, tray, type FilmLab } from "./filmLab";
import { walls } from "./filmWalls";
import { counterfoil } from "./dateTicketsPaper";
import { skylineTexture } from "./streamedPicture";

const zinc = 0xa9b3ab;
const iron = 0x304142;
const paper = 0xffe5ba;
const brass = 0xd6a25a;
const black = 0x191d20;
const tile = [0x879a93, 0x7c9991, 0x94a499, 0x658983];
const cap = [0x713021, 0x304247, 0x4e3931, 0xb48151];
const label = (title: string, sub: string, dark = false, w = 480) => paint(w, 218, c => {
  const ink = dark ? "#ffdea3" : "#35231d";
  c.fillStyle = dark ? "#662717" : "#f4e2bd";
  c.fillRect(0, 0, w, 218);
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.strokeRect(9, 9, w - 18, 200);
  c.textAlign = "center";
  c.fillStyle = ink;
  c.font = 'bold 82px SimSun, serif';
  c.fillText(title, w / 2, 102, w - 63);
  c.font = '500 39px "Microsoft YaHei"';
  c.fillText(sub, w / 2, 172, w - 46);
});

function tiles(k: Furnishing, oak: Furnishing) {
  k.cuboid(0, -0.091, 1.49, 7.6, 0.17, 5.77, 0x242e31);
  k.cuboid(0, 3.225, 1.49, 7.6, 0.18, 5.77, 0x806e5f);
  for (let i = -6; i <= 6; i++) {
    for (let j = 0; j < 10; j++) {
      const color = (i + j) % 2 ? 0x415252 : 0x555d56;
      k.cuboid(i * 0.59, -0.011, j * 0.59 - 1.083, 0.585, 0.022, 0.585, color);
    }
  }
  for (const s of [-1, 1]) {
    k.cuboid(s * 3.677, 1.55, 1.51, 0.147, 3.37, 5.8, 0x92856e);
    k.cuboid(s * 3.595, 0.62, 1.53, 0.06, 1.239, 5.78, 0x587977);
    k.cuboid(s * 3.538, 1.239, 1.53, 0.071, 0.052, 5.82, 0x293f3c);
    k.cuboid(0, 3.017, 1.54 + s * 1.928, 7.54, 0.29, 0.192, 0x524535);
    k.filament([[s * 2.92, 0.21, -1.16], [s * 2.92, 2.899, -1.16], [s * 2.918, 3.01, 3.98]], 0.028, zinc, 12);
  }
  // A gap in the wall behind the stairs keeps the corridor visible
  // through both the frosted glass and the opening door.
  k.cuboid(0, 1.54, -1.316, 7.51, 3.24, 0.133, 0x495752);
  k.cuboid(0.962, 1.554, 4.437, 5.43, 3.23, 0.141, 0xb2a587);
  k.cuboid(-3.35, 1.55, 4.431, 0.686, 3.23, 0.15, 0xa6947f);
  k.cuboid(labDoor.x, 2.769, 4.405, 1.36, 0.823, 0.174, 0x82725e);
  k.cuboid(0.083, 1.13, 4.335, 3.65, 2.26, 0.085, 0x213635);
  for (let i = -6; i <= 6; i++) {
    for (let j = 0; j < 7; j++) {
      k.cuboid(0.081 + i * 0.275, 0.83 + j * 0.22, 4.28, 0.269, 0.214, 0.036, tile[(Math.abs(i * i + j * 11 + i * j)) % 4]);
    }
  }
  k.cuboid(0.081, 2.238, 4.265, 3.587, 0.026, 0.104, zinc);
  // Storage shelves and contact sheets behind the photographer.
  for (let j = 0; j < 4; j++) {
    oak.cuboid(0, 0.51 + j * 0.513, -1.12, 4.37, 0.046, 0.282, 0x90603c);
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.319;
      const y = 0.532 + j * 0.513;
      const h = 0.18 + 0.061 * (Math.abs(11 * i + i * j - j) % 4);
      k.cuboid(x, y + h / 2, -1.138, 0.293, h, 0.287, cap[Math.abs(j * i + i + 3) % 4]);
      k.cuboid(x, y + h - 0.009, -1.13, 0.309, 0.031, 0.299, 0xbf8950);
      k.cuboid(x, y + h * 0.47, -0.991, 0.108, 0.05, 0.011, 0xd2bd8e);
      k.cuboid(x, y + h * 0.47, -0.984, 0.061, 0.014, 0.004, 0x503425);
    }
  }
  for (let i = -2; i <= 2; i++) oak.cuboid(i * 1.09, 1.16, -1.033, 0.044, 2.32, 0.135, 0x522918);
  for (let j = 0; j < 6; j++) {
    const x = -1.269 + j * 0.725;
    oak.cuboid(x, 0.463, 3.768, 0.718, 0.926, 1.071, 0x6e4631);
    oak.cuboid(x, 0.46, 3.223, 0.701, 0.83, 0.041, 0x94603f, 0.012);
    oak.cuboid(x, 0.476, 3.201, 0.576, 0.64, 0.013, 0x74442c);
    k.cuboid(x, 0.714, 3.168, 0.193, 0.026, 0.06, brass, 0.009);
  }
  // Sink extends only as far as the drying rack. Keep the stairs clear.
  oak.cuboid(0.564, 0.888, 3.769, 4.475, 0.086, 1.141, 0x51241f);
  k.cuboid(0.564, 0.943, 3.769, 4.53, 0.044, 1.175, 0xa2957f, 0.012);
  k.cuboid(0.507, 0.927, 3.184, 4.38, 0.052, 0.035, 0xc1a779);
  k.cuboid(0.29, 0.048, 3.132, 3.986, 0.094, 0.05, 0x212827);
}

function enlarger(k: Furnishing, p: Palette) {
  const x = -0.965;
  const z = 3.64;
  const y = 0.971;
  k.cuboid(x, y + 0.032, z, 0.721, 0.053, 0.649, 0x352d25, 0.014);
  for (const s of [-1, 1]) {
    k.cuboid(x, y + 0.077, z + s * 0.212, 0.633, 0.023, 0.061, black);
    k.cuboid(x + s * 0.291, y + 0.084, z, 0.046, 0.033, 0.46, black);
  }
  k.cuboid(x, y + 0.059, z, 0.548, 0.012, 0.39, 0xf5b56c);
  k.cuboid(x, 1.568, z + 0.268, 0.085, 1.111, 0.07, zinc);
  k.cuboid(x, 1.576, z + 0.227, 0.03, 1.065, 0.015, black);
  k.cuboid(x, 1.851, z + 0.15, 0.156, 0.161, 0.366, black, 0.025);
  k.disk(x, 1.829, z, 0.213, 0.365, 0x282225, 24);
  k.shape(x, 2.01, z, 0.425, 0.205, 0.424, black, 0, 0, 0, 18);
  k.disk(x, 2.114, z, 0.12, 0.03, 0x623627);
  k.disk(x, 2.161, z, 0.045, 0.082, black);
  for (let i = 0; i < 6; i++) k.disk(x, 1.877 + i * 0.021, z, 0.218, 0.006, i === 5 ? 0xbd5831 : 0x171413, 24);
  k.cuboid(x, 1.63, z, 0.54, 0.051, 0.427, iron, 0.014);
  for (let i = 0; i < 7; i++) k.cuboid(x, 1.609 - i * 0.021, z, 0.28 - 0.017 * i, 0.019, 0.28 - 0.018 * i, i % 2 ? 0x232423 : 0x403a32, 0.007);
  k.disk(x, 1.443, z, 0.087, 0.083, zinc);
  k.disk(x, 1.398, z, 0.079, 0.049, 0x211d1e);
  k.disk(x, 1.372, z, 0.07, 0.01, 0xffb15b);
  k.cuboid(x + 0.52, 1.23, z + 0.611, 0.103, 0.143, 0.057, 0x7e6a52, 0.007);
  k.disk(x + 0.52, 1.252, z + 0.584, 0.029, 0.041, black);
  k.filament([[x, 2.19, z], [x + 0.12, 2.36, z + 0.1], [x + 0.34, 1.31, z + 0.44], [x + 0.52, 1.23, z + 0.59]], 0.012, black, 20);
  sheet(p.root, label("珠 江", "放 大 机  －  3"), x, 1.765, z - 0.22, 0.171, 0.074);
  flare(p.root, x, 1.369, z, 0.309, 0.153, 0xff7d24, 0.88);
  const shaft = new T.Mesh(new T.CylinderGeometry(0.041, 0.281, 0.335, 18, 1, true), new T.MeshBasicMaterial({
    transparent: true, opacity: 0.107, color: 0xff8f32, depthWrite: false, blending: T.AdditiveBlending,
  }));
  p.root.add(shaft);
  shaft.position.set(x, 1.203, z);
  const book = paint(492, 329, c => {
    c.fillStyle = "#fac980";
    c.fillRect(0, 0, 492, 329);
    c.fillStyle = "#b1301e";
    c.textAlign = "center";
    c.font = "bold 102px KaiTi, SimSun";
    c.fillText("囍", 246, 120);
    c.font = "bold 40px SimSun";
    c.fillText("新郎　周宁", 246, 204);
    c.fillText("新娘　＿＿", 246, 268);
    c.lineWidth = 4;
    c.strokeStyle = "#a52c19";
    c.strokeRect(14, 14, 464, 301);
  });
  sheet(p.root, book, x, 1.038, z, 0.524, 0.34, pi, -half);
}

function bottles(k: Furnishing, p: Palette) {
  for (let i = 0; i < 5; i++) {
    const h = 0.181 + (i % 2) * 0.093;
    const x = 0.917 + (i % 3) * 0.192 - Math.floor(i / 3) * 0.118;
    const z = i < 3 ? 3.986 : 3.658;
    const base = 0.963;
    k.vessel(x, base, z, [[0, 0], [0.066, 0], [0.077, 0.017], [0.077, h], [0.063, h + 0.022], [0.034, h + 0.051], [0.033, h + 0.094]], cap[i % 4], 16);
    k.disk(x, base + h + 0.103, z, 0.041, 0.047, i % 2 ? 0x9f382c : black);
    k.disk(x, base + h * 0.56, z, 0.078, 0.094, 0xeed7b3);
    k.circlet(x, base + h * 0.56 + 0.035, z, 0.078, 0.004, 0x812511);
    k.circlet(x, base + h * 0.56 - 0.035, z, 0.078, 0.004, iron);
    k.cuboid(x + 0.036, base + h * 0.9, z - 0.068, 0.009, 0.053, 0.004, 0xd49d6d);
    pool(p.root, x, 0.967, z, 0.329, 0.25, 0.82);
    if (i > 2) sheet(p.root, label(i === 3 ? "显影" : "定影", i === 3 ? "D-76" : "F-5", false, 272), x, base + h * 0.56, z - 0.081, 0.088, 0.063);
  }
  for (let s = 0; s < 2; s++) {
    k.cuboid(2.265 + s * 0.027, 1.008 + s * 0.076, 3.692, 0.61, 0.078, 0.455, s ? 0xba7833 : 0x453321, 0.009, s * 0.11);
    k.cuboid(2.265 + s * 0.027, 1.035 + s * 0.076, 3.692, 0.617, 0.021, 0.461, s ? 0xe4b04f : 0xb8643c, 0.008, s * 0.11);
  }
  sheet(p.root, label("西堤街坊放映组", "《过江》  底片　/　周 六", true, 780), 2.293, 1.131, 3.695, 0.475, 0.16, pi + 0.11, -half);
  for (let i = 0; i < 3; i++) {
    const x = 1.523 + i * 0.109;
    k.disk(x, 1.046, 3.389, 0.054, 0.166, black);
    k.disk(x, 1.042, 3.389, 0.055, 0.105, i ? brass : 0xe1983f);
    k.disk(x, 1.129, 3.389, 0.022, 0.03, 0x313638);
    k.circlet(x, 1.129, 3.389, 0.047, 0.004, zinc);
  }
  k.filament([[0.502, 0.97, 4.081], [0.502, 1.277, 4.073], [0.519, 1.436, 4.057], [0.416, 1.507, 3.881], [0.286, 1.477, 3.774], [0.284, 1.392, 3.755]], 0.024, zinc, 23);
  k.disk(0.284, 1.407, 3.755, 0.032, 0.065, zinc);
  k.disk(0.502, 0.996, 4.081, 0.064, 0.057, iron);
  k.disk(0.502, 1.161, 4.081, 0.048, 0.087, brass);
  k.cuboid(0.548, 1.156, 4.081, 0.18, 0.027, 0.036, zinc, 0.009);
  pool(p.root, tray.x, 0.967, tray.z, 1.13, 0.738, 0.88);
  sheet(p.root, label("显　影", "01", true), tray.x, 0.876, 3.151, 0.299, 0.122);
}

function staircase(p: Palette, k: Furnishing) {
  const { x, z } = labDoor;
  const wood = furnishing(1.9);
  const slab = new T.Group();
  const w = 1.228;
  slab.position.set(x + w / 2, 0, z);
  p.root.add(slab);
  for (const s of [-1, 1]) k.cuboid(x + s * 0.647, 1.215, z, 0.098, 2.43, 0.206, 0x663828, 0.014);
  k.cuboid(x, 2.383, z, 1.39, 0.127, 0.218, 0x6a3623);
  // Backlit wired glass, below it a well-used push plate.
  const core = x - slab.position.x;
  wood.cuboid(core, 0.536, 0, w, 1.072, 0.079, 0x50392a);
  wood.cuboid(core, 2.106, 0, w, 0.394, 0.079, 0x62351e);
  for (const s of [-1, 1]) {
    wood.cuboid(core + s * 0.53, 1.492, 0, 0.168, 0.848, 0.077, 0x664631);
    wood.cuboid(core, 1.495 + s * 0.428, -0.047, 0.946, 0.052, 0.048, brass);
    wood.cuboid(core + 0.451 * s, 1.495, -0.049, 0.056, 0.87, 0.042, 0xb99662);
    wood.cuboid(core, 0.548 + s * 0.389, -0.045, 0.961, 0.057, 0.041, 0x91603a);
    wood.cuboid(core + 0.457 * s, 0.546, -0.051, 0.052, 0.779, 0.037, 0x91603a);
  }
  wood.cuboid(core - 0.488, 0.914, -0.056, 0.121, 0.328, 0.024, brass, 0.009);
  wood.shape(core - 0.488, 0.959, -0.129, 0.098, 0.102, 0.121, 0xe7cd7e);
  wood.cuboid(core - 0.409, 0.957, -0.179, 0.241, 0.041, 0.037, brass, 0.012);
  p.mount(wood, true, slab);
  const glass = paint(385, 354, (c, width, height) => {
    const shade = c.createRadialGradient(204, 86, 4, 199, 167, 240);
    shade.addColorStop(0, "#fffbd7");
    shade.addColorStop(0.56, "#efae62");
    shade.addColorStop(1, "#a95025");
    c.fillStyle = shade;
    c.fillRect(0, 0, width, height);
    c.fillStyle = "#250f083d";
    for (let j = 0; j < 90; j++) {
      c.fillRect(j * 5, 0, 1.2, height);
      c.fillRect(0, j * 11, width, 1);
    }
    c.fillStyle = "#552b1e";
    c.textAlign = "center";
    c.font = "bold 79px SimSun";
    c.fillText("下 楼", 191, 191);
    c.font = "bold 25px SimSun";
    c.fillText("西 堤 二 马 路", 193, 257);
  });
  sheet(slab, glass, core, 1.49, 0, 0.896, 0.845);
  sheet(slab, label("请 随 手 关 门", "冲 洗 中", true), core, 2.118, -0.048, 0.414, 0.177);
  const sun = flare(p.root, x, 1.528, z - 0.19, 2.13, 1.88, 0xff9936, 0.32);
  const walk = new T.MeshBasicMaterial({ color: 0xffdda1 });
  plane(walk, x, 1.28, 4.97, 2.81, 2.8, pi, 0, 0, p.root);
  plane(walk, x, 0.014, z - 0.02, 1.21, 0.058, pi, 0, 0, p.root);
  const reflection = pool(p.root, x, 0.008, 3.29, 1.562, 3.77, 0.47);
  reflection.color.setHex(0xff803a);
  reflection.blending = T.AdditiveBlending;
  return (a: FilmLab) => {
    const knock = Math.sin(a.age * 59) * Math.min(1, Math.max(0, (a.alarm - 2.5) * 1.4));
    slab.rotation.y = a.door * 1.47 + 0.005 * knock;
    sun.material.opacity = 0.21 + 0.065 * knock + 0.61 * a.door;
  };
}

function dryingWindow(p: Palette, k: Furnishing) {
  const x = 2.458;
  const y = 1.861;
  const z = 4.173;
  const glass = new T.MeshBasicMaterial({ map: skylineTexture("rain-glass.webp"), color: 0x608d9f });
  plane(glass, x, y, z, 2.084, 1.907, pi, 0, 0, p.root);
  for (const s of [-1, 1]) {
    k.cuboid(x + 1.041 * s, y, z - 0.027, 0.101, 2.075, 0.163, iron);
    k.cuboid(x, y + s * 0.984, z - 0.028, 2.177, 0.121, 0.176, 0x65533b);
    k.cuboid(x + s * 0.852, 1.912, z - 0.141, 0.012, 1.848, 0.012, 0x9d876b);
  }
  k.cuboid(x + 0.14, y, z - 0.031, 0.074, 1.953, 0.091, iron);
  k.cuboid(x, y + 0.475, z - 0.036, 2.006, 0.05, 0.11, iron);
  const blinds = new T.Group();
  p.root.add(blinds);
  blinds.position.set(x, 2.821, z - 0.088);
  const blade = furnishing(1.5);
  for (let j = 0; j < 21; j++) blade.cuboid(0, -0.04 - 0.087 * j, 0, 2.032, 0.021, 0.111, 0x6b887d, 0, 0, 0.532);
  p.mount(blade, false, blinds);
  const dusk = new T.Color(0x9bd7fa);
  const blue = new T.Color(0x5abed6);
  const warm = new T.Color(0xffefa2);
  const soft = flare(p.root, x, y, z - 0.3, 2.06, 2.26, 0x47a9ca, 0.23);
  const glow = pool(p.root, 2.51, 0.011, 2.15, 1.79, 3.924, 0.38);
  glow.blending = T.AdditiveBlending;
  k.filament([[1.313, 1.753, 3.69], [clip.x, 1.692, clip.z], [3.525, 1.768, 3.677]], 0.007, paper);
  for (const s of [-1, 1]) clampPeg(k, clip.x + s * 0.156, 1.694, clip.z);
  clampPeg(k, clip.x + 0.411, 1.716, clip.z);
  const stub = new T.MeshBasicMaterial({ map: paint(300, 130, counterfoil), alphaTest: 0.46, color: 0xd69971 });
  plane(stub, clip.x + 0.416, 1.641, clip.z, 0.228, 0.099, pi, -0.097, 0, p.root);
  return (a: FilmLab) => {
    const f = a.light;
    blinds.scale.y = 1 - f * 0.897;
    stub.color.setRGB(0.66 + 0.34 * f, 0.32 + 0.62 * f, 0.22 + 0.54 * f);
    glass.color.copy(dusk).multiplyScalar(0.793 + f * 0.839);
    soft.material.color.copy(blue).lerp(warm, f);
    soft.material.opacity = 0.137 + f * 0.283;
    glow.color.copy(blue).multiplyScalar(0.12 + f * 0.65);
  };
}
function clampPeg(k: Furnishing, x: number, y: number, z: number) {
  k.cuboid(x, y + 0.016, z - 0.008, 0.025, 0.127, 0.022, 0xc99152, 0.003, 0, 0.075);
  k.cuboid(x, y + 0.021, z + 0.014, 0.026, 0.128, 0.022, 0xe7b771, 0.003, 0, -0.072);
  k.cuboid(x, y + 0.017, z - 0.024, 0.027, 0.009, 0.006, iron);
}

function proofs(p: Palette, k: Furnishing, family: T.Texture) {
  const faces: T.Mesh[] = [];
  const portrait = new T.MeshBasicMaterial({ map: family, color: 0xff967e, side: T.DoubleSide });
  const stock = new T.MeshBasicMaterial({ color: 0xdba995, side: T.DoubleSide });
  const width = 0.431;
  const card = new T.PlaneGeometry(width, 0.302).translate(0, -0.15, 0);
  const ink = new T.PlaneGeometry(0.404, 0.27).translate(0, -0.141, 0.002);
  const run = (count: number, left: number, y: number, z: number, span: number) => {
    const sag = (v: number) => y - 0.086 * (1 - v * v);
    k.filament([[-span + left, sag(-1), z], [left, sag(0), z], [left + span, sag(1), z]], 0.006, 0xe4b477);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * 2) / count - 1;
      const x = span * u + left;
      const h = sag(u);
      clampPeg(k, x, h, z);
      const face = new T.Mesh(card, stock);
      face.add(new T.Mesh(ink, portrait));
      face.position.set(x, h - 0.011, z);
      face.rotation.set(0, pi, 0.081 * Math.sin(i * 4.72), "YXZ");
      faces.push(face);
      p.root.add(face);
    }
  };
  run(6, -0.047, 2.731, 3.863, 1.59);
  run(3, 0.576, 1.998, 4.034, 0.767);
  run(8, -0.149, 2.813, 1.648, 3.62);
  k.filament([[-1.639, 3.15, 3.863], [-1.639, 2.731, 3.863], [-1.634, 2.676, 4.342]], 0.007, brass);
  k.filament([[1.544, 3.15, 3.863], [1.544, 2.731, 3.863], [1.537, 2.676, 4.342]], 0.007, brass);
  return (a: FilmLab) => {
    const t = a.age;
    const wave = a.alarm * 0.121;
    const lit = a.light;
    for (let i = 0; i < faces.length; i++) {
      const face = faces[i];
      const tilt = (0.048 + wave) * Math.sin(3.32 * t + i * 1.53);
      face.rotation.x = -0.141 + tilt - lit * (0.19 + 0.044 * (i % 3));
    }
    portrait.color.setRGB(1.161 - 0.719 * lit, 0.439, 0.351 + 0.237 * lit);
    stock.color.setRGB(0.924 - 0.662 * lit, 0.383 - 0.114 * lit, 0.216 + 0.075 * lit);
  };
}
export function interior(p: Palette, family: T.Texture) {
  const k = furnishing(1.89);
  const oak = furnishing(1.56);
  tiles(k, oak);
  const wall = walls(p, k, oak);
  p.mount(oak, true);
  const door = staircase(p, k);
  const blinds = dryingWindow(p, k);
  const move = proofs(p, k, family);
  enlarger(k, p);
  bottles(k, p);
  // Suspended red safelight. Its intensity recedes when the print is fixed.
  const x = 0.338;
  k.disk(x, 2.884, 2.918, 0.008, 0.58, black);
  k.disk(x, 2.555, 2.918, 0.082, 0.133, iron);
  k.vessel(x, 2.347, 2.918, [[0.261, 0], [0.274, 0.02], [0.133, 0.087], [0.104, 0.128], [0.085, 0.156], [0, 0.159]], 0x782323, 24);
  k.circlet(x, 2.361, 2.918, 0.275, 0.009, brass);
  const globe = new T.Mesh(new T.SphereGeometry(0.093, 16, 12), new T.MeshBasicMaterial({ color: 0xff702d }));
  globe.position.set(x, 2.338, 2.918);
  p.root.add(globe);
  const red = flare(p.root, x, 2.269, 2.902, 1.617, 1.429, 0xff3210, 0.71);
  const shine = pool(p.root, 0.068, 0.012, 2.568, 2.124, 2.3, 0.162);
  shine.color.setHex(0xff592d);
  shine.blending = T.AdditiveBlending;
  for (let i = 0; i < 5; i++) {
    const u = -1.384 + i * 0.616;
    pool(p.root, u, 0.013, 3.057, 1.178, 0.448, 0.728);
  }
  sheet(p.root, label("光记冲印", "西　堤　分　室", true), -0.063, 2.867, -1.199, 0.876, 0.409, 0);
  p.mount(k);
  p.key.set(x, 2.246, 2.983);
  return (a: FilmLab) => {
    const open = a.light;
    const hum = 0.018 * Math.sin(a.age * 24) + Math.sin(a.age * 2.61) * 0.028;
    p.fill.setRGB(0.169 + open * 0.316, 0.146 + open * 0.263, 0.204 + open * 0.243);
    p.tint.setRGB(4.24 - open * 1.64 + hum, 0.556 + open * 1.32, 0.318 + open * 0.928);
    p.key.x = x + open * 1.246;
    red.material.opacity = 0.52 + hum - 0.376 * open;
    shine.opacity = 0.224 - 0.146 * open;
    wall(a);
    move(a);
    blinds(a);
    door(a);
  };
}
