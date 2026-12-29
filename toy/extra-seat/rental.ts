import * as T from "three";
import { finishScan as paintScan, type ScanSource } from "./materials";

type Ink = (c: CanvasRenderingContext2D) => void;
function texture(ink: Ink) {
  const el = document.createElement("canvas");
  el.width = 768;
  el.height = 512;
  ink(el.getContext("2d")!);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function buildRental(through = false, scan?: ScanSource) {
  const finishScan = (material: T.MeshStandardMaterial, id: number, u = 1, v = 1) => paintScan(material, id, u, v, scan);
  const scene = new T.Scene();
  scene.background = new T.Color(0x092532);
  scene.fog = new T.FogExp2(0x132d39, 0.065);
  const pi = Math.PI;
  const half = pi / 2;
  let seed = 204;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const solid = (color: number, roughness = 0.67, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const light = (color: number) => new T.MeshBasicMaterial({ color });
  const cube = new T.BoxGeometry();
  const plane = new T.PlaneGeometry();
  const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const ball = new T.SphereGeometry(0.5, 20, 16);
  function shape(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    g: T.BufferGeometry = cube,
  ) {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.receiveShadow = true;
    obj.castShadow = g !== plane;
    scene.add(obj);
    return obj;
  }
  function card(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    const obj = shape(m, x, y, z, w, h, 1, plane);
    obj.rotation.y = angle;
    return obj;
  }
  function horizontal(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
  ) {
    const obj = card(m, x, y, z, w, d);
    obj.rotation.x = -half;
    return obj;
  }
  function wire(m: T.Material, r: number, ...points: number[][]) {
    const knots = points.map(([x, y, z]) => new T.Vector3(x, y, z));
    const line = new T.CatmullRomCurve3(knots);
    return shape(m, 0, 0, 0, 1, 1, 1, new T.TubeGeometry(line, 18, r, 6));
  }
  function point(
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance = 7,
  ) {
    const bulb = new T.PointLight(color, intensity, distance);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    return bulb;
  }
  const steel = solid(0x879598, 0.28, 0.55);
  const black = solid(0x16212c, 0.46);
  const paper = solid(0xe6dec9);
  const beige = solid(0xd6c9b2);
  const red = solid(0xa72f21);
  const yellow = solid(0xe39225);
  const wood = finishScan(solid(0xb59068, 0.45), 0);
  const concrete = finishScan(solid(0x60767a), 2, 3, 3);
  const wallMap = texture((c) => {
    c.fillStyle = "#cccec2";
    c.fillRect(0, 0, 768, 512);
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#19292eaa");
    g.addColorStop(0.27, "#202d2300");
    g.addColorStop(0.75, "#1717240c");
    g.addColorStop(1, "#000804ad");
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 512);
    for (let i = 0; i < 140; i++) {
      const x = rand() * 768;
      const y = rand() < 0.5 ? rand() * 96 : 512 - rand() * 63;
      const r = rand() * 60 + 4;
      const b = c.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, "#172a262d");
      b.addColorStop(1, "#27311c00");
      c.fillStyle = b;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = "#332e2417";
      c.fillRect(
        rand() * 768,
        512 * rand() ** 3,
        rand() * 1.5,
        rand() ** 6 * 160 + 3,
      );
    }
  });
  const wall = finishScan(
    new T.MeshStandardMaterial({ map: wallMap }),
    1,
    3,
    2,
  );
  const tiles = texture((c) => {
    c.fillStyle = "#91958d";
    c.fillRect(0, 0, 768, 512);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
        c.fillStyle = `rgba(25,34,32,${String(rand() * 0.09)})`;
        c.fillRect(i * 128, j * 51.2, 128, 51.2);
        c.strokeStyle = "#4d534c";
        c.lineWidth = 0.65;
        c.strokeRect(i * 128, j * 51.2, 128, 51.2);
      }
  });
  const tile = finishScan(
    new T.MeshStandardMaterial({ map: tiles, roughness: 0.28 }),
    2,
    3,
    5,
  );
  horizontal(tile, 0, 0, 0, 4.4, 8);
  for (const s of [-1, 1]) {
    shape(wall, s * 2.25, 1.47, 0, 0.1, 2.94, 8);
    shape(concrete, s * 2.18, 0.075, 0, 0.06, 0.15, 8);
  }
  shape(wall, 0, 2.98, 0, 4.5, 0.08, 8);
  if (through) {
    for (const side of [-1, 1]) shape(wall, side * 1.46, 1.47, 4.05, 1.58, 2.94, 0.1);
    shape(wall, 0, 2.6, 4.05, 1.34, 0.68, 0.1);
  } else {
  shape(wall, 0, 1.47, 4.05, 4.5, 2.94, 0.1);
  shape(black, 0, 1.14, 3.945, 1.31, 2.28, 0.12);
  shape(concrete, 0, 1.12, 3.855, 1.18, 2.24, 0.087);
  shape(steel, 0.395, 0.96, 3.78, 0.23, 0.039, 0.09);
  shape(black, 0.485, 1, 3.8, 0.105, 0.32, 0.035);
  }
  shape(wall, 0, 0.37, -3.94, 4.4, 0.74, 0.16);
  shape(wall, 0, 2.8, -3.94, 4.4, 0.3, 0.16);
  for (const s of [-1, 1]) shape(wall, s * 1.89, 1.65, -3.94, 0.66, 2, 0.16);
  shape(concrete, 0, 0.737, -3.88, 3.22, 0.085, 0.38);
  // The next building is only a clothes pole away.
  shape(concrete, 0, 1.4, -6.42, 14, 14, 0.15);
  const warm = light(0xffc88c);
  const cyan = light(0x82fdef);
  const cold = light(0x367886);
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      const x = i * 2.55 - 0.48;
      const y = 1.68 + j * 2.79;
      shape(black, x, y, -6.306, 1.71, 1.79, 0.11);
      shape(
        i === 0 && j === 0 ? warm : rand() < 0.6 ? cold : cyan,
        x,
        y,
        -6.24,
        1.58,
        1.64,
        0.036,
      );
      shape(steel, x, y, -6.19, 0.058, 1.68, 0.05);
      shape(steel, x, y + 0.49, -6.19, 1.58, 0.048, 0.05);
      shape(concrete, x, y - 0.9, -6.12, 1.91, 0.085, 0.41);
    }
  for (let i = -2; i < 3; i++) {
    const x = i * 2.55 + 0.79;
    shape(steel, x, 1.49, -6.238, 0.085, 11, 0.085, cylinder);
  }
  // Condenser unit with a wire grille, drain and conduit.
  shape(beige, 1.29, 1.3, -5.893, 1.12, 0.69, 0.49);
  shape(black, 1.115, 1.3, -5.63, 0.54, 0.043, 0.54, cylinder).rotation.x =
    half;
  for (let i = 1; i <= 7; i++) shape(
      steel,
      1.115,
      1.3,
      -5.602,
      1,
      1,
      1,
      new T.TorusGeometry(i * 0.037, 0.004, 5, 40),
    );
  for (let i = 0; i < 4; i++) shape(steel, 1.115, 1.3, -5.595, 0.011, 0.53, 0.012).rotation.z =
      (i * pi) / 4;
  wire(
    beige,
    0.039,
    [1.83, 1.31, -5.88],
    [2.04, 1.1, -5.887],
    [1.91, 0.52, -6.13],
    [1.92, -1, -6.15],
  );
  for (let i = 0; i < 4; i++) wire(
      black,
      0.008,
      [-4, 2.94, -5],
      [0, 2.17 - i * 0.05, -5.2],
      [4, 2.9, -5],
    );
  const neonMap = texture((c) => {
    c.fillStyle = "#651c2e";
    c.fillRect(0, 0, 768, 512);
    c.strokeStyle = "#ec8868";
    c.lineWidth = 8;
    c.strokeRect(20, 10, 728, 492);
    c.textAlign = "center";
    c.fillStyle = "#ffddae";
    c.scale(6, 1);
    c.font = "bold 103px SimHei";
    Array.from("单间出租").forEach((ch, i) => c.fillText(ch, 64, 113 + i * 119),);
  });
  const sign = new T.MeshBasicMaterial({ map: neonMap });
  shape(black, -1.52, 1.64, -5.31, 0.536, 2.12, 0.164);
  card(sign, -1.52, 1.64, -5.22, 0.505, 2.08);
  const glass = texture((c) => {
    for (let i = 0; i < 7800; i++) {
      const x = rand() * 768;
      const y = rand() * 512;
      c.fillStyle = rand() < 0.65 ? "#c7ffff4f" : "#061e27a4";
      c.fillRect(x, y, rand() * 2, rand() ** 15 * 84 + 2);
    }
  });
  glass.wrapT = T.RepeatWrapping;
  card(
    new T.MeshBasicMaterial({
      map: glass,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
    0,
    1.701,
    -3.941,
    3.14,
    1.88,
  );
  for (let i = -2; i <= 2; i++) shape(black, i * 0.777, 1.7, -3.85, 0.053, 1.91, 0.071);
  for (const y of [0.79, 2.165, 2.64]) shape(black, 0, y, -3.85, 3.15, 0.051, 0.07);
  for (let i = -5; i <= 5; i++) shape(steel, i * 0.308, 1.7, -4.134, 0.019, 1.9, 0.019, cylinder);
  // A neighbouring face appears in the light. The sill bisects its chest.
  const face = solid(0x050607);
  const visitor = [
    shape(face, -0.26, 1.916, -6.14, 0.305, 0.423, 0.24, ball),
    shape(face, -0.26, 1.3, -6.14, 0.61, 1.04, 0.28, ball),
    ...[-1, 1].map((s) => shape(
        light(0xffdfbc),
        -0.26 + s * 0.062,
        1.916,
        -6.015,
        0.019,
        0.01,
        0.01,
        ball,
      ),),
  ];
  const reflection = point(-1.39, 1.83, -3.223, 0xff3649, 2.9);
  const moon = point(0.63, 2.29, -3.065, 0x5affee, 8);
  moon.castShadow = true;
  moon.shadow.mapSize.set(512, 512);
  moon.shadow.normalBias = 0.022;
  // Laundry rail with curled hems.
  shape(steel, 0, 2.554, -3.181, 0.034, 4.29, 0.034, cylinder).rotation.z =
    half;
  function fabric(x: number, z: number, color: number, w: number, h: number) {
    const cloth = finishScan(solid(color), 1);
    cloth.side = T.DoubleSide;
    const g = new T.PlaneGeometry(1, 1, 44, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const v = 0.5 - p.getY(i);
      const shoulder = v < 0.19 ? 0.47 + v * 4 : v < 0.37 ? 1.23 : 1;
      p.setXYZ(
        i,
        u * w * shoulder,
        -v * h - Math.abs(u) * 0.15 + Math.sin(u * 14) * v * 0.018,
        0.041 * Math.sin(23 * u + v * 1.2) + 0.046 * Math.sin(v * 8),
      );
    }
    g.computeVertexNormals();
    wire(
      steel,
      0.009,
      [x - 0.207, 2.319, z],
      [x, 2.453, z],
      [x + 0.207, 2.319, z],
    );
    shape(steel, x, 2.486, z, 0.014, 0.151, 0.014, cylinder);
    return shape(cloth, x, 2.431, z, 1, 1, 1, g);
  }
  const shirts = [
    fabric(-1.7, -3.181, 0xd9d6c5, 0.55, 0.91),
    fabric(-1.17, -3.211, 0x314962, 0.566, 0.8),
    fabric(1.48, -3.181, 0x53716e, 0.67, 1.097),
  ];
  shape(beige, 2.004, 2.525, -1.5, 0.35, 0.33, 1.22);
  shape(black, 1.821, 2.421, -1.5, 0.025, 0.057, 1.09);
  shape(cyan, 1.821, 2.55, -1.039, 0.023, 0.021, 0.051);
  wire(
    beige,
    0.028,
    [2.06, 2.562, -2.07],
    [2.091, 2.377, -2.37],
    [2.118, 2.19, -3.84],
  );
  function desk(z: number, height: number) {
    shape(wood, -1.541, height - 0.035, z, 1.23, 0.07, 1.806);
    for (const x of [-2.081, -1.009]) for (const s of [-1, 1]) shape(
          black,
          x,
          height / 2 - 0.03,
          z + s * 0.804,
          0.054,
          height - 0.06,
          0.054,
        );
  }
  desk(1.6, 0.8);
  desk(-1.6, 0.913);
  const display = texture((c) => {
    c.fillStyle = "#0a1422";
    c.fillRect(0, 0, 768, 512);
    c.fillStyle = "#1c3441";
    c.fillRect(0, 0, 768, 47);
    c.font = "22px Microsoft YaHei";
    c.fillStyle = "#dbedf0";
    c.fillText(
      "春节值班表     /    交付冲刺                                          23:48",
      18,
      32,
    );
    for (let i = 0; i < 11; i++) {
      c.fillStyle = i % 3 ? "#377c91" : "#af714b";
      c.fillRect(148 + rand() * 300, 69 + i * 39, rand() * 184 + 55, 16);
      c.fillStyle = "#7e98ab";
      c.fillRect(17, 69 + i * 39, rand() * 69 + 45, 13);
    }
    c.fillStyle = "#e0e5e4";
    c.fillRect(144, 146, 486, 202);
    c.fillStyle = "#283746";
    c.font = "bold 36px Microsoft YaHei";
    c.fillText("工作群   99+", 182, 211);
    c.font = "30px Microsoft YaHei";
    c.fillText("明早八点前再出一版。", 182, 282);
  });
  const keys = texture((c) => {
    c.fillStyle = "#686b75";
    c.fillRect(0, 0, 768, 512);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) {
        c.fillStyle = "#101720";
        c.fillRect(14 + i * 53, 16 + j * 53, 47, 46);
        c.fillStyle = "#b1cad3";
        c.fillRect(22 + i * 53, 21 + j * 53, 10, 4);
      }
    c.fillStyle = "#535f6b";
    c.fillRect(241, 345, 292, 158);
  });
  shape(steel, -1.329, 0.818, 1.6, 0.344, 0.036, 0.531);
  horizontal(
    new T.MeshStandardMaterial({ map: keys }),
    -1.329,
    0.838,
    1.6,
    0.516,
    0.33,
  ).rotation.z = half;
  shape(black, -1.546, 0.999, 1.6, 0.032, 0.343, 0.535).rotation.z = 0.232;
  card(
    new T.MeshBasicMaterial({ map: display }),
    -1.526,
    0.999,
    1.6,
    0.505,
    0.312,
    half,
  ).rotation.set(0, half, 0.232, "ZXY");
  const screen = point(-1.232, 1.093, 1.584, 0x84ccff, 0.65, 2.5);
  wire(
    black,
    0.007,
    [-1.45, 0.818, 1.892],
    [-1.72, 0.821, 2.039],
    [-1.954, 0.818, 1.936],
    [-2.131, 0.895, 2.33],
  );
  shape(paper, -2.174, 0.941, 2.326, 0.032, 0.144, 0.12);
  shape(black, -2.127, 0.932, 2.332, 0.071, 0.083, 0.064);
  shape(black, -1.283, 0.83, 2.05, 0.122, 0.065, 0.083, ball);
  // Half-finished meal, carrier bag and chopsticks.
  shape(paper, -1.712, 0.876, 1.023, 0.327, 0.141, 0.226);
  shape(red, -1.712, 0.948, 1.023, 0.291, 0.011, 0.19);
  for (let i = 0; i < 11; i++) shape(
      i % 2 ? beige : yellow,
      -1.71 + rand() * 0.219 - 0.118,
      0.955,
      1 + rand() * 0.135 - 0.046,
      0.068,
      0.034,
      0.04,
      ball,
    );
  for (const z of [1.02, 1.042]) shape(wood, -1.596, 0.981, z, 0.288, 0.009, 0.009).rotation.y = -0.62;
  const bag = finishScan(solid(0xf2b516), 1);
  shape(bag, -1.943, 0.979, 1.392, 0.294, 0.351, 0.326);
  for (const x of [-2.052, -1.82]) shape(
      bag,
      x,
      1.158,
      1.392,
      1,
      1,
      1,
      new T.TorusGeometry(0.081, 0.012, 8, 24),
    ).rotation.y = half;
  shape(red, -1.311, 0.89, 2.316, 0.136, 0.179, 0.136, cylinder);
  shape(beige, -1.311, 0.982, 2.316, 0.139, 0.012, 0.139, cylinder);
  shape(red, -1.311, 1.037, 2.316, 0.012, 0.128, 0.012, cylinder).rotation.z =
    0.132;
  // Mattress with rumpled quilt and thick stitched edge.
  shape(wood, 1.564, 0.295, -0.125, 1.236, 0.536, 2.503);
  shape(beige, 1.565, 0.617, -0.125, 1.258, 0.224, 2.545);
  shape(wood, 1.58, 0.586, -1.443, 1.223, 1.132, 0.107);
  const quilt = finishScan(solid(0x46697b), 1, 2, 3);
  quilt.side = T.DoubleSide;
  const sheet = new T.PlaneGeometry(1, 1, 84, 96);
  const pts = sheet.attributes.position;
  for (let i = 0; i < pts.count; i++) {
    const u = pts.getX(i);
    const v = pts.getY(i);
    const x = 1.52 + u * 1.533;
    const z = 0.166 + v * 2.059;
    const fold =
      0.016 * Math.sin(v * 45 + Math.sin(14 * u)) +
      0.008 * Math.cos(u * 64 + v * 16);
    pts.setXYZ(
      i,
      Math.max(0.887, x) + fold * 0.52,
      0.776 +
        fold -
        Math.max(0.91 - x, 0) * 2.64 -
        Math.max(z - 1.154, 0) * 2.46,
      z,
    );
  }
  sheet.computeVertexNormals();
  shape(quilt, 0, 0, 0, 1, 1, 1, sheet);
  for (const x of [1.343, 1.728]) shape(paper, x, 0.81, -1.104, 0.711, 0.262, 0.459, ball).rotation.y =
      rand() - 0.5;
  const mobile = texture((c) => {
    c.fillStyle = "#1b3e42";
    c.fillRect(0, 0, 768, 512);
    c.scale(2.7, 1);
    c.font = "bold 76px Arial";
    c.fillStyle = "#f6f6ec";
    c.fillText("23:51", 39, 144);
    c.fillStyle = "#bdd7db";
    c.fillRect(16, 232, 252, 108);
    c.fillStyle = "#132d34";
    c.font = "bold 26px SimHei";
    c.fillText("妈      语音消息", 32, 273);
    c.font = "21px SimHei";
    c.fillText("你今年到底回不回？", 32, 314);
  });
  shape(black, 1.35, 0.806, 0, 0.252, 0.029, 0.133);
  horizontal(
    new T.MeshBasicMaterial({ map: mobile }),
    1.35,
    0.822,
    0,
    0.122,
    0.238,
  ).rotation.z = -half;
  const ringtone = point(1.34, 0.927, 0, 0x96ffe4, 0.13, 1.5);
  // Contract and key on the secondhand dresser.
  const lease = texture((c) => {
    c.fillStyle = "#e9e2ca";
    c.fillRect(0, 0, 768, 512);
    c.scale(1.93, 1);
    c.fillStyle = "#241a16";
    c.font = "bold 36px SimSun";
    c.fillText("房屋租赁合同", 82, 66);
    c.font = "23px SimSun";
    [
      "广州市天河区棠下村",
      "承租方    周宁",
      "月租金    人民币 2200 元",
      "押二付一    水电另计",
    ].forEach((s, i) => c.fillText(s, 44, 130 + i * 46));
    for (let i = 0; i < 10; i++) {
      c.fillStyle = "#615c53";
      c.fillRect(43, 318 + i * 13, 282 + rand() * 49, 4);
    }
    c.strokeStyle = "#b02a1c";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(288, 387, 56, 0, pi * 2);
    c.stroke();
    c.font = "bold 48px SimSun";
    c.fillStyle = "#ad2e22";
    c.fillText("★", 265, 407);
  });
  shape(paper, -1.35, 0.932, -1.6, 0.463, 0.036, 0.341);
  horizontal(
    new T.MeshStandardMaterial({ map: lease }),
    -1.35,
    0.952,
    -1.6,
    0.336,
    0.46,
  ).rotation.z = half;
  shape(
    steel,
    -1.334,
    0.933,
    -1.237,
    1,
    1,
    1,
    new T.TorusGeometry(0.035, 0.004, 8, 24),
  ).rotation.x = half;
  shape(steel, -1.256, 0.922, -1.237, 0.105, 0.011, 0.023);
  for (let i = 0; i < 7; i++) shape(
      [red, black, paper, beige][i % 4],
      -1.987,
      1.052,
      -1.31 + i * 0.061,
      0.247,
      0.271 + rand() * 0.047,
      0.059,
    );
  shape(black, -1.602, 0.927, -2.211, 0.368, 0.032, 0.218);
  const shade = solid(0x3d655a);
  shape(shade, -1.96, 0.933, -2.282, 0.274, 0.043, 0.274, cylinder);
  shape(steel, -1.96, 1.246, -2.282, 0.027, 0.626, 0.027, cylinder);
  shape(shade, -1.849, 1.568, -2.282, 0.24, 0.182, 0.24, cylinder);
  shape(warm, -1.849, 1.474, -2.282, 0.222, 0.012, 0.222, cylinder);
  const deskLight = point(-1.732, 1.404, -2.183, 0xffb564, 2.194, 3.9);
  // Cardboard boxes never unpacked.
  for (let i = 0; i < 3; i++) {
    const x = i === 2 ? 1.18 : 1.78;
    const y = i === 1 ? 0.78 : 0.26;
    shape(wood, x, y, 2.889, 0.584, 0.513, 0.69);
    shape(beige, x, y, 2.889, 0.12, 0.517, 0.695);
  }
  const start = scene.children.length;
  shape(black, 1.32, 0.436, 1.983, 0.551, 0.738, 0.329);
  for (let i = 0; i < 6; i++) shape(steel, 1.109 + i * 0.085, 0.436, 1.815, 0.026, 0.609, 0.027);
  for (const x of [1.189, 1.451]) {
    shape(steel, x, 0.999, 1.983, 0.022, 0.415, 0.022, cylinder);
    shape(black, x, 0.061, 1.983, 0.084, 0.084, 0.084, ball);
  }
  shape(black, 1.32, 1.214, 1.983, 0.326, 0.045, 0.048);
  const luggage = scene.children.slice(start);
  scene.add(new T.HemisphereLight(0x94bdd1, 0x6b5555, 0.69));
  const neon = point(0.33, 2.462, 1.855, 0x8bbed4, 3.45);
  function tick(t: number, step: number) {
    const haunted = step === 3;
    glass.offset.y = t * 0.056;
    shirts.forEach((shirt, i) => {
      shirt.rotation.x = 0.048 * Math.sin(t * 1.118 + i);
    });
    visitor.forEach((o) => {
      o.visible = haunted;
    });
    luggage.forEach((o) => {
      o.visible = step >= 4;
    });
    const beat = Math.sin(t * 2.3) > 0.968;
    sign.color.setHex(beat ? 0x36252b : 0xffffff);
    moon.intensity = haunted ? 2.2 : 8;
    reflection.intensity = beat ? 0.21 : haunted ? 6 : 2.9;
    screen.intensity = step === 0 ? 0.71 + Math.sin(t * 2) * 0.171 : 0.286;
    ringtone.intensity = step === 1 ? 0.182 + 0.131 * Math.sin(t * 7) : 0.044;
    deskLight.intensity = step === 2 ? 3.1 : 1.77;
    neon.intensity = haunted ? 0.55 : step >= 4 ? 5.13 : 3.4;
  }
  function valid(x: number, z: number) {
    return (
      Math.abs(x) < 1.877 &&
      z > -3.08 &&
      z < 3.486 &&
      !(x < -0.673 && Math.abs(Math.abs(z) - 1.6) < 1.12) &&
      !(x > 0.664 && z > -1.746)
    );
  }
  tick(0, 0);
  return { scene, valid, tick };
}
