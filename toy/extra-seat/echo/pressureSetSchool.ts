import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { furnishing } from "./reunionFurniture";
import { ease, flare, pool, sheet, type Palette, type SetTick } from "./pressureSetKit";

const iron = 0x475a5b;
const paintBlue = 0x396477;
const barracks = 0x677048;
const cream = 0xd0cdb4;
const aluminium = 0x9caca7;

function ward(p: Palette) {
  const k = furnishing(1.5);
  k.cuboid(0, -0.055, 0, 5.08, 0.107, 6.12, 0x615f52);
  for (let a = -4; a <= 4; a++) {
    for (let b = -4; b <= 4; b++) k.cuboid(a * 0.558, -0.031, b * 0.666, 0.554, 0.062, 0.662, 0x949687);
  }
  for (const s of [-1, 1]) {
    k.cuboid(2.54 * s, 1.5, 0.26, 0.152, 3, 5.49, cream);
    k.cuboid(2.46 * s, 0.571, 0.26, 0.034, 1.142, 5.49, 0x518070);
    k.cuboid(s * 2.427, 0.087, 0.26, 0.046, 0.174, 5.49, 0x284142);
    k.cuboid(s * 2.405, 2.765, 0.26, 0.139, 0.193, 5.48, 0x9fa595);
    k.cuboid(s * 2.215, 2.762, 0.26, 0.054, 0.048, 5.57, aluminium);
    k.cuboid(s * 2.215, 2.874, 0.26, 0.022, 0.253, 5.57, aluminium);
  }
  k.cuboid(0, 1.486, -2.499, 5.07, 3, 0.108, 0xb2b6a4);
  k.cuboid(0, 0.571, -2.425, 5.07, 1.142, 0.041, 0x5d8478);
  k.cuboid(0, 0.087, -2.404, 5.07, 0.062, 0.074, 0x324645);
  k.cuboid(0, 3.017, 0.256, 5.17, 0.116, 5.61, 0xacae9f);
  for (const [x, w] of [[-1.9075, 1.155], [1.1875, 2.585]]) {
    k.cuboid(x, 1.506, 2.999, w, 3.012, 0.188, 0xc9c8b1);
    k.cuboid(x, 0.574, 2.898, w, 1.148, 0.059, 0x557b6c);
  }
  k.cuboid(-0.72, 2.591, 2.999, 1.288, 0.82, 0.189, cream);
  p.mount(k);
  const light = furnishing(1.37);
  light.cuboid(-0.484, 2.81, 1.955, 1.455, 0.065, 0.247, 0xb7c0ac, 0.019);
  for (const s of [-1, 1]) light.cuboid(-0.484 + s * 0.504, 2.902, 1.955, 0.014, 0.173, 0.014, iron);
  p.mount(light);
  const bulb = new T.Mesh(new T.BoxGeometry(1.381, 0.045, 0.17), new T.MeshBasicMaterial({ color: 0xc5eff0 }));
  bulb.position.set(-0.484, 2.76, 1.955);
  p.root.add(bulb);
  const fluorescent = flare(p.root, -0.484, 2.707, 1.955, 2.374, 0.718, 0xa9ffff, 0.295);
  return (t: number) => {
    const dim = Math.exp(-((t - 9.001) ** 2) * 119);
    bulb.material.color.setRGB(0.702, 0.916, 0.942).multiplyScalar(1 - 0.824 * dim);
    fluorescent.material.opacity = 0.277 - 0.273 * dim;
    p.tint.setRGB(1.331, 1.945, 2.444).multiplyScalar(1 - 0.633 * dim);
  };
}

