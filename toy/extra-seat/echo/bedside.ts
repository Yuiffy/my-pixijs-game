import * as T from "three";
import { paint, pi } from "./art";
import { half, oak, Room, steel } from "./hoursKit";
import { missedMorning } from "./wakeScreen";
import { printedSeat, ticketHeight, ticketWidth } from "./dateTicketsPaper";
import type { Play } from "./play";

const desk = 0.79;
const z = 7.65;

// The morning only gets into this room through the half-closed blind.
function blind(k: Room) {
  const map = paint(896, 896, (c, w, h) => {
    c.translate(w * 0.5, h * 0.5);
    c.save();
    c.rotate(0.48);
    for (let j = -8; j <= 8; j++) {
      const v = j * 84;
      const g = c.createLinearGradient(0, v, 0, v + 84);
      g.addColorStop(0, "#09203471");
      g.addColorStop(0.12, "#8cb7cb2a");
      g.addColorStop(0.34, "#acdaeb1e");
      g.addColorStop(0.52, "#08152264");
      g.addColorStop(1, "#09203471");
      c.fillStyle = g;
      c.fillRect(-670, v, 1340, 84);
    }
    c.restore();
    const shade = c.createRadialGradient(18, -39, 30, 0, 0, 409);
    shade.addColorStop(0, "#030a1500");
    shade.addColorStop(0.69, "#020a1840");
    shade.addColorStop(1, "#02091adb");
    c.fillStyle = shade;
    c.fillRect(-w, -h, w * 2, h * 2);
    c.strokeStyle = "#190d0c33";
    c.lineWidth = 1.7;
    c.beginPath();
    c.ellipse(121, -81, 49, 44, 0.2, 0.7, 6.4);
    c.stroke();
  });
  const shadow = k.sheet(0, desk + 0.0001, z, 1.12, 1.12, map, pi, -half, true);
  shadow.renderOrder = -2;
}

function quilt(k: Room) {
  // Tuck the edge down over the side of the bed. The seams follow the
  // wrinkles rather than sitting on a second flat layer in front of it.
  const cloth = paint(448, 640, (c, w, h) => {
    c.fillStyle = "#9baeb1";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) {
      c.fillStyle = i % 2 ? "#1d3b502e" : "#eafaff14";
      c.fillRect(i, 0, 1, h);
    }
    for (let i = 0; i < h; i += 2) {
      c.fillStyle = "#08263014";
      c.fillRect(0, i, w, 1);
    }
    for (let i = 12; i < w; i += 117) {
      c.fillStyle = "#384f5b72";
      c.fillRect(i, 0, 6, h);
      c.fillStyle = "#f1e4c387";
      c.fillRect(i + 6, 0, 2, h);
      for (let j = 0; j < h; j += 10) c.fillRect(i + 2, j, 1.6, 6);
    }
  });
  const g = new T.PlaneGeometry(0.66, 1.36, 53, 81).rotateX(-half);
  const a = g.getAttribute("position");
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) + 0.33;
    const v = a.getZ(i);
    const hem = 1 - Math.exp(-u * 15);
    const roll = 0.008 * Math.cos(69 * v + u * 27) + 0.006 * Math.cos(v * 31 - u * 43);
    a.setXYZ(
      i,
      0.338 + 0.044 * Math.cos(v * 6 - 0.9) + u * hem + roll,
      0.767 + 0.126 * hem + 0.021 * Math.cos(v * 15 + u * 8) + roll * (1.38 - u),
      z + v,
    );
  }
  g.computeVertexNormals();
  const n = g.getAttribute("normal");
  const light = new T.Vector3(-0.64, 0.67, 0.38).normalize();
  const colour: number[] = [];
  const dir = new T.Vector3();
  for (let i = 0; i < a.count; i++) {
    const b = 0.061 + 0.26 * Math.max(0, dir.fromBufferAttribute(n, i).dot(light));
    colour.push(0.61 * b, 0.94 * b, 1.14 * b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
  k.root.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: cloth, vertexColors: true, side: T.DoubleSide })));
}

