import { AdditiveBlending } from "three";
import { paint, pi } from "./art";
import { half, type Room } from "./hoursKit";
import { phoneHousing } from "./hoursCall";
import { portrait } from "./pressureCalls";
import { callCount, lastBuzz, missed } from "./wakeTime";

type Pen = CanvasRenderingContext2D;

function screen(c: Pen, w: number, h: number, calls: number, ringing: boolean, last: boolean) {
  c.clearRect(0, 0, w, h);
  c.save();
  c.beginPath();
  c.roundRect(0, 0, w, h, 42);
  c.clip();
  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, ringing ? "#425961" : "#1c3945");
  bg.addColorStop(0.57, ringing ? "#21343c" : "#132832");
  bg.addColorStop(1, "#0e191f");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  function text(value: string, x: number, y: number, size: number, ink = "#f6f5ea", align: CanvasTextAlign = "center") {
    c.fillStyle = ink;
    c.font = `${size}px "Microsoft YaHei", Arial, sans-serif`;
    c.textAlign = align;
    c.fillText(value, x, y);
  }
  c.fillStyle = "#dde9df";
  for (let i = 0; i < 4; i++) c.fillRect(w - 119 + 8 * i, 46, 5, -6 - 4 * i);
  c.lineWidth = 2;
  c.strokeStyle = "#c5d7c7";
  c.strokeRect(w - 74, 28, 37, 17);
  c.fillRect(w - 34, 34, 4, 6);
  c.fillStyle = "#92e7b2";
  c.fillRect(w - 71, 31, 31, 11);
  const mid = w * 0.5;
  if (ringing) {
    text(missed[calls - 1].time, 38, 49, 29, "#eee8d9", "left");
    portrait(c, mid, 234, 168, false);
    text("妈", mid, 418, 72);
    text("来电", mid, 488, 36, "#b7d9d2");
    if (calls > 1) text(`${calls - 1} 个未接来电`, mid, 588, 33, "#f3b89c");
    c.beginPath();
    c.arc(mid, 761, 27, 0, 2 * pi);
    c.fillStyle = "#73c4ab";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = "#89dbc7";
    for (const side of [-1, 1]) for (const radius of [42, 55]) {
      c.beginPath();
      c.arc(mid, 761, radius, side * half - half - 0.62, side * half - half + 0.62);
      c.stroke();
    }
  } else {
    text(last ? "06:09" : calls ? missed[calls - 1].time : "05:59", mid, 245, 117);
    text("闹钟已关闭", mid, 315, 33, "#c1cec8");
    if (calls) {
      c.fillStyle = "#101d28bf";
      c.beginPath();
      c.roundRect(28, 405, w - 56, last ? 260 : 130, 30);
      c.fill();
      portrait(c, 92, 470, 76, false);
      text("妈", 151, 465, 36, "#ffe7d6", "left");
      text(`${calls} 个未接来电`, 151, 510, 29, "#ffae93", "left");
      if (last) {
        c.fillStyle = "#d4e3cf36";
        c.fillRect(56, 541, w - 112, 2);
        text("微信    妈", 65, 589, 27, "#9ad3bd", "left");
        text("小宁，醒了没？", 65, 636, 33, "#f0eddd", "left");
      }
    }
  }
  c.fillStyle = "#a9bfc3";
  c.fillRect(mid - 61, h - 31, 122, 5);
  c.fillStyle = "#06151d";
  c.beginPath();
  c.arc(mid, 31, 10, 0, 2 * pi);
  c.fill();
  const pane = c.createLinearGradient(0, 0, w * 0.72, h);
  for (const [u, a] of [[0, 0.16], [0.148, 0.045], [0.15, 0.008], [0.2, 0.01], [0.202, 0.08], [0.38, 0.015], [1, 0.01]]) {
    pane.addColorStop(u, `rgba(197,222,239,${a})`);
  }
  c.fillStyle = pane;
  c.fillRect(0, 0, w, h);
  c.restore();
}

export function missedMorning(k: Room) {
  const body = phoneHousing(k);
  const map = paint(480, 960, (c, w, h) => screen(c, w, h, 0, false, false));
  const face = k.sheet(0, 0.80958, 7.65, 0.117, 0.233, map, pi, -half);
  face.material.alphaTest = 0.45;
  // Pool of screen light on the wood. A camera-facing sprite would cut
  // through the glass as the camera settles over the bedside.
  const reflection = paint(72, 96, (c, w, h) => {
    c.scale(w, h);
    const falloff = c.createRadialGradient(0.5, 0.5, 0.14, 0.5, 0.5, 0.5);
    falloff.addColorStop(0, "#6ec6ff");
    falloff.addColorStop(0.53, "#518bcb72");
    falloff.addColorStop(1, "#3b648600");
    c.fillStyle = falloff;
    c.fillRect(0, 0, 1, 1);
  });
  const blue = k.sheet(0, 0.7908, 7.65, 0.36, 0.47, reflection, pi, -half, true);
  blue.material.blending = AdditiveBlending;
  let previous = 0;
  return (time: number) => {
    const count = callCount(time);
    const age = count ? time - missed[count - 1].at : 0;
    const last = time >= lastBuzz;
    const ringing = !last && count > 0 && (age < 0.88 || count === missed.length);
    const code = count * 2 + Number(ringing);
    if (code !== previous) {
      // Update on calls only. This is one lock-screen texture, even on replay.
      const img = map.image as HTMLCanvasElement;
      screen(img.getContext("2d")!, img.width, img.height, count, ringing, last);
      map.needsUpdate = true;
      previous = code;
    }
    const hum = age < 0.19 ? age : age - 0.19;
    const tremor = ringing && hum < 0.16 ? Math.sin(19 * pi * hum) * Math.sin(157 * age) : 0;
    body.position.x = tremor * 0.0011;
    face.position.x = body.position.x;
    const brightness = ringing ? 1 : last ? 0.87 : count ? 0.41 : 0.52;
    face.material.color.setScalar(brightness);
    blue.material.opacity = brightness * 0.105;
  };
}
