import * as T from "three";
import { box, bright, glow, half, pi, plane, pool, scene, tube } from "./art";
import { bone, bronze, coal, cord, ring, shadowAt, soft, spindle, turned, unlit } from "./reunionCraft";

function wrap(
  parent: T.Object3D,
  material: T.MeshBasicMaterial,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  yaw: number,
) {
  const arc = pi * 0.751;
  const strip = new T.Mesh(
    new T.CylinderGeometry(radius, radius, height, 16, 1, true, yaw - arc / 2, arc),
    material,
  );
  strip.position.set(x, y, z);
  parent.add(strip);
}

function bottleLabel(name: string, foot: string, ink: string, paper: string) {
  return unlit(192, 152, (c, w, h) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.beginPath();
    c.arc(96, 31, 12, 0, 2 * pi);
    c.fill();
    c.fillRect(39, 30, 114, 2);
    c.textAlign = "center";
    c.font = "bold 43px SimSun,serif";
    c.fillText(name, 96, 92, 134);
    c.font = "bold 15px Microsoft YaHei";
    c.fillText(foot, 96, 121, 124);
  });
}

export function washLabels() {
  const bottle = bottleLabel("棉香", "柔 护 洗 衣 液", "#24656c", "#a7d3c3");
  const refill = bottleLabel("柚子", "柔 顺 剂", "#69391b", "#d6bf81");
  wrap(scene, bottle, 96.565, 1.029, 1.609, 0.0752, 0.147, half);
  wrap(scene, refill, 96.358, 1.009, 1.635, 0.052, 0.102, half);
  ring(96.565, 1.203, 1.609, 0.034, 0.0032, 0xe3caaf);
  ring(96.565, 1.188, 1.609, 0.033, 0.0027, 0xd1a777);
  // An energy label on the painted flange, just outside the drum seal.
  const sticker = unlit(124, 167, (c, w, h) => {
    c.fillStyle = "#a3bab8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#254569";
    c.fillRect(0, 0, w, 32);
    c.fillStyle = "#b4d2d7";
    c.font = "bold 19px Microsoft YaHei";
    c.fillText("能效标识", 16, 22);
    for (const [i, color] of ["#256a4f", "#69944b", "#d5b652", "#a8622d", "#872323"].entries()) {
      c.fillStyle = color;
      const y = 41 + 17 * i;
      c.fillRect(10, y, 31 + 13 * i, 14);
    }
    c.fillStyle = "#313e42";
    c.fillRect(12, 136, 100, 4);
    c.fillRect(12, 146, 48, 4);
  });
  plane(sticker, 96.806, 0.194, 1.528, 0.075, 0.094, half);
  // The cord is clipped to the wall. Neither the machine nor the socket
  // sticks into the player's approach to the sink.
  soft(96.119, 1.424, 1.742, 0.046, 0.122, 0.109, bone, 0.009);
  box(96.158, 1.426, 1.742, 0.052, 0.051, 0.046, coal);
  cord(
    0.006,
    0x273133,
    [
      [96.172, 1.426, 1.742],
      [96.207, 1.321, 1.691],
      [96.183, 1.071, 1.491],
      [96.22, 0.824, 1.439],
    ],
    14,
  );
}

let placeCard: T.MeshBasicMaterial | undefined;
function cardFace() {
  placeCard ??= unlit(480, 232, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#691a16");
    g.addColorStop(0.4, "#a33220");
    g.addColorStop(1, "#7b1d17");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f8d493";
    c.strokeStyle = "#dab478";
    c.lineWidth = 4;
    c.strokeRect(13, 13, w - 26, h - 26);
    for (const x of [56, w - 56]) {
      c.save();
      c.translate(x, h / 2);
      c.rotate(pi / 4);
      c.strokeRect(-14, -14, 28, 28);
      c.fillRect(-7, -7, 14, 14);
      c.restore();
    }
    c.textAlign = "center";
    c.font = "bold 29px SimSun,serif";
    c.fillText("除 夕 家 宴", w / 2, 61);
    c.font = "bold 102px SimSun,serif";
    c.fillText("小  宁", w / 2, 178);
  });
  return placeCard;
}

function seatStub(x: number, base: number, z: number, yaw: number) {
  const group = new T.Group();
  group.position.set(x, base, z);
  group.rotation.y = yaw;
  const pitch = -0.355;
  const leaf = 0.123;
  const y = (Math.cos(pitch) * leaf) / 2;
  const d = (-Math.sin(pitch) * leaf) / 2;
  plane(cardFace(), 0, y, d, 0.254, leaf, 0, 0, pitch, group);
  plane(cardFace(), 0, y, -d, 0.254, leaf, pi, 0, pitch, group);
  scene.add(group);
  return group;
}

// It is a place card the player can simply notice. On waking for the
// second time, the same card has slipped into the room beside the laptop.
export function deskDetails() {
  const x = 102.021;
  const z = -3.027;
  spindle(x, 0.771, z, 0.097, 0.027, 0x1c363a);
  spindle(x, 0.79, z, 0.071, 0.016, 0x345052);
  shadowAt(x, z, 0.281, 0.265, 0, 0.759);
  cord(
    0.011,
    0x333a36,
    [
      [x, 0.791, z],
      [x + 0.031, 0.979, z - 0.053],
      [x + 0.013, 1.216, z - 0.017],
      [x - 0.081, 1.242, z + 0.145],
    ],
    16,
  );
  cord(
    0.008,
    0x263434,
    [
      [x, 0.777, z - 0.053],
      [x - 0.059, 0.765, z - 0.173],
      [x - 0.172, 0.738, z - 0.232],
      [x - 0.201, 0.343, z - 0.233],
      [x - 0.084, 0.091, z - 0.321],
      [x + 0.158, 0.039, z - 0.429],
    ],
    16,
  );
  const u = x - 0.081;
  const v = z + 0.145;
  turned(
    u,
    1.117,
    v,
    [
      [0, 0.001],
      [0.097, 0.001],
      [0.097, 0.014],
      [0.047, 0.087],
      [0.026, 0.089],
      [0.026, 0.121],
      [0, 0.121],
    ],
    0x306060,
    22,
  );
  ring(u, 1.129, v, 0.096, 0.003, bronze);
  tube(u, 1.114, v, u, 1.119, v, 0.088, 0xf1c788);
  const bulb = new T.Mesh(new T.SphereGeometry(0.033, 12, 8), bright(0xffdfa4));
  bulb.position.set(u, 1.113, v);
  scene.add(bulb);
  pool(u, 1.067, v, 0xffce83, 0.83, 1.306);
  glow(u, 1.082, v, 0xfebe72, 0.867, 0.554, 0.37);
  return seatStub(101.134, 0.759, -2.898, -0.201);
}

export function tableDetails(platter: T.Object3D) {
  seatStub(100.407, 0.797, 56.367, pi + 0.156);
  const wine = bottleLabel("春酿", "棠 下   ·   陈 酿", "#772915", "#cdb385");
  const tea = bottleLabel("陈皮", "广 府   ·   柑 普", "#ebca87", "#8c2218");
  for (const side of [-1, 1]) {
    const x = 0.711 * side;
    const z = -0.331 * side;
    wrap(platter, wine, x, 0.152, z, 0.0563, 0.097, side > 0 ? pi : 0);
    wrap(platter, tea, x + side * 0.129, 0.118, z + 0.033, 0.0698, 0.073, side > 0 ? pi : 0);
  }
}