function houseKey(side: number, mat: T.Material) {
  const outline = new T.Shape();
  outline.moveTo(-0.0048, 0.043);
  outline.lineTo(-0.0048, 0.093);
  outline.lineTo(-0.0019, 0.097);
  outline.lineTo(0.002, 0.097);
  const teeth = side > 0 ? [3, 1, 4, 3, 5, 2, 1] : [5, 4, 1, 3, 2, 1, 4];
  teeth.forEach((height, i) => {
    const at = 0.095 - i * 0.0061;
    outline.lineTo(0.0039, at);
    outline.lineTo(0.0036 - height * 0.00106, at - 0.0034);
    outline.lineTo(0.0039, at - 0.0058);
  });
  outline.lineTo(0.0057, 0.049);
  outline.lineTo(0.0057, 0.043);
  outline.lineTo(0.0123, 0.039);
  outline.quadraticCurveTo(0.0155, 0.037, 0.0155, 0.032);
  outline.lineTo(0.0155, 0.022);
  outline.quadraticCurveTo(0.015, 0.013, 0.0068, 0.013);
  outline.lineTo(-0.0069, 0.013);
  outline.quadraticCurveTo(-0.015, 0.013, -0.015, 0.021);
  outline.lineTo(-0.015, 0.033);
  outline.quadraticCurveTo(-0.015, 0.038, -0.0112, 0.04);
  outline.closePath();
  const hole = new T.Path();
  hole.absarc(0, 0.021, 0.0046, 0, 2 * pi, true);
  outline.holes.push(hole);
  const blank = new T.ExtrudeGeometry(outline, {
    depth: 0.0024,
    bevelSize: 0.00042,
    bevelThickness: 0.0006,
    bevelSegments: 2,
    curveSegments: 7,
  });
  const tint = new T.Color(side > 0 ? 0xceb078 : 0xbcc8cd);
  const colours: number[] = [];
  const { normal, position } = blank.attributes;
  for (let i = 0; i < normal.count; i++) {
    const edge = Math.max(0, 0.63 * normal.getX(i) + 0.68 * normal.getY(i));
    const glint = Math.sin(position.getY(i) * 146 + position.getX(i) * 92);
    const b = 0.046 + 0.207 * normal.getZ(i) ** 2 + 0.08 * glint + 0.52 * edge;
    colours.push(tint.r * b, tint.g * b, tint.b * b * 1.21);
  }
  blank.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  return new T.Mesh(blank, mat);
}

function keyring(k: Room) {
  const nickel = 0xb4aa8e;
  const x = -0.176;
  const y = desk + 0.0048;
  const v = z - 0.047;
  k.cyl(x, y, v - 0.05, 0.029, 0.006, 0x732d20);
  k.cyl(x, y + 0.003, v - 0.05, 0.026, 0.002, nickel, steel);
  const tag = paint(208, 208, (c) => {
    c.beginPath();
    c.arc(104, 104, 102, 0, pi * 2);
    c.fillStyle = "#6e251a";
    c.fill();
    c.strokeStyle = "#b38957";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(104, 104, 91, 0, pi * 2);
    c.stroke();
    c.textAlign = "center";
    c.fillStyle = "#dcba83";
    c.font = "bold 82px Georgia";
    c.fillText("203", 104, 135);
  });
  k.sheet(x, y + 0.0043, v - 0.05, 0.05, 0.05, tag, pi - 0.32, -half, true);
  const loop = new T.Mesh(
    new T.TorusGeometry(0.02, 0.00127, 8, 44),
    new T.MeshBasicMaterial({ color: 0x737d82 }),
  );
  loop.rotation.x = -half - 0.18;
  loop.position.set(x, y + 0.0018, v);
  k.root.add(loop);
  k.line(x, y + 0.001, v - 0.018, x, y + 0.005, v - 0.03, 0.00198, nickel, steel);
  const keys = new T.MeshBasicMaterial({ vertexColors: true });
  for (const s of [-1, 1]) {
    const angle = s * 0.543 + 0.188;
    const key = houseKey(s, keys);
    const lift = desk + 0.0023 + 0.0015 * s;
    key.rotation.set(-half, pi + angle, 0, "YXZ");
    key.position.set(x, lift, v);
    k.root.add(key);
    // Recess for the pin and the ridges stamped into the crossbar.
    for (let j = 0; j < 3; j++) {
      const d = 0.0296 + 0.0027 * j;
      k.box(x + d * Math.sin(angle), lift + 0.0031, v + d * Math.cos(angle), 0.018, 0.00052, 0.0013, 0x676862, steel, angle);
    }
    const dx = 0.069 * Math.sin(angle) + 0.0023 * Math.cos(angle);
    const dz = 0.069 * Math.cos(angle) - 0.0023 * Math.sin(angle);
    k.box(x + dx, lift + 0.0031, v + dz, 0.0013, 0.00034, 0.046, 0x383635, steel, angle);
  }
  const under = paint(256, 384, (c) => {
    c.shadowBlur = 18;
    c.shadowColor = "#040912";
    c.fillStyle = "#06090e";
    for (const side of [-1, 1]) {
      c.save();
      c.translate(128, 214);
      c.rotate(-0.18 + side * 0.45);
      c.fillRect(-9, -134, 18, 110);
      c.fillRect(-19, -72, 38, 44);
      c.restore();
    }
    c.beginPath();
    c.arc(128, 290, 42, 0, pi * 2);
    c.fill();
  });
  k.sheet(x + 0.0019, desk + 0.0004, v + 0.012, 0.18, 0.256, under, pi, -half, true).material.opacity = 0.57;
}

