import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { prop } from "./dawnHands";
import { ownResources } from "./firstFrame";
import { ramp } from "./walker";
import { furnishing } from "./reunionFurniture";
import { pool, flare } from "./pressureSetKit";
import { bankCover, chat, delegation, laptop, passbookEntries, returnSlip, wage } from "./pressurePrint";
import { props, actions, type ObjectId } from "./pressurePlan";
import { saleFlyer } from "./pressureFlyer";
import { depositPhone, lip, openPouch, wristLoop } from "./pressurePouch";
import { portrait, setCallTime, yearCalls } from "./pressureCalls";
import type { FamilyYears } from "./pressureYears";
import type { LightEdge } from "./lightEdge";

function paper(group: T.Group, map: T.Texture, top: number, w: number, d: number) {
  const ink = new T.MeshBasicMaterial({ map });
  plane(ink, 0, top, 0, w, d, pi, 0, -half, group);
  return ink;
}

function at(root: T.Group, id: ObjectId, yaw = 0) {
  const [x, , z] = props[id];
  const group = new T.Group();
  root.add(group);
  group.position.set(x, Math.abs(x) > 2 ? 0.86 : 0.76, z);
  group.rotation.y = yaw;
  return group;
}

function rice(root: T.Group) {
  const bowl = at(root, "bowl");
  const k = furnishing(1.65);
  k.vessel(0, 0, 0, [[0.043, 0], [0.047, 0.012], [0.055, 0.022], [0.092, 0.06], [0.097, 0.095], [0.097, 0.101], [0.089, 0.094], [0.073, 0.052], [0, 0.022]], 0xd8e8dc, 44);
  for (const y of [0.087, 0.096]) k.circlet(0, y, 0, 0.096, 0.002, 0x364f75, half, 0, 36);
  k.circlet(0, 0.015, 0, 0.049, 0.003, 0x2a4872);
  for (let i = 0; i < 15; i++) {
    const r = (i * pi * 2) / 15;
    k.shape(Math.sin(r) * 0.09, 0.069, Math.cos(r) * 0.09, 0.014, 0.016, 0.009, 0x335984, r, 0, 0.39, 6);
  }
  k.disk(0, 0.065, 0, 0.08, 0.007, 0x81522f, 36);
  k.shape(0.012, 0.072, 0.008, 0.064, 0.021, 0.049, 0xeac291);
  for (let i = 0; i < 7; i++) k.shape(0.044 * Math.sin(i), 0.071, 0.045 * Math.cos(i), 0.011, 0.006, 0.014, 0x669042);
  k.cuboid(-0.156, 0.008, 0.034, 0.059, 0.016, 0.03, 0x325474, 0.004);
  for (const x of [-0.148, -0.165]) {
    k.cuboid(x, 0.018, 0, 0.008, 0.008, 0.253, 0x772e19, 0.001, 0, -0.08);
    for (const z of [-0.109, -0.099]) k.cuboid(x, 0.01, z, 0.01, 0.011, 0.004, 0xd8a16c);
  }
  pool(bowl, 0, 0.002, 0, 0.33, 0.321, 0.71);
  bowl.add(prop(k));
  return (a: FamilyYears) => {
    const pull = a.closing === "sat" ? ramp((a.elapsed - 0.33) / 0.91) : 0;
    bowl.position.z = 0.18 - pull * 0.093;
    bowl.position.x = -0.006 + pull * 0.022;
    bowl.rotation.y = pull * 0.14;
  };
}

