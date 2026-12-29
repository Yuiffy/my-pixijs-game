import { paint, pi } from "./art";
import type { Kit } from "./dateKit";

// Three sets of prints in the last café. Repeated subjects move from dusk to
// daybreak. The second cup appears beside the first, quietly, in the last set.
export function print(group: number, subject: number, proof = false) {
  const palette = proof && subject === 1 ? 1 : group;
  let seed = 369 + palette * 391 + subject * 6021;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }
  return paint(proof ? 198 : 396, proof ? 150 : 300, c => {
    const w = 396;
    const h = 300;
    if (proof) c.scale(0.5, 0.5);
    const [cloud, sky, warm, sun, coast, shadow, ink] = [
      ["#4d536a", "#cd867c", "#efaa7d", "#ffdf91", "#795768", "#413b54", "#182638"],
      ["#607e8b", "#d9bbb0", "#c57160", "#fff0c4", "#617686", "#35505f", "#183440"],
      ["#8cbab8", "#ffdfac", "#d87450", "#fff6cd", "#9a8676", "#4a6564", "#1c3941"],
    ][palette];
    function block(x: number, y: number, b: number, a: number, color: string) {
      c.fillStyle = color;
      c.fillRect(x, y, b, a);
    }
    function stroke(x: number, y: number, X: number, Y: number, r: number, color: string) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.lineWidth = r;
      c.strokeStyle = color;
      c.stroke();
    }
    function oval(x: number, y: number, b: number, a: number, color: string) {
      c.beginPath();
      c.ellipse(x, y, b, a, 0, 0, pi * 2);
      c.fillStyle = color;
      c.fill();
    }
    function fill(points: number[][], color: string) {
      c.fillStyle = color;
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y);
      c.closePath();
      c.fill();
    }
    const gradient = c.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, cloud);
    gradient.addColorStop(0.57, sky);
    gradient.addColorStop(1, shadow);
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    const sunX = 84 + palette * 69;
    oval(sunX, 70 + palette * 11, 25, 25, sun);
    for (let i = 0; i < 74; i++) {
      const x = rand() * w;
      const y = rand() * 137;
      stroke(x, y, x + rand() * 84, y - 2, rand() * 4 + 1, "#fff7d738");
    }
    if (subject === 0) {
      // Pearl River at blue hour, seen from the passenger deck.
      const towerX = 284 - group * 49;
      for (let layer = 0; layer < 2; layer++) {
        let x = -11;
        while (x < w) {
          const dx = 8 + rand() * 27;
          const y = (layer ? 114 : 93) + rand() * 52;
          block(x, y, dx, 182 - y, layer ? shadow : coast);
          block(x + dx * 0.65, y, dx * 0.35, 182 - y, "#1c243a4d");
          block(x + dx * 0.5, y - 4, dx * 0.25, 4, layer ? shadow : coast);
          for (let xx = x + 3; xx < x + dx - 3; xx += 5) {
            for (let yy = y + 4; yy < 179; yy += 6) {
              if (rand() > 0.59) block(xx, yy, 3, 2, rand() < 0.7 ? sky : sun);
            }
          }
          if (layer) block(x, 184, dx, 42 * rand(), "#20202b45");
          x += dx;
        }
      }
      stroke(towerX, 8, towerX, 59, 2, shadow);
      block(towerX - 6, 36, 12, 11, ink);
      for (let y = 45; y <= 182; y += 2) {
        const half = 6 + ((y - 88) * 0.028) ** 2 * 2.5;
        block(towerX - half, y, half * 2, 2.3, shadow);
        for (let f = -2; f <= 2; f++) {
          const phase = y * 0.028 + f * 2 * pi * 0.2;
          block(towerX + half * Math.cos(phase), y, 1.5, 2.3, warm);
        }
      }
      for (let i = 0; i < 150; i++) {
        const x = rand() * w;
        const y = 183 + rand() * 84;
        stroke(
          x,
          y,
          x + rand() * 32,
          y - 0.7,
          0.5 + 1.4 * rand(),
          i % 3 === 1 ? "#ffeab987" : "#2b2c476a",
        );
      }
      const boat = 51 + group * 88;
      fill(
        [
          [boat, 216],
          [boat + 86, 216],
          [boat + 76, 226],
          [boat + 8, 226],
        ],
        ink,
      );
      block(boat + 11, 199, 56, 17, sun);
      block(boat + 7, 196, 64, 4, warm);
      for (let i = 0; i < 5; i++) block(boat + 14 + i * 11, 203, 8, 8, shadow);
      stroke(0, 257, w, 238, 8, ink);
      for (let i = 0; i < 4; i++) stroke(31 + i * 119, 256 - i * 6, 31 + i * 119, h, 8, ink);
    } else if (subject === 1) {
      // A small apartment kitchen and the sill where the kettle lives.
      for (let i = 0; i < 16; i++) {
        const x = i * 26;
        const y = 84 + rand() * 61;
        block(x, y, 27, h - y, coast);
        for (let j = 0; j < 8; j++) {
          if (rand() > 0.15) block(x + 5, y + 6 + j * 12, 12, 5, rand() < 0.5 ? sky : shadow);
        }
      }
      block(0, 0, 96, h, shadow);
      block(90, 0, 11, h, ink);
      block(213, 0, 6, h, ink);
      block(0, 176, w, 18, ink);
      block(0, 170, w, 5, warm);
      for (let i = 0; i < 5; i++) block(320 + i * 17, 0, 17, h, i % 2 === 0 ? warm : coast);
      stroke(120, 22, 332, 43, 2, ink);
      fill(
        [
          [150, 26],
          [201, 32],
          [222, 57],
          [206, 65],
          [199, 58],
          [195, 109],
          [144, 103],
          [147, 58],
          [136, 59],
          [128, 45],
        ],
        "#e9cfb1",
      );
      stroke(176, 30, 171, 92, 4, "#86746786");
      for (let i = 0; i < 6; i++) stroke(231 + i * 8, 34 + i, 225 + i * 8, 85 + i, 7, i % 2 ? shadow : sun);
      fill(
        [
          [0, 232],
          [396, 186],
          [396, 300],
          [0, 300],
        ],
        coast,
      );
      fill(
        [
          [102, 239],
          [279, 211],
          [357, 251],
          [166, 285],
        ],
        "#ffe6ae54",
      );
      for (let i = 0; i < 5; i++) {
        const rx = 46 + i * 16;
        const y = 85 + rand() * 33;
        stroke(72, 183, rx, y, 3, ink);
        oval(rx, y, 9, 14, warm);
        oval(rx + 4, y - 3, 5, 8, sun);
      }
      fill(
        [
          [45, 147],
          [98, 147],
          [90, 242],
          [53, 242],
        ],
        ink,
      );
      fill(
        [
          [49, 150],
          [68, 150],
          [65, 242],
          [54, 242],
        ],
        shadow,
      );
      for (let i = 0; i < (group === 2 ? 2 : 1); i++) {
        const x = 162 + i * 87;
        const y = 230 - i * 12;
        oval(x + 14, y + 27, 39, 6, "#30213372");
        oval(x + 23, y + 7, 13, 11, sun);
        oval(x + 23, y + 7, 8, 6, coast);
        fill(
          [
            [x - 25, y - 12],
            [x + 24, y - 12],
            [x + 17, y + 23],
            [x - 16, y + 23],
          ],
          sun,
        );
        oval(x, y - 12, 24, 7, sky);
        oval(x, y - 10, 22, 5, ink);
      }
      oval(313, 229, 23, 22, warm);
      oval(329, 248, 19, 18, warm);
      stroke(306, 214, 324, 204, 5, shadow);
    } else {
      // A local train straddles the wooded hills on the way home.
      for (let layer = 0; layer < 4; layer++) {
        const line: number[][] = [[0, 300]];
        for (let x = 0; x <= 400; x += 4) {
          const y =
            107 +
            layer * 37 -
            Math.sin(x * 0.021 + layer * 7 + group * 2) * 22 -
            Math.cos(x * 0.032 + group) * 11 -
            rand() * 7;
          line.push([x, y]);
        }
        line.push([400, 300]);
        fill(line, [sky, coast, shadow, ink][layer]);
      }
      for (let i = 0; i < 6; i++) {
        const x = 54 + i * 10 + group * 13;
        const y = 39 + Math.cos(i * 8) * 19;
        stroke(x - 6, y - 4, x, y, 1.8, ink);
        stroke(x, y, x + 8, y - 3, 1.8, ink);
      }
      block(0, 198, w, 15, shadow);
      block(0, 212, w, 3, ink);
      for (let i = 0; i < 6; i++) block(i * 84, 215, 13, h, shadow);
      for (let i = 0; i < 6; i++) {
        const x = i * 72 - group * 26;
        block(x, 169, 69, 27, sun);
        block(x, 165, 69, 5, warm);
        block(x, 189, 69, 4, warm);
        for (let j = 0; j < 5; j++) block(x + 5 + j * 13, 176, 9, 8, shadow);
      }
      for (let i = 0; i < 15; i++) {
        const x = rand() * w;
        const y = 239 + rand() * 45;
        fill(
          [
            [x - 19, 300],
            [x, y - 33],
            [x + 21, 300],
          ],
          ink,
        );
      }
    }
    const edge = c.createRadialGradient(w * 0.48, h * 0.46, w * 0.25, w * 0.48, h * 0.46, w * 0.62);
    edge.addColorStop(0, "#10172a00");
    edge.addColorStop(1, "#10172a71");
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < (proof ? 900 : 8500); i++) block(rand() * w, rand() * h, 1 + rand() * 3, 1, rand() < 0.5 ? "#f5ebae22" : "#2915212f");
  });
}

