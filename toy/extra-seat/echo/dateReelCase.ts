import * as T from "three";
import { furnishing } from "./reunionFurniture";
import { brush, random, sheet, turn } from "./dateReelPaint";

const brass = 0xc0874c;
const gold = 0xffd18a;
const patina = 0x3d3530;
const enamel = 0x1e2220;
const walnut = 0x613522;

function veneer() {
  const c = sheet(1476, 648);
  // Work in the same millimetres as the hardware, oversampled for scratches.
  c.scale(6, 6);
  const { line, oval, box, label, gradient, polygon } = brush(c);
  const r = random(866);
  c.beginPath();
  c.roundRect(0, 0, 246, 108, 8);
  c.clip();
  box(gradient(0, 0, 0, 108, "#bd8651", "#815130", "#512b20", "#8e502d", "#432519"), 0, 0, 246, 108);
  for (let i = 0; i < 640; i++) {
    const y = r() * 109;
    const a = Math.sin(y * 0.41) * 2;
    c.beginPath();
    c.moveTo(0, y);
    c.bezierCurveTo(70, y + a, 84, y - 4 + a, 148, y + 2 * a);
    c.bezierCurveTo(201, y - a * 1.4, 233, y + 3, 246, y - 1.6);
    c.lineWidth = r() * 0.49;
    c.strokeStyle = i % 4 ? "#31150d43" : "#e89b643d";
    c.stroke();
  }
  const metal = gradient(0, 0, 4, 108, "#f6d190", "#a47446", "#5f3b23", "#dba365", "#73502d", "#3c3329");
  const glint = gradient(0, 0, 222, 28, "#9f6238", "#ffd598", "#bb8850", "#614938", "#d49950");
  line("#f6cf9d99", 1.1, 2, 1.3, 243, 1.3);
  line("#1f150fea", 1.7, 2, 106.6, 244, 106.6);
  for (const sign of [-1, 1]) {
    c.save();
    if (sign === -1) {
      c.translate(246, 0);
      c.scale(-1, 1);
    }
    polygon(metal, 0, 0, 35, 0, 27, 6, 10, 8, 7, 28, 0, 33);
    polygon(metal, 0, 81, 7, 87, 10, 100, 25, 102, 31, 108, 0, 108);
    line("#fce7a599", 0.39, 2, 28, 4, 6, 8, 2, 29, 2);
    box("#281c16", 9.2, 9, 17.7, 90, 4);
    box("#b07743", 10, 9.4, 16.4, 88.9, 3.5);
    box("#110f10", 10.9, 10.3, 15, 87.2, 3);
    for (let i = 0; i < 4; i++) {
      const x = 5.1;
      const y = [5.5, 19.5, 92, 103][i];
      oval("#291b16", x, y, 2.34, 2.37);
      oval(glint, x - 0.07, y - 0.13, 1.9, 1.9);
      const a = r() * turn;
      line(
        "#472d1f",
        0.58,
        x - Math.cos(a) * 1.9,
        y - Math.sin(a) * 1.9,
        x + Math.cos(a) * 1.9,
        y + Math.sin(a) * 1.9,
      );
    }
    c.restore();
  }
  box("#21140e", 19.9, 8.9, 206.2, 91.4, 6.8);
  box(metal, 20.7, 8.6, 204.6, 90.2, 5.6);
  box("#352117", 21.7, 10, 202.6, 88.3, 4.8);
  box(glint, 22.6, 10.6, 200.8, 86.5, 4.4);
  box(gradient(0, 11, 1, 96, "#181613", "#473025", "#211a18", "#946333"), 23.4, 11.7, 199.2, 84.5, 4.2);
  box("#1a1211", 24.5, 12.8, 197, 82.2, 3.9);
  line("#ffedbfba", 0.41, 25, 9.2, 185, 9.2);
  line("#ffe3a777", 0.41, 26, 96.5, 214, 96.5);
  box("#372219", 94, 0.2, 58, 8, 1.3);
  box(glint, 94.5, 0.7, 57, 7, 1);
  label("珠 江    ·    8 mm", 123, 4.4, 5.2, "#382519");
  for (let i = -24; i <= 24; i++) line("#e2b272", 0.32, 123 + i * 3.4, 100.2, 123 + i * 3.4, i % 4 ? 102 : 104.1);
  polygon("#df8a4c", 120, 105.8, 123, 102.7, 126, 105.8);
  for (let i = 0; i < 1000; i++) box(i % 7 ? "#ffcf7c38" : "#2816125c", r() * 246, r() * 108, r() * 1.1, 0.13);
  return c.canvas;
}