// The ticket from the café, including its original number. The guest ticket
// is only here if Fang Yao actually slid it back. Walking out early leaves
// the table bare, also when revisiting this shot through another save.
function ticket(k: Room) {
  const x = 0.181;
  const v = z + 0.046;
  const yaw = -0.19;
  const old = paint(384, 240, c => {
    c.fillStyle = "#000b";
    c.shadowColor = "#000";
    c.shadowBlur = 13;
    c.fillRect(26, 26, 332, 188);
  });
  const shade = k.sheet(x + 0.004, desk + 0.00042, v - 0.003, ticketWidth * 1.16, ticketHeight * 1.28, old, pi + yaw, -half, true);
  const paper = new Map<number, T.Mesh>();
  return (p: Play) => {
    const choice = p.story.before.record[1];
    const seat = choice === "offered" ? 9 : choice === "kept" ? 8 : null;
    if (seat && !paper.has(seat)) {
      const { sheet, press } = printedSeat(seat);
      press(0, 0);
      sheet.position.set(x, desk + 0.0027, v);
      sheet.rotation.set(-half, pi + yaw, 0, "YXZ");
      sheet.material.color.setRGB(0.295, 0.377, 0.46);
      paper.set(seat, sheet);
      k.root.add(sheet);
    }
    shade.visible = !!seat;
    for (const [number, sheet] of paper) sheet.visible = number === seat;
  };
}

export function bedside() {
  const k = new Room(0);
  k.root.name = "家 / 六点";
  k.box(0, desk - 0.033, z, 1.12, 0.066, 1.12, 0x87654d, oak);
  k.light(-0.409, z + 0.283, 0x6a9dbf, 1.798, 0.784);
  blind(k);
  quilt(k);
  const stub = ticket(k);
  keyring(k);
  const calls = missedMorning(k);
  // The cable disappears over the front edge of the bedside table.
  k.box(0, 0.7973, z - 0.137, 0.0146, 0.0089, 0.025, 0xd1cfbe);
  k.box(0, 0.7973, z - 0.123, 0.0112, 0.0049, 0.005, 0x877453, steel);
  k.cyl(0, 0.7973, z - 0.152, 0.004, 0.008, 0xafb7ae, 0, half);
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.7973, z - 0.147),
    new T.Vector3(0.007, 0.7935, z - 0.194),
    new T.Vector3(0.074, 0.7935, z - 0.29),
    new T.Vector3(0.19, 0.7935, z - 0.331),
    new T.Vector3(0.255, 0.7935, z - 0.421),
    new T.Vector3(0.213, 0.7935, z - 0.555),
    new T.Vector3(0.211, 0.674, z - 0.596),
  ]);
  const points = path.getPoints(42);
  for (const [i, a] of points.slice(0, -1).entries()) {
    const b = points[i + 1];
    k.line(a.x, a.y, a.z, b.x, b.y, b.z, 0.0026, 0xc6bdb1);
  }
  k.bake();
  return { room: k, move(time: number, p: Play) { calls(time); stub(p); } };
}