export function gallery(k: Kit) {
  const sets = [0, 1, 2].map((group) => [0, 1, 2].map((subject) => print(group, subject)));
  return (x: number, z: number, side: number, index: number) => {
    const wall = z < 61 ? 0 : z < 67 ? 1 : 2;
    k.board(
      x,
      2.077,
      z + side * 0.224,
      1.239,
      0.942,
      side === 1 ? 0 : pi,
      sets[wall][(index + wall) % 3],
    );
  };
}

export function rugMap() {
  return paint(1080, 260, (c, w, h) => {
    c.fillStyle = "#365452";
    c.fillRect(0, 0, w, h);
    for (const [pad, line, tint] of [
      [2, 5, "#172d32"],
      [7, 2, "#bd9765"],
      [15, 9, "#603e33"],
      [23, 1, "#e3bd86"],
      [27, 2, "#a47d4b"],
      [40, 1, "#628275"],
    ] as const) {
      c.strokeStyle = tint;
      c.lineWidth = line;
      c.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);
    }
    function diamond(x: number, y: number, dx: number, dy: number, color: string, weight: number) {
      c.beginPath();
      c.moveTo(x - dx, y);
      c.lineTo(x, y + dy);
      c.lineTo(x + dx, y);
      c.lineTo(x, y - dy);
      c.closePath();
      c.lineWidth = weight;
      c.strokeStyle = color;
      c.stroke();
    }
    function flower(x: number, y: number, r: number, color: string) {
      c.fillStyle = color;
      c.save();
      c.translate(x, y);
      for (let j = 0; j < 8; j++) {
        c.rotate(pi / 4);
        c.beginPath();
        c.ellipse(0, -0.61 * r, r * 0.149, r * 0.41, 0, 0, pi * 2);
        c.fill();
      }
      c.restore();
    }
    for (const y of [15, h - 15]) {
      for (let j = 0; j < 74; j++) diamond(29 + j * 14, y, 5, 4, "#ddb871", 1);
    }
    for (let i = 0; i <= 16; i++) {
      const x = 60 + i * 60;
      if (i % 2 === 0) {
        diamond(x, 130, 27, 47, "#809682", 1.4);
        diamond(x, 130, 19, 36, "#a68357", 1);
        flower(x, 130, 17, "#e1b679");
        flower(x, 67, 6, "#a0aa84");
        flower(x, 193, 6, "#a0aa84");
      } else {
        flower(x, 130, 10, "#7a8870");
        for (const y of [82, 178]) {
          diamond(x, y, 26, 26, "#617669", 1.8);
          flower(x, y, 12, "#aa7253");
        }
      }
    }
    c.globalAlpha = 0.072;
    c.fillStyle = "#fdf5cb";
    for (let x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 2) c.fillRect(0, y, w, 1);
  });
}
