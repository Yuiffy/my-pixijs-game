import { contact } from "./insideShade";
import * as T from "three";
import { box, glow, pi, pool, scene, tube } from "./art";
import { clamp } from "./plan";
import type { Play } from "./play";
import {
  base,
  cushion,
  footprint,
  lathe,
  mix,
  oval,
  panel,
  Prints,
  tau,
} from "./insideCraft";

const bronze = 0xb68a50;
const walnut = 0x63402e;
const jade = 0x356064;

function riverPrint(prints: Prints) {
  return prints.paint(820, 245, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 245);
    sky.addColorStop(0, "#a49e8c");
    sky.addColorStop(1, "#e1c3a0");
    c.fillStyle = sky;
    c.fillRect(0, 0, 820, 245);
    c.beginPath();
    c.arc(486, 98, 49, 0, tau);
    c.fillStyle = "#b66644";
    c.fill();
    ["#807b68", "#526761", "#334b4b"].forEach((color, k) => {
      c.beginPath();
      c.moveTo(0, 245);
      for (let x = 0; x <= 820; x += 2) {
        const y =
          137 +
          37 * k -
          21 * Math.cos(x * 0.024 + k) +
          16 * Math.sin(0.049 * x + 4 * k) +
          5 * Math.sin(x * 0.27) +
          2 * Math.sin(x * 1.57);
        c.lineTo(x, y - 0.0004 * (x - 411) ** 2);
      }
      c.lineTo(820, 245);
      c.fillStyle = color;
      c.fill();
    });
    c.strokeStyle = "#d7ab73";
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(0, 179 + i * 7);
      c.bezierCurveTo(230, 161 + i * 8, 426, 275 - i, 820, 109 + i * 4);
      c.stroke();
    }
    c.fillStyle = "#69493e";
    c.fillRect(30, 27, 26, 27);
    c.font = "19px KaiTi";
    c.fillStyle = "#dac2a1";
    c.fillText("棠", 33, 48);
  });
}

