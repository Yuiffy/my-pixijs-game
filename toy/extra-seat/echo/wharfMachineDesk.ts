import * as T from "three";
import { paint, pi } from "./art";
import { cloth, half, oak, shell, steel, type Room } from "./hoursKit";
import { spareReel } from "./wharfMachineDrive";

const tau = 2 * pi;
const brass = 0xc49a5a;
const tin = 0xbebaa7;
const green = 0x2c5953;
const iron = 0x242726;
const ruby = 0x882824;

// Ground shadows are baked at deck level. The wood and the cutting mat
// receive separate contact prints just above their actual top surfaces.
function contacts(k: Room) {
  for (const mat of [false, true]) {
    const x = mat ? -0.456 : 0.458;
    const z = mat ? 8.172 : 8.18;
    const width = mat ? 0.924 : 0.896;
    const depth = mat ? 1.004 : 1.051;
    const shade = paint(512, 512, (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.scale(-w / width, -h / depth);
      c.translate(-x, -z);
      const footprint = (
        px: number,
        pz: number,
        a: number,
        b: number,
        soft: number,
        opacity: number,
        round = false,
      ) => {
        for (let j = 1; j <= 16; j++) {
          const d = (soft * j) / 16;
          c.fillStyle = `rgba(29,13,6,${(opacity * (1 - j / 17)) / 9})`;
          c.beginPath();
          const l = a / 2 + d;
          const r = b / 2 + d;
          c.roundRect(px - l, pz - r, 2 * l, 2 * r, round ? l : d + 0.003);
          c.fill();
        }
      };
      if (mat) {
        footprint(-0.276, 7.91, 0.439, 0.328, 0.062, 0.81);
        footprint(-0.679, 8.43, 0.377, 0.377, 0.042, 0.78, true);
        footprint(-0.102, 8.389, 0.115, 0.115, 0.022, 0.74, true);
        footprint(-0.301, 8.323, 0.048, 0.259, 0.067, 0.31, true);
      } else {
        footprint(0.449, 8.144, 0.616, 0.628, 0.123, 0.87);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
            footprint(0.43 + sx * 0.236, 8.167 + sz * 0.233, 0.081, 0.081, 0.068, 0.92, true);
          }
      }
    });
    k.sheet(x, mat ? 0.8732 : 0.8613, z, width, depth, shade, pi, -half, true);
  }
}

function stub(index: number) {
  // Same pair of tickets as the ones kept after giving evenings back
  // to oneself. A torn stub and a graphite underline survived the trip.
  return paint(768, 336, (c, w, h) => {
    c.fillStyle = "#f0dfbd";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1e3937";
    c.fillRect(0, 0, w, 74);
    c.fillStyle = "#e5d59f";
    c.font = "bold 34px SimSun,serif";
    c.fillText("西堤　/　旧片放映组", 28, 50);
    c.font = "bold 39px Georgia";
    c.fillText("19 : 30", 583, 50);
    c.fillStyle = "#293831";
    c.font = "bold 63px SimSun,serif";
    c.fillText(index ? "第二晚　江边放映" : "第一晚　剪片", 37, 166);
    c.fillStyle = "#836144";
    c.font = "bold 31px SimSun,serif";
    c.fillText(index ? "能赶上末班船了" : "把旧片接起来", 38, 224);
    c.fillStyle = "#2b3436";
    for (let j = 0; j < 59; j++) c.fillRect(44 + j * 5, 259, j % 3 === 1 ? 1 : 3, 49);
    c.setLineDash([4, 8]);
    c.strokeStyle = "#6d553b";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(588, 75);
    c.lineTo(588, h);
    c.stroke();
    c.translate(593, 247);
    c.rotate(index ? 0.088 : -0.115);
    c.strokeStyle = "#216450";
    c.strokeRect(-126, -42, 252, 84);
    c.setLineDash([]);
    c.strokeRect(-120, -37, 240, 74);
    c.textAlign = "center";
    c.font = "bold 43px SimSun,serif";
    c.fillStyle = "#216450";
    c.fillText("时间留空", 0, 15);
  });
}

