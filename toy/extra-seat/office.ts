import * as T from "three";
import { finishScan } from "./materials";

const half = Math.PI / 2;
function art(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function display(state: number) {
  return art((c) => {
    c.fillStyle = ["#153652", "#d5e6eb", "#bb100c"][state];
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = ["#234760", "#2e525b", "#440705"][state];
    c.fillRect(0, 0, 1024, 58);
    c.fillStyle = "#e3e6e8";
    c.font = "30px Microsoft YaHei";
    c.fillText("协同办公     /     绩效中心", 28, 40);
    c.fillText("周宁    23:59", 795, 40);
    if (state === 0) {
      c.textAlign = "center";
      c.font = "102px Arial";
      c.fillText("23:59", 512, 237);
      c.font = "42px Microsoft YaHei";
      c.fillText("您有  99+  条未读消息", 512, 340);
    } else if (state === 1) {
      c.fillStyle = "#1a3241";
      c.font = "bold 40px Microsoft YaHei";
      c.fillText("工作量统计     ·     今日待交付", 35, 120);
      c.font = "25px Microsoft YaHei";
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#afc7cc" : "#d7e6ec";
        c.fillRect(30, 143 + i * 41, 960, 40);
        c.fillStyle = "#162a35";
        c.fillText(
          `0${ 
            i + 1 
            }    需求变更记录      终版修订稿（${ 
            i + 13 
            }）`,
          49,
          171 + i * 41,
        );
        c.fillText("负责人    周宁", 600, 171 + i * 41);
        c.fillStyle = "#b32a1d";
        c.fillText("待处理", 856, 171 + i * 41);
      }
    } else {
      c.textAlign = "center";
      c.font = "bold 105px Microsoft YaHei";
      c.fillText("明天早上要", 512, 265);
      c.font = "46px Microsoft YaHei";
      c.fillText("收到请回复", 512, 397);
    }
    c.fillStyle = "#02152224";
    for (let y = 0; y < 512; y += 4) c.fillRect(0, y, 1024, 1);
  });
}