function strip() {
  const c = sheet(112, 512);
  const { box, oval } = brush(c);
  box("#181211", 0, 0, 112, 512);
  for (let i = 0; i < 4; i++) {
    const y = i * 128;
    box("#e59e54", 7, y + 8, 14, 22, 3);
    box("#ffca70", 91, y + 8, 14, 22, 3);
    box("#bb7536", 7, y + 74, 14, 22, 3);
    box("#ffd68e", 91, y + 74, 14, 22, 3);
    box("#70382a", 26, y + 6, 60, 116, 2);
    box("#c98442", 28, y + 9, 56, 59);
    oval("#f4c876", 43 + i * 7, y + 37, 11, 11);
    box("#38221d", 28, y + 58, 16, 61);
    box("#2f2622", 65, y + 74, 19, 45);
    box("#c6964b", 42, y + 87, 25, 2);
    box("#e7b566", 39, y + 94, 28, 1.3);
  }
  const map = new T.CanvasTexture(c.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapT = T.RepeatWrapping;
  map.repeat.y = 1.28;
  return map;
}

function parts() {
  const batch = furnishing(1.46);
  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    batch.add(new T.BoxGeometry(w, h, d).translate(x, y, z), color);
  }
  function hub(x: number, y: number, z: number, r: number, h: number, color: number, count = 36) {
    batch.add(new T.CylinderGeometry(r, r, h, count).rotateX(Math.PI / 2).translate(x, y, z), color, 0.37);
  }
  const finish = () => new T.Mesh(batch.finish(), new T.MeshBasicMaterial({ vertexColors: true, fog: false }));
  return { batch, block, hub, finish };
}

function face(root: T.Group, map: T.Texture, x: number, z: number, w: number, h: number) {
  const panel = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, alphaTest: 0.38, fog: false, toneMapped: false }),
  );
  panel.position.set(x, 0, z);
  root.add(panel);
}

// The axle is separate from the crank. The hand follows the freely
// rotating black handle rather than being spun around with the brass arm.
export function reelCase(root: T.Group, photo: T.Texture) {
  const { batch, block, hub, finish } = parts();
  block(0, 0, -24, 244, 97, 47, walnut);
  block(0, 0, -22, 232, 105, 42, walnut);
  for (const y of [-46, 46]) {
    block(-126, y, -12, 30, 7, 14, patina);
    batch.add(new T.CylinderGeometry(19, 19, 6, 28).translate(-138, y, -12), brass);
  }
  batch.add(new T.CylinderGeometry(17.5, 17.5, 86, 32).translate(-138, 0, -12), enamel);
  for (let i = -12; i <= 12; i++) {
    batch.add(
      new T.CylinderGeometry(17.94, 17.94, 0.91, 32).translate(-138, i * 3.4, -12),
      i % 10 ? 0x43312a : brass,
    );
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = 107 * s;
      const y = 40.4 * t;
      hub(x, y, 0.3, 8.55, 1.5, patina);
      hub(x, y, 1.37, 7.4, 2, brass);
      hub(x, y, 2.5, 5.8, 1.4, gold);
      hub(x, y, 3.2, 4.6, 1.1, enamel);
      hub(x, y, 4.3, 1.9, 1.6, brass);
    }
  }
  block(130, 0, -17, 35, 38, 27, patina);
  hub(143, 0, -10, 32, 21, patina);
  hub(143, 0, 0.9, 30.4, 2.4, brass);
  hub(143, 0, 2.7, 28.6, 1.6, enamel);
  for (let i = 0; i < 44; i++) {
    const a = (i * turn) / 44;
    const g = new T.BoxGeometry(5.2, 2.1, 1.2);
    g.translate(26.9, 0, 4).rotateZ(a).translate(143, 0, 0);
    batch.add(g, i % 4 ? brass : gold);
  }
  root.add(finish());
  const grain = new T.CanvasTexture(veneer());
  grain.colorSpace = T.SRGBColorSpace;
  face(root, grain, 0, 0, 246, 108);
  face(root, photo, 0, 0.54, 194, (194 * 392) / 960);
  const supply = strip();
  const takeup = supply.clone();
  takeup.needsUpdate = true;
  face(root, supply, -108, 0.41, 9.1, 72);
  face(root, takeup, 108, 0.41, 9.1, 72);

  const arm = parts();
  arm.hub(0, 0, 1, 19, 3, brass);
  arm.hub(0, 0, 3, 17, 1, gold);
  arm.hub(0, 0, 4, 16.2, 1, 0x99663a);
  for (let i = 0; i < 6; i++) {
    const a = (turn * i) / 6;
    arm.hub(Math.cos(a) * 11, Math.sin(a) * 11, 4.65, 3.8, 0.9, patina, 14);
    arm.hub(Math.cos(a) * 11, Math.sin(a) * 11, 5, 3.1, 1, enamel, 14);
  }
  arm.hub(0, 0, 6, 7.9, 4, patina);
  arm.hub(0, 0, 10, 8.7, 5, gold);
  arm.block(14, 0, 9, 29, 10, 5, brass);
  arm.block(14, 3.8, 11.58, 27, 1, 0.3, gold);
  arm.hub(0, 0, 13, 5.6, 2, patina, 6);
  arm.hub(0, 0, 14.3, 3.6, 1.1, brass, 6);
  arm.hub(29, 0, 14, 10.7, 9, brass);
  arm.hub(29, 0, 20, 12.1, 4, gold);
  arm.hub(29, 0, 53, 15.75, 62, enamel);
  arm.hub(29, 0, 84, 15.8, 4, patina);
  arm.hub(29, 0, 86, 12, 1.5, brass);
  arm.hub(29, 0, 87.3, 10.9, 1.7, walnut);
  arm.hub(29, 0, 89, 4.7, 1.8, gold);
  arm.block(29, 0, 90, 7, 1.4, 0.4, patina);
  const crank = arm.finish();
  crank.position.set(143, 0, 4);
  root.add(crank);

  return {
    crank,
    wind: (spool: number) => {
      supply.offset.y = spool * 9;
      takeup.offset.y = -spool * 9;
      crank.rotation.z = 0.39 - turn * spool * 3;
    },
  };
}

