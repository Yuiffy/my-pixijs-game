import * as T from "three";
import { filmSatchel } from "./filmSatchel";
import { paint, pi } from "./art";
import { dateProps, rendezvous, riverX } from "./datePlan";
import { Kit, ceramic, cloth, lamp, metal, palette as p, plaster, wood } from "./dateKit";
import { herbs, planter, posy, potted } from "./datePlants";

const cupRing = new T.TorusGeometry(0.5, 0.066, 6, 20);

export function coffee(k: Kit, x: number, y: number, z: number, heading: number, fancy = false) {
  const f = k.frame(x, z, heading);
  const bone = 0xf1e9d7;
  k.cyl(x, y + 0.009, z, 0.102, 0.014, bone, ceramic);
  k.cyl(x, y + 0.019, z, 0.096, 0.008, p.brass, metal);
  k.cyl(x, y + 0.025, z, 0.093, 0.011, bone, ceramic);
  k.pot(x, y + 0.066, z, 0.062, 0.091, bone);
  k.cyl(x, y + 0.113, z, 0.061, 0.006, 0xc59768, ceramic);
  k.cyl(x, y + 0.116, z, 0.055, 0.004, 0x794632, ceramic);
  const [a, b] = f.point(0.064, 0);
  k.shape(cupRing, a, y + 0.077, b, 0.052, 0.057, 0.066, bone, ceramic, k.rot(heading));
  for (const side of [-1, 1]) {
    const [u, v] = f.point(0.012 * side, 0);
    k.oval(u, y + 0.119, v, 0.027, 0.004, 0.051, 0xffe2b0, ceramic, heading + 0.47 * side);
  }
  if (fancy) {
    f.rod(-0.074, y + 0.042, -0.063, -0.102, y + 0.042, 0.065, 0.004, p.zinc);
    const [u, v] = f.point(-0.075, -0.063);
    k.oval(u, y + 0.042, v, 0.019, 0.008, 0.035, p.zinc, metal, heading);
    const [m, n] = f.point(0.162, 0.002);
    k.box(m, y + 0.018, n, 0.063, 0.024, 0.135, 0xeddabe, cloth, heading);
    k.box(m, y + 0.032, n, 0.016, 0.005, 0.125, 0xb25a4c, cloth, heading);
  }
}

function chair(k: Kit, x: number, z: number, angle: number, seal: boolean) {
  const f = k.frame(x, z, angle);
  const dark = seal ? p.rosewood : p.iron;
  const cushion = seal ? 0x863e36 : 0x3e6660;
  k.shadow(x, z, 1.15, 1.19, 0.88);
  for (const s of [-1, 1]) {
    f.rod(0.248 * s, 0.02, -0.247, 0.198 * s, 0.462, -0.184, 0.024, dark, wood);
    f.rod(0.246 * s, 0.02, 0.246, 0.198 * s, 0.462, 0.184, 0.024, dark, wood);
    f.rod(-0.186, 0.328, 0.16 * s, 0.186, 0.328, 0.16 * s, 0.014, p.brass);
    f.rod(0.201 * s, 0.423, -0.184, 0.248 * s, 0.879, -0.221, 0.022, dark, wood);
    f.rod(0.201 * s, 0.345, -0.19, 0.217 * s, 0.345, 0.186, 0.014, p.brass);
  }
  k.cyl(x, 0.448, z, 0.279, 0.062, cushion, cloth);
  k.cyl(x, 0.407, z, 0.282, 0.034, dark, wood);
  let prev = [0.25, -0.215];
  for (let j = 0; j <= 9; j++) {
    const angleOff = (j / 9) * pi;
    const u = 0.248 * Math.cos(angleOff);
    const v = -0.214 - 0.117 * Math.sin(angleOff);
    if (j) {
      f.rod(prev[0], 0.878, prev[1], u, 0.878, v, 0.026, dark, wood);
      f.rod(prev[0], 0.581, prev[1], u, 0.581, v, 0.014, p.brass);
    }
    if (j && j < 9) f.rod(u * 0.944, 0.557, v + 0.019, u, 0.875, v, 0.015, dark, wood);
    prev = [u, v];
  }
}

