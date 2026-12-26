import * as T from "three";
import { paint, pi, plane } from "./art";
import { furnishing } from "./reunionFurniture";
import { hand, prop } from "./dawnHands";
import { ramp } from "./walker";
import { penumbra } from "./dawnLight";

const brass = 0xdaaa55;
const charcoal = 0x253132;
const enamel = 0xb53724;
const lip = 0.049;

// The same key is still uncut in the corridor. Here the three copies have
// been worn against one another in a pocket.
function keys() {
  const k = furnishing(1.44);
  k.circlet(0, 0.006, -0.07, 0.047, 0.0028, 0xb5b5a2, pi / 2, 0, 30);
  for (let j = 0; j < 3; j++) {
    const u = 0.022 * (j - 1);
    const v = -0.076 + j * 0.006;
    const a = 0.23 * (j - 1);
    const color = j === 1 ? 0xac8a59 : brass;
    k.circlet(u, 0.006, v, 0.015, 0.005, color, pi / 2, 0, 20);
    k.cuboid(u + 0.045 * Math.sin(a), 0.006, v + 0.045 * Math.cos(a), 0.011, 0.004, 0.061, color, 0, a);
    for (let m = 0; m < 4; m++) {
      const d = 0.046 + 0.0082 * m;
      k.cuboid(
        u + d * Math.sin(a) - 0.004,
        0.006,
        v + d * Math.cos(a),
        m % 2 ? 0.014 : 0.009,
        0.0039,
        0.0053,
        color,
        0,
        a,
      );
    }
  }
  return prop(k);
}
function caseBody() {
  const k = furnishing(1.4);
  k.cuboid(0, 0.04, 0, 0.096, 0.078, 0.046, charcoal, 0.011);
  k.cuboid(0, 0.043, 0, 0.089, 0.07, 0.049, enamel, 0.012);
  k.cuboid(0.025, 0.08, 0, 0.03, 0.011, 0.026, charcoal, 0.004);
  for (let j = 0; j < 5; j++) k.cuboid(0.015 + j * 0.005, 0.0859, 0, 0.0022, 0.002, 0.021, 0x3f4948);
  for (let j = 0; j < 7; j++) k.cuboid(0.031, 0.014 + j * 0.004, -0.024, 0.014, 0.0019, 0.003, 0x79281f);
  k.circlet(-0.004, 0.04, -0.025, 0.028, 0.0021, brass, 0, 0, 32);
  const body = prop(k);
  const dial = paint(192, 192, (c) => {
    c.fillStyle = "#243334";
    c.fillRect(0, 0, 192, 192);
    c.fillStyle = "#e5c59b";
    c.font = "bold 72px Georgia";
    c.textAlign = "center";
    c.fillText("3 m", 96, 104);
    c.font = "22px serif";
    c.fillText("卷  尺", 96, 143);
  });
  const label = new T.Mesh(new T.CircleGeometry(0.0279, 44), new T.MeshBasicMaterial({ map: dial }));
  label.position.set(-0.004, 0.04, -0.026);
  label.rotation.y = pi;
  body.add(label);
  return body;
}
export function measure(root: T.Group) {
  const group = new T.Group();
  group.position.set(-2.953, 0.522, 180.425);
  root.add(group);
  const body = caseBody();
  const owner = hand("hold");
  const father = hand("press");
  const bundle = keys();
  bundle.position.set(-0.37, 0, 0.149);
  bundle.rotation.y = -1.15;
  group.add(body, owner, father, bundle);
  const caseShade = penumbra(group, 0.206, 0.125, 0.73);
  const dadShade = penumbra(group, 0.339, 0.178);
  const handShade = penumbra(group, 0.322, 0.196);
  const chain = penumbra(group, 0.249, 0.15, 0.61);
  chain.ground.position.set(-0.349, 0.003, 0.119);
  const tapeShade = penumbra(group, 1, 0.087, 0.45);
  const rule = paint(2048, 96, (c, w, h) => {
    c.fillStyle = "#f5c84d";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#b99235";
    c.fillRect(0, h - 6, w, 6);
    for (let i = 0; i <= 900; i++) {
      const x = i * (w / 900);
      const cm = !(i % 10);
      const mark = !(i % 100);
      c.fillStyle = mark ? "#b42711" : "#271f18";
      c.fillRect(x, 0, cm ? 3 : 1.35, cm ? 32 : i % 5 === 0 ? 21 : 11);
      if (cm && i) {
        c.font = mark ? "bold 31px sans-serif" : "bold 22px sans-serif";
        c.textAlign = "center";
        c.fillText(mark ? String(i / 10) : String((i / 10) % 10), x, mark ? 83 : 66);
      }
    }
  });
  const ribbon = plane(
    new T.MeshBasicMaterial({ map: rule }),
    0,
    0.005,
    0,
    1,
    0.037,
    pi,
    0,
    -pi / 2,
    group,
  );
  const tip = furnishing(1.25);
  tip.cuboid(-0.014, 0.005, 0, 0.028, 0.003, 0.038, brass);
  tip.cuboid(0, 0.013, 0, 0.004, 0.022, 0.037, 0xb5b9b1);
  for (const z of [-0.009, 0.009]) tip.disk(-0.018, 0.007, z, 0.003, 0.0028, 0xb5b9b1);
  group.add(prop(tip));
  const grid = paint(480, 340, (c, w, h) => {
    c.fillStyle = "#dfd6bc";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#92897050";
    for (let i = 0; i < w; i += 16) {
      c.fillRect(i, 0, 1, h);
      c.fillRect(0, i, w, 1);
    }
    c.strokeStyle = "#374955";
    c.lineWidth = 7;
    c.strokeRect(48, 48, 368, 238);
    c.strokeRect(54, 133, 123, 67);
    c.fillStyle = "#b43524";
    c.font = "bold 38px KaiTi,SimSun";
    c.fillText("妈的缝纫机", 185, 105);
    c.fillStyle = "#314552";
    c.font = "22px Georgia";
    c.fillText("82 cm", 74, 120);
    c.fillText("1804", 344, 274);
    c.strokeStyle = "#b43524";
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(118, 166, 90, 58, -0.17, 0, pi * 2);
    c.stroke();
  });
  plane(
    new T.MeshBasicMaterial({ map: grid }),
    -0.178,
    0.001,
    0.011,
    0.324,
    0.201,
    pi,
    -0.084,
    -pi / 2,
    group,
  );
  return (t: number, together: boolean) => {
    const reach = ramp((t - 3.58) / 0.63);
    const pull = ramp((t - 4.37) / 1.74);
    const lock = together ? 0 : ramp((t - 8.24) / 0.62);
    const drop = ramp((t - 9.11) / 0.901);
    const len = 0.136 + pull * 0.684 - lock * 0.493;
    const shift = 0.064 * Math.sin(pi * pull);
    const touch = ramp((t - 6.84) / 0.94);
    body.position.set(-len - lip, shift, 0);
    ribbon.scale.x = Math.hypot(len, shift);
    ribbon.position.x = -len / 2;
    ribbon.rotation.z = Math.atan2(shift, len);
    ribbon.position.y = 0.005 + shift * 0.5;
    rule.repeat.x = len / 0.9;
    owner.position.set(
      body.position.x + 0.03 - (1 - reach + drop) * 0.39,
      0.012 + shift + (1 - reach + drop) * 0.203,
      0.015 - (1 - reach + drop) * 0.27,
    );
    owner.visible = t > 3.5 && t < 10.12;
    caseShade.ground.position.set(body.position.x - 0.011, 0.002, -0.008);
    caseShade.shade.opacity = 0.73 - 6 * shift;
    handShade.ground.position.set(owner.position.x - 0.165, 0.003, -0.041);
    handShade.shade.opacity = owner.visible ? 0.44 * (reach - drop) : 0;
    tapeShade.ground.position.set(-len * 0.5, 0.002, -0.013 - shift * 0.46);
    tapeShade.ground.scale.x = len * 1.41;
    const leave = together ? ramp((t - 9.21) / 0.99) : ramp((t - 7.95) / 0.34);
    const lift = 1 - touch + leave;
    father.visible = t > 6.7 && lift < 0.99;
    dadShade.ground.position.set(0.072 + lift * 0.25, 0.003, -0.025 - lift * 0.15);
    dadShade.shade.opacity = 0.619 * (1 - lift);
    father.position.set(
      -0.022 + lift * 0.251,
      0.005 + lift * 0.232 + (together ? 0 : 0.019),
      0.03 - lift * 0.147,
    );
  };
}