function bunks(p: Palette) {
  const k = furnishing(1.58);
  for (const side of [-1, 1]) {
    const x = side * 1.885;
    for (const z of [0.912, -1.252]) {
      for (const s of [-1, 1]) {
        k.disk(x + s * 0.47, 1.004, z, 0.026, 2.008, paintBlue, 10);
        k.shape(x + s * 0.47, 2.017, z, 0.059, 0.043, 0.059, aluminium);
      }
      for (const y of [0.717, 0.94, 1.771, 1.986]) k.cuboid(x, y, z, 0.94, 0.032, 0.036, paintBlue);
    }
    for (const y of [0.396, 1.45]) {
      k.cuboid(x, y, -0.169, 0.993, 0.076, 2.167, paintBlue, 0.008);
      k.cuboid(x, y + 0.089, -0.169, 0.901, 0.113, 2.086, 0x899590, 0.024);
      k.cuboid(x, y + 0.139, -0.169, 0.909, 0.032, 2.094, 0xc5cab9, 0.013);
      k.cuboid(x, y + 0.213, -0.963, 0.646, 0.118, 0.314, 0xb5beaf, 0.054);
      for (let j = 0; j < 3; j++) k.cuboid(x, y + 0.204 + j * 0.093, 0.565, 0.604, 0.095, 0.49, j === 1 ? 0x55604b : barracks, 0.019);
      for (let j = 0; j < 6; j++) k.cuboid(x, y - 0.039, 0.607 - j * 0.308, 0.943, 0.038, 0.054, iron);
    }
    for (const z of [0.386, 0.773]) k.disk(x - side * 0.521, 0.927, z, 0.017, 1.146, paintBlue, 10);
    for (let j = 0; j < 5; j++) k.cuboid(x - side * 0.521, 0.425 + j * 0.225, 0.578, 0.041, 0.031, 0.367, paintBlue);
    k.cuboid(x - side * 0.487, 1.831, -0.429, 0.038, 0.034, 1.695, paintBlue);
    for (let j = 0; j < 4; j++) k.cuboid(x - side * 0.487, 1.638, 0.39 - 0.395 * j, 0.033, 0.411, 0.033, paintBlue);
    pool(p.root, x, 0.004, -0.222, 1.571, 3.174, 0.83);
    for (const s of [-1, 1]) {
      k.cuboid(x + s * 0.091, 0.057, 0.589, 0.13, 0.082, 0.282, 0x2d3a35, 0.034);
      k.cuboid(x + s * 0.091, 0.019, 0.589, 0.132, 0.032, 0.285, 0xa6a28d, 0.012);
    }
  }
  p.mount(k);
}