function tablePaper(k: Kit, x: number, z: number) {
  if (z < 49) {
    // He Qing is already holding her own phone. The folded receipt puts
    // the two-place order in the viewfinder, beside the empty saucer.
    const slip = paint(160, 274, (c, w, h) => {
      const paper = c.createLinearGradient(0, 0, 0, h);
      paper.addColorStop(0, "#c7b490");
      paper.addColorStop(0.49, "#fae7c3");
      paper.addColorStop(0.52, "#cec2a6");
      paper.addColorStop(0.58, "#f3e6ca");
      paper.addColorStop(1, "#e3d6b9");
      c.fillStyle = paper;
      c.fillRect(0, 0, w, h);
      c.textAlign = "center";
      c.fillStyle = "#4b463b";
      c.font = "bold 22px SimSun";
      c.fillText("未 晚 咖 啡", 80, 36);
      c.font = "bold 42px SimSun";
      c.fillText("两 位", 80, 91);
      c.fillRect(9, 106, 142, 2);
      c.font = "18px SimSun";
      c.fillText("露台 01 桌", 80, 130);
      c.fillText("热拿铁  × 2", 80, 174);
      for (const i of [-1, 1]) {
        c.fillStyle = "#94462e";
        c.beginPath();
        c.arc(80 + i * 25, 205, 15, 0, pi * 2);
        c.fill();
      }
      for (let i = 0; i < 32; i++) c.fillRect(16 + 4 * i, 235, i % 5 ? 1 : 3, 21);
    });
    k.box(x, 0.812, z, 0.231, 0.006, 0.131, p.linen, plaster, 0.13);
    const bill = k.board(x, 0.816, z, 0.132, 0.232, 0, slip);
    bill.rotation.set(-pi / 2, -pi / 2 + 0.13, 0, "YXZ");
    return;
  }
  k.box(x, 0.818, z, 0.175, 0.019, 0.089, 0x182025, metal, 0.13);
  const text = paint(184, 368, (c, w, h) => {
    c.fillStyle = "#deded9";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#262d2c";
    c.fillRect(0, 0, w, 54);
    c.fillStyle = "#ffffff";
    c.textAlign = "center";
    c.font = "bold 21px Microsoft YaHei";
    c.fillText("妈", 92, 38);
    c.fillStyle = "#faf9ed";
    c.fillRect(0, 318, w, 50);
    c.fillStyle = "#527a67";
    c.fillRect(12, 72, 28, 28);
    c.fillStyle = "#fffdf9";
    c.fillRect(46, 72, 98, 36);
    c.lineWidth = 3;
    c.strokeStyle = "#262d2c";
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.arc(59, 90, 3 + 5 * j, -0.65, 0.65);
      c.stroke();
    }
    c.fillStyle = "#323b3a";
    c.font = "bold 17px Georgia";
    c.fillText("4″", 118, 96);
    c.fillStyle = "#99d264";
    c.fillRect(44, 144, 126, 43);
    c.fillStyle = "#15311b";
    c.font = "bold 18px Microsoft YaHei";
    c.fillText("我到了。", 107, 173);
    c.fillStyle = "#8e9b94";
    c.fillRect(61, 357, 62, 4);
  });
  const screen = k.board(x, 0.8286, z, 0.08, 0.165, 0, text);
  screen.rotation.set(-pi * 0.5, 0.13, pi * 0.5, "YXZ");
}

