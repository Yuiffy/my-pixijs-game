import * as T from "three";
import { paint, pi } from "./art";
import { ownResources } from "./firstFrame";
import { half, steel, type Brush, type Room } from "./hoursKit";

const table = 0.79;
const phoneZ = 7.65;
const book = { x: 0.217, z: 7.61, w: 0.256, d: 0.13, yaw: -0.085 };
const slip = { x: 0.202, z: 7.706, w: 0.186, d: 0.132, yaw: 0.077 };
type Pen = CanvasRenderingContext2D;
const type = (size: number) => `bold ${size}px SimSun,serif`;
const script = (size: number) => `bold ${size}px KaiTi,STKaiti,serif`;

function paper(c: Pen, w: number, h: number, base: string) {
  const f = c.createLinearGradient(0, 0, w, h);
  f.addColorStop(0, "#82441c42");
  f.addColorStop(0.37, "#ffeecc13");
  f.addColorStop(0.81, "#5a270e21");
  f.addColorStop(1, "#4f20074f");
  for (const tone of [base, f]) {
    c.fillStyle = tone;
    c.fillRect(0, 0, w, h);
  }
  let seed = 1743;
  const rnd = () => {
    seed = (1664525 * seed + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 10600; i++) {
    c.fillStyle = i % 3 ? "#f8e5ad1e" : "#421d1126";
    c.fillRect(rnd() * w, rnd() * h, rnd() * 5 + 1, rnd() * 1.8 + 0.6);
  }
  for (let i = 0; i < 300; i++) {
    c.fillStyle = "#76301422";
    c.beginPath();
    c.arc(rnd() * w, rnd() * h, 4 * rnd() ** 4, 0, 2 * pi);
    c.fill();
  }
}

const back: Brush = (c, w, h) => {
  paper(c, w, h, "#70281e");
  c.lineWidth = 2;
  c.strokeStyle = "#d3a3562a";
  for (let i = 0; i < 101; i++) {
    c.beginPath();
    c.ellipse(456, 218, 265, 45, i * 0.032, 0, pi * 2);
    c.stroke();
  }
  c.strokeStyle = "#b59962bd";
  c.lineWidth = 4;
  c.strokeRect(27, 24, w - 54, h - 48);
  c.strokeStyle = "#b5996266";
  c.lineWidth = 2;
  c.strokeRect(33, 30, w - 66, h - 60);
  c.fillStyle = "#daba7c";
  c.font = type(31);
  c.fillText("储 蓄 存 折", 64, 213);
  c.font = "23px Microsoft YaHei";
  c.fillText("活 期 一 本 通", 699, 402);
  c.fillStyle = "#210d0a77";
  c.fillRect(43, 0, 8, h);
  c.fillStyle = "#eccb982b";
  c.fillRect(52, 0, 4, h);
  c.save();
  c.translate(141, 250);
  c.rotate(-0.039);
  c.fillStyle = "#1605027f";
  c.fillRect(0, 7, 670, 131);
  c.fillStyle = "#cbb68a";
  c.fillRect(0, 0, 670, 131);
  c.fillStyle = "#f1dfa138";
  c.fillRect(4, 5, 662, 121);
  c.fillStyle = "#81542b3b";
  c.fillRect(30, 103, 612, 3);
  c.fillStyle = "#3c3930";
  c.font = script(66);
  c.fillText("密码", 46, 89);
  c.font = script(83);
  c.fillStyle = "#202f32";
  c.rotate(0.014);
  c.fillText("儿子生日", 262, 90);
  for (const x of [-13, 628]) {
    c.fillStyle = "#a981496e";
    c.fillRect(x, 24, 59, 77);
    c.fillStyle = "#ffefa438";
    c.fillRect(x + 1, 27, 53, 69);
  }
  c.restore();
  // The receipt covers just the upper edge of the back cover.
  const dx = slip.x - book.x;
  const dz = slip.z - book.z;
  const u = -Math.cos(book.yaw) * dx + Math.sin(book.yaw) * dz;
  const v = Math.sin(book.yaw) * dx + Math.cos(book.yaw) * dz;
  c.save();
  c.translate((0.5 + u / book.w) * w, (0.5 - v / book.d) * h);
  c.rotate(book.yaw - slip.yaw);
  const rw = (slip.w * w) / book.w;
  const rh = (slip.d * h) / book.d;
  c.shadowColor = "#1f0908bc";
  c.shadowBlur = 14;
  c.shadowOffsetY = 6;
  c.fillStyle = "#36160f";
  c.fillRect(-rw * 0.5, -rh * 0.5, rw, rh);
  c.restore();
};

// The same faded green slip, number 017, that was lying in the show flat.
const appointment = (reserved: boolean): Brush => (c, w, h) => {
  paper(c, w, h, "#cbbd99");
  c.fillStyle = "#335751";
  c.fillRect(0, 0, w, 76);
  c.font = type(45);
  c.fillStyle = "#d6c7a7";
  c.fillText("门 诊 挂 号 单", 36, 53);
  c.fillStyle = "#233f39";
  c.font = type(80);
  c.fillText("口腔科", 45, 177);
  c.font = type(43);
  c.fillText("候诊号", 477, 172);
  c.font = "bold 58px Consolas";
  c.fillText("017", 629, 171);
  c.fillRect(38, 208, w - 76, 3);
  c.font = type(50);
  c.fillText("03 月 18 日　上午", 45, 274);
  for (let i = 0; i < 40; i++) c.fillRect(507 + 6 * i, 231, 2.4 + 1.83 * Math.sin(i * 3.71), 45);
  c.save();
  c.translate(76, 434);
  c.rotate(-0.055);
  c.font = script(reserved ? 80 : 87);
  c.fillStyle = "#24303c";
  c.fillText(reserved ? "小宁陪我来的" : "爸爸补牙复诊", 0, 0);
  c.lineWidth = 4;
  c.strokeStyle = "#384651ae";
  c.beginPath();
  c.moveTo(314, 28);
  c.quadraticCurveTo(428, 19, 528, 26);
  c.stroke();
  c.restore();
  if (reserved) {
    c.save();
    c.translate(654, 414);
    c.rotate(-0.22);
    c.strokeStyle = "#983b2acf";
    c.fillStyle = "#983b2ac9";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 0, 82, 0, 2 * pi);
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 73, 0, 2 * pi);
    c.stroke();
    c.textAlign = "center";
    c.font = type(49);
    c.fillText("已诊", 0, 21);
    c.restore();
  }
  c.fillStyle = "#72511e47";
  c.fillRect(0, 305, w, 5);
  c.fillStyle = "#fff7c05e";
  c.fillRect(0, 310, w, 4);
  const corner = c.createLinearGradient(w - 54, h - 52, w, h);
  corner.addColorStop(0, "#795f2700");
  corner.addColorStop(0.42, "#5d3e1f30");
  corner.addColorStop(0.445, "#f3dfb0");
  corner.addColorStop(0.58, "#d6b88d");
  corner.addColorStop(1, "#826346");
  c.fillStyle = corner;
  c.fillRect(w - 65, h - 65, 65, 65);
};

