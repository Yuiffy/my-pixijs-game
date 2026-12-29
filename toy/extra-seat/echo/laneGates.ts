import * as T from "three";
import { box, glow, half, label, paint, pi, plane, piece } from "./art";
import { block, gates, plates } from "./plan";
import type { Play } from "./play";
import { ownResources } from "./firstFrame";
import type { LaneBatch } from "./laneBatch";
import { base, ink, sea, nickel, iron, black, green, hang, panel } from "./laneMetro";
import type { MetroPrint } from "./laneStationPrint";

function turnstile(b: LaneBatch, x: number) {
  block(x - 0.88, x + 0.88, 65.29, 66.94, 1.22);
  const z = 66.117;
  b.box(x, 0.103, z, 0.48, 0.204, 1.427, black, 1);
  b.box(x, 0.561, z, 0.471, 0.899, 1.496, 0x829899, 1);
  b.box(x, 0.988, z + 0.094, 0.457, 0.267, 1.338, nickel, 1);
  b.box(x, 1.055, z - 0.607, 0.458, 0.167, 0.396, ink, 1, 0, -0.298);
  b.box(x, 1.097, z + 0.04, 0.468, 0.101, 1.356, ink, 1);
  b.box(x, 1.153, z + 0.116, 0.459, 0.024, 1.146, 0x243e43, 1);
  b.box(x, 1.089, z - 0.633, 0.406, 0.029, 0.319, 0x0e171b, 1, 0, -0.298);
  b.box(x, 0.798, z - 0.766, 0.35, 0.242, 0.039, black, 1);
  for (const side of [-1, 1]) {
    b.box(x, 0.806, z - 0.792, 0.144, 0.027, 0.014, 0xee321e, 2, 0, 0, side * 0.777);
    b.box(x + side * 0.229, 0.894, z, 0.022, 0.129, 1.531, sea, 1);
    b.box(x + side * 0.233, 0.658, z + 0.152, 0.036, 0.756, 0.081, iron, 1);
    b.box(x + side * 0.541, 0.636, z + 0.159, 0.621, 0.581, 0.041, 0x41626a, 1);
    b.box(x + side * 0.538, 0.924, z + 0.165, 0.646, 0.043, 0.052, 0x8ea7a7, 1);
    b.box(x + side * 0.863, 0.639, z + 0.161, 0.027, 0.581, 0.064, 0x697f7f, 1);
    b.box(x + side * 0.511, 0.841, z + 0.128, 0.476, 0.036, 0.013, 0xc45828);
    b.box(x + side * 0.529, 0.533, z + 0.129, 0.616, 0.013, 0.012, 0x93b5b2, 1);
  }
  b.cyl(x, 1.178, z - 0.191, 0.151, 0.03, steel, 1);
  b.cyl(x, 1.199, z - 0.191, 0.123, 0.019, black, 1);
  b.cyl(x, 1.211, z - 0.191, 0.094, 0.017, 0x65856f);
  b.cyl(x, 1.22, z - 0.191, 0.078, 0.014, 0x1b353d);
  b.box(x, 1.179, z + 0.309, 0.227, 0.033, 0.137, nickel, 1);
  b.box(x, 1.203, z + 0.311, 0.169, 0.012, 0.087, black);
  b.box(x, 0.319, z - 0.75, 0.282, 0.067, 0.018, iron, 1);
  b.box(x, 0.338, z - 0.772, 0.229, 0.009, 0.014, black);
  for (let i = 0; i < 6; i++) b.box(x, 0.424 + i * 0.024, z - 0.752, 0.239, 0.013, 0.019, iron, 1);
}
const steel = 0xb3c7c2;
function padMap() {
  return paint(480, 480, (c, w, h) => {
    c.strokeStyle = "#fff";
    c.lineWidth = 7;
    c.strokeRect(14, 14, w - 28, h - 28);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(240, 240);
      c.rotate(i * half);
      c.lineWidth = 16;
      c.beginPath();
      c.moveTo(-213, -152);
      c.lineTo(-213, -213);
      c.lineTo(-152, -213);
      c.stroke();
      c.globalAlpha = 0.361;
      c.lineWidth = 1.5;
      for (let j = 0; j < 15; j++) {
        const x = -114 + j * 16;
        c.beginPath();
        c.moveTo(x, -201);
        c.lineTo(x + 9, -187);
        c.stroke();
      }
      c.restore();
    }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(240 + side * 63, 232);
      c.scale(side, 1);
      c.rotate(0.089);
      c.beginPath();
      c.moveTo(-37, -71);
      c.bezierCurveTo(-38, -131, 44, -119, 46, -42);
      c.bezierCurveTo(46, -4, 31, 13, 34, 38);
      c.lineTo(-26, 34);
      c.bezierCurveTo(-17, 5, -40, -9, -37, -71);
      c.fillStyle = "#fff";
      c.fill();
      c.beginPath();
      c.moveTo(-26, 48);
      c.lineTo(34, 52);
      c.bezierCurveTo(43, 114, -34, 118, -26, 48);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 6; i++) {
        c.fillStyle = "#191919";
        c.fillRect(-32, -61 + i * 15, 62, 3);
      }
      c.fillRect(-21, 67, 54, 3);
      c.fillRect(-21, 78, 54, 3);
      c.restore();
    }
  });
}

