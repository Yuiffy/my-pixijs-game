import * as T from "three";

const ink = "#193c40";
const cinnabar = "#ab3827";
const pi = Math.PI;
const w = 1100;
const h = 500;

// The ferry on the face of the ticket is the one they just watched in
// the hand viewer. A pale second impression runs through the counterfoil.
function ferry(c: CanvasRenderingContext2D) {
  c.save();
  c.beginPath();
  c.rect(38, 86, 683, 172);
  c.clip();
  c.fillStyle = "#cd6b45";
  c.beginPath();
  c.arc(527, 177, 56, 0, 2 * pi);
  c.fill();
  c.fillStyle = "#799990";
  c.beginPath();
  c.moveTo(300, 196);
  for (let i = 0; i < 11; i++) {
    const x = 310 + i * 41;
    c.lineTo(x, 170 + 14 * Math.sin(i * 1.2));
  }
  c.lineTo(760, 224);
  c.lineTo(300, 224);
  c.fill();
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(366, 201);
  c.lineTo(608, 201);
  c.lineTo(652, 189);
  c.lineTo(634, 215);
  c.lineTo(396, 215);
  c.lineTo(366, 201);
  c.fill();
  c.fillRect(407, 173, 191, 32);
  c.fillRect(397, 168, 211, 7);
  c.fillRect(498, 149, 66, 24);
  c.fillRect(493, 144, 79, 6);
  c.fillRect(484, 124, 4, 44);
  c.fillStyle = cinnabar;
  c.beginPath();
  c.moveTo(484, 124);
  c.lineTo(448, 126);
  c.lineTo(484, 137);
  c.fill();
  c.fillStyle = "#ffe9b1";
  for (let j = 0; j < 12; j++) c.fillRect(414 + 15 * j, 179, 10, 13);
  for (let j = 0; j < 4; j++) c.fillRect(505 + 14 * j, 153, 9, 9);
  c.fillStyle = ink;
  for (let j = 0; j < 27; j++) {
    c.globalAlpha = 0.27 + 0.47 * Math.sin(j * 3.374) ** 2;
    c.fillRect(330 + ((j * 113) % 278), 219 + ((j * 17) % 37), 17 + ((j * 37.2) % 86), 2.8);
  }
  c.restore();
}

// A small counterfoil on the washing line, and again under the frame.
// Reuse the ferry block from the two tickets without printing a seat.
export function counterfoil(c: CanvasRenderingContext2D, width: number, height: number) {
  c.save();
  c.scale(width / 300, height / 130);
  c.fillStyle = "#135653";
  c.fillRect(0, 0, 300, 130);
  c.strokeStyle = "#e9cf90";
  c.lineWidth = 3;
  c.strokeRect(7, 7, 286, 116);
  c.fillStyle = "#fff1bf";
  c.fillRect(13, 13, 163, 104);
  c.save();
  c.translate(-30, -10);
  c.scale(0.32, 0.43);
  ferry(c);
  c.restore();
  c.font = "bold 50px SimSun";
  c.fillText("过江", 184, 78);
  c.fillRect(185, 93, 95, 3);
  c.globalCompositeOperation = "destination-out";
  for (const x of [0, 300]) {
    c.beginPath();
    c.arc(x, 65, 13, 0, pi * 2);
    c.fill();
  }
  c.beginPath();
  c.moveTo(0, 90);
  c.lineTo(31, 130);
  c.lineTo(0, 130);
  c.fill();
  c.restore();
}

