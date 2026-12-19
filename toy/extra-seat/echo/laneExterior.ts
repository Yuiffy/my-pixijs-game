import * as T from "three";
import { fuseCards } from "./laneCards";
import { box, half, label, paint, pi, plane, pool } from "./art";
import { displayWindows } from "./laneCounters";
import { LaneBatch } from "./laneBatch";
import { windowBank, type WindowBank } from "./laneWindows";
import { washingLines } from "./laneClothes";
import { curb } from "./lanePlan";
import type { Play } from "./play";

const steel = 0x607378;
const black = 0x1a2526;
const cream = 0xd5be92;
const zinc = 0x9da79e;
const red = 0xab3f29;
const jade = 0x255055;
const names = [
  ["老 陈 肠 粉", "蒸饭  ·  艇仔粥", "#912d22", "#ffdfad", 12],
  ["修 鞋 配 匙", "换锁  ·  开锁", "#c09745", "#341d19", -1],
  ["文 印 快 照", "证件照立等可取", "#206274", "#e6fff7", 14],
  ["阿 婆 糖 水", "夜宵档移至洗衣店后巷", "#682335", "#ffcfbd", -1],
  ["吉 屋 出 租", "房东直租  ·  押二付一", "#145357", "#9bffdb", 13],
  ["手 工 拉 面", "牛肉面  ¥15", "#274234", "#f3ecc4", 12],
  ["福 满 士 多", "冻饮  ·  粮油  ·  日杂", "#1e5544", "#f4e59d", 15],
  ["榕 记 粥 铺", "猪杂粥  ·  及第粥", "#75231e", "#ffedc8", 12],
  ["正 装 洗 护", "西服  ·  礼服  ·  婚纱", "#1e515f", "#bce9e5", -1],
  ["平 价 盒 饭", "两荤一素  ¥12", "#893628", "#fff8cc", 12],
  ["云 吞 面", "净云吞  ·  牛腩面", "#8d281d", "#f1d3a6", -1],
  ["单 车 维 修", "充电  ·  补胎", "#ad7232", "#fff5b4", 15],
] as const;
const color = [
  red,
  jade,
  0x285469,
  0x722b34,
  jade,
  0x344838,
  0x2a6a59,
  red,
  0x2c6071,
  0x934027,
  0x981f21,
  0x906038,
];

const sprig = new T.IcosahedronGeometry(0.51, 0);
const clay = new T.CylinderGeometry(0.5, 0.38, 1, 7);
function upstairs(batch: LaneBatch, bank: WindowBank) {
  let seed = 939;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return (x: number, z: number, angle: number, wide: boolean, rows = 4) => {
    const f = batch.frame(x, z, angle);
    const w = wide ? 2.29 : 1.8;
    const post = wide ? 2.162 : 1.447;
    f.box(post, 8.246, 0.188, 0.085, 10.803, 0.081, steel, 1);
    for (let i = 0; i < rows; i++) {
      const y = 4.734 + i * 2.813;
      const width = w * (random() > 0.37 ? 1 : 0.87);
      const h = 1.432 + random() * 0.318;
      const dim = random() < 0.52;
      const room = Math.floor(random() * 12);
      f.box(0, y, 0.101, width + 0.173, h + 0.166, 0.171, black, 1);
      const [cx, cz] = f.point(0, 0.191);
      bank.pane(cx, y, cz, width, h, angle, room, (dim ? 0.066 : 0.74) + random() * 0.19);
      f.box(0, y, 0.229, 0.055, h, 0.053, zinc, 1);
      f.box(0, y + 0.347, 0.229, width, 0.055, 0.053, zinc, 1);
      f.box(0, y - h * 0.5 - 0.083, 0.247, width + 0.359, 0.117, 0.523, 0x676f69);
      f.box(post, y, 0.188, 0.124, 0.117, 0.132, zinc, 1);
      if (random() > 0.26) {
        const count = i < 2 ? 9 : 7;
        for (let j = 0; j <= count; j++) {
          const u = width * (j / count - 0.5);
          f.box(u, y, 0.353, 0.024, h + 0.087, 0.036, steel, 1);
        }
        for (const a of [-1, 1]) f.box(0, y + a * 0.539, 0.356, width + 0.199, 0.036, 0.044, black, 1);
      }
      if (wide && random() > 0.24) {
        // Condenser, grille and refrigerant loop outside the living room.
        const u = 1.504;
        f.box(u, y - 0.529, 0.434, 0.876, 0.583, 0.513, 0xabad9e);
        f.box(u, y - 0.503, 0.693, 0.802, 0.51, 0.024, steel, 1);
        for (let j = 0; j < 7; j++) f.box(u, y - 0.742 + j * 0.074, 0.723, 0.737, 0.028, 0.036, zinc, 1);
        for (const side of [-1, 1]) f.box(u + side * 0.317, y - 0.869, 0.413, 0.048, 0.036, 0.663, 0x303f3e);
        f.rod(u + 0.437, y - 0.32, 0.267, u + 0.571, y - 0.651, 0.268, 0.023, black);
      }
      if (random() < 0.39 && i < 2) {
        for (let j = 0; j < 3; j++) {
          const [u, v] = f.point(-0.684 + 0.44 * j, 0.497);
          batch.shape(clay, u, y - 0.733, v, 0.238, 0.196, 0.238, red);
          for (let n = 0; n < 3; n++) {
            batch.shape(
              sprig,
              u + Math.sin(n) * 0.043,
              y - 0.561,
              v + 0.056 * Math.cos(n),
              0.11,
              0.258,
              0.137,
              0x42704c,
              0,
              batch.turn(n * 1.143, 0.539),
            );
          }
        }
      }
    }
  };
}

