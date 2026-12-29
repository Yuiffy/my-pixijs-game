import * as T from "three";
import { streamedPicture } from "./streamedPicture";
import { paint, pi, plane, scene } from "./art";
import { clamp, block } from "./plan";
import { easel } from "./insideVisit";
import { base } from "./insideCraft";
import { contact } from "./insideShade";
import { furnishing } from "./reunionFurniture";
import { counterfoil } from "./dateTicketsPaper";
import { prop } from "./dawnHands";
import type { Play } from "./play";

function reply() {
  return paint(590, 471, (c, w, h) => {
    c.fillStyle = "#edd9af";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b69971";
    c.lineWidth = 3;
    c.strokeRect(16, 16, w - 32, h - 32);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#c8ae81";
      c.fillRect(38, 171 + i * 85, w - 76, 2);
    }
    c.textAlign = "center";
    c.fillStyle = "#483025";
    c.font = "bold 40px SimSun";
    c.fillText("西 堤 街 坊 放 映 组", w / 2, 79);
    c.font = "30px Microsoft YaHei";
    c.fillText("值 班 表　   /　   周 六", w / 2, 139);
    c.textAlign = "left";
    c.fillStyle = "#2f3e44";
    c.font = "bold 46px KaiTi, SimSun";
    c.fillText("19:30　 《过江》", 57, 235);
    c.fillText("放映员　 周宁", 57, 318);
    c.font = "38px KaiTi, SimSun";
    c.fillText("来早的搭把手！", 57, 398);
    c.translate(474, 354);
    c.rotate(-0.18);
    c.strokeStyle = "#bb3725";
    c.fillStyle = "#b03e26";
    c.lineWidth = 6;
    c.strokeRect(-74, -43, 148, 86);
    c.font = "bold 50px KaiTi, SimSun";
    c.textAlign = "center";
    c.fillText("礼到", 0, 15);
  });
}

// When a copy was made on Saturday, the photographer has the duty
// roster. Only the arranged photograph is displayed in the hall.
export function guestPortrait() {
  const { x, z, yaw } = easel;
  const stand = new T.Group();
  const frame = new T.Group();
  stand.position.set(x, base, z);
  stand.rotation.y = yaw;
  frame.position.y = 1.355;
  stand.add(frame);
  scene.add(stand);
  block(x - 0.447, x + 0.447, z - 0.308, z + 0.308, 1.865);
  contact(x, base + 0.025, z, 2.44, 1.423, 0.63, yaw);
  const brass = 0xdcaa66;
  const mahogany = 0x812e17;
  const body = furnishing(1.13);
  const rim = furnishing(1.24);
  body.cuboid(0, 0.058, 0, 1.237, 0.097, 0.554, 0x381a12, 0.026);
  body.cuboid(0, 0.111, 0, 1.074, 0.027, 0.436, 0x733b26, 0.011);
  body.cuboid(0, 0.116, 0.231, 0.985, 0.008, 0.012, 0xbd753a);
  body.cuboid(0, 0.662, 0, 1.19, 0.046, 0.116, mahogany, 0.014);
  for (const s of [-1, 1]) {
    body.disk(s * 0.577, 1.017, 0, 0.038, 1.859, 0x85341f);
    body.disk(s * 0.577, 1.353, 0, 0.049, 0.134, brass);
    body.cuboid(s * 0.552, 1.356, 0, 0.108, 0.025, 0.026, 0xe3ab72);
    body.shape(s * 0.577, 1.966, 0, 0.112, 0.123, 0.112, brass);
    body.disk(s * 0.577, 1.889, 0, 0.05, 0.036, brass);
    for (let i = 0; i < 6; i++) {
      const t = (pi * i) / 3;
      body.shape(s * 0.577 + 0.07 * Math.cos(t), 1.821 + 0.056 * Math.sin(t), 0.047, 0.113, 0.097, 0.102, i % 2 ? 0xb32e1f : 0xe1452f);
    }
    body.shape(s * 0.577, 1.826, 0.103, 0.097, 0.086, 0.054, 0xd59a43);
    for (const side of [-1, 1]) {
      body.cuboid(s * 0.577 + 0.049 * side, 1.631, 0.062, 0.048, 0.331, 0.008, 0xb61b19, 0, 0, 0, side * 0.228);
    }
  }
  rim.cuboid(0, 0, 0, 1.061, 0.907, 0.058, mahogany, 0.02);
  rim.cuboid(0, 0, 0, 1.025, 0.868, 0.062, brass, 0.016);
  rim.cuboid(0, 0, 0, 0.999, 0.844, 0.064, 0x74201a);
  stand.add(prop(body));
  frame.add(prop(rim));
  const picture = document.getElementById("wedding") as HTMLImageElement;
  const wedding = picture.complete && picture.naturalWidth ? new T.Texture(picture) : streamedPicture(picture.src);
  wedding.colorSpace = T.SRGBColorSpace;
  if (wedding.image) wedding.needsUpdate = true;
  const photo = new T.MeshBasicMaterial({ map: wedding, color: 0xffd6a4 });
  plane(photo, 0, 0.078, 0.036, 0.952, 0.634, 0, 0, 0, frame);
  // A thin reflection crosses the emulsion, without lighting the room or
  // exposing the photograph the player left upstairs.
  const streak = paint(128, 64, (c, w, h) => {
    const band = c.createLinearGradient(0, 0, w, h * 0.57);
    band.addColorStop(0.29, "#ffd7a000");
    band.addColorStop(0.46, "#ffddac61");
    band.addColorStop(0.49, "#fffae0dc");
    band.addColorStop(0.53, "#ffeac279");
    band.addColorStop(0.64, "#ffdfbc00");
    c.fillStyle = band;
    c.fillRect(0, 0, w, h);
  });
  const sheen = new T.MeshBasicMaterial({ map: streak, transparent: true, depthWrite: false });
  const reflection = plane(sheen, 0, 0.078, 0.038, 0.952, 0.634, 0, 0, 0, frame);
  const title = paint(710, 104, (c, w, h) => {
    c.fillStyle = "#862019";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffdb9f";
    c.textAlign = "center";
    c.font = "bold 56px KaiTi, SimSun";
    c.fillText("周府喜宴　·　恭候光临", w / 2, 72);
  });
  plane(new T.MeshBasicMaterial({ map: title }), 0, -0.327, 0.035, 0.951, 0.141, 0, 0, 0, frame);
  const stub = new T.MeshBasicMaterial({ map: paint(300, 130, counterfoil), alphaTest: 0.46 });
  const ticket = plane(stub, -0.364, -0.183, 0.04, 0.215, 0.093, 0, -0.105, 0, frame);
  const roster = plane(new T.MeshBasicMaterial({ map: reply() }), 0, 0, -0.036, 0.957, 0.779, pi, pi, 0, frame);
  return (p: Play) => {
    const { visit } = p.side;
    const turned = visit.excused;
    const t = clamp(1 - visit.turning);
    frame.rotation.x = turned ? pi * t * t * (3 - 2 * t) : 0;
    const { glint } = visit;
    reflection.visible = glint > 0;
    sheen.opacity = glint;
    streak.offset.x = visit.paperEcho - 0.92;
    frame.rotation.x -= glint * 0.043;
    // It is a real piece of paper. Picking up a cup or stepping out of
    // range should not make it blink on and off.
    ticket.visible = p.keptPrint && (turned || (!visit.covers(1, 1) && !p.echoes.open[1]));
    roster.visible = turned;
  };
}
