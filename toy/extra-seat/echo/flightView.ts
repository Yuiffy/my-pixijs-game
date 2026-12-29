import * as T from "three";
import { glow, half, paint, pi, plane, scene, shadow, vec } from "./art";
import { shutters } from "./lastFlight";
import { clamp } from "./plan";
import type { Play } from "./play";
import { furnishing } from "./reunionFurniture";
import { foldedRedUmbrella } from "./reunionUmbrella";
import { angleDelta, ramp } from "./walker";

function warningBoard() {
  return paint(512, 104, (c, w, h) => {
    c.fillStyle = "#053d33";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ddffe9";
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#dbfff0";
    c.font = "bold 49px Microsoft YaHei, sans-serif";
    c.textAlign = "center";
    c.fillText("紧 急 出 口", w / 2, 57);
    c.font = "bold 21px sans-serif";
    c.fillText("E M E R G E N C Y   E X I T", w / 2, 86);
    for (const x of [65, w - 65]) {
      c.beginPath();
      c.moveTo(x, h / 2 - 25);
      c.lineTo(x - 25, h / 2 + 2);
      c.moveTo(x, h / 2 - 25);
      c.lineTo(x + 25, h / 2 + 2);
      c.moveTo(x, h / 2 - 25);
      c.lineTo(x, h / 2 + 26);
      c.lineJoin = "round";
      c.lineCap = "round";
      c.lineWidth = 10;
      c.stroke();
    }
  });
}

function turnSign(right: boolean) {
  const map = paint(448, 99, (c, w, h) => {
    c.fillStyle = "#101f1b";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#aafbe2";
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#aafbe2";
    c.font = "bold 48px Microsoft YaHei, sans-serif";
    c.fillText("安全出口", right ? 28 : 220, 58);
    c.font = "bold 21px sans-serif";
    c.fillText("E M E R G E N C Y   E X I T", right ? 34 : 225, 84);
    if (!right) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    for (const x of [278, 321, 364]) {
      c.lineWidth = 16;
      c.beginPath();
      c.moveTo(x, 19);
      c.lineTo(x + 32, 49);
      c.lineTo(x, 80);
      c.stroke();
    }
  });
  return new T.MeshBasicMaterial({ map });
}
function roll() {
  const texture = paint(1280, 768, (c, w, h) => {
    for (let i = 0; i < 32; i++) {
      const y = i * 24;
      const slat = c.createLinearGradient(0, y, 0, y + 24);
      for (const [u, col] of [
        [0, "#352e29"],
        [0.11, "#928372"],
        [0.19, "#857f74"],
        [0.74, "#514d48"],
        [0.88, "#938677"],
        [1, "#282221"],
      ] as const) slat.addColorStop(u, col);
      c.fillStyle = slat;
      c.fillRect(0, y, w, 24);
      for (const x of [21, 44, w - 21, w - 44]) {
        c.fillStyle = "#362c23";
        c.fillRect(x, y + 8, 5, 5);
        c.fillStyle = "#d4c7af";
        c.fillRect(x + 1, y + 9, 3, 2);
      }
    }
    for (let i = 0; i < 80; i++) {
      c.fillStyle = i % 2 ? "#af967118" : "#19140e11";
      c.fillRect(i * 16, 0, 3 + ((i * 7) % 49), h);
    }
    c.fillStyle = "#161613";
    c.fillRect(0, h - 51, w, 51);
    c.fillStyle = "#e8b057";
    for (let i = -1; i < 17; i++) {
      c.beginPath();
      c.moveTo(i * 80, h - 3);
      c.lineTo(i * 80 + 40, h - 3);
      c.lineTo(i * 80 + 86, h - 47);
      c.lineTo(i * 80 + 46, h - 47);
      c.closePath();
      c.fill();
    }
    c.save();
    c.fillStyle = "#712323d4";
    c.fillRect(w / 2 - 131, 382, 262, 61);
    c.fillStyle = "#f0d8af";
    c.textAlign = "center";
    c.font = "bold 34px Microsoft YaHei, sans-serif";
    c.fillText("卷 帘 下 禁 站", w / 2, 426);
    c.restore();
  });
  return new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide });
}