function shadow(k: Room, item: typeof book, radius: number) {
  const { x, z, w, d, yaw } = item;
  const map = paint(384, 384, (c) => {
    c.fillStyle = "#100806";
    c.shadowColor = "#100806";
    c.shadowBlur = 19;
    c.beginPath();
    c.roundRect(39, 36, 306, 312, radius);
    c.fill();
  });
  const s = k.sheet(x + 0.003, table + 0.00021, z - 0.004, w * 1.244, d * 1.23, map, pi + yaw, -half, true);
  s.material.opacity = 0.63;
}

function keepsake(k: Room) {
  shadow(k, book, 4);
  shadow(k, slip, 2);
  for (const [n, color] of [0x75291b, 0xb8a380, 0x976c52, 0xd9c59a, 0x722719].entries()) {
    k.box(book.x, table + 0.0007 + 0.0014 * n, book.z, book.w, 0.0014, book.d, color, 0, book.yaw);
  }
  k.sheet(book.x, 0.7972, book.z, book.w, book.d, paint(940, 466, back), pi + book.yaw, -half);

  // A loose upper edge reaches the wood. The corner caught in the clip stays flat.
  const unclaimed = paint(800, 568, appointment(false));
  let visited: T.Texture | undefined;
  const tag = k.sheet(
    slip.x,
    0.798,
    slip.z,
    slip.w,
    slip.d,
    unclaimed,
    pi + slip.yaw,
    -half,
  );
  ownResources(tag, unclaimed);
  // The room is reused after a rewind. Only swap this sheet, including
  // when the player has since taken a different path through the show flat.
  k.steps.push(h => {
    if (h.clinic.held && !visited) {
      visited = paint(800, 568, appointment(true));
      ownResources(tag, visited);
    }
    tag.material.map = h.clinic.held && visited ? visited : unclaimed;
  });
  tag.geometry = new T.PlaneGeometry(1, 1, 26, 32);
  const a = tag.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i);
    const y = a.getY(i);
    const lifted = Math.max(0, x - y - 0.81) / 0.19;
    const drape = T.MathUtils.smoothstep(y, -0.13, 0.435);
    a.setZ(i, 0.009 * lifted ** 2 - 0.0075 * drape + 0.00045 * Math.sin((y + 0.47) * 6.2));
    a.setY(i, y + 0.035 * lifted ** 2);
  }
  tag.geometry.computeVertexNormals();
  const color = 0xb79d71;
  const wire = [
    [-0.005, 0.01],
    [-0.005, -0.009],
    [-0.003, -0.012],
    [0.003, -0.012],
    [0.005, -0.009],
    [0.005, 0.021],
    [0.003, 0.023],
    [-0.007, 0.023],
    [-0.009, 0.021],
    [-0.009, -0.005],
  ];
  for (let i = 1; i < wire.length; i++) {
    const [x, z] = wire[i - 1];
    const [u, v] = wire[i];
    k.line(0.2835 + x * 0.67, 0.79925, 7.645 + z, 0.2835 + u * 0.67, 0.79925, 7.645 + v, 0.00078, color);
  }
}

