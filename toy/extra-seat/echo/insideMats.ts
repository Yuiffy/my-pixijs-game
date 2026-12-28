import * as T from "three";
import { box, glow, half, paint, pi, plane, tube } from "./art";
import { delay } from "./echoes";
import { clamp, shifts } from "./plan";
import type { Play } from "./play";
import { arc, base as y, oval, tau } from "./insideCraft";
import { contact } from "./insideShade";

// Embroidered welcome mats. The outside of the medallion matches the trigger
// radius exactly. The sign fills while recording, then drains on replay.
function cloth(feast: boolean) {
  return paint(704, 704, (c, w, h) => {
    const color = c.createRadialGradient(352, 352, 38, 352, 352, 500);
    color.addColorStop(0, feast ? "#992d21" : "#305465");
    color.addColorStop(0.73, feast ? "#691912" : "#1c303c");
    color.addColorStop(1, feast ? "#2e1011" : "#0e181b");
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = feast ? "#c47937" : "#829591";
    c.lineWidth = 3;
    c.strokeRect(8, 8, 688, 688);
    c.strokeRect(16, 16, 672, 672);
    c.translate(352, 352);
    for (let k = 0; k < 4; k++) {
      c.rotate(half);
      c.strokeRect(-320, -320, 41, 41);
      c.strokeRect(-309, -309, 41, 41);
      c.beginPath();
      c.moveTo(-184, -321);
      c.lineTo(-266, -321);
      c.lineTo(-266, -266);
      c.lineTo(-321, -266);
      c.lineTo(-321, -184);
      c.stroke();
    }
    c.strokeStyle = feast ? "#b3582a" : "#557376";
    for (let i = 0; i < 36; i++) {
      c.rotate(tau / 36);
      if (feast) {
        c.beginPath();
        c.moveTo(0, -133);
        c.bezierCurveTo(-30, -171, -43, -213, 0, -266);
        c.bezierCurveTo(43, -213, 30, -171, 0, -133);
        c.stroke();
      } else c.strokeRect(-5, -266, 10, i % 3 ? 18 : 56);
    }
    for (const r of [148, 157, 277, 291, 324]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    for (let j = -350; j < 352; j += 2) {
      c.fillStyle = "#ffffff0d";
      c.fillRect(j, -350, 1, 700);
      c.fillStyle = "#11101435";
      c.fillRect(-350, j, 700, 1);
    }
  });
}

function thread() {
  return paint(640, 640, (c) => {
    c.translate(320, 320);
    c.strokeStyle = "#fff";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 0, 309, 0, tau);
    c.stroke();
    c.lineWidth = 8;
    c.setLineDash([11, 5]);
    c.beginPath();
    c.arc(0, 0, 292, 0, tau);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 145, 0, tau);
    c.stroke();
    for (const s of [-1, 1]) {
      c.save();
      c.translate(57 * s, 0);
      c.scale(s, 1);
      c.rotate(0.131);
      c.fillStyle = "#fff";
      c.beginPath();
      c.moveTo(-28, 16);
      c.bezierCurveTo(-23, -12, -44, -44, -32, -86);
      c.bezierCurveTo(-21, -128, 26, -112, 35, -68);
      c.bezierCurveTo(42, -38, 23, -2, 26, 15);
      c.closePath();
      c.fill();
      c.beginPath();
      c.roundRect(-28, 28, 54, 59, 19);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      for (let j = -5; j <= 4; j++) {
        if (j === 1) continue;
        c.beginPath();
        c.moveTo(-38, 16 * j);
        c.lineTo(0, 16 * j - 8);
        c.lineTo(38, 16 * j);
        c.stroke();
      }
      c.restore();
    }
  });
}

function plaque(feast: boolean, title: string, sub: string) {
  return new T.MeshBasicMaterial({
    map: paint(576, 192, (c, w, h) => {
      const light = c.createLinearGradient(0, 0, w, h);
      light.addColorStop(0, feast ? "#5e1413" : "#13242c");
      light.addColorStop(0.43, feast ? "#aa3521" : "#28586a");
      light.addColorStop(1, feast ? "#611613" : "#112831");
      c.fillStyle = light;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = feast ? "#de9d4f" : "#91c4c5";
      c.lineWidth = 3;
      c.strokeRect(9, 9, w - 18, h - 18);
      c.fillStyle = feast ? "#ffe1a1" : "#c1e0da";
      c.textAlign = "center";
      c.font = feast ? "bold 84px KaiTi" : "bold 78px Microsoft YaHei";
      c.fillText(title.split("").join(" "), w / 2, 104);
      c.font = "32px Microsoft YaHei";
      c.fillText(sub, w / 2, 154);
      for (const s of [-1, 1]) {
        const x = w / 2 + s * 196;
        c.beginPath();
        c.moveTo(x + s * 24, 70);
        c.lineTo(x, 44);
        c.lineTo(x - s * 24, 70);
        c.lineTo(x, 96);
        c.closePath();
        c.stroke();
        c.fillRect(x - 8, 63, 16, 14);
      }
    }),
  });
}