// After the player stands on the first pad, a runner of light heads across
// the tile course. The direction reverses if the other pad was chosen first.
// When both plates latch, the circuit turns and leads through the open gate.
function runway(b: LaneBatch) {
  const at = { value: 0 };
  const state = { value: 0 };
  const opacity = { value: 1 };
  const material = new T.ShaderMaterial({
    uniforms: { at, state, opacity },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 wp;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `
      uniform float state,at,opacity;
      varying vec3 wp;
      void main(){
        vec2 st=wp.xz-vec2(0.,60.);
        float u=abs(st.x),v=abs(st.y);
        bool exitOpen=state>1.9;
        bool pressed=abs(state)>.5;
        bool crosswalk=v<.413&&u<3.751;
        bool straight=u<.413&&st.y>-.041;
        if(!crosswalk&&(!straight||!exitOpen))discard;
        float across=straight&&exitOpen?u:v;
        float lane=abs(across-.312);
        float flow=exitOpen ? (straight?st.y:-u): (pressed?st.x*state:u);
        float pulses=fract((flow-at*(pressed?3.68:.673))*.291);
        float dash=abs(fract(flow*2.3+lane*3.41)-.5);
        float band=1.-smoothstep(.047,.06,lane);
        float mark=1.-smoothstep(.196,.244,dash);
        vec3 color=exitOpen?vec3(.12,.97,.55):vec3(1.,.388,.041);
        float alpha=pressed?.28+.66*pow(pulses,1.88):.14+.238*pulses;
        float halo=.083*exp(-23.*lane);
        gl_FragColor=vec4(color,(band*mark+halo)*alpha*opacity);
        #include <colorspace_fragment>
      }
    `,
  });
  plane(material, 0, 0.035, 63.283, 7.666, 7.499, 0, 0, -half, b.root);
  return (p: Play) => {
    at.value = p.clock;
    opacity.value = Math.max(0, 1 - p.walk.closeup * 1.5);
    state.value = gates[2].open ? 2 : p.pressure[0] ? 1 : p.pressure[1] ? -1 : 0;
  };
}