function surrender(p: Palette) {
  const k = furnishing(1.48);
  const x = 0.806;
  const y = 1.053;
  const z = 2.52;
  k.cuboid(x, 0.502, z + 0.089, 1.298, 0.993, 0.491, 0x4a6865);
  for (let i = 0; i < 3; i++) {
    const u = x + 0.414 * (i - 1);
    for (let j = 0; j < 3; j++) {
      const v = 0.161 + j * 0.329;
      k.cuboid(u, v, z - 0.169, 0.405, 0.309, 0.043, 0x6e8b80, 0.008);
      k.cuboid(u - 0.108, v - 0.028, z - 0.206, 0.107, 0.019, 0.042, aluminium);
      for (let b = 0; b < 3; b++) k.cuboid(u + 0.094, v - 0.036 + b * 0.025, z - 0.193, 0.091, 0.007, 0.01, 0x2e4442);
    }
  }
  k.cuboid(x, y - 0.038, z + 0.031, 1.379, 0.076, 0.671, 0x839a90, 0.009);
  k.cuboid(x - 0.05, y - 0.026, z - 0.302, 0.22, 0.119, 0.014, iron, 0.005);
  k.cuboid(x, y + 0.036, z + 0.362, 1.36, 0.097, 0.023, 0x6a8279);
  k.cuboid(x, y + 0.007, z - 0.014, 0.517, 0.014, 0.363, 0xb7c5bb, 0.006);
  for (const s of [-1, 1]) {
    k.cuboid(x + s * 0.253, y + 0.027, z - 0.014, 0.012, 0.052, 0.349, aluminium, 0.004);
    k.cuboid(x, y + 0.027, z - 0.014 + s * 0.175, 0.501, 0.052, 0.011, aluminium, 0.004);
  }
  k.cuboid(x - 0.042, y + 0.023, z, 0.131, 0.019, 0.241, 0x111d23, 0.009);
  k.cuboid(x + 0.117, y + 0.024, z - 0.016, 0.158, 0.021, 0.117, 0x543724, 0.008, 0.134);
  k.cuboid(x + 0.117, y + 0.037, z - 0.016, 0.142, 0.013, 0.104, 0x795238, 0.006, 0.134);
  k.circlet(x + 0.135, y + 0.049, z - 0.042, 0.025, 0.004, 0xccc092);
  for (const d of [-1, 1]) {
    k.cuboid(x + 0.108, y + 0.055, z - 0.042 + 0.009 * d, 0.074, 0.006, 0.012, 0xc5b28a, 0, 0.34 * d);
    k.cuboid(x + 0.084, y + 0.055, z - 0.042 + 0.017 * d, 0.014, 0.006, 0.022, 0xcbb68b);
  }
  for (let i = 0; i < 6; i++) {
    k.cuboid(x - 0.424, y + i * 0.022 + 0.01, z + 0.081, 0.249, 0.022, 0.298, i % 2 ? 0xba9d6a : 0xd2c49b, 0, Math.sin(i * 5) * 0.066);
  }
  p.mount(k);
  const film = paint(216, 390, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#234445");
    g.addColorStop(1, "#091521");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#cbe4d4";
    c.font = "24px Microsoft YaHei";
    c.fillText("语音通话", w / 2, 112);
    c.font = "bold 37px Microsoft YaHei";
    c.fillText("妈", w / 2, 67);
    for (const sign of [-1, 1]) {
      c.fillStyle = sign < 0 ? "#ba5242" : "#56b581";
      c.beginPath();
      c.arc(108 + sign * 54, 331, 31, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#f5f4eb";
      c.font = "bold 28px Arial";
      c.fillText("☎", 108 + sign * 54, 342);
    }
  });
  const phone = sheet(p.root, film, x - 0.042, y + 0.034, z, 0.119, 0.22, pi, -half);
  const id = paint(379, 188, (c, w, h) => {
    c.fillStyle = "#dad6ba";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#48615d";
    c.font = "30px Microsoft YaHei";
    c.fillText("入校物品暂存", 17, 43);
    c.fillRect(19, 62, 338, 2);
    c.font = "bold 89px Courier New";
    c.fillText("071", 16, 155);
    c.strokeStyle = "#994f3d";
    c.lineWidth = 5;
    c.translate(286, 122);
    c.rotate(-0.174);
    c.strokeRect(-67, -36, 134, 72);
    c.fillStyle = "#994f3d";
    c.font = "bold 45px SimSun";
    c.fillText("已收", -44, 17);
  });
  const label = sheet(p.root, id, x - 0.05, y - 0.026, z - 0.311, 0.201, 0.101);
  label.color.setHex(0x9ab4bb);
  const cover = furnishing(1.59);
  cover.cuboid(0, 0, 0, 0.535, 0.018, 0.377, 0x627778, 0.007);
  for (const sign of [-1, 1]) cover.cuboid(0.228 * sign, 0.009, 0, 0.027, 0.011, 0.371, 0x445558, 0.002);
  const lid = p.mount(cover);
  return (t: number) => {
    const slide = ease((t - 2.61) / 0.78);
    lid.position.set(x + 0.709 * (1 - slide), y + 0.064 + 0.11 * (1 - slide), z - 0.014);
    lid.rotation.y = 0.068 * (1 - slide);
    phone.color.setScalar(1 - 0.74 * ease((t - 2.14) / 0.36));
  };
}

