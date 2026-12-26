import * as T from "three";
import { bright, paint, piece, pi, plane } from "./art";
import { hand, prop } from "./dawnHands";
import { furnishing } from "./reunionFurniture";
import { ramp } from "./walker";

const bar = 2.562;
const near = 179.62;
const bronze = 0xc1843e;
function frame(light: boolean) {
  const k = furnishing(1.66);
  const wood = light ? 0xbd824e : 0x925d38;
  k.filament(
    [
      [0, -0.142, 0],
      [0, -0.065, 0],
      [-0.014, -0.031, 0],
      [-0.031, 0.009, 0],
      [0, 0.037, 0],
      [0.032, 0.01, 0],
      [0.031, -0.013, 0],
    ],
    0.005,
    bronze,
    28,
  );
  k.disk(0, -0.119, 0, 0.012, 0.025, 0xc99e58, 18);
  for (const sign of [-1, 1]) {
    const x = sign * 0.225;
    k.filament(
      [
        [0, -0.128, 0],
        [x * 0.227, -0.137, 0],
        [x * 0.6, -0.163, 0],
        [x * 0.89, -0.18, 0],
        [x, -0.196, 0],
      ],
      0.0153,
      wood,
      16,
    );
    k.filament(
      [
        [0, -0.137, -0.012],
        [x * 0.37, -0.157, -0.012],
        [x * 0.619, -0.173, -0.009],
        [x, -0.204, -0.01],
      ],
      0.0021,
      0x5c3423,
    );
    k.shape(x, -0.196, 0, 0.034, 0.031, 0.032, wood);
    k.shape(x * 0.878, -0.188, -0.014, 0.011, 0.011, 0.003, bronze, 0, 0, 0, 14);
  }
  k.filament(
    [
      [-0.225, -0.199, 0],
      [0, -0.209, 0],
      [0.225, -0.199, 0],
    ],
    0.007,
    wood,
    16,
  );
  return prop(k);
}
function label(parent: T.Group, who: number) {
  const root = new T.Group();
  parent.add(root);
  root.position.y = -0.208;
  const k = furnishing(1.4);
  for (const s of [-1, 1]) {
    k.filament(
      [
        [0, -0.086, 0],
        [s * 0.011, -0.042, -0.008],
        [s * 0.008, 0.007, -0.009],
        [0, 0.01, 0],
      ],
      0.00167,
      0x9d612b,
    );
  }
  k.cuboid(0, -0.146, 0, 0.124, 0.156, 0.008, 0xce995d, 0.006);
  k.disk(0, -0.08, 0, 0.008, 0.007, bronze);
  root.add(prop(k));
  const mat = new T.MeshBasicMaterial({
    map: paint(188, 219, (c, w, h) => {
      c.fillStyle = who ? "#a03527" : "#2a5358";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#f1d7a6";
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 3;
      c.strokeRect(12, 12, w - 24, h - 24);
      c.font = "bold 122px KaiTi,SimSun";
      c.textAlign = "center";
      c.fillText(who ? "妈" : "爸", w / 2, 154);
      c.fillStyle = "#b08247";
      c.beginPath();
      c.arc(94, 27, 13, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#55321a";
      c.beginPath();
      c.arc(94, 27, 7, 0, 2 * pi);
      c.fill();
    }),
  });
  plane(mat, 0, -0.146, -0.0043, 0.12, 0.145, pi, 0, 0, root);
  return root;
}
function packet(parent: T.Group, who: number) {
  const root = new T.Group();
  parent.add(root);
  root.position.y = -0.208;
  const k = furnishing(1.53);
  const tone = who ? 0x9b3428 : 0x3c5e67;
  for (const side of [-1, 1]) {
    const x = side * 0.015;
    k.filament(
      [
        [0, 0.009, 0],
        [x, -0.012, -0.009],
        [x * 1.5, -0.14, 0],
      ],
      0.0023,
      0xcd9853,
    );
    k.disk(x, -0.211, 0, 0.009, 0.28, 0xd28c44);
    for (const v of [0, 0.009, 0.018]) k.disk(x, v - 0.113, 0, 0.0094, 0.004, 0x9a291c);
  }
  k.cuboid(0, -0.255, 0, 0.088, 0.222, 0.034, tone, 0.008);
  for (const v of [-0.171, -0.184, -0.341]) k.cuboid(0, v, -0.018, 0.084, 0.004, 0.004, 0xe0b47c);
  root.add(prop(k));
  return root;
}

// A worn oxford shirt with a chest pocket and a bias-cut collar. The upper
// seam follows the hanger. Only the free lower folds lag behind the slide.
function shirt(parent: T.Group) {
  const geo = new T.PlaneGeometry(1, 1, 58, 43);
  const tex = paint(512, 768, (c, w, h) => {
    c.fillStyle = "#93b2bd";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#dce4df6b";
    for (let i = 0; i < w; i += 8) c.fillRect(i, 0, 2, h);
    c.fillStyle = "#425f6d43";
    for (let i = 0; i < h; i += 3) c.fillRect(0, i, w, 1);
    c.fillStyle = "#52696766";
    c.fillRect(239, 0, 34, h);
    c.strokeStyle = "#455e64";
    c.lineWidth = 3;
    c.strokeRect(90, 125, 110, 122);
    c.fillStyle = "#dce6db";
    c.fillRect(90, 125, 110, 9);
    for (let y = 79; y < h; y += 87) {
      c.beginPath();
      c.arc(255, y, 7, 0, pi * 2);
      c.fill();
    }
    c.fillRect(0, h - 25, w, 5);
    c.fillRect(0, h - 11, w, 4);
  });
  const shirtBody = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      map: tex,
      side: T.DoubleSide,
      vertexColors: true,
    }),
  );
  parent.add(shirtBody);
  const { position, uv } = geo.attributes;
  const rgb = [];
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) - 0.5;
    const v = 1 - uv.getY(i);
    const width = 0.659 - 0.201 * ramp((v - 0.25) / 0.045);
    const hem = Math.max(0, 0.5 - v);
    const y = -0.127 - 0.767 * v - (0.4 * Math.abs(u) + 0.149 * Math.exp(-228 * u * u)) * hem;
    const z = (0.012 + 0.006 * v) * Math.cos(u * 32 + v * 2);
    position.setXYZ(i, width * u, y, z - 0.023);
    const shade = 0.794 + 0.166 * Math.cos(u * 32 + v * 2 - 1) - 0.23 * Math.abs(u);
    rgb.push(shade * 1.17, shade, shade * 0.86);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  for (const sign of [-1, 1]) {
    piece(parent, bright(0x829eac), 0.047 * sign, -0.166, -0.041, 0.061, 0.117, 0.018).rotation.z =
      sign * 0.376;
  }
  const base = position.array.slice();
  return (clock: number, swing: number) => {
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const v = 1 - uv.getY(i);
      position.setX(i, base[3 * i] + swing * v * v);
      position.setZ(
        i,
        base[3 * i + 2] +
          v * v * (0.034 * Math.sin(clock * 1.674 + 1.3 * u) + 0.019 * Math.cos(u * 16 + clock)),
      );
    }
    position.needsUpdate = true;
  };
}
export function laundry(root: T.Group) {
  const old = new T.Group();
  root.add(old);
  old.add(frame(false));
  const billow = shirt(old);
  const reach = hand("hang");
  root.add(reach);
  reach.rotation.set(0.53, -0.22, 1.396, "YXZ");
  const pair = [0, 1].map((who) => {
    const hanger = new T.Group();
    root.add(hanger);
    hanger.add(frame(true));
    const tag = label(hanger, who);
    const cloth = packet(hanger, who);
    return (t: number, clock: number, family: boolean) => {
      const phase = t - 6.018 - who * 1.91;
      const rise = ramp(phase / 0.83);
      const hook = ramp((phase - 0.67) / 0.251);
      const ring = Math.max(0, phase - 0.867);
      const swing = Math.exp(-ring * 1.82) * Math.sin(7.9 * ring);
      hanger.visible = phase > 0;
      hanger.position.set(
        0.182 - who * 0.674 - (1 - rise) * 0.314,
        bar - 1.25 * (1 - rise) - hook * 0.018 + 0.041 * Math.sin(pi * hook),
        near - 0.25 * (1 - rise),
      );
      hanger.rotation.z = 0.076 * swing - 0.241 * (1 - rise);
      hanger.rotation.y = 0.17 * Math.sin(1.73 * clock + who) + 0.37 * swing;
      tag.visible = family;
      cloth.visible = !family;
      const drop = family ? tag : cloth;
      drop.rotation.z = 0.21 * swing + 0.075 * Math.sin(clock * 2.184 + who);
      drop.rotation.x = 0.17 * Math.sin(clock * 1.343 + who + 0.35);
      if (phase > 0 && phase < 1.72) {
        const release = ramp((phase - 0.999) / 0.631);
        reach.position.copy(hanger.position);
        reach.position.x += 0.041 - 0.186 * release;
        reach.position.y -= 0.057 + 1.041 * release;
        reach.position.z += 0.012 - 0.217 * release;
        reach.visible = true;
      }
    };
  });
  return (t: number, clock: number, family: boolean) => {
    const slide = ramp((t - 4.214) / 1.125);
    const pull = ramp((t - 3.65) / 0.64) - ramp((t - 5.319) / 0.577);
    const swing = Math.max(t - 5.328, 0);
    old.position.set(-0.707 - slide * 0.937, bar - 0.018, near);
    old.rotation.y = 0.132 * Math.cos(clock * 0.88) - 0.46 * Math.sin(pi * slide);
    billow(clock, 0.172 * Math.sin(pi * slide) - 0.087 * Math.exp(-swing * 1.39) * Math.sin(swing * 6.2));
    reach.visible = pull > 0;
    reach.position.set(
      old.position.x + 0.037 - (1 - pull) * 0.293,
      bar - 0.068 - (1 - pull) * 0.975,
      near - 0.033 - (1 - pull) * 0.261,
    );
    pair.forEach((doHanger) => doHanger(t, clock, family));
  };
}
