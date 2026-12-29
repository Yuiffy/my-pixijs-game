import * as T from "three";
import { box, bright, fixed, half, pi, pool, scene, tube } from "./art";
import { base, Prints, tau } from "./insideCraft";
import { familyPage } from "./insideCrayon";
import { pictureAtHome } from "./weddingKin";
import { album } from "./insideAlbum";
import { cupboards } from "./insideCabinet";
import type { Steam } from "./insideSteam";
import { courtyard } from "./insideYard";
import type { Play } from "./play";

const timber = 0x603c28;
const brass = 0xb18049;
const jade = 0x467062;
const cotton = 0xdbbf8d;

function almanac(sheet: Prints) {
  return sheet.paint(341, 466, (c) => {
    c.fillStyle = "#ddd0ab";
    c.fillRect(0, 0, 341, 466);
    c.fillStyle = "#8d3927";
    c.fillRect(0, 0, 341, 94);
    c.textAlign = "center";
    c.fillStyle = "#eac986";
    c.font = "bold 46px KaiTi";
    c.fillText("棉 川 年 历", 170, 64);
    c.fillStyle = "#503e2b";
    c.font = "32px KaiTi";
    c.fillText("农 历　腊 月", 170, 151);
    c.fillStyle = "#a83924";
    c.font = "bold 106px KaiTi";
    c.fillText("除夕", 170, 275);
    c.strokeStyle = "#91754b";
    c.lineWidth = 2;
    c.strokeRect(17, 312, 306, 129);
    c.strokeRect(25, 319, 290, 115);
    c.fillStyle = "#574225";
    c.font = "30px KaiTi";
    c.fillText("一 家 人 吃 团 年 饭", 170, 387);
  });
}
function growingUp(sheet: Prints) {
  return sheet.paint(196, 671, (c) => {
    c.fillStyle = "#987145";
    c.fillRect(0, 0, 196, 671);
    c.fillStyle = "#63452b";
    c.fillRect(11, 0, 3, 671);
    for (let k = 0; k < 65; k++) c.fillRect(14, k * 10, k % 5 ? 9 : 19, 2);
    ["大一", "初三", "六年级", "一年级", "四岁"].forEach((t, i) => {
      const y = [56, 135, 234, 431, 573][i];
      c.fillStyle = i === 0 ? "#6a2017" : "#453529";
      c.fillRect(9, y, 148, 5);
      c.save();
      c.translate(39, y - 7);
      c.rotate(-0.146 + 0.07 * Math.sin(4 * i));
      c.font = "bold 29px KaiTi";
      c.fillText(t, 0, 0);
      c.restore();
    });
    c.font = "bold 31px KaiTi";
    c.fillText("小宁", 68, 643);
  });
}
function newYear(sheet: Prints, word: string) {
  return sheet.paint(378, 378, (c) => {
    c.translate(189, 189);
    c.rotate(pi * 0.25);
    c.fillStyle = "#942514";
    c.fillRect(-129, -129, 258, 258);
    c.strokeStyle = "#dda448";
    c.lineWidth = 3;
    c.strokeRect(-121, -121, 242, 242);
    c.strokeRect(-109, -109, 218, 218);
    c.fillStyle = "#edbb6b";
    for (const x of [-99, 99]) for (const y of [-99, 99]) c.fillRect(x - 9, y - 9, 18, 18);
    c.rotate(-pi * 0.25);
    c.textAlign = "center";
    c.font = "bold 156px KaiTi";
    c.fillText(word, 0, 48);
  });
}
function motto(sheet: Prints, words: string) {
  return sheet.paint(740, 223, (c) => {
    c.fillStyle = "#cdaa74";
    c.fillRect(0, 0, 740, 223);
    c.strokeStyle = "#6c4933";
    c.lineWidth = 2;
    c.strokeRect(16, 16, 708, 191);
    c.fillStyle = "#533124";
    c.font = "bold 71px KaiTi";
    c.textAlign = "center";
    c.fillText(words, 370, 111);
    c.font = "29px KaiTi";
    c.fillText("小宁　·　拍门叫我", 370, 171);
    c.fillStyle = "#982e22";
    c.fillRect(633, 124, 45, 45);
    c.fillStyle = "#e2b77e";
    c.font = "26px KaiTi";
    c.fillText("周", 655, 155);
  });
}
function lintel(sheet: Prints) {
  return sheet.paint(478, 115, (c) => {
    c.fillStyle = "#602918";
    c.fillRect(0, 0, 478, 115);
    c.strokeStyle = "#a97941";
    c.lineWidth = 3;
    c.strokeRect(10, 10, 458, 95);
    c.fillStyle = "#e3b66f";
    c.textAlign = "center";
    c.font = "bold 52px KaiTi";
    c.fillText("棉 川　·　旧 居", 239, 74);
  });
}