function gate(p: Palette) {
  const k = furnishing(1.65);
  const x = -0.716;
  const z = 3.02;
  for (const side of [-1, 1]) {
    k.cuboid(x + side * 0.605, 1.12, z, 0.11, 2.24, 0.32, iron);
    k.cuboid(x + side * 0.487, 1.077, z, 0.124, 2.153, 0.098, 0x47746c);
    for (let j = 0; j < 12; j++) k.shape(x + side * 0.491, 0.102 + j * 0.176, z - 0.055, 0.027, 0.025, 0.022, aluminium, 0, 0, 0, 6);
    k.cuboid(x + side * 0.461, 1.112, z + 0.07, 0.056, 2.124, 0.044, iron);
  }
  k.cuboid(x, 2.184, z, 1.348, 0.122, 0.312, iron);
  k.cuboid(x, 0.628, z, 0.907, 1.257, 0.084, 0x416462);
  k.cuboid(x, 1.986, z, 0.907, 0.369, 0.084, 0x416462);
  for (let j = 0; j < 9; j++) k.disk(x + 0.1 * (j - 4), 1.51, z, 0.012, 0.59, 0x1d343a, 10);
  for (let j = 0; j < 3; j++) k.cuboid(x, 1.25 + j * 0.27, z - 0.018, 0.905, 0.032, 0.068, iron);
  for (let j = 0; j < 6; j++) k.cuboid(x, 0.213 + j * 0.057, z - 0.046, 0.525, 0.037, 0.041, 0x223d42, 0, 0, 0.38);
  k.cuboid(x + 0.254, 1.01, z + 0.067, 0.425, 0.174, 0.048, 0x273b3a, 0.006);
  for (const i of [0.128, 0.387, 0.601]) {
    k.cuboid(x + i, 1.03, z + 0.145, 0.072, 0.068, 0.052, 0x9e9c85, 0.008);
    for (const s of [-1, 1]) {
      k.cuboid(x + i, 1.03 + 0.051 * s, z + 0.129, 0.071, 0.065, 0.069, iron, 0.004);
      k.shape(x + i, 1.03 + 0.056 * s, z + 0.167, 0.026, 0.023, 0.01, 0xa8a78f, 0, 0, 0, 9);
    }
  }
  p.mount(k);
  const lock = furnishing(1.95);
  lock.add(new T.CylinderGeometry(0.023, 0.023, 0.475, 18).rotateZ(half), aluminium);
  lock.cuboid(-0.082, 0, 0.043, 0.027, 0.027, 0.092, 0xa0a19b);
  lock.disk(-0.082, -0.047, 0.094, 0.017, 0.126, 0x7e8985);
  lock.shape(-0.082, -0.105, 0.094, 0.038, 0.046, 0.038, 0x89794e);
  const bolt = p.mount(lock);
  const lit = new T.MeshBasicMaterial({ color: 0xa1bcc1 });
  plane(lit, x, 1.528, 4.552, 4.4, 3.56, pi, 0, 0, p.root);
  const bloom = flare(p.root, x, 1.756, 2.893, 1.651, 0.749, 0x9ebcda, 0.139);
  return (t: number) => {
    const close = ease((t - 5.084) / 0.284);
    const rattle = Math.max(0, t - 5.363);
    bolt.position.set(x + 0.25 + 0.162 * close + 0.009 * Math.sin(rattle * 74) * Math.exp(-rattle * 14), 1.03, z + 0.114);
    bolt.rotation.x = -0.835 * (1 - ease((t - 5.38) / 0.33));
    bloom.material.opacity = 0.13 + 0.018 * Math.cos(t * 3.7);
  };
}

function fan(p: Palette) {
  const k = furnishing(1.55);
  k.disk(0, 2.738, -0.19, 0.021, 0.414, iron);
  k.disk(0, 2.895, -0.19, 0.103, 0.127, cream);
  p.mount(k);
  const rotor = furnishing(1.76);
  rotor.disk(0, 0, 0, 0.112, 0.127, 0x596f70, 24);
  rotor.disk(0, -0.077, 0, 0.092, 0.041, 0x7f8c80, 24);
  for (let i = 0; i < 3; i++) {
    const a = (i * pi * 2) / 3;
    rotor.cuboid(0.41 * Math.sin(a), 0, 0.41 * Math.cos(a), 0.149, 0.011, 0.629, 0x7a8074, 0.005, a, 0, 0.129);
    rotor.cuboid(0.151 * Math.sin(a), -0.025, 0.151 * Math.cos(a), 0.079, 0.009, 0.156, iron, 0, a);
  }
  const wheel = p.mount(rotor);
  wheel.position.set(0, 2.519, -0.19);
  return (t: number) => { wheel.rotation.y = t * 4.712; };
}