// Bevels stay readable in the room's baked lighting, including the thin rim below the glass.
export function phoneHousing(k: Room) {
  shadow(k, { x: 0, z: phoneZ, w: 0.126, d: 0.245, yaw: 0 }, 42);
  const w = 0.061;
  const d = 0.1205;
  const r = 0.015;
  const outline = new T.Shape();
  for (const [a, x, z] of [
    [0, w - r, d - r],
    [half, r - w, d - r],
    [pi, r - w, r - d],
    [pi + half, w - r, r - d],
  ]) {
    outline.absarc(x, z, r, a, a + half, false);
  }
  const edge = 0.002;
  const geom = new T.ExtrudeGeometry(outline, {
    depth: 0.015,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 5,
    curveSegments: 10,
  });
  const pos = geom.attributes.position;
  const ns = geom.attributes.normal;
  const tint = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getY(i);
    const y = pos.getZ(i);
    const s = new T.Color(y > 0.0169 ? 0x131517 : y > 0.014 ? 0xbeb2a4 : 0x646059);
    const edgeLight = 1.06 - 0.34 * ns.getX(i) - 0.23 * ns.getY(i) + 0.24 * Math.sin(31 * z + 18 * x);
    tint.push(...s.multiplyScalar(edgeLight).toArray());
  }
  geom.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
  const body = new T.Mesh(geom, new T.MeshBasicMaterial({ vertexColors: true }));
  body.rotation.x = -half;
  body.position.set(0, table + edge, phoneZ);
  k.root.add(body);
  for (const z of [0.024, 0.058]) {
    k.box(0.0635, 0.8, phoneZ + z, 0.0027, 0.0044, 0.027, 0xb8aa95, steel);
  }
  k.box(-0.0635, 0.8, phoneZ + 0.01, 0.003, 0.0048, 0.034, 0xb0a79d, steel);
  for (const side of [-1, 1]) {
    for (const z of [-0.089, 0.089]) {
      k.box(0.063 * side, 0.799, phoneZ + z, 0.00038, 0.013, 0.002, 0x221d19);
    }
    for (let i = 0; i < 6; i++) {
      k.cyl((0.021 + 0.0045 * i) * side, 0.7995, phoneZ - 0.1225, 0.0013, 0.0008, 0x171714, 0, half);
    }
  }
  k.box(0, 0.7995, phoneZ - 0.1225, 0.016, 0.0052, 0.001, 0x161516);
  k.box(0, 0.7998, phoneZ - 0.123, 0.011, 0.001, 0.0009, 0xa29181, steel);
  k.box(0, 0.8093, phoneZ + 0.119, 0.022, 0.0009, 0.0016, 0x413f40);
  return body;
}

function circle(c: Pen, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * pi);
  c.fill();
}