function landline(root: T.Group) {
  const desk = at(root, "dial", -half);
  const k = furnishing(1.81);
  const jade = 0x416c62;
  k.cuboid(0, 0.038, 0, 0.315, 0.075, 0.228, jade, 0.022);
  k.cuboid(0, 0.018, 0, 0.316, 0.012, 0.229, 0x273f38, 0.005);
  k.cuboid(0, 0.074, -0.039, 0.133, 0.009, 0.111, 0x2b443d, 0.005);
  for (let i = 0; i < 12; i++) {
    const x = 0.039 * ((i % 3) - 1);
    const z = (Math.floor(i / 3) - 1.5) * 0.024 - 0.04;
    k.cuboid(x, 0.082, z, 0.034, 0.012, 0.02, i === 2 ? 0xc7683f : 0xd9cba0, 0.004);
    k.disk(x, 0.0884, z, 0.0022, 0.001, 0x43362c);
  }
  const wire = [];
  for (let j = 0; j < 113; j++) {
    const a = j / 112;
    wire.push([0.128 + 0.13 * Math.sin(pi * a), 0.011 + 0.095 * (1 - a) ** 8 + 0.037 * a ** 5 + 0.008 * Math.cos(137 * a), 0.076 - 0.14 * a + 0.006 * Math.sin(137 * a)]);
  }
  k.filament(wire, 0.0028, 0x293d34, 220);
  desk.add(prop(k));
  pool(desk, 0, 0.003, 0, 0.54, 0.39, 0.74);
  const h = furnishing(1.78);
  for (const x of [-0.119, 0.119]) {
    h.cuboid(x, 0.107, 0.055, 0.081, 0.06, 0.086, 0x376658, 0.019);
    h.disk(x, 0.085, 0.055, 0.043, 0.011, 0x244e46);
  }
  h.cuboid(0, 0.126, 0.055, 0.256, 0.038, 0.053, 0x488174, 0.015);
  const receiver = prop(h);
  desk.add(receiver);
  const led = flare(desk, -0.107, 0.089, -0.047, 0.11, 0.11, 0xff8541, 0);
  return (a: FamilyYears) => {
    receiver.position.y = a.pulse * 0.013;
    receiver.rotation.z = a.pulse * 0.034;
    led.material.opacity = a.dialLight || a.pulse || (a.task === "dial" ? 0.31 + 0.29 * Math.sin(3.1 * a.time) : 0.04);
  };
}

function job(root: T.Group) {
  const box = at(root, "work", half);
  const b = furnishing(1.45);
  b.cuboid(0, 0.012, 0, 0.4, 0.022, 0.263, 0x3a4140, 0.009);
  b.cuboid(0, 0.024, -0.08, 0.129, 0.002, 0.071, 0x607171, 0.001);
  for (let i = 0; i < 70; i++) b.cuboid(((i % 14) - 6.5) * 0.025, 0.025, 0.059 - Math.floor(i / 14) * 0.022, 0.021, 0.004, 0.018, 0x141d1e);
  b.cuboid(0, 0.135, 0.161, 0.399, 0.238, 0.012, 0x222524, 0.005, 0, 0.27);
  box.add(prop(b));
  pool(box, 0, 0.002, 0, 0.66, 0.4, 0.74);
  const wait = laptop(false);
  const reply = laptop(true);
  const screen = new T.MeshBasicMaterial({ map: wait });
  plane(screen, 0, 0.135, 0.1542, 0.379, 0.218, pi, 0, -0.27, box);
  const pay = at(root, "pay", half);
  const k = furnishing(1.63);
  k.cuboid(0, 0.008, 0, 0.367, 0.014, 0.218, 0xab9470, 0, 0.13);
  k.cuboid(0, 0.017, 0, 0.36, 0.009, 0.214, 0xc2c29c, 0.002);
  pay.add(prop(k));
  const old = wage(true);
  const recent = wage(false);
  const form = paper(pay, recent, 0.022, 0.356, 0.21);
  ownResources(root, wait, reply, old, recent);
  return (a: FamilyYears) => {
    screen.map = a.closing === "work" ? reply : wait;
    pay.visible = a.year === 1;
    form.map = a.savedPay ? old : recent;
  };
}

// Four years later, the lock screen still shows Mom's last message before
// the visit. The new notification is only read after picking up the phone.
function supperScreen() {
  const map = paint(322, 608, (c, w, h) => {
    const dusk = c.createLinearGradient(0, 218, 0, h);
    dusk.addColorStop(0, "#173c42");
    dusk.addColorStop(1, "#986147");
    c.fillStyle = dusk;
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#fee4b9";
    c.font = "28px 'Microsoft YaHei', sans-serif";
    c.fillText("棉川　·　除夕", w / 2, 95);
    c.fillStyle = "#ecf1e9";
    c.beginPath();
    c.roundRect(12, 254, w - 24, 186, 19);
    c.fill();
    portrait(c, 58, 302, 60, false);
    c.textAlign = "left";
    c.fillStyle = "#183a37";
    c.font = "bold 34px 'Microsoft YaHei', sans-serif";
    c.fillText("妈", 105, 314);
    c.font = "24px 'Microsoft YaHei', sans-serif";
    c.fillText("17:16", 221, 312);
    c.fillText("锅一直温着。", 30, 370);
    c.fillText("你回来，我们就吃顿饭。", 30, 409);
    c.fillStyle = "#eee9d7";
    c.fillRect(108, 580, 106, 5);
  });
  let minute = -1;
  function sync(seconds: number) {
    // Match the clock on the wall, even if a player waits at the table.
    const next = 21 * 60 + 39 + Math.floor(seconds / 60);
    if (minute === next) return;
    minute = next;
    const canvas: HTMLCanvasElement = map.image;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#173c42";
    c.fillRect(0, 111, 322, 103);
    c.textAlign = "center";
    c.font = "86px Arial, sans-serif";
    c.fillStyle = "#fffaf0";
    c.fillText(`${String(Math.floor(minute / 60) % 24).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`, 161, 191);
    map.needsUpdate = true;
  }
  return { map, sync };
}