function bedding(x: number, tint: number, prints: Prints, picture: number) {
  const cover = (u: number, v: number): [number, number, number] => {
    const f = u * 2 - 1;
    const side = clamp((Math.abs(f) - 0.774) / 0.226);
    const end = clamp((v - 0.847) / 0.153);
    const fold =
      0.018 * Math.sin(f * 14 + 2 * v) + 0.006 * Math.sin(f * 37 - 5 * v);
    const corner = side * end;
    const px =
      1.295 * clamp(f / 0.774, -1, 1) +
      Math.sign(f) *
        (0.063 * Math.sin(side * pi * 0.5) + 0.019 * side * Math.cos(28 * v));
    const pz =
      103.786 -
      2.106 * clamp(v / 0.847) -
      0.083 * Math.sin(end * pi * 0.5) -
      fold * end +
      0.026 * Math.cos(f * 3);
    const drop = 0.418 * Math.max(side, end) ** 1.393 + 0.061 * corner;
    return [
      x + px,
      base + 0.907 - drop + fold + 0.018 * Math.sin(v * 10 + f * 6),
      pz,
    ];
  };
  contact(x, base + 0.015, 103.1, 4.89, 5.04, 0.849);
  box(x, base + 0.214, 103.1, 2.438, 0.39, 2.817, 0x402b20, 2);
  box(x, base + 0.47, 103.1, 2.608, 0.31, 2.909, walnut, 2);
  box(x, base + 0.346, 103.1, 2.62, 0.032, 2.916, bronze);
  cushion(x, base + 0.698, 103.122, 2.644, 0.324, 2.931, 0xc5ad94, 0, 0, 32);
  panel(0xe9dbc4, 40, 27, cover);
  const runner = (front: number, back: number, color: number, lift: number) => {
    panel(color, 36, 7, (u, v) => {
      const q = cover(u, mix(front, back, v));
      q[1] += lift + 0.005 * Math.sin(7 * v);
      q[0] += (u * 2 - 1) * 0.017;
      return q;
    });
  };
  runner(0.526, 0.761, tint, 0.021);
  runner(0.534, 0.542, bronze, 0.033);
  runner(0.739, 0.75, bronze, 0.033);
  // Turn down one edge of the quilt instead of leaving the cover rigid.
  panel(0xf4ebd8, 32, 7, (u, v) => {
    const q = cover(u, 0.126 * v + 0.005 * Math.sin(3 * u));
    q[1] += 0.035 + 0.029 * Math.sin(v * pi);
    q[0] += (u * 2 - 1) * 0.014;
    return q;
  });
  box(x, base + 0.837, 104.632, 2.741, 1.546, 0.194, 0x714a39, 2);
  for (let j = -4; j <= 4; j++) {
    const u = x + j * 0.286;
    cushion(u, base + 1.139, 104.521, 0.296, 0.847, 0.153, 0xae8962, 0, 0, 14);
    oval(u, base + 1.278, 104.445, 0.032, 0.032, 0.024, bronze);
  }
  for (const s of [-1, 1]) {
    const u = x + 0.592 * s;
    cushion(
      u,
      base + 0.981,
      104.138,
      1.112,
      0.271,
      0.626,
      0xe9ded0,
      -0.091,
      0.015 * s,
    );
    cushion(
      u,
      base + 1.168,
      104.167,
      1.019,
      0.197,
      0.639,
      0xe7d5b5,
      -0.886,
      0.043 * s,
    );
    cushion(
      u,
      base + 1.141,
      103.879,
      0.614,
      0.19,
      0.493,
      tint,
      -1.104,
      -0.05 * s,
    );
    box(
      u,
      base + 1.138,
      103.792,
      0.536,
      0.032,
      0.045,
      bronze,
      5,
      0,
      -0.048 * s,
    );
    const lamp = x + 1.111 * s;
    box(lamp, base + 1.34, 104.362, 0.081, 0.214, 0.146, bronze);
    tube(
      lamp,
      base + 1.377,
      104.308,
      lamp,
      base + 1.377,
      104.058,
      0.016,
      bronze,
    );
    lathe(
      lamp,
      base,
      104.038,
      [
        [0.098, 1.276],
        [0.109, 1.31],
        [0.069, 1.441],
        [0.031, 1.47],
        [0.001, 1.477],
      ],
      bronze,
    );
    oval(lamp, base + 1.278, 104.038, 0.133, 0.043, 0.126, 0xffdda1);
    glow(lamp, base + 1.25, 104.006, 0xffbd67, 0.46, 0.38, 0.337);
    pool(lamp, base + 1.176, 103.936, 0xffb363, 1.049, 1.38);
  }
  box(x, base + 2.13, 104.786, 2.529, 0.812, 0.084, 0x442e24, 2);
  box(x, base + 2.13, 104.739, 2.479, 0.761, 0.028, bronze);
  prints.add(picture, x, base + 2.13, 104.719, 2.44, 0.727, pi, 0xe6c39e);
}

function packageLabel(prints: Prints, label: string, id: number) {
  return prints.paint(416, 226, (c) => {
    c.fillStyle = "#d6c8ad";
    c.fillRect(0, 0, 416, 226);
    c.strokeStyle = "#564e43";
    c.lineWidth = 2;
    c.strokeRect(10, 10, 396, 206);
    c.fillStyle = "#3e3731";
    c.font = "bold 27px Microsoft YaHei";
    c.fillText("棉川南　→　广州", 24, 46);
    c.fillRect(10, 59, 394, 3);
    c.font = "bold 54px Microsoft YaHei";
    c.fillText(label, 22, 129);
    c.font = "22px monospace";
    c.fillText("18-04", 307, 122);
    c.fillStyle = "#51342c";
    for (let i = 0; i < 91; i++) c.fillRect(24 + 4 * i, 158, 1.9 + 1.4 * Math.sin(i * 65.392 + id), 38);
  });
}

