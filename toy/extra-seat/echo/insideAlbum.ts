import * as T from "three";
import { half, paint, scene } from "./art";
import { base, Prints, tau } from "./insideCraft";
import type { Play } from "./play";

type Paper = CanvasRenderingContext2D;
function oval(
  c: Paper,
  x: number,
  y: number,
  w: number,
  h: number,
  tint: string,
) {
  c.fillStyle = tint;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}
function stroke(c: Paper, points: number[][], width: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  points.forEach(([x, y], j) => {
    if (!j) c.moveTo(x, y);
    else c.lineTo(x, y);
  });
  c.stroke();
}

function familyWalk(
  c: Paper,
  x: number,
  h: number,
  person: number,
  chapter: number,
) {
  const child = person === 1;
  const mother = person === 2;
  c.save();
  c.translate(x, 316);
  c.scale(h / 213, h / 213);
  const coat = child
    ? ["#cc733c", "#d5b372", "#36526a"][chapter]
    : mother
      ? "#934f40"
      : "#465055";
  const hair = mother ? "#392f28" : "#282829";
  const seam = mother ? "#ad7764" : "#76807a";
  oval(c, 4, 1, 39, 6, "#44372d57");
  for (const t of [-1, 1]) {
    stroke(
      c,
      [
        [t * 14, -91],
        [t * 13, -51],
        [t * 16, -7],
      ],
      19,
      "#302d2b",
    );
    stroke(
      c,
      [
        [t * 15, -4],
        [t * 23, -3],
      ],
      9,
      "#262424",
    );
    stroke(
      c,
      [
        [t * 19, -92],
        [t * 19, -52],
        [t * 21, -14],
      ],
      2,
      "#514a40",
    );
  }
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-31, -160);
  c.quadraticCurveTo(3, -183, 29, -161);
  c.lineTo(mother ? 35 : 31, -87);
  c.quadraticCurveTo(0, -78, -34, -87);
  c.closePath();
  c.fill();
  stroke(
    c,
    [
      [-27, -150],
      [-3, -144],
      [25, -150],
    ],
    2,
    seam,
  );
  stroke(
    c,
    [
      [0, -144],
      [0, -96],
    ],
    1.6,
    seam,
  );
  for (const t of [-1, 1]) {
    const hold = child && chapter < 2;
    const reach = hold
      ? ((t < 0 ? -35 : 41) * 213) / h
      : t * ((mother && t < 0) || (!mother && !child && t > 0) ? 48 : 37);
    const wrist = hold ? ((t < 0 ? -92 : -85) * 213) / h - 4 : -96;
    const elbow = hold ? (wrist - 148) / 2 : -120;
    stroke(
      c,
      [
        [t * 28, -153],
        [t * (hold ? 43 : 36), elbow],
        [reach, wrist],
      ],
      16,
      coat,
    );
    oval(c, reach, wrist + 4, 6, 9, "#bc875d");
    stroke(
      c,
      [
        [t * 33, -147],
        [t * (hold ? 47 : 40), elbow - 3],
      ],
      1.6,
      seam,
    );
  }
  oval(c, 0, -170, 9, 13, "#ba8660");
  oval(c, 0, -190, 19, 23, hair);
  if (mother) {
    oval(c, -7, -187, 14, 19, hair);
    oval(c, 0, -170, 13, 15, hair);
    stroke(
      c,
      [
        [-9, -174],
        [2, -172],
        [10, -175],
      ],
      2,
      "#c6a780",
    );
  } else if (!child) {
    stroke(
      c,
      [
        [-23, -200],
        [-13, -209],
        [11, -210],
        [18, -201],
      ],
      8,
      "#51453c",
    );
    stroke(
      c,
      [
        [-25, -200],
        [19, -200],
      ],
      5,
      "#332d29",
    );
  }
  if (child && chapter !== 0) {
    const bag = chapter === 1 ? "#994226" : "#273235";
    c.fillStyle = bag;
    c.beginPath();
    c.roundRect(-27, -142, 55, 65, 9);
    c.fill();
    stroke(
      c,
      [
        [-24, -120],
        [26, -120],
      ],
      3,
      "#b49b69",
    );
    c.fillStyle = "#b39e77";
    c.fillRect(-7, -124, 14, 10);
    stroke(
      c,
      [
        [-28, -135],
        [-25, -150],
        [-18, -158],
      ],
      5,
      bag,
    );
    stroke(
      c,
      [
        [27, -135],
        [24, -150],
        [18, -158],
      ],
      5,
      bag,
    );
  }
  c.restore();
}

