import * as T from "three";
import { ownResources } from "./firstFrame";
import { F, StudioBuild, half, pi, print, tau } from "./studioBuild";
import { walnut, brass, dark } from "./coffeeTable";

type Ctx = CanvasRenderingContext2D;
const leaf = "#225343";

const paper = "#f1e4c1";

function patina(c: Ctx, w: number, h: number) {
  for (let i = 1; i < 2800; i++) {
    c.fillStyle = i % 3 ? "#5f2f151a" : "#ebf0de1c";
    const a = (i * 37.64) % w;
    const b = (i * 85.66) % h;
    c.fillRect(a, b, 1.3 + (i % 4), 1 + (i % 2));
  }
}

function blossom(c: Ctx, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (let ring = 0; ring < 3; ring++) {
    const k = 1 - ring * 0.25;
    for (let j = 0; j < 7; j++) {
      c.rotate(tau / 7 + 0.062);
      c.fillStyle = ["#8e3027", "#cf4730", "#ed7555"][ring];
      c.beginPath();
      c.ellipse(0.08, -0.57 * k, 0.439 * k, 0.533 * k, 0.32, 0, tau);
      c.fill();
      c.strokeStyle = "#faad6973";
      c.lineWidth = 0.014;
      c.stroke();
    }
  }
  for (let i = 0; i < 17; i++) {
    c.rotate(2.415);
    c.fillStyle = i % 3 ? "#ffd15e" : "#ffeabd";
    c.beginPath();
    c.arc(0.016 * i, 0, 0.043, 0, tau);
    c.fill();
  }
  c.restore();
}

function menu() {
  return print(1344, 548, (c, w, h) => {
    c.fillStyle = "#123e32";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#c7ae76";
    c.lineWidth = 4;
    c.strokeRect(11, 11, w - 22, h - 22);
    c.lineWidth = 2;
    c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = "#edc788";
    c.textAlign = "center";
    c.font = "bold 108px KaiTi, serif";
    c.fillText("山 茶 冰 室", w / 2, 147);
    for (const s of [-1, 1]) {
      const u = w / 2 + s * 436;
      c.fillRect(u - 107, 95, 214, 3);
      blossom(c, u, 96, 42);
    }
    const names = ["热美式", "鸳鸯", "冻柠茶", "菠萝包"];
    const prices = ["15", "18", "12", "8"];
    c.textAlign = "left";
    for (let i = 0; i < 4; i++) {
      const left = 60 + (i % 2) * 637;
      const y = 205 + Math.floor(i / 2) * 156;
      c.fillStyle = "#142421";
      c.fillRect(left + 4, y + 7, 584, 126);
      c.fillStyle = "#d6be90";
      c.fillRect(left, y, 584, 126);
      c.fillStyle = "#ebe2c1";
      c.fillRect(left + 4, y + 4, 576, 117);
      c.fillStyle = "#264737";
      c.font = "bold 82px Microsoft YaHei,sans-serif";
      c.fillText(names[i], left + 33, y + 93);
      c.fillStyle = "#a13021";
      c.font = "bold 97px Georgia,serif";
      c.fillText(prices[i], left + 435, y + 96);
      for (let j = 0; j < 4; j++) c.fillRect(left + 330 + j * 19, y + 77, 6, 6);
      for (const x of [left + 14, left + 570]) {
        c.fillStyle = "#997244";
        c.beginPath();
        c.arc(x, y + 63, 5, 0, tau);
        c.fill();
      }
    }
    patina(c, w, h);
  });
}

function wallClock(b: StudioBuild) {
  const x = 2.47;
  const y = 2.41;
  const z = 7.789;
  b.cyl(x, y, z + 0.064, 0.361, 0.122, dark, F.wood, 0, half);
  b.cyl(x, y, z, 0.342, 0.043, brass, F.metal, 0, half);
  const face = (minute: number) => print(446, 446, (c, w, h) => {
      c.fillStyle = "#9b6b2c";
      c.fillRect(0, 0, w, h);
      c.translate(w * 0.5, h * 0.5);
      c.fillStyle = paper;
      c.beginPath();
      c.arc(0, 0, 218, 0, tau);
      c.fill();
      c.font = "bold 49px Georgia,serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#302019";
      for (let i = 0; i < 60; i++) {
        const a = (i * tau) / 60;
        c.save();
        c.rotate(a);
        c.fillRect(-1.7, -211, 3.4, i % 5 ? 9 : 19);
        c.restore();
        if (i % 5 === 0) c.fillText(String(i === 0 ? 12 : i / 5), Math.sin(a) * 162, -Math.cos(a) * 162);
      }
      c.font = "22px KaiTi,serif";
      c.fillText("廣州", 0, -75);
      for (const [angle, len, width] of [
        [(9 + minute / 60) / 12, 102, 17],
        [minute / 60, 161, 10],
      ]) {
        c.save();
        c.rotate(angle * tau);
        c.fillRect(-width / 2, -len, width, len + 20);
        c.restore();
      }
    });
  const first = face(27);
  const secondVisit = face(12);
  const dial = new T.Mesh(
    new T.CircleGeometry(0.328, 64),
    new T.MeshBasicMaterial({ map: first, color: 0xf5dfb7 }),
  );
  ownResources(dial, first, secondVisit);
  dial.position.set(x, y, z - 0.024);
  dial.rotation.y = pi;
  b.scene.add(dial);
  b.rim(x, y, z - 0.031, 0.693, 0.693, 0xc49e5d, F.metal);
  b.cyl(x, y, z - 0.062, 0.014, 0.011, brass, F.metal, 0, half);
  const hands = new T.Group();
  const second = new T.Mesh(
    new T.BoxGeometry(0.005, 0.314, 0.005),
    new T.MeshBasicMaterial({ color: 0xb14224 }),
  );
  second.position.y = 0.12;
  hands.add(second);
  hands.position.set(x, y, z - 0.042);
  b.scene.add(hands);
  return (t: number, nextWeek: boolean) => {
    dial.material.map = nextWeek ? secondVisit : first;
    const s = t % 1;
    hands.rotation.z =
      ((8 + Math.floor(t) + Math.min(1, s * 7) + 0.083 * Math.sin(s * 35) * Math.exp(-s * 9)) * tau) / 60;
  };
}