function reserved(k: Kit, x: number, z: number) {
  const face = pi;
  const f = k.frame(x, z, face);
  f.box(0, 0.902, -0.28, 0.204, 0.204, 0.036, p.brass, metal);
  const tag = ["01　·　周先生", "←　未晚", "木棉　→"];
  const labels = tag.map((text, index) => {
    const name = z > 49 ? "两 位　｜　临 窗" : text;
    return k.sign(
      x,
      0.902,
      z + 0.254,
      0.192,
      0.158,
      face,
      name,
      z > 49 || index === 0 ? "预　留" : index === 1 ? "吧台 02" : "花墙 03",
      "#f0dec0",
      "#5d281a",
    );
  });
  k.actions.push((_t, _dt, round) => labels.forEach((sign, i) => {
      sign.visible = i === Math.min(round, 2);
    }),);
  tablePaper(k, x + 0.262, z - 0.217);
  const vase = x + (z > 49 ? -0.293 : 0.369);
  k.pot(vase, 0.87, z, 0.069, 0.153, 0x296463, ceramic);
  posy(k, vase, 0.939, z, 0.088, 0.177, 7, z > 49 ? p.ivory : 0xeb6048);
  k.cyl(x + 0.18, 0.815, z + 0.184, 0.126, 0.021, p.ivory, ceramic);
  k.cyl(x + 0.18, 0.834, z + 0.184, 0.089, 0.02, 0xdbad76, ceramic);
  for (let j = 0; j < 4; j++) {
    k.bud(
      x + 0.15 + 0.054 * (j % 2),
      0.859,
      z + 0.156 + 0.054 * Math.floor(j / 2),
      0.05,
      0.066,
      0.047,
      0xc43a34,
      ceramic,
    );
  }
  if (z > 49) {
    k.pipe(x, 3.817, z, x, 2.414, z, 0.012, p.brass);
    k.oval(x, 2.384, z, 0.56, 0.331, 0.56, p.brass, metal);
    k.cyl(x, 2.247, z, 0.211, 0.045, p.cream, lamp);
    k.glow(x, 2.205, z, p.lantern, 1.66, 1.28, 0.42);
  }
}

// The counter stool and the flower-wall seat always exist. On each
// return the little brass reservation stand moves to the occupied seat.
function sideSeats(k: Kit) {
  rendezvous.slice(1).forEach((place, index) => {
    const cafe = index === 0;
    const x = cafe ? riverX + 9.716 : riverX - 14.131;
    const z = cafe ? 20.762 : 25.141;
    const face = cafe ? 1.932 : 2.628;
    const y = cafe ? 0.945 : 0.742;
    chair(k, place.x, place.z, place.yaw, true);
    if (cafe) {
      coffee(k, x, y, 20.416, pi, true);
      filmSatchel(k);
      k.box(x - 0.014, y + 0.012, z + 0.211, 0.194, 0.026, 0.102, p.rosewood, wood, -0.247);
      k.box(x - 0.014, y + 0.028, z + 0.211, 0.176, 0.011, 0.087, p.linen, cloth, -0.247);
    } else {
      k.shadow(x, z, 1.128, 1.144, 0.86);
      k.cyl(x, 0.046, z, 0.201, 0.07, p.iron, metal);
      k.cyl(x, 0.396, z, 0.038, 0.68, p.brass, metal);
      k.cyl(x, 0.715, z, 0.294, 0.052, p.rosewood, wood);
      k.cyl(x, 0.72, z, 0.298, 0.016, p.brass, metal);
      k.pot(x - 0.161, 0.816, z + 0.077, 0.067, 0.156, 0x55676a, ceramic);
      posy(k, x - 0.161, 0.893, z + 0.077, 0.102, 0.183, 7, p.ivory);
      k.box(x + 0.038, y + 0.01, z + 0.118, 0.166, 0.02, 0.094, p.rosewood, wood, -0.343);
      k.box(x + 0.038, y + 0.023, z + 0.118, 0.154, 0.008, 0.081, p.cream, cloth, -0.343);
    }
    const f = k.frame(x, z, face);
    const [u, v] = f.point(0, cafe ? 0.064 : 0.136);
    k.cyl(u, y + 0.012, v, 0.081, 0.024, p.brass, metal);
    k.cyl(u, y + 0.097, v, 0.011, 0.187, p.brass, metal);
    k.box(u, y + 0.249, v, 0.284, 0.182, 0.028, p.brass, metal, face);
    const q = k.frame(u, v, face);
    const [a, b] = q.point(0, 0.017);
    const free = k.sign(
      a,
      y + 0.249,
      b,
      0.259,
      0.15,
      face,
      cafe ? "未晚咖啡" : "木棉花房",
      cafe ? "02" : "03",
      "#25403e",
      "#d1ba8f",
    );
    const taken = k.sign(
      a,
      y + 0.249,
      b,
      0.259,
      0.15,
      face,
      cafe ? "02 · 周先生" : "03 · 周先生",
      "预 留",
      "#f3d99f",
      "#702f20",
    );
    k.actions.push((_t, _dt, round, chase) => {
      taken.visible = round === index + 1 && !chase;
      free.visible = !taken.visible;
    });
    k.light(place.x, place.z, cafe ? 0xffc374 : 0xffa687, 2.684, 0.64);
  });
}