export function buildOffice() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x131927);
  scene.fog = new T.FogExp2(0x111725, 0.064);
  const cube = new T.BoxGeometry();
    const tube = new T.CylinderGeometry(0.5, 0.5, 1, 24);
    const plane = new T.PlaneGeometry();
  const solid = (color: number, roughness = 0.62, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const lit = (color: number) => new T.MeshBasicMaterial({ color });
  const wall = finishScan(solid(0x9badaf), 1, 3, 1);
  const floor = finishScan(solid(0x666a6e, 0.36), 2, 4, 4);
  const wood = finishScan(solid(0xb09171), 0);
  const iron = solid(0x73848b, 0.36, 0.48);
    const dark = solid(0x181e27);
    const plastic = solid(0x374049);
    const paper = solid(0xf5ecd2);
    const fabric = solid(0x2e5868);
    const red = solid(0xb33720);
  function box(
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
    obj.castShadow = g !== plane;
    obj.receiveShadow = true;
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
    const o = box(m, x, y, z, w, h, 1, plane);
    o.rotation.y = angle;
    return o;
  }
  function sign(
    word: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    color: string,
    angle = 0,
  ) {
    const map = art((c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 1024, 512);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 342px Microsoft YaHei";
      c.fillStyle = color;
      c.fillText(word, 512, 256, 963);
    });
    return card(new T.MeshBasicMaterial({ map }), x, y, z, w, h, angle);
  }
  function light(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
    range: number,
  ) {
    const source = new T.PointLight(color, power, range);
    source.position.set(x, y, z);
    scene.add(source);
    return source;
  }
  scene.add(new T.HemisphereLight(0x7894c5, 0x49484b, 0.48));
  card(floor, 0, 0, 0, 8, 8).rotation.x = -half;
  card(wall, 0, 3.13, 0, 8, 8).rotation.x = half;
  for (let i = 0; i < 4; i++) {
    const a = i * half;
      const x = -Math.sin(a);
      const z = -Math.cos(a);
    card(wall, x * 4, 1.57, z * 4, 8, 3.14, a);
    box(plastic, x * 3.973, 0.08, z * 3.973, 8, 0.16, 0.044).rotation.y = a;
  }
  for (let i = -6; i <= 6; i++) {
    box(plastic, i * 0.61, 3.11, 0, 0.02, 0.02, 8);
    box(plastic, 0, 3.11, i * 0.61, 8, 0.02, 0.02);
  }
  const white = lit(0xb8e3ff);
  for (const x of [-2.44, 0, 2.44]) for (const z of [-2.13, 0.305, 2.135]) {
      box(iron, x, 3.077, z, 1.19, 0.066, 0.54);
      box(
        x === 0 && z === 0.305 ? white : plastic,
        x,
        3.036,
        z,
        1.12,
        0.02,
        0.485,
      );
      for (let i = -4; i <= 4; i++) box(iron, x + 0.119 * i, 3.015, z, 0.018, 0.024, 0.51);
    }
  const overhead = light(0, 2.886, 0.39, 0x93cfff, 7.5, 7);
  overhead.castShadow = true;
  overhead.shadow.mapSize.set(1024, 1024);
  overhead.shadow.bias = -0.00034;
  overhead.shadow.normalBias = 0.018;
  overhead.shadow.needsUpdate = true;
  // A continuous band of sealed windows and skewed venetian blinds.
  const skyline = art((c) => {
    c.fillStyle = "#193752";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 12; i++) {
      const y = 20 + Math.sin(i * 23) ** 2 * 305;
      c.fillStyle = i % 2 ? "#071b2b" : "#102237";
      c.fillRect(i * 88, y, 84, 512);
      for (let j = 0; j < 6; j++) for (let k = 0; k < 17; k++) {
          c.fillStyle =
            Math.sin(i * 23 + j * 3 + k * 47) > 0.947 ? "#d2a472" : "#173344";
          c.fillRect(i * 88 + j * 12 + 7, y + k * 32 + 19, 8, 18);
        }
    }
  });
  const glass = new T.MeshBasicMaterial({ map: skyline });
  for (const side of [-1, 1]) {
    card(glass, side * 3.952, 1.895, 0, 7.54, 2.128, -side * half);
    for (let i = -4; i <= 4; i++) box(dark, side * 3.919, 1.895, i * 0.936, 0.06, 2.21, 0.046);
    for (let i = 0; i < 23; i++) box(
        iron,
        side * 3.846,
        0.918 + i * 0.091,
        0,
        0.105,
        0.012,
        7.58,
      ).rotation.z = side * (i === 12 ? 0.06 : 0.527);
    box(iron, side * 3.8, 0.818, 0, 0.308, 0.082, 7.61);
    light(side * 3.59, 2.31, 0, 0x76acff, 4.45, 6);
  }
  const shadow = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: art((c) => {
      c.scale(2, 1);
      const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
      g.addColorStop(0, "#01020aff");
      g.addColorStop(0.58, "#0102088a");
      g.addColorStop(1, "#01020800");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
    }),
  });
  const maps = [0, 1, 2].map(display);
  const main = new T.MeshBasicMaterial({ map: maps[0] });
    const other = new T.MeshBasicMaterial({ map: maps[0], color: 0x869ebc });
  const reflections: T.PointLight[] = [];
  const keyboard = new T.MeshStandardMaterial({
    map: art((c) => {
      c.fillStyle = "#0b0e14";
      c.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) {
          c.fillStyle = "#3a3d49";
          c.fillRect(i * 64 + 2, j * 85 + 3, 58, 75);
          c.fillStyle = "#dedede";
          c.font = "17px Arial";
          c.fillText(
            String.fromCharCode(65 + ((i + j) % 26)),
            i * 64 + 13,
            j * 85 + 26,
          );
        }
    }),
  });
  function station(x: number, z: number, isMine = false) {
    card(shadow, x, 0.007, z + 0.22, 2.47, 2.17).rotation.x = -half;
    box(wood, x, 0.778, z, 1.59, 0.071, 0.812);
    box(fabric, x, 1.077, z - 0.399, 1.578, 0.907, 0.046);
    box(iron, x, 1.533, z - 0.399, 1.6, 0.028, 0.052);
    for (const s of [-1, 1]) {
      box(iron, x + s * 0.753, 0.398, z, 0.063, 0.778, 0.72);
      box(
        iron,
        x + s * 0.784,
        1.21,
        z - 0.038,
        0.045,
        0.718,
        0.019,
      ).rotation.x = half;
      box(fabric, x + s * 0.784, 1.168, z - 0.076, 0.032, 0.694, 0.607);
    }
    box(dark, x, 0.833, z - 0.002, 0.342, 0.033, 0.214);
    box(iron, x, 1.022, z - 0.106, 0.061, 0.37, 0.053);
    box(dark, x, 1.221, z - 0.041, 0.836, 0.47, 0.068);
    card(isMine ? main : other, x, 1.224, z, 0.801, 0.424);
    box(dark, x, 0.832, z + 0.264, 0.494, 0.041, 0.175);
    card(keyboard, x, 0.855, z + 0.264, 0.479, 0.165).rotation.x = -half;
    box(plastic, x + 0.357, 0.842, z + 0.239, 0.079, 0.05, 0.125, tube);
    box(paper, x - 0.567, 0.842, z + 0.056, 0.291, 0.056, 0.365).rotation.y =
      0.116;
    box(red, x + 0.563, 0.927, z - 0.018, 0.123, 0.22, 0.123, tube);
    box(dark, x + 0.563, 1.04, z - 0.018, 0.114, 0.008, 0.114, tube);
    box(paper, x - 0.573, 1.33, z - 0.36, 0.223, 0.251, 0.009).rotation.z =
      -0.09;
    if (!isMine) {
      box(plastic, x, 0.5, z + 0.746, 0.535, 0.127, 0.523);
      box(dark, x, 0.868, z + 0.958, 0.493, 0.729, 0.078).rotation.x = 0.137;
      box(iron, x, 0.232, z + 0.734, 0.078, 0.468, 0.078, tube);
      for (let i = 0; i < 3; i++) box(dark, x, 0.077, z + 0.734, 0.619, 0.059, 0.068).rotation.y =
          (i * Math.PI) / 3;
    }
  }
  for (const x of [-3.08, -1.54, 0, 2.99]) for (const z of [-1.97, 0, 1.924]) {
      if (z > 1 && x === 0) continue;
      station(x, z, x === 0 && z === 0);
    }
  for (const x of [-2.29, 2.73]) for (const z of [-1.53, 1.05]) reflections.push(light(x, 1.55, z, 0x5ba7ff, 0.66, 3.8));
  const desk = light(0, 1.28, 0.477, 0x95d9ff, 0.75, 2.46);
  sign("周宁", -0.563, 1.353, -0.345, 0.19, 0.073, "#a6895c", "#181510");
  sign("03", -0.563, 1.25, -0.345, 0.13, 0.062, "#bba573", "#181510");
  // Time clock, access badge slot, pressed-steel fire door.
  box(dark, 0, 1.204, -3.935, 1.7, 2.408, 0.118);
  box(iron, 0, 1.145, -3.861, 1.507, 2.29, 0.043);
  box(plastic, 0, 1.384, -3.789, 0.506, 0.57, 0.122);
  box(dark, 0, 1.384, -3.718, 0.469, 0.521, 0.028);
  const scan = lit(0x8affbd);
  box(scan, 0.121, 1.255, -3.692, 0.1, 0.078, 0.032);
  sign("下班打卡", 0, 1.491, -3.695, 0.415, 0.132, "#24414a", "#d6ffe9");
  sign("安 全 出 口", 0, 2.661, -3.922, 0.879, 0.302, "#135542", "#87ffbe");
  sign(
    "今天工作不努力",
    -2.353,
    2.12,
    -3.961,
    2.56,
    0.436,
    "#511612",
    "#baa784",
  );
  sign(
    "明天努力找工作",
    2.353,
    2.12,
    -3.961,
    2.56,
    0.436,
    "#511612",
    "#baa784",
  );
  sign(
    "自 愿 加 班",
    0,
    2.211,
    3.964,
    3.55,
    0.669,
    "#5e1c1b",
    "#d1bda4",
    Math.PI,
  );
  const exit = light(0, 1.957, -3.191, 0x74ffcb, 1.88, 4);
  const clock = art((c) => {
    c.fillStyle = "#e9e2ce";
    c.fillRect(0, 0, 1024, 512);
    c.scale(2, 1);
    c.translate(256, 256);
    c.fillStyle = "#171f2a";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 44px Arial";
    for (let i = 1; i <= 12; i++) {
      const a = (i * Math.PI) / 6;
      c.fillText(String(i), 191 * Math.sin(a), -191 * Math.cos(a));
    }
  });
  box(dark, 0, 2.38, -0.443, 0.866, 0.111, 0.866, tube).rotation.x = half;
  box(iron, 0, 2.956, -0.443, 0.051, 0.429, 0.051);
  const face = new T.MeshBasicMaterial({ map: clock, color: 0x95afc6 });
  box(face, 0, 2.38, -0.36, 1, 1, 1, new T.CircleGeometry(0.4, 48));
  const hand = box(red, 0, 2.38, -0.337, 0.012, 0.357, 0.012);
  const short = box(dark, 0, 2.505, -0.349, 0.027, 0.25, 0.012);
  short.rotation.z = 0.017;
  function tick(t: number, step: number) {
    const late = step >= 2;
    main.map = maps[Math.min(2, step)];
    other.map = maps[late ? 2 : 0];
    other.color.setHex(late ? 0xffd3c3 : 0x829ebe);
    overhead.intensity = late ? 0.38 : Math.sin(t * 4.04) > 0.986 ? 2.36 : 7.45;
    white.color.setHex(late ? 0x361b1a : 0xb8e3ff);
    desk.color.setHex(late ? 0xff240d : 0x95d9ff);
    desk.intensity = late ? 1.4 : step ? 1.23 : 0.54;
    for (const bulb of reflections) {
      bulb.color.setHex(late ? 0xff1509 : 0x5ba7ff);
      bulb.intensity = late ? 4.7 + Math.sin(t * 7) * 1.01 : 0.66;
    }
    exit.color.setHex(late ? 0xff3215 : 0x74ffcb);
    exit.intensity = late ? 4.7 : 1.88;
    scan.color.setHex(late ? 0xff3010 : 0x8affbd);
    face.color.setHex(late ? 0xff6954 : 0x95afc6);
    const a = late ? t * 4 : 0.105;
    hand.rotation.z = a;
    hand.position.set(-0.178 * Math.sin(a), 2.38 + 0.178 * Math.cos(a), -0.337);
  }
  function valid(x: number, z: number) {
    if (Math.abs(x) > 3.51 || z < -3.412 || z > 3.62) return false;
    if (z < -2.616 || z > 3.322) return true;
    if (x > 1.036 && x < 1.98) return true;
    return x > -0.48 && x < 1.98 && z > 0.646;
  }
  return { scene, valid, tick };
}
