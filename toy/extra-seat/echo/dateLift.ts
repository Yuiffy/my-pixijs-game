import * as T from "three";
import { paint, pi } from "./art";
import { gateIsOpen, riverX } from "./datePlan";
import { Kit, lamp, metal, palette as p, wood } from "./dateKit";
import { dateFog } from "./dateLight";
import type { Pane } from "./dateSky";

const center = riverX;
const threshold = 78;
const half = pi / 2;

function cabin(k: Kit, pane: Pane) {
  // A panoramic lift. Behind its rear window is the same skyline the two
  // people saw from opposite ends of the terrace.
  for (const side of [-1, 1]) {
    const x = center + side * 2.18;
    k.box(x, 1.41, 79.5, 0.18, 2.82, 3.14, p.iron, metal);
    k.box(x - side * 0.087, 0.43, 79.52, 0.082, 0.84, 2.93, p.rosewood, wood);
    for (const z of [78.31, 79.34, 80.45]) {
      k.box(x - side * 0.1, 1.43, z, 0.053, 2.79, 0.036, p.brass, metal);
    }
    for (const y of [0.098, 0.842, 2.41]) k.box(x - side * 0.105, y, 79.51, 0.077, 0.055, 2.98, p.brass, metal);
    k.pipe(x - side * 0.2, 0.98, 78.42, x - side * 0.2, 0.98, 80.82, 0.032, p.brass);
    k.box(x - side * 0.108, 1.34, 78.54, 0.101, 1.03, 0.41, p.zinc, metal);
    for (let j = 0; j < 4; j++) {
      for (const v of [-1, 1]) {
        k.cyl(
          x - side * 0.162,
          1.096 + j * 0.132,
          78.54 + v * 0.077,
          0.043,
          0.029,
          p.charcoal,
          metal,
          half,
          half,
        );
        k.cyl(
          x - side * 0.184,
          1.096 + j * 0.132,
          78.54 + v * 0.077,
          0.034,
          0.018,
          j === 0 ? p.cream : p.brass,
          j === 0 ? lamp : metal,
          half,
          half,
        );
      }
    }
    k.box(x - side * 0.141, 1.699, 78.54, 0.063, 0.19, 0.259, p.charcoal, metal);
    k.sign(x - side * 0.179, 1.692, 78.54, 0.197, 0.132, -half * side, "3F", "", "#101e23", "#ffc06c");
    k.box(center + side * 1.97, 1.43, 80.89, 0.24, 2.86, 0.19, p.brass, metal);
    k.box(center + side * 1.699, 2.71, 79.46, 0.089, 0.069, 2.92, p.cream, lamp);
  }
  k.box(center, 2.764, 79.54, 4.27, 0.08, 3.12, p.iron, metal);
  k.box(center, 2.714, 79.52, 2.25, 0.047, 1.85, p.ivory, lamp);
  k.box(center, 0.206, 80.93, 4.23, 0.412, 0.196, p.rosewood, wood);
  k.box(center, 0.435, 80.924, 4.22, 0.061, 0.212, p.brass, metal);
  k.box(center, 2.58, 80.94, 4.2, 0.39, 0.212, p.charcoal, metal);
  k.pipe(center - 2.08, 0.981, 80.792, center + 2.08, 0.981, 80.792, 0.033, p.brass);
  for (const side of [-1, 1]) k.pipe(center + side * 1.77, 0.981, 80.81, center + side * 1.77, 0.464, 80.88, 0.021, p.brass);
  pane(center, 1.43, 80.94, 3.87, 2.16, pi);
  k.light(center, 79.48, p.cream, 3.69, 0.8);
  k.glow(center, 2.64, 79.49, p.lantern, 3.9, 1.4, 0.32);
  for (const s of [-1, 1]) k.box(center + s * 1.732, 0, 79.59, 0.04, 0.017, 2.58, p.brass, metal);
}