function noticeMap() {
  return new T.MeshBasicMaterial({
    map: paint(260, 368, (c, w, h) => {
      c.fillStyle = "#d8d4b9";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#96352b";
      c.lineWidth = 3;
      c.strokeRect(9, 9, w - 18, h - 18);
      c.fillStyle = "#952f27";
      c.font = "bold 51px SimSun";
      c.textAlign = "center";
      c.fillText("休 市", 130, 87);
      c.fillStyle = "#423931";
      c.font = "bold 29px KaiTi";
      for (const [i, text] of Array.from(["除夕回乡", "初五开市", "祝街坊们", "新春顺意"].entries())) {
        c.fillText(text, 130, 155 + i * 39);
      }
      c.fillStyle = "#943830";
      c.fillRect(44, 311, 173, 2);
    }),
  });
}

function storefronts(batch: LaneBatch, bank: WindowBank) {
  const notice = noticeMap();
  const merch = displayWindows(batch);
  const titleCard = (...args: Parameters<typeof label>) => {
    const mesh = label(...args);
    mesh.position.y -= curb;
    batch.root.add(mesh);
  };
  return (x: number, z: number, side: number, id: number) => {
    const angle = side === 1 ? 0 : pi;
    const f = batch.frame(x, z, angle);
    const [title, sub, bg, ink, room] = names[id];
    const warm = id % 3 === 0 || room === 12;
    const colorKey = warm ? 0xff9958 : 0x76e3ff;
    const tint = color[id];
    const folded = id === 10;
    const y = folded ? 2.983 : 2.819;
    f.box(0, y, 0.163, 4.546, 0.818, 0.304, black);
    f.box(0, y - 0.447, 0.231, 4.366, 0.084, 0.271, tint, 1);
    f.box(0, y + 0.44, 0.241, 4.489, 0.047, 0.417, tint, 1);
    f.box(0, y - 0.422, 0.391, 4.343, 0.041, 0.063, colorKey, 2);
    titleCard(x, curb + y - 0.002, z + side * 0.326, 4.347, 0.755, angle, title, sub, bg, ink);
    pool(x, curb + 2.233, z + side * 0.713, colorKey, 3.971, 5.046);
    if (folded) {
      // The illuminated top of relay three must stay legible from the
      // opposite corner. Its shop has rolled its awning up for New Year.
      f.rod(-2.131, 3.483, 0.461, 2.131, 3.483, 0.461, 0.128, tint, 0);
      for (let j = 0; j < 8; j++) {
        const u = -1.964 + j * 0.56;
        f.rod(u - 0.043, 3.483, 0.461, u + 0.043, 3.483, 0.461, 0.131, cream);
      }
    } else {
      const slope = 0.209;
      f.box(0, 2.334, 0.606, 4.453, 0.069, 1.202, tint, 0, slope);
      for (let j = 0; j < 8; j++) f.box(-1.961 + j * 0.563, 2.361, 0.61, 0.138, 0.072, 1.205, cream, 0, slope);
      f.box(0, 2.122, 1.183, 4.451, 0.184, 0.064, tint);
      f.box(0, 2.028, 1.188, 4.449, 0.022, 0.075, cream);
    }
    for (const edge of [-1, 1]) {
      const u = edge * 2.152;
      f.box(u, 1.194, 0.087, 0.11, 2.396, 0.15, steel, 1);
      f.box(u, 1.452, 0.154, 0.062, 1.674, 0.056, black);
      if (!folded) f.rod(u, 1.926, 0.116, u, 2.19, 1.163, 0.021, steel);
      else f.rod(u, 3.289, 0.164, u, 3.482, 0.463, 0.026, steel);
      f.box(u, 1.99, 0.12, 0.136, 0.247, 0.067, zinc, 1);
    }
    if (room < 0) {
      if (folded) f.box(0, 2.428, 0.093, 4.363, 0.154, 0.117, steel, 1);
      box(x, curb + 1.176, z + side * 0.049, 4.196, 2.352, 0.082, 0x707571, 4);
      f.box(0, 0.092, 0.11, 4.198, 0.109, 0.078, steel, 1);
      f.box(-1.381, 1.259, 0.112, 0.472, 0.631, 0.024, 0x603829);
      const [a, b] = f.point(-1.381, 0.132);
      plane(notice, a, 1.258, b, 0.44, 0.603, angle, -0.037, 0, batch.root);
      for (let i = 0; i < 2; i++) f.box(1.311 + i * 0.152, 0.333, 0.133, 0.114, 0.04, 0.046, zinc, 1);
      // The third sound relay hangs here, so leave the centre clear.
      if (id !== 10) {
        f.box(0, 1.633, 0.105, 0.671, 0.412, 0.022, tint, 1);
        const [xx, zz] = f.point(0, 0.131);
        titleCard(
          xx,
          curb + 1.644,
          zz,
          0.623,
          0.341,
          angle,
          id === 3 ? "后巷营业" : "初五开门",
          "",
          bg,
          ink,
        );
      }
    } else {
      f.box(0, 0.319, 0.104, 4.231, 0.618, 0.184, tint);
      for (const bar of [0.201, 0.652, 1.946, 2.183]) f.box(0, bar, 0.162, 4.181, 0.073, 0.094, metalTrim, 1);
      bank.pane(x, 1.423, z + side * 0.096, 4.163, 1.777, angle, room, 0.67);
      merch(x, z, angle, id, room);
      for (const u of [-1.991, -0.97, 0.959, 1.991]) {
        f.box(u, 1.422, 0.124, 0.061, 1.84, 0.068, black, 1);
        f.box(u, 1.463, 0.173, 0.026, 1.817, 0.031, metalTrim, 1);
      }
      if (room === 12) {
        f.box(0, 1.039, 0.125, 4.054, 0.062, 0.195, 0xd8b58f);
        f.box(0, 0.842, 0.158, 3.975, 0.344, 0.061, 0x563526, 1);
        const [u, v] = f.point(0.058, 0.207);
        titleCard(
          u,
          curb + 0.841,
          v,
          2.808,
          0.232,
          angle,
          "堂 食     ｜     外 卖",
          "",
          "#77251e",
          "#ffda9f",
        );
      }
      for (const j of [-1, 1]) {
        const [u, v] = f.point(j * 1.526, 0.171);
        f.box(j * 1.526, 1.697, 0.177, 0.601, 0.231, 0.032, black);
        titleCard(
          u,
          curb + 1.69,
          v + 0.037 * side,
          0.584,
          0.201,
          angle,
          j === -1 ? "营 业 中" : "欢迎光临",
          "",
          bg,
          ink,
        );
      }
    }
    if (id === 0 || id === 5 || id === 6 || id === 9) {
      const [sx, sz] = f.point(-1.899, 0.92);
      f.box(-1.899, 3.676, 0.922, 0.263, 1.691, 0.981, tint, 1);
      f.rod(-1.899, 4.478, 0.013, -1.899, 4.478, 1.137, 0.039, black);
      f.box(-1.899, 2.843, 0.922, 0.213, 0.036, 0.907, colorKey, 2);
      for (const s of [-1, 1]) {
        titleCard(
          sx + s * 0.142,
          curb + 3.689,
          sz,
          0.873,
          1.543,
          s * half,
          ["肠|粉", "面|馆", "士|多", "盒|饭"][[0, 5, 6, 9].indexOf(id)],
          "",
          bg,
          ink,
        );
      }
    }
  };
}
const metalTrim = 0xa99074;