function display(c: Pen, w: number, h: number, frame: number) {
  c.save();
  c.clearRect(0, 0, w, h);
  c.beginPath();
  c.roundRect(0, 0, w, h, 58);
  c.clip();
  const background = c.createLinearGradient(0, 0, w, h);
  background.addColorStop(0, frame === 0 ? "#2d4543" : "#344045");
  background.addColorStop(0.58, frame === 0 ? "#152a2d" : "#1a272f");
  background.addColorStop(1, "#0b1419");
  c.fillStyle = background;
  c.fillRect(0, 0, w, h);
  const center = w * 0.5;
  const text = (value: string, y: number, size: number, ink = "#f4efdd") => {
    c.fillStyle = ink;
    c.textAlign = "center";
    c.font = `${size}px Microsoft YaHei,sans-serif`;
    c.fillText(value, center, y);
  };
  c.fillStyle = "#e2e5d9";
  c.font = "bold 28px Arial";
  c.fillText("06:42", 48, 48);
  for (let i = 0; i < 4; i++) c.fillRect(w - 144 + 9 * i, 46, 6, -7 - 5 * i);
  c.strokeStyle = "#e2e5d9";
  c.lineWidth = 2.5;
  c.strokeRect(w - 93, 25, 46, 21);
  c.fillRect(w - 89, 29, 32, 13);
  c.fillRect(w - 44, 30, 3, 12);
  if (frame === 0) {
    text("个人住房贷款", 166, 40, "#cfdbcd");
    circle(c, center, 305, 64, "#cfe6cd");
    c.lineWidth = 13;
    c.lineCap = "round";
    c.strokeStyle = "#31594f";
    c.beginPath();
    c.moveTo(center - 30, 304);
    c.lineTo(center - 7, 327);
    c.lineTo(center + 33, 284);
    c.stroke();
    text("尾款已结清", 494, 89);
    text("第 360 期   /   共 360 期", 584, 40, "#cfdbcd");
    c.fillStyle = "#a4bbb344";
    c.fillRect(62, 678, w - 124, 2);
    text("剩余本金", 776, 39, "#b6c4bc");
    text("¥ 0.00", 884, 81);
    text("云岸里　1804", 1039, 36, "#d2c6aa");
  } else {
    const ended = frame < 0;
    text("爸爸", 357, 161);
    if (ended) {
      text("空号", 515, 74, "#e6ad8b");
      text("通话已结束", 625, 52, "#d5dbd9");
    } else {
      text("正在拨号", 508, 58, "#d6dfdd");
      for (let i = 0; i < 3; i++) {
        circle(c, center + (i - 1) * 36, 586, 9, i === frame - 1 ? "#f4eddd" : "#728987");
      }
    }
    circle(c, center, 945, 85, ended ? "#555e60" : "#be5144");
    c.lineWidth = 27;
    c.lineCap = "round";
    c.strokeStyle = "#eeeadd";
    c.beginPath();
    c.moveTo(center - 47, 959);
    c.lineTo(center - 46, 940);
    c.quadraticCurveTo(center, 915, center + 46, 940);
    c.lineTo(center + 47, 959);
    c.stroke();
  }
  c.fillStyle = "#b2b9b7";
  c.beginPath();
  c.roundRect(center - 92, h - 27, 184, 7, 4);
  c.fill();
  circle(c, center, 36, 17, "#080e13");
  circle(c, center, 36, 9, "#19202d");
  circle(c, center - 2, 33, 3, "#5b727f");
  const sheen = c.createLinearGradient(0, h * 0.3, w, h * 0.63);
  for (const [v, alpha] of [
    [0, 0],
    [0.22, 0.01],
    [0.224, 0.043],
    [0.32, 0.016],
    [0.8, 0],
    [0.89, 0.026],
    [0.892, 0.13],
    [0.934, 0.02],
    [1, 0.035],
  ]) {
    sheen.addColorStop(v, `rgba(244,225,185,${alpha})`);
  }
  c.fillStyle = sheen;
  c.fillRect(0, 0, w, h);
  c.restore();
}

export function missedCall(k: Room) {
  keepsake(k);
  phoneHousing(k);
  const map = paint(600, 1200, (c, w, h) => display(c, w, h, 0));
  const face = k.sheet(0, 0.80958, phoneZ, 0.117, 0.233, map, pi, -half);
  face.material.alphaTest = 0.45;
  let last = 0;
  return (time: number) => {
    const frame = time < 11 ? 0 : time >= 16 ? -1 : 1 + (Math.floor((time - 11) * 4) % 3);
    if (last === frame) return;
    const canvas = map.image as HTMLCanvasElement;
    display(canvas.getContext("2d")!, canvas.width, canvas.height, frame);
    map.needsUpdate = true;
    last = frame;
  };
}
