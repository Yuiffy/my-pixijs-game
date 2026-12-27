import * as T from "three";

// A seamless brocade repeat. The red and green channels describe a broad
// satin stitch and the finer metallic twist on top of it, respectively.
let pattern: T.CanvasTexture | undefined;
export function brocade() {
  if (pattern) return pattern;
  const canvas = document.createElement("canvas");
  const n = 512;
  canvas.width = n;
  canvas.height = n;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, n, n);
  c.lineCap = "round";
  c.lineJoin = "round";
  const path = (d: string, line: number, tone: string, fill?: string) => {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    c.strokeStyle = tone;
    c.lineWidth = line;
    c.stroke(p);
  };
  const peony = (x: number, y: number, r: number, angle: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r / 86, r / 86);
    for (let ring = 0; ring < 3; ring++) {
      const count = 10 - 2 * ring;
      c.save();
      c.rotate(0.48 * ring);
      for (let i = 0; i < count; i++) {
        const size = 1 - 0.245 * ring + 0.052 * Math.sin(i * 3.45 + ring);
        c.rotate((2 * Math.PI) / count);
        c.save();
        c.scale(size, size);
        path(
          "M0 -15 C-27 -31 -37 -53 -30 -70 Q-27 -83 -16 -78 Q-4 -91 5 -80 Q29 -83 29 -61 C30 -39 11 -21 0 -15Z",
          2.4,
          "#f6a300",
          ring % 2 ? "#611900" : "#461100",
        );
        path(
          "M0 -22 Q-28 -47 -25 -68 M-4 -21 Q-9 -51 -11 -69 M4 -28 Q12 -48 10 -72 M6 -27 Q24 -45 23 -62",
          1.53,
          "#b44900",
        );
        path("M-26 -64 Q-13 -78 -3 -68 Q9 -77 24 -66", 2.06, "#f4bc00");
        c.restore();
      }
      c.restore();
    }
    for (let i = 0; i < 13; i++) {
      c.rotate(2.399);
      const y0 = 3 + 3.18 * Math.sqrt(i);
      c.fillStyle = "#ffdb00";
      c.beginPath();
      c.arc(0, -y0, 2.69, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  };
  const leaf = (x: number, y: number, a: number, s: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    path(
      "M0 0 C-30 -24 -23 -64 5 -99 C23 -68 44 -32 0 0Z",
      2.8,
      "#be7100",
      "#3c1200",
    );
    path(
      "M0 3 Q8 -44 5 -93 M3 -20 L-10 -42 M4 -34 L17 -53 M5 -49 L-6 -67 M5 -63 L13 -75",
      1.85,
      "#e29400",
    );
    c.restore();
  };
  for (const x of [-n, 0, n]) {
    for (const y of [-n, 0, n]) {
      c.save();
      c.translate(x, y);
      path(
        "M-60 184 C35 256 60 127 148 145 C222 165 231 339 319 361 C433 393 376 191 452 184",
        3.4,
        "#b96b00",
      );
      path(
        "M99 -72 C111 59 192 42 201 128 C209 227 32 208 41 313 C47 389 101 354 93 323 C84 292 69 335 84 330 M201 118 C197 37 99 13 102 -32",
        3.15,
        "#c67e00",
      );
      path(
        "M394 84 C383 152 252 176 301 240 C331 282 378 248 354 224 C338 205 314 229 331 234",
        2.7,
        "#cc7400",
      );
      path(
        "M165 423 C228 371 250 393 271 428 C306 482 175 491 218 443 C230 431 254 437 245 451",
        3.2,
        "#bb6500",
      );
      leaf(75, 182, -0.552, 0.942);
      leaf(246, 278, 1.144, 0.83);
      leaf(403, 299, 2.376, 1.074);
      leaf(150, 118, -1.074, 0.711);
      leaf(418, 132, -0.61, 0.73);
      leaf(220, 270, -0.364, 0.714);
      leaf(96, 414, -2.263, 0.676);
      leaf(304, 314, -0.816, 0.742);
      peony(135, 161, 81, 0.248);
      peony(349, 359, 108, -0.341);
      peony(355, 74, 43, 0.238);
      peony(121, 401, 39, 0.56);
      c.restore();
    }
  }
  pattern = new T.CanvasTexture(canvas);
  pattern.wrapS = T.RepeatWrapping;
  pattern.wrapT = T.RepeatWrapping;
  pattern.anisotropy = 2;
  return pattern;
}