function table(k: Kit, x: number, z: number, pair: boolean) {
  const r = pair ? 0.558 : 0.571;
  k.shadow(x, z, 2.36, 2.44, 0.97);
  k.cyl(x, 0.043, z, 0.27, 0.076, p.iron, metal);
  k.cyl(x, 0.088, z, 0.217, 0.022, p.brass, metal);
  k.cyl(x, 0.421, z, 0.054, 0.669, p.charcoal, metal);
  k.cyl(x, 0.728, z, 0.264, 0.043, p.iron, metal);
  k.cyl(x, 0.771, z, r, 0.067, p.wood, wood);
  k.cyl(x, 0.764, z, r + 0.002, 0.015, p.brass, metal);
  const clothColor = pair ? 0xdab99e : 0x936345;
  k.box(x, 0.805, z, 0.356, 0.009, 1.061, clothColor, cloth);
  for (const side of [-1, 1]) {
    k.box(x + side * 0.152, 0.812, z, 0.011, 0.005, 1.051, p.ivory, cloth);
    const zz = z + side * (pair ? 0.9 : 0.875);
    chair(k, x, zz, side > 0 ? pi : 0, pair);
    coffee(k, x + (pair ? 0.028 : 0.122) * side, 0.813, z + side * 0.358, side > 0 ? pi : 0, pair);
    if (!pair) chair(k, x + 0.875 * side, z, side > 0 ? -pi / 2 : pi / 2, false);
  }
  if (pair) reserved(k, x, z);
  else {
    k.pot(x, 0.897, z, 0.109, 0.18, p.linen);
    herbs(k, x, 0.99, z, 0.23, 11);
  }
}

function bench(k: Kit, x: number, z: number, width: number, depth: number, angle: number) {
  const w = Math.max(width, depth);
  const d = Math.min(width, depth);
  const f = k.frame(x, z, angle);
  k.shadow(x, z, width * 1.55, depth * 1.55, 0.89);
  for (const side of [-1, 1]) {
    f.box((w * 0.5 - 0.246) * side, 0.236, 0, 0.124, 0.46, 0.599, p.iron, metal);
    f.box((w * 0.5 - 0.246) * side, 0.53, -0.318, 0.048, 0.92, 0.057, p.iron, metal, 0, -0.146);
    f.rod(
      (w * 0.5 - 0.182) * side,
      0.491,
      0.288,
      (w * 0.5 - 0.182) * side,
      0.72,
      0.219,
      0.024,
      p.brass,
    );
    f.rod(
      (w * 0.5 - 0.182) * side,
      0.72,
      0.219,
      (w * 0.5 - 0.182) * side,
      0.72,
      -0.313,
      0.024,
      p.brass,
    );
  }
  for (let i = 0; i < 8; i++) {
    f.box(0, 0.453, -0.331 + 0.095 * i, w, 0.073, 0.087, 0xb37c4b, wood);
    f.box(0, 0.528 + 0.058 * i, -0.335 - 0.008 * i, w, 0.05, 0.061, 0x915e3d, wood, 0, -0.14);
  }
  if (d > 1.42) {
    f.box(0, 0.33, -0.635, w, 0.629, 0.471, p.teal, plaster);
    for (let i = 0; i < 12; i++) {
      const [xx, zz] = f.point((i / 11 - 0.5) * (w - 0.26), -0.61);
      herbs(k, xx, 0.634, zz, 0.392, 13);
    }
  }
}
function sofa(k: Kit, x: number, z: number, d: number, angle: number) {
  const f = k.frame(x, z, angle);
  const leather = 0x744234;
  f.box(0, 0.224, 0, d, 0.348, 1.02, p.rosewood, wood);
  f.box(0, 0.681, -0.409, d, 0.911, 0.281, leather, cloth, 0, -0.091);
  for (const side of [-1, 1]) f.box((d * 0.5 - 0.08) * side, 0.521, 0.019, 0.176, 0.61, 1.12, leather, cloth);
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 1.037;
    f.box(u, 0.461, 0.103, 1.021, 0.148, 0.891, 0x9a5544, cloth);
    f.box(u, 0.811, -0.216, 1.015, 0.703, 0.217, 0x8c5241, cloth, 0, -0.119);
    f.rod(u - 0.46, 0.548, 0.5, u + 0.46, 0.548, 0.5, 0.009, p.brass);
    const [xx, zz] = f.point(u, -0.079);
    k.bud(xx, 0.866, zz, 0.046, 0.045, 0.046, p.brass, metal);
  }
  k.shadow(x, z, 2.52, 6.2, 0.88);
}

