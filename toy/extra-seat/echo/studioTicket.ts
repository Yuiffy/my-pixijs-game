import * as T from "three";
import { ownResources } from "./firstFrame";
import { F, StudioBuild, print, pi, half } from "./studioBuild";
import { studioCounter, studioDoor } from "./studioPlan";
import { clamp } from "./plan";

const brass = 0xbc8f50;
function tag(top: string, item: string, bg: string, ink: string) {
  return print(512, 208, (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = "center";
    c.fillStyle = ink;
    c.font = "bold 31px 'Microsoft YaHei'";
    c.fillText(top, 256, 55);
    c.font = "bold 93px SimSun,serif";
    c.fillText(item, 256, 165, 465);
  });
}
function dispenser(b: StudioBuild) {
  const { x, y, z } = studioCounter;
  // Bakelite corners, cream enamel front, brass grille and red push switch.
  b.box(x, y + 0.032, z, 0.677, 0.074, 0.42, 0x1c2325, F.metal);
  b.box(x, y + 0.343, z, 0.62, 0.58, 0.357, 0x223d41, F.metal);
  b.box(x, y + 0.329, z - 0.189, 0.563, 0.52, 0.041, 0xdac299, F.metal);
  b.box(x, y + 0.645, z, 0.648, 0.036, 0.402, 0x162826, F.metal);
  b.box(x, y + 0.654, z - 0.2, 0.613, 0.006, 0.008, brass, F.metal);
  b.box(x, y + 0.427, z - 0.218, 0.506, 0.237, 0.029, brass, F.metal);
  const original = tag("光 记    /    24h", "单人取号", "#17423d", "#ffe2a2");
  const face = b.panel(
    original,
    x,
    y + 0.427,
    z - 0.234,
    0.481,
    0.21,
    pi,
  );
  const done = tag("底片留存七天", "A  0 2 7", "#342116", "#ffe2a2");
  ownResources(face, original, done);
  b.box(x + 0.077, y + 0.255, z - 0.226, 0.317, 0.046, 0.054, brass, F.metal);
  b.box(x + 0.077, y + 0.255, z - 0.255, 0.296, 0.019, 0.013, 0x120c0a, F.metal);
  for (let i = 0; i < 12; i++) b.box(x + 0.228 - 0.0277 * i, y + 0.16, z - 0.212, 0.011, 0.087, 0.012, 0x282924);
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) b.cyl(x + dx * 0.251, y + 0.328 + dy * 0.236, z - 0.213, 0.009, 0.013, brass, F.metal, 0, half);
  const bx = x - 0.174;
  b.cyl(bx, y + 0.199, z - 0.216, 0.068, 0.036, brass, F.metal, 0, half);
  b.cyl(bx, y + 0.199, z - 0.235, 0.055, 0.021, 0x310911, F.metal, 0, half);
  b.cyl(bx, y + 0.199, z - 0.252, 0.048, 0.031, 0xb52117, F.red, 0, half);
  const glow = b.glow(bx, y + 0.199, z - 0.28, 0.55, 0.55, 0xff3614, 0.61);
  const ticket = print(384, 440, (c, w, h) => {
    c.fillStyle = "#ffefd2";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#201a12";
    c.font = "bold 43px SimSun";
    c.fillText("光记照相馆", w / 2, 85);
    c.font = "bold 100px monospace";
    c.fillText("A027", w / 2, 208);
    c.font = "37px SimSun";
    c.fillText("一寸 · 一人", w / 2, 276);
    c.setLineDash([3, 8]);
    c.strokeRect(25, 28, w - 50, h - 56);
    for (let i = 0; i < 49; i++) c.fillRect(46 + 6 * i, 321, 1 + ((i * 31) % 5), 38);
  });
  const stub = b.panel(ticket, x + 0.077, y + 0.17, z - 0.326, 0.226, 0.244, pi, 0xffecd3, -0.62);
  b.animate((time, stage) => {
    face.material.map = stage ? done : original;
    glow.material.opacity = stage ? 0 : 0.51 + 0.26 * Math.sin(time * 4.4);
    stub.visible = !stage;
  });
}
function darkCloth(b: StudioBuild) {
  // The two doors to the processing room stay light-tight until the shutter opens.
  const fabric = new T.PlaneGeometry(1, 1, 96, 9);
  const points = fabric.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const u = points.getX(i) + 0.5;
    const v = points.getY(i) + 0.5;
    const fold = Math.sin(u * pi * 18 + v * 0.43);
    points.setXYZ(i, u, points.getY(i) + 0.006 * fold, 0.047 * fold + 0.011 * Math.cos(u * pi * 36));
  }
  fabric.computeVertexNormals();
  const silk = new T.MeshStandardMaterial({ color: 0x77232b, roughness: 0.82, side: T.DoubleSide });
  const panels: T.Mesh[] = [];
  for (const side of [-1, 1]) {
    const x = 3.66 * side;
    b.rod([x - 0.94, 2.257, 15.47], [x + 0.94, 2.257, 15.47], 0.017, brass, F.metal);
    for (const edge of [-1, 1]) {
      const flap = new T.Mesh(fabric, silk);
      flap.position.set(x + 0.944 * edge, 1.143, 15.49 + 0.009 * edge);
      flap.scale.set(-edge * 0.972, 2.205, 1);
      panels.push(flap);
      b.scene.add(flap);
    }
  }
  return (open: number) => {
    for (const fold of panels) {
      fold.scale.x = Math.sign(fold.scale.x) * (0.972 - 0.912 * open);
      fold.scale.z = 1 + open * 0.38;
    }
  };
}
function exitGlass(b: StudioBuild) {
  const { z } = studioDoor;
  const doors: T.Group[] = [];
  for (const side of [-1, 1]) {
    const panel = new T.Group();
    b.scene.add(panel);
    doors.push(panel);
    const rectangle = (
      x: number,
      y: number,
      w: number,
      h: number,
      depth: number,
      ink: number,
      matte = false,
    ) => {
      const m = new T.Mesh(
        new T.BoxGeometry(w, h, depth),
        matte ? new T.MeshBasicMaterial({ color: ink }) : new T.MeshStandardMaterial({ color: ink }),
      );
      m.position.set(x, y, 0);
      panel.add(m);
      return m;
    };
    rectangle(0, 1.232, 1.258, 2.464, 0.066, 0x41382d);
    const screen = rectangle(0, 1.545, 1.097, 1.498, 0.072, 0x5e3423, true);
    for (const dx of [-0.33, 0, 0.33]) rectangle(dx, 1.545, 0.016, 1.505, 0.087, 0x905434);
    for (const y of [0.873, 1.787, 2.185]) rectangle(0, y, 1.098, 0.027, 0.087, 0x986a43);
    rectangle(-0.55 * side, 1.068, 0.028, 0.33, 0.112, brass).position.z = -0.05;
    if (side === 1) b.panel(
        tag("营业至零点", "取件出口", "#281814", "#e69860"),
        0.001,
        2.616,
        z - 0.151,
        0.825,
        0.32,
        pi,
      );
    b.animate((_, stage) => {
      screen.material.color.setHex(stage >= 8 ? 0xefd3a5 : 0x733726);
    });
  }
  b.box(0, 2.91, z, 2.54, 0.94, 0.195, 0x282419, F.wood);
  b.box(0, 2.465, z - 0.118, 2.56, 0.056, 0.074, brass, F.metal);
  return (open: number) => {
    doors.forEach((panel, i) => {
      panel.position.set((i ? 1 : -1) * (0.629 + 1.253 * open), 0, z + 0.005);
    });
  };
}
export function studioTicket(b: StudioBuild) {
  dispenser(b);
  const cloth = darkCloth(b);
  const exit = exitGlass(b);
  return (stage: number, elapsed: number) => {
    const open = clamp(elapsed / 1.15);
    cloth(stage >= 3 ? 1 : stage === 2 ? clamp((elapsed - 5.53) / 1.27) : 0);
    exit(stage >= 8 ? open * open * (3 - 2 * open) : 0);
  };
}
