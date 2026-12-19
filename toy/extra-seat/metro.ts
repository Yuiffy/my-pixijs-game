import * as T from "three";
import { finishScan } from "./materials";

const half = Math.PI / 2;
function art(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  draw(canvas.getContext("2d")!);
  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function city(c: CanvasRenderingContext2D, level: number, tint: string) {
  for (let i = 0; i < 17; i++) {
    const x = i * 64;
      const h = 68 + Math.sin(i * 7.93 + level) * 63 + level;
    c.fillStyle = tint;
    c.fillRect(x, 512 - h, 59, h);
    c.fillRect(x + 7, 501 - h, 39, 16);
    c.fillStyle = "#ffd9999f";
    for (let j = 0; j < 3; j++) for (let k = 1; k < h / 11; k++) {
        if ((j * i + 47 * k) % 5 < 2) c.fillRect(x + 5 + j * 18, 512 - k * 11, 11, 4);
      }
  }
}
function ad(horror: boolean) {
  return art((c) => {
    const bg = c.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, horror ? "#110100" : "#0c393f");
    bg.addColorStop(1, horror ? "#cb2411" : "#bea784");
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = horror ? "#ab3419" : "#eec98d";
    c.beginPath();
    c.arc(815, 185, 115, 0, Math.PI * 2);
    c.fill();
    city(c, 143, horror ? "#480604" : "#456065");
    city(c, 53, horror ? "#1e0302" : "#152e37");
    c.fillStyle = "#ffe8bd";
    c.font = "bold 40px SimSun";
    c.fillText("东  部   /   臻  邸", 54, 76);
    c.font = "bold 88px SimSun";
    c.fillText(horror ? "用 一 生 还" : "给 爱 安 家", 51, 201);
    c.font = "33px Microsoft YaHei";
    c.fillText(
      horror ? "三 十 年     每 月 等 你" : "半 小 时 直 达     珠 江 新 城",
      56,
      267,
    );
    c.fillStyle = "#e6bf8f";
    c.fillRect(55, 302, 380, 2);
    c.font = "26px Arial";
    c.fillText(horror ? "还有 360 期" : "周末看房班车  ·  免费接送", 55, 351);
    c.font = "19px Microsoft YaHei";
    c.fillStyle = "#e6cfb2";
    c.fillText("本图为宣传示意，具体规划以实际交付为准。", 55, 482);
    c.strokeStyle = "#f2deb995";
    c.lineWidth = 2;
    c.strokeRect(15, 15, 994, 482);
  });
}

function route() {
  return art((c) => {
    c.fillStyle = "#c8dbd8";
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#07504e";
    c.fillRect(0, 0, 1024, 89);
    c.fillStyle = "#d6f3f7";
    c.font = "bold 41px Microsoft YaHei";
    c.fillText("广州   /   换乘示意", 40, 60);
    c.font = "24px Arial";
    c.fillText("GUANGZHOU   TRANSFER", 667, 58);
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let i = 0; i < 22; i++) {
      c.strokeStyle = ["#59431535", "#2479b72b", "#9099363b"][i % 3];
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(i * 47, 96);
      c.lineTo(i * 47, 190 + i * 9);
      c.lineTo(i * 47 + (i % 2 ? -145 : 145), 335 + i * 9);
      c.stroke();
    }
    c.strokeStyle = "#699ebc";
    c.lineWidth = 21;
    c.beginPath();
    c.moveTo(0, 198);
    c.bezierCurveTo(304, 305, 395, 176, 1024, 190);
    c.stroke();
    c.lineWidth = 18;
    for (const [index, color] of ["#c44034", "#207743", "#263354"].entries()) {
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo([193, 193, 713][index], [155, 331, 331][index]);
      c.lineTo([193, 713, 922][index], 331);
      c.stroke();
    }
    c.fillStyle = "#243536";
    c.font = "bold 43px Microsoft YaHei";
    c.fillText("珠江新城", 229, 164);
    c.fillText("车陂南", 123, 401);
    c.fillText("黄村", 670, 401);
    c.fillText("朱村", 843, 296);
    for (const [x, y] of [
      [193, 151],
      [193, 331],
      [713, 331],
      [922, 331],
    ]) {
      c.fillStyle = "#edf1ed";
      c.strokeStyle = "#283b3d";
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 17, 0, 2 * Math.PI);
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#283b3d";
    c.font = "22px Microsoft YaHei";
    c.fillText("5号线", 87, 287);
    c.fillText("4号线", 423, 306);
    c.fillText("21号线", 780, 386);
    c.fillText("换乘方向示意，部分站点已省略", 45, 479);
  });
}