function picture(
  sheet: Prints,
  photo: number,
  x: number,
  h: number,
  z: number,
  w: number,
  yaw: number,
  roll = 0,
) {
  const u = Math.sin(yaw);
  const v = Math.cos(yaw);
  const height = w * 0.731;
  box(x, base + h, z, w + 0.093, height + 0.093, 0.054, timber, 2, yaw, roll);
  box(
    x + 0.03 * u,
    base + h,
    z + 0.03 * v,
    w + 0.043,
    height + 0.043,
    0.014,
    brass,
    5,
    yaw,
    roll,
  );
  sheet.add(
    photo,
    x + 0.04 * u,
    base + h,
    z + 0.04 * v,
    w,
    height,
    yaw,
    0xc9a777,
    0,
    roll,
  );
}
function snapshots(sheet: Prints, photos: number[]) {
  const home = lintel(sheet);
  const growth = growingUp(sheet);
  const calendar = almanac(sheet);
  const diamonds = [newYear(sheet, "福"), newYear(sheet, "春")];
  const words = [
    motto(sheet, "生 活 步 入 正 轨"),
    motto(sheet, "家 门 永 远 开 着"),
  ];
  for (const s of [-1, 1]) {
    const i = s < 0 ? 0 : 1;
    const x = s * 7;
    const y = base + 1.743;
    sheet.add(diamonds[i], x, y, 150.884, 1.641, 1.641, pi, 0xe6b781);
    box(x, base + 0.873, 150.849, 1.69, 0.42, 0.043, timber, 2);
    sheet.add(home, x, base + 0.873, 150.823, 1.617, 0.376, pi, 0xe0b16a);
    picture(
      sheet,
      photos[i * 2],
      x + s * 2.361,
      1.72,
      150.855,
      1.033,
      pi,
      s * 0.014,
    );
    picture(
      sheet,
      photos[i + 1],
      x - s * 2.333,
      1.69,
      150.851,
      0.761,
      pi,
      -s * 0.051,
    );
    box(x, y, 160.159, 3.144, 0.983, 0.082, timber, 2);
    sheet.add(words[i], x, y, 160.206, 3.011, 0.879, 0, 0xb7966b);
    picture(
      sheet,
      photos[i],
      x + s * 2.423,
      1.604,
      160.158,
      0.938,
      0,
      s * 0.021,
    );
    for (const side of [-1, 1]) {
      const q = x + 3.544 * side;
      for (const z of [151, 160]) box(q, base + 1.456, z, 0.098, 2.912, 0.27, timber, 2);
    }
    picture(sheet, photos[2 - i], x + s * 1.833, 1.724, 159.847, 1.631, pi);
    picture(sheet, photos[1 + i], x + s * 1.693, 1.722, 151.157, 1.489, 0);
    for (const z of [152.997, 158.571]) {
      for (let k = 0; k < 2; k++) box(
          x - 0.161 * s,
          base + 1.218,
          z + 0.1 * k,
          0.072,
          0.149,
          0.087,
          k ? 0x957f5b : cotton,
        );
    }
    if (s < 0) box(x - 0.133 * s, base + 2.017, 152.983, 0.029, 1.748, 0.019, timber);
    box(x, base + 2.834, 155.506, 0.282, 0.124, 9.063, timber, 2);
  }
  picture(sheet, photos[0], -5.327, 1.887, 159.836, 1.837, pi);
  picture(sheet, photos[2], -5.419, 1.742, 151.149, 1.506, 0);
  box(4.269, base + 1.35, 151.157, 0.316, 1.434, 0.055, timber, 2);
  sheet.add(growth, 4.269, base + 1.348, 151.188, 0.29, 1.397, 0, 0xd8b887);
  box(5.75, base + 1.706, 151.146, 0.743, 0.968, 0.071, 0x905734, 2);
  sheet.add(calendar, 5.75, base + 1.705, 151.185, 0.689, 0.934, 0, 0xbfb08d);
  box(5.75, base + 2.17, 151.194, 0.719, 0.048, 0.034, brass);
  pool(-5.369, base + 2.47, 159.206, 0xffc887, 1.513, 3.03);
  pool(5.126, base + 2.217, 151.91, 0xffb779, 1.122, 2.981);
}