function frames() {
  const k = furnishing(2.06);
  const metal = 0x57463b;
  k.cuboid(0, 3.241, 0, 5.56, 0.377, 0.434, metal, 0.021);
  k.cuboid(0, 3.082, 0, 5.561, 0.06, 0.454, 0x976d44);
  for (const s of [-1, 1]) {
    k.cuboid(0, 3.274, 0.221 * s, 1.69, 0.366, 0.048, 0x131b1b, 0.013);
    const x = s * 2.713;
    k.cuboid(x, 1.56, 0, 0.116, 3.12, 0.291, metal, 0.022);
    k.cuboid(x, 1.56, -0.147, 0.063, 3.12, 0.024, 0x94623f);
    k.cuboid(x, 1.14, -0.14, 0.152, 0.314, 0.119, 0x493839, 0.01);
    k.cuboid(x, 1.14, -0.197, 0.142, 0.301, 0.028, 0xa88f6b);
    k.shape(x, 1.083, -0.216, 0.081, 0.081, 0.052, 0xd23a22);
    k.shape(x, 1.213, -0.216, 0.081, 0.081, 0.052, 0x347059);
    for (let j = 0; j < 5; j++) k.cuboid(
        s * (2.157 + j * 0.091),
        3.233,
        -0.22,
        0.041,
        0.158,
        0.016,
        0x261e1c,
      );
  }
  return new T.Mesh(
    k.finish(),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
}

export function flightView() {
  const kit = frames();
  const blinds = roll();
  const sign = new T.MeshBasicMaterial({ map: warningBoard() });
  const strip = paint(128, 128, (c, w) => {
    c.strokeStyle = "#c6fff0";
    c.lineWidth = 13;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(14, 88);
    c.lineTo(w * 0.5, 41);
    c.lineTo(w - 14, 88);
    c.stroke();
  });
  const portals = shutters.map((q, i) => {
    const rack = kit.clone();
    rack.position.set(q.x, 0, q.z);
    scene.add(rack);
    const shade = plane(blinds, q.x, 5, q.z, 5.368, 3.123, pi);
    const halo = sign.clone();
    const lamp = plane(halo, q.x, 3.274, q.z - 0.247, 1.609, 0.32, pi);
    const next = shutters[i + 1]?.z ?? 78;
    const guide = plane(
      turnSign(i !== 1),
      q.x,
      0.978,
      next - 0.178,
      1.062,
      0.233,
      pi,
    );
    const arrow = glow(q.x, 1.024, next - 0.22, 0x86ffdc, 1.79, 0.67, 0.219);
    const beam = glow(q.x, 3.27, q.z - 0.29, 0x73ffbd, 3.32, 0.93, 0.288);
    const leds = new T.Group();
    scene.add(leds);
    const track = Array.from({ length: 3 }, (_, j) => {
      const mark = new T.MeshBasicMaterial({
        map: strip,
        transparent: true,
        depthWrite: false,
      });
      return plane(
        mark,
        q.x,
        0.041,
        q.z - 1.833 + j * 0.55,
        0.63,
        0.59,
        pi,
        0,
        -half,
        leds,
      );
    });
    return (p: Play) => {
      const s = p.story;
      const live = s.chase && s.last;
      rack.visible = s.last || p.z > 45;
      lamp.visible = rack.visible;
      guide.visible = rack.visible;
      arrow.visible = live;
      beam.visible = rack.visible;
      leds.visible = live;
      const gate = s.flight.gates[i];
      const f = gate.closed;
      shade.visible = f > 0;
      if (shade.visible) {
        shade.rotation.y = p.z > q.z ? 0 : pi;
        shade.position.y = 4.648 - 3.086 * f;
        shade.position.z =
          q.z + Math.sin(gate.bang * 37) * 0.075 * Math.exp(-gate.bang * 5);
      }
      // An armed gate is still a way out. The relay changes first. Only
      // interrupt the green path once the player has crossed the sensor.
      const blocked = q.box.h > 0;
      const hue = blocked ? 0xff694b : gate.armed ? 0xffb351 : 0x70ffb5;
      beam.material.color.setHex(hue);
      beam.material.opacity = live
        ? 0.46 + 0.15 * Math.sin(p.clock * 8)
        : 0.217;
      halo.color.setHex(live ? hue : 0xadd0b1);
      if (live) track.forEach((m, j) => {
          (m.material as T.MeshBasicMaterial).color.setHex(blocked ? 0xff694b : 0x70ffb5);
          m.material.opacity =
            0.43 + 0.53 * (0.5 + 0.5 * Math.cos(7.996 * p.clock - 1.27 * j));
        });
    };
  });
  const folded = foldedRedUmbrella();
  scene.add(folded);
  const contact = shadow(220, 56, 0.4, 1.66);
  return (p: Play, palm: T.Object3D) => {
    const s = p.story;
    const f = s.flight;
    portals.forEach((render) => render(p));
    folded.visible = s.last && (s.chase || (s.kind && s.cover < 0.25));
    contact.visible = false;
    if (!folded.visible) return;
    if (s.kind) {
      palm.getWorldPosition(folded.position);
      folded.quaternion.setFromUnitVectors(
        vec(0, 1, 0),
        palm.getWorldDirection(vec(0, 0, 0)),
      );
      const shrink = 1 - ramp(s.cover / 0.25);
      folded.scale.set(shrink, 1, shrink);
      return;
    }
    const { from, dropped, along, grip } = f;
    const t = s.chaseTime;
    const flight = f.landingTime;
    const air = clamp(t / flight);
    const since = Math.max(0, t - flight);
    const bounce =
      Math.sin(pi * clamp(since / 0.217)) * 0.096 +
      Math.sin(pi * clamp((since - 0.222) / 0.11)) * 0.02;
    folded.scale.setScalar(1);
    folded.position.set(
      from.x + (dropped.x - from.x) * air,
      Math.max(0.089, from.y - 4.9 * t * t) + bounce,
      from.z + (dropped.z - from.z) * air,
    );
    const axis = from.yaw + 0.48;
    const yaw = axis + angleDelta(along - axis) * ramp(air);
    folded.rotation.set(
      half + (0.103 - from.pitch) * (1 - air) + bounce * 1.13,
      yaw,
      pi * 0.81 * (1 - air),
      "YXZ",
    );
    contact.visible = air > 0.811 && grip < 0.96;
    if (contact.visible) {
      contact.position.set(
        folded.position.x + 0.42 * Math.sin(along),
        0.039,
        folded.position.z + 0.42 * Math.cos(along),
      );
      contact.rotation.y = along;
      contact.scale.x = (1 - grip) * (0.57 + 0.48 * bounce);
    }
    if (grip > 0) {
      folded.position.lerp(palm.getWorldPosition(vec(0, 0, 0)), grip);
      const spin = new T.Quaternion().setFromUnitVectors(
        vec(0, 1, 0),
        palm.getWorldDirection(vec(0, 0, 0)),
      );
      folded.quaternion.slerp(spin, grip);
    }
  };
}