// The only thing seen is a moving shadow on the opposite wall. The shot
// stays inside the dorm as the light falls and the enamel rattles.
function projection(p: Palette) {
  const light = paint(256, 256, (c) => {
    const r = c.createRadialGradient(128, 128, 6, 128, 128, 127);
    r.addColorStop(0, "#ccfcffea");
    r.addColorStop(0.52, "#c3f3fc62");
    r.addColorStop(1, "#c3f3fc00");
    c.fillStyle = r;
    c.fillRect(0, 0, 256, 256);
  });
  const poolOnWall = sheet(p.root, light, 0, 1.513, -2.39, 4.077, 2.897, 0);
  poolOnWall.blending = T.AdditiveBlending;
  const cast = paint(384, 576, (c, w, h) => {
    c.filter = "blur(6px)";
    c.fillStyle = "#0a181d";
    c.beginPath();
    c.ellipse(177, 135, 57, 73, -0.234, 0, 2 * pi);
    c.fill();
    c.fillRect(139, 158, 72, 101);
    c.beginPath();
    c.moveTo(36, h);
    c.lineTo(78, 263);
    c.quadraticCurveTo(110, 204, 190, 225);
    c.quadraticCurveTo(310, 204, 329, 296);
    c.lineTo(w - 35, h);
    c.fill();
  });
  const group = new T.Group();
  p.root.add(group);
  const silhouette = sheet(group, cast, 0, 1.092, -2.359, 1.722, 2.818, 0);
  silhouette.opacity = 0.836;
  const sleeve = paint(128, 298, (c, w, h) => {
    c.filter = "blur(6px)";
    c.fillStyle = "#0a181d";
    c.beginPath();
    c.moveTo(26, 49);
    c.quadraticCurveTo(63, -21, 105, 49);
    c.lineTo(w - 14, h - 36);
    c.quadraticCurveTo(59, h + 6, 12, h - 42);
    c.fill();
  });
  const forearm = paint(192, 632, (c, w, h) => {
    c.filter = "blur(5px)";
    c.fillStyle = "#0a181d";
    c.fillRect(84, 20, 25, 391);
    c.beginPath();
    c.ellipse(96, 344, 47, 42, -0.27, 0, 2 * pi);
    c.fill();
    c.beginPath();
    c.moveTo(69, 368);
    c.lineTo(124, 363);
    c.lineTo(w - 32, h - 69);
    c.quadraticCurveTo(95, h + 3, 41, h - 40);
    c.fill();
  });
  const shoulder = new T.Group();
  shoulder.position.set(-0.347, 1.305, -2.332);
  group.add(shoulder);
  const elbow = new T.Group();
  elbow.position.set(0, 0.478, 0.012);
  shoulder.add(elbow);
  sheet(shoulder, sleeve, 0, 0.241, 0, 0.368, 0.768, 0).opacity = 0.824;
  sheet(elbow, forearm, 0, 0.603, 0, 0.466, 1.565, 0).opacity = 0.835;
  return (t: number) => {
    group.visible = t > 6.1;
    group.position.x = 1.46 - ease((t - 6.95) / 1.14) * 1.053;
    const rise = ease((t - 7.29) / 1.06);
    const hit = ease((t - 8.671) / 0.254);
    shoulder.rotation.z = 2.763 - 1.48 * rise + 1.16 * hit;
    elbow.rotation.z = -0.818 - 0.594 * rise + 1.194 * hit;
    group.position.y = -0.102 + 0.094 * rise - 0.179 * hit;
    poolOnWall.opacity = 0.38 - 0.222 * hit;
  };
}

function enamel(p: Palette) {
  const k = furnishing(1.54);
  k.cuboid(-1.314, 0.362, -1.618, 0.514, 0.724, 0.481, 0x536e6f, 0.023);
  k.cuboid(-1.314, 0.734, -1.618, 0.552, 0.034, 0.558, 0x9ea692, 0.011);
  p.mount(k);
  const tin = furnishing(1.94);
  tin.vessel(0, 0, 0, [[0.065, 0], [0.074, 0.011], [0.079, 0.178], [0.073, 0.181], [0.067, 0.019], [0, 0.012]], 0xe4e5cf, 30);
  tin.circlet(0, 0.179, 0, 0.078, 0.004, 0x174369, half, 0, 32);
  tin.circlet(-0.076, 0.082, 0, 0.051, 0.009, 0xf5efd8, 0, 0, 20);
  for (let j = 0; j < 3; j++) tin.shape(0.02 * j, 0.174, -0.074 + 0.005 * j, 0.012, 0.016, 0.01, 0x645d49);
  const mug = p.mount(tin);
  return (t: number) => {
    const elapsed = Math.max(0, t - 10.08);
    const wavering = 0.16 * Math.sin(elapsed * 29) * Math.exp(-elapsed * 3.32);
    mug.position.set(-1.193 + wavering * 0.031, 0.752 + Math.abs(wavering) * 0.077, -1.651);
    mug.rotation.z = wavering;
  };
}

export function school(p: Palette): SetTick {
  p.fill.setRGB(0.207, 0.379, 0.494);
  const bulb = ward(p);
  bunks(p);
  const turn = fan(p);
  const cover = surrender(p);
  const shut = gate(p);
  const shade = projection(p);
  const cup = enamel(p);
  return s => {
    const t = s.film;
    const outside = t >= 3.95 && t < 6.98;
    p.key.set(-0.36, 2.583, outside ? 3.788 : 1.74);
    bulb(t);
    cover(t);
    shut(t);
    turn(t);
    shade(t);
    cup(t);
  };
}