export function clockPlaces(room: number) {
  const feast = room === 1;
  const mat = new T.MeshBasicMaterial({ map: cloth(feast) });
  const shoes = thread();
  const wood = feast ? 0x5b2218 : 0x233d47;
  const metal = feast ? 0xa97538 : 0x718985;
  const pads = shifts[room].map(({ x, z, name }, index) => {
    const side = Math.sign(x);
    const angle = side ? -side * half : pi;
    const light = new T.MeshBasicMaterial({
      color: 0xffb75e,
      map: shoes,
      transparent: true,
      depthWrite: false,
    });
    contact(x, y + 0.012, z, 4.14, 4.14, 0.87);
    box(x, y + 0.021, z, 2.84, 0.041, 2.84, 0x28201b);
    plane(mat, x, y + 0.045, z, 2.834, 2.834, angle, 0, -half);
    plane(light, x, y + 0.048, z, 2.815, 2.815, angle, 0, -half);
    const sub = (feast ? ["夜 班", "喜 宴", "留 给 小 宁"] : ["夜 间 打 卡", "等 你 吃 饭"])[index];
    const ink = plaque(feast, name, sub);
    const sign = y + 2.43;
    const along = Math.sin(angle);
    const across = Math.cos(angle);
    box(x, sign, z, 1.858, 0.679, 0.114, wood, 2, angle);
    for (const s of [-1, 1]) {
      plane(
        ink,
        x + along * s * 0.063,
        sign,
        z + across * s * 0.063,
        1.79,
        0.596,
        s > 0 ? angle : angle + pi,
      );
      box(x, sign + 0.317 * s, z, 1.891, 0.031, 0.134, metal, 5, angle);
      const a = x + across * 0.731 * s;
      const b = z - along * 0.731 * s;
      tube(a, sign + 0.315, b, a, y + 2.982, b, 0.012, metal);
      if (feast) {
        oval(a, sign - 0.411, b, 0.056, 0.137, 0.056, 0xcd842c);
        for (let j = -2; j <= 2; j++) arc(
            [
              [a, sign - 0.432, b],
              [a + 0.011 * j, sign - 0.494, b],
              [a + 0.018 * j, sign - 0.594, b],
            ],
            0.011,
            0xbf3321,
            4,
          );
      }
    }
    const bar = new T.MeshBasicMaterial({ color: 0xffcf75 });
    const barX = x + along * 0.072;
    const barZ = z + across * 0.072;
    const strip = plane(bar, barX, sign - 0.281, barZ, 1.61, 0.023, angle);
    const aura = glow(x, y + 0.157, z, 0xff9939, 2.9, 0.56, 0.29);
    return (g: Play) => {
      const active = g.region === room + 5;
      const done = g.echoes.open[room];
      const held = g.side.occupies(room, index);
      const on = done || held || (active && g.echoes.occupied[index]);
      light.color.setHex(on ? 0x82e4ce : 0xffb857);
      light.opacity = on ? 0.91 : 0.77 + Math.sin(g.clock * 1.7 + index) * 0.11;
      aura.material.color.copy(light.color);
      aura.material.opacity = on ? 0.373 : 0.189;
      strip.visible = active && on;
      if (!strip.visible) return;
      // A thicker, one-ended countdown stays distinct from the player's
      // centred sweep even when the colours look the same.
      const replay = done || held ? 0 : g.echoes.replayFraction(index, g.clock);
      const offset = replay ? 0.805 * (1 - replay) : 0;
      bar.color.setHex(replay ? 0xffffda : 0x83ffcb);
      strip.position.x = barX - across * offset;
      strip.position.z = barZ + along * offset;
      strip.scale.x = done || held ? 1 : replay || clamp(g.echoes.atPad[index] / delay);
      strip.scale.y = replay ? 1.48 : 1;
    };
  });
  return (g: Play) => pads.forEach((pad) => pad(g));
}