// The booklet stays put when it opens. Its moving edge and the outline
// share a transform, while the player's hand keeps its original purchase.
function passbookPose(a: FamilyYears) {
  const t = ramp(a.slide);
  const [x, y, z] = props.book;
  return { x: x + t * 0.067 - 0.081 * Math.sin(pi * t), y, z: z + 0.722 * t, yaw: -0.069 + 0.113 * t };
}

function passbook(parent: T.Group) {
  const book = at(parent, "book");
  const stack = furnishing(1.44);
  stack.cuboid(0, 0.005, 0, 0.278, 0.004, 0.18, 0x862c20, 0.002);
  stack.cuboid(0, 0.015, 0, 0.269, 0.015, 0.175, 0xc7ad7d, 0.002);
  stack.cuboid(0, 0.015, 0.087, 0.278, 0.024, 0.007, 0xaa3d27, 0.002);
  for (let i = 0; i < 3; i++) stack.cuboid(0, 0.011 + i * 0.004, 0, 0.27, 0.0012, 0.176, 0xf0d8a4);
  book.add(prop(stack));
  paper(book, passbookEntries(), 0.0228, 0.267, 0.172);
  const hinge = new T.Group();
  hinge.position.set(0, 0.028, 0.088);
  book.add(hinge);
  const lid = new T.Group();
  lid.position.z = -0.088;
  hinge.add(lid);
  const leather = furnishing(1.43);
  leather.cuboid(0, 0, 0, 0.278, 0.004, 0.18, 0x9c281a, 0.001);
  leather.cuboid(0, -0.0022, 0, 0.262, 0.001, 0.165, 0xdfc097);
  for (let i = 0; i < 6; i++) leather.cuboid(0, -0.003, i * 0.024 - 0.057, 0.226, 0.0005, 0.0016, 0x95866f);
  lid.add(prop(leather));
  paper(lid, bankCover(), 0.0023, 0.275, 0.176);
  pool(book, 0, 0.002, 0, 0.49, 0.39, 0.58);
  const note = new T.Group();
  book.add(note);
  const retained = returnSlip(true);
  const fresh = returnSlip(false);
  const missed = returnSlip(false, true);
  ownResources(parent, retained, fresh, missed);
  const appointment = paper(note, missed, 0, 0.188, 0.11);
  return (a: FamilyYears) => {
    book.visible = a.year === 1;
    if (!book.visible) return;
    const pose = passbookPose(a);
    book.position.set(pose.x, 0.76, pose.z);
    book.rotation.y = pose.yaw;
    const opening = ramp(a.openBook) * (1 - ramp(a.slide * 2.5));
    hinge.rotation.x = 2.89 * opening;
    const freed = ramp((a.received - 0.43) / 0.69);
    note.rotation.y = 0.17 - 0.22 * opening + 0.08 * freed;
    note.position.set(-0.011 + 0.036 * opening + 0.046 * freed, 0.0245, -0.068 + 0.045 * opening - 0.061 * freed);
    appointment.map = a.reserved ? retained : a.visit ? fresh : missed;
  };
}

