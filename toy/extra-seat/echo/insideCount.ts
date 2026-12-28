import * as T from "three";
import type { Play } from "./play";
import { paint, piece, plane, pi, scene } from "./art";
import { base } from "./insideCraft";
import { panels, shifts, shiftDisplay } from "./plan";

// A restaurant seating register and a matching office attendance board. Their
// order mirrors the physical places the player sees when facing either door.
function notice(title: string, feast: boolean, direction: number) {
  return paint(392, 278, (c, w, h) => {
    const ink = feast ? "#f3c27c" : "#c2dce2";
    const wash = c.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, feast ? "#b24627" : "#35657a");
    wash.addColorStop(0.37, feast ? "#88311b" : "#22465d");
    wash.addColorStop(1, feast ? "#552218" : "#192c33");
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = ink;
    c.fillStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(6, 6, w - 12, h - 12);
    if (feast) {
      for (const x of [25, w - 25]) for (const y of [25, h - 25]) {
          c.strokeRect(x - 9, y - 9, 18, 18);
        }
    }
    c.save();
    c.translate(w / 2, 61);
    if (direction) {
      c.scale(direction, 1);
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(-50, 0);
      c.lineTo(52, 0);
      c.lineTo(25, -23);
      c.moveTo(52, 0);
      c.lineTo(25, 23);
      c.stroke();
    } else {
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(s * 19, -5, 12, 16, -s * 0.19, 0, 2 * pi);
        c.fill();
        c.beginPath();
        c.ellipse(s * 18, 19, 9, 6, 0, 0, 2 * pi);
        c.fill();
      }
    }
    c.restore();
    c.font = feast ? "bold 101px KaiTi" : "bold 94px Microsoft YaHei";
    c.textAlign = "center";
    c.fillText(title, w / 2, 186);
    c.fillStyle = "#120c0a";
    c.fillRect(87, 215, 218, 31);
    c.fillStyle = ink;
    for (const x of [30, w - 30]) {
      c.beginPath();
      c.arc(x, h * 0.49, 6, 0, 2 * pi);
      c.fill();
    }
  });
}

export function attendance(room: number) {
  const panel = panels[room + 5];
  const feast = room === 1;
  const group = new T.Group();
  group.position.z = panel.z - 0.173;
  scene.add(group);
  piece(
    group,
    new T.MeshBasicMaterial({ color: feast ? 0x562018 : 0x12212b }),
    0,
    0,
    0,
    2.91,
    0.858,
    0.061,
  );
  const entries = shiftDisplay[room].map((index, i) => {
    const info = shifts[room][index];
    const dir = Math.sign(info.x);
    const x = feast ? (1 - i) * 0.932 : (0.5 - i) * 1.365;
    const w = feast ? 0.894 : 1.296;
    const ink = new T.MeshBasicMaterial({ map: notice(info.name, feast, -dir) });
    const letter = plane(ink, x, 0, -0.034, w, 0.724, pi, 0, 0, group);
    const lamp = new T.MeshBasicMaterial({ color: 0xb68741 });
    const bulb = piece(group, lamp, x, -0.237, -0.046, w * 0.504, 0.041, 0.012);
    let lit = 0;
    return (p: Play, dt: number) => {
      const on =
        p.echoes.open[room] ||
        p.side.occupies(room, index) ||
        (p.region === room + 5 && p.echoes.occupied[index]);
      lit += (Number(on) - lit) * (1 - Math.exp(-13 * dt));
      const pulse = 0.5 + 0.5 * Math.sin(p.clock * 3.28 + i);
      lamp.color.setRGB(
        0.355 + 0.251 * pulse - 0.25 * lit,
        0.088 + 0.151 * pulse + 0.723 * lit,
        0.027 + 0.709 * lit,
      );
      bulb.scale.x = w * (0.193 + 0.31 * lit);
      ink.color.setRGB(0.91 - 0.36 * lit, 0.823 + 0.531 * lit, 0.777 + 0.611 * lit);
      const offset = 0.043 * lit - 0.021;
      letter.position.y = offset;
      bulb.position.y = offset - 0.237;
    };
  });
  let clock = -1;
  return (p: Play) => {
    group.visible = panel.slide < 0.85 && p.region >= room + 4;
    if (!group.visible) return;
    group.position.y = base + 1.39 - 2.69 * panel.slide;
    const dt = p.clock - clock;
    clock = p.clock;
    entries.forEach((entry) => entry(p, dt > 0 ? dt : 0.075));
  };
}