function cartons(x: number, index: number, prints: Prints, cell: number) {
  const y = base + 0.374;
  const z = 103.85;
  box(x, y, z, 0.742, 0.742, 0.778, 0xc19363);
  box(x, y + 0.372, z, 0.746, 0.014, 0.774, 0xb58455);
  for (const side of [-1, 1]) {
    box(x + side * 0.179, y + 0.38, z, 0.351, 0.008, 0.764, 0xbb9366);
    box(x + side * 0.37, y + 0.13, z, 0.009, 0.047, 0.196, 0x39261a);
    box(x + side * 0.275, y, z, 0.032, 0.758, 0.791, 0xd0ae85);
  }
  box(x, y + 0.385, z, 0.108, 0.009, 0.781, 0xe2be83);
  box(x, y + 0.335, z - 0.391, 0.106, 0.118, 0.009, 0xe2be83);
  prints.add(
    cell,
    x,
    base + 0.437,
    z - 0.397,
    0.418,
    0.227,
    pi,
    0xffd7b3,
    0,
    0.021 * Math.cos(index * 2),
  );
  if (index === 3) {
    // The last carton has been opened before. A pair of paperbacks and a
    // bound stack of moving receipts have been put back on the lid.
    for (let k = 0; k < 4; k++) {
      const a = 0.048 * Math.sin(k * 3) + 0.074 * k;
      box(
        x,
        base + 0.779 + k * 0.033,
        z,
        0.342,
        0.031,
        0.224,
        k % 2 ? 0x80583b : jade,
        5,
        a,
      );
      box(x, base + 0.781 + k * 0.033, z, 0.334, 0.021, 0.219, 0xe6d5b5, 5, a);
    }
    box(x, base + 0.902, z, 0.027, 0.008, 0.252, bronze);
  }
}

function boardText(prints: Prints, unit: string, number: string) {
  return prints.paint(768, 136, (c) => {
    c.fillStyle = "#222c2e";
    c.fillRect(0, 0, 768, 136);
    c.strokeStyle = "#9b815c";
    c.lineWidth = 3;
    c.strokeRect(6, 6, 756, 124);
    c.fillStyle = "#ddc7a0";
    c.font = "bold 46px SimSun";
    c.fillText("云 岸 里", 39, 62);
    c.font = "23px Arial";
    c.fillText("YUNAN RESIDENCE", 41, 101);
    c.fillRect(303, 31, 2, 68);
    c.font = "bold 38px Microsoft YaHei";
    c.fillText(unit, 337, 84);
    c.fillStyle = "#d9a458";
    c.font = "52px Georgia";
    c.fillText(number, 537, 86);
  });
}