function print(index: number) {
  return paint(528, 274, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, index ? "#453238" : "#684334");
    g.addColorStop(0.45, index ? "#b55227" : "#f5c672");
    g.addColorStop(1, "#302522");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#462921";
    if (!index) {
      for (let i = 0; i < 21; i++) {
        const high = 15 + ((i * 127) % 50);
        c.fillRect(i * 27, 137 - high, 25, high);
      }
      c.fillStyle = "#ffe89b";
      c.beginPath();
      c.arc(368, 93, 38, 0, tau);
      c.fill();
      c.fillStyle = "#4f2a16";
      c.fillRect(0, 142, w, 3);
      for (let i = 0; i < 15; i++) c.fillRect(i * 43, 182 + (i % 4) * 9, 38, 3);
      c.fillStyle = "#f6d899";
      c.fillRect(73, 121, 157, 39);
      c.fillRect(120, 100, 75, 26);
      c.fillStyle = "#53301f";
      for (let i = 0; i < 7; i++) c.fillRect(86 + i * 19, 131, 14, 15);
      c.beginPath();
      c.moveTo(39, 158);
      c.lineTo(268, 154);
      c.lineTo(241, 180);
      c.lineTo(64, 180);
      c.fill();
    } else {
      for (let i = 0; i < 10; i++) {
        const x = i * 54;
        c.fillStyle = i % 2 ? "#e6a853" : "#852813";
        c.fillRect(x, 19, 55, 73);
        c.beginPath();
        c.arc(x + 27, 91, 27, 0, pi);
        c.fill();
      }
      c.fillStyle = "#452421";
      c.fillRect(40, 111, 247, 106);
      c.fillRect(28, 197, 271, 17);
      c.fillStyle = "#e8b161";
      c.fillRect(53, 124, 220, 65);
      for (let j = 0; j < 4; j++) {
        c.fillStyle = "#582721";
        c.fillRect(79 + j * 54, 136, 5, 50);
        c.fillRect(69 + j * 54, 155, 28, 21);
      }
    }
    c.fillStyle = "#26130ccc";
    c.fillRect(298, 107, 205, 97);
    c.fillStyle = "#fff1bd";
    c.textAlign = "center";
    c.font = "bold 75px SimSun,serif";
    c.fillText(index ? "收工" : "过江", 400, 181);
    c.fillStyle = "#2c1e16";
    c.fillRect(0, 0, w, 34);
    c.fillRect(0, 239, w, 35);
    c.fillStyle = "#f3db9d";
    for (let i = 0; i < 11; i++) {
      c.fillRect(11 + 47 * i, 7, 32, 19);
      c.fillRect(11 + 47 * i, 248, 32, 18);
    }
  });
}

function tools(k: Room) {
  k.box(-0.456, 0.864, 8.172, 0.94, 0.008, 1.014, 0x534330, cloth);
  k.box(-0.456, 0.869, 8.172, 0.925, 0.006, 1.006, 0x1c3936, cloth);
  for (let j = 0; j < 39; j++) {
    const x = -0.902 + j * 0.023;
    k.box(x, 0.873, 7.694, 0.0017, 0.002, j % 5 ? 0.012 : 0.023, 0xbbaa81, cloth);
  }
  for (const i of [0, 1]) {
    const x = -0.707 + i * 0.024;
    const z = 7.817 + i * 0.148;
    const a = pi + (i ? 0.072 : -0.084);
    k.box(x, 0.876 + i * 0.006, z, 0.326, 0.006, 0.143, 0xb69b6d, cloth, a);
    k.sheet(x, 0.881 + i * 0.006, z, 0.326, 0.143, stub(i), a, -half);
  }
  const rollX = -0.687;
  const rollZ = 8.437;
  k.cyl(rollX, 0.886, rollZ, 0.189, 0.028, 0x454c46, steel);
  k.cyl(rollX, 0.902, rollZ, 0.185, 0.006, brass, steel);
  k.cyl(rollX, 0.906, rollZ, 0.179, 0.006, 0x292327, cloth);
  spareReel(k, rollX, 0.936, rollZ);
  // A blade is a tapered steel wedge with a second, bright bevel.
  const px = -0.302;
  const pz = 8.351;
  for (const s of [-1, 1]) {
    const y = 0.88 + 0.002 * s;
    const u = px + s * 0.041;
    const v = pz - 0.118;
    for (let i = 0; i < 19; i++) {
      const a = (tau * i) / 19;
      const b = (tau * (i + 1)) / 19;
      k.line(
        u + 0.03 * Math.cos(a),
        y,
        v + 0.044 * Math.sin(a),
        u + 0.03 * Math.cos(b),
        y,
        v + 0.044 * Math.sin(b),
        0.006,
        ruby,
        shell,
      );
    }
    k.line(u, y, v + 0.04, px, y, pz, 0.006, brass, steel);
    k.box(px - s * 0.017, y, pz + 0.068, 0.019, 0.0035, 0.147, tin, steel, -0.248 * s);
    k.line(px + 0.009 * s, y + 0.002, pz, px - 0.025 * s, y + 0.002, pz + 0.137, 0.0014, 0xf4e7c5, steel);
    k.line(px - 0.034 * s, y, pz + 0.137, px - 0.04 * s, y, pz + 0.159, 0.004, tin, steel);
  }
  k.cyl(px, 0.887, pz, 0.011, 0.014, brass, steel);
  k.box(px, 0.895, pz, 0.013, 0.002, 0.002, iron, shell);
  const tapeX = -0.106;
  const tapeZ = 8.392;
  k.cyl(tapeX, 0.891, tapeZ, 0.058, 0.038, 0xdab576, shell);
  k.cyl(tapeX, 0.911, tapeZ, 0.057, 0.003, 0xffdfa3, cloth);
  k.cyl(tapeX, 0.913, tapeZ, 0.029, 0.002, 0x9f5735, oak);
  k.cyl(tapeX, 0.915, tapeZ, 0.025, 0.002, 0x382d1d, cloth);
  k.box(-0.073, 0.883, 8.324, 0.03, 0.006, 0.074, 0xe6c697, cloth, -0.14, 0.154);
  const film = new T.CatmullRomCurve3([
    new T.Vector3(-0.662, 0.912, 8.269),
    new T.Vector3(-0.601, 0.884, 8.209),
    new T.Vector3(-0.494, 0.886, 8.246),
    new T.Vector3(-0.418, 0.878, 8.167),
    new T.Vector3(-0.354, 0.878, 8.135),
  ]).getPoints(29);
  for (let i = 1; i < film.length; i++) {
    const a = film[i - 1];
    const b = film[i];
    const m = Math.atan2(b.x - a.x, b.z - a.z);
    k.box(
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      0.023,
      0.003,
      a.distanceTo(b) + 0.002,
      0x572515,
      cloth,
      m,
      Math.asin((a.y - b.y) / a.distanceTo(b)),
    );
    k.box(
      a.x + 0.008 * Math.cos(m),
      a.y + 0.002,
      a.z - 0.008 * Math.sin(m),
      0.004,
      0.0016,
      0.005,
      0xf3bb72,
      cloth,
      m,
    );
  }
}

