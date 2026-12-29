import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint } from "./art";
import { ownResources, releaseRoom } from "./firstFrame";
import { clamp } from "./plan";
import type { FamilyYears } from "./pressureYears";

import { skylineTexture } from "./streamedPicture";

// All fixed trim in a carriage or platform section uses one vertex-colour
// buffer. The outside passes at several real depths behind the glass.
function fittings(root: T.Object3D) {
  const shapes: T.BufferGeometry[] = [];
  function solid(geo: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    geo.translate(x, y, z);
    const { normal } = geo.attributes;
    const tint = new T.Color(color);
    const light = new T.BufferAttribute(new Float32Array(normal.count * 3), 3);
    for (let i = 0; i < light.count; i++) {
      const face = normal.getY(i) * 0.33 + normal.getZ(i) * 0.19 - normal.getX(i) * 0.27;
      const k = Math.max(0.12, 0.66 + face);
      light.setXYZ(i, k * tint.r, k * tint.g, k * tint.b);
    }
    geo.setAttribute("color", light);
    shapes.push(geo);
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    solid(new T.BoxGeometry(w, h, d), color, x, y, z);
  }
  function finish() {
    const geometry = mergeGeometries(shapes);
    root.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true })));
    shapes.forEach(g => g.dispose());
  }
  return { solid, box, finish };
}

function panel(parent: T.Object3D, map: T.Texture, x: number, y: number, z: number, width: number, height: number) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function slip(year: number, back = false) {
  return paint(800, 398, (c, w, h) => {
    c.fillStyle = "#d3e2dd";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#67989537";
    for (let i = -40; i < 80; i++) {
      c.beginPath();
      c.moveTo(0, i * 8);
      c.bezierCurveTo(300, i * 8 + 130, 490, i * 8 - 165, w, i * 8 + 15);
      c.stroke();
    }
    c.fillStyle = "#a64225";
    c.font = "bold 34px Consolas";
    c.fillText(back ? "S 060 203" : year ? "S 031 510" : "S 281 014", 32, 51);
    c.fillStyle = "#183137";
    c.textAlign = "right";
    c.font = "25px Microsoft YaHei";
    c.fillText(back ? "06 车　03 F 号" : year ? "07 车　08 A 号" : "03 车　11 F 号", w - 33, 51);
    c.textAlign = "center";
    c.font = "bold 66px SimSun";
    c.fillText(back ? "棉川南" : "广州南", 166, 149);
    c.fillText(back ? "广州南" : "棉川南", 625, 149);
    c.font = "30px Consolas";
    c.fillText(back ? "MIANCHUANNAN" : "GUANGZHOUNAN", 166, 188);
    c.fillText(back ? "GUANGZHOUNAN" : "MIANCHUANNAN", 625, 188);
    c.font = "bold 42px Consolas";
    c.fillText(back ? (year ? "D 118" : "D 326") : year ? "D 117" : "D 325", 396, 118);
    c.fillRect(312, 140, 167, 4);
    c.beginPath(); c.moveTo(454, 126); c.lineTo(481, 141); c.lineTo(452, 141); c.fill();
    c.textAlign = "left";
    c.font = "32px Microsoft YaHei";
    const date = back ? (year ? "正月初四　12:42" : "正月初一　11:48") : year ? "正月初三　15:26" : "除夕　14:33";
    c.fillText(`${date} 开`, 49, 246);
    c.fillText("周 宁　　　二等座", 468, 246);
    c.fillStyle = "#799f974f"; c.fillRect(0, 274, w, 85);
    c.fillStyle = "#284142";
    c.font = "25px Microsoft YaHei";
    c.fillText(back ? "正月返程　·　靠窗" : year ? "换乘　·　棠下站　→　广州南" : "候补兑现　·　靠窗", 48, 324);
    for (let i = 0; i < 62; i++) c.fillRect(502 + i * 4, 291, 1 + ((i * i) % 3), 49);
    c.font = "19px Consolas";
    c.fillText("GZ  00203     4401************19", 48, 387);
    c.strokeStyle = "#a635257d"; c.lineWidth = 4;
    c.beginPath(); c.ellipse(364, 257, 85, 48, -0.26, 0, Math.PI * 2); c.stroke();
    c.translate(366, 260); c.rotate(-0.26); c.textAlign = "center";
    c.font = "bold 30px SimSun"; c.fillStyle = "#a63525ba"; c.fillText("已 检", 0, 9);
  });
}