function doorFinish(k: Kit) {
  const map = paint(560, 768, (c, w, h) => {
    const steel = c.createLinearGradient(0, 0, w, 0);
    for (const [v, tint] of [
      [0, "#36291f"],
      [0.035, "#656260"],
      [0.22, "#c5b295"],
      [0.49, "#797168"],
      [0.74, "#8d8982"],
      [0.959, "#47403b"],
      [1, "#1f1916"],
    ] as const) steel.addColorStop(v, tint);
    c.fillStyle = steel;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8500; j++) {
      c.fillStyle = k.random() > 0.5 ? "#fff4df0d" : "#0b0a170e";
      c.fillRect(k.random() * w, k.random() * h, 5 + 128 * k.random(), 0.31 + k.random() * 0.95);
    }
    // Etched river line and roofs in the lower third.
    c.strokeStyle = "#ebc891bf";
    c.lineWidth = 2;
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(0, 551 + j * 9);
      c.bezierCurveTo(221, 580 + j * 11, 320, 521 + j * 6, 560, 536 + j * 11);
      c.stroke();
    }
    for (let i = 0; i < 15; i++) {
      const x = 22 + i * 36;
      const y = 422 + k.random() * 65;
      c.strokeStyle = "#efcda184";
      c.lineWidth = 1.65;
      c.beginPath();
      c.moveTo(x, 528);
      c.lineTo(x, y);
      c.lineTo(x + 23, y - 6);
      c.lineTo(x + 23, 521);
      c.stroke();
      for (let dy = 0; dy < 4; dy++) {
        c.fillStyle = "#f2d1ac83";
        c.fillRect(x + 4, y + 6 + dy * 6, 11, 2);
      }
    }
    c.strokeStyle = "#dbc19c";
    c.lineWidth = 3;
    c.strokeRect(9, 20, w - 18, h - 40);
    c.fillStyle = "#342923";
    for (const y of [47, h - 42]) c.fillRect(0, y, w, 4);
  });
  return new T.ShaderMaterial({
    uniforms: { ...k.mood, brushed: { value: map } },
    side: T.DoubleSide,
    vertexShader: `
    varying vec2 st;
    varying vec3 wp;
    void main(){
      st=uv;
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
    fragmentShader: `${dateFog}
    varying vec2 st;
    uniform sampler2D brushed;
    void main(){
      vec3 base=texture2D(brushed,st).rgb;
      vec3 eye=normalize(cameraPosition-wp);
      float strip=pow(.5+.5*cos(10.*eye.x-.83*eye.y),8.);
      float ceiling=pow(max(0.,-eye.y),2.);
      vec3 metal=base*(.68+.7*strip)+vec3(.14,.21,.28)*ceiling;
      metal=mix(metal,metal*vec3(.39,.23,.31),fear);
      gl_FragColor=vec4(air(caustic(metal)),1.);
      #include <colorspace_fragment>
    }`,
  });
}

export function lift(k: Kit, pane: Pane) {
  cabin(k, pane);
  const z = threshold;
  k.box(center, 3.238, z, 4.42, 1.24, 0.494, p.charcoal, metal);
  k.box(center, 3.491, z - 0.249, 4.18, 0.516, 0.097, p.brass, metal);
  k.sign(
    center,
    3.493,
    z - 0.313,
    4.095,
    0.458,
    pi,
    "南门客梯　｜　地面街区",
    "SOUTH   LIFT     /     1F    STREET",
    "#17352e",
    "#ffdfaf",
  );
  for (const y of [2.662, 3.19]) k.box(center, y, z - 0.282, 4.25, 0.076, 0.081, p.brass, metal);
  for (const side of [-1, 1]) {
    const x = center + side * 1.926;
    k.box(x, 1.334, z, 0.252, 2.668, 0.472, p.brass, metal);
    k.box(x, 1.327, z - 0.214, 0.156, 2.654, 0.101, p.iron, metal);
    k.box(x, 1.312, z - 0.291, 0.047, 2.624, 0.063, p.cream, lamp);
    const px = center + side * 2.324;
    k.box(px, 1.329, z - 0.186, 0.262, 0.639, 0.122, p.brass, metal);
    k.box(px, 1.337, z - 0.258, 0.206, 0.541, 0.032, p.charcoal, metal);
    k.cyl(px, 1.204, z - 0.277, 0.067, 0.017, p.cream, lamp, 0, half);
    k.cyl(px, 1.204, z - 0.291, 0.056, 0.014, p.iron, metal, 0, half);
    k.sign(px, 1.458, z - 0.289, 0.154, 0.171, pi, "3F", "", "#1b1922", "#ffd89e");
    k.glow(x, 1.359, z - 0.347, p.lantern, 0.673, 3.21, 0.22);
  }
  for (const offset of [-0.144, -0.078, -0.006, 0.071, 0.14]) {
    k.box(center, 0.009, z + offset, 3.63, 0.024, 0.034, p.zinc, metal);
  }
  const mat = doorFinish(k);
  const panels = [-1, 1].map((side) => {
    const panel = new T.Mesh(new T.PlaneGeometry(1.798, 2.633), mat);
    panel.position.set(center + side * 0.9, 1.319, z);
    panel.rotation.y = pi;
    if (side === 1) panel.scale.x = -1;
    k.root.add(panel);
    return panel;
  });
  const screens = ["1", "↑ 1", "↑ 2", "↑ 3", "↓ 3"].map((name, index) => k.sign(
      center,
      2.923,
      z - 0.278,
      1.392,
      0.42,
      pi,
      name,
      "",
      "#101819",
      index === 4 ? "#8bf7c5" : "#ffa962",
    ),);
  k.light(center, z - 1.021, p.cream, 3.87, 0.71);
  k.shadow(center, z, 5.04, 1.29, 0.45);
  let elapsed = 0;
  let slide = 0;
  k.actions.push((_t, dt, round, chase, kind, open, canLeave) => {
    const on = gateIsOpen(6, { round, chase, kind, open, canLeave });
    elapsed = kind ? elapsed + dt : 0;
    slide = on ? Math.min(1, slide + dt * 2.19) : 0;
    const which = on ? 4 : kind ? Math.min(3, 1 + Math.floor(elapsed * 0.5)) : 0;
    screens.forEach((s, i) => {
      s.visible = i === which;
    });
    const out = 1 - (1 - slide) ** 3;
    panels.forEach((panel, i) => {
      panel.position.x = center + (i ? 1 : -1) * (0.9 + 1.818 * out);
      panel.visible = slide < 1;
    });
  });
}
