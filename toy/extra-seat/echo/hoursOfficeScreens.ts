import * as T from "three";
import { ownResources } from "./firstFrame";
import { paint, pi } from "./art";
import type { Room } from "./hoursKit";

function desktop(alternate: boolean) {
  return paint(576, 336, (c, w, h) => {
    const line = (x: number, y: number, a: number, b: number, color: string) => {
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    };
    c.fillStyle = "#101d2a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#263646";
    c.fillRect(0, 0, w, 34);
    c.fillRect(0, 34, 32, h);
    c.fillRect(w - 126, 34, 126, h);
    c.fillStyle = "#9eb8bc";
    c.font = "15px Microsoft YaHei";
    c.fillText(alternate ? "最终稿  改小字  073" : "最终稿  改回上一版  074", 37, 22);
    c.fillText("21:47", 516, 22);
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i === 4 ? "#eba94f" : "#8b9ca3";
      c.fillRect(8, 49 + 26 * i, 12, 12);
      c.fillStyle = "#1d2937";
      c.fillRect(w - 118, 103 + i * 22, 108, 19);
      c.fillStyle = i === 2 ? "#c98262" : "#4d757f";
      c.fillRect(w - 108, 110 + i * 22, 59 + (i % 4) * 9, 7);
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = ["#f3c791", "#b75d54", "#354859", "#5b908c", "#d0b198", "#6c5756"][i];
      c.fillRect(w - 119 + i * 18, 50, 17, 37);
    }
    if (alternate) {
      c.fillStyle = "#225170";
      c.fillRect(68, 54, 345, 249);
      for (let i = 0; i < 18; i++) line(68 + i * 20, 54, 68 + i * 20, 303, "#a1bfd035");
      for (let i = 0; i < 13; i++) line(68, 54 + i * 20, 413, 54 + i * 20, "#a1bfd035");
      c.strokeStyle = "#94c3cf";
      c.lineWidth = 4;
      c.strokeRect(103, 89, 273, 179);
      c.strokeRect(233, 89, 143, 74);
      line(103, 180, 181, 180, "#94c3cf");
      line(162, 180, 162, 267, "#94c3cf");
      line(230, 234, 376, 234, "#94c3cf");
      c.lineWidth = 2;
      for (let i = 0; i < 6; i++) line(328 + i * 7, 236, 328 + i * 7, 266, "#94c3cf");
    } else {
      // The poster is a smaller version of what is waiting in the viewer.
      const sky = c.createLinearGradient(0, 70, 0, 284);
      sky.addColorStop(0, "#527784");
      sky.addColorStop(0.47, "#dc9a65");
      sky.addColorStop(1, "#294655");
      c.fillStyle = sky;
      c.fillRect(72, 66, 338, 227);
      c.beginPath();
      c.arc(310, 151, 37, 0, pi * 2);
      c.fillStyle = "#ffdb95";
      c.fill();
      c.fillStyle = "#294557";
      c.fillRect(72, 188, 338, 105);
      c.fillStyle = "#83a797";
      for (let i = 0; i < 10; i++) c.fillRect(296 - (i % 4) * 15, 191 + i * 8, 13 + (i % 3) * 34, 3);
      c.fillStyle = "#112d3e";
      c.fillRect(106, 161, 141, 49);
      c.fillRect(130, 140, 81, 23);
      c.fillStyle = "#f3b965";
      for (let i = 0; i < 7; i++) c.fillRect(117 + i * 17, 172, 9, 10);
      c.fillStyle = "#ffe6ad";
      c.font = "bold 30px SimSun";
      c.fillText("周 六 放 映 会", 94, 263);
      line(84, 60, 84, 301, "#79fcff83");
      line(65, 229, 423, 229, "#79fcff83");
    }
  });
}

export function monitors(k: Room) {
  const stations: T.Matrix4[][] = [[], []];
  function screen(x: number, y: number, z: number, yaw: number, index: number) {
    stations[(index + Number(index > 4)) % 2].push(
      new T.Matrix4().makeRotationY(pi + yaw).setPosition(x, y, z),
    );
  }
  function install() {
    const faces = [desktop(false), desktop(true)];
    const repeated = paint(576, 336, (c, w, h) => {
      c.fillStyle = "#102331";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        const x = 19 + 34 * i;
        const y = 9 + 26 * i;
        c.fillStyle = "#1e2b37";
        c.fillRect(x, y, 260, 105);
        c.fillStyle = "#a94135";
        c.fillRect(x, y, 260, 18);
        c.fillStyle = "#fbc287";
        c.font = "bold 28px Microsoft YaHei";
        c.fillText("还 有 一 版", x + 42, y + 64);
        c.fillStyle = "#e6b884";
        c.fillRect(x + 238, y + 6, 10, 5);
      }
    });
    ownResources(k.root, repeated, ...faces);
    const plane = new T.PlaneGeometry(0.669, 0.389);
    stations.forEach((rows, index) => {
      const material = new T.MeshBasicMaterial({ map: faces[index] });
      const fields = new T.InstancedMesh(plane, material, rows.length);
      rows.forEach((matrix, i) => fields.setMatrixAt(i, matrix));
      k.root.add(fields);
      k.steps.push((h, t) => {
        const burden = h.choice === false || (h.started && !h.done && h.clock > 3.7 + index * 3.76);
        material.map = burden ? repeated : faces[index];
        const strength = h.choice ? 0.014 : burden ? (h.quiet && !h.done ? 0.47 : 0.79) : 0.768;
        material.color.setScalar(strength + 0.012 * Math.cos(41 * t));
      });
    });
  }
  return { screen, install };
}