// On the reverse shot there is something new next to the ticket. It
// belongs to this particular departure, never to a later playthrough.
function keepsake(a: FamilyYears) {
  return paint(384, 526, (c, w, h) => {
    const busy = a.closing === "work";
    const clinic = a.year && a.resolved;
    if (!a.year) {
      c.fillStyle = "#162124";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#293e40";
      c.fillRect(12, 15, w - 24, h - 34);
      c.fillStyle = "#071a19";
      c.fillRect(141, 27, 102, 9);
      c.fillStyle = "#a8bdb6";
      c.textAlign = "center";
      c.font = "32px Microsoft YaHei";
      c.fillText(a.resolved ? "08:13" : busy ? "03:14" : "10:08", 192, 107);
      c.fillStyle = "#fcf8e9";
      c.font = "bold 46px SimSun";
      c.fillText(a.resolved ? "新的朋友" : busy ? "设计部" : "二姨", 192, 193);
      c.fillStyle = "#a6d7ba";
      c.fillRect(46, 243, 292, 162);
      c.fillStyle = "#15352f";
      c.font = "bold 31px Microsoft YaHei";
      if (a.resolved) {
        c.fillText("今天终于能", 192, 291);
        c.fillText("睡个懒觉。", 192, 336);
        c.fillText("谢谢你。", 192, 381);
      } else {
        c.fillText(busy ? "第九版" : "人家在等你", 192, 307);
        c.fillText(busy ? "已收到" : "快接电话", 192, 361);
      }
      c.fillStyle = "#718780";
      c.fillRect(116, 481, 152, 4);
    } else {
      c.fillStyle = clinic ? "#efe4cc" : "#225353";
      c.fillRect(0, 0, w, h);
      c.textAlign = "center";
      c.strokeStyle = clinic ? "#a4815c" : "#ddb174";
      c.lineWidth = 5; c.strokeRect(18, 21, w - 36, h - 43);
      c.fillStyle = clinic ? "#304747" : "#f2d09b";
      c.font = "bold 50px SimSun";
      c.fillText(clinic ? "棉川口腔" : "云 岸 里", 192, 108);
      c.fillRect(58, 145, 268, 4);
      c.font = "bold 64px SimSun";
      c.fillText(clinic ? "复 诊" : "1804", 192, 263);
      c.font = "bold 37px Microsoft YaHei";
      c.fillText(clinic ? a.clinicSlip : "样板间开放", 192, 357);
      c.fillStyle = clinic ? "#af4532" : "#d3b684";
      c.font = "bold 34px SimSun";
      c.fillText(clinic ? "已 缴 费" : "恭迎品鉴", 192, 438);
    }
  });
}

