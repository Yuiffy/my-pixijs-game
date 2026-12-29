import * as T from "three";
import { scheduleView } from "./scheduleView";
import { office } from "./hoursOffice";
import { showroom } from "./hoursSale";
import { banquet } from "./hoursBanquet";
import { bright, paint, pi, piece, scene } from "./art";
import { cubes, errands, hoursBounds, sweep, type AfterHours } from "./afterHours";
import { Room, cloth, floor, half, oak, on, plaster, steel, ceiling, velvet } from "./hoursKit";

const brass = 0xbd905a;
const zinc = 0x7e9391;
const teal = 0x263b42;
const black = 0x18212a;
const lit = [0xd1f3ed, 0xffdb9e, 0xffb468];
const trim = [0x335362, 0x766353, 0x723526];
const walls = [0x9db4bc, 0xc9bcaa, 0xad7352];
function outside(k: Room) {
  const pane = k.picture(k.id === 1 ? "first-light.webp" : "rain-glass.webp");
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 4.48 + i * 5.74;
      const glass = k.sheet(6.775 * s, 1.995, z, 5.74, 2.99, pane, -s * half);
      if (k.id === 1) {
        const panel = glass.geometry.clone();
        const uv = panel.getAttribute("uv");
        for (let j = 0; j < uv.count; j++) {
          const u = ((s > 0 ? i : 2 - i) + uv.getX(j)) / 3;
          uv.setXY(j, u, 0.674 + uv.getY(j) * 0.319);
        }
        glass.geometry = panel;
      }
      glass.material.color.setHex(k.id === 0 ? 0x95afb7 : k.id === 1 ? 0xdcd7c8 : 0xc3876a);
      k.box(6.702 * s, 0.375, z, 0.13, 0.75, 5.732, walls[k.id], plaster);
      k.box(6.626 * s, 0.751, z, 0.31, 0.075, 5.76, teal, steel);
      k.box(6.665 * s, 2.95, z, 0.14, 0.178, 5.76, trim[k.id], steel);
      k.box(6.622 * s, 0.19, z, 0.064, 0.19, 5.73, trim[k.id], oak);
      for (let j = 0; j < 4; j++) {
        const u = z - 2.87 + j * 1.435;
        k.box(6.68 * s, 1.88, u, 0.155, 2.38, 0.11, black, steel);
        k.box(6.592 * s, 1.88, u, 0.024, 2.38, 0.028, zinc, steel);
        if (k.id === 0 && j % 3 === 1) {
          for (let n = 0; n < 18; n++) k.box(
              6.576 * s,
              2.943 - 0.081 * n,
              u + 0.72,
              0.122,
              0.03,
              1.38,
              0x848a88,
              steel,
              0,
              0,
              -s * 0.41,
            );
        } else if (k.id !== 0 && j % 2 === 0) {
          for (let n = 0; n < 7; n++) k.cyl(
              (6.41 + Math.sin(n * 2) * 0.055) * s,
              1.61,
              u + 0.067 * n,
              0.087,
              3.196,
              k.id === 2 ? 0x982b23 : 0xc2ae93,
              cloth,
            );
          k.cyl(s * 6.4, 1.06, u + 0.195, 0.286, 0.07, brass, steel);
        }
      }
      k.light(s * 6.39, z + 0.43, k.id === 1 ? 0xc3efff : 0x729fc1, 4.23, 0.91);
    }
  }
}
function ceilingAndFloor(k: Room) {
  const { id } = k;
  const wall = walls[id];
  k.box(0, -0.061, 13.41, 14.44, 0.123, 29, [0x4d6167, 0xb19778, 0x926e58][id], floor);
  k.box(0, 3.69, 12.8, 14.5, 0.19, 28.5, wall, ceiling);
  k.box(0, 1.8, -0.65, 14.5, 3.6, 0.19, wall, plaster);
  for (const sign of [-1, 1]) {
    k.box(1.87 * sign, 1.8, 0.396, 0.18, 3.68, 2.44, teal, plaster);
    k.box(sign * 4.32, 1.82, 1.51, 5.33, 3.65, 0.15, wall, plaster);
    k.box(4.32 * sign, 1.82, 19, 5.38, 3.71, 0.36, wall, plaster);
    if (id !== 2 || sign < 0) k.box(4.34 * sign, 1.83, 24.84, 5.44, 3.67, 0.56, trim[id], plaster);
    k.box(1.76 * sign, 1.81, 25.61, 0.19, 3.72, 2.54, trim[id], plaster);
    k.box(6.88 * sign, 1.9, 13.32, 0.18, 3.93, 27, wall, plaster);
    k.box(6.75 * sign, 1.76, 21.9, 0.21, 3.54, 6.08, trim[id], oak);
    for (let i = 0; i < 13; i++) {
      k.box(6.59 * sign, 1.76, 19.56 + i * 0.39, 0.15, 3.43, 0.04, brass, steel);
    }
    for (const t of [0, -0.45, 0.45]) {
      k.box(sign * 1.72, 1.69, 19 + t * 0.41, 0.132, 3.49, 0.12, teal, steel);
      k.box(sign * 1.72, 1.55, 24.46 + t * 0.4, 0.19, 3.12, 0.11, brass, steel);
    }
    k.box(sign * 1.645, 1.38, 18.753, 0.028, 2.7, 0.035, lit[id], on);
    k.box(sign * 1.635, 1.42, 24.34, 0.038, 2.76, 0.044, lit[id], on);
    for (const v of [1.45, 24.42]) k.box(sign * 1.78, 1.59, v, 0.18, 3.26, 0.15, trim[id], steel);
    if (id > 0) {
      k.box(sign * 1.72, 0.005, 12.1, 0.042, 0.008, 26, brass, steel);
      k.box(sign * 1.778, 0.005, 12.1, 0.016, 0.009, 26, brass, steel);
    }
    for (let n = 0; n < 14; n++) k.box(6.12 * sign, 3.39, n * 1.2 + 2.58, 1.4, 0.42, 0.062, trim[id], oak);
  }
  k.box(0, 3.24, 19, 4, 0.94, 0.63, trim[id], oak);
  k.box(0, 3.27, 24.8, 4.21, 0.954, 0.87, trim[id], oak);
  k.box(0, 3.18, 26.6, 3.8, 0.773, 0.27, trim[id], plaster);
  k.box(0, 3.17, 1.425, 4, 0.68, 0.35, trim[id], steel);
  k.box(0, 3.077, 0.36, 3.85, 0.33, 2.09, trim[id], plaster);
  k.light(0, 0.8, 0xffdfb1, 3.42, 0.87);
  k.light(0, 18.17, lit[id], 4.16, 0.75);
  k.light(0, 23.78, 0xa9e4d7, 4.7, 0.89);
  k.light(0, 26.52, 0xa4eee7, 3.59, 0.77);
  k.box(0, 2.898, 0.12, 2.29, 0.017, 0.293, lit[id], on);
  k.box(0, 2.787, 26.1, 0.81, 0.022, 0.458, 0xc8f3e9, on);
  for (const x of [-4.23, 0, 4.23]) for (let i = 0; i < 6; i++) {
      const z = 3.22 + i * 3.64;
      const brightLamp = x === 0 || i !== 1;
      const c = brightLamp ? lit[id] : 0x644c3d;
      const y = i === 5 ? 3.43 : 3.46;
      if (id === 0) {
        k.box(x, y + 0.032, z, 1.71, 0.14, 0.73, teal, steel);
        k.box(x, y - 0.039, z, 1.58, 0.03, 0.63, 0xb5b9aa, steel);
        for (const dx of [-0.16, 0, 0.16]) {
          k.box(x, y - 0.071, z + dx, 1.48, 0.034, 0.078, c, brightLamp ? on : steel);
        }
        for (let n = -7; n <= 7; n++) k.box(x + 0.1 * n, y - 0.079, z, 0.008, 0.05, 0.58, zinc, steel);
      } else {
        k.cyl(x, y - 0.04, z, 0.308, 0.129, brass, steel);
        k.cyl(x, y - 0.119, z, 0.254, 0.043, c, on);
        k.cyl(x, y - 0.04, z, 0.466, 0.04, 0x7d5b3b, steel);
        if (id === 2 && x) {
          k.line(x, y, z, x, 2.81, z, 0.012, brass);
          k.orb(x, 2.93, z, 0.646, 0.531, 0.646, 0xeb3820, velvet);
          k.cyl(x, 2.65, z, 0.149, 0.056, brass, steel);
          for (let u = 0; u < 8; u++) {
            const dx = Math.cos((u * pi) / 4);
            const dz = Math.sin((u * pi) / 4);
            k.line(
              x + dx * 0.058,
              2.633,
              z + dz * 0.058,
              x + dx * 0.041,
              2.43,
              z + dz * 0.054,
              0.012,
              0xe76a31,
              cloth,
            );
          }
        }
      }
      if (brightLamp) {
        k.glow(x, y - 0.143, z, 1.74, 0.83, lit[id], 0.117);
        k.light(x, z, lit[id], x ? 4.59 : 4.38, x ? 0.82 : 1.03);
      }
    }
  for (let i = -5; i <= 5; i++) k.box(i * 1.2, 3.575, 10.23, 0.024, 0.064, 16.97, trim[id], steel);
  for (let i = 0; i < 15; i++) k.box(0, 3.568, 1.802 + i * 1.2, 13.64, 0.06, 0.033, trim[id], steel);
  outside(k);
}
function scheduled(k: Room) {
  const { id } = k;
  const door = new T.Group();
  const twins = new T.Group();
  k.root.add(door, twins);
  const panels = [-1, 1].map((s) => {
    const part = new T.Group();
    door.add(part);
    piece(part, bright(id === 2 ? 0x6e2925 : 0x364c52), 0, 1.37, 0, 1.74, 2.76, 0.11);
    for (const y of [0.138, 0.24, 2.52, 2.65]) piece(part, bright(0x927856), 0, y, -0.057, 1.71, 0.019, 0.016);
    for (const dx of [-0.74, 0.74]) piece(part, bright(0x827456), dx, 1.38, -0.056, 0.019, 2.48, 0.028);
    piece(part, bright(0xccaa65), -0.737 * s, 1.18, -0.122, 0.055, 0.58, 0.066);
    return part;
  });
  door.position.z = 19.03;
  k.sign(0, 3.045, 18.659, 2.38, 0.414, "南 区 连 廊", "", "#183b3e", "#d6eacf");
  const blocks = k.sign(
    0,
    3.184,
    24.261,
    2.84,
    0.525,
    ["春 运　 棉川南站", "腊 月　 木棉花房", "江边　 末班船"][id],
    "",
    "#263d41",
    "#f7d298",
  );
  blocks.name = "gateway";
  for (const side of [-1, 1]) {
    const x = 4.25 * side;
    const red = side > 0;
    const passage = id === 2 && red;
    if (!passage) k.box(x, 1.351, 24.504, 2.38, 2.77, 0.205, red ? 0x773525 : 0x284647, oak);
    for (const s of [-1, 1]) {
      k.box(x + s * 1.16, 1.475, 24.287, 0.17, 2.965, 0.22, brass, steel);
      k.box(x + s * 1.072, 1.475, 24.316, 0.03, 2.925, 0.04, red ? 0xffaa80 : 0x97c4ba, on);
      if (!passage) k.box(x + s * 0.894, 1.49, 24.39, 0.034, 2.28, 0.036, brass, steel);
    }
    k.box(x, 2.833, 24.205, 2.53, 0.345, 0.29, trim[id], oak);
    if (!passage) k.box(x, 1.047, 24.319, 0.806, 0.096, 0.124, brass, steel);
    k.light(x, 23.7, red ? 0xff9269 : 0x8ac9c6, 4.69, 1.02);
    k.glow(x, 2.54, 24, 2.6, 0.78, red ? 0xf39758 : 0x9fe3ca, 0.249);
    k.box(x, 2.554, 24.212, 1.51, 0.045, 0.384, red ? 0xffaf76 : 0xc2efed, on);
    if (passage) {
      scheduleView(k);
      continue;
    }
    const label = id < 2 ? (red ? "机　房" : "库　房") : red ? "下一场" : "回　家";
    k.sign(
      x,
      1.78,
      24.373,
      1.338,
      0.566,
      label,
      id < 2 ? "非请勿入" : red ? "照安排走" : "203　南边二巷",
      red ? "#672417" : "#1c3936",
      red ? "#f8d79c" : "#e2e3c2",
    );
  }
  if (id === 2) {
    piece(twins, bright(0x1c302f), 0, 1.45, 24.75, 3.4, 2.88, 0.19);
    for (let j = 0; j < 26; j++) piece(twins, bright(0x435552), 0, 0.065 + 0.112 * j, 24.62, 3.31, 0.011, 0.038);
    const late = k.sign(
      0,
      1.594,
      24.54,
      1.87,
      0.655,
      "末班船已开",
      "需要两个自己的晚上",
      "#111d22",
      "#dcb887",
    );
    k.steps.push((h) => {
      twins.visible = !h.allowed;
      late.visible = !h.allowed;
    });
  }
  k.steps.push((h) => panels.forEach((q, i) => {
      q.position.x = (i * 2 - 1) * (0.868 + 1.693 * h.open);
    }),);
}
function narrowing(k: Room) {
  // Receipts appear at the ceiling and advance above each side table.
  // The moving parts never steal the player's path or snap the camera.
  const { id } = k;
  const words = [
    ["终稿", "终稿 2", "终稿　最终", "终稿 3　改"],
    ["首付", "利息", "下期应还", "第 360 期"],
    ["到场", "同意", "本人自愿", "早生贵子"],
  ][id];
  const print = paint(448, 704, (c, w, h) => {
    c.fillStyle = id === 2 ? "#a03a27" : "#d9d2b4";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = id === 2 ? "#f5d692" : "#704230";
    c.font = "bold 44px SimSun";
    c.fillText(words[2], w / 2, 99);
    for (let j = 0; j < 9; j++) {
      c.globalAlpha = 0.47;
      c.fillRect(38, 152 + j * 47, 372, 1);
      c.globalAlpha = 0.72;
      c.font = "22px SimSun";
      c.fillText(
        `${words[j % 4]}\u3000\u3000${(j + 1).toString().padStart(2, "0")}\u3000\u3000周宁`,
        w / 2,
        186 + j * 47,
      );
    }
    c.globalAlpha = 0.87;
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 5;
    c.strokeRect(202, 572, 201, 82);
    c.font = "bold 35px SimSun";
    c.fillText(words[3], 301, 629);
  });
  const flyers = new T.InstancedMesh(
    new T.PlaneGeometry(0.45, 0.711),
    new T.MeshBasicMaterial({ map: print, side: T.DoubleSide, color: id === 0 ? 0x978f7d : 0xb97d63 }),
    96,
  );
  flyers.frustumCulled = false;
  k.root.add(flyers);
  const o = new T.Object3D();
  k.steps.push((h, t) => {
    const force = h.inside ? h.spill : 0;
    flyers.visible = force > 0.01;
    if (!flyers.visible) return;
    for (let i = 0; i < 96; i++) {
      const dir = i % 2 ? 1 : -1;
      const q = cubes[Math.floor(i / 2) % 3];
      const f = Math.min(1, Math.max(0, 1.34 * force - (i % 16) * 0.022));
      const dx = (i % 8) * 0.392 - 1.372;
      o.position.set(
        dir * (q.x + dx * 0.68),
        3.96 - f * (1.33 + 0.62 * Math.abs(Math.sin(i * 14))),
        q.z + Math.cos(i * 7) * 0.97,
      );
      o.rotation.set(
        0.06 * Math.cos(i + t),
        pi + 1.14 * Math.cos(i) + 0.18 * Math.sin(t * 1.41 + i),
        0.133 * Math.sin(2 * i + t),
      );
      o.updateMatrix();
      flyers.setMatrixAt(i, o.matrix);
    }
    flyers.instanceMatrix.needsUpdate = true;
  });
}
export function workFloor(id: number) {
  const room = new Room(id);
  room.root.name = errands[id].where;
  room.hall = true;
  room.root.visible = false;
  scene.add(room.root);
  ceilingAndFloor(room);
  scheduled(room);
  narrowing(room);
  if (id === 2) lightSweep(room);
  if (id === 0) office(room);
  if (id === 1) showroom(room);
  if (id === 2) banquet(room);
  return room.bake();
}
export { hoursBounds };
export type { AfterHours };

