import * as T from "three";
import { carryOnTerrace, ownResources } from "./firstFrame";
import { queueStub } from "./clinicArt";
import { ticketHands } from "./dateTicketsHand";
import { paint, pi } from "./art";
import { clamp } from "./plan";
import { ramp } from "./walker";
import { splitOffer } from "./hoursTear";
import { costs, food, salary } from "./afterHours";
import { meetingAge } from "./beforeLin";
import type { Play } from "./play";

const ink = "#213936";
const red = "#a03822";
const serif = (n: number) => `bold ${n}px SimSun,serif`;
const book = (n: number) => `${n}px Microsoft YaHei,sans-serif`;

function pulp(c: CanvasRenderingContext2D, w: number, h: number, fill: string) {
  c.fillStyle = fill;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7500; i++) {
    const x = (i * 123.89) % w;
    const y = (i * 71.006) % h;
    c.fillStyle = i % 3 ? "#ebe2ae19" : "#5828050e";
    c.fillRect(x, y, 3.7, 1.3);
  }
  const f = c.createLinearGradient(0, 0, w, 0);
  f.addColorStop(0, "#844b2617");
  f.addColorStop(0.48, "#ffeeb515");
  f.addColorStop(0.498, "#73432815");
  f.addColorStop(0.504, "#ffffff2d");
  f.addColorStop(0.53, "#75442309");
  f.addColorStop(1, "#5a180c0d");
  c.fillStyle = f;
  c.fillRect(0, 0, w, h);
}
function stamp(c: CanvasRenderingContext2D, x: number, y: number, text: string, angle: number, bg = red) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalAlpha = 0.89;
  c.strokeStyle = bg;
  c.fillStyle = bg;
  c.lineWidth = 5;
  c.strokeRect(-138, -44, 276, 88);
  c.lineWidth = 1.7;
  c.strokeRect(-131, -37, 262, 74);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = serif(48);
  c.fillText(text, 0, 3);
  c.restore();
}
function ledger(n: number) {
  return paint(1056, 566, (c, w, h) => {
    pulp(c, w, h, "#efe6c9");
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.font = serif(47);
    c.fillText("云岸里　月供试算", 41, 57);
    c.font = book(30);
    c.fillText("1804　周先生", 489, 57);
    c.fillRect(38, 98, 976, 3);
    c.font = book(37);
    c.fillText("每月到手", 46, 153);
    c.fillText(`￥${salary}`, 239, 153);
    c.fillText("吃住、交通、医药", 492, 153);
    c.fillText(`￥${food}`, 884, 153);
    for (let i = 0; i < 2; i++) {
      const x = 38 + 502 * i;
      const chosen = i === n;
      c.fillStyle = chosen ? "#214845" : "#283e3824";
      c.fillRect(x, 199, 475, 74);
      c.textAlign = "center";
      c.fillStyle = chosen ? "#ffe9b6" : ink;
      c.font = book(40);
      c.fillText(i ? "30 年　360 期" : "20 年　240 期", x + 238, 235);
      c.fillStyle = ink;
      c.font = book(42);
      c.fillText(`月供\u3000${costs[i]}`, x + 235, 317);
      c.fillStyle = red;
      c.font = serif(52);
      c.fillText(`每月差 ${food + costs[i] - salary} 元`, x + 235, 399);
      c.fillStyle = "#5c4a37";
      c.fillRect(x + 6, 451, 461, 2);
      c.font = book(38);
      c.fillText(`还清时，我 ${meetingAge[1] + (i ? 30 : 20)} 岁`, x + (i ? 203 : 235), 504);
      c.textAlign = "left";
    }
  });
}
function shiftPattern() {
  return paint(940, 453, (c, w, h) => {
    pulp(c, w, h, "#e5e2c9");
    c.fillStyle = ink;
    c.fillRect(0, 0, w, 84);
    c.fillStyle = "#efdfb9";
    c.font = book(36);
    c.fillText("印前部　 /　 周末排班表", 47, 57);
    c.fillText("待签", 784, 57);
    c.fillStyle = ink;
    c.font = serif(42);
    c.fillText("周　宁", 49, 217);
    c.strokeStyle = "#78573b88";
    c.lineWidth = 2;
    for (const x of [31, 233, 562, 913]) {
      c.beginPath();
      c.moveTo(x, 115);
      c.lineTo(x, 331);
      c.stroke();
    }
    for (const y of [115, 160, 263, 331]) {
      c.beginPath();
      c.moveTo(31, y);
      c.lineTo(913, y);
      c.stroke();
    }
    c.font = book(31);
    c.fillStyle = "#543d25";
    c.fillText("姓名", 63, 148);
    c.fillText("周六", 290, 148);
    c.fillText("周日", 635, 148);
    c.font = serif(41);
    c.fillText("09:30 – 22:00", 263, 226);
    c.fillText("线上待命", 615, 226);
    c.font = book(28);
    c.fillText("事由　 终稿　 /　 不计考勤", 67, 309);
    stamp(c, 681, 327, "自愿加班", -0.13);
  });
}
// Dad's actual passbook stays on the model table with the clinic slip.
function offer() {
  return paint(940, 453, (c, w, h) => {
    pulp(c, w, h, "#ded9c0");
    c.fillStyle = "#203f45";
    c.fillRect(0, 0, w, 94);
    c.fillStyle = "#f7dfa5";
    c.font = serif(49);
    c.fillText("云岸里　认购申请", 46, 63);
    c.font = book(37);
    c.fillText("A 座　1804", 654, 62);
    c.fillStyle = ink;
    c.font = book(42);
    c.fillText("申请人　 周宁", 56, 176);
    c.fillText("本人签名", 56, 340);
    c.fillRect(258, 352, 371, 3);
    c.fillStyle = "#f9dea1";
    c.save();
    c.translate(694, 202);
    c.rotate(-0.081);
    c.fillRect(-182, -71, 372, 133);
    c.fillStyle = "#5a4731";
    c.font = "44px KaiTi,serif";
    c.fillText("爸的养老钱", -121, 14);
    c.restore();
    c.strokeStyle = "#773925b2";
    c.setLineDash([11, 8]);
    c.beginPath();
    c.moveTo(0, 394);
    c.lineTo(w, 394);
    c.stroke();
    c.font = book(28);
    c.fillText("存根　　　　未签字", 63, 432);
  });
}
function guest() {
  return paint(940, 453, (c, w, h) => {
    pulp(c, w, h, "#f3e2b7");
    c.lineWidth = 9;
    c.strokeStyle = "#b3884a";
    c.strokeRect(19, 19, w - 38, h - 38);
    c.lineWidth = 3;
    c.strokeRect(31, 31, w - 62, h - 62);
    c.fillStyle = red;
    c.textAlign = "center";
    c.font = serif(40);
    c.fillText("春　茗　阁　　 /　　 赴　宴", w / 2, 102);
    c.font = serif(119);
    c.fillStyle = "#3a2720";
    c.fillText("周　宁", w / 2, 269);
    c.fillStyle = red;
    c.fillRect(130, 316, 680, 1);
    c.font = book(30);
    c.fillText("家 属 桌　　　　附 宴", 470, 382);
  });
}
function stub(k: number) {
  return paint(940, 453, (c, w, h) => {
    pulp(c, w, h, "#efe5cb");
    c.fillStyle = ink;
    c.fillRect(0, 0, w, 87);
    c.fillStyle = "#efdbae";
    c.font = book(34);
    c.fillText("西堤　 /　 旧片放映组", 38, 58);
    c.fillText("19 : 30", 740, 58);
    c.fillStyle = ink;
    c.font = serif(57);
    c.fillText(["第一晚　剪片", "第二晚　江边放映", "今天　自己安排"][k], 64, 211);
    c.fillStyle = "#856348";
    c.font = book(32);
    c.fillText(["把旧片接起来", "能赶上末班船了", "不用急，船还没开"][k], 68, 297);
    c.lineWidth = 2;
    c.strokeStyle = ink;
    c.setLineDash([6, 7]);
    c.beginPath();
    c.moveTo(727, 93);
    c.lineTo(727, h);
    c.stroke();
    stamp(c, 692, 291, "时间留空", -0.235, "#206055");
    c.fillStyle = ink;
    for (let i = 0; i < 57; i++) c.fillRect(65 + i * 6, 358, i % 3 ? 2 : 5, 49);
  });
}
function automaticForm(owner: T.Object3D) {
  const map = paint(940, 453, (c, w, h) => pulp(c, w, h, "#e7dbbd"));
  ownResources(owner, map);
  const base = paint(940, 453, (c, w, h) => pulp(c, w, h, "#e7dbbd")).image;
  const c = map.image.getContext("2d")!;
  const checks = ["已到场", "已见面", "已同意", "代通知", "已答复", "家属代签"];
  let last = -1;
  function draw(s: import("./schedule").Schedule) {
    const id = s.loan ? s.months + 10 : s.index;
    if (last === id) return map;
    last = id;
    c.drawImage(base, 0, 0);
    c.fillStyle = s.loan ? ink : "#762e24";
    c.fillRect(0, 0, 940, 94);
    c.fillStyle = "#eee0bd";
    c.font = book(41);
    c.fillText(s.loan ? "云岸里　／　每月十五代扣" : "相亲登记表　／　又一年", 56, 63);
    c.fillStyle = ink;
    c.font = serif(62);
    const [who, position, words] = s.person;
    c.fillText(s.loan ? `周宁\u3000${meetingAge[1] + s.spent} 岁` : `${who}\u3000\u3000${position}`, 58, 192);
    c.fillRect(60, 232, 824, 2);
    c.font = book(38);
    c.fillText(
      s.loan ? `已扣第 ${String(s.months).padStart(3, "0")} 期\u3000 /\u3000360 期` : `备注\u3000${words}`,
      61,
      301,
    );
    c.font = book(36);
    c.fillStyle = "#7e3927";
    c.fillText(s.loan ? `剩余\u3000 ${360 - s.months} 期` : "本人签名\u3000＿＿＿＿", 62, 391);
    stamp(c, 725, 358, s.loan ? "自动续扣" : checks[s.index], -0.18);
    map.needsUpdate = true;
    return map;
  }
  return draw;
}
function papers() {
  const root = new T.Group();
  const { palm } = ticketHands()(1);
  const leaf = new T.Group();
  const tex = [shiftPattern(), offer(), guest(), ledger(0), ledger(1), stub(0), stub(1), stub(2)];
  const board = new T.PlaneGeometry(0.168, 0.081, 30, 10);
  const v = board.getAttribute("position");
  for (let i = 0; i < v.count; i++) v.setZ(i, 0.0024 * Math.sin(v.getX(i) * 35) - 0.0027 * (v.getX(i) * v.getX(i) * 119));
  const page = new T.Mesh(board, new T.MeshBasicMaterial({ map: tex[0], side: T.DoubleSide }));
  const mark = paint(386, 168, (c, w, h) => {
    pulp(c, w, h, "#fff1c5");
    c.fillStyle = "#973720";
    c.textAlign = "center";
    c.font = serif(34);
    c.fillText("新郎确认书", w / 2, 45);
    stamp(c, 191, 103, "本人自愿", 0);
  });
  const seal = new T.Mesh(new T.PlaneGeometry(0.084, 0.036), new T.MeshBasicMaterial({ map: mark }));
  const copies = [queueStub(false), queueStub(true)];
  ownResources(root, ...tex, ...copies);
  const slip = new T.Mesh(new T.PlaneGeometry(0.101, 0.056), new T.MeshBasicMaterial({ map: copies[0] }));
  leaf.add(page, seal, slip);
  root.add(leaf, palm);
  const imprint = paint(334, 134, c => stamp(c, 167, 67, "定金收讫", 0));
  const decide = splitOffer(page, tex[1], imprint);
  return { root, palm, page, tex, seal, slip, copies, decide };
}
export function hoursPaper(camera: T.Camera) {
  const holder = new T.Group();
  carryOnTerrace(camera, holder);
  holder.scale.setScalar(0.36);
  let objects: ReturnType<typeof papers> | undefined;
  let form: ReturnType<typeof automaticForm> | undefined;
  let pressed = 0;
  let lastTime = 0;
  return (p: Play) => {
    const h = p.story.hours;
    holder.visible = h.paperVisible && !p.story.phone;
    if (!holder.visible) return;
    const won = h.done && h.choice && h.releaseAt >= 0;
    const diff = h.age - h.releaseAt;
    const receipt = won && diff >= 0.57 && diff < 4.45;
    const settled = h.round === 1 && h.done && h.releaseAt >= 0 && diff < 0.57;
    const debt = h.schedule.walking;
    objects ??= papers();
    const { root, page, seal, tex, palm, slip, copies } = objects;
    if (!root.parent) holder.add(root);
    objects.decide(h, settled, diff);
    const credit = h.credit || h.readout > 0.13;
    const focus = credit ? ramp(h.clock / 0.57) * ramp(h.credit ? 1 : (h.readout - 0.13) / 0.7) : 0;
    const dt = Math.max(0, Math.min(0.1, p.clock - lastTime));
    lastTime = p.clock;
    pressed += ((h.stamped ? 1 : 0) - pressed) * clamp(23 * dt);
    seal.visible = h.round === 2 && h.stamped && !receipt;
    if (seal.visible) {
      seal.position.set(-0.021, -0.008 + (1 - h.smudge) * 0.044, 0.006 + (1 - h.smudge) * 0.04);
      seal.rotation.set(0.04 + 1.39 * (1 - h.smudge), 0, 0.193 + 0.2 * (1 - pressed));
    }
    const lift = h.clinic.paper;
    slip.visible = h.round === 1 && !h.done && lift > 0;
    if (slip.visible) {
      slip.material.map = copies[Number(h.clinic.held)];
      slip.position.set(-0.023, 0.065 * lift - 0.009, -0.008);
      slip.rotation.z = 0.105 * lift;
    }
    const i = receipt ? 4 + h.count : credit ? (h.months === 360 ? 4 : 3) : h.round;
    if (debt) form ??= automaticForm(root);
    const image = debt ? form!(h.schedule) : tex[i];
    if (page.material.map !== image) {
      page.material.map = image;
      page.material.needsUpdate = true;
    }
    const amount = debt
      ? ramp(h.schedule.distance / 0.97)
      : receipt
        ? ramp((diff - 0.57) / 0.55) * ramp((4.45 - diff) / 0.68)
        : h.done
          ? settled ? ramp((0.57 - diff) / 0.33) : ramp(1 - diff / 0.36)
          : ramp(h.clock / 0.57);
    const fit = Math.min(
      1,
      camera.projectionMatrix.elements[5] / camera.projectionMatrix.elements[0] / 1.36,
    );
    const lens = camera.projectionMatrix.elements[5] * 0.5;
    const width = fit * (debt ? 0.522 : receipt ? 0.458 : 0.38 + 0.443 * focus);
    const depth = (0.168 * lens) / width;
    // Keep the card below the moving light when crouching.
    const duck = h.carried ? ramp((1.58 - p.eye) / 0.58) * (1 - h.held) : 0;
    const handoff = receipt ? 0 : settled ? 1 : h.held;
    const x = (debt ? 0.294 : receipt ? 0.299 : 0.41 - 0.504 * focus - 0.15 * handoff) * fit;
    const y =
      (debt ? 0.69 : receipt ? 0.661 : 0.727 - 0.247 * focus - 0.103 * handoff) + 0.566 * (1 - amount) + duck * (h.stamped ? 0.015 : 0.105);
    const bob = 0.003 * p.walking * Math.sin(4.91 * p.stride) + 0.0028 * Math.sin(1.93 * p.clock);
    root.position.set((x * depth) / lens, ((0.5 - y + bob) * depth) / lens, -depth * (1 + 0.375 * handoff));
    root.rotation.set(
      -0.16 + 0.099 * focus - 0.3 * handoff - 0.36 * duck,
      -Math.atan(x / lens) * 0.73,
      -0.077 + 0.033 * focus - 0.128 * handoff + 0.02 * Math.sin(2.44 * p.clock),
      "YXZ",
    );
    if (h.carried && h.clock < 0.86) {
      // A card sails out of the registry into his hand, even if he
      // skirts it. Keep the camera and walking controls free throughout.
      const fly = 1 - ramp((h.clock - 0.22) / 0.64);
      const turn = Math.sin(fly * pi);
      root.position.x *= 1 - fly;
      root.position.y += ((0.22 * fly + 0.047 * turn) * depth) / lens;
      root.position.z -= 1.29 * fly ** 3;
      root.rotation.z += turn * 0.31;
      palm.visible = fly < 0.65;
      holder.visible = h.clock >= 0.22;
    } else palm.visible = true;
    page.scale.y = credit ? 1.18 : 1;
    const flyIn = h.carried ? 0.13 * (1 - ramp((h.clock - 0.4) / 0.44)) : 0;
    palm.position.set(0.065 + 0.014 * focus, -(0.029 + 0.009 * focus) * page.scale.y - flyIn, 0.002);
  };
}