function carriage(scene: T.Scene) {
  const { box, solid, finish } = fittings(scene);
  for (const side of [-1, 1]) {
    box(1.235 * side, 1.2, 0, 0.88, 2.43, 0.135, 0x817c68);
    for (const [v, c] of [[0.802, 0x262825], [0.826, 0x8d856b], [0.844, 0xc8bea5]]) {
      box(v * side, 1.303, 0.078, 0.023, 0.81, 0.056, c);
    }
    for (let i = 0; i < 16; i++) {
      const k = i * 0.021;
      const cloth = [0x745b49, 0x594539, 0x8a7053, 0x463d33][i % 4];
      box((0.748 + k) * side, 1.32, 0.148 + 0.014 * Math.sin(1.45 * i), 0.022, 0.879, 0.036, cloth);
    }
    box(0.919 * side, 1.144, 0.18, 0.33, 0.073, 0.025, 0x67533e);
    box(0.919 * side, 1.158, 0.193, 0.33, 0.004, 0.002, 0xc7a26b);
  }
  box(0, 0.51, 0, 3.68, 0.83, 0.132, 0x6d6d5f);
  box(0, 2.07, 0, 3.68, 0.78, 0.132, 0x928979);
  for (const y of [0.92, 1.68]) {
    box(0, y, 0.057, 1.69, 0.062, 0.05, 0x282824);
    box(0, y + (y < 1 ? -0.018 : 0.018), 0.105, 1.69, 0.047, 0.036, 0x9e947e);
  }
  box(0, 0.862, 0.129, 1.72, 0.054, 0.202, 0xb6aa90);
  box(0, 0.846, 0.224, 1.72, 0.008, 0.012, 0x645843);
  box(0, 0.774, 0.31, 1.07, 0.06, 0.566, 0x675444);
  box(0, 0.808, 0.31, 1.08, 0.019, 0.578, 0xbdb59e);
  // A small vacuum flask with the rim, lid, a faded band and cap grooves.
  for (const [y, r, h, c] of [[0.945, 0.068, 0.242, 0x773023], [0.829, 0.069, 0.018, 0x312e27],
    [1.06, 0.069, 0.021, 0xad9c7c], [1.101, 0.07, 0.063, 0x411f1c], [0.929, 0.069, 0.018, 0xcc9956]]) {
    solid(new T.CylinderGeometry(r, r, h, 32), c, -0.353, y, 0.244);
  }
  for (let i = 0; i < 4; i++)solid(new T.CylinderGeometry(0.071, 0.071, 0.002, 32), 0x703324, -0.353, 1.078 + 0.007 * i, 0.244);
  // The same flask makes both trips. The collar and handle stay in the
  // carriage batch, while the old piece of paper darkens between years.
  solid(new T.TorusGeometry(0.049, 0.006, 6, 20, Math.PI).scale(1.15, 0.79, 1).rotateZ(Math.PI / 2), 0x512a25, -0.417, 0.968, 0.258);
  for (const y of [0.912, 1.024]) box(-0.417, y, 0.258, 0.021, 0.017, 0.022, 0xba8b59);
  for (const [y, r, c] of [[1.132, 0.065, 0x763f30], [1.133, 0.058, 0x4b2825], [1.1337, 0.049, 0x5f2d27]]) {
    solid(new T.CylinderGeometry(r, r, 0.001, 32), c, -0.353, y, 0.244);
  }
  const tape = paint(320, 145, (c, w, h) => {
    c.fillStyle = "#e0c895";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#946438";
    c.fillRect(0, h - 9, w, 9);
    c.fillStyle = "#ecdcae";
    c.fillRect(9, 6, w - 18, h - 22);
    c.fillStyle = "#747a71";
    c.fillRect(15, 111, w - 30, 3);
    c.textAlign = "center";
    c.fillStyle = "#3c4740";
    c.font = "bold 74px KaiTi, STKaiti, SimSun, serif";
    for (const [n, character] of Array.from("趁热喝").entries()) {
      c.save();
      c.translate(80 * (1 + n), 93 + [0, 6, 2][n]);
      c.rotate([-0.048, 0.065, -0.038][n]);
      c.fillText(character, 0, 0);
      c.restore();
    }
    c.fillStyle = "#c099633f";
    for (let i = 0; i < 42; i++) c.fillRect((i * 47) % w, (i * 67) % h, 2 + (i % 16), 1 + (i % 4));
    c.fillRect(0, 23, 23, 101);
    c.fillRect(287, 15, 31, 105);
  });
  const label = new T.Mesh(
    new T.CylinderGeometry(0.0694, 0.0694, 0.051, 18, 1, true, -0.394, 1.69),
    new T.MeshBasicMaterial({ map: tape }),
  );
  label.position.set(-0.353, 0.989, 0.244);
  scene.add(label);
  box(0.063, 0.85, 0.318, 0.425, 0.062, 0.28, 0x28312e);
  box(0.063, 0.879, 0.318, 0.429, 0.008, 0.28, 0x826a47);
  // Strap and collar of a carry-on bag in the neighbouring seat.
  for (let j = 0; j < 3; j++) box(0.527, 0.905, 0.364, 0.37, 0.16 - j * 0.008, 0.25 + j * 0.01, [0x253d3d, 0x51645c, 0x304543][j]);
  box(0.526, 0.982, 0.379, 0.364, 0.013, 0.015, 0x1b2926);
  for (let i = 0; i < 52; i++) box(0.35 + 0.0069 * i, 0.989, 0.379, 0.004, 0.002, 0.009, 0x948363);
  box(0.36, 0.991, 0.382, 0.02, 0.006, 0.017, 0xd2a85d);
  box(0.36, 0.986, 0.406, 0.013, 0.004, 0.038, 0x92672f);
  for (const x of [0.417, 0.63]) {
    box(x, 0.912, 0.369, 0.04, 0.165, 0.302, 0x87775a);
    for (const edge of [-1, 1]) {
      box(x + edge * 0.015, 0.995, 0.369, 0.0025, 0.002, 0.302, 0xae9a73);
      box(x + edge * 0.022, 0.947, 0.523, 0.005, 0.032, 0.005, 0xa07949);
      box(x, 0.947 + edge * 0.014, 0.523, 0.044, 0.005, 0.005, 0xdcbb76);
    }
    box(x, 0.948, 0.524, 0.005, 0.021, 0.005, 0xba8541);
  }
  solid(new T.TorusGeometry(0.075, 0.012, 6, 32, Math.PI), 0x78654d, 0.51, 0.991, 0.367);
  finish();
  return label;
}

