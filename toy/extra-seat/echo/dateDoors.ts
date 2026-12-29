import * as T from "three";
import { paint, pi } from "./art";
import { dateGates, dateWalls, gateIsOpen, riverX } from "./datePlan";
import { Kit, lamp, metal, palette as p, plaster, tiles } from "./dateKit";
import { venueGuide } from "./dateWayfinding";
import { lift } from "./dateLift";
import type { Pane } from "./dateSky";
import { dateFog } from "./dateLight";

const mid = riverX;
const half = pi / 2;

function water(k: Kit) {
  const rainCurtain = new T.ShaderMaterial({
    uniforms: k.mood,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 wp;
      varying vec2 st;
      void main(){
        st=uv;
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `${dateFog}
      varying vec2 st;
      float noise1(float a){return fract(sin(a*131.17)*7383.91);}
      void main(){
        float h=st.y;
        float u=wp.x+.009*(1.-h)*sin(5.21*t+27.*h+4.*wp.x);
        float pulse=fract((1.-h)*3.3-2.9*t+noise1(floor(67.*u)));
        float strand=smoothstep(.71,1.,noise1(floor(142.*u)));
        float dust=noise1(floor(u*165.)+floor(44.*h+t*59.)*19.);
        float waves=.64+.36*sin(t*4.+u*5.+h*3.);
        float flow=.34*strand+.2*pulse+.48*waves+.19*dust;
        float rim=smoothstep(.83,1.,h)+smoothstep(.84,1.,1.-h);
        vec3 mist=mix(vec3(.057,.42,.55),vec3(.67,.066,.103),fear);
        mist=mix(mist,vec3(.56,.365,.176),peace);
        vec3 color=mist*(flow*.58+rim*.81)+vec3(.32*strand*.6+.3*dust*pulse);
        gl_FragColor=vec4(air(color),min(.93,.12+.66*flow+.22*rim));
        #include <colorspace_fragment>
      }
    `,
  });
  rainCurtain.forceSinglePass = true;
  return (x: number, z: number, w: number) => {
    const curtain = new T.Mesh(new T.PlaneGeometry(w, 3.49), rainCurtain);
    curtain.position.set(x, 1.857, z);
    curtain.renderOrder = 2;
    k.root.add(curtain);
    return curtain;
  };
}

function colonnade(k: Kit) {
  const sheet = water(k);
  for (const { x, z, w, d, style } of dateWalls) {
    if (style !== "fountain" && style !== "column") continue;
    const tall = style === "fountain";
    k.box(x, 1.929, z, w, 3.858, d, p.iron, tiles);
    k.box(x, 3.67, z, w + 0.06, 0.227, d + 0.23, p.brass, metal);
    k.box(x, 0.165, z, w + 0.16, 0.33, d + 0.28, 0x283f45, plaster);
    for (const side of [-1, 1]) {
      const u = x + (w * 0.5 - 0.101) * side;
      const back = z + (d * 0.5 + 0.047) * side;
      k.box(u, 1.742, z, 0.179, 3.484, d + 0.22, p.copper, metal);
      k.box(u, 1.885, z - 1.267, 0.058, 3.339, 0.027, p.cream, lamp);
      k.box(x, 3.415, back, w, 0.065, 0.078, p.cream, lamp);
      if (tall) {
        k.box(x, 1.839, back, w - 0.404, 2.864, 0.103, 0x143947, tiles);
        sheet(x, back + side * 0.076, w - 0.44);
        k.box(x, 0.312, back + side * 0.066, w - 0.33, 0.088, 0.131, p.glacial, lamp);
        for (let j = 0; j < 3; j++) {
          const xx = x + (j - 1) * 2.2;
          k.light(xx, back + side * 0.63, p.glacial, 4.43, 0.77);
          k.glow(xx, 0.584, back + side * 0.23, p.glacial, 3.3, 1.54, 0.28);
        }
      } else if (w > 1.2) {
        for (let i = 0; i < 22; i++) {
          k.box(x + (i - 10.5) * 0.19, 1.83, back, 0.059, 3.19, 0.142, p.brass, metal);
        }
        k.light(x, back + side * 0.47, 0xfc9653, 3.4, 0.75);
        k.glow(x, 3.32, back + side * 0.14, p.lantern, w, 0.63, 0.37);
      }
    }
    k.shadow(x, z, w * 1.51, d * 2.74, 0.94);
  }
  // Stainless grating directly beneath the jets. Keep every fitting
  // behind the walking clearance, including the handrail brackets.
  k.box(mid, 0.016, 37.62, 3.47, 0.012, 0.36, 0x14252e, metal);
  for (let i = -27; i <= 27; i++) {
    k.box(mid + i * 0.061, 0.024, 37.62, 0.021, 0.009, 0.318, p.zinc, metal);
  }
  for (const side of [-1, 1]) {
    k.box(mid, 0.024, 37.62 + side * 0.166, 3.47, 0.016, 0.047, p.zinc, metal);
    k.box(mid, 2.79, 37.62 + side * 0.121, 3.45, 0.062, 0.083, p.iron, metal);
    const wall = mid + side * 1.735;
    for (const at of [37.12, 37.91, 38.72]) {
      k.box(wall, 1.536, at, 0.042, 2.383, 0.766, p.teal, tiles);
      k.box(wall - side * 0.03, 0.423, at, 0.028, 0.051, 0.708, p.glacial, lamp);
      k.box(wall - side * 0.065, 0.872, at, 0.116, 0.092, 0.067, p.zinc, metal);
    }
    k.pipe(wall - side * 0.11, 0.943, 36.969, wall - side * 0.11, 0.943, 39.029, 0.029, p.brass, metal);
    k.sign(wall - side * 0.03, 1.575, 38.49, 0.659, 0.358, -half * side, "小心地滑", "WET   FLOOR", "#e5aa42", "#261f16");
    k.box(mid + side * 1.294, 2.788, 38.479, 0.138, 0.053, 1.047, p.glacial, lamp);
    k.box(mid + side * 1.366, 0.019, 38.51, 0.062, 0.014, 0.772, p.brass, metal);
    // Even after the central curtain stops, water runs down the jambs.
    sheet(mid + side * 1.618, 37.62, 0.126);
  }
  k.light(mid, 38.25, 0x88cddd, 3.36, 0.71);
  const fall = sheet(mid, 37.62, 3.6);
  k.actions.push((_t, _dt, round) => {
    fall.visible = round < 2;
  });
  for (const s of [-1, 1]) {
    k.box(mid + s * 1.88, 1.775, 37.49, 0.21, 3.55, 1.42, p.iron, metal);
    k.box(mid + s * 1.93, 1.73, 36.741, 0.072, 3.352, 0.211, p.brass, metal);
  }
  k.box(mid, 4.14, 38, 44.17, 0.45, 2.78, p.charcoal, metal);
  k.box(mid, 4.01, 36.525, 43.97, 0.127, 0.131, p.copper, metal);
  k.box(mid, 4.18, 36.569, 43.93, 0.09, 0.066, p.cream, lamp);
  for (const z of [37.01, 38.98]) {
    k.box(mid, 0.015, z, 43.9, 0.033, 0.071, p.zinc, metal);
  }
}

function roller(k: Kit, x: number, z: number, width: number, final: boolean, center: boolean) {
  const map = paint(512, 512, (c, w, h) => {
    const base = c.createLinearGradient(0, 0, w, 0);
    base.addColorStop(0, "#273637");
    base.addColorStop(0.32, "#3f5457");
    base.addColorStop(0.62, "#4d6465");
    base.addColorStop(1, "#242e30");
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    if (final) {
      for (let i = 0; i < 2; i++) {
        const xx = i * 256;
        c.fillStyle = "#2b1914";
        c.fillRect(xx + 3, 0, 250, h);
        for (let j = 0; j < 46; j++) {
          c.fillStyle = k.random() < 0.64 ? "#e6b38019" : "#290a0713";
          c.fillRect(xx + 5 + k.random() * 228, 0, k.random() * 17 + 1, h);
        }
        c.strokeStyle = "#b38652";
        c.lineWidth = 4;
        c.strokeRect(xx + 16, 16, 224, 481);
        c.strokeStyle = "#674d37";
        c.lineWidth = 3;
        c.strokeRect(xx + 24, 24, 208, 465);
        c.fillStyle = "#10292c";
        c.fillRect(xx + 47, 83, 162, 153);
        c.strokeStyle = "#976738";
        c.lineWidth = 3;
        c.strokeRect(xx + 45, 81, 166, 157);
        c.fillStyle = "#c9ae74";
        c.fillRect(i ? xx + 34 : xx + 210, 240, 9, 83);
        c.fillStyle = "#8b6038";
        c.fillRect(i ? xx + 34 : xx + 210, 251, 9, 60);
        c.fillStyle = "#b78052";
        c.fillRect(xx + 43, 441, 169, 5);
      }
    } else {
      for (let j = 0; j < 32; j++) {
        const off = j * 16;
        const g = c.createLinearGradient(0, off, 0, off + 16);
        g.addColorStop(0, "#0a0c11ad");
        g.addColorStop(0.18, "#c9d5d254");
        g.addColorStop(0.6, "#56707312");
        g.addColorStop(1, "#13181889");
        c.fillStyle = g;
        c.fillRect(0, off, w, 16);
      }
      c.fillStyle = "#bcb790";
      c.fillRect(0, h - 38, w, 28);
      c.fillStyle = "#231b16";
      for (let i = -1; i < 13; i++) {
        c.beginPath();
        c.moveTo(i * 44, h - 38);
        c.lineTo(i * 44 + 23, h - 38);
        c.lineTo(i * 44 + 48, h - 10);
        c.lineTo(i * 44 + 25, h - 10);
        c.fill();
      }
    }
    for (let j = 0; j < 3700; j++) {
      c.fillStyle = k.random() < 0.58 ? "#0001" : "#fff1";
      c.fillRect(k.random() * w, k.random() * h, 2, k.random() * 4 + 0.2);
    }
  });
  const height = center ? 1.05 : 2.829;
  const door = k.board(x, height * 0.5, z, width, height, pi, map);
  door.material.side = T.DoubleSide;
  return door;
}

function portals(k: Kit) {
  dateGates.forEach(({ x, z, width }, i) => {
    if (i === 6) return;
    const last = i === 5;
    const center = i === 2;
    const outer = i === 0 || i === 4;
    const top = last ? 3.84 : 3.93;
    k.box(x, (2.833 + top) * 0.5, z, width + 0.12, top - 2.833, last ? 0.36 : 2.46, p.charcoal, metal);
    const signZ = last ? z - 0.266 : z - 1.279;
    for (const side of [-1, 1]) {
      k.box(x + width * 0.5 * side, 1.486, z, 0.108, 2.972, last ? 0.35 : 2.54, p.brass, metal);
      k.box(x + width * 0.5 * side, 1.44, signZ, 0.147, 2.88, 0.087, p.iron, metal);
      k.box(x + width * 0.5 * side, 1.44, signZ - 0.061, 0.034, 2.8, 0.06, p.cream, lamp);
    }
    const main = i === 5 ? "南区连廊" : center ? "中庭水幕" : outer ? "室外连廊" : "商 场";
    const off = i === 5 ? "闭店清场" : center ? "水幕封闭" : "卷闸已落";
    const band = k.sign(
      x,
      3.321,
      signZ - 0.031,
      width - 0.26,
      0.742,
      pi,
      `↑  ${main}`,
      "南 出 口　｜　SOUTH",
      "#0b4737",
      "#a8ffdc",
false,
true,
    );
    const red = k.sign(
      x,
      3.321,
      signZ - 0.031,
      width - 0.26,
      0.742,
      pi,
      `×  ${off}`,
      `${main}    CLOSED`,
      "#5a1c16",
      "#ffaaa2",
false,
true,
    );
    // The lettering changes before the player reaches the threshold.
    const loop = last ? k.sign(
      x,
      3.321,
      signZ - 0.031,
      width - 0.26,
      0.742,
      pi,
      "↶  北区入口",
      "原桌留座　｜　NORTH",
      "#46280f",
      "#ffdda7",
      false,
      true,
    ) : undefined;
    const shutter = roller(k, x, z - 0.091, width, last, center);
    const ledMat = new T.MeshBasicMaterial({ color: 0x61ffc2 });
    const line = new T.Mesh(new T.BoxGeometry(width - 0.07, 0.074, 0.042), ledMat);
    line.position.set(x, 2.861, signZ - 0.093);
    k.root.add(line);
    k.light(x, z + (last ? -0.99 : -1.62), last ? 0xffc073 : 0x5ccead, 3.75, 0.76);
    k.shadow(x, z, width * 1.34, last ? 1.7 : 4.56, 0.5);
    let slide = 0;
    k.actions.push((t, dt, round, chase, kind, open, canLeave, echoDoor) => {
      const on = gateIsOpen(i, { round, chase, kind, open, canLeave });
      const repeated = last && !!echoDoor && on;
      if (loop) loop.visible = repeated;
      band.visible = on && !repeated;
      red.visible = !on;
      // The south shutter used to disappear at full height. The gate
      // opens far enough ahead to finish rolling clear on a sprint.
      if (last) {
        if (dt > 0) slide = on ? Math.min(1, slide + dt * 1.35) : 0;
        const up = on ? slide * slide * (3 - 2 * slide) : 0;
        shutter.scale.y = 1 - up;
        shutter.position.y = 1.4145 * (1 + up);
      }
      shutter.visible = !on || (last && slide < 1);
      ledMat.color.setHex(repeated ? 0xffad5b : on ? 0x60ffc0 : 0xff422f).multiplyScalar(0.89 + 0.11 * Math.sin(7.1 * t));
    });
  });
}

// Use the venue's own floor lighting as wayfinding. The route changes
// between calls, so directions are refreshed even when the player backtracks.
function floorGuide(k: Kit) {
  const pathMap = paint(256, 196, (c, w, h) => {
    c.strokeStyle = "#bcffe7";
    c.lineWidth = 17;
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let i = 0; i < 2; i++) {
      c.globalAlpha = i ? 0.41 : 0.88;
      c.beginPath();
      c.moveTo(w * 0.159, h * 0.4 + i * 61);
      c.lineTo(w * 0.5, h * 0.133 + i * 61);
      c.lineTo(w * 0.841, h * 0.4 + i * 61);
      c.stroke();
    }
  });
  function direction(x: number, z: number, ry: number, enabled: (round: number) => boolean) {
    const arrow = k.board(x, 0.03, z, 0.95, 0.72, 0, pathMap, true, true);
    arrow.rotation.set(-half, ry + pi, 0, "YXZ");
    arrow.renderOrder = 5;
    k.actions.push((_, __, round, chase, kind, _open, _leave, echoDoor) => {
      if (z > 42 && x === mid) arrow.rotation.y = echoDoor ? ry : ry + pi;
      arrow.visible = (chase || kind) && enabled(round);
    });
  }
  for (const side of [-1, 1]) {
    const along = (n: number) => (side === 1 ? n < 2 : n === 0);
    const x = mid + side * 11.5;
    direction(mid + side * 1.88, 14, side * half, along);
    direction(x, 16.34, 0, along);
    direction(x, 31.88, 0, along);
    direction(x, 33.5, -side * half, (n) => n === 2);
    direction(mid + side * 19.5, 34.47, 0, (n) => side === 1 || n !== 1);
    direction(mid + side * 19.5, 43.48, -side * half, () => true);
    direction(x, 43.48, -side * half, () => true);
  }
  // The waiting seat is now inside the selected shop. In the cafe,
  // cut left across the room to the outside balcony. In the flower shop,
  // the same turn returns to the central fountain.
  for (const x of [11.5, 15.84]) direction(mid + x, 23.5, half, (n) => n === 1);
  for (const x of [-11.5, -6.821, -3.419]) direction(mid + x, 23.5, half, (n) => n === 2);
  direction(mid + 19.5, 23.5, 0, (n) => n === 1);
  direction(mid + 19.5, 28.92, 0, (n) => n === 1);
  direction(mid - 6.162, 33.5, half, (n) => n === 2);
  direction(mid, 23.5, 0, (n) => n === 2);
  direction(mid, 14, 0, (n) => n === 2);
  direction(mid, 30.33, 0, (n) => n === 2);
  direction(mid, 33.5, half, (n) => n === 1);
  direction(mid, 43.48, 0, () => true);
  direction(mid, 47.2, 0, () => true);
  const directions = ["←　南出口　→", "←　左侧通行", "↑　穿过水幕"];
  const panels = directions.map((label) => k.sign(
      mid,
      2.916,
      14.512,
      3.36,
      0.631,
      pi,
      label,
      "SOUTH  EXIT",
      "#153d38",
      "#aeffce",
      false,
      true,
    ),);
  k.box(mid, 2.92, 14.581, 3.458, 0.739, 0.114, p.iron, metal);
  for (const s of [-1, 1]) k.pipe(mid + s * 1.39, 3.55, 14.58, mid + s * 1.39, 3.148, 14.58, 0.017, p.brass);
  k.actions.push((_t, _dt, round, chase, kind, open) => panels.forEach((sign, i) => {
      sign.visible = i === Math.min(round, 2) && (i === 0 || chase || kind || open);
    }),);
}

export function passages(k: Kit, pane: Pane) {
  lift(k, pane);
  colonnade(k);
  portals(k);
  floorGuide(k);
  venueGuide(k);
}