function familyClock(sheet: Prints) {
  const dial = sheet.paint(354, 354, (c) => {
    c.translate(177, 177);
    c.fillStyle = "#d2c092";
    c.beginPath();
    c.arc(0, 0, 174, 0, tau);
    c.fill();
    c.fillStyle = "#3d342d";
    c.font = "bold 33px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 60; i++) {
      const a = (tau * i) / 60;
      c.save();
      c.rotate(a);
      c.fillRect(i % 5 ? -1 : -3, -161, i % 5 ? 2 : 6, i % 5 ? 7 : 14);
      c.restore();
      if (i % 5 === 0) c.fillText(String(i / 5 || 12), 122 * Math.sin(a), -122 * Math.cos(a));
    }
    c.save();
    c.rotate((tau * 6.7) / 12);
    c.fillRect(-5, -89, 10, 106);
    c.restore();
    c.save();
    c.rotate(tau * 0.7);
    c.fillRect(-3, -129, 6, 147);
    c.restore();
    c.fillStyle = "#883b27";
    c.beginPath();
    c.arc(0, 0, 11, 0, tau);
    c.fill();
  });
  const x = 5.116;
  const y = base + 1.903;
  tube(x, y, 159.898, x, y, 159.805, 0.413, timber);
  tube(x, y, 159.831, x, y, 159.783, 0.386, brass);
  sheet.add(dial, x, y, 159.778, 0.752, 0.752, pi, 0xc5a87a);
  const hand = new T.Mesh(
    new T.BoxGeometry(0.009, 0.372, 0.007).translate(0, 0.121, 0),
    bright(0x78231a),
  );
  hand.position.set(x, y, 159.768);
  scene.add(hand);
  return (t: number) => {
    hand.rotation.z = (tau * Math.floor(t % 60)) / 60;
  };
}

function wallFan() {
  const x = -6.762;
  const y = base + 2.063;
  const z = 152.168;
  const r = 0.32;
  tube(x - 0.146, y, z, x, y, z, 0.113, jade);
  tube(x + 0.02, y, z, x + 0.072, y, z, 0.063, cotton);
  for (const radius of [r, r * 0.754, r * 0.449]) {
    fixed(
      new T.TorusGeometry(radius, 0.005, 4, 29)
        .rotateY(half)
        .translate(x + 0.071, y, z),
      0x67756d,
      5,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    tube(
      x + 0.074,
      y,
      z,
      x + 0.074,
      y + Math.sin(a) * r,
      z + Math.cos(a) * r,
      0.004,
      0x7d867c,
    );
  }
  const blade = new T.SphereGeometry(0.5, 10, 6)
    .scale(0.014, 0.128, 0.263)
    .rotateX(0.812)
    .translate(0, 0, 0.179);
  const rotor = new T.InstancedMesh(blade, bright(0x548074), 3);
  const m = new T.Matrix4();
  rotor.boundingSphere = new T.Sphere(new T.Vector3(x + 0.024, y, z), 0.37);
  scene.add(rotor);
  return (t: number) => {
    for (let i = 0; i < 3; i++) {
      const turn = t * 2.381 + 0.211 * Math.sin(t * 0.719) + (i * tau) / 3;
      rotor.setMatrixAt(i, m.makeRotationX(turn).setPosition(x + 0.024, y, z));
    }
    rotor.instanceMatrix.needsUpdate = true;
  };
}

export function oldApartment(steam: Steam) {
  const sheet = new Prints(4, 4, 416, 319);
  const photos = album(sheet);
  const tape = cupboards(sheet, photos, steam);
  const sky = courtyard();
  snapshots(sheet, photos);
  // The smaller frame only changes when a parent received the drawing.
  // The page itself shares its texture with the foyer and the dinner.
  const page = new T.Mesh(
    new T.PlaneGeometry(0.763, 0.557),
    new T.MeshBasicMaterial({ map: familyPage(), color: 0xf5d6a0 }),
  );
  page.visible = false;
  scene.add(page);
  const second = familyClock(sheet);
  const fan = wallFan();
  sheet.mount();
  return (p: Play) => {
    if (p.z < 117 || p.x > 44) return;
    const parent = pictureAtHome(p.side.visit);
    page.visible = !!parent;
    if (parent) {
      const s = parent === "爸" ? 1 : -1;
      page.position.set(s * 4.667, base + 1.69, 150.805);
      page.rotation.set(0, pi, -s * 0.051, "YXZ");
    }
    tape(p);
    sky(p);
    second(p.clock);
    fan(p.clock);
  };
}