export function familyPhoto(c: Paper, chapter: number) {
  const sky = c.createLinearGradient(0, 0, 0, 326);
  sky.addColorStop(0, ["#bca177", "#8a9a9b", "#829595"][chapter]);
  sky.addColorStop(0.68, "#e6c795");
  sky.addColorStop(1, "#a27747");
  c.fillStyle = sky;
  c.fillRect(0, 0, 512, 360);
  if (!chapter) {
    oval(c, 376, 92, 39, 39, "#f5d79d");
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#ab895c", "#877962", "#606559"][i];
      c.beginPath();
      c.moveTo(-1, 267);
      for (let j = 0; j <= 516; j += 3) {
        c.lineTo(
          j,
          117 +
            i * 34 +
            31 * Math.sin(0.021 * j + 2 * i) +
            12 * Math.cos(j * 0.09 + 3 * i) +
            3 * Math.sin(j * 1.389),
        );
      }
      c.lineTo(516, 267);
      c.fill();
    }
    c.fillStyle = "#ae9f7e";
    c.fillRect(0, 212, 512, 100);
    for (let j = 0; j < 31; j++) {
      c.fillStyle = j % 2 ? "#c8ad7b" : "#e9c899";
      c.fillRect(
        381 + Math.sin(2.937 * j) * 34,
        j * 1.52 + 215,
        39 * Math.abs(Math.cos(j * 1.724)),
        1.3,
      );
    }
    c.strokeStyle = "#5b4439";
    c.lineWidth = 0.84;
    c.beginPath();
    c.moveTo(222, 229);
    c.quadraticCurveTo(83, 143, 80, 57);
    c.stroke();
    c.fillStyle = "#b9452d";
    c.beginPath();
    c.moveTo(69, 33);
    c.lineTo(93, 41);
    c.lineTo(81, 67);
    c.lineTo(57, 52);
    c.fill();
  } else if (chapter === 1) {
    c.fillStyle = "#bda577";
    c.fillRect(24, 109, 443, 182);
    c.fillStyle = "#5d5749";
    c.fillRect(11, 100, 475, 14);
    for (let k = 0; k < 10; k++) {
      c.fillStyle = "#556264";
      c.fillRect(k * 42 + 41, 124, 32, 118);
      c.fillStyle = "#907d5b";
      c.fillRect(k * 42 + 51, 124, 4, 117);
    }
    c.fillStyle = "#334d48";
    c.fillRect(1, 183, 511, 13);
    c.fillRect(1, 272, 511, 11);
    for (let j = 0; j < 21; j++) c.fillRect(9 + 24 * j, 162, 6, 114);
    c.fillStyle = "#654c35";
    c.fillRect(34, 46, 443, 49);
    c.fillStyle = "#edc46f";
    c.font = "bold 29px KaiTi";
    c.fillText("棉 川 镇 中 心 小 学", 114, 81);
    for (const x of [41, 414]) {
      c.fillStyle = "#ad7050";
      c.fillRect(x, 57, 46, 234);
      c.fillStyle = "#876145";
      c.fillRect(x - 5, 39, 56, 17);
    }
  } else {
    c.fillStyle = "#3c5450";
    c.fillRect(0, 93, 512, 178);
    c.fillStyle = "#a49a73";
    c.fillRect(0, 83, 512, 14);
    c.fillStyle = "#bda34c";
    c.fillRect(0, 200, 512, 9);
    for (let i = 0; i < 7; i++) {
      const x = i * 86 - 14;
      c.fillStyle = "#253634";
      c.beginPath();
      c.roundRect(x, 117, 72, 62, 6);
      c.fill();
      c.fillStyle = "#657777";
      c.fillRect(x + 7, 124, 58, 47);
      c.fillStyle = "#2a4344";
      c.fillRect(x + 34, 124, 4, 47);
    }
    c.fillStyle = "#606d64";
    c.fillRect(404, 38, 16, 258);
    c.fillStyle = "#374d58";
    c.fillRect(325, 25, 170, 67);
    c.fillStyle = "#f2dcac";
    c.font = "bold 34px KaiTi";
    c.fillText("棉 川 南", 339, 73);
  }
  c.fillStyle = "#946d48";
  c.fillRect(0, chapter ? 274 : 264, 512, 128);
  c.fillStyle = "#7f6044";
  c.fillRect(0, 286, 512, 3);
  familyWalk(c, 173, 214, 0, chapter);
  familyWalk(c, 256, [104, 147, 220][chapter], 1, chapter);
  familyWalk(c, 341, 196, 2, chapter);
  c.fillStyle = "#f9cc8d16";
  c.fillRect(0, 0, 512, 360);
  for (let j = 0; j < 1600; j++) {
    c.fillStyle = j % 2 ? "#f9c78911" : "#361d1712";
    c.fillRect(
      256 + Math.sin(5.6731 * j) * 256,
      180 + 180 * Math.cos(11.3842 * j),
      1 + (j % 3),
      1.48,
    );
  }
  c.fillStyle = "#f2d6a4";
  c.font = "22px KaiTi";
  c.fillText(["小宁四岁", "开学第一天", "去广州那天"][chapter], 363, 339);
}