export function gateControls(b: LaneBatch, cards: MetroPrint) {
  hang(b, cards.hall, 0, 2.568, 56.24, 4.547, 0.621, cards.street);
  const animated = new T.Group();
  b.root.add(animated);
  ownResources(animated, ...cards.pressure.map(m => m.map!));
  const sole = padMap();
  const pads = plates.map(({ x, z }, i) => {
    box(x, base + 0.028, z, 2.508, 0.061, 2.508, 0x1a3038);
    b.box(x, 0.061, z, 2.344, 0.023, 2.344, black, 1);
    for (const side of [-1, 1]) {
      b.box(x + side * 1.212, 0.063, z, 0.083, 0.042, 2.496, iron, 1);
      b.box(x, 0.061, z + side * 1.212, 2.499, 0.047, 0.078, iron, 1);
      b.rod(x + side * 1.114, 2.53, z + 0.888, x + side * 1.114, 3.001, z + 0.888, 0.019, nickel);
      for (const dir of [-1, 1]) {
        b.box(x + side * 1.199, 0.087, z + dir * 1.199, 0.098, 0.018, 0.097, nickel, 1);
        b.cyl(x + side * 1.199, 0.098, z + dir * 1.199, 0.024, 0.011, ink);
      }
    }
    const m = new T.MeshBasicMaterial({
      map: sole,
      color: 0xffa039,
      alphaTest: 0.14,
      transparent: true,
      depthWrite: false,
    });
    plane(m, x, 0.091, z, 2.347, 2.347, pi, 0, -half, animated);
    const lamp = glow(x, base + 0.151, z, 0xe58637, 2.64, 0.459, 0.38);
    b.box(x, 2.498, z + 0.893, 2.432, 0.587, 0.178, ink, 1);
    b.box(x, 2.238, z + 0.895, 2.423, 0.039, 0.211, sea, 1);
    const board = plane(cards.pressure[0], x, 2.509, z + 0.787, 1.913, 0.488, pi, 0, 0, animated);
    for (const side of [-1, 1]) b.box(x + side * 1.112, 2.712, z + 0.787, 0.127, 0.061, 0.024, 0x35565c);
    label(
      x,
      2.507,
      z + 0.997,
      2.297,
      0.451,
      0,
      i ? "左侧感应区" : "右侧感应区",
      "两人同时站立",
      "#143a45",
      "#e1efe4",
      0,
      b.root,
    );
    const sign = i === 0 ? -1 : 1;
    b.box(x - sign * 1.164, 2.486, z + 0.057, 0.103, 0.486, 1.654, ink, 1);
    const inward = plane(
      cards.pressure[0],
      x - sign * 1.229,
      2.49,
      z + 0.061,
      1.541,
      0.382,
      -sign * half,
      0,
      0,
      animated,
    );
    return { m, lamp, board, inward };
  });
  const runner = runway(b);
  const latch = new T.MeshBasicMaterial({ color: 0xff8734 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) turnstile(b, side * (2.85 + 2.1 * i));
    b.box(side * 1.994, 1.174, 66.962, 0.096, 2.358, 0.124, ink, 1);
    b.box(side * 1.918, 1.182, 66.935, 0.033, 2.345, 0.093, steel, 1);
    b.box(side * 1.932, 2.675, 66.987, 0.13, 0.811, 0.166, nickel, 1);
    piece(animated, latch, side * 1.946, 2.469, 66.837, 0.123, 0.329, 0.038);
    panel(b, side > 0 ? cards.right : cards.left, side * 5.102, 2.198, 66.877, 3.595, 0.654, pi);
  }
  return (p: Play) => {
    const { open } = gates[2];
    const total = open ? 2 : Number(p.pressure[0]) + Number(p.pressure[1]);
    pads.forEach(({ m, lamp, board, inward }, i) => {
      const pressed = open || p.pressure[i];
      const pulse = 0.5 + 0.5 * Math.sin(p.clock * 4.9);
      m.color.setHex(pressed ? 0x75ffd2 : 0xffa531);
      m.opacity = pressed ? 1 : total ? 0.763 + 0.237 * pulse : 0.891;
      lamp.material.color.copy(m.color);
      lamp.material.opacity = pressed ? 0.565 : 0.22 + 0.157 * pulse;
      board.material = cards.pressure[total];
      inward.material = board.material;
    });
    latch.color.setHex(open ? green : 0xff783e);
    runner(p);
  };
}