// Camera and world models share the front aperture origin, in millimetres.
export function fangReel(height: number) {
  const kit = furnishing(1.46);
  const dark = 0x3d3530;
  const black = 0x1e2220;
  const inlay = (x: number, y: number, z: number, w: number, h: number, c: number) => kit.add(new T.PlaneGeometry(w, h).translate(x, y, z), c);
  const axle = (x: number, y: number, z: number, r: number, d: number, c: number, n = 10) => kit.add(new T.CylinderGeometry(r, r, d, n).rotateX(Math.PI / 2).translate(x, y, z), c, 0.32);

  // Worn walnut case, brass edging and a black left roller.
  kit.cuboid(0, 0, -24, 246, 108, 48, 0x804729, 6);
  kit.cuboid(0, 0, -48, 231, 95, 4, 0x4a2d20);
  kit.disk(-138, 0, -12, 17.8, 89, black, 12);
  for (const y of [-46, 46]) {
    kit.cuboid(-126, y, -12, 30, 7, 14, dark);
    kit.disk(-138, y, -12, 19, 6, brass, 12);
  }
  for (const s of [-1, 1]) {
    inlay(0, s * 48, 0.35, 232, 3, gold);
    inlay(s * 109, 0, 0.38, 15, 93, black);
    for (let i = -3; i <= 3; i++) inlay(s * 109, 10 * i, 0.8, 6, 4, gold);
    for (const y of [-40, 40]) axle(s * 109, y, 1, 6.2, 4, brass, 8);
  }
  inlay(0, 0, 0.5, 202, 89, brass);
  inlay(0, 0, 0.95, 197, 84, black);

  // A few broad bands read as a sunset at the river. Leave the pier unseen.
  inlay(0, 0, 1.4, 194, 79, 0xf7b478);
  inlay(0, 31, 1.8, 194, 17, 0xce7974);
  inlay(0, -18, 1.8, 194, 43, 0x694859);
  inlay(-39, 10, 2.2, 115, 5, 0x583948);
  for (const x of [-85, -51, -17, 15]) inlay(x, 4, 2.6, 4, 14, 0x513547);
  axle(36, 18, 2.3, 7.7, 1.2, 0xfff2bd);
  for (const [x, y, w] of [[36, -3, 26], [32, -11, 17], [38, -20, 10], [-32, -24, 32]]) {
    inlay(x, y, 2.35, w, 3.8, 0xffbc78);
  }

  // The same little two-storey ferry is visible through the glass
  // before the player takes the case. No print texture is needed here.
  inlay(-34, -8, 2.7, 79, 10, 0x2a3841);
  inlay(-34, -2, 2.88, 76, 6, 0xd57241);
  for (let deck = 0; deck < 2; deck++) {
    const y = deck ? 11 : 3;
    const w = deck ? 46 : 64;
    inlay(-34, y, 3, w, 7.1, 0xffdc9c);
    for (let x = 3; x < w - 3; x += 7) inlay(-34 - w / 2 + x, y, 3.2, 4.6, 4.3, black);
  }
  inlay(-34, 19, 3.2, 2.2, 11, dark);
  inlay(-29, 23, 3.4, 9, 4, 0xde3d2c);

  // Match the crank angle of the opening exposure in dateReelCase.
  const angle = 0.39 - 6 * Math.PI * 0.038;
  const dx = Math.cos(angle) * 29;
  const dy = Math.sin(angle) * 29;
  kit.cuboid(130, 0, -17, 35, 38, 27, dark);
  axle(143, 0, -10, 32, 21, dark, 14);
  axle(143, 0, 1.2, 30, 3, brass, 14);
  axle(143, 0, 3.2, 24, 2, black, 12);
  axle(143, 0, 6, 14, 5, gold, 10);
  kit.cuboid(143 + dx / 2, dy / 2, 11, 33, 11, 6, brass, 0, 0, 0, angle);
  axle(143 + dx, dy, 19, 12, 12, brass);
  axle(143 + dx, dy, 54, 15.7, 62, black);
  axle(143 + dx, dy, 86, 14, 4, brass);

  const body = new T.Mesh(kit.finish(), new T.MeshBasicMaterial({ vertexColors: true }));
  body.name = "方遥 · 借看片器";
  body.scale.setScalar(0.001);
  // The table rig's right wrist faces down. The middle finger curls over
  // the upper rim with the housing hanging below the palm.
  body.position.set(0.067, -height * 0.053 - 0.024, 0.08);
  body.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, Math.PI / 2, 0)).invert();
  body.rotateX(-0.11);
  body.visible = false;
  return body;
}