function lithograph(c: Ctx, w: number, h: number, tea: boolean) {
  c.fillStyle = tea ? "#e6c489" : "#ded0ac";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = tea ? "#b7462c" : leaf;
  c.lineWidth = 8;
  c.strokeRect(19, 19, w - 38, h - 38);
  c.fillStyle = tea ? "#a23a28" : leaf;
  c.font = "bold 90px KaiTi, serif";
  c.textAlign = "center";
  c.fillText(tea ? "鮮 檸 茶" : "炭 燒 咖 啡", w / 2, 128);
  c.beginPath();
  c.arc(w / 2, 408, 216, 0, tau);
  c.fill();
  c.save();
  c.translate(w / 2, 406);
  for (let j = 0; j < 20; j++) {
    c.rotate(tau / 20);
    c.fillStyle = "#fffff222";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-12, 215);
    c.lineTo(12, 215);
    c.fill();
  }
  if (tea) {
    c.strokeStyle = "#d8eedc";
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(0, 9);
    c.lineTo(38, -167);
    c.lineTo(133, -209);
    c.stroke();
    c.fillStyle = "#f5dec4";
    c.beginPath();
    c.moveTo(-102, -113);
    c.lineTo(-79, 168);
    c.lineTo(77, 168);
    c.lineTo(104, -113);
    c.fill();
    c.fillStyle = "#b15a12";
    c.beginPath();
    c.moveTo(-88, -82);
    c.lineTo(-66, 145);
    c.lineTo(66, 145);
    c.lineTo(88, -82);
    c.fill();
    for (let i = -1; i <= 1; i++) {
      c.save();
      c.translate(-14 * i, i * 53 + 17);
      c.rotate(0.32 * i + 0.46);
      c.fillStyle = "#ecbf31";
      c.strokeStyle = "#f9e9bc";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(0, 0, 52, 0, tau);
      c.fill();
      c.stroke();
      for (let j = 0; j < 8; j++) {
        c.rotate(tau / 8);
        c.fillStyle = "#f7e59e";
        c.fillRect(-1, 0, 2, 45);
      }
      c.restore();
    }
    c.fillStyle = "#ffffff96";
    c.fillRect(-62, -90, 8, 220);
  } else {
    c.strokeStyle = "#d9bd85";
    c.lineWidth = 12;
    for (const a of [-42, 17, 83]) {
      c.beginPath();
      c.moveTo(a, -52);
      c.bezierCurveTo(a + 45, -96, a - 55, -126, a, -179);
      c.stroke();
    }
    c.fillStyle = "#cbb17a";
    c.beginPath();
    c.ellipse(0, 118, 185, 47, 0, 0, tau);
    c.fill();
    c.strokeStyle = paper;
    c.lineWidth = 23;
    c.beginPath();
    c.ellipse(-116, 15, 52, 47, 0, 0, tau);
    c.stroke();
    c.fillStyle = paper;
    c.beginPath();
    c.moveTo(-136, -41);
    c.quadraticCurveTo(-116, 137, 0, 126);
    c.quadraticCurveTo(117, 130, 136, -41);
    c.fill();
    c.beginPath();
    c.ellipse(0, -41, 136, 47, 0, 0, tau);
    c.fill();
    c.fillStyle = "#492419";
    c.beginPath();
    c.ellipse(0, -39, 122, 32, 0, 0, tau);
    c.fill();
    blossom(c, 0, 55, 39);
  }
  c.restore();
  c.fillStyle = tea ? "#963625" : leaf;
  c.font = "37px Microsoft YaHei";
  c.fillText(tea ? "手 打 香 水 檸 檬" : "每 日 現 磨", w / 2, 703);
  patina(c, w, h);
}

export function paintedSigns(b: StudioBuild) {
  b.box(0, 2.358, 7.898, 3.227, 1.342, 0.155, walnut, F.wood);
  b.box(0, 2.358, 7.799, 3.159, 1.28, 0.047, brass, F.metal);
  b.panel(menu(), 0, 2.358, 7.774, 3.108, 1.236, pi, 0xffefcb);
  for (const s of [-1, 1]) {
    const y = 2.182;
    const x = s * 6.932;
    const yaw = -s * half;
    const poster = print(528, 768, (c, w, h) => lithograph(c, w, h, s < 0));
    b.box(x, y, 4.015, 0.123, 1.615, 1.144, dark, F.wood);
    b.box(x - 0.061 * s, y, 4.015, 0.017, 1.519, 1.06, brass, F.metal);
    b.panel(poster, x - 0.073 * s, y, 4.015, 1.029, 1.489, yaw, 0xe3cda9);
  }
  return wallClock(b);
}