function scaleModel(x: number, prints: Prints, name: number, windows: Windows) {
  const z = 97.27;
  box(x, base + 0.418, z, 3.086, 0.836, 1.808, walnut, 2);
  box(x, base + 0.131, z, 3.111, 0.079, 1.827, 0x3c312a, 2);
  box(x, base + 0.82, z, 3.142, 0.065, 1.866, bronze);
  box(x, base + 0.88, z, 3.12, 0.08, 1.85, 0x658062);
  for (const s of [-1, 1]) {
    box(x, base + 0.546, z + s * 0.913, 1.691, 0.321, 0.036, bronze);
    prints.add(
      name,
      x,
      base + 0.546,
      z + s * 0.936,
      1.626,
      0.281,
      s < 0 ? pi : 0,
      0xfce1b4,
    );
    box(x, base + 0.923, z + s * 0.508, 3.061, 0.009, 0.208, 0x525d5e);
    box(x, base + 0.924, z + s * 0.728, 3.08, 0.012, 0.065, 0x9b9279);
    for (let j = -8; j <= 8; j++) box(
        x + j * 0.182,
        base + 0.93,
        z + s * 0.504,
        0.09,
        0.006,
        0.012,
        0xc5bda1,
      );
    for (let j = 0; j < 16; j++) {
      const u = x - 1.38 + j * 0.184;
      if (j % 5 === 2) {
        box(
          u,
          base + 0.953,
          z + s * 0.513,
          0.083,
          0.036,
          0.047,
          s > 0 ? 0xa34d35 : 0xe7dcca,
        );
        box(u, base + 0.978, z + s * 0.513, 0.061, 0.023, 0.044, 0x465151);
      } else {
        const h = 0.143 + 0.047 * Math.sin(j * 2.346 + s);
        const v = z + s * (0.647 + 0.038 * Math.cos(j));
        tube(
          u,
          base + 0.927,
          v,
          u,
          base + 0.926 + h * 0.613,
          v,
          0.007,
          0x644b2e,
        );
        oval(
          u,
          base + 0.924 + h * 0.749,
          v,
          0.104,
          h * 0.718,
          0.103,
          j % 3 ? 0x428053 : 0x709650,
          0,
          0,
          6,
        );
        footprint(u, base + 0.927, v, 0.141, 0.103, 0x334329);
      }
    }
  }
  for (let k = 0; k < 6; k++) {
    const u = x - 1.063 + 0.425 * k;
    const towerZ = z + 0.06 * Math.cos(k * pi);
    const floors = k % 3 === 2 ? 16 : 18;
    const h = floors * 0.044;
    const top = base + 0.93 + h;
    box(u, base + 0.931 + h * 0.5, towerZ, 0.317, h, 0.508, 0xc5bca7);
    box(u, base + 0.931 + h * 0.5, towerZ, 0.289, h, 0.543, 0x697979);
    box(u, top, towerZ, 0.343, 0.023, 0.563, 0xf0e4c9);
    box(u - 0.026, top + 0.036, towerZ - 0.074, 0.163, 0.072, 0.167, 0xa89c8b);
    box(u + 0.055, top + 0.028, towerZ + 0.091, 0.127, 0.056, 0.129, 0x837b72);
    for (const s of [-1, 1]) {
      box(
        u + 0.139 * s,
        base + 0.93 + h * 0.5,
        towerZ,
        0.024,
        h,
        0.552,
        0xe4d7b9,
      );
      box(u, base + 0.981, towerZ + s * 0.299, 0.207, 0.114, 0.084, 0xab9572);
      box(u, base + 1.035, towerZ + s * 0.329, 0.257, 0.021, 0.099, 0xe5cda9);
    }
    for (let floor = 0; floor < floors; floor++) {
      const y = base + 0.93 + floor * 0.044;
      box(u, y, towerZ, 0.325, 0.007, 0.557, floor % 6 ? 0x938779 : 0xd0b581);
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          const seed = j * 3.17 + floor * 23.626 + k * 17.998 + s + x;
          windows.add(
            u + j * 0.049,
            y + 0.021,
            towerZ + s * 0.273,
            s,
            floor,
            seed,
            false,
          );
        }
        for (let j = -3; j <= 3; j++) {
          const seed = j * 7.17 + floor * 21.621 + k * 13.74 + s + x;
          windows.add(
            u + s * 0.1594,
            y + 0.021,
            towerZ + j * 0.067,
            s,
            floor,
            seed,
            true,
          );
        }
      }
    }
  }
  contact(x, base + 0.015, z, 4.72, 3.512, 0.841);
}

