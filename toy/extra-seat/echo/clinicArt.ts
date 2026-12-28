import { paint } from "./art";
import { ownResources } from "./firstFrame";
import { queues, screenY } from "./clinic";
import { on, steel, type Room } from "./hoursKit";

// A small tear-off stub stays with the passbook. The same stub can turn
// up again under the glasses, even when the player took the deposit route.
export function queueStub(held: boolean) {
  return paint(364, 202, (c, w, h) => {
    c.fillStyle = "#f4edcf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#286961";
    c.fillRect(0, 0, w, 44);
    c.fillStyle = "#fff2d2";
    c.font = "bold 25px Microsoft YaHei";
    c.fillText("口 腔 科", 18, 32);
    c.font = "21px Microsoft YaHei";
    c.fillText("复诊　候诊联", 220, 30);
    c.fillStyle = "#173e39";
    c.font = "bold 86px Consolas,monospace";
    c.fillText("017", 17, 131);
    c.font = "21px SimSun";
    c.fillText("周　先生", 23, 177);
    for (let i = 0; i < 32; i++) c.fillRect(196 + i * 4.3, 147, i % 3 ? 1.4 : 3, 27);
    if (!held) return;
    c.translate(261, 99);
    c.rotate(-0.17);
    c.strokeStyle = "#994438";
    c.fillStyle = "#994438";
    c.lineWidth = 4;
    c.strokeRect(-75, -32, 150, 63);
    c.font = "bold 31px SimSun";
    c.textAlign = "center";
    c.fillText("已 留 号", 0, 11);
  });
}

function display(heading: string, number: string, note: string, color: string) {
  return paint(568, 256, (c, w, h) => {
    c.fillStyle = "#0c2224";
    c.fillRect(0, 0, w, h);
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = "bold 122px Consolas,monospace";
    c.fillText(number, 174, 167);
    c.fillRect(321, 49, 2, 158);
    c.font = "bold 44px Microsoft YaHei";
    c.fillText(heading, 445, 112);
    c.font = "31px Microsoft YaHei";
    c.fillText(note, 445, 172);
    c.fillStyle = "#0003";
    for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1);
  });
}

export function queueScreens(k: Room) {
  const warm = "#fedda2";
  const settled = display("口腔科", "017", "已留号", "#cef3c9");
  const wait = display("候诊区", "···", "准备叫号", "#caefdd");
  queues.forEach(({ x, z, front, number }, i) => {
    const start = i === 2 ? 0.97 : 0.031;
    const y = screenY;
    const back = z - front * 0.073;
    const bottom = y - 0.184;
    const shell = 0x273333;
    const gold = 0xaa864b;
    // Sales counters use small brass-supported LED call boards.
    k.cyl(x, start + 0.018, back, i === 2 ? 0.091 : 0.158, 0.036, shell, steel);
    k.cyl(x, start + 0.039, back, 0.087, 0.014, gold, steel);
    k.cyl(x, (bottom + start) / 2, back, 0.023, bottom - start, gold, steel);
    k.cyl(x, bottom - 0.016, back, 0.051, 0.106, shell, steel);
    k.box(x, y, back, 0.85, 0.423, 0.123, shell, steel);
    k.box(x, y, z - front * 0.008, 0.811, 0.377, 0.009, gold, steel);
    for (const dx of [-0.405, 0.405]) {
      k.orb(x + dx, y - 0.195, z - front * 0.009, 0.009, 0.009, 0.008, 0xffe69b, on);
    }
    const normal = display(["咨询", "签约", "交付"][i], `18-0${i + 1}`, "接待中", warm);
    const queue = display("口腔科", number, "请到诊", "#acf3e2");
    const retry = display("口腔科", number, "号码不符", "#ffab8c");
    const panel = k.sheet(x, y, z, 0.79, 0.358, normal, front === 1 ? 0 : Math.PI);
    ownResources(panel, normal, queue, retry, wait, settled);
    const glow = k.glow(x, y, z + front * 0.04, 1.9, 1.21, 0x70ffd9, 0);
    k.steps.push(({ clinic }) => {
      const lit = clinic.age > 0 && clinic.light > 0.02;
      panel.material.map = !lit
        ? normal
        : clinic.age < 1.16
          ? wait
          : clinic.missed === i
            ? retry
            : clinic.held && number === "017"
              ? settled
              : queue;
      glow.visible = lit;
      glow.material.opacity = clinic.light * (0.07 + 0.34 * clinic.pulse(i));
    });
  });
}