export function rideHome() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(51, 1, 0.024, 40);
  const view = skylineTexture("first-light.webp", "carriage");
  // This is a 3-strip atlas. Keep a little bleed margin at both seams.
  view.repeat.set(1, 0.315);
  const horizon = panel(scene, view, 0, 1.9, -19.4, 58.5, 19.5);
  const slip28 = slip(0);
  const slip30 = slip(1);
  const returns = [slip(0, true), slip(1, true)];
  ownResources(scene, slip28, slip30, ...returns);
  const reminders = new Map<string, T.Texture>();
  const detail = panel(scene, slip28, 0.271, 1.006, 0.485, 0.17, 0.233);
  detail.rotation.set(-0.64, -0.22, 0.135, "YXZ");
  const ticket = panel(scene, slip28, 0.043, 0.968, 0.374, 0.392, 0.195);
  ticket.rotation.set(-0.95, 0.097, -0.071, "YXZ");
  const label = carriage(scene);
  const poles = new T.Group();
  scene.add(poles);
  const gantry = fittings(poles);
  for (let i = -4; i <= 5; i++) {
    const x = 3.27 * i;
    gantry.box(x, 1.37, -3.4, 0.099, 3.86, 0.125, 0x4e514d);
    gantry.box(x + 0.054, 1.37, -3.4, 0.025, 3.86, 0.128, 0x959889);
    gantry.box(x + 0.124, 1.93, -3.36, 0.261, 0.45, 0.044, 0x343b39);
    gantry.box(x + 0.124, 2.04, -3.33, 0.193, 0.113, 0.02, 0xf2bc72);
  }
  for (const y of [0.24, 0.414, 2.2]) gantry.box(0, y, -2.2, 36, 0.042, 0.05, 0x515a57);
  gantry.finish();
  const near = new T.Group();
  scene.add(near);
  const guard = fittings(near);
  for (let i = -24; i < 24; i++) guard.box(i * 0.62, 0.43, -1.35, 0.032, 0.69, 0.06, 0x434948);
  guard.box(0, 0.74, -1.35, 38, 0.068, 0.1, 0x656862);
  guard.finish();
  const placard = panel(scene, paint(512, 164, (c, w, h) => {
    c.fillStyle = "#193f59"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#d0d7c2"; c.fillRect(0, 142, 512, 9);
    c.textAlign = "center"; c.font = "bold 82px Microsoft YaHei"; c.fillText("棉 川 南", 256, 89);
    c.font = "34px Consolas"; c.fillText("MIANCHUANNAN", 256, 131);
  }), 0, 1.51, -1.77, 1.32, 0.428);
  const posts = fittings(placard);
  for (const x of [-0.45, 0.45]) posts.box(x, -0.68, -0.05, 0.035, 1.45, 0.042, 0x827764);
  posts.finish();
  let onScreen = false;
  function draw(a: FamilyYears, coast = 0) {
    onScreen = true;
    const back = a.trainBack;
    const t = back ? a.interludeTime + coast : a.travel;
    const duration = back ? a.interlude : a.travelDuration;
    const u = clamp(t / duration);
    // A braking train slows both track and platform. Keep the carriage
    // rigid, with just a little suspension motion at the passenger's eye.
    const left = back ? 3.2 + 3.8 * t : duration * (1 - u) ** 2 * 1.69;
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.fov = 52 + Math.max(0, 1.4 - camera.aspect) * 12;
    camera.position.set(0.026 + 0.009 * Math.sin(2.1 * t), 1.272 + Math.sin(12.1 * t) * 0.003 * (1 - u), 1.039);
    camera.lookAt(0, 1.045 + 0.115 * clamp(u * 1.5), 0);
    label.material.color.setHex(a.year ? 0xd2b68c : 0xf1e4ca);
    detail.visible = back;
    ticket.position.x = back ? -0.051 : 0.043;
    if (back) {
      // A retry can reach the same dinner without the original reservation.
      const id = `${a.year}:${a.resolved ? (a.year ? a.clinicSlip : "done") : a.closing}`;
      if (!reminders.has(id)) {
        const reminder = keepsake(a);
        ownResources(scene, reminder);
        reminders.set(id, reminder);
      }
      detail.material.map = reminders.get(id)!;
      ticket.material.map = returns[a.year];
      camera.fov = Math.max(44, 2 * T.MathUtils.radToDeg(Math.atan(0.68 / camera.aspect)));
      camera.position.set(0.098 - 0.04 * u, 1.312 + 0.002 * Math.sin(t * 10), 1.114 - 0.031 * u);
      camera.lookAt(0.025, 0.992 + 0.032 * u, 0);
    } else ticket.material.map = a.year ? slip30 : slip28;
    camera.updateProjectionMatrix();
    view.offset.y = back ? 0.675 : a.year ? 0.009 : 0.343;
    horizon.material.color.setHex(back ? 0xdedacf : a.year ? 0xb2cdcb : 0xe0b385);
    scene.background = horizon.material.color;
    horizon.position.x = -left * 0.45;
    poles.position.x = -(left % 3.27);
    near.position.x = -(left % 0.62);
    placard.visible = !back;
    placard.position.x = 0.46 - left;
    return { scene, camera };
  }
  return Object.assign(draw, {
    rest() {
      if (!onScreen) return;
      onScreen = false;
      releaseRoom(scene);
    },
  });
}