class Windows {
  private positions: number[] = [];
  private indices: number[] = [];
  private units: number[] = [];
  add(
    x: number,
    y: number,
    z: number,
    s: number,
    floor: number,
    seed: number,
    side: boolean,
  ) {
    const start = this.positions.length / 3;
    const tint = 0.5 + 0.5 * Math.sin(seed);
    for (const row of [-1, 1]) {
      for (const col of [-1, 1]) {
        this.positions.push(
          x + (side ? 0 : col * s * 0.0194),
          y + row * 0.0141,
          z + (side ? -col * s * 0.0221 : 0),
        );
        this.units.push(x < 0 ? 0 : 1, floor / 18, tint);
      }
    }
    this.indices.push(
      start,
      start + 1,
      start + 2,
      start + 2,
      start + 1,
      start + 3,
    );
  }
  mount() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(this.positions, 3),
    );
    geometry.setAttribute("unit", new T.Float32BufferAttribute(this.units, 3));
    geometry.setIndex(this.indices);
    const state = new T.Vector2();
    const material = new T.ShaderMaterial({
      uniforms: { state: { value: state } },
      vertexShader: `
        attribute vec3 unit;
        varying vec3 light;
        uniform vec2 state;
        void main(){
          vec4 view=modelViewMatrix*vec4(position,1.);
          float chance=unit.z;
          float powered=step(abs(unit.x-state.x),.5)+step(1.5,state.x);
          float band=1.-smoothstep(.034,.248,abs(unit.y-state.y));
          float on=step(.71,chance)*(.161+.453*powered);
          vec3 c=mix(vec3(.021,.039,.034),vec3(.773,.455,.147),on);
          c+=band*vec3(.5,.28,.095)*(.27+.73*powered);
          light=mix(c,vec3(.00699,.0168,.0222),1.-exp(-dot(view.xyz,view.xyz)*.00197));
          gl_Position=projectionMatrix*view;
        }
      `,
      fragmentShader: `
        varying vec3 light;
        void main(){
          gl_FragColor=vec4(light,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    scene.add(new T.Mesh(geometry, material));
    return (p: Play) => {
      const { phase, flash } = p.echoes;
      state.set(phase, flash > 0 ? 1.23 - 1.04 * flash : -1);
    };
  }
}

function chandelier(x: number) {
  lathe(
    x,
    base,
    100,
    [
      [0.028, 2.631],
      [0.075, 2.644],
      [0.077, 2.711],
      [0.019, 2.73],
      [0.019, 2.91],
      [0.213, 2.939],
    ],
    bronze,
    16,
  );
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7;
    const u = x + 0.569 * Math.sin(a);
    const v = 100 + 0.569 * Math.cos(a);
    const y = base + 2.323 + 0.047 * Math.sin(3 * a);
    tube(x, base + 2.659, 100, u, y + 0.102, v, 0.011, bronze);
    lathe(
      u,
      y,
      v,
      [
        [0.096, -0.097],
        [0.111, -0.025],
        [0.09, 0.071],
        [0.039, 0.128],
        [0.003, 0.13],
      ],
      0xffe4a8,
      13,
    );
    tube(u, y + 0.073, v, u, y + 0.133, v, 0.061, bronze);
    pool(u, y - 0.117, v, 0xffbe74, 1.242, 1.667);
  }
  pool(x, base + 2.12, 100, 0xffbd68, 4.67);
  glow(x, base + 2.239, 100, 0xffb975, 1.662, 0.883, 0.311);
}

// Two unused cells on the showroom's existing sheet. The same square
// metres have been promised to two different people.
function salesPrint(sheet: Prints, revised: boolean) {
  return sheet.paint(512, 224, c => {
    const paper = c.createLinearGradient(0, 0, 410, 224);
    paper.addColorStop(0, "#f7eacc");
    paper.addColorStop(0.5, "#dfcea8");
    paper.addColorStop(1, "#f2e3c3");
    c.fillStyle = paper;
    c.fillRect(0, 0, 512, 224);
    c.fillStyle = "#173d40";
    c.fillRect(0, 0, 179, 224);
    c.lineWidth = 1.2;
    c.strokeStyle = "#b99356";
    c.strokeRect(10, 10, 492, 204);
    c.fillStyle = "#f2deae";
    c.font = "bold 23px SimSun";
    c.fillText("云 岸 里", 29, 51);
    c.font = "44px Georgia";
    c.fillText("1804", 28, 107);
    c.fillRect(30, 124, 54, 1);
    c.font = "bold 17px SimSun";
    c.fillText(revised ? "三 房 一 厅" : "两 房 一 厅", 29, 157);
    c.font = "13px sans-serif";
    c.fillText("建筑面积  86.2 ㎡", 29, 185);
    // Shared walls, thresholds, beds, stove and bay window.
    c.strokeStyle = "#343832";
    c.lineWidth = 5;
    c.strokeRect(204, 31, 274, 156);
    const wall = (x: number, y: number, w: number, h: number) => {
      c.fillStyle = "#373934";
      c.fillRect(x, y, w, h);
    };
    wall(204, 109, 70, 4);
    wall(286, 30, 4, 55);
    wall(286, 103, 4, 38);
    wall(286, 159, 4, 30);
    wall(419, 30, 4, 42);
    wall(419, 98, 4, 16);
    wall(445, 110, 33, 4);
    wall(420, 110, 9, 4);
    c.lineWidth = 1.3;
    c.strokeStyle = "#866c48";
    c.fillStyle = "#a4906247";
    for (const [x, y, w, h] of [
      [211, 49, 48, 41], [212, 52, 9, 15], [212, 71, 9, 15],
      [211, 123, 45, 30], [212, 127, 9, 20], [232, 172, 49, 11],
      [426, 35, 47, 11], [460, 46, 13, 51], [460, 119, 13, 64],
      [310, 43, 76, 17], [326, 74, 42, 18], [297, 188, 111, 12],
    ]) {
      c.fillRect(x, y, w, h);
      c.strokeRect(x, y, w, h);
    }
    c.font = "14px SimSun";
    c.fillStyle = "#373934";
    c.fillText("客 厅", 329, 111);
    c.fillText("主卧", 246, 100);
    if (revised) {
      // The work desk fits exactly inside the new bed.
      wall(343, 121, 4, 64);
      wall(343, 121, 23, 4);
      wall(386, 121, 33, 4);
      c.strokeRect(357, 148, 49, 30);
      for (let x = 360; x < 406; x += 6) c.fillRect(x, 149, 1, 28);
      c.fillStyle = "#94251d";
      c.font = "bold 16px SimSun";
      c.fillText("儿童房", 356, 141);
      c.strokeStyle = "#a53828";
      c.lineWidth = 2.6;
      c.beginPath();
      c.ellipse(380, 151, 55, 39, -0.18, -0.26, 6.5);
      c.stroke();
    } else {
      c.strokeRect(357, 149, 49, 13);
      c.strokeRect(375, 165, 13, 12);
      c.fillText("书桌", 366, 141);
    }
  });
}

function gallery(sheet: Prints, picture: number) {
  const cards = [salesPrint(sheet, false), salesPrint(sheet, true)];
  const displays: number[] = [];
  for (const s of [-1, 1]) {
    const yaw = -s * (pi / 2);
    // The two ends of the gallery frame the view down the patrol lane.
    box(s * 17.862, base + 1.56, 92.06, 0.068, 1.57, 4.56, walnut, 2);
    box(s * 17.818, base + 1.56, 92.06, 0.032, 1.48, 4.47, bronze);
    sheet.add(picture, s * 17.795, base + 1.56, 92.06, 4.39, 1.4, yaw, 0xc3a076);
    const x = s * 6.38;
    box(x, base + 1.6, 89.137, 4.28, 1.98, 0.107, walnut, 2);
    box(x, base + 1.6, 89.199, 4.19, 1.89, 0.023, bronze);
    const face = sheet.add(cards[0], x, base + 1.6, 89.215, 4.12, 1.81, 0, 0xd8c3a7);
    displays.push(face);
    box(x, base + 2.688, 89.226, 3.87, 0.052, 0.277, bronze);
    box(x, base + 2.659, 89.313, 3.77, 0.018, 0.092, 0xffdda3);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        box(x + d * (2.23 + i * 0.079), base + 1.52, 89.129, 0.043, 2.91, 0.096, walnut, 2);
      }
      box(x + d * 2.64, base + 1.52, 89.13, 0.017, 2.91, 0.1, bronze);
    }
    // A pair of slim inlaid runners carries the eye towards the turn.
    box(0, base + 0.003, 92.01 + s * 1.82, 35.56, 0.005, 0.21, 0x534137, 2);
    box(0, base + 0.004, 92.01 + s * 1.685, 35.56, 0.006, 0.031, bronze);
    for (const z of [90.08, 93.92]) {
      box(s * 8.89, base + 2.925, z, 17.8, 0.13, 0.29, walnut, 2);
      box(s * 8.89, base + 2.852, z, 17.8, 0.021, 0.061, bronze);
    }
  }
  // Both brochures insist on the same address. One changes an instant
  // after the walls start to move, just before the new route opens.
  let revised = false;
  return (p: Play) => {
    const next = p.echoes.phase !== 0;
    if (next === revised || p.echoes.flash > 1.12) return;
    revised = next;
    for (const face of displays) sheet.replace(face, cards[Number(next)]);
  };
}

export function stagedRooms() {
  const prints = new Prints(3, 3, 512, 224);
  const picture = riverPrint(prints);
  const revise = gallery(prints, picture);
  const labels = ["易碎", "周宁", "第二次", "第六次"].map((v, i) => packageLabel(prints, v, i),);
  const models = new Windows();
  for (const x of [-13.6, 3, 13.6]) chandelier(x);
  for (const s of [-1, 1]) {
    bedding(s * 13.54, s < 0 ? jade : 0xb27a44, prints, picture);
    for (let i = 0; i < 4; i++) cartons(s * (7.63 + i * 0.77), i, prints, labels[i]);
    const name = boardText(
      prints,
      s < 0 ? "一期交付" : "二期交付",
      s < 0 ? "01 – 06" : "07 – 12",
    );
    scaleModel(3.62 * s, prints, name, models);
  }
  prints.mount();
  const light = models.mount();
  return (p: Play) => {
    revise(p);
    light(p);
  };
}