function belongings(root: T.Group) {
  const mobile = at(root, "phone", 0.082);
  const shell = furnishing(1.4);
  shell.cuboid(0, 0.013, 0, 0.108, 0.023, 0.201, 0x212a28, 0.009);
  shell.cuboid(0, 0.019, 0, 0.109, 0.005, 0.202, 0xb49c84, 0.002);
  wristLoop(shell);
  mobile.add(prop(shell));
  const messages = chat();
  const display = paper(mobile, messages, 0.025, 0.098, 0.184);
  let lock: ReturnType<typeof supperScreen> | undefined;
  let calls: ReturnType<typeof yearCalls> | undefined;
  const shadow = pool(mobile, 0, 0.002, 0, 0.228, 0.336, 0.7);
  let savings: ReturnType<typeof passbook> | undefined;
  const form = at(root, "form", -0.044);
  const paperStack = furnishing(1.57);
  paperStack.cuboid(0, 0.005, 0, 0.35, 0.009, 0.4, 0x7a3220, 0, 0.048);
  paperStack.cuboid(0, 0.016, 0, 0.302, 0.017, 0.366, 0xc8ae84, 0.003);
  paperStack.cuboid(0.169, 0.019, 0, 0.011, 0.011, 0.16, 0x253f42, 0.003, 0.14);
  form.add(prop(paperStack));
  const front = delegation(false);
  const back = delegation(true);
  const marked = [delegation(true, 0), delegation(true, 4)];
  const page = paper(form, front, 0.025, 0.296, 0.361);
  ownResources(root, messages, front, back, ...marked);
  const pouch = at(root, "pouch", -half);
  openPouch(pouch);
  const deposit = depositPhone(pouch, mobile);
  pool(pouch, 0, 0.002, 0, 0.39, 0.49, 0.55);
  return (a: FamilyYears) => {
    const log = a.callLog;
    const moving = deposit(a);
    mobile.visible = moving || (a.year !== 1 && !a.mobile && !a.packed) || log >= 0;
    shadow.visible = !moving;
    if (!moving) {
      mobile.position.set(-0.78, 0.76, 0.18);
      mobile.rotation.y = 0.082;
    }
    if (log >= 0) {
      if (!calls) {
        calls = yearCalls();
        ownResources(root, ...calls);
      }
      if (log === 2) setCallTime(calls[2], a.interludeTime - 5);
      display.map = calls[log as 0 | 1 | 2];
      display.color.setScalar(1);
      if (log === 1) mobile.position.x += 0.0015 * Math.sin(a.time * 124);
    } else if (a.year === 2) {
      if (!lock) {
        lock = supperScreen();
        ownResources(root, lock.map);
      }
      if (mobile.visible) lock.sync(a.time);
      display.map = lock.map;
      display.color.setScalar(moving ? 0.009 : 0.88);
    } else {
      display.map = messages;
      display.color.setScalar(1.17);
    }
    pouch.visible = a.year === 2;
    form.visible = a.year === 2;
    page.map = a.framing ? marked[a.proof] : a.read ? back : front;
    page.color.setScalar(a.framing ? 0.79 : 1);
    if (a.year === 1) savings ??= passbook(root);
    savings?.(a);
  };
}

export function pressureProps(parent: T.Group) {
  const root = new T.Group();
  parent.add(root);
  const update = [rice(root), landline(root), job(root), belongings(root), saleFlyer(root)];
  return (a: FamilyYears) => {
    root.visible = a.scene === "home" || a.scene === "fight";
    if (root.visible) update.forEach(run => run(a));
  };
}

const sizes: Partial<Record<ObjectId, number[]>> = {
  bowl: [0.199, 0.199, 0, 0.1],
  phone: [0.111, 0.207, 0.082, 0.014],
  pay: [0.356, 0.212, half],
  form: [0.302, 0.369, -0.044],
  pouch: [0.239, 0.303, -half],
  dial: [0.316, 0.098, -half, 0.028],
};

export function pressureGlints(light: LightEdge, a: FamilyYears) {
  const near = a.near?.id;
  actions(a).forEach(({ id, x, y, z }) => {
    const focus = near === id;
    if (id === "work") light.face(id, focus, x + 0.15, y - 0.008, z, 0.381, 0.218, -half, -0.27);
    else if (id === "book") {
      const pose = passbookPose(a);
      light.top(id, focus, pose.x, pose.y, pose.z, 0.28, 0.18, pose.yaw, 0.006);
    } else if (id === "door") light.face(id, focus, x, y, z, 0.186, 0.074, 0);
    else if (id === "form" && a.read && a.mobile) light.top(id, a.inFocus, x, y + 0.001, z, 0.27, 0.061, -0.044, 0.004);
    else {
      const [w, d, yaw, r] = sizes[id]!;
      const receiver = id === "dial";
      light.top(id, focus, receiver ? x - 0.055 : id === "pouch" ? x - lip : x, receiver ? 1.011 + a.pulse * 0.013 : y, z, w, d, yaw, r, 5.84);
    }
  });
}