function touristPoster(k: Kit, x: number, z: number, angle: number) {
  const f = k.frame(x, z, angle);
  f.box(0, 0.039, 0, 2.27, 0.077, 0.422, p.iron, metal);
  for (const side of [-1, 1]) {
    f.box(side * 0.849, 0.744, 0, 0.069, 1.48, 0.111, p.brass, metal);
  }
  f.box(0, 1.28, 0, 1.967, 1.514, 0.15, p.charcoal, metal);
  const map = paint(740, 560, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w * 0.6, h);
    g.addColorStop(0, "#efc596");
    g.addColorStop(0.71, "#d67f6c");
    g.addColorStop(1, "#843f4a");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f9deb7";
    c.beginPath();
    c.arc(529, 299, 162, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#482a27";
    c.font = "bold 69px SimSun";
    c.fillText("双 人 套 餐", 37, 114);
    c.font = "bold 22px Microsoft YaHei";
    c.fillText("汀岸里 3F    /    周末限定", 42, 164);
    c.font = "bold 19px Microsoft YaHei";
    c.fillText("手冲咖啡 2 杯     ·     红莓挞 1 份", 42, 201);
    c.font = "bold 28px SimSun";
    c.fillText("第二杯半价", 341, 511);
    c.font = "bold 53px Georgia";
    c.fillText("¥ 66", 46, 329);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(506 + s * 71, 311 + s * 46);
      c.rotate(0.26 * s);
      c.fillStyle = "#efe8d4";
      c.beginPath();
      c.arc(0, 0, 82, 0, 2 * pi);
      c.fill();
      c.strokeStyle = "#8a573d";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 65, 0, 2 * pi);
      c.stroke();
      c.fillStyle = "#723d27";
      c.beginPath();
      c.arc(0, 0, 54, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#efdcba";
      c.beginPath();
      c.moveTo(0, 30);
      c.bezierCurveTo(-68, -22, -9, -39, 0, -17);
      c.bezierCurveTo(11, -39, 66, -21, 0, 30);
      c.fill();
      c.restore();
    }
    c.fillStyle = "#7a4435";
    for (let i = 0; i < 9200; i++) {
      c.globalAlpha = k.random() * 0.15;
      c.fillRect(k.random() * w, k.random() * h, 1.7, 1.7);
    }
  });
  for (const side of [-1, 1]) {
    const [xx, zz] = f.point(0, 0.084 * side);
    k.board(xx, 1.282, zz, 1.883, 1.448, angle + (side > 0 ? 0 : pi), map);
  }
  k.light(x, z + 1.05, p.lantern, 4.2, 0.48);
  k.shadow(x, z, 1.93, 4.31, 0.75);
}
export function tablesAndGarden(k: Kit) {
  sideSeats(k);
  for (const { type, x, z, w, d, yaw } of dateProps) {
    switch (type) {
      case "table":
      case "party":
        table(k, x, z, type === "table");
        break;
      case "bench":
        bench(k, x, z, w, d, yaw);
        break;
      case "sofa":
        sofa(k, x, z, d, yaw);
        break;
      case "poster":
        touristPoster(k, x, z, yaw);
        break;
      case "pot":
        potted(k, x, z);
        break;
      case "planter":
      case "tree":
        planter(k, x, z, w, d, type === "tree");
        break;
      default:
        break;
    }
  }
}