export function benchTools(k: Room) {
  tools(k);
  const x = -0.286;
  const z = 7.922;
  contacts(k);
  k.box(x, 0.887, z, 0.442, 0.029, 0.329, iron, shell);
  k.box(x, 0.907, z, 0.436, 0.022, 0.326, green, steel);
  k.box(x, 0.917, z, 0.419, 0.009, 0.303, brass, steel);
  k.box(x, 0.922, z, 0.411, 0.008, 0.299, green, steel);
  for (const side of [-1, 1]) {
    k.box(x, 0.931, z + 0.065 * side, 0.425, 0.008, 0.012, tin, steel);
    k.cyl(x + 0.18 * side, 0.932, z - 0.111, 0.017, 0.016, brass, steel);
    k.cyl(x + 0.18 * side, 0.944, z - 0.111, 0.011, 0.009, iron, steel);
    k.cyl(x + 0.181 * side, 0.936, z + 0.107, 0.013, 0.016, tin, steel);
    k.box(x + 0.181 * side, 0.945, z + 0.107, 0.014, 0.002, 0.002, iron, shell);
  }
  k.box(x, 0.93, z, 0.372, 0.008, 0.109, 0x211b16, cloth);
  k.box(x, 0.937, z, 0.011, 0.008, 0.137, brass, steel);
  k.line(x - 0.156, 0.95, z + 0.114, x + 0.156, 0.95, z + 0.114, 0.011, tin, steel);
  const off = new T.Color(0x5e4331);
  const lit = new T.Color(0xffda73);
  const dull = new T.Color(0x958574);
  const white = new T.Color(0xfff7d9);
  const stations = Array.from({ length: 2 }, (_, i) => {
    const cx = x + 0.09 - 0.18 * i;
    const image = k.sheet(cx, 0.936, z, 0.157, 0.087, print(i), pi, -half);
    k.cyl(cx, 0.931, z - 0.111, 0.019, 0.011, iron, shell);
    const lamp = new T.Mesh(new T.SphereGeometry(0.011, 12, 7), new T.MeshBasicMaterial());
    lamp.position.set(cx, 0.936, z - 0.111);
    const bar = new T.Mesh(
      new T.BoxGeometry(0.022, 0.013, 0.187).translate(0, 0, -0.089),
      new T.MeshBasicMaterial({ color: 0xae8d56 }),
    );
    bar.position.set(cx + (i ? -0.084 : 0.084), 0.948, z + 0.114);
    const halo = k.glow(cx, 0.974, z, 0.195, 0.171, 0xffce71, 0);
    k.root.add(lamp, bar);
    return { image, lamp, bar, halo, changed: -10, active: false };
  });
  let previous = -1;
  return (t: number, spliced: number) => {
    for (const [i, s] of stations.entries()) {
      const active = spliced > i;
      if (active !== s.active || t < previous) {
        s.active = active;
        // A restored print is seated already, even with a stopped motor.
        s.changed = active && previous >= 0 && t >= previous && t > 0 ? t : -10;
      }
      const u = T.MathUtils.clamp((t - s.changed) / 0.364, 0, 1);
      const level = active ? u * u * (3 - 2 * u) : 0;
      s.image.material.color.copy(dull).lerp(white, level);
      s.lamp.material.color.copy(off).lerp(lit, level);
      s.halo.visible = level > 0.001;
      s.halo.material.opacity = 0.082 * level + 0.37 * Math.sin(level * pi);
      s.bar.rotation.x = 0.73 * (1 - level);
    }
    previous = t;
  };
}