function lightSweep(k: Room) {
  const cone = new T.Mesh(
    new T.CylinderGeometry(0.084, sweep.rx, 2.79, 46, 1, true),
    new T.ShaderMaterial({
      vertexShader: `
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      fragmentShader: `
      varying vec2 st;
      void main(){
        float fade=1.-st.y*.81;
        float edge=(.5-abs(st.x-.5));
        gl_FragColor=vec4(.87,.07,.014,.116*fade*(.81+.18*sin(68.*edge)));
        #include <colorspace_fragment>
      }
    `,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  cone.position.set(0, 1.402, sweep.z);
  cone.scale.z = sweep.rz / sweep.rx;
  const mask = new T.Mesh(
    new T.RingGeometry(0.96, 1, 56),
    new T.MeshBasicMaterial({ color: 0xffac65, transparent: true, opacity: 0.5, depthWrite: false }),
  );
  mask.rotation.x = -half;
  mask.position.set(0, 0.027, sweep.z);
  mask.scale.set(sweep.rx, sweep.rz, 1);
  const stamp = paint(320, 512, (c, w, h) => {
    c.fillStyle = "#ffbd77";
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 9;
    c.strokeRect(15, 24, w - 30, h - 48);
    c.lineWidth = 3;
    c.strokeRect(26, 36, w - 52, h - 72);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 121px SimSun,serif";
    ["本", "人", "自", "愿"].forEach((word, i) => c.fillText(word, i % 2 ? 222 : 97, i < 2 ? 147 : 358));
  });
  const ink = new T.Mesh(
    new T.PlaneGeometry(0.93, 2.37),
    new T.MeshBasicMaterial({ map: stamp, transparent: true, opacity: 0.52, depthWrite: false, blending: T.AdditiveBlending }),
  );
  ink.rotation.set(-half, pi, 0, "YXZ");
  ink.position.set(0, 0.024, sweep.z);
  k.root.add(mask, cone, ink);
  const band = k.glow(0, 2.828, sweep.z, 1.88, 1.1, 0xed3719, 0.49);
  k.steps.push((h) => {
    cone.visible = h.inside && h.carried;
    band.visible = h.inside && h.carried;
    mask.visible = h.inside && h.carried;
    ink.visible = cone.visible;
    ink.position.x = h.scan;
    cone.position.x = h.scan;
    band.position.x = h.scan;
    mask.position.x = h.scan;
  });
}