export function album(sheet: Prints) {
  return [0, 1, 2].map((i) => sheet.paint(512, 360, (c) => familyPhoto(c, i)));
}

// The old cassette is the existing ninth keepsake. When it's picked up,
// the family's TV finally holds sync and cycles through the same snapshots.
export function tapeDeck() {
  const frame = paint(1536, 360, (c) => {
    for (let k = 0; k < 3; k++) {
      c.save();
      c.translate(k * 512, 0);
      c.beginPath();
      c.rect(0, 0, 512, 360);
      c.clip();
      familyPhoto(c, k);
      c.restore();
    }
  });
  const time = { value: 0 };
  const signal = { value: -1 };
  const material = new T.ShaderMaterial({
    uniforms: { time, signal, frame: { value: frame } },
    vertexShader: `
      varying vec2 st;
      varying float distanceToScreen;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        distanceToScreen=length(p.xyz);
        gl_Position=projectionMatrix*p;
        st=uv;
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float distanceToScreen;
      uniform float time;
      uniform float signal;
      uniform sampler2D frame;
      float hash(vec2 q){return fract(sin(dot(q,vec2(33.72,87.91)))*861.3281);}
      void main(){
        vec2 p=st-.5;
        vec2 uv=.5+p*(.965+.174*dot(p,p));
        float edge=smoothstep(.394,.512,max(abs(uv.x-.5),abs(uv.y-.5)));
        float snow=hash(floor(uv*vec2(337.,213.))+floor(time*21.));
        float play=max(0.,signal)/4.63;
        float hold=smoothstep(0.,.6,signal)*(1.-smoothstep(.941,.997,fract(play)));
        float band=sin(uv.y*144.+time*83.);
        float drag=.5+.5*sin(uv.y*9.+time*2.4);
        float line=(.73+.14*band)+.03*drag;
        uv.x+=.006*drag*drag+.0017*band;
        vec2 pixel=vec2((mod(floor(play),3.)+clamp(uv.x,.013,.987))/3.,uv.y);
        vec3 image=texture2D(frame,pixel).rgb;
        vec3 haze=vec3(.074,.114,.141)*(.22+snow*.84)*(.59+.41*drag);
        vec3 tv=mix(haze,image*vec3(.89,1.051,1.273)+.197*haze,hold)*line;
        tv+=.07*max(0.,p.y)*vec3(.59,.86,1.);
        tv=mix(tv,vec3(.012,.015,.021),edge);
        gl_FragColor=vec4(mix(tv,vec3(.007,.017,.021),min(1.,.002*distanceToScreen*distanceToScreen)),1.);
        #include <colorspace_fragment>
      }`,
  });
  const screen = new T.Mesh(new T.PlaneGeometry(0.847, 0.578), material);
  screen.rotation.y = -half;
  screen.position.set(14.194, base + 1.367, 154.808);
  scene.add(screen);
  let started = -1;
  return (p: Play) => {
    if (p.z < 124) return;
    if (!p.items.has(8)) started = -1;
    else if (started < 0) started = p.clock;
    time.value = p.clock;
    signal.value = started < 0 ? -1 : p.clock - started;
  };
}