function print(seat: 8 | 9, weekend: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  let seed = 1173 + seat;
  const noise = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const paper = c.createLinearGradient(19, 0, w, 371);
  paper.addColorStop(0, "#dec59f");
  paper.addColorStop(0.27, "#fff1cc");
  paper.addColorStop(0.69, "#f4ddb3");
  paper.addColorStop(1, "#edc394");
  c.fillStyle = paper;
  c.fillRect(0, 0, w, h);
  for (let row = 0; row < 48; row++) {
    c.strokeStyle = row % 3 ? "#b75d2a22" : "#346d7627";
    c.lineWidth = 1.35;
    c.beginPath();
    for (let x = 0; x <= w; x += 5) {
      const y = 10.6 * row + 11 * Math.sin(x / 41 + row * 0.22) + 2.8 * Math.sin(x * 0.112 - row * 0.27);
      c.lineTo(x, y);
    }
    c.stroke();
  }
  // Tangled fine lines under the red seat number read like a watermark
  // in the light without competing with it at playing distance.
  c.strokeStyle = "#a343292b";
  c.lineWidth = 1.5;
  for (let j = 0; j < 11; j++) {
    c.beginPath();
    for (let n = 0; n <= 480; n++) {
      const a = (n * pi) / 240;
      const r = 112 + 15 * Math.sin(19 * a + j * 0.34) + 6 * Math.cos(12 * a - j * 0.4);
      c.lineTo(916 + r * Math.cos(a), 219 + r * Math.sin(a));
    }
    c.stroke();
  }
  c.fillStyle = ink;
  c.fillRect(22, 22, 718, 55);
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.strokeRect(22, 22, 1056, 456);
  c.lineWidth = 1.6;
  c.strokeRect(31, 31, 1038, 438);
  c.textAlign = "center";
  c.fillStyle = "#fff3d9";
  c.font = 'bold 35px "SimSun",serif';
  c.fillText(weekend ? "西堤放映队     ·     街坊专场" : "汀岸影社      ·      周末重映", 378, 61);
  ferry(c);
  c.fillStyle = ink;
  c.font = 'bold 138px "STSong","SimSun",serif';
  c.fillText("过江", 198, 221);
  c.fillRect(58, 270, 638, 3);
  c.font = 'bold 65px "Microsoft YaHei",sans-serif';
  c.fillText(weekend ? "本周六" : "下周六", 209, 348);
  c.font = "bold 84px Georgia,serif";
  c.fillText("19:30", 504, 348);
  c.fillStyle = ink;
  c.font = 'bold 61px "Microsoft YaHei",sans-serif';
  c.fillText(weekend ? "留 座" : "7 排", 912, 111);
  c.fillStyle = cinnabar;
  c.font = "bold 169px Georgia,serif";
  c.fillText(`0${seat}`, 912, 268);
  c.fillStyle = ink;
  c.font = '33px "SimSun",serif';
  c.fillText(weekend ? (seat === 8 ? "放 映 员" : "来 宾") : "对 号 入 座", 916, 336);
  c.fillStyle = "#364d49";
  c.font = '30px "SimSun",serif';
  c.fillText(weekend ? "江 边 露 天 场     ·     免 票" : "一 厅     ·     凭 票 入 场", 384, 412);
  c.font = "20px Consolas,monospace";
  c.fillText(`NO.  7 3 6 1 0 ${seat}`, 389, 450);
  let x = 806;
  while (x < 1037) {
    const line = noise() * 6 + 1;
    c.fillRect(x, 373, line, 59);
    x += line + noise() * 5 + 1;
  }
  c.fillStyle = cinnabar;
  c.font = "21px Consolas,monospace";
  c.fillText(`G J   0 7   0 ${seat}`, 924, 456);
  c.strokeStyle = "#633a31ae";
  c.setLineDash([9, 9]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(747, 0);
  c.lineTo(747, h);
  c.stroke();
  c.setLineDash([]);
  for (let i = 0; i < 7100; i++) {
    c.fillStyle = i % 3 ? "#33201613" : "#fffbe634";
    c.fillRect(w * noise(), h * noise(), noise() * 3 + 1, noise() * 2 + 1);
  }
  for (let i = 0; i < 950; i++) {
    c.lineWidth = 0.5 + 1.4 * noise();
    c.strokeStyle = i % 2 ? "#516c603c" : "#85311a30";
    const a = w * noise();
    const b = h * noise();
    c.beginPath();
    c.moveTo(a, b);
    c.quadraticCurveTo(a + 6, b - 3, a + 15 * noise(), b + 12 * noise() - 6);
    c.stroke();
  }
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  for (const y of [0, h]) {
    c.beginPath();
    c.arc(747, y, 21, 0, 2 * pi);
    c.fill();
  }
  for (let i = 0; i < 13; i++) {
    for (const a of [0, w]) {
      c.beginPath();
      c.arc(a, 10 + 40 * i, 7, 0, 2 * pi);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export const ticketWidth = 0.154;
export const ticketHeight = 0.07;
export function printedSeat(seat: 8 | 9, weekend = false) {
  const side = seat === 9 ? 1 : -1;
  const paper = new T.PlaneGeometry(ticketWidth, ticketHeight, 44, 20);
  const { position, uv } = paper.attributes;
  const flex = position.clone();
  const tint = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  const clean = new Float32Array(position.count);
  const rim = new Float32Array(position.count);
  const shadow = new Float32Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    const free = side === 1 ? 1 - u : u;
    const edge = Math.abs(u - 0.679);
    const curl = 0.008 * free * free - 0.002 * v + 0.0014 * Math.sin(5.87 * u) * v;
    const bend = 0.00114 * Math.exp(-edge * 25);
    const shade = 0.987 - 0.074 * free * free - 0.117 * Math.exp(-edge * 35);
    position.setZ(i, curl + bend);
    flex.setXYZ(i, position.getX(i), position.getY(i), curl + bend - 0.019 * free * free * (0.45 + v));
    clean[i] = shade;
    // The bright edge bends with the paper and disappears under the fingers.
    rim[i] = Math.min(1, Math.max(0, 1 - Math.min(u, 1 - u, (1 - v) * 0.45, v * 0.45) * 38));
    const x = (side * position.getX(i) - 0.05) / 0.015;
    const y = (position.getY(i) + (seat === 8 ? 0.029 : 0.025)) / 0.013;
    shadow[i] = 0.38 * Math.exp(-x * x - y * y);
  }
  paper.morphAttributes.position = [flex];
  paper.setAttribute("color", tint);
  const sheet = new T.Mesh(
    paper,
    new T.MeshBasicMaterial({
      map: print(seat, weekend),
      alphaTest: 0.45,
      fog: false,
      vertexColors: true,
      side: T.DoubleSide,
    }),
  );
  let previous = -1;
  let lastShine = 0;
  function press(weight: number, shine: number) {
    if (Math.abs(weight - previous) < 0.008 && shine === lastShine) return;
    lastShine = shine;
    previous = weight;
    for (let i = 0; i < tint.count; i++) {
      const shade = clean[i] - shadow[i] * weight;
      const light = rim[i] * shine;
      tint.setXYZ(i, shade + 1.5 * light, shade + 0.82 * light, shade + 0.21 * light);
    }
    tint.needsUpdate = true;
  }
  return { sheet, press };
}
