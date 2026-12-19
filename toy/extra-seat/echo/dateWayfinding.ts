import * as T from "three";
import { paint, pi } from "./art";
import { Kit, metal, palette as p } from "./dateKit";
import { riverX } from "./datePlan";

const amber = "#ffdc92";
const green = "#acffda";
const half = pi * 0.5;

function queueNumber(number: number) {
  return paint(256, 302, (c) => {
    c.translate(128, 185);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.arc(0, 0, 96, 0, pi * 2);
    c.fillStyle = "#281b0bc2";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = amber;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 82, 0, 2 * pi);
    c.lineWidth = 2;
    c.strokeStyle = "#ffedbf9f";
    c.stroke();
    c.fillStyle = amber;
    c.font = "bold 109px Georgia";
    c.textAlign = "center";
    c.fillText(`0${number}`, 0, 34);
    c.shadowColor = "#452209";
    c.shadowBlur = 11;
    c.strokeStyle = amber;
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(-71, -121);
    c.lineTo(0, -162);
    c.lineTo(71, -121);
    c.stroke();
  });
}

// Amber labels identify a reservation. Only the illuminated green
// chevrons and exits remain after a meeting turns into a pursuit.
function approach(k: Kit, cafe: boolean) {
  const lap = cafe ? 1 : 2;
  const sign = k.sign(
    riverX,
    2.916,
    14.512,
    3.36,
    0.631,
    pi,
    cafe ? "←　未晚咖啡" : "木棉花房　→",
    cafe ? "02　／　吧 台 边" : "03　／　花 墙 旁",
    "#492f21",
    amber,
  );
  const way = cafe ? 1 : -1;
  const mark = queueNumber(lap + 1);
  const decals = [sign];
  function disk(x: number, z: number, heading: number) {
    const print = k.board(riverX + x, 0.032, z, 1.009, 1.189, 0, mark, true);
    print.rotation.set(-half, heading + pi, 0, "YXZ");
    print.renderOrder = 4;
    decals.push(print);
  }
  disk(0, 12.732, way * half);
  disk(6.838 * way, 13.976, way * half);
  disk(11.5 * way, 13.863, 0);
  disk(11.5 * way, cafe ? 16.773 : 19.351, 0);
  k.actions.push((_time, _dt, round, chase, kind, open) => {
    const visible = round === lap && !chase && !kind && !open;
    for (const object of decals) object.visible = visible;
  });
}

function meetingBoard(k: Kit, cafe: boolean) {
  const lap = cafe ? 1 : 2;
  const x = riverX + (cafe ? 11.5 : -11.5);
  const z = cafe ? 23.447 : 26.791;
  const y = 2.639;
  const wood = cafe ? "#153a36" : "#631f2a";
  const text = cafe ? "未 晚　 /　 取 餐" : "木 棉　 /　 取 花";
  k.box(x, y, z, 2.87, 0.624, 0.101, p.charcoal, metal);
  k.box(x, y + 0.309, z, 2.898, 0.038, 0.155, p.brass, metal);
  k.box(x, y - 0.313, z, 2.883, 0.043, 0.126, p.brass, metal);
  for (const side of [-1, 1]) {
    k.pipe(x + side * 1.09, y + 0.296, z, x + side * 1.09, 3.828, z, 0.019, p.iron);
    k.pipe(x + side * 1.09, 3.733, z, x + side * 1.09, 3.797, z, 0.047, p.brass);
  }
  const led = new T.Mesh(
    new T.BoxGeometry(2.734, 0.024, 0.036),
    new T.MeshBasicMaterial({ color: 0xffbd60 }),
  );
  led.position.set(x, y - 0.307, z - 0.069);
  k.root.add(led);
  const ordinary = k.sign(
    x,
    y,
    z - 0.056,
    2.751,
    0.535,
    pi,
    text,
    cafe ? "PICK UP" : "FLORAL STUDIO",
    wood,
    amber,
  );
  const reserved = k.sign(
    x,
    y,
    z - 0.056,
    2.751,
    0.535,
    pi,
    cafe ? "02　吧台边" : "03　花墙旁",
    "周 先 生　／　留 座",
    wood,
    amber,
  );
  const rush = k.sign(
    x,
    y,
    z - 0.056,
    2.751,
    0.535,
    pi,
    cafe ? "←　室外连廊" : "←　中庭水幕",
    "南 出 口　／　EXIT",
    "#0d473b",
    green,
    false,
    true,
  );
  // The side door sits in the existing lintel, clear of the main path.
  const side = k.sign(
    riverX + (cafe ? 16.369 : -6.631),
    2.733,
    23.5,
    2.623,
    0.46,
    -half,
    cafe ? "↑　室外连廊" : "↑　中庭水幕",
    "南 出 口　／　EXIT",
    "#0d473b",
    green,
    false,
    true,
  );
  k.actions.push((time, _dt, round, chase, kind, open) => {
    const selected = round === lap;
    const wait = selected && !chase && !kind && !open;
    const running = selected && chase && !kind;
    ordinary.visible = !wait && !running;
    reserved.visible = wait;
    rush.visible = running;
    side.visible = running;
    led.visible = wait || running;
    led.material.color
      .setHex(running ? 0x71ffd1 : 0xffbb62)
      .multiplyScalar(0.87 + 0.13 * Math.cos(time * (running ? 5.7 : 1.887)));
  });
}

export function venueGuide(k: Kit) {
  for (const cafe of [true, false]) {
    approach(k, cafe);
    meetingBoard(k, cafe);
  }
}