function lanterns(batch: LaneBatch) {
  const frames: T.Matrix4[] = [];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const z = 30.214 + j * 1.929;
      const x = side * 15.311;
      const y = 3.097 + 0.146 * Math.cos(j * 0.816);
      if (side === 1 && Math.abs(z - 34.1) < 0.364) continue;
      batch.rod(x, y + 0.164, z, x, 4.12, z, 0.015, steel);
      batch.rod(x, 4.071, z, side * 15.961, 4.071, z, 0.022, black);
      for (const s of [-1, 1]) batch.cyl(x, y + 0.307 * s, z, 0.094, 0.074, 0x9e6e3e, 1);
      batch.rod(x, y - 0.353, z, x, y - 0.417, z, 0.016, 0xac3525);
      batch.cyl(x, y - 0.468, z, 0.033, 0.122, red);
      for (const offset of [-0.036, 0.036]) batch.rod(x, y - 0.421, z + offset * 0.2, x, y - 0.567, z + offset, 0.009, 0xda5932);
      frames.push(new T.Matrix4().makeScale(0.459, 0.664, 0.459).setPosition(x, y, z));
    }
    pool(side * 15.11, curb + 2.446, 35, 0xfe6635, 3.81, 4.402);
    pool(side * 15.11, curb + 2.446, 40, 0xfe5835, 3.69, 4.313);
  }
  const mat = new T.ShaderMaterial({
    vertexShader: `
      varying vec2 st;
      varying vec3 wp;
      void main(){
        st=uv;
        wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `
      varying vec2 st;
      varying vec3 wp;
      void main(){
        float paper=pow(max(0.,sin(st.y*3.14159)),1.87);
        float wire=smoothstep(.69,.99,sin(st.y*71.21));
        float rib=pow(abs(sin(st.x*28.28)),18.);
        vec3 c=mix(vec3(.211,.018,.007),vec3(1.27,.18,.034),paper);
        c*=1.-.33*wire-.19*rib;
        float d=distance(cameraPosition,wp);
        gl_FragColor=vec4(mix(c,vec3(.015,.028,.036),1.-exp(-.0018*d*d)),1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.InstancedMesh(new T.SphereGeometry(0.5, 18, 14), mat, frames.length);
  frames.forEach((m, i) => mesh.setMatrixAt(i, m));
  batch.root.add(mesh);
}

export function exterior() {
  const batch = new LaneBatch(curb, "棠下 · 楼上人家");
  const windows = windowBank(batch);
  const row = upstairs(batch, windows);
  const shop = storefronts(batch, windows);
  const clothes = washingLines(batch);
  for (const side of [-1, 1]) {
    const z = 37 - 8 * side;
    const yaw = side === 1 ? 0 : pi;
    const face = side === 1 ? -half : half;
    for (let i = 0; i < 6; i++) {
      const x = (i < 3 ? -1 : 1) * (4.26 + Math.abs(i - (i < 3 ? 2 : 3)) * 4.63);
      shop(x, z, side, i + (side > 0 ? 0 : 6));
      row(x, z, yaw, true);
    }
    for (let i = 0; i < 5; i++) row(16 * side, 30.68 + i * 3.151, face, false);
    for (const u of [5.989, 10.019]) {
      row(side * u, 33.143, pi, true);
      row(side * u, 40.86, 0, true);
    }
    for (const u of [4, 12]) {
      for (const v of [35.06, 38.97]) row(side * u, v, u === 4 ? face : -face, false);
    }
    for (const u of [6.38, 9.72, 12.97]) {
      clothes.hang(side * u, 29.31, side * (u + 0.429), 33.099, 5.94, 4);
      clothes.hang(side * (u + 0.393), 40.871, side * (u - 0.15), 44.74, 7.81, 5);
    }
    for (const x of [side * 3.91, side * 12.096]) {
      batch.rod(x, 0.027, 33.134, x, 13.69, 33.134, 0.053, steel);
      batch.rod(x, 0.027, 40.897, x, 13.69, 40.897, 0.05, zinc);
      for (const z0 of [33.134, 40.897]) {
        batch.cyl(x, 0.192, z0, 0.063, 0.277, black, 1);
        batch.cyl(x, 2.897, z0, 0.071, 0.117, 0x886a55, 1);
      }
    }
  }
  for (const z of [31.017, 34.348, 37.593, 40.817, 43.779]) row(25.989, z, -half, false, 3);
  for (const x of [18.418, 21.647, 24.708]) {
    row(x, 44.983, pi, false);
    row(x, 37.563, 0, false, 3);
  }
  box(21.076, curb + 7.981, 37.438, 9.94, 9.17, 0.196, 0x8b8c76, 3);
  for (const x of [18.293, 22.616]) {
    batch.rod(x, 2.938, 37.561, x, 12.13, 37.561, 0.049, steel);
    batch.box(x, 3.21, 37.639, 0.224, 0.064, 0.317, cream, 2);
  }
  lanterns(batch);
  const wind = clothes.finish();
  fuseCards(batch.root);
  const occupied = windows.bake();
  batch.bake();
  return (clock: number, p?: Play) => {
    batch.root.visible = !p || (p.z > 5 && p.z < 63);
    wind(clock);
    occupied(clock);
  };
}