function screen(text: string, ink: string, bg: string) {
  return art((c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 512);
    c.font = "bold 304px Microsoft YaHei";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.fillText(text, 512, 246, 968);
    c.fillStyle = "#070b0922";
    for (let j = 0; j < 512; j += 6) c.fillRect(0, j, 1024, 2);
  });
}

export function buildMetro() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x071320);
  scene.fog = new T.FogExp2(0x081521, 0.078);
  const cube = new T.BoxGeometry();
    const rod = new T.CylinderGeometry(0.5, 0.5, 1, 24);
    const sphere = new T.SphereGeometry(0.5, 22, 14);
    const plane = new T.PlaneGeometry();
  const plain = (color: number, roughness = 0.58, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const lightMat = (color: number) => new T.MeshBasicMaterial({ color });
  const floor = finishScan(plain(0x546367, 0.38), 2, 2, 5);
  const panel = finishScan(plain(0xc6d1ca, 0.44), 1, 4, 2);
  panel.normalScale.setScalar(0.075);
  const silver = plain(0xabb6ba, 0.29, 0.41);
  const steel = plain(0x899599, 0.32, 0.49);
  const seat = plain(0x557e86, 0.3, 0.26);
  const white = plain(0xc5d2ce, 0.45);
  const black = plain(0x0c151b);
  const seal = plain(0x273237);
  const green = plain(0x146457);
  const amber = plain(0xe99d2b);
  const vermilion = plain(0xae221e);
  const led = lightMat(0xc7f1ff);
  const eyes = lightMat(0xffdbab);
  const chromeMap = art((c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [u, tone] of [
      [0, "#354c52"],
      [0.19, "#a3babf"],
      [0.2, "#faffff"],
      [0.22, "#6f8a92"],
      [0.47, "#11262c"],
      [0.52, "#adc0c2"],
      [0.56, "#0f222b"],
      [0.84, "#42575f"],
      [1, "#112028"],
    ] as const) g.addColorStop(u, tone);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
  });
  chromeMap.mapping = T.EquirectangularReflectionMapping;
  silver.envMap = chromeMap;
  steel.envMap = chromeMap;
  const car = new T.Group();
  scene.add(car);
  function part(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    geo: T.BufferGeometry = cube,
    parent: T.Object3D = car,
  ) {
    const obj = new T.Mesh(geo, m);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.castShadow = !(m instanceof T.MeshBasicMaterial);
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }
  function poster(
    tex: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
  ) {
    const m = new T.MeshBasicMaterial({ map: tex });
    part(m, x, y, z, w, h, 1, plane).rotation.y = angle;
    return m;
  }
  const bulb = (
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
    distance = 5,
  ) => {
    const l = new T.PointLight(color, power, distance);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const ambient = new T.HemisphereLight(0xc8e3ef, 0x7a8988, 0.76);
  scene.add(ambient);
  const main = bulb(0, 2.25, 0.16, 0xcdedff, 6.7);
  main.castShadow = true;
  main.shadow.mapSize.set(1024, 1024);
  main.shadow.bias = -0.00017;
  main.shadow.normalBias = 0.008;
  const front = bulb(0, 2.1, -3.1, 0xb4d7e8, 5);
  const rear = bulb(0, 2.1, 3.1, 0xb5d9ec, 5);
  const flash = bulb(1.1, 1.6, 0, 0x82cbff, 1.4, 2.75);
  const beacon = bulb(-1.15, 1.92, -1.56, 0xff1b06, 0, 2.9);
  const tunnel = art((c) => {
    c.fillStyle = "#081219";
    c.fillRect(0, 0, 1024, 512);
    for (let j = 0; j < 65; j++) {
      c.fillStyle = j % 7 ? "#3447513b" : "#00000298";
      c.fillRect(0, Math.random() * 512, 1024, Math.random() * 15);
    }
    for (let i = 0; i < 16; i++) {
      const x = 35 + Math.random() * 800;
        const y = 50 + Math.random() * 435;
      const grad = c.createLinearGradient(x, 0, x + 152, 0);
      grad.addColorStop(0, "#93f3ff00");
      grad.addColorStop(0.94, i % 4 ? "#7db1c1b5" : "#ffbd6be7");
      grad.addColorStop(1, "#a8ecff00");
      c.fillStyle = grad;
      c.fillRect(x, y, 152, i % 3 ? 3 : 12);
    }
  });
  tunnel.wrapS = T.RepeatWrapping;
  tunnel.repeat.x = 0.45;
  const tunnelMat = new T.MeshBasicMaterial({ map: tunnel });
  const pane = art((c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#b3efff4d");
    g.addColorStop(0.36, "#1c2b3088");
    g.addColorStop(1, "#04070b55");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#e9fff635";
    c.fillRect(0, 42, 1024, 16);
    for (let n = 0; n < 6500; n++) {
      c.fillStyle = "#b8ebf539";
      c.fillRect(
        Math.random() * 1024,
        Math.random() * 512,
        Math.random() * 2,
        Math.random() ** 6 * 51,
      );
    }
  });
  const gloss = new T.MeshBasicMaterial({
    map: pane,
    transparent: true,
    depthWrite: false,
  });
  const straps: T.Group[] = [];
    const heads: T.Group[] = [];
  const ring = new T.TorusGeometry(0.079, 0.012, 9, 36);
  const phone = lightMat(0x8bcfda);
  const coat = plain(0x131c23);
    const trousers = plain(0x10161c);
    const hair = plain(0x06080a);
  function rider(side: number, z: number) {
    const x = side * 1.074;
    part(coat, x, 0.818, z, 0.31, 0.736, 0.465, sphere).rotation.z =
      -side * 0.165;
    part(coat, x, 1.011, z, 0.263, 0.237, 0.48, sphere);
    for (const dir of [-1, 1]) {
      part(
        trousers,
        x - side * 0.139,
        0.546,
        z + dir * 0.103,
        0.5,
        0.17,
        0.166,
        sphere,
      );
      part(
        trousers,
        x - side * 0.327,
        0.307,
        z + dir * 0.103,
        0.15,
        0.543,
        0.152,
        sphere,
      ).rotation.z = -side * 0.093;
      part(
        black,
        x - side * 0.391,
        0.079,
        z + dir * 0.106,
        0.306,
        0.126,
        0.154,
        sphere,
      );
      part(
        coat,
        x - side * 0.052,
        0.883,
        z + dir * 0.193,
        0.144,
        0.414,
        0.138,
        sphere,
      ).rotation.z = -side * 0.244;
      part(
        coat,
        x - side * 0.206,
        0.785,
        z + dir * 0.13,
        0.32,
        0.13,
        0.123,
        sphere,
      ).rotation.z = -side * 0.54;
    }
    const head = new T.Group();
    head.position.set(x - side * 0.105, 1.135, z);
    head.rotation.y = -side * half;
    car.add(head);
    heads.push(head);
    part(black, 0, 0.104, 0.038, 0.202, 0.265, 0.211, sphere, head);
    part(hair, 0, 0.15, 0.014, 0.22, 0.229, 0.236, sphere, head);
    for (const dir of [-1, 1]) part(
        eyes,
        dir * 0.039,
        0.108,
        0.137,
        0.019,
        0.007,
        0.008,
        sphere,
        head,
      ).castShadow = false;
    part(black, x - side * 0.353, 0.89, z, 0.021, 0.155, 0.095).rotation.z =
      side * 0.61;
    part(phone, x - side * 0.341, 0.898, z, 0.005, 0.139, 0.084).rotation.z =
      side * 0.61;
  }
  part(floor, 0, -0.042, 0, 2.93, 0.084, 8.1);
  part(panel, 0, 2.566, 0, 2.93, 0.095, 8.1);
  const caution = screen("小 心 夹 手", "#ffdea0", "#943121");
  const priority = screen("爱 心 专 座", "#d6f1eb", "#07574f");
  for (const side of [-1, 1]) {
    part(panel, side * 1.458, 1.23, 0, 0.088, 2.48, 8);
    part(silver, side * 1.398, 0.093, 0, 0.055, 0.186, 8);
    part(green, side * 1.373, 0.808, 0, 0.048, 0.095, 8);
    part(white, side * 1.298, 2.322, 0, 0.372, 0.097, 8).rotation.z =
      -side * 0.778;
    part(steel, side * 1.077, 2.455, 0, 0.056, 0.054, 8);
    part(steel, side * 0.67, 2.49, 0, 0.29, 0.047, 8);
    for (let i = 0; i < 6; i++) part(led, side * 0.67, 2.456, -3.335 + i * 1.332, 0.221, 0.034, 1.285);
    for (let j = 0; j < 6; j++) part(seal, side * (0.08 + j * 0.057), 2.512, 0, 0.021, 0.023, 8);
    part(silver, side * 0.645, 2.118, 0, 0.042, 7.9, 0.042, rod).rotation.x =
      half;
    for (const z of [-3.64, -2.47, -0.705, 0.64, 2.46, 3.71]) {
      part(silver, side * 0.645, 2.292, z, 0.041, 0.356, 0.041, rod);
      if (Math.abs(z) < 3.5) {
        part(silver, side * 0.647, 1.087, z, 0.042, 2.18, 0.042, rod);
        part(steel, side * 0.647, 0.028, z, 0.096, 0.055, 0.096, rod);
        part(
          steel,
          side * 0.647,
          2.118,
          z,
          0.064,
          0.077,
          0.064,
          rod,
        ).rotation.x = half;
      }
    }
    for (let i = 0; i < 17; i++) {
      const z = -3.504 + i * 0.438;
      const grip = new T.Group();
      grip.position.set(side * 0.645, 2.118, z);
      car.add(grip);
      straps.push(grip);
      part(seal, 0, -0.071, 0, 0.03, 0.167, 0.05, cube, grip);
      part(white, 0, -0.153, 0, 0.041, 0.057, 0.077, cube, grip);
      part(
        i % 5 ? white : amber,
        0,
        -0.243,
        0,
        1,
        1,
        1,
        ring,
        grip,
      ).rotation.y = half;
    }
    for (const z of [-3.177, 0, 3.177]) {
      part(steel, side * 1.195, 0.273, z, 0.427, 0.341, 1.34);
      part(steel, side * 1.089, 0.413, z, 0.612, 0.079, 1.396);
      part(steel, side * 1.349, 0.783, z, 0.061, 0.616, 1.372);
      for (const delta of [-0.342, 0.342]) {
        const color = delta > 0 && z === 0 ? amber : seat;
        part(color, side * 1.09, 0.454, z + delta, 0.597, 0.068, 0.676);
        part(
          color,
          side * 1.306,
          0.778,
          z + delta,
          0.081,
          0.637,
          0.676,
        ).rotation.z = -side * 0.105;
        part(
          color,
          side * 0.809,
          0.454,
          z + delta,
          0.068,
          0.672,
          0.068,
          rod,
        ).rotation.x = half;
      }
      for (const dir of [-1, 1]) {
        part(
          silver,
          side * 0.986,
          0.818,
          z + dir * 0.68,
          0.694,
          0.034,
          0.034,
          rod,
        ).rotation.z = half;
      }
    }
    for (const z of [-3.19, 0, 3.19, 1.6]) {
      if ((z === 0 && side === 1) || (z === 1.6 && side === -1)) continue;
      part(seal, side * 1.37, 1.588, z, 0.067, 1.036, 1.386);
      part(tunnelMat, side * 1.328, 1.592, z, 0.027, 0.936, 1.291);
      part(gloss, side * 1.303, 1.592, z, 0.014, 0.936, 1.291);
    }
    if (side === 1) {
      part(steel, 1.19, 0.388, 1.6, 0.406, 0.166, 1.546);
      part(seat, 1.11, 0.468, 1.6, 0.581, 0.071, 1.606);
      part(seat, 1.34, 0.771, 1.6, 0.078, 0.598, 1.606);
    }
    poster(priority, side * 1.283, 1.135, 3.19, 0.574, 0.104, -side * half);
    for (const z of [-2.386, -0.804, 0.811, 2.383]) part(silver, side * 1.389, 1.229, z, 0.078, 2.432, 0.025);
    // Sliding doors with rubber seals, inset windows and hazard bands.
    for (const dir of [-1, 1]) {
      const z = -1.6 + dir * 0.403;
      part(silver, side * 1.361, 1.096, z, 0.082, 2.19, 0.792);
      part(white, side * 1.304, 0.502, z, 0.038, 0.941, 0.739);
      part(black, side * 1.299, 1.49, z, 0.052, 0.937, 0.625);
      part(tunnelMat, side * 1.261, 1.49, z, 0.034, 0.843, 0.541);
      part(gloss, side * 1.234, 1.49, z, 0.015, 0.843, 0.541);
      part(amber, side * 1.222, 1.224, z, 0.015, 0.037, 0.571);
      part(amber, side * 1.267, 1.101, z - dir * 0.37, 0.052, 2.168, 0.041);
    }
    part(seal, side * 1.241, 1.093, -1.6, 0.047, 2.184, 0.031);
    part(steel, side * 1.236, 0.012, -1.6, 0.386, 0.024, 1.642);
    part(black, side * 1.287, 2.108, -1.6, 0.049, 0.165, 1.587);
    poster(caution, side * 1.242, 2.111, -1.6, 0.523, 0.132, -side * half);
  }
  for (const side of [-1, 1]) {
    const z = side < 0 ? 1.6 : 0;
    part(steel, side * 1.37, 1.592, z, 0.078, 0.896, 1.38);
    part(black, side * 1.319, 1.592, z, 0.046, 0.791, 1.312);
  }
  poster(route(), -1.29, 1.592, 1.6, 1.262, 0.716, half);
  const advert = poster(ad(false), 1.29, 1.592, 0, 1.262, 0.716, -half);
  const ordinary = advert.map;
    const unsettling = ad(true);
  for (const dir of [-1, 1]) {
    part(panel, 0, 1.254, dir * 4, 2.92, 2.52, 0.096);
    part(black, 0, 1.083, dir * 3.919, 1.561, 2.16, 0.076);
    for (const side of [-1, 1]) {
      part(steel, side * 0.353, 1.053, dir * 3.861, 0.667, 2.095, 0.048);
      part(white, side * 0.353, 0.47, dir * 3.818, 0.599, 0.795, 0.031);
      part(seal, side * 0.353, 1.42, dir * 3.812, 0.528, 0.976, 0.039);
      part(black, side * 0.353, 1.42, dir * 3.782, 0.46, 0.892, 0.018);
      part(gloss, side * 0.353, 1.42, dir * 3.756, 0.456, 0.884, 0.013);
      part(silver, side * 0.81, 1.07, dir * 3.79, 0.054, 2.154, 0.054, rod);
      part(seal, side * 1.062, 1.37, dir * 3.928, 0.292, 0.421, 0.064);
      part(vermilion, side * 1.062, 1.37, dir * 3.883, 0.25, 0.37, 0.045);
    }
    part(black, 0, 2.296, dir * 3.877, 1.54, 0.233, 0.061);
  }
  const normal = screen("换乘站   车陂南", "#81ffb7", "#07181a");
  const late = screen("下一站   签约日", "#ff5836", "#190706");
  const displays = [
    poster(normal, 0, 2.295, -3.837, 1.413, 0.174, 0),
    poster(normal, 0, 2.295, 3.837, 1.413, 0.174, Math.PI),
  ];
  rider(1, 1.492);
  rider(-1, 0.237);
  rider(-1, -3.248);
  rider(1, -2.976);
  rider(1, 3.131);
  // Consolidate identical static fittings; keep animated grips and heads independent.
  const groups = new Map<T.BufferGeometry, Map<T.Material, T.Mesh[]>>();
  for (const o of car.children) {
    if (!(o instanceof T.Mesh) || o.material.transparent) continue;
    if (!groups.has(o.geometry)) groups.set(o.geometry, new Map());
    const byMaterial = groups.get(o.geometry)!;
    if (!byMaterial.has(o.material)) byMaterial.set(o.material, []);
    byMaterial.get(o.material)!.push(o);
  }
  groups.forEach((materials, geo) => materials.forEach((list, m) => {
      if (list.length < 2) return;
      const inst = new T.InstancedMesh(geo, m, list.length);
      list.forEach((o, i) => {
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
        car.remove(o);
      });
      inst.castShadow = list[0].castShadow;
      inst.receiveShadow = true;
      car.add(inst);
    }),);
  let previous = 0;
    let offset = 0;
  function tick(t: number, step: number) {
    const dt = T.MathUtils.clamp(t - previous, 0, 0.12);
    previous = t;
    const horror = step >= 2;
    const stopped = step >= 3;
    const glitch = horror && Math.cos(t * 6.35) > 0.975;
    const intensity = stopped ? 0.124 : horror ? 0.38 : 1;
    const brightness = glitch ? 0.025 : intensity;
    ambient.intensity = 0.21 + 0.52 * intensity;
    main.intensity = 6.55 * brightness;
    front.intensity = stopped ? 4 : 5 * brightness;
    front.color.setHex(stopped ? 0xff1607 : 0xb4d7e8);
    rear.intensity = 5 * brightness;
    beacon.intensity = horror ? 2.55 + 0.82 * Math.sin(t * 4) : 0;
    led.color.setHex(
      glitch ? 0x181212 : stopped ? 0x902620 : horror ? 0x467985 : 0xc7f1ff,
    );
    phone.color.setHex(horror ? 0xea1808 : 0x75ddee);
    eyes.visible = horror;
    advert.map = horror ? unsettling : ordinary;
    advert.color.setScalar(horror ? 0.72 : 1);
    displays.forEach((m) => {
      m.map = horror ? late : normal;
    });
    offset += dt * (stopped ? 0 : horror ? 0.24 : 0.66);
    tunnel.offset.x = offset % 1;
    tunnelMat.color.setHex(stopped ? 0x381b1b : 0xffffff);
    flash.intensity = stopped
      ? 0
      : 2.95 * Math.max(0, Math.sin(offset * 12)) ** 5;
    flash.position.z = 6 * (offset % 1) - 3;
    straps.forEach((g, i) => {
      g.rotation.x = Math.sin(t * 2.68 + i * 0.17) * (stopped ? 0.009 : 0.102);
      g.rotation.z = 0.057 * Math.cos(t * 2.04);
    });
    heads.forEach((g, i) => {
      g.rotation.x = T.MathUtils.damp(
        g.rotation.x,
        horror ? -0.164 : 0.622,
        5,
        dt,
      );
      g.rotation.y = T.MathUtils.damp(
        g.rotation.y,
        g.position.x < 0 ? half : -half + (horror ? 0.21 : 0),
        4,
        dt,
      );
      g.rotation.z = horror ? 0.187 * Math.sin(t + i) : 0;
    });
  }
  const valid = (x: number, z: number) => Math.abs(z) < 3.39 && Math.abs(x) < 0.425;
  return { scene, valid, tick };
}
